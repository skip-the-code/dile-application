import { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';
import type { UserProfile } from '../core/types';
import { LEVELS } from '../core/vocab/levels';
import './ProfileModal.css';

interface Props {
  profile: UserProfile;
  onSave: (p: UserProfile) => void;
  onClose: () => void;
}

export function ProfileModal({ profile, onSave, onClose }: Props) {
  const [name,  setName]  = useState(profile.name);
  const [level, setLevel] = useState(profile.level);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const handleSave = () => {
    onSave({ name: name.trim(), level });
    onClose();
  };

  const initials = name.trim()
    ? name.trim().split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
    : '?';

  return (
    <div className="pm-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="pm-modal">
        <div className="pm-header">
          <h2 className="pm-title">Profile</h2>
          <button className="pm-close" onClick={onClose}><X size={16} /></button>
        </div>

        {/* Avatar */}
        <div className="pm-avatar-row">
          <div className="pm-avatar">{initials}</div>
          <div className="pm-avatar-info">
            <p className="pm-avatar-name">{name.trim() || 'Your name'}</p>
            <p className="pm-avatar-sub">{LEVELS.find((l) => l.id === level)?.label}</p>
          </div>
        </div>

        {/* Name */}
        <div className="pm-field">
          <label className="pm-label">Name</label>
          <input
            className="pm-input"
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={40}
            autoFocus
          />
        </div>

        {/* Level */}
        <div className="pm-field">
          <label className="pm-label">Your level</label>
          <div className="pm-level-grid">
            {LEVELS.map((lv) => (
              <button
                key={lv.id}
                className={`pm-level-btn ${level === lv.id ? 'active' : ''}`}
                style={{ '--accent': lv.color } as React.CSSProperties}
                onClick={() => setLevel(lv.id)}
              >
                <span className="pm-level-short">{lv.shortLabel}</span>
                <span className="pm-level-desc">{lv.description}</span>
                {level === lv.id && <Check size={12} className="pm-level-check" />}
              </button>
            ))}
          </div>
        </div>

        <button className="pm-save-btn" onClick={handleSave}>
          Save profile
        </button>
      </div>
    </div>
  );
}
