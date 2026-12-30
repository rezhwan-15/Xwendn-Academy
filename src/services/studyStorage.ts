import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { STARTER_DECKS } from '../data/subjects';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type { Flashcard, FlashcardStatus, StudyDeck } from '../types/study';
import {
  CARD_BACK_MAX_LENGTH,
  CARD_FRONT_MAX_LENGTH,
  TOPIC_NAME_MAX_LENGTH,
  computeDeckStats,
  isValidSafeId,
  mergeLocalAndCloudDecks,
} from '../utils/deckLogic';

const LOCAL_STORAGE_KEY = 'shewchra_flashcards_v1';

export function loadLocalDecks(): StudyDeck[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(STARTER_DECKS));
      return STARTER_DECKS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return STARTER_DECKS;
    }
    return parsed as StudyDeck[];
  } catch {
    return STARTER_DECKS;
  }
}

export function saveLocalDecks(decks: StudyDeck[]): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(decks));
  } catch {
    // Ignore quota failures in restricted environments
  }
}

function toMillis(value: unknown): number {
  if (value instanceof Timestamp) {
    return value.toMillis();
  }
  return Date.now();
}

export async function syncUserProfile(user: User): Promise<void> {
  if (!user.uid || !isValidSafeId(user.uid)) return;
  const userRef = doc(db, 'users', user.uid);
  const path = `users/${user.uid}`;
  const displayName = (user.displayName || user.email?.split('@')[0] || 'خوێندکار').slice(0, 120);
  const email = (user.email || '').slice(0, 254);
  if (!email) return;

  try {
    const existingSnap = await getDoc(userRef);
    if (!existingSnap.exists()) {
      const payload: Record<string, unknown> = {
        uid: user.uid,
        displayName,
        email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (user.photoURL) {
        payload.photoURL = user.photoURL.slice(0, 500);
      }
      await setDoc(userRef, payload);
    } else {
      const updatePayload: Record<string, unknown> = {
        displayName,
        email,
        updatedAt: serverTimestamp(),
      };
      if (user.photoURL) {
        updatePayload.photoURL = user.photoURL.slice(0, 500);
      }
      await updateDoc(userRef, updatePayload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchCloudDecks(uid: string): Promise<StudyDeck[]> {
  const decksPath = `users/${uid}/decks`;
  try {
    const decksQuery = query(
      collection(db, 'users', uid, 'decks'),
      where('ownerId', '==', uid),
      limit(100)
    );
    const deckSnaps = await getDocs(decksQuery);

    const decks: StudyDeck[] = [];
    for (const deckDoc of deckSnaps.docs) {
      const d = deckDoc.data();
      const cardsPath = `users/${uid}/decks/${deckDoc.id}/cards`;
      let cards: Flashcard[] = [];
      try {
        const cardsQuery = query(
          collection(db, 'users', uid, 'decks', deckDoc.id, 'cards'),
          where('ownerId', '==', uid),
          limit(200)
        );
        const cardSnaps = await getDocs(cardsQuery);
        cards = cardSnaps.docs.map((cDoc) => {
          const c = cDoc.data();
          return {
            id: cDoc.id,
            deckId: deckDoc.id,
            front: String(c.front || ''),
            back: String(c.back || ''),
            status: c.status === 'mastered' ? 'mastered' : 'learning',
            createdAtMs: toMillis(c.createdAt),
            updatedAtMs: toMillis(c.updatedAt),
          };
        });
        cards.sort((a, b) => a.createdAtMs - b.createdAtMs);
      } catch (cardError) {
        handleFirestoreError(cardError, OperationType.LIST, cardsPath);
      }

      decks.push({
        id: deckDoc.id,
        subjectId: d.subjectId,
        topicName: String(d.topicName || ''),
        cards,
        createdAtMs: toMillis(d.createdAt),
        updatedAtMs: toMillis(d.updatedAt),
      });
    }

    decks.sort((a, b) => b.updatedAtMs - a.updatedAtMs);
    return decks;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, decksPath);
  }
}

export async function saveDeckToCloud(uid: string, deck: StudyDeck): Promise<void> {
  const deckPath = `users/${uid}/decks/${deck.id}`;
  try {
    const batch = writeBatch(db);
    const stats = computeDeckStats(deck);
    const deckRef = doc(db, 'users', uid, 'decks', deck.id);
    batch.set(deckRef, {
      id: deck.id,
      ownerId: uid,
      subjectId: deck.subjectId,
      topicName: deck.topicName.trim().slice(0, TOPIC_NAME_MAX_LENGTH),
      cardCount: stats.total,
      masteredCount: stats.mastered,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    for (const card of deck.cards) {
      const cardRef = doc(db, 'users', uid, 'decks', deck.id, 'cards', card.id);
      batch.set(cardRef, {
        id: card.id,
        deckId: deck.id,
        ownerId: uid,
        front: card.front.trim().slice(0, CARD_FRONT_MAX_LENGTH),
        back: card.back.trim().slice(0, CARD_BACK_MAX_LENGTH),
        status: card.status,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, deckPath);
  }
}

export async function addCardToCloudDeck(
  uid: string,
  deck: StudyDeck,
  card: Flashcard
): Promise<void> {
  const cardPath = `users/${uid}/decks/${deck.id}/cards/${card.id}`;
  try {
    const batch = writeBatch(db);
    const cardRef = doc(db, 'users', uid, 'decks', deck.id, 'cards', card.id);
    batch.set(cardRef, {
      id: card.id,
      deckId: deck.id,
      ownerId: uid,
      front: card.front.trim().slice(0, CARD_FRONT_MAX_LENGTH),
      back: card.back.trim().slice(0, CARD_BACK_MAX_LENGTH),
      status: card.status,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const stats = computeDeckStats({ ...deck, cards: [...deck.cards, card] });
    const deckRef = doc(db, 'users', uid, 'decks', deck.id);
    batch.update(deckRef, {
      cardCount: stats.total,
      masteredCount: stats.mastered,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, cardPath);
  }
}

export async function updateCardStatusInCloud(
  uid: string,
  deck: StudyDeck,
  cardId: string,
  status: FlashcardStatus
): Promise<void> {
  const cardPath = `users/${uid}/decks/${deck.id}/cards/${cardId}`;
  try {
    const batch = writeBatch(db);
    const cardRef = doc(db, 'users', uid, 'decks', deck.id, 'cards', cardId);
    batch.update(cardRef, {
      status,
      updatedAt: serverTimestamp(),
    });

    const updatedCards = deck.cards.map((c) => (c.id === cardId ? { ...c, status } : c));
    const stats = computeDeckStats({ ...deck, cards: updatedCards });
    const deckRef = doc(db, 'users', uid, 'decks', deck.id);
    batch.update(deckRef, {
      cardCount: stats.total,
      masteredCount: stats.mastered,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, cardPath);
  }
}

export async function deleteCardFromCloud(
  uid: string,
  deck: StudyDeck,
  cardId: string
): Promise<void> {
  const cardPath = `users/${uid}/decks/${deck.id}/cards/${cardId}`;
  try {
    const batch = writeBatch(db);
    const cardRef = doc(db, 'users', uid, 'decks', deck.id, 'cards', cardId);
    batch.delete(cardRef);

    const remaining = deck.cards.filter((c) => c.id !== cardId);
    const stats = computeDeckStats({ ...deck, cards: remaining });
    const deckRef = doc(db, 'users', uid, 'decks', deck.id);
    batch.update(deckRef, {
      cardCount: stats.total,
      masteredCount: stats.mastered,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, cardPath);
  }
}

export async function deleteDeckFromCloud(uid: string, deck: StudyDeck): Promise<void> {
  const deckPath = `users/${uid}/decks/${deck.id}`;
  try {
    const batch = writeBatch(db);
    for (const card of deck.cards) {
      batch.delete(doc(db, 'users', uid, 'decks', deck.id, 'cards', card.id));
    }
    batch.delete(doc(db, 'users', uid, 'decks', deck.id));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, deckPath);
  }
}

export async function syncLocalDecksToCloud(
  uid: string,
  localDecks: StudyDeck[]
): Promise<StudyDeck[]> {
  const cloudDecks = await fetchCloudDecks(uid);
  const cloudIds = new Set(cloudDecks.map((d) => d.id));
  const merged = mergeLocalAndCloudDecks(localDecks, cloudDecks);

  for (const deck of localDecks) {
    if (!cloudIds.has(deck.id)) {
      await saveDeckToCloud(uid, deck);
    }
  }
  saveLocalDecks(merged);
  return merged;
}
