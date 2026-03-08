import type { Score } from './types';

export function initScore(): Score {
  return { correct: 0, total: 0 };
}

export function recordAnswer(score: Score, correct: boolean): Score {
  return {
    correct: score.correct + (correct ? 1 : 0),
    total: score.total + 1,
  };
}

export function calcPercent(score: Score): number {
  if (score.total === 0) return 0;
  return Math.round((score.correct / score.total) * 100);
}

export function motivationalMessage(pct: number): string {
  if (pct >= 90) return '¡Excelente! You nailed it 🔥';
  if (pct >= 75) return '¡Muy bien! Solid work 💪';
  if (pct >= 55) return '¡Bien! Keep at it 📈';
  if (pct >= 30) return 'Good effort — practice makes perfect 🌱';
  return 'Tough session — you\'ll get there! 💡';
}
