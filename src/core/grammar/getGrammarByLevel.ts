import type { Level, GrammarRule } from '../types';

import a1 from './data/a1.json';
import a2 from './data/a2.json';
import b1 from './data/b1.json';
import b2 from './data/b2.json';
import c1 from './data/c1.json';
import c2 from './data/c2.json';

const DATA: Record<Level, GrammarRule[]> = {
  a1: a1 as GrammarRule[],
  a2: a2 as GrammarRule[],
  b1: b1 as GrammarRule[],
  b2: b2 as GrammarRule[],
  c1: c1 as GrammarRule[],
  c2: c2 as GrammarRule[],
};

export function getGrammarByLevel(level: Level): GrammarRule[] {
  return DATA[level];
}

export function getAllGrammar(): GrammarRule[] {
  return Object.values(DATA).flat();
}
