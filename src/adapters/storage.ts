import type { Deck } from '../core/types';

const KEY = 'spanish-vocab-deck';

export const storage = {
  getDeck(): Deck | null {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? (JSON.parse(raw) as Deck) : null;
    } catch {
      return null;
    }
  },
  saveDeck(deck: Deck): void {
    try {
      localStorage.setItem(KEY, JSON.stringify(deck));
    } catch {
      // storage full or unavailable — fail silently
    }
  },
  clearDeck(): void {
    localStorage.removeItem(KEY);
  },
};
