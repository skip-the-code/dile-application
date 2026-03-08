export interface Card {
  id: string;
  spanish: string;
  english: string;
}

export type Deck = Card[];

export type PracticeMode = 'type' | 'reveal' | 'multiple-choice';

export type Level = 'a1' | 'a2' | 'b1' | 'b2' | 'c1' | 'c2';

export interface LevelMeta {
  id: Level;
  label: string;
  shortLabel: string;
  description: string;
  color: string;
}

export interface PracticeCardState {
  card: Card;
  mode: PracticeMode;
  answered: boolean;
  correct: boolean | null;
  choices: string[];
}

// ── Score ──────────────────────────────────────────────
export interface Score {
  correct: number;
  total: number;
}

// ── Reading ────────────────────────────────────────────
export interface ReadingQuestion {
  q: string;
  options: string[];
  correct: number; // index into options
}

export interface ReadingPassage {
  id: string;
  level: Level;
  title: string;
  text: string;
  questions: ReadingQuestion[];
}

// ── Grammar ────────────────────────────────────────────
export interface GrammarExample {
  es: string;
  en: string;
}

export interface GrammarExercise {
  type: 'fill' | 'conjugate' | 'choose' | 'translate';
  prompt: string;
  answer: string;
  choices?: string[];
  hint?: string;
}

export interface GrammarRule {
  id: string;
  level: Level;
  category: string;
  title: string;
  rule: string;
  explanation?: string;
  examples: GrammarExample[];
  exercises?: GrammarExercise[];
}

export interface Phrase {
  es: string;
  en: string;
  context?: string;
  literal?: string;
}

export interface PhraseCategory {
  id: string;
  title: string;
  titleEs: string;
  description: string;
  color: string;
  phrases: Phrase[];
}

// ── User Profile ──────────────────────────────────────────
export interface UserProfile {
  name: string;
  level: Level;
}

// ── Conversation mode ─────────────────────────────────────
export interface ConversationPrompt {
  appText: string;
  appHint: string;
  keywords: string[];
  followUp?: string;
  followUpHint?: string;
}

export interface ConversationTopic {
  id: string;
  title: string;
  titleEs: string;
  description: string;
  level: Level;
  theme: string;
  intro: string;
  introHint: string;
  prompts: ConversationPrompt[];
  closing: string;
  closingHint: string;
}

// ── Vocabulary Library ────────────────────────────────────
export interface ThemeCard {
  es: string;
  en: string;
  example?: string;
  exampleEn?: string;
}

export interface VocabTheme {
  id: string;
  title: string;
  titleEs: string;
  description: string;
  color: string;
  available: boolean;
  cards: ThemeCard[];
}
