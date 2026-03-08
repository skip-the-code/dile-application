import type { Card, Level } from '../types';
import { shuffle } from '../deck';

import a1 from './data/a1.json';
import a2 from './data/a2.json';
import b1 from './data/b1.json';
import b2 from './data/b2.json';
import c1 from './data/c1.json';
import c2 from './data/c2.json';

type RawEntry = { spanish: string; english: string };

const DATA: Record<Level, RawEntry[]> = { a1, a2, b1, b2, c1, c2 };

export function getVocabByLevel(level: Level, count: number): Card[] {
  const entries = DATA[level];
  const shuffled = shuffle(entries);
  return shuffled.slice(0, Math.min(count, shuffled.length)).map((e, i) => ({
    id: `${level}-${i}`,
    spanish: e.spanish,
    english: e.english,
  }));
}

export function getAllVocabByLevel(level: Level): Card[] {
  return DATA[level].map((e, i) => ({
    id: `${level}-${i}`,
    spanish: e.spanish,
    english: e.english,
  }));
}
