import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { PartyPopper } from 'lucide-react';
import type { Deck, Level } from '../../core/types';
import { usePracticeSession } from '../../hooks/usePracticeSession';
import { useScore } from '../../hooks/useScore';
import { calcPercent, motivationalMessage } from '../../core/score';
import { PracticeHeader } from '../../components/PracticeHeader';
import { useStats } from '../../hooks/useStats';
import { TypeAnswer } from './TypeAnswer';
import { RevealAnswer } from './RevealAnswer';
import { MultipleChoice } from './MultipleChoice';
import { Button } from '../../components/Button';
import './Practice.css';

interface Props {
  deck: Deck;
  level?: Level;
}

const MODE_LABEL: Record<string, string> = {
  type: 'Type it',
  reveal: 'Flip card',
  'multiple-choice': 'Multiple choice',
};

export function PracticeScreen({ deck, level }: Props) {
  const navigate = useNavigate();
  const { cardState, start, next, markAnswered, sessionDone, progress } = usePracticeSession(deck);
  const { score, record, reset } = useScore();
  const { recordSession } = useStats();
  const statsRecorded = useRef(false);

  useEffect(() => {
    if (deck.length === 0) { navigate('/'); return; }
    reset();
    start();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleAnswered = (correct: boolean) => {
    record(correct);
    markAnswered(correct);
  };

  if (sessionDone) {
    const pct = calcPercent(score);
    if (!statsRecorded.current) {
      statsRecorded.current = true;
      recordSession('vocab', score.correct, score.total);
    }
    return (
      <div className="done-screen">
        <PartyPopper size={48} strokeWidth={1.5} style={{ color: 'var(--red)' }} />
        <h2>Session complete!</h2>
        <div className="done-score">{score.correct}/{score.total} · {pct}%</div>
        <p className="done-message">{motivationalMessage(pct)}</p>
        <div className="done-actions">
          <Button onClick={() => { reset(); start(); }}>Practice again</Button>
          <Button variant="outline" onClick={() => navigate('/')}>Home</Button>
        </div>
      </div>
    );
  }

  if (!cardState) {
    return <div className="done-screen"><p>Loading…</p></div>;
  }

  return (
    <div className="practice-screen">
      <PracticeHeader score={score} level={level} title="Vocab" />

      {progress && (
        <div className="progress-bar-wrap">
          <span className="progress-label">Card {progress.current} of {progress.total}</span>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${(progress.current / progress.total) * 100}%` }} />
          </div>
        </div>
      )}

      <div className="flash-card fade-up">
        <span className="mode-badge">{MODE_LABEL[cardState.mode] ?? cardState.mode}</span>
        <p className="flash-word">{cardState.card.spanish}</p>
      </div>

      {cardState.mode === 'type' && <TypeAnswer state={cardState} onAnswered={handleAnswered} />}
      {cardState.mode === 'reveal' && <RevealAnswer state={cardState} onAnswered={handleAnswered} />}
      {cardState.mode === 'multiple-choice' && <MultipleChoice state={cardState} onAnswered={handleAnswered} />}

      <div className="next-row">
        <Button size="lg" onClick={next} disabled={!cardState.answered}>
          {progress && progress.current === progress.total ? 'Finish' : 'Next →'}
        </Button>
      </div>
    </div>
  );
}
