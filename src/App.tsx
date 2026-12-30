import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { Headphones, Layers, Menu, PlusCircle, X } from 'lucide-react';
import { CreateFlashcardView } from './components/CreateFlashcardView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { NavigationDrawer } from './components/NavigationDrawer';
import { PreviousFlashcardsView } from './components/PreviousFlashcardsView';
import { StudyRoomView } from './components/StudyRoomView';
import { WelcomeHomeView } from './components/WelcomeHomeView';
import { auth, signInWithGmail, signOutAccount } from './firebase';
import {
  addCardToCloudDeck,
  deleteCardFromCloud,
  deleteDeckFromCloud,
  loadLocalDecks,
  saveDeckToCloud,
  saveLocalDecks,
  syncLocalDecksToCloud,
  syncUserProfile,
  updateCardStatusInCloud,
} from './services/studyStorage';
import type {
  AppTab,
  CardDraft,
  Flashcard,
  FlashcardStatus,
  StudyDeck,
  SubjectId,
} from './types/study';
import {
  buildDeckFromDraft,
  CARD_BACK_MAX_LENGTH,
  CARD_FRONT_MAX_LENGTH,
  findMatchingDeck,
  generateSafeId,
  isValidSafeId,
  setCardStatusInDeck,
} from './utils/deckLogic';

function getInitialTab(): AppTab {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      return 'previous';
    }
  }
  return 'home';
}

function StudyAppContent() {
  const [user, setUser] = useState<User | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [decks, setDecks] = useState<StudyDeck[]>(() => loadLocalDecks());
  const [activeTab, setActiveTab] = useState<AppTab>(() => getInitialTab());
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | null>(null);
  const [focusCardId, setFocusCardId] = useState<string | null>(null);
  const [createPresetSubject, setCreatePresetSubject] = useState<SubjectId | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);

      if (nextUser) {
        try {
          await syncUserProfile(nextUser);
          const merged = await syncLocalDecksToCloud(nextUser.uid, loadLocalDecks());
          setDecks(merged);
        } catch (error) {
          console.error('Cloud sync error:', error);
        }
      }
    });
    return unsubscribe;
  }, []);

  const handleLogin = async () => {
    setAuthNotice(null);
    try {
      await signInWithGmail();
    } catch (error: unknown) {
      const code = (error as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthNotice('چوونەژوورەوە هەڵوەشێنرایەوە. کەی بتەوێت دووبارە لە مێنوو کلیک لە Login بکە.');
      } else if (code === 'auth/popup-blocked') {
        setAuthNotice('پەنجەرەی هەڵبژاردنی Gmail ڕێگری لێکرا؛ تکایە ڕێگە بە پەنجەرەی نوێ بدە.');
      } else {
        setAuthNotice('نەتوانرا پەیوەندی بە هەژماری Gmail بکەین. دووبارە هەوڵبدەرەوە.');
      }
    }
  };

  const handleLogout = async () => {
    await signOutAccount();
    setAuthNotice(null);
  };

  const updateDecksState = (updater: (prev: StudyDeck[]) => StudyDeck[]) => {
    setDecks((prev) => {
      const next = updater(prev);
      saveLocalDecks(next);
      return next;
    });
  };

  const handleCreateDeck = async (input: {
    subjectId: SubjectId;
    topicName: string;
    cards: CardDraft[];
  }): Promise<{ deckId: string; cardId: string }> => {
    const matching = findMatchingDeck(decks, input.subjectId, input.topicName);

    if (matching && input.cards.length > 0) {
      const draft = input.cards[0];
      const now = Date.now();
      const newCard: Flashcard = {
        id: isValidSafeId(draft.id) ? draft.id : generateSafeId('card'),
        deckId: matching.id,
        front: draft.front.trim().slice(0, CARD_FRONT_MAX_LENGTH),
        back: draft.back.trim().slice(0, CARD_BACK_MAX_LENGTH),
        status: 'learning',
        createdAtMs: now,
        updatedAtMs: now,
      };

      updateDecksState((prev) =>
        prev.map((d) =>
          d.id === matching.id
            ? { ...d, updatedAtMs: now, cards: [...d.cards, newCard] }
            : d
        )
      );

      if (user) {
        await addCardToCloudDeck(user.uid, matching, newCard);
      }
      return { deckId: matching.id, cardId: newCard.id };
    }

    const newDeck = buildDeckFromDraft(input);
    updateDecksState((prev) => [...prev, newDeck]);

    if (user) {
      await saveDeckToCloud(user.uid, newDeck);
    }
    return { deckId: newDeck.id, cardId: newDeck.cards[0]?.id ?? '' };
  };

  const handleToggleCardStatus = async (
    deckId: string,
    cardId: string,
    status: FlashcardStatus
  ) => {
    const targetDeck = decks.find((d) => d.id === deckId);
    if (!targetDeck) return;

    updateDecksState((prev) =>
      prev.map((d) => (d.id === deckId ? setCardStatusInDeck(d, cardId, status) : d))
    );

    if (user) {
      await updateCardStatusInCloud(user.uid, targetDeck, cardId, status);
    }
  };

  const handleDeleteCard = async (deckId: string, cardId: string) => {
    const targetDeck = decks.find((d) => d.id === deckId);
    if (!targetDeck) return;

    const remainingCards = targetDeck.cards.filter((c) => c.id !== cardId);
    const now = Date.now();

    if (remainingCards.length === 0) {
      updateDecksState((prev) => prev.filter((d) => d.id !== deckId));
      if (user) {
        await deleteDeckFromCloud(user.uid, targetDeck);
      }
      return;
    }

    updateDecksState((prev) =>
      prev.map((d) =>
        d.id === deckId
          ? { ...d, updatedAtMs: now, cards: remainingCards }
          : d
      )
    );

    if (user) {
      await deleteCardFromCloud(user.uid, targetDeck, cardId);
    }
  };

  const handleGoToCreate = (presetSubject?: SubjectId) => {
    setCreatePresetSubject(presetSubject ?? null);
    setActiveTab('create');
  };

  const handleOpenCreatedDeck = (subjectId: SubjectId, cardId: string) => {
    setSelectedSubject(subjectId);
    setFocusCardId(cardId);
    setActiveTab('previous');
  };

  const handleSelectTab = (tab: AppTab) => {
    setActiveTab(tab);
    if (tab === 'previous') {
      setFocusCardId(null);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col pb-24">
      {/* Top Bar matching reference: Brand on Right (start in RTL), Menu button on Left (end in RTL), no G pill */}
      <header className="sticky top-0 z-30 border-b border-white/5 bg-[#060d1f]/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => {
              setActiveTab('home');
              setSelectedSubject(null);
              setFocusCardId(null);
            }}
            className="text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            Xwendn Academy
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="کردنەوەی مێنوو"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-100 transition hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-5 sm:px-6">
        {authNotice && (
          <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-amber-400/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-100">
            <span>{authNotice}</span>
            <button
              type="button"
              onClick={() => setAuthNotice(null)}
              aria-label="داخستنی ئاگادارکردنەوە"
              className="rounded-lg p-1 text-amber-200 hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <section className="app-surface-card rounded-3xl border border-white/10 p-4 shadow-2xl sm:p-6">
          {activeTab === 'home' ? (
            <WelcomeHomeView />
          ) : activeTab === 'create' ? (
            <CreateFlashcardView
              key={createPresetSubject ?? 'default'}
              initialSubject={createPresetSubject}
              onCreateDeck={handleCreateDeck}
              onOpenCreatedDeck={handleOpenCreatedDeck}
              onGoHome={() => handleSelectTab('home')}
            />
          ) : activeTab === 'room' ? (
            <StudyRoomView
              user={user}
              onGoHome={() => handleSelectTab('home')}
            />
          ) : (
            <PreviousFlashcardsView
              decks={decks}
              selectedSubject={selectedSubject}
              focusCardId={focusCardId}
              onSelectSubject={(subjectId) => {
                setSelectedSubject(subjectId);
                setFocusCardId(null);
              }}
              onGoHome={() => handleSelectTab('home')}
              onGoToCreate={handleGoToCreate}
              onToggleCardStatus={handleToggleCardStatus}
              onDeleteCard={handleDeleteCard}
            />
          )}
        </section>
      </main>

      {/* Floating Bottom Tab Bar: 3 tabs matching Screenshot */}
      <nav
        aria-label="گەڕانی خوارەوە"
        className="fixed bottom-4 left-1/2 z-40 w-[calc(100%-1.5rem)] max-w-lg -translate-x-1/2 rounded-full border border-white/10 bg-[#0b152c]/95 p-1.5 shadow-2xl backdrop-blur-md"
      >
        <div className="grid grid-cols-3 gap-1">
          <button
            type="button"
            onClick={() => handleSelectTab('create')}
            aria-current={activeTab === 'create' ? 'page' : undefined}
            className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-2 py-2 text-[11px] font-semibold transition sm:px-3 sm:text-xs whitespace-nowrap ${
              activeTab === 'create'
                ? 'bg-[#25324c] text-white shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <PlusCircle className="hidden h-4 w-4 shrink-0 sm:block" />
            <span>درووستکردنی فلاشکارد</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectTab('previous')}
            aria-current={activeTab === 'previous' ? 'page' : undefined}
            className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-2 py-2 text-[11px] font-semibold transition sm:px-3 sm:text-xs whitespace-nowrap ${
              activeTab === 'previous'
                ? 'bg-[#25324c] text-white shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Layers className="hidden h-4 w-4 shrink-0 sm:block" />
            <span>فلاشکاردی پێشوو</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectTab('room')}
            aria-current={activeTab === 'room' ? 'page' : undefined}
            className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-2 py-2 text-[11px] font-semibold transition sm:px-3 sm:text-xs whitespace-nowrap ${
              activeTab === 'room'
                ? 'bg-[#25324c] text-white shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Headphones className="hidden h-4 w-4 shrink-0 sm:block" />
            <span>ژووری خوێندن</span>
          </button>
        </div>
      </nav>

      {/* Slide-out Drawer */}
      <NavigationDrawer
        isOpen={drawerOpen}
        user={user}
        decks={decks}
        activeTab={activeTab}
        onClose={() => setDrawerOpen(false)}
        onSelectTab={handleSelectTab}
        onSelectSubject={(subjectId) => {
          setSelectedSubject(subjectId);
          setFocusCardId(null);
          setActiveTab('previous');
        }}
        onLogin={handleLogin}
        onLogout={handleLogout}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StudyAppContent />
    </ErrorBoundary>
  );
}
