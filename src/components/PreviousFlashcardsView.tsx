import { Home } from 'lucide-react';
import { SUBJECTS } from '../data/subjects';
import type { FlashcardStatus, StudyDeck, SubjectId } from '../types/study';
import { flattenSubjectCards } from '../utils/deckLogic';
import { FlashcardStudyView } from './FlashcardStudyView';
import { SubjectIllustration } from './SubjectIllustrations';

interface PreviousFlashcardsViewProps {
  decks: StudyDeck[];
  selectedSubject: SubjectId | null;
  focusCardId: string | null;
  onSelectSubject: (subjectId: SubjectId | null) => void;
  onGoHome: () => void;
  onGoToCreate: (presetSubject?: SubjectId) => void;
  onToggleCardStatus: (deckId: string, cardId: string, status: FlashcardStatus) => void;
  onDeleteCard: (deckId: string, cardId: string) => Promise<void> | void;
}

export function PreviousFlashcardsView({
  decks,
  selectedSubject,
  focusCardId,
  onSelectSubject,
  onGoHome,
  onGoToCreate,
  onToggleCardStatus,
  onDeleteCard,
}: PreviousFlashcardsViewProps) {
  if (selectedSubject) {
    const subjectCards = flattenSubjectCards(decks, selectedSubject);

    return (
      <FlashcardStudyView
        subjectId={selectedSubject}
        cards={subjectCards}
        initialCardId={focusCardId}
        onBackToSubjects={() => onSelectSubject(null)}
        onGoHome={onGoHome}
        onGoToCreate={onGoToCreate}
        onToggleStatus={onToggleCardStatus}
        onDeleteCard={onDeleteCard}
      />
    );
  }

  // Default 7 Subject Cards Grid
  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white sm:text-2xl">فلاشکاردی پێشوو</h1>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">
            وانەیەک هەڵبژێرە بۆ بینین و خوێندنی فلاشکاردە پاشەکەوتکراوەکان
          </p>
        </div>

        <button
          type="button"
          onClick={onGoHome}
          className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/10"
        >
          <Home className="h-4 w-4" />
          <span>گەڕانەوە</span>
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 sm:gap-3.5">
        {SUBJECTS.map((subject, index) => {
          const subjectCards = flattenSubjectCards(decks, subject.id);
          const isLastOddMobile = index === SUBJECTS.length - 1;

          return (
            <button
              key={subject.id}
              type="button"
              onClick={() => onSelectSubject(subject.id)}
              className={`subject-tile group flex min-h-[124px] sm:min-h-[154px] flex-col items-center justify-center gap-2.5 rounded-2xl border border-white/10 p-3.5 sm:p-4 text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                isLastOddMobile ? 'col-span-2 sm:col-span-1' : ''
              }`}
            >
              <SubjectIllustration
                subjectId={subject.id}
                className="h-13 w-13 sm:h-16 sm:w-16 transition-transform duration-200 group-hover:scale-105"
              />
              <div>
                <span className="block text-sm sm:text-base font-bold text-white">
                  {subject.name}
                </span>
                <span className="mt-0.5 block text-xs text-slate-400 tabular-nums">
                  {subjectCards.length} فلاشکارد
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
