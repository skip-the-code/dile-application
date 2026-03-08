import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState } from 'react';
import type { Deck, Level } from '../core/types';
import { useDeck } from '../hooks/useDeck';
import { useProfile } from '../hooks/useProfile';
import { WelcomeScreen } from '../features/welcome/WelcomeScreen';
import { AppShell } from './AppShell';

import { HomeScreen } from '../features/home/HomeScreen';
import { VocabScreen } from '../features/vocab/VocabScreen';
import { ImportScreen } from '../features/import/ImportScreen';
import { GenerateScreen } from '../features/generate/GenerateScreen';
import { PracticeScreen } from '../features/practice/PracticeScreen';
import { ListeningScreen } from '../features/listening/ListeningScreen';
import { SpeakingScreen } from '../features/speaking/SpeakingScreen';
import { ReadingScreen } from '../features/reading/ReadingScreen';
import { GrammarScreen } from '../features/grammar/GrammarScreen';
import { SettingsScreen } from '../features/settings/SettingsScreen';
import { ConversationPicker } from '../features/conversation/ConversationPicker';
import { ConversationSession } from '../features/conversation/ConversationSession';
import { LibraryScreen } from '../features/library/LibraryScreen';
import { LibraryTheme } from '../features/library/LibraryTheme';
import { StatsScreen } from '../features/stats/StatsScreen';
import { AuthGuard } from './AuthGuard';

export default function App() {
  const { deck, setDeck, clearDeck } = useDeck();
  const { profile, setProfile } = useProfile();
  const [deckLevel, setDeckLevel] = useState<Level | undefined>(undefined);
  const [loggedIn, setLoggedIn] = useState<boolean>(
    () => !!sessionStorage.getItem('loggedIn')
  );

  const handleLogin = (username: string) => {
    sessionStorage.setItem('loggedIn', '1');
    setLoggedIn(true);
    if (!profile.name) {
      setProfile({ ...profile, name: username.charAt(0).toUpperCase() + username.slice(1) });
    }
  };

  const handleGenerate = (d: Deck, level: Level) => {
    setDeck(d);
    setDeckLevel(level);
  };

  const handleImport = (d: Deck) => {
    setDeck(d);
    setDeckLevel(undefined);
  };

  return (
    <BrowserRouter>
      <AuthGuard>
        {/* Welcome / login screen — shown before login, no sidebar */}
        {!loggedIn && (
          <WelcomeScreen profile={profile} onLogin={handleLogin} />
        )}

        {/* Authenticated app with persistent sidebar */}
        {loggedIn && (
          <AppShell profile={profile} onProfileSave={setProfile}>
            <Routes>
              <Route path="/"                     element={<HomeScreen deck={deck} onClear={clearDeck} profile={profile} />} />
              <Route path="/vocab"                element={<VocabScreen deck={deck} />} />
              <Route path="/import"               element={<ImportScreen onImport={handleImport} />} />
              <Route path="/generate"             element={<GenerateScreen onGenerate={handleGenerate} defaultLevel={profile.level} />} />
              <Route path="/practice"             element={<PracticeScreen deck={deck} level={deckLevel ?? profile.level} />} />
              <Route path="/listening"            element={<ListeningScreen deck={deck} defaultLevel={profile.level} />} />
              <Route path="/speaking"             element={<SpeakingScreen deck={deck} defaultLevel={profile.level} />} />
              <Route path="/reading"              element={<ReadingScreen defaultLevel={profile.level} />} />
              <Route path="/grammar"              element={<GrammarScreen defaultLevel={profile.level} />} />
              <Route path="/settings"             element={<SettingsScreen />} />
              <Route path="/conversation"         element={<ConversationPicker />} />
              <Route path="/conversation/session" element={<ConversationSession />} />
              <Route path="/library"              element={<LibraryScreen />} />
              <Route path="/library/theme"        element={<LibraryTheme />} />
              <Route path="/stats"                element={<StatsScreen />} />
              <Route path="*"                     element={<Navigate to="/" replace />} />
            </Routes>
          </AppShell>
        )}
      </AuthGuard>
    </BrowserRouter>
  );
}
