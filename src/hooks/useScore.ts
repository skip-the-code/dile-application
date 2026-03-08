import { useState, useCallback } from 'react';
import { initScore, recordAnswer } from '../core/score';
import type { Score } from '../core/types';

export function useScore() {
  const [score, setScore] = useState<Score>(initScore());

  const record = useCallback((correct: boolean) => {
    setScore((prev) => recordAnswer(prev, correct));
  }, []);

  const reset = useCallback(() => {
    setScore(initScore());
  }, []);

  return { score, record, reset };
}
