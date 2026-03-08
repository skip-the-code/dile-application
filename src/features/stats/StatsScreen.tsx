import { useState, useEffect } from 'react';
import {
  Flame, Star, Target, Zap, BookOpen, Headphones, Mic,
  FileText, GraduationCap, MessageCircle, Trophy, Lock,
  TrendingUp,
} from 'lucide-react';
import { statsStorage } from '../../adapters/statsStorage';
import type { StatsStore, SkillKey } from '../../core/stats/types';
import './Stats.css';

/* ── Achievement definitions ── */
const ACHIEVEMENTS = [
  { id: 'first_session', emoji: '🎯', label: 'First Step',     desc: 'Complete your first session' },
  { id: 'streak_3',      emoji: '🔥', label: '3-Day Streak',   desc: 'Practice 3 days in a row' },
  { id: 'streak_7',      emoji: '🔥', label: 'Week Warrior',   desc: 'Practice 7 days in a row' },
  { id: 'streak_30',     emoji: '🌟', label: 'Month Master',   desc: 'Practice 30 days in a row' },
  { id: 'xp_100',        emoji: '⚡', label: '100 XP',         desc: 'Earn 100 experience points' },
  { id: 'xp_500',        emoji: '💫', label: '500 XP',         desc: 'Earn 500 experience points' },
  { id: 'xp_1000',       emoji: '💎', label: '1,000 XP',       desc: 'Earn 1,000 experience points' },
  { id: 'xp_5000',       emoji: '👑', label: '5,000 XP',       desc: 'Earn 5,000 experience points' },
  { id: 'words_50',      emoji: '📖', label: '50 Words',        desc: 'Practice 50 vocabulary words' },
  { id: 'words_200',     emoji: '📚', label: '200 Words',       desc: 'Practice 200 vocabulary words' },
  { id: 'words_500',     emoji: '🎓', label: '500 Words',       desc: 'Practice 500 vocabulary words' },
  { id: 'sessions_10',   emoji: '🏃', label: '10 Sessions',    desc: 'Complete 10 practice sessions' },
  { id: 'sessions_50',   emoji: '🏋️', label: '50 Sessions',    desc: 'Complete 50 practice sessions' },
  { id: 'all_skills',    emoji: '🌍', label: 'All-Rounder',    desc: 'Try every skill at least once' },
  { id: 'accuracy_90',   emoji: '🎯', label: 'Sharpshooter',   desc: '90%+ accuracy over 20+ answers' },
];

/* ── Skill metadata ── */
const SKILLS: { key: SkillKey; label: string; icon: React.ReactNode; color: string }[] = [
  { key: 'vocab',        label: 'Vocabulary',   icon: <BookOpen size={15} />,       color: '#c0392b' },
  { key: 'listening',    label: 'Listening',    icon: <Headphones size={15} />,     color: '#3b82f6' },
  { key: 'speaking',     label: 'Speaking',     icon: <Mic size={15} />,            color: '#0d9488' },
  { key: 'reading',      label: 'Reading',      icon: <FileText size={15} />,       color: '#7c3aed' },
  { key: 'grammar',      label: 'Grammar',      icon: <GraduationCap size={15} />,  color: '#ec4899' },
  { key: 'conversation', label: 'Conversation', icon: <MessageCircle size={15} />,  color: '#f59e0b' },
];

/* ── Helpers ── */
function getLast14Days(): string[] {
  const days: string[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
}

function getDayLabel(dateStr: string): string {
  const d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString('en', { weekday: 'short' }).slice(0, 1);
}

function fmtDate(dateStr: string): string {
  if (!dateStr) return '—';
  return new Date(dateStr + 'T12:00:00').toLocaleDateString('en', {
    month: 'long', day: 'numeric',
  });
}

function getLevelFromXP(xp: number): { level: number; label: string; nextXP: number } {
  const thresholds = [0, 100, 300, 700, 1500, 3000, 6000, 12000, 25000, 50000];
  const labels = ['Novato', 'Aprendiz', 'Estudiante', 'Hablante', 'Conversador',
                  'Fluido', 'Avanzado', 'Experto', 'Maestro', 'Nativo'];
  let level = thresholds.length - 1;
  for (let i = 0; i < thresholds.length; i++) {
    if (xp < thresholds[i]) { level = i - 1; break; }
  }
  return {
    level: Math.max(0, level),
    label: labels[Math.max(0, level)] ?? 'Nativo',
    nextXP: thresholds[Math.min(level + 1, thresholds.length - 1)] ?? 50000,
  };
}

/* ── Component ── */
export function StatsScreen() {
  const [stats, setStats] = useState<StatsStore>(() => statsStorage.get());
  const [tab, setTab] = useState<'overview' | 'skills' | 'achievements'>('overview');

  // Refresh stats whenever the page becomes visible (e.g. after completing a practice session)
  useEffect(() => {
    const refresh = () => setStats(statsStorage.get());
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') refresh();
    });
    return () => window.removeEventListener('focus', refresh);
  }, []);

  const last14 = getLast14Days();
  const historyMap = Object.fromEntries(stats.history.map((d) => [d.date, d]));
  const maxXP = Math.max(...last14.map((d) => historyMap[d]?.xp ?? 0), 1);

  const totalCorrect = Object.values(stats.skills).reduce((a, s) => a + s.correct, 0);
  const totalAnswers = Object.values(stats.skills).reduce((a, s) => a + s.total, 0);
  const accuracy = totalAnswers > 0 ? Math.round((totalCorrect / totalAnswers) * 100) : 0;
  const weekXP = last14.slice(-7).reduce((a, d) => a + (historyMap[d]?.xp ?? 0), 0);

  const lvl = getLevelFromXP(stats.totalXP);
  const lvlProgress = lvl.level < 9
    ? Math.round((stats.totalXP / lvl.nextXP) * 100)
    : 100;

  const unlockedCount = ACHIEVEMENTS.filter((a) => stats.achievements.includes(a.id)).length;

  return (
    <div className="stats-screen">
      {/* ── Page header ── */}
      <div className="stats-page-header">
        <div>
          <h1 className="stats-title">Your Progress</h1>
          <p className="stats-sub">Track your Spanish learning journey</p>
        </div>
        <div className="stats-level-badge">
          <span className="stats-level-num">Lv {lvl.level}</span>
          <span className="stats-level-label">{lvl.label}</span>
        </div>
      </div>

      {/* ── XP level bar ── */}
      <div className="stats-xp-bar-card">
        <div className="stats-xp-bar-header">
          <span className="stats-xp-bar-label">{lvl.label}</span>
          <span className="stats-xp-bar-xp">{stats.totalXP.toLocaleString()} / {lvl.nextXP.toLocaleString()} XP</span>
        </div>
        <div className="stats-xp-track">
          <div className="stats-xp-fill" style={{ width: `${lvlProgress}%` }} />
        </div>
      </div>

      {/* ── Hero stat cards ── */}
      <div className="stats-hero-grid">
        <div className="stats-hero-card stats-streak-card">
          <Flame size={20} className="stats-hero-icon" style={{ color: '#f97316' }} />
          <div className="stats-hero-num">{stats.streak}</div>
          <div className="stats-hero-label">Day streak</div>
        </div>
        <div className="stats-hero-card">
          <Star size={20} className="stats-hero-icon" style={{ color: '#f59e0b' }} />
          <div className="stats-hero-num">{stats.totalXP.toLocaleString()}</div>
          <div className="stats-hero-label">Total XP</div>
        </div>
        <div className="stats-hero-card">
          <Target size={20} className="stats-hero-icon" style={{ color: '#3b82f6' }} />
          <div className="stats-hero-num">{accuracy > 0 ? `${accuracy}%` : '—'}</div>
          <div className="stats-hero-label">Accuracy</div>
        </div>
        <div className="stats-hero-card">
          <Zap size={20} className="stats-hero-icon" style={{ color: '#8b5cf6' }} />
          <div className="stats-hero-num">{stats.totalSessions}</div>
          <div className="stats-hero-label">Sessions</div>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="stats-tabs">
        {(['overview', 'skills', 'achievements'] as const).map((t) => (
          <button
            key={t}
            className={`stats-tab ${tab === t ? 'stats-tab-active' : ''}`}
            onClick={() => setTab(t)}
          >
            {t === 'overview' ? 'Overview' : t === 'skills' ? 'Skills' : `Achievements (${unlockedCount})`}
          </button>
        ))}
      </div>

      {/* ── Overview tab ── */}
      {tab === 'overview' && (
        <>
          {/* 14-day activity chart */}
          <div className="stats-card">
            <div className="stats-card-header">
              <h2 className="stats-card-title">Activity</h2>
              <span className="stats-card-sub">{weekXP} XP this week</span>
            </div>
            <div className="stats-bar-chart">
              {last14.map((date) => {
                const dayData = historyMap[date];
                const xp = dayData?.xp ?? 0;
                const pct = Math.max((xp / maxXP) * 100, xp > 0 ? 6 : 0);
                const isToday = date === new Date().toISOString().slice(0, 10);
                return (
                  <div key={date} className="stats-bar-col" title={`${xp} XP`}>
                    <div className="stats-bar-track">
                      <div
                        className={`stats-bar-fill ${isToday ? 'stats-bar-today' : ''}`}
                        style={{ height: `${pct}%` }}
                      />
                    </div>
                    <span className={`stats-bar-day ${isToday ? 'stats-bar-day-today' : ''}`}>
                      {getDayLabel(date)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick stats row */}
          <div className="stats-quick-row">
            <div className="stats-quick-card">
              <TrendingUp size={16} style={{ color: 'var(--red)' }} />
              <div className="stats-quick-num">{stats.longestStreak}</div>
              <div className="stats-quick-label">Best streak</div>
            </div>
            <div className="stats-quick-card">
              <BookOpen size={16} style={{ color: '#7c3aed' }} />
              <div className="stats-quick-num">{totalAnswers}</div>
              <div className="stats-quick-label">Answers given</div>
            </div>
            <div className="stats-quick-card">
              <Trophy size={16} style={{ color: '#f59e0b' }} />
              <div className="stats-quick-num">{unlockedCount}/{ACHIEVEMENTS.length}</div>
              <div className="stats-quick-label">Achievements</div>
            </div>
          </div>

          {/* Last active */}
          {stats.lastActiveDate && (
            <div className="stats-last-active">
              <Flame size={13} style={{ color: '#f97316', flexShrink: 0 }} />
              <span>Last active: {fmtDate(stats.lastActiveDate)}</span>
              {stats.streak === 0 && <span className="stats-streak-lost">— streak lost</span>}
            </div>
          )}
        </>
      )}

      {/* ── Skills tab ── */}
      {tab === 'skills' && (
        <div className="stats-card">
          <h2 className="stats-card-title">Skills Breakdown</h2>
          <div className="stats-skill-list">
            {SKILLS.map(({ key, label, icon, color }) => {
              const s = stats.skills[key];
              const acc = s.total > 0 ? Math.round((s.correct / s.total) * 100) : null;
              return (
                <div key={key} className="stats-skill-row">
                  <div className="stats-skill-icon" style={{ color, background: `${color}18` }}>
                    {icon}
                  </div>
                  <div className="stats-skill-body">
                    <div className="stats-skill-header">
                      <span className="stats-skill-label">{label}</span>
                      <span className="stats-skill-acc" style={{ color: acc !== null ? color : 'var(--text-faint)' }}>
                        {acc !== null ? `${acc}%` : '—'}
                      </span>
                    </div>
                    <div className="stats-skill-bar-track">
                      <div
                        className="stats-skill-bar-fill"
                        style={{ width: `${acc ?? 0}%`, background: color }}
                      />
                    </div>
                    <span className="stats-skill-total">
                      {s.total > 0
                        ? `${s.correct} correct of ${s.total} answers`
                        : 'Not started yet — go practice!'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Achievements tab ── */}
      {tab === 'achievements' && (
        <div className="stats-card">
          <h2 className="stats-card-title">
            Achievements
            <span className="stats-ach-progress">{unlockedCount} / {ACHIEVEMENTS.length} unlocked</span>
          </h2>
          <div className="stats-achievements-grid">
            {ACHIEVEMENTS.map((ach) => {
              const unlocked = stats.achievements.includes(ach.id);
              return (
                <div key={ach.id} className={`stats-ach-card ${unlocked ? 'stats-ach-unlocked' : 'stats-ach-locked'}`}>
                  <span className="stats-ach-emoji">{unlocked ? ach.emoji : <Lock size={18} />}</span>
                  <span className="stats-ach-label">{ach.label}</span>
                  <span className="stats-ach-desc">{ach.desc}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
