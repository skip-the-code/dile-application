import type { Score } from '../core/types';
import { calcPercent } from '../core/score';
import './ScoreBadge.css';

interface Props {
  score: Score;
}

export function ScoreBadge({ score }: Props) {
  const pct = calcPercent(score);
  const cls = pct >= 75 ? 'score-good' : pct >= 50 ? 'score-ok' : 'score-low';

  return (
    <div className={`score-badge ${cls}`}>
      <span className="score-frac">{score.correct}/{score.total}</span>
      {score.total > 0 && <span className="score-pct">{pct}%</span>}
    </div>
  );
}
