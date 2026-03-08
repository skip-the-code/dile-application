import type { Level, ReadingPassage } from '../types';
import { shuffle } from '../deck';

import a1 from './data/a1.json';
import a2 from './data/a2.json';
import b1 from './data/b1.json';
import b2 from './data/b2.json';
import c1 from './data/c1.json';
import c2 from './data/c2.json';

const DATA: Record<Level, ReadingPassage[]> = {
  a1: a1 as ReadingPassage[],
  a2: a2 as ReadingPassage[],
  b1: b1 as ReadingPassage[],
  b2: b2 as ReadingPassage[],
  c1: c1 as ReadingPassage[],
  c2: c2 as ReadingPassage[],
};

export function getReadingByLevel(level: Level): ReadingPassage[] {
  return DATA[level];
}

export function getRandomPassage(level: Level): ReadingPassage | null {
  const passages = DATA[level];
  if (!passages.length) return null;
  return shuffle(passages)[0];
}
