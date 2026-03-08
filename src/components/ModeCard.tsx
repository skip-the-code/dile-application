import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import './ModeCard.css';

interface Props {
  to: string;
  icon: ReactNode;
  label: string;
  description: string;
  accent?: string;
  disabled?: boolean;
}

export function ModeCard({ to, icon, label, description, accent = 'var(--red)', disabled = false }: Props) {
  const navigate = useNavigate();
  return (
    <button
      className={`mode-card ${disabled ? 'mode-card-disabled' : ''}`}
      style={{ '--accent': accent } as React.CSSProperties}
      onClick={() => !disabled && navigate(to)}
      disabled={disabled}
    >
      <span className="mode-card-icon">{icon}</span>
      <div className="mode-card-body">
        <span className="mode-card-label">{label}</span>
        <span className="mode-card-desc">{description}</span>
      </div>
      {!disabled && <ChevronRight size={18} className="mode-card-arrow" />}
    </button>
  );
}
