import { useState } from 'react';
import { Volume2, ChevronDown, ChevronUp, CheckCircle, XCircle, RotateCcw } from 'lucide-react';
import type { GrammarRule, GrammarExercise } from '../../core/types';
import { useTTS } from '../../hooks/useSpeech';
import './Grammar.css';

interface Props {
  rule: GrammarRule;
  onClose: () => void;
}

/* ── Exercise component ── */
function ExercisePanel({ exercises }: { exercises: GrammarExercise[] }) {
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState('');
  const [chosen, setChosen] = useState<string | null>(null);
  const [result, setResult] = useState<'correct' | 'wrong' | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);

  const ex = exercises[idx];

  const normalise = (s: string) =>
    s.trim().toLowerCase()
      .replace(/[áàä]/g, 'a').replace(/[éèë]/g, 'e')
      .replace(/[íìï]/g, 'i').replace(/[óòö]/g, 'o')
      .replace(/[úùü]/g, 'u').replace(/[ñ]/g, 'n')
      .replace(/[¿¡.,;:!?]/g, '');

  const check = (answer: string) => {
    const correct = normalise(answer) === normalise(ex.answer);
    setResult(correct ? 'correct' : 'wrong');
    setShowAnswer(true);
  };

  const next = () => {
    if (idx < exercises.length - 1) {
      setIdx(idx + 1);
      setInput('');
      setChosen(null);
      setResult(null);
      setShowAnswer(false);
    }
  };

  const restart = () => {
    setIdx(0);
    setInput('');
    setChosen(null);
    setResult(null);
    setShowAnswer(false);
  };

  const done = idx === exercises.length - 1 && showAnswer;

  return (
    <div className="gcf-exercises">
      <div className="gcf-ex-header">
        <span className="gcf-ex-title">Practice</span>
        <span className="gcf-ex-counter">{idx + 1} / {exercises.length}</span>
      </div>

      <div className={`gcf-ex-card ${result ? `gcf-ex-${result}` : ''}`}>
        {/* Type/level badge */}
        <span className="gcf-ex-type-badge">
          {ex.type === 'fill' ? 'Fill in the blank'
           : ex.type === 'conjugate' ? 'Conjugate'
           : ex.type === 'translate' ? 'Translate'
           : 'Choose the correct answer'}
        </span>

        <p className="gcf-ex-prompt">{ex.prompt}</p>
        {ex.hint && !showAnswer && (
          <p className="gcf-ex-hint">💡 {ex.hint}</p>
        )}

        {/* Multiple choice */}
        {ex.type === 'choose' && ex.choices && (
          <div className="gcf-ex-choices">
            {ex.choices.map((c) => (
              <button
                key={c}
                disabled={!!result}
                className={`gcf-ex-choice ${
                  chosen === c
                    ? result === 'correct' ? 'gcf-choice-correct' : 'gcf-choice-wrong'
                    : showAnswer && c === ex.answer
                    ? 'gcf-choice-correct'
                    : ''
                }`}
                onClick={() => { setChosen(c); check(c); }}
              >
                {c}
              </button>
            ))}
          </div>
        )}

        {/* Text input for fill/conjugate/translate */}
        {(ex.type === 'fill' || ex.type === 'conjugate' || ex.type === 'translate') && (
          <div className="gcf-ex-input-row">
            <input
              className={`gcf-ex-input ${result === 'correct' ? 'gcf-input-correct' : result === 'wrong' ? 'gcf-input-wrong' : ''}`}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !result && input.trim() && check(input)}
              placeholder="Your answer…"
              disabled={!!result}
              autoFocus
            />
            {!result && (
              <button
                className="gcf-ex-check-btn"
                onClick={() => check(input)}
                disabled={!input.trim()}
              >
                Check
              </button>
            )}
          </div>
        )}

        {/* Feedback */}
        {showAnswer && (
          <div className={`gcf-ex-feedback ${result === 'correct' ? 'gcf-fb-correct' : 'gcf-fb-wrong'}`}>
            {result === 'correct'
              ? <><CheckCircle size={15} /> Correct! <strong>{ex.answer}</strong></>
              : <><XCircle size={15} /> Correct answer: <strong>{ex.answer}</strong></>
            }
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="gcf-ex-nav">
        {done ? (
          <button className="gcf-ex-restart" onClick={restart}>
            <RotateCcw size={14} /> Practice again
          </button>
        ) : showAnswer ? (
          <button className="gcf-ex-next" onClick={next}>
            Next exercise →
          </button>
        ) : null}
      </div>
    </div>
  );
}

/* ── Main GrammarCard ── */
export function GrammarCard({ rule }: Props) {
  const { speak, speaking } = useTTS();
  const [showExercises, setShowExercises] = useState(false);

  return (
    <div className="grammar-card-full fade-up">
      <div className="gcf-header">
        <span className="gcf-category">{rule.category}</span>
        <h2 className="gcf-title">{rule.title}</h2>
      </div>

      {/* Core rule */}
      <div className="gcf-rule">
        <p className="gcf-rule-text">{rule.rule}</p>
      </div>

      {/* Deeper explanation */}
      {rule.explanation && (
        <div className="gcf-explanation">
          <p className="gcf-explanation-text">{rule.explanation}</p>
        </div>
      )}

      {/* Examples */}
      <div className="gcf-examples">
        <p className="section-label">Examples</p>
        {rule.examples.map((ex, i) => (
          <div key={i} className="gcf-example">
            <div className="gcf-es-row">
              <p className="gcf-es">{ex.es}</p>
              <button
                className={`gcf-play ${speaking ? 'gcf-playing' : ''}`}
                onClick={() => speak(ex.es)}
                title="Hear it"
              >
                <Volume2 size={14} />
              </button>
            </div>
            <p className="gcf-en">{ex.en}</p>
          </div>
        ))}
      </div>

      {/* Exercises toggle */}
      {rule.exercises && rule.exercises.length > 0 && (
        <div className="gcf-exercises-section">
          <button
            className="gcf-exercises-toggle"
            onClick={() => setShowExercises(!showExercises)}
          >
            <span>Practice exercises ({rule.exercises.length})</span>
            {showExercises ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </button>

          {showExercises && <ExercisePanel exercises={rule.exercises} />}
        </div>
      )}
    </div>
  );
}
