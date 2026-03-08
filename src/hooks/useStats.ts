import { useCallback } from 'react';
import { statsStorage } from '../adapters/statsStorage';
import type { SkillKey } from '../core/stats/types';

export function useStats() {
  const recordSession = useCallback(
    (skill: SkillKey, correct: number, total: number) => {
      return statsStorage.record(skill, correct, total);
    },
    []
  );

  return { recordSession };
}
