import type { StatsStore, SkillKey, DayActivity } from '../core/stats/types';

const KEY = 'dile_stats';

const EMPTY_SKILLS = (): StatsStore['skills'] => ({
  vocab:        { correct: 0, total: 0 },
  listening:    { correct: 0, total: 0 },
  speaking:     { correct: 0, total: 0 },
  reading:      { correct: 0, total: 0 },
  grammar:      { correct: 0, total: 0 },
  conversation: { correct: 0, total: 0 },
});

const DEFAULTS: StatsStore = {
  streak: 0,
  longestStreak: 0,
  totalXP: 0,
  totalSessions: 0,
  lastActiveDate: '',
  history: [],
  skills: EMPTY_SKILLS(),
  achievements: [],
};

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function yesterdayStr() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

const ACHIEVEMENT_CHECKS: { id: string; check: (s: StatsStore) => boolean }[] = [
  { id: 'first_session',  check: (s) => s.totalSessions >= 1 },
  { id: 'streak_3',       check: (s) => s.streak >= 3 },
  { id: 'streak_7',       check: (s) => s.streak >= 7 },
  { id: 'streak_30',      check: (s) => s.streak >= 30 },
  { id: 'xp_100',         check: (s) => s.totalXP >= 100 },
  { id: 'xp_500',         check: (s) => s.totalXP >= 500 },
  { id: 'xp_1000',        check: (s) => s.totalXP >= 1000 },
  { id: 'xp_5000',        check: (s) => s.totalXP >= 5000 },
  { id: 'words_50',       check: (s) => s.skills.vocab.total >= 50 },
  { id: 'words_200',      check: (s) => s.skills.vocab.total >= 200 },
  { id: 'words_500',      check: (s) => s.skills.vocab.total >= 500 },
  { id: 'sessions_10',    check: (s) => s.totalSessions >= 10 },
  { id: 'sessions_50',    check: (s) => s.totalSessions >= 50 },
  { id: 'all_skills',     check: (s) => Object.values(s.skills).every((sk) => sk.total > 0) },
  { id: 'accuracy_90',    check: (s) => {
    const total = Object.values(s.skills).reduce((a, sk) => a + sk.total, 0);
    const correct = Object.values(s.skills).reduce((a, sk) => a + sk.correct, 0);
    return total >= 20 && (correct / total) >= 0.9;
  }},
];

export const statsStorage = {
  get(): StatsStore {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return { ...DEFAULTS, skills: EMPTY_SKILLS() };
      const parsed = JSON.parse(raw) as Partial<StatsStore>;
      return {
        ...DEFAULTS,
        ...parsed,
        skills: { ...EMPTY_SKILLS(), ...(parsed.skills ?? {}) },
      };
    } catch {
      return { ...DEFAULTS, skills: EMPTY_SKILLS() };
    }
  },

  record(skill: SkillKey, correct: number, total: number): StatsStore {
    const stats = this.get();
    const t = todayStr();

    // XP formula: each correct = 10xp, completing a session = 25xp bonus
    const sessionBonus = total > 0 ? 25 : 0;
    const xp = correct * 10 + sessionBonus;

    // Streak
    if (stats.lastActiveDate !== t) {
      if (stats.lastActiveDate === yesterdayStr()) {
        stats.streak += 1;
      } else if (stats.lastActiveDate !== t) {
        stats.streak = 1;
      }
      stats.longestStreak = Math.max(stats.longestStreak, stats.streak);
      stats.lastActiveDate = t;
    }

    // Totals
    stats.totalXP += xp;
    stats.totalSessions += 1;

    // Skills
    if (!stats.skills[skill]) stats.skills[skill] = { correct: 0, total: 0 };
    stats.skills[skill].correct += correct;
    stats.skills[skill].total += total;

    // History
    let day = stats.history.find((d) => d.date === t);
    if (!day) {
      day = { date: t, xp: 0, sessions: 0, correct: 0, total: 0 } as DayActivity;
      stats.history.push(day);
    }
    day.xp += xp;
    day.sessions += 1;
    day.correct += correct;
    day.total += total;

    // Keep last 90 days
    stats.history = stats.history
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-90);

    // Achievements
    for (const ach of ACHIEVEMENT_CHECKS) {
      if (!stats.achievements.includes(ach.id) && ach.check(stats)) {
        stats.achievements.push(ach.id);
      }
    }

    localStorage.setItem(KEY, JSON.stringify(stats));
    return stats;
  },

  reset() {
    localStorage.removeItem(KEY);
  },
};
