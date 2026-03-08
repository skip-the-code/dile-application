import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Home, BookOpen, Headphones, Mic, MessageCircle,
  Library, FileText, GraduationCap, Settings, BarChart2,
} from 'lucide-react';
import type { ReactNode } from 'react';
import type { UserProfile } from '../core/types';
import { LEVELS } from '../core/vocab/levels';
import { ProfileModal } from '../components/ProfileModal';
import './AppShell.css';

interface NavItem {
  label: string;
  path?: string;
  icon?: ReactNode;
  section?: true;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Home',         path: '/',             icon: <Home size={17} /> },
  { label: 'Practice',     section: true },
  { label: 'Vocabulary',   path: '/vocab',         icon: <BookOpen size={17} /> },
  { label: 'Listening',    path: '/listening',     icon: <Headphones size={17} /> },
  { label: 'Speaking',     path: '/speaking',      icon: <Mic size={17} /> },
  { label: 'Conversation', path: '/conversation',  icon: <MessageCircle size={17} /> },
  { label: 'Learn',        section: true },
  { label: 'Library',      path: '/library',       icon: <Library size={17} /> },
  { label: 'Reading',      path: '/reading',       icon: <FileText size={17} /> },
  { label: 'Grammar',      path: '/grammar',       icon: <GraduationCap size={17} /> },
  { label: 'Track',        section: true },
  { label: 'Statistics',   path: '/stats',         icon: <BarChart2 size={17} /> },
];

interface Props {
  children: ReactNode;
  profile: UserProfile;
  onProfileSave: (p: UserProfile) => void;
}

export function AppShell({ children, profile, onProfileSave }: Props) {
  const navigate = useNavigate();
  const location = useLocation();
  const [showProfile, setShowProfile] = useState(false);

  const lv = LEVELS.find((l) => l.id === profile.level)!;
  const initials = profile.name
    ? profile.name.trim().split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
    : lv.shortLabel;

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  return (
    <div className="app-shell">
      {/* ── Sidebar ── */}
      <aside className="app-sidebar">
        {/* Brand */}
        <div className="sidebar-brand" onClick={() => navigate('/')}>
          <span className="sidebar-logo">dile</span>
          <span className="sidebar-logo-dot">.</span>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item, i) =>
            item.section ? (
              <span key={i} className="sidebar-section-label">{item.label}</span>
            ) : (
              <button
                key={item.path}
                className={`sidebar-nav-item ${isActive(item.path!) ? 'sidebar-nav-active' : ''}`}
                onClick={() => navigate(item.path!)}
              >
                <span className="sidebar-nav-icon">{item.icon}</span>
                <span className="sidebar-nav-label">{item.label}</span>
              </button>
            )
          )}
        </nav>

        {/* Bottom: profile + settings */}
        <div className="sidebar-footer">
          <button className="sidebar-profile" onClick={() => setShowProfile(true)}>
            <span className="sidebar-avatar">{initials}</span>
            <div className="sidebar-profile-info">
              <span className="sidebar-profile-name">{profile.name || 'Your profile'}</span>
              <span className="sidebar-profile-level" style={{ color: lv.color }}>
                {lv.shortLabel} · {lv.label}
              </span>
            </div>
          </button>
          <button className="sidebar-settings-btn" onClick={() => navigate('/settings')} title="Settings">
            <Settings size={16} />
          </button>
        </div>
      </aside>

      {/* ── Main content ── */}
      <main className="app-main">
        {children}
      </main>

      {showProfile && (
        <ProfileModal profile={profile} onSave={onProfileSave} onClose={() => setShowProfile(false)} />
      )}
    </div>
  );
}
