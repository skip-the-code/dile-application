import { useState, useEffect } from 'react';
import type { PracticeCardState } from '../../core/types';
import './Practice.css';

interface Props {
  state: PracticeCardState;
  onAnswered: (correct: boolean) => void;
}

export function MultipleChoice({ state, onAnswered }: Props) {
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    setSelected(null);
  }, [state.card.id]);

  const handleSelect = (choice: string) => {
    if (selected !== null) return;
    setSelected(choice);
    onAnswered(choice === state.card.english);
  };

  return (
    <div className="answer-area">
      <p className="mode-label">Pick the correct translation</p>
      <div className="choices">
        {state.choices.map((choice) => {
          let cls = 'choice-btn';
          if (selected !== null) {
            if (choice === state.card.english) cls += ' choice-correct';
            else if (choice === selected) cls += ' choice-wrong';
            else cls += ' choice-dim';
          }
          return (
            <button key={choice} className={cls} onClick={() => handleSelect(choice)} disabled={selected !== null}>
              {choice}
            </button>
          );
        })}
      </div>
    </div>
  );
}
