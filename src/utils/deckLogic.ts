import type {
  CardDraft,
  DeckValidationErrors,
  Flashcard,
  FlashcardStatus,
  StudyDeck,
  SubjectId,
} from '../types/study';

export const VALID_SUBJECT_IDS: readonly SubjectId[] = [
  'kurdish',
  'english',
  'arabic',
  'history',
  'geography',
  'economics',
  'math',
] as const;

export const TOPIC_NAME_MAX_LENGTH = 120;
export const CARD_FRONT_MAX_LENGTH = 800;
export const CARD_BACK_MAX_LENGTH = 1500;
const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]+$/;

export interface CombinedSubjectCard extends Flashcard {
  topicName: string;
}

export function isValidSubjectId(value: string): value is SubjectId {
  return (VALID_SUBJECT_IDS as readonly string[]).includes(value);
}

export function isValidSafeId(id: string): boolean {
  return typeof id === 'string' && id.length >= 1 && id.length <= 128 && SAFE_ID_REGEX.test(id);
}

export function generateSafeId(prefix: string): string {
  const cleanPrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 20) || 'item';
  const timePart = Date.now().toString(36);
  const randPart = Math.random().toString(36).slice(2, 8);
  return `${cleanPrefix}_${timePart}_${randPart}`;
}

export function validateDeckDraft(input: {
  subjectId: string | null;
  topicName: string;
  cards: CardDraft[];
}): { valid: boolean; errors: DeckValidationErrors } {
  const errors: DeckValidationErrors = {};

  if (!input.subjectId || !isValidSubjectId(input.subjectId)) {
    errors.subject = 'تکایە یەکێک لە ٧ وانەکە هەڵبژێرە';
  }

  const trimmedTopic = input.topicName.trim();
  if (!trimmedTopic) {
    errors.topicName = 'تکایە ناوی بابەت بنووسە';
  } else if (trimmedTopic.length > TOPIC_NAME_MAX_LENGTH) {
    errors.topicName = `ناوی بابەت نابێت لە ${TOPIC_NAME_MAX_LENGTH} پیت زیاتر بێت`;
  }

  if (!input.cards.length) {
    errors.cards = 'تکایە پرسیار و وەڵام بنووسە';
  } else {
    for (const card of input.cards) {
      const front = card.front.trim();
      const back = card.back.trim();
      if (!front || !back) {
        errors.cards = 'پێویستە پرسیار و وەڵام بە تەواوی بنووسیت';
        break;
      }
      if (front.length > CARD_FRONT_MAX_LENGTH) {
        errors.cards = `ڕووی پێشەوە نابێت لە ${CARD_FRONT_MAX_LENGTH} پیت زیاتر بێت`;
        break;
      }
      if (back.length > CARD_BACK_MAX_LENGTH) {
        errors.cards = `ڕووی دواوە نابێت لە ${CARD_BACK_MAX_LENGTH} پیت زیاتر بێت`;
        break;
      }
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function findMatchingDeck(
  decks: StudyDeck[],
  subjectId: SubjectId,
  topicName: string
): StudyDeck | undefined {
  const normalized = topicName.trim().toLocaleLowerCase();
  return decks.find(
    (d) => d.subjectId === subjectId && d.topicName.trim().toLocaleLowerCase() === normalized
  );
}

export function flattenSubjectCards(
  decks: StudyDeck[],
  subjectId: SubjectId
): CombinedSubjectCard[] {
  const subjectDecks = decks.filter((d) => d.subjectId === subjectId);
  const combined: CombinedSubjectCard[] = [];
  for (const deck of subjectDecks) {
    for (const card of deck.cards) {
      combined.push({
        ...card,
        topicName: deck.topicName,
      });
    }
  }
  return combined.sort((a, b) => a.createdAtMs - b.createdAtMs);
}

export function buildDeckFromDraft(input: {
  subjectId: SubjectId;
  topicName: string;
  cards: CardDraft[];
  nowMs?: number;
}): StudyDeck {
  const now = input.nowMs ?? Date.now();
  const deckId = generateSafeId('deck');
  const cards: Flashcard[] = input.cards.map((draft, idx) => ({
    id: isValidSafeId(draft.id) ? draft.id : generateSafeId(`card_${idx}`),
    deckId,
    front: draft.front.trim().slice(0, CARD_FRONT_MAX_LENGTH),
    back: draft.back.trim().slice(0, CARD_BACK_MAX_LENGTH),
    status: 'learning',
    createdAtMs: now + idx,
    updatedAtMs: now + idx,
  }));

  return {
    id: deckId,
    subjectId: input.subjectId,
    topicName: input.topicName.trim().slice(0, TOPIC_NAME_MAX_LENGTH),
    cards,
    createdAtMs: now,
    updatedAtMs: now,
  };
}

export function setCardStatusInDeck(
  deck: StudyDeck,
  cardId: string,
  status: FlashcardStatus,
  nowMs = Date.now()
): StudyDeck {
  return {
    ...deck,
    updatedAtMs: nowMs,
    cards: deck.cards.map((card) =>
      card.id === cardId ? { ...card, status, updatedAtMs: nowMs } : card
    ),
  };
}

export function computeDeckStats(deck: StudyDeck): {
  total: number;
  mastered: number;
  learning: number;
  progressPercent: number;
} {
  const total = deck.cards.length;
  const mastered = deck.cards.filter((c) => c.status === 'mastered').length;
  const learning = total - mastered;
  const progressPercent = total === 0 ? 0 : Math.round((mastered / total) * 100);
  return { total, mastered, learning, progressPercent };
}

export function mergeLocalAndCloudDecks(
  localDecks: StudyDeck[],
  cloudDecks: StudyDeck[]
): StudyDeck[] {
  const map = new Map<string, StudyDeck>();
  for (const deck of cloudDecks) {
    map.set(deck.id, deck);
  }
  for (const deck of localDecks) {
    const existing = map.get(deck.id);
    if (!existing || deck.updatedAtMs > existing.updatedAtMs) {
      map.set(deck.id, deck);
    }
  }
  return Array.from(map.values()).sort((a, b) => a.createdAtMs - b.createdAtMs);
}
