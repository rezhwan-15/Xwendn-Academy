export type SubjectId =
  | 'kurdish'
  | 'english'
  | 'arabic'
  | 'history'
  | 'geography'
  | 'economics'
  | 'math';

export type FlashcardStatus = 'learning' | 'mastered';

export type AppTab = 'home' | 'previous' | 'create' | 'room';

export interface SubjectMeta {
  id: SubjectId;
  name: string;
  description: string;
}

export interface Flashcard {
  id: string;
  deckId: string;
  front: string;
  back: string;
  status: FlashcardStatus;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface StudyDeck {
  id: string;
  subjectId: SubjectId;
  topicName: string;
  cards: Flashcard[];
  createdAtMs: number;
  updatedAtMs: number;
}

export interface CardDraft {
  id: string;
  front: string;
  back: string;
}

export interface DeckValidationErrors {
  subject?: string;
  topicName?: string;
  cards?: string;
}
