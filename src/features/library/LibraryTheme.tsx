import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Volume2, ChevronDown, ChevronUp } from 'lucide-react';
import type { VocabTheme } from '../../core/types';
import { useTTS } from '../../hooks/useSpeech';
import './Library.css';

export function LibraryTheme() {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = (location.state as { theme: VocabTheme } | null)?.theme;

  const { speak, speaking } = useTTS();
  const [expanded, setExpanded] = useState<number | null>(null);

  if (!theme) {
    navigate('/library');
    return null;
  }

  return (
    <div className="lib-screen">
      {/* ── Header ── */}
      <div className="screen-header">
        <button className="back-btn" onClick={() => navigate('/library')}>
          <ArrowLeft size={16} /> Library
        </button>
      </div>

      <div className="lib-theme-hero" style={{ '--accent': theme.color } as React.CSSProperties}>
        <div className="lib-theme-bar" />
        <h1 className="lib-theme-title">{theme.titleEs}</h1>
        <p className="lib-theme-subtitle">{theme.title}</p>
        <p className="lib-theme-desc">{theme.description}</p>
        <p className="lib-theme-count">{theme.cards.length} words & phrases</p>
      </div>

      <div className="lib-card-list">
        {theme.cards.map((card, i) => (
          <div
            key={i}
            className={`lib-word-row ${expanded === i ? 'expanded' : ''}`}
          >
            <div
              className="lib-word-main"
              onClick={() => setExpanded(expanded === i ? null : i)}
            >
              <div className="lib-word-text">
                <span className="lib-word-es">{card.es}</span>
                <span className="lib-word-en">{card.en}</span>
              </div>
              <div className="lib-word-actions">
                <button
                  className="lib-speak-btn"
                  onClick={(e) => { e.stopPropagation(); speak(card.es); }}
                  disabled={speaking}
                  title="Hear pronunciation"
                >
                  <Volume2 size={14} />
                </button>
                {card.example && (
                  <span className="lib-expand-icon">
                    {expanded === i ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </span>
                )}
              </div>
            </div>

            {expanded === i && card.example && (
              <div className="lib-word-example">
                <div className="lib-example-row">
                  <p className="lib-example-es">{card.example}</p>
                  <button
                    className="lib-speak-btn"
                    onClick={() => speak(card.example!)}
                    disabled={speaking}
                    title="Hear example"
                  >
                    <Volume2 size={13} />
                  </button>
                </div>
                {card.exampleEn && (
                  <p className="lib-example-en">{card.exampleEn}</p>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
