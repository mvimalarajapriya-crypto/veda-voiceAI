import React, { useEffect, useRef, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVoiceStudioStore } from '../stores/voiceStudioStore';

interface Action {
  id: string;
  label: string;
  shortcut?: string;
  run: () => void;
}

export const CommandPalette: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const setExpertMode = useVoiceStudioStore((s) => s.setExpertMode);
  const setLeftPanelOpen = useVoiceStudioStore((s) => s.setLeftPanelOpen);
  const setRightPanelOpen = useVoiceStudioStore((s) => s.setRightPanelOpen);
  const expertMode = useVoiceStudioStore((s) => s.expertMode);
  const setPersona = useVoiceStudioStore((s) => s.setPersona);
  const setDialect = useVoiceStudioStore((s) => s.setDialect);

  const actions: Action[] = useMemo(
    () => [
      { id: 'persona', label: 'Change Persona', run: () => { setOpen(false); setLeftPanelOpen(true); setPersona('health-advisor'); } },
      { id: 'dialect', label: 'Change Dialect', run: () => { setOpen(false); setLeftPanelOpen(true); setDialect('in'); } },
      { id: 'expert', label: expertMode ? 'Exit Expert Mode' : 'Switch to Expert Mode', shortcut: 'E', run: () => { setExpertMode(!expertMode); setOpen(false); } },
      { id: 'test-voice', label: 'Test Voice', run: () => { setOpen(false); } },
      { id: 'deploy', label: 'Deploy Configuration', run: () => { setOpen(false); } },
      { id: 'logs', label: 'View Logs', run: () => { setOpen(false); setRightPanelOpen(true); } },
    ],
    [expertMode, setExpertMode, setLeftPanelOpen, setRightPanelOpen, setPersona, setDialect]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setOpen((o) => {
          if (!o) setSelectedIndex(0);
          return !o;
        });
        setTimeout(() => inputRef.current?.focus(), 50);
      }
      if (!open) return;
      if (e.key === 'Escape') setOpen(false);
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((i) => (i + 1) % actions.length);
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((i) => (i - 1 + actions.length) % actions.length);
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        actions[selectedIndex]?.run();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, selectedIndex, actions]);

  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${selectedIndex}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 bg-studio-base/80 backdrop-blur-sm z-[100]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            aria-hidden
          />
          <motion.div
            className="fixed left-1/2 top-[20%] -translate-x-1/2 w-full max-w-md z-[101]"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.12 }}
          >
            <div className="studio-card overflow-hidden shadow-studio-card-hover">
              <div className="p-2 border-b border-studio-divider">
                <input
                  ref={inputRef}
                  type="text"
                  placeholder="Search actions…"
                  className="w-full px-3 py-2 bg-transparent text-studio-text-primary placeholder-studio-text-secondary focus:outline-none text-sm"
                  aria-label="Command palette search"
                />
              </div>
              <div ref={listRef} className="max-h-64 overflow-y-auto custom-scrollbar py-1">
                {actions.map((action, i) => (
                  <button
                    key={action.id}
                    data-index={i}
                    type="button"
                    onClick={() => action.run()}
                    onMouseEnter={() => setSelectedIndex(i)}
                    className={`w-full text-left px-4 py-2.5 text-sm flex items-center justify-between ${
                      i === selectedIndex
                        ? 'bg-studio-elevated text-studio-saffron'
                        : 'text-studio-text-primary hover:bg-studio-elevated/50'
                    }`}
                  >
                    {action.label}
                    {action.shortcut && (
                      <span className="text-[10px] text-studio-text-secondary">⌘{action.shortcut}</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
