import { useState, useCallback } from 'react';
import type { Deck, PracticeCardState } from '../core/types';
import { shuffle, buildCardState } from '../core/deck';

export function usePracticeSession(deck: Deck) {
  const [order, setOrder] = useState<number[]>([]);
  const [cursor, setCursor] = useState(0);
  const [cardState, setCardState] = useState<PracticeCardState | null>(null);
  const [sessionDone, setSessionDone] = useState(false);

  const start = useCallback(() => {
    const idx = shuffle(deck.map((_, i) => i));
    setOrder(idx);
    setCursor(0);
    setSessionDone(false);
    setCardState(buildCardState(deck[idx[0]], deck));
  }, [deck]);

  const next = useCallback(() => {
    const nextCursor = cursor + 1;
    if (nextCursor >= order.length) {
      setSessionDone(true);
      setCardState(null);
    } else {
      setCursor(nextCursor);
      setCardState(buildCardState(deck[order[nextCursor]], deck));
    }
  }, [cursor, order, deck]);

  const markAnswered = useCallback((correct: boolean) => {
    setCardState((prev) => prev ? { ...prev, answered: true, correct } : prev);
  }, []);

  const progress = order.length > 0 ? { current: cursor + 1, total: order.length } : null;

  return { cardState, start, next, markAnswered, sessionDone, progress };
}
