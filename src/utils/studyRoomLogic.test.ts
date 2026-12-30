import test from 'node:test';
import assert from 'node:assert/strict';
import {
  appendEphemeralMessage,
  CHAT_MESSAGE_MAX_LENGTH,
  clearSessionOnLeave,
  removeParticipant,
  sanitizeChatText,
  sanitizeDisplayName,
  upsertParticipant,
} from './studyRoomLogic';

test('sanitizeChatText trims and enforces max length', () => {
  assert.equal(sanitizeChatText('   سڵاو   هاوڕێیان  '), 'سڵاو هاوڕێیان');
  const longText = 'ئ'.repeat(CHAT_MESSAGE_MAX_LENGTH + 50);
  assert.equal(sanitizeChatText(longText).length, CHAT_MESSAGE_MAX_LENGTH);
});

test('sanitizeDisplayName falls back to Kurdish default when empty', () => {
  assert.equal(sanitizeDisplayName('   '), 'خوێندکار');
  assert.equal(sanitizeDisplayName('ڕێژا'), 'ڕێژا');
});

test('upsertParticipant and removeParticipant are idempotent', () => {
  const p1 = { id: 'u1', name: 'ئازاد', isMicOn: false, isSpeaking: false };
  const added = upsertParticipant([], p1);
  assert.equal(added.length, 1);

  const updated = upsertParticipant(added, { ...p1, isMicOn: true });
  assert.equal(updated.length, 1);
  assert.equal(updated[0].isMicOn, true);

  const removed = removeParticipant(updated, 'u1');
  assert.equal(removed.length, 0);
});

test('appendEphemeralMessage deduplicates by id and clearSessionOnLeave wipes messages', () => {
  const msg = {
    id: 'm1',
    senderId: 'u1',
    senderName: 'ئازاد',
    text: 'سڵاو',
    sentAtMs: 1000,
  };
  const once = appendEphemeralMessage([], msg);
  const twice = appendEphemeralMessage(once, msg);
  assert.equal(twice.length, 1);

  const cleared = clearSessionOnLeave();
  assert.equal(cleared.inRoom, false);
  assert.equal(cleared.messages.length, 0);
  assert.equal(cleared.isMicOn, false);
});
