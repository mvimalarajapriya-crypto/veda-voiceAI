import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { PERSONA_PROMPTS, UNIVERSAL_VOICE_RULES } from './personaPrompts';

export type LiveStatus = 'idle' | 'connecting' | 'listening' | 'thinking' | 'speaking' | 'error';

export interface VoiceParams {
  pitch: number;
  speed: number;
  warmth: number;
  energy: number;
  stability: number;
}

export interface ConversationEntry {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
  metrics?: { responseTimeMs?: number; accuracy?: number; naturalness?: number };
}

export interface SessionMetrics {
  lastResponseTimeMs: number | null;
  accuracy: number | null;
  naturalness: number | null;
}

const DEFAULT_VOICE_PARAMS: VoiceParams = {
  pitch: 0.5,
  speed: 0.5,
  warmth: 0.5,
  energy: 0.5,
  stability: 0.5,
};

const PERSIST_KEYS = ['persona', 'language', 'dialect', 'voice'] as const;

export const PERSONAS = [
  { id: 'priya', label: 'Priya', role: 'Customer Support', iconColor: 'bg-studio-blue-flag' },
  { id: 'neha', label: 'Neha', role: 'Appointment Coordinator', iconColor: 'bg-purple-500' },
  { id: 'rohan', label: 'Rohan', role: 'Sales Executive', iconColor: 'bg-studio-saffron' },
  { id: 'arjun', label: 'Arjun', role: 'General Assistant', iconColor: 'bg-amber-500' },
] as const;

export const LANGUAGES = [
  { id: 'en', label: 'English' },
  { id: 'hi', label: 'Hindi' },
  { id: 'ta', label: 'Tamil' },
  { id: 'te', label: 'Telugu' },
  { id: 'mr', label: 'Marathi' },
  { id: 'bn', label: 'Bengali' },
  { id: 'gu', label: 'Gujarati' },
  { id: 'kn', label: 'Kannada' },
  { id: 'ml', label: 'Malayalam' },
] as const;

export const DIALECTS_BY_LANG: Record<string, { id: string; label: string }[]> = {
  en: [
    { id: 'in', label: 'Indian English' },
    { id: 'us', label: 'US English' },
    { id: 'uk', label: 'UK English' },
  ],
  hi: [
    { id: 'standard', label: 'Standard Hindi' },
    { id: 'colloquial', label: 'Colloquial' },
  ],
  ta: [{ id: 'standard', label: 'Standard Tamil' }],
  te: [{ id: 'standard', label: 'Standard Telugu' }],
  mr: [{ id: 'standard', label: 'Standard Marathi' }],
  bn: [{ id: 'standard', label: 'Standard Bengali' }],
  gu: [{ id: 'standard', label: 'Standard Gujarati' }],
  kn: [{ id: 'standard', label: 'Standard Kannada' }],
  ml: [{ id: 'standard', label: 'Standard Malayalam' }],
};

export const VOICES = [
  { name: 'Kore', gender: 'Female', description: 'Calm, soothing, empathetic.' },
  { name: 'Puck', gender: 'Male', description: 'Soft, gentle, relaxed.' },
  { name: 'Charon', gender: 'Male', description: 'Deep, authoritative, confident.' },
  { name: 'Fenrir', gender: 'Male', description: 'Energetic, clear, fast.' },
  { name: 'Zephyr', gender: 'Female', description: 'Bright, friendly, warm.' },
] as const;

interface VoiceStudioState {
  // Flow
  persona: string;
  language: string;
  dialect: string;
  voice: string;
  voiceParams: VoiceParams;
  // UI
  expertMode: boolean;
  leftPanelOpen: boolean;
  rightPanelOpen: boolean;
  scriptContent: string;
  scriptModeActive: boolean;
  scriptGeneratedAudioUrl: string | null;
  scriptGenerating: boolean;
  knowledgeBaseContent: string;
  knowledgeBaseOpen: boolean;
  // Conversation
  conversationHistory: ConversationEntry[];
  // Session
  liveStatus: LiveStatus;
  currentTranscript: string;
  currentTranscriptRole: 'user' | 'assistant' | null;
  metrics: SessionMetrics;
  // Expert
  expertRawPrompt: string;
  expertTemperature: number;
  expertModel: string;
  latencyLog: { timestamp: number; label: string; ms?: number }[];
  // Actions
  setPersona: (v: string) => void;
  setLanguage: (v: string) => void;
  setDialect: (v: string) => void;
  setVoice: (v: string) => void;
  setVoiceParam: <K extends keyof VoiceParams>(key: K, value: VoiceParams[K]) => void;
  setExpertMode: (v: boolean) => void;
  setLeftPanelOpen: (v: boolean) => void;
  setRightPanelOpen: (v: boolean) => void;
  setScriptContent: (v: string) => void;
  setScriptModeActive: (v: boolean) => void;
  setScriptGeneratedAudioUrl: (v: string | null) => void;
  setScriptGenerating: (v: boolean) => void;
  setKnowledgeBaseContent: (v: string) => void;
  setKnowledgeBaseOpen: (v: boolean) => void;
  addConversationEntry: (entry: Omit<ConversationEntry, 'id'>) => void;
  clearConversation: () => void;
  setLiveStatus: (v: LiveStatus) => void;
  setCurrentTranscript: (text: string, role: 'user' | 'assistant' | null) => void;
  setMetrics: (m: Partial<SessionMetrics>) => void;
  setExpertRawPrompt: (v: string) => void;
  setExpertTemperature: (v: number) => void;
  setExpertModel: (v: string) => void;
  appendLatencyLog: (label: string, ms?: number) => void;
  clearLatencyLog: () => void;
  getSystemPrompt: () => string;
}

export const useVoiceStudioStore = create<VoiceStudioState>()(
  persist(
    (set, get) => ({
      persona: 'priya',
      language: 'en',
      dialect: 'in',
      voice: 'Kore',
      voiceParams: DEFAULT_VOICE_PARAMS,
      expertMode: false,
      leftPanelOpen: true,
      rightPanelOpen: true,
      scriptContent: '',
      scriptModeActive: false,
      scriptGeneratedAudioUrl: null,
      scriptGenerating: false,
      knowledgeBaseContent: '',
      knowledgeBaseOpen: true,
      conversationHistory: [],
      liveStatus: 'idle',
      currentTranscript: '',
      currentTranscriptRole: null,
      metrics: { lastResponseTimeMs: null, accuracy: null, naturalness: null },
      expertRawPrompt: '',
      expertTemperature: 0.7,
      expertModel: 'gemini-2.5-flash-native-audio-preview-12-2025',
      latencyLog: [],

      setPersona: (v) => set({ persona: v }),
      setLanguage: (v) => {
        const dialects = DIALECTS_BY_LANG[v] ?? [{ id: 'standard', label: 'Standard' }];
        set({ language: v, dialect: dialects[0]?.id ?? 'standard' });
      },
      setDialect: (v) => set({ dialect: v }),
      setVoice: (v) => set({ voice: v }),
      setVoiceParam: (key, value) =>
        set((s) => ({ voiceParams: { ...s.voiceParams, [key]: value } })),
      setExpertMode: (v) => set({ expertMode: v }),
      setLeftPanelOpen: (v) => set({ leftPanelOpen: v }),
      setRightPanelOpen: (v) => set({ rightPanelOpen: v }),
      setScriptContent: (v) => set({ scriptContent: v }),
      setScriptModeActive: (v) => set({ scriptModeActive: v }),
      setScriptGeneratedAudioUrl: (v) => set({ scriptGeneratedAudioUrl: v }),
      setScriptGenerating: (v) => set({ scriptGenerating: v }),
      setKnowledgeBaseContent: (v) => set({ knowledgeBaseContent: v }),
      setKnowledgeBaseOpen: (v) => set({ knowledgeBaseOpen: v }),
      addConversationEntry: (entry) =>
        set((s) => ({
          conversationHistory: [
            ...s.conversationHistory,
            { ...entry, id: `conv-${Date.now()}-${Math.random().toString(36).slice(2)}` },
          ],
        })),
      clearConversation: () => set({ conversationHistory: [] }),
      setLiveStatus: (v) => set({ liveStatus: v }),
      setCurrentTranscript: (text, role) =>
        set({ currentTranscript: text, currentTranscriptRole: role }),
      setMetrics: (m) =>
        set((s) => ({ metrics: { ...s.metrics, ...m } })),
      setExpertRawPrompt: (v) => set({ expertRawPrompt: v }),
      setExpertTemperature: (v) => set({ expertTemperature: v }),
      setExpertModel: (v) => set({ expertModel: v }),
      appendLatencyLog: (label, ms) =>
        set((s) => ({
          latencyLog: [...s.latencyLog.slice(-49), { timestamp: Date.now(), label, ms }],
        })),
      clearLatencyLog: () => set({ latencyLog: [] }),

      getSystemPrompt: () => {
        const s = get();
        if (s.expertMode && s.expertRawPrompt.trim()) return s.expertRawPrompt;
        const personaId = s.persona;
        const lang = LANGUAGES.find((l) => l.id === s.language);
        const dialectLabel = DIALECTS_BY_LANG[s.language]?.find((d) => d.id === s.dialect)?.label ?? s.dialect;
        const parts: string[] = [];
        const prompt = PERSONA_PROMPTS[personaId];
        if (prompt) parts.push(prompt);
        else parts.push(PERSONA_PROMPTS.priya);
        parts.push(UNIVERSAL_VOICE_RULES);
        if (lang) parts.push(`Always respond in ${lang.label}.`);
        parts.push(`Use the selected dialect where applicable (${dialectLabel}).`);
        return parts.join('\n\n');
      },
    }),
    {
      name: 'veda-voice-studio',
      partialize: (state) => ({
        persona: state.persona,
        language: state.language,
        dialect: state.dialect,
        voice: state.voice,
      }),
      onRehydrateStorage: () => (state) => {
        if (!state?.persona) return;
        const legacyMap: Record<string, string> = {
          maya: 'priya',
          james: 'neha',
          alex: 'rohan',
          riley: 'arjun',
        };
        const migrated = legacyMap[state.persona];
        if (migrated) {
          state.persona = migrated;
        }
      },
    }
  )
);
