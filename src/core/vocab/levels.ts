import type { Level, LevelMeta } from '../types';

export const LEVELS: LevelMeta[] = [
  { id: 'a1', label: 'A1 · Beginner',           shortLabel: 'A1', description: 'Greetings, numbers, basic needs',                      color: '#48bb78' },
  { id: 'a2', label: 'A2 · Elementary',          shortLabel: 'A2', description: 'Daily life, transport, simple conversations',           color: '#38b2ac' },
  { id: 'b1', label: 'B1 · Intermediate',        shortLabel: 'B1', description: 'Work, money, feelings, common phrases',                 color: '#4299e1' },
  { id: 'b2', label: 'B2 · Upper-Intermediate',  shortLabel: 'B2', description: 'Business, formal contexts, idiomatic expressions',      color: '#667eea' },
  { id: 'c1', label: 'C1 · Advanced',            shortLabel: 'C1', description: 'Complex discourse, abstract ideas, formal writing',     color: '#9f7aea' },
  { id: 'c2', label: 'C2 · Native-level',        shortLabel: 'C2', description: 'Nuanced vocabulary, literary and specialist language',  color: '#ed64a6' },
];

export const LEVEL_IDS: Level[] = LEVELS.map((l) => l.id);

export function getLevelMeta(id: Level): LevelMeta {
  return LEVELS.find((l) => l.id === id)!;
}
