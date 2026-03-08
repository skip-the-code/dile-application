import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import type { Level, Score } from '../core/types';
import { ScoreBadge } from './ScoreBadge';
import { LevelPill } from './LevelPill';
import './PracticeHeader.css';

interface Props {
  score: Score;
  level?: Level;
  title?: string;
}

export function PracticeHeader({ score, level, title }: Props) {
  const navigate = useNavigate();
  return (
    <header className="practice-header">
      <button className="ph-exit" onClick={() => navigate('/')} title="Exit">
        <X size={16} />
      </button>
      <span className="ph-title">{title ?? 'Practice'}</span>
      <div className="ph-right">
        {level && <LevelPill level={level} size="sm" />}
        <ScoreBadge score={score} />
      </div>
    </header>
  );
}
