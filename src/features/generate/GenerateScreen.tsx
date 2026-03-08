import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Shuffle, BookOpen, Library } from 'lucide-react';
import type { Card, Deck, Level } from '../../core/types';
import { LEVELS } from '../../core/vocab/levels';
import { VOCAB_THEMES } from '../../core/vocab/themes';
import { getVocabByLevel } from '../../core/vocab/getVocabByLevel';
import { shuffle } from '../../core/deck';
import { Button } from '../../components/Button';
import './Generate.css';

const COUNTS = [10, 20, 50, 100];

interface Props {
  onGenerate: (deck: Deck, level: Level) => void;
  defaultLevel?: Level;
}

type Source = 'library' | 'level';

function generateFromLibrary(count: number, themeId: string | 'all'): Card[] {
  const themes = themeId === 'all'
    ? VOCAB_THEMES.filter((t) => t.available)
    : VOCAB_THEMES.filter((t) => t.id === themeId && t.available);

  const all: Card[] = themes.flatMap((theme) =>
    theme.cards.map((card, i) => ({
      id: `${theme.id}-${i}`,
      spanish: card.es,
      english: card.en,
    }))
  );

  return shuffle(all).slice(0, Math.min(count, all.length));
}

export function GenerateScreen({ onGenerate, defaultLevel = 'b1' }: Props) {
  const navigate = useNavigate();
  const [source, setSource] = useState<Source>('library');
  const [selectedTheme, setSelectedTheme] = useState<string>('all');
  const [count, setCount] = useState(20);
  const [generated, setGenerated] = useState(false);
  const [generatedCount, setGeneratedCount] = useState(0);

  const levelMeta = LEVELS.find((l) => l.id === defaultLevel)!;
  const availableThemes = VOCAB_THEMES.filter((t) => t.available);

  const handleGenerate = () => {
    let cards: Card[];
    if (source === 'library') {
      cards = generateFromLibrary(count, selectedTheme);
    } else {
      cards = getVocabByLevel(defaultLevel, count);
    }

    if (cards.length === 0) return;
    onGenerate(cards, defaultLevel);
    setGeneratedCount(cards.length);
    setGenerated(true);
  };

  const reset = () => {
    setGenerated(false);
    setGeneratedCount(0);
  };

  return (
    <div className="generate-screen">
      <div className="screen-header">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} /> Back
        </button>
        <h1 className="screen-title">Generate Vocab</h1>
      </div>

      {!generated ? (
        <>
          {/* Source selector */}
          <div className="gen-section">
            <p className="section-label">Source</p>
            <div className="gen-source-row">
              <button
                className={`gen-source-btn ${source === 'library' ? 'gen-source-active' : ''}`}
                onClick={() => setSource('library')}
              >
                <Library size={16} />
                <div>
                  <strong>Library themes</strong>
                  <span>Random cards from vocabulary themes</span>
                </div>
              </button>
              <button
                className={`gen-source-btn ${source === 'level' ? 'gen-source-active' : ''}`}
                onClick={() => setSource('level')}
              >
                <BookOpen size={16} />
                <div>
                  <strong>By level</strong>
                  <span>
                    Cards from your level —{' '}
                    <span style={{ color: levelMeta.color, fontWeight: 700 }}>{levelMeta.shortLabel}</span>
                    {' '}(set in profile)
                  </span>
                </div>
              </button>
            </div>
          </div>

          {/* Theme picker (library mode only) */}
          {source === 'library' && (
            <div className="gen-section">
              <p className="section-label">Theme (optional)</p>
              <select
                className="gen-select"
                value={selectedTheme}
                onChange={(e) => setSelectedTheme(e.target.value)}
              >
                <option value="all">All themes ({availableThemes.reduce((a, t) => a + t.cards.length, 0)} words)</option>
                {availableThemes.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.titleEs} — {t.title} ({t.cards.length} words)
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Card count */}
          <div className="gen-section">
            <p className="section-label">Number of cards</p>
            <div className="count-row">
              {COUNTS.map((n) => (
                <button
                  key={n}
                  className={`count-btn ${count === n ? 'count-btn-active' : ''}`}
                  onClick={() => setCount(n)}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <Button size="lg" onClick={handleGenerate}>
            <Shuffle size={16} />
            Generate {count} cards
          </Button>
        </>
      ) : (
        <div className="generate-success">
          <div className="success-icon">✓</div>
          <div className="success-msg">{generatedCount} cards ready to practice</div>
          <p className="success-sub">
            {source === 'library'
              ? selectedTheme === 'all'
                ? 'Mixed from all library themes'
                : `From: ${availableThemes.find((t) => t.id === selectedTheme)?.titleEs ?? selectedTheme}`
              : `${levelMeta.shortLabel} · ${levelMeta.label}`}
          </p>
          <div className="success-actions">
            <Button size="lg" onClick={() => navigate('/practice')}>Start practice →</Button>
            <Button variant="outline" onClick={reset}>Generate new set</Button>
          </div>
        </div>
      )}
    </div>
  );
}
