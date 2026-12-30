import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDeckFromDraft,
  computeDeckStats,
  findMatchingDeck,
  flattenSubjectCards,
  isValidSafeId,
  isValidSubjectId,
  mergeLocalAndCloudDecks,
  setCardStatusInDeck,
  VALID_SUBJECT_IDS,
  validateDeckDraft,
} from './deckLogic';

test('has exactly 7 subjects and excludes islamic education', () => {
  assert.equal(VALID_SUBJECT_IDS.length, 7);
  assert.equal(isValidSubjectId('math'), true);
  assert.equal(isValidSubjectId('economics'), true);
  assert.equal(isValidSubjectId('islamic'), false);
});

test('validateDeckDraft rejects empty topicName, invalid subject, or empty cards', () => {
  const invalid = validateDeckDraft({
    subjectId: null,
    topicName: '   ',
    cards: [],
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.subject);
  assert.ok(invalid.errors.topicName);
  assert.ok(invalid.errors.cards);

  const missingAnswer = validateDeckDraft({
    subjectId: 'kurdish',
    topicName: 'شیعری نوێ',
    cards: [{ id: 'c1', front: 'شاعیرێک ناوببە', back: '   ' }],
  });
  assert.equal(missingAnswer.valid, false);
  assert.ok(missingAnswer.errors.cards);
});

test('buildDeckFromDraft produces valid Firestore-safe IDs and trims strings', () => {
  const valid = validateDeckDraft({
    subjectId: 'economics',
    topicName: '  بازاڕ و نرخ  ',
    cards: [{ id: 'draft_1', front: '  خواست چییە؟ ', back: '  بڕی داواکراو  ' }],
  });
  assert.equal(valid.valid, true);

  const deck = buildDeckFromDraft({
    subjectId: 'economics',
    topicName: '  بازاڕ و نرخ  ',
    cards: [{ id: 'draft_1', front: '  خواست چییە؟ ', back: '  بڕی داواکراو  ' }],
    nowMs: 1000,
  });

  assert.equal(isValidSafeId(deck.id), true);
  assert.equal(deck.topicName, 'بازاڕ و نرخ');
  assert.equal(deck.cards[0].front, 'خواست چییە؟');
  assert.equal(deck.cards[0].back, 'بڕی داواکراو');
  assert.equal(deck.cards[0].status, 'learning');
});

test('findMatchingDeck and flattenSubjectCards combine subject cards chronologically with newest last', () => {
  const d1 = buildDeckFromDraft({
    subjectId: 'kurdish',
    topicName: 'ئەدەب',
    cards: [{ id: 'c1', front: 'Q1', back: 'A1' }],
    nowMs: 1000,
  });
  const d2 = buildDeckFromDraft({
    subjectId: 'kurdish',
    topicName: 'ڕێزمان',
    cards: [{ id: 'c2', front: 'Q2', back: 'A2' }],
    nowMs: 2000,
  });

  assert.equal(findMatchingDeck([d2, d1], 'kurdish', ' ئەدەب ')?.id, d1.id);
  const combined = flattenSubjectCards([d2, d1], 'kurdish');
  assert.equal(combined.length, 2);
  assert.equal(combined[0].topicName, 'ئەدەب');
  assert.equal(combined[1].topicName, 'ڕێزمان');
});

test('setCardStatusInDeck and computeDeckStats calculate mastery accurately', () => {
  const deck = buildDeckFromDraft({
    subjectId: 'math',
    topicName: 'لێکدانەوە',
    cards: [
      { id: 'c1', front: 'Q1', back: 'A1' },
      { id: 'c2', front: 'Q2', back: 'A2' },
    ],
    nowMs: 2000,
  });

  assert.deepEqual(computeDeckStats(deck), {
    total: 2,
    mastered: 0,
    learning: 2,
    progressPercent: 0,
  });

  const updated = setCardStatusInDeck(deck, 'c1', 'mastered', 3000);
  assert.deepEqual(computeDeckStats(updated), {
    total: 2,
    mastered: 1,
    learning: 1,
    progressPercent: 50,
  });
});

test('mergeLocalAndCloudDecks preserves newest edits without duplicates', () => {
  const local = [
    buildDeckFromDraft({
      subjectId: 'history',
      topicName: 'شۆڕش',
      cards: [{ id: 'c1', front: 'Q', back: 'A' }],
      nowMs: 5000,
    }),
  ];
  const cloudOlder = [{ ...local[0], topicName: 'شۆڕشی کۆن', updatedAtMs: 4000 }];
  const merged = mergeLocalAndCloudDecks(local, cloudOlder);
  assert.equal(merged.length, 1);
  assert.equal(merged[0].topicName, 'شۆڕش');
});
