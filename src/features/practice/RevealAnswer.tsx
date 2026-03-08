import { useState, useEffect } from 'react';
import type { PracticeCardState } from '../../core/types';
import { Button } from '../../components/Button';
import './Practice.css';

interface Props {
  state: PracticeCardState;
  onAnswered: (correct: boolean) => void;
}

export function RevealAnswer({ state, onAnswered }: Props) {
  const [revealed, setRevealed] = useState(false);
  const [assessed, setAssessed] = useState(false);

  useEffect(() => {
    setRevealed(false);
    setAssessed(false);
  }, [state.card.id]);

  const handleReveal = () => setRevealed(true);

  const handleAssess = (correct: boolean) => {
    setAssessed(true);
    onAnswered(correct);
  };

  return (
    <div className="answer-area">
      <p className="mode-label">Think of the translation, then reveal</p>

      {!revealed ? (
        <Button size="lg" onClick={handleReveal} className="reveal-btn">Reveal answer</Button>
      ) : (
        <>
          <div className="reveal-answer">
            <span className="reveal-label">Translation</span>
            <strong className="reveal-text">{state.card.english}</strong>
          </div>

          {!assessed && (
            <div className="self-assess-row">
              <p className="self-assess-q">How did you do?</p>
              <div className="self-assess-btns">
                <button className="assess-btn assess-got-it" onClick={() => handleAssess(true)}>
                  ✓ Got it
                </button>
                <button className="assess-btn assess-missed" onClick={() => handleAssess(false)}>
                  ✗ Missed it
                </button>
              </div>
            </div>
          )}

          {assessed && (
            <div className={`feedback ${state.correct ? 'feedback-correct' : 'feedback-wrong'}`}>
              {state.correct ? '✓ Marked correct' : '✗ Marked incorrect'}
            </div>
          )}
        </>
      )}
    </div>
  );
}
