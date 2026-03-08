import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Play, Volume2, Headphones } from 'lucide-react';
import type { Deck, Level } from '../../core/types';
import { shuffle, buildChoices } from '../../core/deck';
import { checkAnswer } from '../../core/deck';
import { useTTS } from '../../hooks/useSpeech';
import { useScore } from '../../hooks/useScore';
import { calcPercent, motivationalMessage } from '../../core/score';
import { PracticeHeader } from '../../components/PracticeHeader';
import { Button } from '../../components/Button';
import { getVocabByLevel } from '../../core/vocab/getVocabByLevel';
import './Listening.css';

type AnswerMode = 'type' | 'choice';
type CardPhase = 'listening' | 'answered';

export function ListeningScreen({ deck: _propDeck, defaultLevel = 'b1' }: { deck: Deck; defaultLevel?: Level }) {
  const navigate = useNavigate();
  const { speak, speaking, supported: ttsSupported } = useTTS();
  // STT lang also set to es-CO so recognition is tuned to Colombian accent
  const { score, record, reset } = useScore();

  const [level, setLevel] = useState<Level>(defaultLevel);
  const [deck, setDeck] = useState<Deck>([]);
  const [order, setOrder] = useState<number[]>([]);
  const [cursor, setCursor] = useState(0);
  const [phase, setPhase] = useState<CardPhase>('listening');
  const [mode, setMode] = useState<AnswerMode>('choice');
  const [input, setInput] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const [correct, setCorrect] = useState<boolean | null>(null);
  const [choices, setChoices] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  const [setup, setSetup] = useState(true);
  const [count, setCount] = useState(15);

  const card = deck[order[cursor]];

  const startSession = () => {
    const d = getVocabByLevel(level, count);
    setDeck(d);
    const idx = shuffle(d.map((_, i) => i));
    setOrder(idx);
    setCursor(0);
    reset();
    setDone(false);
    setSetup(false);
    setPhase('listening');
    setInput('');
    setSelected(null);
    setCorrect(null);
  };

  useEffect(() => {
    if (!setup && card) {
      setChoices(buildChoices(card, deck));
      setPhase('listening');
      setInput('');
      setSelected(null);
      setCorrect(null);
      setTimeout(() => speak(card.spanish), 400);
    }
  }, [cursor, setup]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCheck = () => {
    if (phase === 'answered') return;
    const isCorrect = checkAnswer(input, card);
    setCorrect(isCorrect);
    record(isCorrect);
    setPhase('answered');
  };

  const handleChoice = (ch: string) => {
    if (phase === 'answered') return;
    const isCorrect = ch === card.english;
    setSelected(ch);
    setCorrect(isCorrect);
    record(isCorrect);
    setPhase('answered');
  };

  const handleNext = () => {
    if (cursor + 1 >= order.length) { setDone(true); return; }
    setCursor((c) => c + 1);
  };

  if (setup) {
    return (
      <div className="listening-screen">
        <div className="screen-header">
          <button className="back-btn" onClick={() => navigate('/')}><ArrowLeft size={16} /> Back</button>
          <h1 className="screen-title">Listening</h1>
        </div>

        {!ttsSupported && (
          <div className="tts-warning">Text-to-speech isn't available. Try Chrome or Safari.</div>
        )}

        <div className="section-label">Cards</div>
        <div className="count-row">
          {[10, 15, 25].map((n) => (
            <button key={n} className={`count-btn ${count === n ? 'count-btn-active' : ''}`} onClick={() => setCount(n)}>{n}</button>
          ))}
        </div>

        <div className="section-label">Answer mode</div>
        <div className="mode-toggle">
          <button className={`toggle-btn ${mode === 'choice' ? 'toggle-active' : ''}`} onClick={() => setMode('choice')}>Multiple choice</button>
          <button className={`toggle-btn ${mode === 'type' ? 'toggle-active' : ''}`} onClick={() => setMode('type')}>Type answer</button>
        </div>

        <Button size="lg" onClick={startSession} disabled={!ttsSupported}>Start listening →</Button>
      </div>
    );
  }

  if (done) {
    const pct = calcPercent(score);
    return (
      <div className="done-screen">
        <Headphones size={48} strokeWidth={1.5} style={{ color: 'var(--red)' }} />
        <h2>Listening done!</h2>
        <div className="done-score">{score.correct}/{score.total} · {pct}%</div>
        <p>{motivationalMessage(pct)}</p>
        <div className="done-actions">
          <Button onClick={() => setSetup(true)}>New session</Button>
          <Button variant="outline" onClick={() => navigate('/')}>Home</Button>
        </div>
      </div>
    );
  }

  if (!card) return null;

  return (
    <div className="listening-screen">
      <PracticeHeader score={score} level={level} title="Listening" />

      <div className="progress-bar-wrap">
        <span className="progress-label">Card {cursor + 1} of {order.length}</span>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${((cursor + 1) / order.length) * 100}%` }} />
        </div>
      </div>

      <div className="listen-card fade-up">
        <button
          className={`play-btn ${speaking ? 'play-btn-active' : ''}`}
          onClick={() => speak(card.spanish)}
          title="Play audio"
        >
          {speaking ? <Volume2 size={28} /> : <Play size={28} />}
        </button>
        <p className="listen-hint">Listen and translate</p>
        {phase === 'answered' && (
          <p className="listen-reveal">{card.spanish}</p>
        )}
      </div>

      {mode === 'choice' ? (
        <div className="answer-area">
          <p className="mode-label">Pick the correct English meaning</p>
          <div className="choices">
            {choices.map((ch) => {
              let cls = 'choice-btn';
              if (phase === 'answered') {
                if (ch === card.english) cls += ' choice-correct';
                else if (ch === selected) cls += ' choice-wrong';
                else cls += ' choice-dim';
              }
              return (
                <button key={ch} className={cls} onClick={() => handleChoice(ch)} disabled={phase === 'answered'}>
                  {ch}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="answer-area">
          <p className="mode-label">Type the English translation</p>
          <div className="type-row">
            <input
              className={`type-input ${phase === 'answered' ? (correct ? 'input-correct' : 'input-wrong') : ''}`}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCheck()}
              placeholder="Your answer…"
              disabled={phase === 'answered'}
              autoFocus
            />
            <Button onClick={handleCheck} disabled={!input.trim() || phase === 'answered'}>Check</Button>
          </div>
          {phase === 'answered' && (
            <div className={`feedback ${correct ? 'feedback-correct' : 'feedback-wrong'}`}>
              {correct ? '✓ Correct!' : <>✗ Answer: <strong>{card.english}</strong></>}
            </div>
          )}
        </div>
      )}

      <div className="next-row">
        <Button size="lg" disabled={phase !== 'answered'} onClick={handleNext}>
          {cursor + 1 === order.length ? 'Finish' : 'Next →'}
        </Button>
      </div>
    </div>
  );
}
