import React, { useState, useRef, useEffect } from 'react';
import type { PracticeCardState } from '../../core/types';
import { checkAnswer } from '../../core/deck';
import { Button } from '../../components/Button';
import './Practice.css';

interface Props {
  state: PracticeCardState;
  onAnswered: (correct: boolean) => void;
}

export function TypeAnswer({ state, onAnswered }: Props) {
  const [input, setInput] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [correct, setCorrect] = useState<boolean | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setInput('');
    setSubmitted(false);
    setCorrect(null);
    inputRef.current?.focus();
  }, [state.card.id]);

  const handleCheck = () => {
    if (!input.trim() || submitted) return;
    const isCorrect = checkAnswer(input, state.card);
    setCorrect(isCorrect);
    setSubmitted(true);
    onAnswered(isCorrect);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleCheck();
  };

  return (
    <div className="answer-area">
      <p className="mode-label">Type the English translation</p>
      <div className="type-row">
        <input
          ref={inputRef}
          className={`type-input ${submitted ? (correct ? 'input-correct' : 'input-wrong') : ''}`}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Your answer…"
          disabled={submitted}
        />
        <Button onClick={handleCheck} disabled={!input.trim() || submitted}>
          Check
        </Button>
      </div>
      {submitted && (
        <div className={`feedback ${correct ? 'feedback-correct' : 'feedback-wrong'}`}>
          {correct ? '✓ Correct!' : (
            <>✗ The answer is: <strong>{state.card.english}</strong></>
          )}
        </div>
      )}
    </div>
  );
}
