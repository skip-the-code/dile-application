import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Info, X } from 'lucide-react';
import type { Deck } from '../../core/types';
import { Button } from '../../components/Button';
import './Vocab.css';

interface Props { deck: Deck; }

type TooltipId = 'generate' | 'import' | null;

export function VocabScreen({ deck }: Props) {
  const navigate = useNavigate();
  const [tooltip, setTooltip] = useState<TooltipId>(null);

  return (
    <div className="vocab-screen">
      <div className="screen-header">
        <button className="back-btn" onClick={() => navigate('/')}><ArrowLeft size={16} /> Back</button>
        <h1 className="screen-title">Vocabulary</h1>
      </div>

      <p className="vocab-intro">
        Generate a deck by level or import your own CSV, then practice with flashcards.
      </p>

      <div className="vocab-options">
        {/* Generate option */}
        <div className="vocab-option-wrap">
          <button className="vocab-option-card" onClick={() => navigate('/generate')}>
            <span className="voc-icon">⚡</span>
            <div className="voc-body">
              <span className="voc-label">Generate by level</span>
              <span className="voc-desc">A1 Beginner → C2 Native — curated real-world words</span>
            </div>
            <span className="voc-arrow">›</span>
          </button>
          <button
            className="voc-info-btn"
            onClick={(e) => { e.stopPropagation(); setTooltip(tooltip === 'generate' ? null : 'generate'); }}
            aria-label="How Generate works"
          >
            <Info size={15} />
          </button>
          {tooltip === 'generate' && (
            <div className="voc-tooltip">
              <button className="voc-tooltip-close" onClick={() => setTooltip(null)}><X size={12} /></button>
              <p className="voc-tooltip-title">How Generate works</p>
              <p>Pick a number of cards and the app automatically pulls curated vocabulary matching your profile level — from everyday A1 basics to complex C2 phrases. The deck is randomized each time so you always get fresh practice.</p>
            </div>
          )}
        </div>

        {/* Import option */}
        <div className="vocab-option-wrap">
          <button className="vocab-option-card" onClick={() => navigate('/import')}>
            <span className="voc-icon">📂</span>
            <div className="voc-body">
              <span className="voc-label">Import CSV</span>
              <span className="voc-desc">Upload a two-column spreadsheet (Spanish + English)</span>
            </div>
            <span className="voc-arrow">›</span>
          </button>
          <button
            className="voc-info-btn"
            onClick={(e) => { e.stopPropagation(); setTooltip(tooltip === 'import' ? null : 'import'); }}
            aria-label="How Import works"
          >
            <Info size={15} />
          </button>
          {tooltip === 'import' && (
            <div className="voc-tooltip">
              <button className="voc-tooltip-close" onClick={() => setTooltip(null)}><X size={12} /></button>
              <p className="voc-tooltip-title">How Import works</p>
              <p>Prepare a CSV or TSV file with two columns: column A is the Spanish word/phrase, column B is the English translation. You can also paste the text directly. Great for importing vocabulary lists from your own study notes or textbooks.</p>
              <p className="voc-tooltip-example">Example:<br /><code>hablar, to speak<br />la casa, the house</code></p>
            </div>
          )}
        </div>
      </div>

      {deck.length > 0 && (
        <div className="vocab-current">
          <p className="vocab-current-label">Current deck — {deck.length} cards</p>
          <Button size="lg" onClick={() => navigate('/practice')}>Start practice →</Button>
        </div>
      )}
    </div>
  );
}
