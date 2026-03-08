export interface DayActivity {
  date: string; // YYYY-MM-DD
  xp: number;
  sessions: number;
  correct: number;
  total: number;
}

export type SkillKey = 'vocab' | 'listening' | 'speaking' | 'reading' | 'grammar' | 'conversation';

export interface SkillStats {
  correct: number;
  total: number;
}

export interface StatsStore {
  streak: number;
  longestStreak: number;
  totalXP: number;
  totalSessions: number;
  lastActiveDate: string;
  history: DayActivity[];
  skills: Record<SkillKey, SkillStats>;
  achievements: string[];
}
