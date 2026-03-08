import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import type { Level, ReadingPassage } from '../../core/types';
import { useScore } from '../../hooks/useScore';
import { calcPercent, motivationalMessage } from '../../core/score';
import { PracticeHeader } from '../../components/PracticeHeader';
import { Button } from '../../components/Button';
import './Reading.css';

import a1Data from '../../core/reading/data/a1.json';
import a2Data from '../../core/reading/data/a2.json';
import b1Data from '../../core/reading/data/b1.json';
import b2Data from '../../core/reading/data/b2.json';
import c1Data from '../../core/reading/data/c1.json';
import c2Data from '../../core/reading/data/c2.json';

const ALL_PASSAGES: ReadingPassage[] = [
  ...(a1Data as ReadingPassage[]),
  ...(a2Data as ReadingPassage[]),
  ...(b1Data as ReadingPassage[]),
  ...(b2Data as ReadingPassage[]),
  ...(c1Data as ReadingPassage[]),
  ...(c2Data as ReadingPassage[]),
];

// Topic definitions
const TOPICS = [
  { id: 'all',        label: 'All topics',          emoji: '📚' },
  { id: 'daily-life', label: 'Daily Life',           emoji: '🏠' },
  { id: 'food',       label: 'Food & Culture',       emoji: '🍽️' },
  { id: 'work',       label: 'Work & Career',        emoji: '💼' },
  { id: 'travel',     label: 'Travel & Cities',      emoji: '✈️' },
  { id: 'society',    label: 'Society & Environment', emoji: '🌍' },
  { id: 'language',   label: 'Language & Identity',  emoji: '🗣️' },
  { id: 'tech',       label: 'Technology',           emoji: '💻' },
  { id: 'philosophy', label: 'Ideas & Philosophy',   emoji: '🧠' },
];

type Phase = 'reading' | 'questions' | 'results';

interface Props { defaultLevel?: Level; }

export function ReadingScreen({ defaultLevel = 'b1' }: Props) {
  const navigate = useNavigate();
  const { score, record, reset } = useScore();

  const [level]        = useState<Level>(defaultLevel);
  const [selectedTopic, setSelectedTopic] = useState('all');
  const [passage, setPassage]             = useState<ReadingPassage | null>(null);
  const [phase, setPhase]                 = useState<Phase>('reading');
  const [selected, setSelected]           = useState<(number | null)[]>([]);
  const [submitted, setSubmitted]         = useState(false);
  const [done, setDone]                   = useState(false);
  const [setup, setSetup]                 = useState(true);
  const [passageIdx, setPassageIdx]       = useState(0);
  const [allPassages, setAllPassages]     = useState<ReadingPassage[]>([]);

  const getFilteredPassages = () => {
    return ALL_PASSAGES.filter((p) => {
      const matchLevel = p.level === level;
      const matchTopic = selectedTopic === 'all' || (p as any).topic === selectedTopic;
      return matchLevel && matchTopic;
    });
  };

  const startSession = () => {
    let passages = getFilteredPassages();
    if (!passages.length) passages = ALL_PASSAGES.filter((p) => p.level === level);
    setAllPassages(passages);
    setPassageIdx(0);
    setPassage(passages[0]);
    reset();
    setDone(false);
    setSetup(false);
    setPhase('reading');
    setSelected([]);
    setSubmitted(false);
  };

  const handleAnswer = (qIdx: number, optIdx: number) => {
    if (submitted) return;
    setSelected((prev) => {
      const next = [...prev];
      next[qIdx] = optIdx;
      return next;
    });
  };

  const handleSubmit = () => {
    if (!passage) return;
    const allAnswered = passage.questions.every((_, i) =>
      selected[i] !== undefined && selected[i] !== null
    );
    if (!allAnswered) return;
    passage.questions.forEach((q, i) => record(selected[i] === q.correct));
    setSubmitted(true);
    setPhase('results');
  };

  const handleNextPassage = () => {
    const nextIdx = passageIdx + 1;
    if (nextIdx >= allPassages.length) { setDone(true); return; }
    setPassageIdx(nextIdx);
    setPassage(allPassages[nextIdx]);
    setPhase('reading');
    setSelected([]);
    setSubmitted(false);
  };

  // ── Setup screen ──
  if (setup) {
    const available = getFilteredPassages();
    return (
      <div className="reading-screen">
        <div className="screen-header">
          <button className="back-btn" onClick={() => navigate('/')}><ArrowLeft size={16} /> Back</button>
          <h1 className="screen-title">Reading</h1>
        </div>
        <p className="reading-intro">
          Read short texts in Spanish and answer comprehension questions. Pick a topic to focus on.
        </p>

        <p className="section-label">Choose a topic</p>
        <div className="reading-topic-grid">
          {TOPICS.map((t) => {
            const count = t.id === 'all'
              ? ALL_PASSAGES.filter((p) => p.level === level).length
              : ALL_PASSAGES.filter((p) => p.level === level && (p as any).topic === t.id).length;
            return (
              <button
                key={t.id}
                className={`reading-topic-card ${selectedTopic === t.id ? 'rtc-active' : ''} ${count === 0 ? 'rtc-empty' : ''}`}
                onClick={() => count > 0 && setSelectedTopic(t.id)}
                disabled={count === 0}
              >
                <span className="rtc-emoji">{t.emoji}</span>
                <span className="rtc-label">{t.label}</span>
                {count > 0 && <span className="rtc-count">{count}</span>}
              </button>
            );
          })}
        </div>

        <Button size="lg" onClick={startSession} disabled={available.length === 0}>
          {available.length > 0 ? `Start — ${available.length} text${available.length > 1 ? 's' : ''}` : 'No texts for this filter'}
        </Button>
      </div>
    );
  }

  // ── Done screen ──
  if (done) {
    const pct = calcPercent(score);
    return (
      <div className="done-screen">
        <div style={{ fontSize: '3rem' }}>📖</div>
        <h2>Reading done!</h2>
        <div className="done-score">{score.correct}/{score.total} · {pct}%</div>
        <p>{motivationalMessage(pct)}</p>
        <div className="done-actions">
          <Button onClick={() => setSetup(true)}>New session</Button>
          <Button variant="outline" onClick={() => navigate('/')}>Home</Button>
        </div>
      </div>
    );
  }

  if (!passage) return null;

  return (
    <div className="reading-screen">
      <PracticeHeader score={score} level={level} title="Reading" />

      <div className="progress-bar-wrap">
        <span className="progress-label">Text {passageIdx + 1} of {allPassages.length}</span>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${((passageIdx + 1) / allPassages.length) * 100}%` }} />
        </div>
      </div>

      <div className="reading-passage fade-up">
        <h2 className="passage-title">{passage.title}</h2>
        <p className="passage-text">{passage.text}</p>
      </div>

      {(phase === 'questions' || phase === 'results') && (
        <div className="reading-questions fade-up">
          {passage.questions.map((q, qi) => (
            <div key={qi} className="rq-block">
              <p className="rq-text">{qi + 1}. {q.q}</p>
              <div className="rq-options">
                {q.options.map((opt, oi) => {
                  let cls = 'rq-option';
                  if (submitted) {
                    if (oi === q.correct) cls += ' rq-correct';
                    else if (oi === selected[qi]) cls += ' rq-wrong';
                    else cls += ' rq-dim';
                  } else if (selected[qi] === oi) cls += ' rq-selected';
                  return (
                    <button key={oi} className={cls} onClick={() => handleAnswer(qi, oi)} disabled={submitted}>
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="reading-actions">
        {phase === 'reading' && (
          <Button size="lg" onClick={() => setPhase('questions')}>Answer questions →</Button>
        )}
        {phase === 'questions' && (
          <Button size="lg" onClick={handleSubmit}
            disabled={passage.questions.some((_, i) => selected[i] === undefined || selected[i] === null)}>
            Submit answers
          </Button>
        )}
        {phase === 'results' && (
          <Button size="lg" onClick={handleNextPassage}>
            {passageIdx + 1 >= allPassages.length ? 'Finish' : 'Next text →'}
          </Button>
        )}
      </div>
    </div>
  );
}
