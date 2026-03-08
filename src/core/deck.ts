import type { Card, PracticeMode, PracticeCardState } from './types';

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function pickMode(): PracticeMode {
  const modes: PracticeMode[] = ['type', 'reveal', 'multiple-choice'];
  return modes[Math.floor(Math.random() * modes.length)];
}

export function buildChoices(card: Card, deck: Card[]): string[] {
  const others = deck.filter((c) => c.id !== card.id);
  const distractors = shuffle(others)
    .slice(0, 3)
    .map((c) => c.english);
  return shuffle([card.english, ...distractors]);
}

export function buildCardState(card: Card, deck: Card[]): PracticeCardState {
  const mode = pickMode();
  return {
    card,
    mode,
    answered: false,
    correct: null,
    choices: mode === 'multiple-choice' ? buildChoices(card, deck) : [],
  };
}

export function normalizeAnswer(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9áéíóúüñ\s]/g, '').trim();
}

/** Strip leading English articles (the, a, an) and Spanish articles */
function stripArticles(s: string): string {
  return s
    .replace(/^(the|an?)\s+/i, '')
    .replace(/^(el|la|los|las|un|una|unos|unas)\s+/i, '')
    .trim();
}

/**
 * Flexible answer check:
 *  - Case-insensitive, ignores punctuation
 *  - Accepts any variant separated by "/" in the english field
 *  - Accepts answer with OR without leading articles
 *    e.g. "sport" matches "the sport", and vice versa
 */
export function checkAnswer(userInput: string, card: Card): boolean {
  const userNorm       = normalizeAnswer(userInput);
  const userNoArticle  = normalizeAnswer(stripArticles(userInput));

  const acceptable = card.english.split('/').flatMap((s) => {
    const norm      = normalizeAnswer(s.trim());
    const noArticle = normalizeAnswer(stripArticles(s.trim()));
    return [norm, noArticle];
  });

  return acceptable.includes(userNorm) || acceptable.includes(userNoArticle);
}
