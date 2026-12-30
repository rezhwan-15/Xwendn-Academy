export interface RoomParticipant {
  id: string;
  name: string;
  photoURL?: string;
  isMicOn: boolean;
  isSpeaking: boolean;
}

export interface EphemeralChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  sentAtMs: number;
}

export const CHAT_MESSAGE_MAX_LENGTH = 500;

export function sanitizeChatText(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, CHAT_MESSAGE_MAX_LENGTH);
}

export function sanitizeDisplayName(raw?: string | null): string {
  const cleaned = (raw || '').replace(/\s+/g, ' ').trim().slice(0, 60);
  return cleaned || 'خوێندکار';
}

export function upsertParticipant(
  list: RoomParticipant[],
  participant: RoomParticipant
): RoomParticipant[] {
  const idx = list.findIndex((p) => p.id === participant.id);
  if (idx === -1) {
    return [...list, participant];
  }
  const next = [...list];
  next[idx] = participant;
  return next;
}

export function removeParticipant(list: RoomParticipant[], participantId: string): RoomParticipant[] {
  return list.filter((p) => p.id !== participantId);
}

export function appendEphemeralMessage(
  messages: EphemeralChatMessage[],
  incoming: EphemeralChatMessage,
  maxMessages = 100
): EphemeralChatMessage[] {
  if (messages.some((m) => m.id === incoming.id)) {
    return messages;
  }
  const next = [...messages, incoming];
  if (next.length > maxMessages) {
    return next.slice(next.length - maxMessages);
  }
  return next;
}

export function clearSessionOnLeave(): {
  inRoom: boolean;
  messages: EphemeralChatMessage[];
  isMicOn: boolean;
} {
  return {
    inRoom: false,
    messages: [],
    isMicOn: false,
  };
}
