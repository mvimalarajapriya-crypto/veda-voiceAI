import React, { useState, useMemo } from 'react';
import { useVoiceStudioStore, PERSONAS, LANGUAGES, DIALECTS_BY_LANG, VOICES } from '../../stores/voiceStudioStore';
import { RotaryKnob } from '../voice/RotaryKnob';
import { SearchIcon, ChevronDownIcon, ChevronRightIcon } from '../icons';

function Section({
  title,
  children,
  defaultOpen = true,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="mb-4">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 w-full px-3 py-2 text-left text-[10px] font-bold uppercase tracking-widest text-studio-text-secondary hover:text-studio-text-primary"
      >
        {open ? <ChevronDownIcon className="w-3.5 h-3.5" /> : <ChevronRightIcon className="w-3.5 h-3.5" />}
        {title}
      </button>
      {open && children}
    </div>
  );
}

export const ConfigPanel: React.FC = () => {
  const {
    persona,
    language,
    dialect,
    voice,
    expertMode,
    expertRawPrompt,
    expertTemperature,
    expertModel,
    latencyLog,
    setPersona,
    setLanguage,
    setDialect,
    setVoice,
    setExpertMode,
    setExpertRawPrompt,
    setExpertTemperature,
    setExpertModel,
    setVoiceParam,
    clearLatencyLog,
    voiceParams,
  } = useVoiceStudioStore();

  const [personaSearch, setPersonaSearch] = useState('');
  const dialects = DIALECTS_BY_LANG[language] ?? [{ id: 'standard', label: 'Standard' }];

  const filteredPersonas = useMemo(
    () =>
      PERSONAS.filter(
        (p) =>
          p.label.toLowerCase().includes(personaSearch.toLowerCase()) ||
          (p.role && p.role.toLowerCase().includes(personaSearch.toLowerCase()))
      ),
    [personaSearch]
  );

  return (
    <div className="flex-1 p-3 overflow-y-auto custom-scrollbar space-y-4">
      <Section title="Persona" defaultOpen={true}>
        <div className="relative mb-2">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-studio-text-secondary" />
          <input
            type="text"
            placeholder="Search agents..."
            value={personaSearch}
            onChange={(e) => setPersonaSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-studio-elevated border border-studio-divider text-studio-text-primary text-sm placeholder-studio-text-secondary focus:outline-none focus:border-studio-saffron/50"
          />
        </div>
        <div className="space-y-1.5">
          {filteredPersonas.map((p) => (
            <button
              key={p.id}
              onClick={() => setPersona(p.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors border ${
                persona === p.id
                  ? 'bg-studio-elevated border-studio-saffron/30 text-studio-text-primary'
                  : 'bg-studio-surface/50 border-transparent hover:bg-studio-elevated/50 text-studio-text-secondary hover:text-studio-text-primary border-studio-divider'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 text-white font-bold text-sm ${p.iconColor}`}
              >
                {p.label.charAt(0)}
              </div>
              <div className="min-w-0">
                <div className="font-semibold text-sm truncate">{p.label}</div>
                {p.role && <div className="text-[10px] text-studio-text-secondary truncate">{p.role}</div>}
              </div>
            </button>
          ))}
        </div>
      </Section>

      <Section title="Language" defaultOpen={true}>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="w-full px-3 py-2.5 rounded-xl bg-studio-elevated border border-studio-divider text-studio-text-primary text-sm focus:outline-none focus:border-studio-saffron/50"
          aria-label="Select language"
        >
          {LANGUAGES.map((l) => (
            <option key={l.id} value={l.id}>{l.label}</option>
          ))}
        </select>
      </Section>

      <Section title="Dialect" defaultOpen={true}>
        <select
          value={dialect}
          onChange={(e) => setDialect(e.target.value)}
          className="w-full px-3 py-2.5 rounded-xl bg-studio-elevated border border-studio-divider text-studio-text-primary text-sm focus:outline-none focus:border-studio-saffron/50"
          aria-label="Select dialect"
        >
          {dialects.map((d) => (
            <option key={d.id} value={d.id}>{d.label}</option>
          ))}
        </select>
      </Section>

      <Section title="Voice" defaultOpen={false}>
        <div className="space-y-1.5">
          {VOICES.map((v) => (
            <button
              key={v.name}
              onClick={() => setVoice(v.name)}
              className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-colors ${
                voice === v.name ? 'bg-studio-elevated text-studio-saffron border border-studio-saffron/30' : 'text-studio-text-secondary hover:bg-studio-elevated/50 border border-transparent'
              }`}
            >
              <span className="font-medium">{v.name}</span>
              <span className="block text-[10px] opacity-70">{v.description}</span>
            </button>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2" aria-label="Voice parameters">
          {(['pitch', 'speed', 'warmth', 'energy', 'stability'] as const).map((key) => (
            <RotaryKnob
              key={key}
              label={key}
              value={voiceParams[key]}
              onChange={(v) => setVoiceParam(key, v)}
              min={0}
              max={1}
              step={0.02}
            />
          ))}
        </div>
      </Section>

      <Section title="Expert" defaultOpen={false}>
        <label className="flex items-center justify-between p-3 rounded-xl bg-studio-elevated/50 border border-studio-divider cursor-pointer">
          <span className="text-sm text-studio-text-primary">Expert mode</span>
          <div
            className={`w-10 h-5 rounded-full p-0.5 transition-colors ${expertMode ? 'bg-studio-saffron' : 'bg-studio-border'}`}
            onClick={() => setExpertMode(!expertMode)}
            role="switch"
            aria-checked={expertMode}
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && setExpertMode(!expertMode)}
          >
            <div className={`w-4 h-4 rounded-full bg-white transition-transform duration-studio-fast ${expertMode ? 'translate-x-5' : 'translate-x-0'}`} />
          </div>
        </label>
        {expertMode && (
          <div className="mt-3 space-y-3 p-3 rounded-xl bg-studio-elevated/50 border border-studio-divider">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-studio-text-secondary mb-1">Raw prompt</label>
              <textarea
                value={expertRawPrompt}
                onChange={(e) => setExpertRawPrompt(e.target.value)}
                placeholder="Override system prompt..."
                className="w-full min-h-[80px] px-3 py-2 rounded-lg bg-studio-surface border border-studio-divider text-studio-text-primary text-xs placeholder-studio-text-secondary focus:outline-none focus:border-studio-saffron/50 resize-none"
                rows={3}
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-studio-text-secondary mb-1">Temperature</label>
              <input
                type="range"
                min={0}
                max={1}
                step={0.1}
                value={expertTemperature}
                onChange={(e) => setExpertTemperature(parseFloat(e.target.value))}
                className="w-full h-2 rounded-full bg-studio-border appearance-none accent-studio-saffron"
              />
              <span className="text-[10px] text-studio-text-secondary">{expertTemperature}</span>
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-studio-text-secondary mb-1">Model</label>
              <select
                value={expertModel}
                onChange={(e) => setExpertModel(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-studio-surface border border-studio-divider text-studio-text-primary text-xs focus:outline-none focus:border-studio-saffron/50"
              >
                <option value="gemini-2.5-flash-native-audio-preview-12-2025">Gemini 2.5 Flash (Native Audio)</option>
              </select>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-bold uppercase tracking-widest text-studio-text-secondary">Latency log</span>
                <button type="button" onClick={() => clearLatencyLog()} className="text-[10px] text-studio-saffron hover:opacity-90">Clear</button>
              </div>
              <div className="max-h-24 overflow-y-auto custom-scrollbar space-y-0.5">
                {latencyLog.slice(-10).reverse().map((entry, i) => (
                  <div key={`${entry.timestamp}-${i}`} className="text-[10px] text-studio-text-secondary flex justify-between">
                    <span>{entry.label}</span>
                    {entry.ms != null && <span>{entry.ms}ms</span>}
                  </div>
                ))}
                {latencyLog.length === 0 && <p className="text-[10px] text-studio-text-secondary italic">No entries yet.</p>}
              </div>
            </div>
          </div>
        )}
      </Section>
    </div>
  );
};
