import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Volume2, ChevronDown, ChevronUp } from 'lucide-react';
import { VOCAB_THEMES } from '../../core/vocab/themes';
import { PHRASE_CATEGORIES } from '../../core/phrases/phrases';
import type { PhraseCategory } from '../../core/types';
import { useTTS } from '../../hooks/useSpeech';
import './Library.css';

/* ── Phrase category detail ── */
function PhraseDetail({ cat, onBack }: { cat: PhraseCategory; onBack: () => void }) {
  const { speak, speaking } = useTTS();
  const [expanded, setExpanded] = useState<number | null>(null);

  return (
    <div className="lib-screen">
      <div className="screen-header">
        <button className="back-btn" onClick={onBack}>← Phrases</button>
        <h1 className="screen-title">{cat.titleEs}</h1>
      </div>

      <div className="lib-theme-hero" style={{ '--accent': cat.color } as React.CSSProperties}>
        <div className="lib-theme-bar" />
        <h2 className="lib-theme-title">{cat.titleEs}</h2>
        <p className="lib-theme-subtitle">{cat.title}</p>
        <p className="lib-theme-desc">{cat.description}</p>
        <p className="lib-theme-count">{cat.phrases.length} phrases</p>
      </div>

      <div className="lib-card-list">
        {cat.phrases.map((p, i) => (
          <div key={i} className={`lib-word-row ${expanded === i ? 'expanded' : ''}`}>
            <div className="lib-word-main" onClick={() => setExpanded(expanded === i ? null : i)}>
              <div className="lib-word-text">
                <span className="lib-word-es">{p.es}</span>
                <span className="lib-word-en">{p.en}</span>
              </div>
              <div className="lib-word-actions">
                <button
                  className="lib-speak-btn"
                  onClick={(e) => { e.stopPropagation(); speak(p.es); }}
                  disabled={speaking}
                  title="Hear pronunciation"
                >
                  <Volume2 size={14} />
                </button>
                {(p.context || p.literal) && (
                  <span className="lib-expand-icon">
                    {expanded === i ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </span>
                )}
              </div>
            </div>

            {expanded === i && (p.context || p.literal) && (
              <div className="lib-word-example">
                {p.literal && (
                  <p className="lib-phrase-literal">Literal: "{p.literal}"</p>
                )}
                {p.context && (
                  <p className="lib-phrase-context">{p.context}</p>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Main Library screen ── */
export function LibraryScreen() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<'vocab' | 'phrases'>('vocab');
  const [search, setSearch] = useState('');
  const [selectedPhraseCat, setSelectedPhraseCat] = useState<PhraseCategory | null>(null);

  if (selectedPhraseCat) {
    return <PhraseDetail cat={selectedPhraseCat} onBack={() => setSelectedPhraseCat(null)} />;
  }

  const filteredVocab = VOCAB_THEMES.filter(
    (t) =>
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.titleEs.toLowerCase().includes(search.toLowerCase())
  );

  const filteredPhrases = PHRASE_CATEGORIES.filter(
    (c) =>
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.titleEs.toLowerCase().includes(search.toLowerCase())
  );

  const availableVocab   = filteredVocab.filter((t) => t.available);
  const unavailableVocab = filteredVocab.filter((t) => !t.available);

  return (
    <div className="lib-screen">
      <div className="lib-header-row">
        <div>
          <h1 className="screen-title">Library</h1>
          <p className="lib-intro">Browse vocabulary by theme or explore common phrases and expressions.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="lib-tabs">
        <button
          className={`lib-tab ${tab === 'vocab' ? 'lib-tab-active' : ''}`}
          onClick={() => setTab('vocab')}
        >
          Vocabulary
        </button>
        <button
          className={`lib-tab ${tab === 'phrases' ? 'lib-tab-active' : ''}`}
          onClick={() => setTab('phrases')}
        >
          Phrases & Expressions
        </button>
      </div>

      {/* Search */}
      <input
        className="lib-search"
        type="search"
        placeholder={tab === 'vocab' ? 'Search vocab themes…' : 'Search phrase categories…'}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* Vocabulary tab */}
      {tab === 'vocab' && (
        <div className="lib-grid">
          {availableVocab.map((theme) => (
            <button
              key={theme.id}
              className="lib-card"
              style={{ '--accent': theme.color } as React.CSSProperties}
              onClick={() => navigate('/library/theme', { state: { theme } })}
            >
              <div className="lib-card-bar" />
              <p className="lib-card-title">{theme.titleEs}</p>
              <p className="lib-card-title-en">{theme.title}</p>
              <p className="lib-card-desc">{theme.description}</p>
              <p className="lib-card-count">{theme.cards.length} words</p>
            </button>
          ))}

          {unavailableVocab.map((theme) => (
            <div key={theme.id} className="lib-card lib-card-soon">
              <div className="lib-card-bar" style={{ background: theme.color }} />
              <Lock size={13} className="lib-soon-lock" />
              <p className="lib-card-title">{theme.titleEs}</p>
              <p className="lib-card-title-en">{theme.title}</p>
              <p className="lib-card-desc">{theme.description}</p>
              <p className="lib-card-count">Coming soon</p>
            </div>
          ))}
        </div>
      )}

      {/* Phrases tab */}
      {tab === 'phrases' && (
        <div className="lib-grid">
          {filteredPhrases.map((cat) => (
            <button
              key={cat.id}
              className="lib-card"
              style={{ '--accent': cat.color } as React.CSSProperties}
              onClick={() => setSelectedPhraseCat(cat)}
            >
              <div className="lib-card-bar" />
              <p className="lib-card-title">{cat.titleEs}</p>
              <p className="lib-card-title-en">{cat.title}</p>
              <p className="lib-card-desc">{cat.description}</p>
              <p className="lib-card-count">{cat.phrases.length} phrases</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
