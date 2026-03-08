import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  ArrowLeft, Volume2, Mic, Square, ChevronRight,
  RotateCcw, Keyboard, X,
} from 'lucide-react';
import type { ConversationTopic } from '../../core/types';
import { useTTS } from '../../hooks/useSpeech';
import { useSTT } from '../../hooks/useSpeech';
import { LEVELS } from '../../core/vocab/levels';
import './Conversation.css';

type Phase = 'intro' | 'app-turn' | 'user-turn' | 'result' | 'closing' | 'done';

function normalize(text: string): string {
  return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}
function matchesKeywords(transcript: string, keywords: string[]): boolean {
  const t = normalize(transcript);
  return keywords.some((kw) => t.includes(normalize(kw)));
}

export function ConversationSession() {
  const navigate = useNavigate();
  const location = useLocation();
  const topic = (location.state as { topic: ConversationTopic } | null)?.topic;

  const { speak, speaking, cancel } = useTTS();
  const { transcript, interimTranscript, state: sttState, supported: sttSupported, start: startSTT, stop: stopSTT, reset: resetSTT } = useSTT('es-CO');

  const [phase, setPhase]         = useState<Phase>('intro');
  const [promptIdx, setPromptIdx] = useState(0);
  const [showHint, setShowHint]   = useState(false);
  const [finalText, setFinalText] = useState('');   // text used for evaluation
  const [matched, setMatched]     = useState<boolean | null>(null);
  const [score, setScore]         = useState({ correct: 0, total: 0 });
  const [useTyping, setUseTyping] = useState(false);
  const [typedText, setTypedText] = useState('');
  const [isRecording, setIsRecording] = useState(false);

  // Keep latest transcript in a ref so callbacks can read it without stale closure
  const transcriptRef = useRef('');
  useEffect(() => { transcriptRef.current = transcript; }, [transcript]);

  const prompt = topic?.prompts[promptIdx];
  const lv     = topic ? LEVELS.find((l) => l.id === topic.level) : null;
  const totalTurns = topic?.prompts.length ?? 0;

  useEffect(() => {
    if (!topic) navigate('/conversation');
  }, [topic, navigate]);

  // Auto-speak intro on mount
  useEffect(() => {
    if (!topic) return;
    speak(topic.intro);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // When STT finishes naturally (no speech detected after a pause), update UI
  useEffect(() => {
    if (sttState === 'done' && isRecording) {
      setIsRecording(false);
    }
  }, [sttState, isRecording]);

  const resetUserInput = () => {
    resetSTT();
    setTypedText('');
    setFinalText('');
    setIsRecording(false);
    setUseTyping(false);
    setShowHint(false);
    setMatched(null);
  };

  // ── Mic toggle ────────────────────────────────────────────
  const handleMicToggle = () => {
    if (isRecording) {
      stopSTT();
      setIsRecording(false);
    } else {
      resetSTT();
      setTypedText('');
      setFinalText('');
      setIsRecording(true);
      startSTT();
    }
  };

  // ── Submit user's response ─────────────────────────────────
  const handleSubmit = useCallback(() => {
    if (!prompt) return;

    // Stop any ongoing recording first
    if (isRecording) {
      stopSTT();
      setIsRecording(false);
    }
    cancel(); // stop any TTS

    const text = useTyping ? typedText : (transcriptRef.current || transcript);
    setFinalText(text);

    const ok = text.trim().length > 0 && matchesKeywords(text, prompt.keywords);
    setMatched(ok);
    setScore((s) => ({ correct: s.correct + (ok ? 1 : 0), total: s.total + 1 }));
    setPhase('result');

    // Speak follow-up if there is one
    if (prompt.followUp) {
      setTimeout(() => speak(prompt.followUp!), 400);
    }
  }, [prompt, isRecording, stopSTT, cancel, useTyping, typedText, transcript, speak]);

  // ── Advance to next prompt ─────────────────────────────────
  const handleNext = useCallback(() => {
    const next = promptIdx + 1;
    resetUserInput();

    if (next >= totalTurns) {
      setPhase('closing');
      if (topic) speak(topic.closing);
    } else {
      setPromptIdx(next);
      setPhase('app-turn');
      speak(topic!.prompts[next].appText);
    }
  }, [promptIdx, totalTurns, topic, speak]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleStartUserTurn = () => {
    cancel();
    setPhase('user-turn');
    resetUserInput();
  };

  const handleDone = () => setPhase('done');

  const handleRestart = () => {
    setPhase('intro');
    setPromptIdx(0);
    setScore({ correct: 0, total: 0 });
    resetUserInput();
    if (topic) speak(topic.intro);
  };

  if (!topic) return null;

  // ── Done / results screen ─────────────────────────────────
  if (phase === 'done') {
    const pct = score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0;
    return (
      <div className="conv-screen">
        <div className="screen-header">
          <button className="back-btn" onClick={() => navigate('/conversation')}>
            <ArrowLeft size={16} /> Topics
          </button>
        </div>
        <div className="conv-done">
          <p className="conv-done-pct">{pct}%</p>
          <p className="conv-done-label">
            {pct >= 80 ? '¡Muy bien hecho!' : pct >= 50 ? '¡Buen intento!' : '¡Sigue practicando!'}
          </p>
          <p className="conv-done-sub">
            {score.correct} of {score.total} exchanges with matching vocabulary
          </p>
          <div className="conv-done-actions">
            <button className="conv-btn-outline" onClick={handleRestart}>
              <RotateCcw size={15} /> Try again
            </button>
            <button className="conv-btn-primary" onClick={() => navigate('/conversation')}>
              More topics <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  const progressPct = (promptIdx / totalTurns) * 100;
  const currentText =
    phase === 'intro'
      ? topic.intro
      : phase === 'closing'
      ? topic.closing
      : (phase === 'result' && prompt?.followUp)
      ? prompt.followUp
      : prompt?.appText ?? '';

  const currentHint =
    phase === 'intro'
      ? topic.introHint
      : phase === 'closing'
      ? topic.closingHint
      : (phase === 'result' && prompt?.followUpHint)
      ? prompt.followUpHint
      : prompt?.appHint ?? '';

  return (
    <div className="conv-screen">
      {/* ── Header ── */}
      <div className="screen-header">
        <button className="back-btn" onClick={() => navigate('/conversation')}>
          <ArrowLeft size={16} /> Topics
        </button>
        <div className="conv-session-meta">
          {lv && (
            <span className="conv-session-level" style={{ background: lv.color + '22', color: lv.color }}>
              {lv.shortLabel}
            </span>
          )}
          <span className="conv-session-progress">
            {phase === 'closing' ? totalTurns : Math.min(promptIdx + 1, totalTurns)} / {totalTurns}
          </span>
        </div>
      </div>

      {/* ── Progress bar ── */}
      <div className="conv-progress-bar">
        <div className="conv-progress-fill" style={{ width: `${progressPct}%` }} />
      </div>

      <p className="conv-topic-name">{topic.titleEs}</p>

      {/* ── App bubble ── */}
      <div className="conv-bubble-app">
        <div className="conv-bubble-avatar">ES</div>
        <div className="conv-bubble-content">
          <p className="conv-bubble-text">{currentText}</p>
          {(showHint || phase === 'intro' || phase === 'closing') && (
            <p className="conv-bubble-hint">{currentHint}</p>
          )}
          <div className="conv-bubble-actions">
            <button
              className="conv-icon-btn"
              onClick={() => speak(currentText)}
              disabled={speaking}
              title="Hear again"
            >
              <Volume2 size={15} />
            </button>
            {phase !== 'intro' && phase !== 'closing' && (
              <button className="conv-hint-btn" onClick={() => setShowHint((v) => !v)}>
                {showHint ? 'Hide hint' : 'Show hint'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── USER TURN ── */}
      {phase === 'user-turn' && (
        <div className="conv-user-area">
          {!useTyping ? (
            <>
              {/* Transcript display */}
              <div className="conv-transcript">
                {transcript || interimTranscript ? (
                  <p className={`conv-transcript-text${interimTranscript && !transcript ? ' interim' : ''}`}>
                    {transcript || interimTranscript}
                  </p>
                ) : (
                  <p className="conv-transcript-placeholder">
                    {isRecording ? 'Listening… speak now' : 'Tap the mic to start speaking'}
                  </p>
                )}
              </div>

              {/* Mic toggle + submit row */}
              <div className="conv-controls-row">
                {/* Mic button */}
                <button
                  className={`conv-mic-circle ${isRecording ? 'recording' : ''}`}
                  onClick={handleMicToggle}
                  disabled={!sttSupported}
                  title={isRecording ? 'Stop recording' : 'Start recording'}
                >
                  {isRecording ? <Square size={20} fill="currentColor" /> : <Mic size={22} />}
                </button>

                {/* Submit — always enabled */}
                <button className="conv-submit-btn" onClick={handleSubmit}>
                  Submit <ChevronRight size={16} />
                </button>
              </div>

              {!sttSupported && (
                <p className="conv-stt-warn">Speech recognition not supported in this browser.</p>
              )}

              <button className="conv-type-link" onClick={() => { resetSTT(); setIsRecording(false); setUseTyping(true); }}>
                <Keyboard size={13} /> Type instead
              </button>
            </>
          ) : (
            /* ── Typing fallback ── */
            <>
              <div className="conv-type-area">
                <textarea
                  className="conv-type-input"
                  placeholder="Type your response in Spanish…"
                  value={typedText}
                  onChange={(e) => setTypedText(e.target.value)}
                  rows={3}
                  autoFocus
                />
              </div>
              <div className="conv-controls-row">
                <button className="conv-type-back" onClick={() => setUseTyping(false)}>
                  <X size={14} /> Use mic
                </button>
                <button className="conv-submit-btn" onClick={handleSubmit}>
                  Submit <ChevronRight size={16} />
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* ── RESULT ── */}
      {phase === 'result' && (
        <div className="conv-user-area">
          {finalText.trim() && (
            <div className="conv-transcript">
              <p className="conv-transcript-text">{finalText}</p>
            </div>
          )}
          <div className={`conv-result ${matched ? 'result-ok' : 'result-miss'}`}>
            {matched
              ? '✓ Great — you used the right vocabulary!'
              : finalText.trim()
              ? '✗ Try to include more key Spanish words next time'
              : '✗ No response detected — try again next time'}
          </div>
          {prompt?.followUp && (
            <p className="conv-followup-label">
              {prompt.followUp}
              <span className="conv-followup-hint"> — {prompt.followUpHint}</span>
            </p>
          )}
          <button
            className="conv-btn-primary"
            onClick={promptIdx + 1 >= totalTurns ? () => { setPhase('closing'); speak(topic.closing); } : handleNext}
            disabled={speaking}
          >
            {promptIdx + 1 >= totalTurns ? 'Finish' : 'Next exchange'} <ChevronRight size={15} />
          </button>
        </div>
      )}

      {/* ── INTRO CTA ── */}
      {phase === 'intro' && (
        <div className="conv-cta">
          <button className="conv-btn-primary" onClick={() => { setPhase('app-turn'); speak(prompt!.appText); }} disabled={speaking}>
            <Mic size={15} /> Start conversation
          </button>
        </div>
      )}

      {/* ── APP TURN CTA ── */}
      {phase === 'app-turn' && (
        <div className="conv-cta">
          <button className="conv-btn-primary" onClick={handleStartUserTurn}>
            <Mic size={15} /> Your turn
          </button>
        </div>
      )}

      {/* ── CLOSING CTA ── */}
      {phase === 'closing' && (
        <div className="conv-cta">
          <button className="conv-btn-primary" onClick={handleDone} disabled={speaking}>
            See results <ChevronRight size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
