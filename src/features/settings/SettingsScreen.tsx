import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Volume2, Key, Mic2, Eye, EyeOff,
  CheckCircle2, XCircle, Loader2, ExternalLink, Trash2,
} from 'lucide-react';
import { ttsSettings, speakViaElevenLabs, pickBestSpanishVoice } from '../../adapters/ttsAdapter';
import './Settings.css';

type TestStatus = 'idle' | 'testing' | 'ok' | 'error';

export function SettingsScreen() {
  const navigate = useNavigate();

  const [apiKey,  setApiKey]  = useState(ttsSettings.getApiKey());
  const [voiceId, setVoiceId] = useState(ttsSettings.getVoiceId());
  const [showKey, setShowKey] = useState(false);
  const [saved,   setSaved]   = useState(false);
  const [testStatus, setTestStatus] = useState<TestStatus>('idle');
  const [testError,  setTestError]  = useState('');

  const browserVoice = pickBestSpanishVoice();
  const isConfigured = apiKey.trim() && voiceId.trim();

  // Reset save/test indicators whenever inputs change
  useEffect(() => {
    setSaved(false);
    setTestStatus('idle');
    setTestError('');
  }, [apiKey, voiceId]);

  const handleSave = () => {
    ttsSettings.setApiKey(apiKey);
    ttsSettings.setVoiceId(voiceId);
    setSaved(true);
  };

  const handleTest = async () => {
    if (!isConfigured) return;

    // Always persist before testing so speakViaElevenLabs reads the latest values
    ttsSettings.setApiKey(apiKey);
    ttsSettings.setVoiceId(voiceId);

    setTestStatus('testing');
    setTestError('');

    try {
      await speakViaElevenLabs('Hola, ¿cómo estás? ¡Qué bueno practicar español!');
      setTestStatus('ok');
      setSaved(true); // auto-save on successful test
    } catch (err) {
      setTestStatus('error');
      setTestError(err instanceof Error ? err.message : 'Unknown error');
    }
  };

  const handleDisconnect = () => {
    ttsSettings.clearApiKey();
    ttsSettings.clearVoiceId();
    setApiKey('');
    setVoiceId('');
    setSaved(false);
    setTestStatus('idle');
  };

  return (
    <div className="settings-screen">
      {/* ── Header ── */}
      <div className="settings-nav">
        <button className="back-btn" onClick={() => navigate('/')}>
          <ArrowLeft size={16} /> Back
        </button>
      </div>

      <div className="settings-page-header">
        <h1 className="settings-page-title">Settings</h1>
        <p className="settings-page-sub">Configure your audio and practice preferences</p>
      </div>

      {/* ── Section: Browser voice ── */}
      <section className="settings-section">
        <p className="settings-section-label">Default voice</p>
        <div className="settings-card">
          <div className="settings-field-row">
            <span className="settings-field-icon"><Volume2 size={16} /></span>
            <div className="settings-field-info">
              <p className="settings-field-title">
                {browserVoice ? browserVoice.name : 'No Spanish voice detected'}
              </p>
              <p className="settings-field-sub">
                {browserVoice
                  ? `Built-in browser voice · ${browserVoice.lang} · Used when no AI voice is configured`
                  : 'Install a Spanish voice via System Settings → Accessibility → Spoken Content'}
              </p>
            </div>
            <span className={`settings-status-dot ${browserVoice ? 'dot-ok' : 'dot-warn'}`} />
          </div>
        </div>
      </section>

      {/* ── Section: ElevenLabs ── */}
      <section className="settings-section">
        <div className="settings-section-header">
          <p className="settings-section-label">AI voice · ElevenLabs</p>
          {ttsSettings.isConfigured() && (
            <span className="settings-connected-badge">
              <CheckCircle2 size={12} /> Connected
            </span>
          )}
        </div>

        <div className="settings-card settings-form">

          {/* API Key */}
          <div className="settings-field">
            <label className="settings-label">
              <Key size={13} /> API Key
            </label>
            <div className="settings-input-wrap">
              <input
                className="settings-input"
                type={showKey ? 'text' : 'password'}
                placeholder="Paste your ElevenLabs API key"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                spellCheck={false}
                autoComplete="off"
              />
              <button
                className="settings-input-action"
                onClick={() => setShowKey((v) => !v)}
                tabIndex={-1}
                type="button"
              >
                {showKey ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          {/* Voice ID */}
          <div className="settings-field">
            <label className="settings-label">
              <Mic2 size={13} /> Voice ID
            </label>
            <input
              className="settings-input"
              type="text"
              placeholder="Paste your ElevenLabs voice ID"
              value={voiceId}
              onChange={(e) => setVoiceId(e.target.value)}
              spellCheck={false}
              autoComplete="off"
            />
            <p className="settings-field-hint">
              Find it at{' '}
              <a
                href="https://elevenlabs.io/voice-library"
                target="_blank"
                rel="noreferrer"
                className="settings-link"
              >
                elevenlabs.io/voice-library <ExternalLink size={10} />
              </a>
              {' '}— open a voice, copy the ID from the URL or detail page.
            </p>
          </div>

          {/* Actions */}
          <div className="settings-actions">
            <button
              className="settings-btn-test"
              onClick={handleTest}
              disabled={!isConfigured || testStatus === 'testing'}
              type="button"
            >
              {testStatus === 'testing' && <Loader2 size={15} className="spin" />}
              {testStatus === 'ok'      && <CheckCircle2 size={15} />}
              {testStatus === 'error'   && <XCircle size={15} />}
              {testStatus === 'idle'    && <Volume2 size={15} />}
              <span>
                {testStatus === 'testing' ? 'Testing…'
                  : testStatus === 'ok'  ? 'Sounds good!'
                  : testStatus === 'error' ? 'Test failed'
                  : 'Test voice'}
              </span>
            </button>

            <button
              className={`settings-btn-save ${saved ? 'saved' : ''}`}
              onClick={handleSave}
              disabled={!isConfigured || saved}
              type="button"
            >
              {saved ? <><CheckCircle2 size={15} /> Saved</> : 'Save'}
            </button>
          </div>

          {/* Error detail */}
          {testStatus === 'error' && testError && (
            <div className="settings-error-box">
              <XCircle size={14} />
              <span>{testError}</span>
            </div>
          )}

          {/* Disconnect */}
          {(apiKey || voiceId) && (
            <button
              className="settings-disconnect"
              onClick={handleDisconnect}
              type="button"
            >
              <Trash2 size={13} /> Disconnect ElevenLabs
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
