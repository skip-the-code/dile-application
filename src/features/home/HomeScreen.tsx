import { useNavigate } from 'react-router-dom';
import {
  BookOpen, Headphones, Mic, FileText, GraduationCap,
  Zap, Upload, ChevronRight, MessageCircle, Library,
} from 'lucide-react';
import type { Deck, UserProfile } from '../../core/types';
import { ModeCard } from '../../components/ModeCard';
import './Home.css';

interface Props {
  deck: Deck;
  onClear: () => void;
  profile: UserProfile;
}

function timeGreeting(name: string): string {
  const h = new Date().getHours();
  const greeting = h < 12 ? 'Buenos días' : h < 18 ? 'Buenas tardes' : 'Buenas noches';
  return name ? `${greeting}, ${name.split(' ')[0]}` : greeting;
}

export function HomeScreen({ deck, onClear, profile }: Props) {
  const navigate = useNavigate();

  return (
    <div className="home-screen">
      {/* ── Hero ── */}
      <div className="home-hero fade-up">
        <div className="home-hero-text">
          <h1 className="home-greeting">{timeGreeting(profile.name)}</h1>
          <p className="home-sub">Latino Spanish · A1 → C2</p>
        </div>

        {/* Active deck pill */}
        {deck.length > 0 && (
          <button className="home-deck-pill" onClick={() => navigate('/practice')}>
            <span className="deck-pill-count">{deck.length}</span>
            <span className="deck-pill-label">cards ready</span>
            <ChevronRight size={14} className="deck-pill-arrow" />
            <button
              className="deck-pill-clear"
              onClick={(e) => { e.stopPropagation(); onClear(); }}
              title="Clear deck"
            >
              ×
            </button>
          </button>
        )}
      </div>

      {/* ── Practice ── */}
      <section className="home-section fade-up-2">
        <h2 className="home-section-title">Practice</h2>
        <div className="home-mode-grid">
          <ModeCard to="/vocab"        icon={<BookOpen size={18} />}      label="Vocabulary"    description="Flashcards — generate by level or import a CSV" accent="var(--red)" />
          <ModeCard to="/listening"    icon={<Headphones size={18} />}    label="Listening"     description="Hear Spanish, translate what you understand"      accent="#3b82f6" />
          <ModeCard to="/speaking"     icon={<Mic size={18} />}           label="Speaking"      description="See English, speak the Spanish aloud"             accent="#0d9488" />
          <ModeCard to="/conversation" icon={<MessageCircle size={18} />} label="Conversation"  description="Real dialogues on everyday topics"                accent="#f59e0b" />
        </div>
      </section>

      {/* ── Learn ── */}
      <section className="home-section fade-up-3">
        <h2 className="home-section-title">Learn</h2>
        <div className="home-mode-grid">
          <ModeCard to="/library" icon={<Library size={18} />}       label="Vocabulary Library" description="Browse words by theme — food, travel, work and more" accent="#8b5cf6" />
          <ModeCard to="/reading" icon={<FileText size={18} />}      label="Reading"            description="Short texts with comprehension questions"           accent="#3b82f6" />
          <ModeCard to="/grammar" icon={<GraduationCap size={18} />} label="Grammar"            description="Rules and examples, A1 to C2"                      accent="#ec4899" />
        </div>
      </section>

      {/* ── Quick actions ── */}
      <div className="home-quick fade-up-3">
        <button className="home-quick-btn" onClick={() => navigate('/generate')}>
          <Zap size={13} /> Generate vocab
        </button>
        <button className="home-quick-btn" onClick={() => navigate('/import')}>
          <Upload size={13} /> Import CSV
        </button>
      </div>
    </div>
  );
}
