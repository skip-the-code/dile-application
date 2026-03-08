import type { Level } from '../core/types';
import { getLevelMeta } from '../core/vocab/levels';
import './LevelPill.css';

interface Props {
  level: Level;
  size?: 'sm' | 'md';
}

export function LevelPill({ level, size = 'md' }: Props) {
  const meta = getLevelMeta(level);
  return (
    <span
      className={`level-pill level-pill-${size}`}
      style={{ background: meta.color + '22', color: meta.color, borderColor: meta.color + '55' }}
    >
      {size === 'sm' ? meta.shortLabel : meta.label}
    </span>
  );
}
