// ── TTS Adapter ───────────────────────────────────────────
// Tier 1: Browser SpeechSynthesis — free, no setup needed.
// Tier 2: ElevenLabs API — add your key in Settings for a
//         high-quality AI voice. Characters are cached per
//         session so each unique phrase is only fetched once.
// ─────────────────────────────────────────────────────────

const STORAGE_KEY_API  = 'elevenlabs-api-key';
const STORAGE_KEY_VOICE = 'elevenlabs-voice-id';

export const ttsSettings = {
  getApiKey:  (): string  => localStorage.getItem(STORAGE_KEY_API)   ?? '',
  setApiKey:  (k: string) => localStorage.setItem(STORAGE_KEY_API, k.trim()),
  getVoiceId: (): string  => localStorage.getItem(STORAGE_KEY_VOICE) ?? '',
  setVoiceId: (v: string) => localStorage.setItem(STORAGE_KEY_VOICE, v.trim()),
  clearApiKey:  () => localStorage.removeItem(STORAGE_KEY_API),
  clearVoiceId: () => localStorage.removeItem(STORAGE_KEY_VOICE),
  isConfigured: (): boolean =>
    !!(localStorage.getItem(STORAGE_KEY_API) && localStorage.getItem(STORAGE_KEY_VOICE)),
};

// ── Audio cache ───────────────────────────────────────────
// Keyed by voiceId + text so changing voice invalidates old cache.
const audioCache = new Map<string, string>(); // → objectURL

export async function speakViaElevenLabs(text: string): Promise<void> {
  const key     = ttsSettings.getApiKey();
  const voiceId = ttsSettings.getVoiceId();

  if (!key || !voiceId) throw new Error('ElevenLabs not configured');

  const cacheKey = `${voiceId}::${text}`;
  let url = audioCache.get(cacheKey);

  if (!url) {
    const res = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
      {
        method: 'POST',
        headers: {
          'xi-api-key': key,
          'Content-Type': 'application/json',
          'Accept': 'audio/mpeg',
        },
        body: JSON.stringify({
          text,
          model_id: 'eleven_multilingual_v2',
          voice_settings: {
            stability: 0.50,
            similarity_boost: 0.80,
            style: 0.20,
            use_speaker_boost: true,
          },
        }),
      }
    );

    if (!res.ok) {
      const body = await res.text().catch(() => '');
      throw new Error(`ElevenLabs ${res.status}: ${body || res.statusText}`);
    }

    const blob = await res.blob();
    url = URL.createObjectURL(blob);
    audioCache.set(cacheKey, url);
  }

  return new Promise((resolve, reject) => {
    const audio = new Audio(url);
    audio.playbackRate = 0.92;
    audio.onended  = () => resolve();
    audio.onerror  = () => reject(new Error('Audio playback failed'));
    audio.play().catch(reject);
  });
}

// ── Browser TTS: best available Spanish voice ─────────────
export function pickBestSpanishVoice(): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis?.getVoices() ?? [];
  const ranked = [
    voices.find((v) => v.lang === 'es-CO' && v.localService),
    voices.find((v) => v.lang === 'es-CO'),
    voices.find((v) => v.name === 'Google español'),
    voices.find((v) => v.name === 'Google español de Estados Unidos'),
    voices.find((v) => v.name === 'Paulina'),
    voices.find((v) => v.name === 'Mónica'),
    voices.find((v) => v.name.includes('Sabina')),
    voices.find((v) => v.name.includes('Raquel')),
    voices.find((v) => v.lang === 'es-MX' && v.localService),
    voices.find((v) => v.lang === 'es-MX'),
    voices.find((v) => v.lang === 'es-US'),
    voices.find((v) => v.lang.startsWith('es')),
  ];
  return ranked.find(Boolean) ?? null;
}

export const SPANISH_LANG = 'es-CO';
