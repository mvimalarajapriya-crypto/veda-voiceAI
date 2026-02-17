import React, { useRef, useEffect } from 'react';
import { useVoiceStudioStore } from '../../stores/voiceStudioStore';
const PERSONA_TWEAKS = [
  { id: 'formal', label: 'More formal' },
  { id: 'concise', label: 'More concise' },
  { id: 'warm', label: 'Warmer tone' },
  { id: 'technical', label: 'More technical' },
];

export const ConversationPanel: React.FC = () => {
  const {
    conversationHistory,
    metrics,
    clearConversation,
    setPersona,
  } = useVoiceStudioStore();
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversationHistory.length]);

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="p-3 border-b border-studio-divider flex items-center justify-between">
        <h2 className="text-sm font-semibold text-studio-text-primary">Conversation</h2>
        <button
          type="button"
          onClick={clearConversation}
          className="text-xs text-studio-text-secondary hover:text-studio-saffron transition-colors"
        >
          Clear
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar">
        {conversationHistory.length === 0 ? (
          <p className="text-studio-text-secondary text-sm">No messages yet. Start a conversation from the workspace.</p>
        ) : (
          conversationHistory.map((entry) => (
            <div
              key={entry.id}
              className={`p-3 rounded-xl text-sm ${
                entry.role === 'user'
                  ? 'bg-studio-saffron/10 border border-studio-saffron/20 ml-4'
                  : 'bg-studio-elevated/80 border border-studio-divider mr-4'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-bold uppercase text-studio-text-secondary">
                  {entry.role === 'user' ? 'You' : 'Agent'}
                </span>
                <span className="text-[10px] text-studio-text-secondary">
                  {new Date(entry.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <p className="text-studio-text-primary whitespace-pre-wrap">{entry.text}</p>
              {entry.metrics?.responseTimeMs != null && (
                <p className="text-[10px] text-studio-text-secondary mt-1">
                  Response: {entry.metrics.responseTimeMs}ms
                </p>
              )}
            </div>
          ))
        )}
        <div ref={endRef} />
      </div>

      <div className="p-3 border-t border-studio-divider space-y-3">
        <h3 className="text-[10px] font-bold uppercase tracking-widest text-studio-text-secondary">
          Metrics
        </h3>
        <div className="grid grid-cols-1 gap-2 text-sm">
          <div className="flex justify-between">
            <span className="text-studio-text-secondary">Response time</span>
            <span className="text-studio-text-primary">
              {metrics.lastResponseTimeMs != null ? `${metrics.lastResponseTimeMs}ms` : '—'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-studio-text-secondary">Accuracy</span>
            <span className="text-studio-text-primary">
              {metrics.accuracy != null ? `${Math.round(metrics.accuracy * 100)}%` : '—'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-studio-text-secondary">Naturalness</span>
            <span className="text-studio-text-primary">
              {metrics.naturalness != null ? `${Math.round(metrics.naturalness * 100)}%` : '—'}
            </span>
          </div>
        </div>

        <h3 className="text-[10px] font-bold uppercase tracking-widest text-studio-text-secondary pt-2">
          Quick tuning
        </h3>
        <div className="flex flex-wrap gap-1">
          {PERSONA_TWEAKS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setPersona('custom')}
              className="px-2 py-1 rounded-lg bg-studio-elevated/80 border border-studio-divider text-xs text-studio-text-secondary hover:text-studio-saffron hover:border-studio-saffron/30 transition-colors"
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
