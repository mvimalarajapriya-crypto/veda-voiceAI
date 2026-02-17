import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useVoiceStudioStore } from '../stores/voiceStudioStore';
import { UserIcon } from './icons';

interface HeaderProps {
  setPage: (page: 'studio' | 'profile') => void;
}

export const Header: React.FC<HeaderProps> = ({ setPage }) => {
  const { user, profile, signOut } = useAuth();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const expertMode = useVoiceStudioStore((s) => s.expertMode);
  const setExpertMode = useVoiceStudioStore((s) => s.setExpertMode);
  const liveStatus = useVoiceStudioStore((s) => s.liveStatus);
  const isOnline = liveStatus !== 'idle' && liveStatus !== 'error' && liveStatus !== 'connecting';

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setIsDropdownOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="shrink-0 px-4 py-3 bg-studio-surface/80 backdrop-blur-studio-glass border-b border-studio-divider w-full z-20 sticky top-0">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-lg bg-studio-saffron flex items-center justify-center cursor-pointer hover:opacity-90 transition-opacity"
            onClick={() => setPage('studio')}
          >
            <span className="text-studio-base font-bold text-sm">V</span>
          </div>
          <button
            type="button"
            onClick={() => setPage('studio')}
            className="px-4 py-2 rounded-xl bg-studio-elevated border border-studio-divider text-studio-text-primary text-sm font-medium hover:bg-studio-border transition-colors"
          >
            Studio
          </button>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-xs text-studio-text-secondary">
            {isOnline ? 'Online' : 'Offline'}
          </span>
          <button
            type="button"
            onClick={() => setExpertMode(!expertMode)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              expertMode ? 'bg-studio-saffron text-white' : 'bg-studio-elevated border border-studio-divider text-studio-text-secondary hover:text-studio-text-primary'
            }`}
          >
            Expert
          </button>
          {user && (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-studio-elevated border border-transparent hover:border-studio-divider transition-colors"
              >
                <span className="text-sm font-medium hidden sm:inline text-studio-text-primary max-w-[120px] truncate">
                  {profile?.full_name || user.email}
                </span>
                {profile?.avatar_url ? (
                  <img src={profile.avatar_url} alt="" className="w-8 h-8 rounded-full object-cover border border-studio-divider" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-studio-elevated flex items-center justify-center border border-studio-divider">
                    <UserIcon className="w-4 h-4 text-studio-text-secondary" />
                  </div>
                )}
              </button>
              {isDropdownOpen && (
                <div className="absolute right-0 mt-2 w-44 bg-studio-surface border border-studio-divider rounded-xl shadow-studio-card py-1 z-50">
                  <button
                    onClick={() => { setPage('profile'); setIsDropdownOpen(false); }}
                    className="block w-full text-left px-4 py-2.5 text-sm text-studio-text-primary hover:bg-studio-elevated hover:text-studio-saffron"
                  >
                    Profile
                  </button>
                  <button
                    onClick={signOut}
                    className="block w-full text-left px-4 py-2.5 text-sm text-studio-text-primary hover:bg-studio-elevated hover:text-studio-red"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
