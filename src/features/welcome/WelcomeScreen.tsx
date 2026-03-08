import { useState } from 'react';
import { Guitar, Music, Star, Eye, EyeOff, AlertCircle, BookOpen, Mic, MessageCircle, GraduationCap } from 'lucide-react';
import type { UserProfile } from '../../core/types';
import './Welcome.css';

interface Props {
  profile: UserProfile;
  onLogin: (username: string) => void;
}

const DEMO_USERS: Record<string, string> = {
  tim: 'spanish',
};

function SunDecor() {
  return (
    <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" className="decor decor-sun">
      <circle cx="100" cy="100" r="42" fill="white" />
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = (i * 30 * Math.PI) / 180;
        const x1 = 100 + 52 * Math.cos(angle);
        const y1 = 100 + 52 * Math.sin(angle);
        const x2 = 100 + 82 * Math.cos(angle);
        const y2 = 100 + 82 * Math.sin(angle);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="white" strokeWidth="8" strokeLinecap="round" />;
      })}
      <circle cx="100" cy="100" r="28" fill="none" stroke="white" strokeWidth="6" />
    </svg>
  );
}

function ChiliDecor() {
  return (
    <svg viewBox="0 0 80 160" fill="none" xmlns="http://www.w3.org/2000/svg" className="decor decor-chili">
      <path d="M40 8 C40 8 38 20 38 30 C36 60 20 90 18 120 C16 140 30 155 40 155 C50 155 64 140 62 120 C60 90 44 60 42 30 C42 20 40 8 40 8Z" fill="white" />
      <path d="M40 8 C40 8 46 2 54 4" stroke="white" strokeWidth="5" strokeLinecap="round" fill="none" />
    </svg>
  );
}

function SombreroDecor() {
  return (
    <svg viewBox="0 0 220 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="decor decor-sombrero">
      <ellipse cx="110" cy="95" rx="105" ry="20" fill="white" />
      <path d="M55 95 C55 95 65 40 110 35 C155 40 165 95 165 95Z" fill="white" />
      <ellipse cx="110" cy="38" rx="28" ry="10" fill="white" />
      <ellipse cx="110" cy="95" rx="105" ry="20" fill="none" stroke="white" strokeWidth="4" />
    </svg>
  );
}

function MaracaDecor() {
  return (
    <svg viewBox="0 0 60 140" fill="none" xmlns="http://www.w3.org/2000/svg" className="decor decor-maraca">
      <ellipse cx="30" cy="32" rx="26" ry="28" fill="white" />
      <rect x="26" y="58" width="8" height="70" rx="4" fill="white" />
      <ellipse cx="30" cy="128" rx="12" ry="8" fill="white" />
    </svg>
  );
}

export function WelcomeScreen({ profile, onLogin }: Props) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const [leaving, setLeaving]   = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const user = username.trim().toLowerCase();
    if (!user || !password) { setError('Please enter your username and password.'); return; }
    if (DEMO_USERS[user] !== password) { setError('Incorrect username or password.'); return; }
    setLoading(true);
    setLeaving(true);
    setTimeout(() => onLogin(user), 220);
  };

  const handleUsernameKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') document.getElementById('wl-password')?.focus();
  };

  return (
    <div className={`welcome-screen ${leaving ? 'welcome-leaving' : ''}`}>
      {/* ── Decorative background ── */}
      <div className="welcome-decor-layer" aria-hidden>
        <SunDecor />
        <SombreroDecor />
        <ChiliDecor />
        <MaracaDecor />
        <Guitar        size={220} className="decor decor-guitar"  strokeWidth={1} />
        <Music         size={72}  className="decor decor-music"   strokeWidth={1} />
        <Music         size={40}  className="decor decor-music2"  strokeWidth={1} />
        <BookOpen      size={56}  className="decor decor-book"    strokeWidth={1} />
        <Mic           size={44}  className="decor decor-mic"     strokeWidth={1} />
        <MessageCircle size={38}  className="decor decor-msg"     strokeWidth={1} />
        <GraduationCap size={50}  className="decor decor-grad"    strokeWidth={1} />
        <Star size={28} className="decor decor-star1" strokeWidth={1} />
        <Star size={18} className="decor decor-star2" strokeWidth={1} />
        <Star size={22} className="decor decor-star3" strokeWidth={1} />
        <Star size={14} className="decor decor-star4" strokeWidth={1} />
        <div className="decor-circle decor-circle-1" />
        <div className="decor-circle decor-circle-2" />
        <div className="decor-circle decor-circle-3" />
      </div>

      {/* ── Content ── */}
      <div className="welcome-content">

        {/* ── Top: brand ── */}
        <div className="welcome-top">
          <div className="welcome-flags fade-up-1">🇲🇽&nbsp;&nbsp;🇨🇴&nbsp;&nbsp;🇦🇷</div>
          <div className="welcome-brand fade-up-2">
            <h1 className="welcome-title">dile<span className="welcome-title-dot">.</span></h1>
            <p className="welcome-tagline">Learn &middot; Practice &middot; Speak</p>
          </div>
        </div>

        {/* ── Bottom: login ── */}
        <div className="welcome-bottom fade-up-3">
          <p className="welcome-login-heading">Sign in to continue</p>
          <div className="welcome-login-card">
          <form className="welcome-form" onSubmit={handleSubmit} noValidate>
            <div className="wl-field">
              <label className="wl-label" htmlFor="wl-username">Username</label>
              <input
                id="wl-username"
                className={`wl-input ${error ? 'wl-input-error' : ''}`}
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => { setUsername(e.target.value); setError(''); }}
                onKeyDown={handleUsernameKey}
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
              />
            </div>
            <div className="wl-field">
              <label className="wl-label" htmlFor="wl-password">Password</label>
              <div className="wl-input-wrap">
                <input
                  id="wl-password"
                  className={`wl-input ${error ? 'wl-input-error' : ''}`}
                  type={showPass ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(''); }}
                  autoComplete="current-password"
                />
                <button type="button" className="wl-eye" onClick={() => setShowPass(v => !v)} tabIndex={-1}>
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="wl-error">
                <AlertCircle size={14} /><span>{error}</span>
              </div>
            )}

            <button type="submit" className="welcome-cta" disabled={loading}>
              {loading ? 'Signing in…' : 'Sign in'}
            </button>

          </form>
          </div>
          <p className="welcome-caption">
            Demo &mdash; <strong>tim</strong> / <strong>spanish</strong>
          </p>
        </div>

      </div>
    </div>
  );
}
