import type { StudyDeck, SubjectId, SubjectMeta } from '../types/study';

export const SUBJECTS: SubjectMeta[] = [
  {
    id: 'history',
    name: 'مێژوو',
    description: 'ڕووداوە مێژووییەکان و سەردەمەکان',
  },
  {
    id: 'geography',
    name: 'جوگرافیا',
    description: 'نەخشە، کەشوهەوا و سرووشت',
  },
  {
    id: 'economics',
    name: 'ئابووری',
    description: 'بازاڕ، خواست، خستنەڕوو و دارایی',
  },
  {
    id: 'math',
    name: 'بیرکاری',
    description: 'یاساکان، هاوکێشە و شیکاری',
  },
  {
    id: 'english',
    name: 'ئینگلیزی',
    description: 'وشەکان، ڕێزمان و خوێندنەوە',
  },
  {
    id: 'arabic',
    name: 'عەرەبی',
    description: 'ڕێزمان، وێژە و ڕەوانبێژی',
  },
  {
    id: 'kurdish',
    name: 'کوردی',
    description: 'ئەدەب، ڕێزمان و شاعیران',
  },
];

export const SUBJECT_CREATE_ORDER: SubjectId[] = [
  'kurdish',
  'english',
  'arabic',
  'history',
  'geography',
  'economics',
  'math',
];

export const SUBJECT_MAP: Record<SubjectId, SubjectMeta> = SUBJECTS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<SubjectId, SubjectMeta>
);

const BASE_TS = 1700000000000;

export const STARTER_DECKS: StudyDeck[] = [
  {
    id: 'starter_kurdish_1',
    subjectId: 'kurdish',
    topicName: 'ئەدەبی کلاسیکی کوردی',
    createdAtMs: BASE_TS,
    updatedAtMs: BASE_TS,
    cards: [
      {
        id: 'starter_k_c1',
        deckId: 'starter_kurdish_1',
        front: 'دامەزرێنەری قوتابخانەی شیعری بابان کێیە؟',
        back: 'نالی (مەلا خدری ئەحمەدی شاوەیسی میکایلی) بە پێشەنگ و دامەزرێنەری قوتابخانەی بابان دادەنرێت.',
        status: 'learning',
        createdAtMs: BASE_TS,
        updatedAtMs: BASE_TS,
      },
      {
        id: 'starter_k_c2',
        deckId: 'starter_kurdish_1',
        front: 'مەبەست لە «جۆری وشە» لە ڕێزمانی کوردیدا چییە؟',
        back: 'دەستنیشانکردنی ڕۆڵی وشەیە لە ڕستەدا وەک: ناو، جێناو، ئاوەڵناو، کردار، ئاوەڵکردار و ئامراز.',
        status: 'learning',
        createdAtMs: BASE_TS + 1,
        updatedAtMs: BASE_TS + 1,
      },
    ],
  },
  {
    id: 'starter_english_1',
    subjectId: 'english',
    topicName: 'Tenses & Vocabulary',
    createdAtMs: BASE_TS + 10,
    updatedAtMs: BASE_TS + 10,
    cards: [
      {
        id: 'starter_e_c1',
        deckId: 'starter_english_1',
        front: 'کەی Present Perfect بەکاردەهێنین؟',
        back: 'بۆ کارێک لە ڕابردوودا ڕوویداوە و کاریگەرییەکەی تا ئێستا ماوە، بە یاسای: Subject + have/has + Past Participle.',
        status: 'learning',
        createdAtMs: BASE_TS + 11,
        updatedAtMs: BASE_TS + 11,
      },
      {
        id: 'starter_e_c2',
        deckId: 'starter_english_1',
        front: 'واتای وشەی «Resilient» چییە؟',
        back: 'خۆڕاگر / توانای هەستانەوەی خێرا دوای سەختی و کێشەکان.',
        status: 'learning',
        createdAtMs: BASE_TS + 12,
        updatedAtMs: BASE_TS + 12,
      },
    ],
  },
  {
    id: 'starter_arabic_1',
    subjectId: 'arabic',
    topicName: 'أساسيات النحو',
    createdAtMs: BASE_TS + 20,
    updatedAtMs: BASE_TS + 20,
    cards: [
      {
        id: 'starter_a_c1',
        deckId: 'starter_arabic_1',
        front: 'ما هو الفاعل وما علامة رفعه الأصلية؟',
        back: 'اسم مرفوع يدل على من قام بالفعل، وعلامة رفعه الأصلية هي الضمة الظاهرة أو المقدرة.',
        status: 'learning',
        createdAtMs: BASE_TS + 21,
        updatedAtMs: BASE_TS + 21,
      },
    ],
  },
  {
    id: 'starter_history_1',
    subjectId: 'history',
    topicName: 'شۆڕشەکانی کوردستان',
    createdAtMs: BASE_TS + 30,
    updatedAtMs: BASE_TS + 30,
    cards: [
      {
        id: 'starter_h_c1',
        deckId: 'starter_history_1',
        front: 'حکوومەتی مەلیک مەحموود لە کەی و لە کوێ ڕاگەیەنرا؟',
        back: 'لە ساڵی ١٩١٨ لە شاری سلێمانی یەکەمین حکوومەتی کوردی بە سەرۆکایەتی شێخ مەحموودی حەفید دامەزرا.',
        status: 'learning',
        createdAtMs: BASE_TS + 31,
        updatedAtMs: BASE_TS + 31,
      },
    ],
  },
  {
    id: 'starter_geography_1',
    subjectId: 'geography',
    topicName: 'کەشوهەوا و تۆپۆگرافیا',
    createdAtMs: BASE_TS + 40,
    updatedAtMs: BASE_TS + 40,
    cards: [
      {
        id: 'starter_g_c1',
        deckId: 'starter_geography_1',
        front: 'جیاوازی نێوان کەش (Weather) و ئاووهەوا (Climate) چییە؟',
        back: 'کەش باری بەرگەهەوایە لە ماوەیەکی کورتدا، بەڵام ئاووهەوا تێکڕای باری کەشە لە ماوەیەکی درێژخایەندا (٣٠ ساڵ یان زیاتر).',
        status: 'learning',
        createdAtMs: BASE_TS + 41,
        updatedAtMs: BASE_TS + 41,
      },
    ],
  },
  {
    id: 'starter_economics_1',
    subjectId: 'economics',
    topicName: 'یاسای خواست و خستنەڕوو',
    createdAtMs: BASE_TS + 50,
    updatedAtMs: BASE_TS + 50,
    cards: [
      {
        id: 'starter_ec_c1',
        deckId: 'starter_economics_1',
        front: 'یاسای خواست (Law of Demand) دەڵێت چی؟',
        back: 'لە کاتی جێگیربوونی هۆکارەکانی تردا، بە بەرزبوونەوەی نرخی کاڵا بڕی داواکراو دادەبەزێت و بە پێچەوانەوە.',
        status: 'learning',
        createdAtMs: BASE_TS + 51,
        updatedAtMs: BASE_TS + 51,
      },
    ],
  },
  {
    id: 'starter_math_1',
    subjectId: 'math',
    topicName: 'نەخشە و لێکۆڵینەوە',
    createdAtMs: BASE_TS + 60,
    updatedAtMs: BASE_TS + 60,
    cards: [
      {
        id: 'starter_m_c1',
        deckId: 'starter_math_1',
        front: 'یاسای داتاشراوی نەخشەی توان f(x) = xⁿ چییە؟',
        back: "f'(x) = n · xⁿ⁻¹ (توانەکە دەبێتە هاوکۆلکە و یەک لە توانەکە کەم دەکرێتەوە).",
        status: 'learning',
        createdAtMs: BASE_TS + 61,
        updatedAtMs: BASE_TS + 61,
      },
    ],
  },
];
