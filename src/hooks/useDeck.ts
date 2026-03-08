import { useState, useCallback } from 'react';
import type { Deck } from '../core/types';
import { storage } from '../adapters/storage';

export function useDeck() {
  const [deck, setDeckState] = useState<Deck>(() => storage.getDeck() ?? []);

  const setDeck = useCallback((newDeck: Deck) => {
    setDeckState(newDeck);
    storage.saveDeck(newDeck);
  }, []);

  const clearDeck = useCallback(() => {
    setDeckState([]);
    storage.clearDeck();
  }, []);

  return { deck, setDeck, clearDeck };
}
