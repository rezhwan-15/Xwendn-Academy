import { useState } from 'react';
import { CheckCircle2, Home } from 'lucide-react';
import { SUBJECT_CREATE_ORDER, SUBJECT_MAP } from '../data/subjects';
import type { CardDraft, DeckValidationErrors, SubjectId } from '../types/study';
import {
  CARD_BACK_MAX_LENGTH,
  CARD_FRONT_MAX_LENGTH,
  TOPIC_NAME_MAX_LENGTH,
  generateSafeId,
  validateDeckDraft,
} from '../utils/deckLogic';
import { SubjectIllustration } from './SubjectIllustrations';

interface CreateFlashcardViewProps {
  initialSubject?: SubjectId | null;
  onCreateDeck: (input: {
    subjectId: SubjectId;
    topicName: string;
    cards: CardDraft[];
  }) => Promise<{ deckId: string; cardId: string }>;
  onOpenCreatedDeck: (subjectId: SubjectId, cardId: string) => void;
  onGoHome: () => void;
}

export function CreateFlashcardView({
  initialSubject = null,
  onCreateDeck,
  onOpenCreatedDeck,
  onGoHome,
}: CreateFlashcardViewProps) {
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | null>(initialSubject);
  const [topicName, setTopicName] = useState('');
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [errors, setErrors] = useState<DeckValidationErrors>({});
  const [isSaving, setIsSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState<{
    cardId: string;
    subjectId: SubjectId;
    topicName: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cards: CardDraft[] = [{ id: generateSafeId('card'), front, back }];
    const validation = validateDeckDraft({
      subjectId: selectedSubject,
      topicName,
      cards,
    });

    if (!validation.valid || !selectedSubject) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setIsSaving(true);
    try {
      const created = await onCreateDeck({
        subjectId: selectedSubject,
        topicName,
        cards,
      });
      setSavedBanner({
        cardId: created.cardId,
        subjectId: selectedSubject,
        topicName: topicName.trim(),
      });
      setFront('');
      setBack('');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white sm:text-2xl">درووستکردنی فلاشکارد</h1>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">
            یەکێک لە ٧ وانەکە هەڵبژێرە، ناوی بابەت بنووسە و فلاشکاردەکەت پاشەکەوت بکە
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

      {savedBanner && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-400/35 bg-emerald-500/15 px-4 py-3.5"
        >
          <div className="flex items-center gap-2.5 text-sm text-emerald-100">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
            <span>
              فلاشکاردەکە بۆ بابەتی «{savedBanner.topicName}» لە{' '}
              {SUBJECT_MAP[savedBanner.subjectId].name} پاشەکەوت کرا.
            </span>
          </div>
          <button
            type="button"
            onClick={() => onOpenCreatedDeck(savedBanner.subjectId, savedBanner.cardId)}
            className="min-h-[40px] rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
          >
            کردنەوەی فلاشکاردەکان
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        {/* Step 1: 7 Subject Choices */}
        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold text-slate-200">
            ١. وانەکە هەڵبژێرە (٧ هەڵبژاردن)
          </legend>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
            {SUBJECT_CREATE_ORDER.map((subjectId) => {
              const meta = SUBJECT_MAP[subjectId];
              const isSelected = selectedSubject === subjectId;
              return (
                <button
                  key={subjectId}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    setSelectedSubject(subjectId);
                    if (errors.subject) setErrors((prev) => ({ ...prev, subject: undefined }));
                  }}
                  className={`flex min-h-[96px] flex-col items-center justify-center gap-2 rounded-2xl border p-3 text-center transition ${
                    isSelected
                      ? 'border-emerald-400 bg-emerald-500/15 text-white shadow-sm'
                      : 'border-white/10 bg-[#15202b] text-slate-300 hover:border-white/25 hover:bg-[#1c2a38]'
                  }`}
                >
                  <SubjectIllustration subjectId={subjectId} className="h-10 w-10" />
                  <span className="text-sm font-semibold whitespace-nowrap">{meta.name}</span>
                </button>
              );
            })}
          </div>
          {errors.subject && <p className="text-xs text-rose-400">{errors.subject}</p>}
        </fieldset>

        {/* Step 2: Topic Name */}
        <div className="space-y-2">
          <label htmlFor="topic-name-input" className="block text-sm font-semibold text-slate-200">
            ٢. ناوی بابەت
          </label>
          <input
            id="topic-name-input"
            type="text"
            value={topicName}
            maxLength={TOPIC_NAME_MAX_LENGTH}
            onChange={(e) => {
              setTopicName(e.target.value);
              if (errors.topicName) setErrors((prev) => ({ ...prev, topicName: undefined }));
            }}
            placeholder="بۆ نموونە: شاعیرانی بابان، بازاڕ و نرخ، ڕێزمانی ئینگلیزی..."
            className="w-full min-h-[48px] rounded-xl border border-white/15 bg-[#081024] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
          />
          {errors.topicName && <p className="text-xs text-rose-400">{errors.topicName}</p>}
        </div>

        {/* Step 3: Single Clean Flashcard Question & Answer */}
        <div className="space-y-3 rounded-2xl bg-[#0b152c]/70 p-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="card-front-single" className="block text-xs text-slate-300">
                پرسیار (ڕووی پێشەوە)
              </label>
              <textarea
                id="card-front-single"
                value={front}
                maxLength={CARD_FRONT_MAX_LENGTH}
                onChange={(e) => {
                  setFront(e.target.value);
                  if (errors.cards) setErrors((prev) => ({ ...prev, cards: undefined }));
                }}
                rows={3}
                placeholder="پرسیار یان زاراوە بنووسە..."
                className="w-full rounded-xl border border-white/15 bg-[#081024] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="card-back-single" className="block text-xs text-slate-300">
                وەڵام (ڕووی دواوە)
              </label>
              <textarea
                id="card-back-single"
                value={back}
                maxLength={CARD_BACK_MAX_LENGTH}
                onChange={(e) => {
                  setBack(e.target.value);
                  if (errors.cards) setErrors((prev) => ({ ...prev, cards: undefined }));
                }}
                rows={3}
                placeholder="وەڵام یان ڕوونکردنەوە بنووسە..."
                className="w-full rounded-xl border border-white/15 bg-[#081024] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
              />
            </div>
          </div>

          {errors.cards && <p className="text-xs text-rose-400">{errors.cards}</p>}
        </div>

        {/* Submit CTA */}
        <div className="flex items-center justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="w-full sm:w-auto min-h-[48px] rounded-xl bg-emerald-500 px-8 py-3 text-sm font-bold text-slate-950 transition hover:bg-emerald-400 active:scale-[0.99] disabled:opacity-60"
          >
            {isSaving ? 'پاشەکەوت دەکرێت...' : 'پاشەکەوتکردنی فلاشکارد'}
          </button>
        </div>
      </form>
    </div>
  );
}
