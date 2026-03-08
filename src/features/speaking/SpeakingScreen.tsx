import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Mic, MicOff, Volume2, CheckCircle2, XCircle } from 'lucide-react';
import type { Deck, Level } from '../../core/types';
import { shuffle } from '../../core/deck';
import { useSTT, useTTS } from '../../hooks/useSpeech';
import { useScore } from '../../hooks/useScore';
import { calcPercent, motivationalMessage } from '../../core/score';
import { PracticeHeader } from '../../components/PracticeHeader';
import { Button } from '../../components/Button';
import { getVocabByLevel } from '../../core/vocab/getVocabByLevel';
import './Speaking.css';

function normalizeSpanish(s: string): string {
  return s.toLowerCase()
    .replace(/^(el|la|los|las|un|una)\s+/i, '')
    .replace(/[^a-záéíóúüñ\s]/g, '')
    .trim();
}

type CardPhase = 'ready' | 'recording' | 'answered';

export function SpeakingScreen({ deck: _propDeck, defaultLevel = 'b1' }: { deck: Deck; defaultLevel?: Level }) {
  const navigate = useNavigate();
  const { speak, speaking } = useTTS();
  const {
    transcript,
    interimTranscript,
    state: sttState,
    supported: sttSupported,
    start,
    stop,
    reset: resetSTT,
  } = useSTT('es-CO');
  const { score, record, reset } = useScore();

  const [level, setLevel] = useState<Level>(defaultLevel);
  const [deck, setDeck] = useState<Deck>([]);
  const [order, setOrder] = useState<number[]>([]);
  const [cursor, setCursor] = useState(0);
  const [phase, setPhase] = useState<CardPhase>('ready');
  const [correct, setCorrect] = useState<boolean | null>(null);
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
    setPhase('ready');
    setCorrect(null);
    resetSTT();
  };

  // Process result when STT finishes naturally or manually stopped
  useEffect(() => {
    if (sttState === 'done' && phase === 'recording') {
      const finalText = transcript;
      if (finalText) {
        const expected = normalizeSpanish(card.spanish);
        const heard = normalizeSpanish(finalText);
        const isCorrect =
          heard === expected ||
          heard.includes(expected) ||
          expected.includes(heard);
        setCorrect(isCorrect);
        record(isCorrect);
      } else {
        // nothing heard but recording ended — count as wrong
        setCorrect(false);
        record(false);
      }
      setPhase('answered');
    }
    if (sttState === 'error' && phase === 'recording') {
      setPhase('answered');
      setCorrect(false);
      record(false);
    }
  }, [sttState]); // eslint-disable-line react-hooks/exhaustive-deps

  // Toggle: if ready → start recording; if recording → stop
  const handleMicToggle = () => {
    if (phase === 'ready') {
      resetSTT();
      setPhase('recording');
      start();
    } else if (phase === 'recording') {
      stop(); // triggers onend → state becomes 'done' → useEffect above fires
    }
  };

  const handleNext = () => {
    resetSTT();
    setCorrect(null);
    if (cursor + 1 >= order.length) { setDone(true); return; }
    setCursor((c) => c + 1);
    setPhase('ready');
  };

  // ── Setup screen ──────────────────────────────────────
  if (setup) {
    return (
      <div className="speaking-screen">
        <div className="screen-header">
          <button className="back-btn" onClick={() => navigate('/')}>
            <ArrowLeft size={16} /> Back
          </button>
          <h1 className="screen-title">Speaking</h1>
        </div>

        {!sttSupported && (
          <div className="stt-warning">
            Speech recognition isn't supported in this browser. Please use Chrome or Edge.
          </div>
        )}

        <div className="section-label">Cards</div>
        <div className="count-row">
          {[10, 15, 25].map((n) => (
            <button
              key={n}
              className={`count-btn ${count === n ? 'count-btn-active' : ''}`}
              onClick={() => setCount(n)}
            >
              {n}
            </button>
          ))}
        </div>

        <Button size="lg" onClick={startSession} disabled={!sttSupported}>
          Start speaking →
        </Button>
      </div>
    );
  }

  // ── Done screen ───────────────────────────────────────
  if (done) {
    const pct = calcPercent(score);
    return (
      <div className="done-screen">
        <Mic size={48} strokeWidth={1.5} style={{ color: 'var(--red)' }} />
        <h2>Speaking done!</h2>
        <div className="done-score">{score.correct}/{score.total} · {pct}%</div>
        <p className="done-message">{motivationalMessage(pct)}</p>
        <div className="done-actions">
          <Button onClick={() => setSetup(true)}>New session</Button>
          <Button variant="outline" onClick={() => navigate('/')}>Home</Button>
        </div>
      </div>
    );
  }

  if (!card) return null;

  // ── Practice card ─────────────────────────────────────
  return (
    <div className="speaking-screen">
      <PracticeHeader score={score} level={level} title="Speaking" />

      <div className="progress-bar-wrap">
        <span className="progress-label">Card {cursor + 1} of {order.length}</span>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${((cursor + 1) / order.length) * 100}%` }} />
        </div>
      </div>

      {/* Prompt card */}
      <div className="speak-card fade-up">
        <p className="speak-hint">Say this in Spanish</p>
        <p className="speak-prompt">{card.english}</p>

        {phase === 'answered' && (
          <div className="speak-expected">
            <span className="speak-expected-label">Expected</span>
            <div className="speak-expected-row">
              <strong className="speak-expected-text">{card.spanish}</strong>
              <button
                className={`speak-play-btn ${speaking ? 'speak-play-active' : ''}`}
                onClick={() => speak(card.spanish)}
                title="Hear it"
              >
                <Volume2 size={15} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Mic control */}
      <div className="speak-controls">
        {phase !== 'answered' && (
          <div className="mic-area">
            <button
              className={`mic-btn ${phase === 'recording' ? 'mic-btn-active' : ''}`}
              onClick={handleMicToggle}
              aria-label={phase === 'recording' ? 'Stop recording' : 'Start recording'}
            >
              {phase === 'recording'
                ? <MicOff size={28} strokeWidth={2} />
                : <Mic size={28} strokeWidth={2} />}
            </button>
            <p className="mic-label">
              {phase === 'recording' ? 'Tap to stop' : 'Tap to record'}
            </p>

            {/* Live interim transcript */}
            {phase === 'recording' && (interimTranscript || transcript) && (
              <p className="mic-interim">{interimTranscript || transcript}</p>
            )}
          </div>
        )}

        {/* Result */}
        {phase === 'answered' && (
          <div className={`speak-result ${correct ? 'speak-correct' : 'speak-wrong'}`}>
            {correct
              ? <CheckCircle2 size={20} className="speak-result-icon" />
              : <XCircle    size={20} className="speak-result-icon" />}
            <div>
              {transcript
                ? <p className="speak-heard">You said: <em>"{transcript}"</em></p>
                : <p className="speak-heard">Nothing heard</p>}
              {!correct && card && (
                <p className="speak-tip">Expected: <strong>{card.spanish}</strong></p>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="next-row">
        <Button size="lg" disabled={phase !== 'answered'} onClick={handleNext}>
          {cursor + 1 === order.length ? 'Finish' : 'Next →'}
        </Button>
      </div>
    </div>
  );
}
