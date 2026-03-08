import { useCallback, useEffect, useRef, useState } from 'react';
import {
  speakViaElevenLabs,
  ttsSettings,
  pickBestSpanishVoice,
  SPANISH_LANG,
} from '../adapters/ttsAdapter';

// ── TTS ───────────────────────────────────────────────────
export function useTTS() {
  const [supported, setSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    setSupported(true);

    const loadVoice = () => {
      voiceRef.current = pickBestSpanishVoice();
    };

    loadVoice();
    window.speechSynthesis.onvoiceschanged = loadVoice;
    return () => { window.speechSynthesis.onvoiceschanged = null; };
  }, []);

  const speak = useCallback(async (text: string) => {
    setError(null);

    // ── Tier 2: ElevenLabs ──
    if (ttsSettings.isConfigured()) {
      setSpeaking(true);
      try {
        await speakViaElevenLabs(text);
      } catch (e) {
        setError('ElevenLabs error — falling back to browser voice');
        // fall through to browser TTS
        _speakBrowser(text, voiceRef.current, setSpeaking);
      } finally {
        setSpeaking(false);
      }
      return;
    }

    // ── Tier 1: Browser TTS ──
    _speakBrowser(text, voiceRef.current, setSpeaking);
  }, []);

  const cancel = useCallback(() => {
    window.speechSynthesis?.cancel();
    currentAudioRef.current?.pause();
    setSpeaking(false);
  }, []);

  return { supported, speaking, speak, cancel, error };
}

function _speakBrowser(
  text: string,
  voice: SpeechSynthesisVoice | null,
  setSpeaking: (v: boolean) => void
) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utt = new SpeechSynthesisUtterance(text);
  // Prefer the detected voice's actual lang; fall back to Colombian Spanish
  utt.lang = voice?.lang ?? SPANISH_LANG;
  if (voice) utt.voice = voice;
  utt.rate  = 0.78;  // noticeably slower for learners
  utt.pitch = 1.1;   // slightly higher = clearer, more feminine
  utt.volume = 1;
  utt.onstart = () => setSpeaking(true);
  utt.onend   = () => setSpeaking(false);
  utt.onerror = () => setSpeaking(false);
  window.speechSynthesis.speak(utt);
}

// ── STT (SpeechRecognition) ───────────────────────────────
// Toggle-based: call start() to begin, call stop() to end recording.
// The hook keeps the recognition instance alive and continuous=false
// so the browser auto-stops after a pause; the user can also manually stop.

type RecognitionState = 'idle' | 'listening' | 'done' | 'error';

export interface STTResult {
  transcript: string;
  interimTranscript: string;
  state: RecognitionState;
  supported: boolean;
  start: () => void;
  stop: () => void;
  reset: () => void;
}

export function useSTT(lang = SPANISH_LANG): STTResult {
  const [state, setState] = useState<RecognitionState>('idle');
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recRef = useRef<any>(null);
  const manualStopRef = useRef(false);

  // Detect SpeechRecognition API (works in Chrome, Edge, Safari 14.1+)
  const getSpeechRecognitionAPI = () =>
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition ?? null;

  const supported = !!getSpeechRecognitionAPI();

  const start = useCallback(() => {
    const API = getSpeechRecognitionAPI();
    if (!API) return;

    // Tear down any existing instance
    if (recRef.current) {
      recRef.current.abort();
      recRef.current = null;
    }

    manualStopRef.current = false;
    setTranscript('');
    setInterimTranscript('');
    setState('listening');

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rec: any = new API();
    rec.lang = lang;
    rec.continuous = false;         // auto-stops after a natural pause
    rec.interimResults = true;      // show live "typing" effect while speaking
    rec.maxAlternatives = 3;

    rec.onresult = (e: any) => {
      let interim = '';
      let final = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) {
          final += res[0].transcript;
        } else {
          interim += res[0].transcript;
        }
      }
      if (interim) setInterimTranscript(interim);
      if (final)   { setTranscript(final); setInterimTranscript(''); }
    };

    rec.onerror = (e: any) => {
      // 'aborted' is fired when we call abort() ourselves — ignore it
      if (e.error === 'aborted') return;
      setState('error');
    };

    rec.onend = () => {
      setInterimTranscript('');
      // If the user manually stopped, we already set state to 'done' in stop()
      if (!manualStopRef.current) {
        setState((s) => s === 'listening' ? 'done' : s);
      }
    };

    recRef.current = rec;
    try {
      rec.start();
    } catch {
      setState('error');
    }
  }, [lang]);

  const stop = useCallback(() => {
    manualStopRef.current = true;
    recRef.current?.stop(); // graceful stop — triggers onresult then onend
    setState('done');
    setInterimTranscript('');
  }, []);

  const reset = useCallback(() => {
    manualStopRef.current = true;
    recRef.current?.abort();
    recRef.current = null;
    setTranscript('');
    setInterimTranscript('');
    setState('idle');
  }, []);

  return { transcript, interimTranscript, state, supported, start, stop, reset };
}
