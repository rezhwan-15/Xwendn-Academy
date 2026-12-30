import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Home,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { SUBJECT_MAP } from '../data/subjects';
import type { FlashcardStatus, SubjectId } from '../types/study';
import type { CombinedSubjectCard } from '../utils/deckLogic';
import { SubjectIllustration } from './SubjectIllustrations';

interface FlashcardStudyViewProps {
  subjectId: SubjectId;
  cards: CombinedSubjectCard[];
  initialCardId?: string | null;
  onBackToSubjects: () => void;
  onGoHome: () => void;
  onGoToCreate: (subjectId: SubjectId) => void;
  onToggleStatus: (deckId: string, cardId: string, status: FlashcardStatus) => void;
  onDeleteCard: (deckId: string, cardId: string) => Promise<void> | void;
}

export function FlashcardStudyView({
  subjectId,
  cards,
  initialCardId = null,
  onBackToSubjects,
  onGoHome,
  onGoToCreate,
  onToggleStatus,
  onDeleteCard,
}: FlashcardStudyViewProps) {
  const [currentIndex, setCurrentIndex] = useState(() => {
    if (initialCardId) {
      const idx = cards.findIndex((c) => c.id === initialCardId);
      if (idx >= 0) return idx;
    }
    return 0;
  });
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    if (!initialCardId) return;
    const idx = cards.findIndex((c) => c.id === initialCardId);
    if (idx >= 0) {
      setCurrentIndex(idx);
      setIsFlipped(false);
    }
  }, [initialCardId, cards]);

  const subject = SUBJECT_MAP[subjectId];
  const total = cards.length;
  const mastered = cards.filter((c) => c.status === 'mastered').length;
  const progressPercent = total === 0 ? 0 : Math.round((mastered / total) * 100);
  const safeIndex = total === 0 ? 0 : Math.min(currentIndex, total - 1);
  const currentCard = cards[safeIndex];

  const handleFlip = () => setIsFlipped((prev) => !prev);

  const handleNext = () => {
    if (cards.length <= 1) return;
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % cards.length);
  };

  const handlePrev = () => {
    if (cards.length <= 1) return;
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleMarkStatus = (status: FlashcardStatus) => {
    if (!currentCard) return;
    onToggleStatus(currentCard.deckId, currentCard.id, status);
    if (safeIndex < cards.length - 1) {
      setIsFlipped(false);
      setCurrentIndex(safeIndex + 1);
    }
  };

  const handleDeleteCurrent = async () => {
    if (!currentCard) return;
    await onDeleteCard(currentCard.deckId, currentCard.id);
    setIsFlipped(false);
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  };

  return (
    <div className="space-y-5">
      {/* Top Subject Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={onBackToSubjects}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs sm:text-sm font-medium text-slate-200 transition hover:bg-white/10"
        >
          <ArrowRight className="h-4 w-4" />
          <span>هەموو وانەکان</span>
        </button>

        <div className="flex items-center gap-2 text-center">
          <SubjectIllustration subjectId={subjectId} className="h-8 w-8 sm:h-9 sm:w-9 shrink-0" />
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white">{subject.name}</h2>
            {currentCard && (
              <p className="text-xs text-emerald-300/90">بابەت: {currentCard.topicName}</p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onGoHome}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs sm:text-sm font-medium text-slate-200 transition hover:bg-white/10"
        >
          <Home className="h-4 w-4" />
          <span>گەڕانەوە</span>
        </button>
      </div>

      {/* Progress Strip */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-300 tabular-nums">
          <span>
            کارت {total === 0 ? 0 : safeIndex + 1} لە {total}
          </span>
          <span>
            فێربوو: {mastered} / {total} ({progressPercent}%)
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-emerald-400 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Unified Single Flashcard with Swapped Arrow Navigation (Next on Right, Prev on Left in RTL) */}
      {!currentCard ? (
        <div className="rounded-2xl border border-white/10 bg-[#15202b] px-6 py-12 text-center">
          <BookOpen className="mx-auto mb-3 h-10 w-10 text-emerald-400/70" />
          <p className="text-base font-semibold text-white">
            هێشتا هیچ فلاشکاردێک بۆ {subject.name} درووست نەکراوە
          </p>
          <p className="mt-1 text-sm text-slate-400">
            لە بەشی درووستکردنی فلاشکارد کارتێک بۆ ئەم وانەیە درووست بکە.
          </p>
          <button
            type="button"
            onClick={() => onGoToCreate(subjectId)}
            className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
          >
            <Plus className="h-4 w-4" />
            <span>درووستکردنی فلاشکارد</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Next Arrow (Right in RTL) */}
            <button
              type="button"
              onClick={handleNext}
              disabled={cards.length <= 1}
              aria-label="کارتی دواتر"
              className="hidden sm:inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-emerald-400/35 bg-emerald-500/15 text-emerald-200 transition hover:bg-emerald-500/25 disabled:opacity-30"
            >
              <ArrowRight className="h-5 w-5" />
            </button>

            <div className="perspective-1000 flex-1">
              <button
                type="button"
                onClick={handleFlip}
                aria-label={isFlipped ? 'پیشاندانی پرسیار' : 'پیشاندانی وەڵام'}
                className="relative block min-h-[270px] w-full text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-3xl"
              >
                <div
                  className={`preserve-3d relative min-h-[270px] w-full transition-transform duration-500 ${
                    isFlipped ? 'rotate-y-180' : ''
                  }`}
                >
                  {/* Front Face */}
                  <div className="backface-hidden absolute inset-0 flex flex-col justify-between rounded-3xl border border-white/10 bg-[#15202b] p-6 shadow-xl">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>پرسیار</span>
                      <span>
                        {currentCard.status === 'mastered' ? 'تێگەیشتووم' : 'لە خوێندندایە'}
                      </span>
                    </div>
                    <p className="my-auto text-lg font-semibold leading-relaxed text-white sm:text-xl">
                      {currentCard.front}
                    </p>
                    <p className="text-xs text-emerald-300/80">کلیک بکە بۆ بینینی وەڵام</p>
                  </div>

                  {/* Back Face */}
                  <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-3xl border border-emerald-400/30 bg-[#10292b] p-6 shadow-xl">
                    <div className="flex items-center justify-between text-xs text-emerald-300">
                      <span>وەڵام</span>
                      <span>{currentCard.topicName}</span>
                    </div>
                    <p className="my-auto text-base font-medium leading-relaxed text-emerald-50 sm:text-lg">
                      {currentCard.back}
                    </p>
                    <p className="text-xs text-emerald-200/70">کلیک بکە بۆ گەڕانەوە بۆ پرسیار</p>
                  </div>
                </div>
              </button>
            </div>

            {/* Previous Arrow (Left in RTL) */}
            <button
              type="button"
              onClick={handlePrev}
              disabled={cards.length <= 1}
              aria-label="کارتی پێشوو"
              className="hidden sm:inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-100 transition hover:bg-white/10 disabled:opacity-30"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          </div>

          {/* Primary Arrow Navigation Bar (Swapped: کارتی دواتر on Right, کارتی پێشوو on Left in RTL) */}
          <div className="flex items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#0b152c]/80 p-2">
            <button
              type="button"
              onClick={handleNext}
              disabled={cards.length <= 1}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3 py-2 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-500/25 disabled:opacity-35"
            >
              <ArrowRight className="h-4 w-4" />
              <span>کارتی دواتر</span>
            </button>

            <span className="px-2 text-xs font-semibold text-slate-300 tabular-nums">
              {safeIndex + 1} / {cards.length}
            </span>

            <button
              type="button"
              onClick={handlePrev}
              disabled={cards.length <= 1}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-white/5 px-3 py-2 text-sm font-semibold text-slate-100 transition hover:bg-white/10 disabled:opacity-35"
            >
              <span>کارتی پێشوو</span>
              <ArrowLeft className="h-4 w-4" />
            </button>
          </div>

          {/* Study Mastery + Delete Row */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={handleDeleteCurrent}
              aria-label="سڕینەوەی ئەم کارتە"
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3.5 text-xs font-medium text-rose-300 transition hover:bg-rose-500/15"
            >
              <Trash2 className="h-4 w-4" />
              <span>سڕینەوە</span>
            </button>

            <div className="flex flex-1 items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => handleMarkStatus('learning')}
                className={`inline-flex min-h-[44px] flex-1 sm:flex-none items-center justify-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition ${
                  currentCard.status === 'learning'
                    ? 'border-amber-400/40 bg-amber-500/15 text-amber-200'
                    : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                <RotateCcw className="h-4 w-4" />
                <span>دووبارەکردنەوە</span>
              </button>

              <button
                type="button"
                onClick={() => handleMarkStatus('mastered')}
                className={`inline-flex min-h-[44px] flex-1 sm:flex-none items-center justify-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                  currentCard.status === 'mastered'
                    ? 'border-emerald-400 bg-emerald-500 text-slate-950'
                    : 'border-emerald-400/30 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>تێگەیشتم</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
