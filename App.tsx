import React from 'react';
import { Header } from './components/Header';
import { AuthPage } from './pages/AuthPage';
import { LandingPage } from './pages/LandingPage';
import { ProfilePage } from './pages/ProfilePage';
import { useAuth } from './contexts/AuthContext';
import { SpinnerIcon } from './components/icons';
import { ChevronDownIcon, ChevronRightIcon } from './components/icons';
import { StudioGridBackground } from './components/StudioGridBackground';
import { ConfigPanel } from './components/studio/ConfigPanel';
import { Workspace } from './components/studio/Workspace';
import { ConversationPanel } from './components/studio/ConversationPanel';
import { CommandPalette } from './components/CommandPalette';
import { useVoiceStudioStore } from './stores/voiceStudioStore';

function App() {
  const { session, loading } = useAuth();
  const [page, setPage] = React.useState<'studio' | 'profile'>('studio');
  const [showAuthPage, setShowAuthPage] = React.useState(false);
  const leftPanelOpen = useVoiceStudioStore((s) => s.leftPanelOpen);
  const rightPanelOpen = useVoiceStudioStore((s) => s.rightPanelOpen);
  const setLeftPanelOpen = useVoiceStudioStore((s) => s.setLeftPanelOpen);
  const setRightPanelOpen = useVoiceStudioStore((s) => s.setRightPanelOpen);

  if (loading) {
    return (
      <div className="flex flex-col h-screen font-sans text-studio-text-primary bg-studio-base antialiased items-center justify-center studio-noise relative">
        <StudioGridBackground />
        <SpinnerIcon className="w-10 h-10 text-studio-saffron relative z-10" />
      </div>
    );
  }

  if (!session) {
    if (showAuthPage) return <AuthPage />;
    return <LandingPage onGetStarted={() => setShowAuthPage(true)} />;
  }

  return (
    <div className="flex flex-col h-screen font-sans text-studio-text-primary bg-studio-base antialiased animate-fade-in studio-noise relative">
      <StudioGridBackground className="opacity-40" />

      <CommandPalette />
      <Header setPage={setPage} />

      <div className="flex-1 flex overflow-hidden min-h-0 relative z-10">
        <aside
          className={`shrink-0 border-r border-studio-divider bg-studio-surface/80 backdrop-blur-studio-glass transition-all duration-300 flex flex-col ${
            leftPanelOpen ? 'w-[280px]' : 'w-0 overflow-hidden'
          }`}
        >
          <div className="w-[280px] h-full flex flex-col min-w-0">
            <button
              onClick={() => setLeftPanelOpen(!leftPanelOpen)}
              className="flex items-center gap-2 px-4 py-3 text-studio-text-secondary hover:text-studio-text-primary hover:bg-studio-elevated/50 border-b border-studio-divider text-sm font-medium"
              aria-expanded={leftPanelOpen}
            >
              {leftPanelOpen ? <ChevronDownIcon className="w-4 h-4" /> : <ChevronRightIcon className="w-4 h-4" />}
              Config
            </button>
            {leftPanelOpen && <ConfigPanel />}
          </div>
        </aside>

        <main className="flex-1 flex flex-col overflow-hidden min-w-0">
          {page === 'studio' && <Workspace />}
          {page === 'profile' && <ProfilePage setPage={setPage} />}
        </main>

        {rightPanelOpen && (
          <aside className="w-80 shrink-0 border-l border-studio-divider bg-studio-surface/80 backdrop-blur-studio-glass flex flex-col overflow-hidden">
            <ConversationPanel />
          </aside>
        )}
      </div>
    </div>
  );
}

export default App;
