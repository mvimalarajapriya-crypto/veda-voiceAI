import React, { useRef, useEffect } from 'react';
import { useVoiceStudioStore } from '../../stores/voiceStudioStore';
import { WaveformHorizontal } from '../WaveformHorizontal';
import { HeroMicButton } from '../voice/HeroMicButton';
import { useVoiceSession } from '../../hooks/useVoiceSession';
import { SendIcon, MicrophoneIcon, UploadIcon, BookIcon } from '../icons';

const WAVEFORM_STRIP_HEIGHT = 48;

export const Workspace: React.FC = () => {
  const {
    liveStatus,
    currentTranscript,
    currentTranscriptRole,
    setLiveStatus,
    setScriptModeActive,
    scriptModeActive,
    scriptContent,
    setScriptContent,
    scriptGenerating,
    scriptGeneratedAudioUrl,
    setScriptGenerating,
    setScriptGeneratedAudioUrl,
    knowledgeBaseContent,
    knowledgeBaseOpen,
    setKnowledgeBaseContent,
    setKnowledgeBaseOpen,
  } = useVoiceStudioStore();

  const [textInput, setTextInput] = React.useState('');
  const transcriptEndRef = useRef<HTMLDivElement>(null);
  const { analyserNode, startSession, stopSession, isSessionActive } = useVoiceSession();

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentTranscript]);

  const handleMicClick = () => {
    if (isSessionActive) {
      stopSession();
      setLiveStatus('idle');
    } else {
      startSession();
    }
  };

  const wordCount = knowledgeBaseContent.trim() ? knowledgeBaseContent.trim().split(/\s+/).filter(Boolean).length : 0;

  if (scriptModeActive) {
    return (
      <div className="flex-1 flex flex-col p-6 overflow-hidden">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-studio-text-primary">Script mode</h2>
          <button type="button" onClick={() => setScriptModeActive(false)} className="text-sm text-studio-saffron hover:opacity-90">
            Back to Live
          </button>
        </div>
        <div className="flex-1 flex flex-col gap-4 min-h-0">
          <textarea
            className="flex-1 min-h-[200px] w-full p-4 rounded-studio-card bg-studio-elevated border border-studio-divider text-studio-text-primary placeholder-studio-text-secondary focus:outline-none focus:border-studio-saffron/50 resize-none"
            placeholder="Enter script for text-to-speech..."
            value={scriptContent}
            onChange={(e) => setScriptContent(e.target.value)}
            aria-label="Script input"
          />
          <div className="flex gap-3">
            <button
              type="button"
              disabled={!scriptContent.trim() || scriptGenerating}
              className="px-4 py-2.5 rounded-studio-card bg-studio-saffron text-white font-medium hover:opacity-90 disabled:opacity-50 transition-opacity"
              onClick={() => {
                setScriptGenerating(true);
                setScriptGeneratedAudioUrl(null);
                setTimeout(() => setScriptGenerating(false), 1500);
              }}
            >
              {scriptGenerating ? 'Generating…' : 'Generate speech'}
            </button>
            <button
              type="button"
              disabled={!scriptGeneratedAudioUrl}
              className="px-4 py-2.5 rounded-studio-card bg-studio-elevated border border-studio-divider text-studio-text-primary font-medium hover:bg-studio-border disabled:opacity-50 transition-colors"
              onClick={() => {
                if (scriptGeneratedAudioUrl) {
                  const a = document.createElement('a');
                  a.href = scriptGeneratedAudioUrl;
                  a.download = 'voice-studio-speech.wav';
                  a.click();
                }
              }}
            >
              Download audio
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Top: prompt + status already in header */}
      <div className="px-6 pt-4 pb-2">
        <p className="text-studio-text-secondary text-sm">Select a persona to begin</p>
      </div>

      {/* Horizontal waveform strip */}
      <div className="px-6 py-2 w-full">
        <div className="w-full rounded-xl bg-studio-elevated/80 border border-studio-divider overflow-hidden" style={{ height: WAVEFORM_STRIP_HEIGHT }}>
          <WaveformHorizontal
            analyserNode={analyserNode}
            width={640}
            height={WAVEFORM_STRIP_HEIGHT}
            status={liveStatus === 'speaking' ? 'speaking' : liveStatus === 'thinking' ? 'thinking' : 'listening'}
            placeholder={true}
          />
        </div>
      </div>

      {/* Hero mic */}
      <div className="flex flex-col items-center justify-center py-6">
        <HeroMicButton
          isActive={isSessionActive}
          status={liveStatus}
          onClick={handleMicClick}
          disabled={liveStatus === 'connecting'}
          ariaLabel={isSessionActive ? 'Stop conversation' : 'Start voice conversation'}
        />
        <p className="mt-3 text-sm text-studio-text-secondary">Tap mic or type to start conversation</p>
      </div>

      {/* Live transcript (compact) */}
      {currentTranscript && (
        <div className="px-6 py-2 w-full max-w-2xl mx-auto">
          <div className="studio-glass rounded-studio-card border border-studio-divider p-3 min-h-[60px]">
            <p className={`text-sm ${currentTranscriptRole === 'user' ? 'text-studio-saffron/90' : 'text-studio-text-primary'}`}>
              {currentTranscriptRole === 'user' ? 'You: ' : 'Agent: '}
              {currentTranscript}
            </p>
          </div>
        </div>
      )}

      {/* Knowledge Base card */}
      <div className="flex-1 min-h-0 flex flex-col px-6 pb-4 overflow-hidden">
        <div className="rounded-studio-card border border-studio-divider bg-studio-surface/80 overflow-hidden flex flex-col min-h-0 flex-1 max-h-[280px]">
          <div className="flex items-center justify-between px-4 py-3 border-b border-studio-divider">
            <div className="flex items-center gap-2">
              <BookIcon className="w-5 h-5 text-studio-saffron" />
              <h3 className="text-xs font-bold uppercase tracking-widest text-studio-text-primary">Knowledge Base</h3>
            </div>
            <button
              type="button"
              onClick={() => setKnowledgeBaseOpen(!knowledgeBaseOpen)}
              className="text-xs text-studio-text-secondary hover:text-studio-text-primary"
            >
              {knowledgeBaseOpen ? 'Close' : 'Open'}
            </button>
          </div>
          {knowledgeBaseOpen && (
            <>
              <p className="px-4 pt-2 text-[11px] text-studio-text-secondary">
                Paste or upload reference content below. The voice AI will use this as context to answer questions accurately.
              </p>
              <div className="p-4 flex gap-2">
                <button
                  type="button"
                  className="flex items-center gap-2 px-3 py-2 rounded-lg bg-studio-elevated border border-studio-divider text-studio-text-primary text-xs hover:bg-studio-border transition-colors"
                >
                  <UploadIcon className="w-4 h-4" />
                  Upload .txt / .md
                </button>
              </div>
              <div className="flex-1 min-h-0 px-4 pb-4 relative">
                <textarea
                  value={knowledgeBaseContent}
                  onChange={(e) => setKnowledgeBaseContent(e.target.value)}
                  placeholder="Paste your knowledge base, FAQ script, or reference document here..."
                  className="w-full h-full min-h-[100px] px-3 py-2 rounded-lg bg-studio-elevated border border-studio-divider text-studio-text-primary text-xs placeholder-studio-text-secondary focus:outline-none focus:border-studio-saffron/50 resize-none"
                />
                <div className="absolute top-2 right-6 text-[10px] text-studio-text-secondary">
                  {wordCount} words · {wordCount === 0 ? 'Empty' : 'Ready'}
                </div>
              </div>
              <div className="px-4 pb-3 flex flex-wrap gap-1.5">
                <span className="text-[10px] text-studio-text-secondary mr-1">Templates:</span>
                <button type="button" className="text-[10px] px-2 py-1 rounded bg-studio-elevated border border-studio-divider text-studio-text-secondary hover:text-studio-saffron">
                  + FAQ Script
                </button>
                <button type="button" className="text-[10px] px-2 py-1 rounded bg-studio-elevated border border-studio-divider text-studio-text-secondary hover:text-studio-saffron">
                  + Product Info
                </button>
                <button type="button" className="text-[10px] px-2 py-1 rounded bg-studio-elevated border border-studio-divider text-studio-text-secondary hover:text-studio-saffron">
                  + Call Script
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Bottom: type input + send + Tap to start mic */}
      <div className="px-6 py-4 border-t border-studio-divider bg-studio-surface/50">
        <div className="max-w-2xl mx-auto flex flex-col gap-3">
          <div className="flex items-center gap-2 rounded-full bg-studio-elevated border border-studio-divider pl-4 pr-2 py-2 focus-within:border-studio-saffron/50 transition-colors">
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="Type to speak with Voice Assistant..."
              className="flex-1 bg-transparent text-studio-text-primary text-sm placeholder-studio-text-secondary focus:outline-none"
              aria-label="Type message"
            />
            <button
              type="button"
              className="w-9 h-9 rounded-full bg-studio-saffron flex items-center justify-center text-white hover:opacity-90 transition-opacity"
              aria-label="Send"
            >
              <SendIcon className="w-4 h-4" />
            </button>
          </div>
          <div className="flex justify-center">
            <button
              type="button"
              onClick={handleMicClick}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-studio-elevated border border-studio-divider text-studio-text-secondary text-sm hover:bg-studio-border hover:text-studio-text-primary transition-colors"
            >
              <MicrophoneIcon className="w-4 h-4" />
              Tap to start
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
