import { useRef, useCallback, useState, useEffect } from 'react';
import { GoogleGenAI, LiveSession, LiveServerMessage, Modality, Blob } from '@google/genai';
import { useVoiceStudioStore } from '../stores/voiceStudioStore';
import { encode, decode, decodeAudioData } from '../utils/audioUtils';

export function useVoiceSession() {
  const [inputAnalyserNode, setInputAnalyserNode] = useState<AnalyserNode | null>(null);
  const [outputAnalyserNode, setOutputAnalyserNode] = useState<AnalyserNode | null>(null);

  const sessionPromiseRef = useRef<Promise<LiveSession> | null>(null);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const mediaStreamSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const outputGainNodeRef = useRef<GainNode | null>(null);
  const sourcesRef = useRef(new Set<AudioBufferSourceNode>());
  const nextStartTimeRef = useRef(0);
  const currentInputTranscriptionRef = useRef('');
  const currentOutputTranscriptionRef = useRef('');
  const cleanedUpRef = useRef(false);
  const vadTimeoutIdRef = useRef<number | null>(null);
  const userSpeakingRef = useRef(false);
  const thinkingStartedAtRef = useRef<number>(0);

  const liveStatus = useVoiceStudioStore((s) => s.liveStatus);
  const setLiveStatus = useVoiceStudioStore((s) => s.setLiveStatus);
  const setCurrentTranscript = useVoiceStudioStore((s) => s.setCurrentTranscript);
  const addConversationEntry = useVoiceStudioStore((s) => s.addConversationEntry);
  const setMetrics = useVoiceStudioStore((s) => s.setMetrics);
  const appendLatencyLog = useVoiceStudioStore((s) => s.appendLatencyLog);
  const getSystemPrompt = useVoiceStudioStore((s) => s.getSystemPrompt);
  const voice = useVoiceStudioStore((s) => s.voice);
  const expertModel = useVoiceStudioStore((s) => s.expertModel);

  const isSessionActive = liveStatus !== 'idle' && liveStatus !== 'error';

  const cleanup = useCallback(() => {
    if (cleanedUpRef.current) return;
    cleanedUpRef.current = true;
    if (vadTimeoutIdRef.current) window.clearTimeout(vadTimeoutIdRef.current);
    if (sessionPromiseRef.current) {
      sessionPromiseRef.current.then((s) => s.close()).catch(() => {});
    }
    for (const source of sourcesRef.current) {
      try {
        source.stop();
      } catch (e) {}
    }
    sourcesRef.current.clear();
    scriptProcessorRef.current?.disconnect();
    mediaStreamSourceRef.current?.disconnect();
    mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
    if (inputAudioContextRef.current?.state !== 'closed') inputAudioContextRef.current?.close();
    if (outputAudioContextRef.current?.state !== 'closed') outputAudioContextRef.current?.close();
    setInputAnalyserNode(null);
    setOutputAnalyserNode(null);
    setLiveStatus('idle');
    setCurrentTranscript('', null);
  }, [setLiveStatus, setCurrentTranscript]);

  const startSession = useCallback(async () => {
    cleanedUpRef.current = false;
    setLiveStatus('connecting');

    // In Vite, process.env.API_KEY is replaced by the actual key string at build time
    // thanks to the define plugin in vite.config.ts.
    // We access it directly so the replacement can happen.
    const apiKey = process.env.API_KEY;
    
    if (!apiKey) {
      console.error('API_KEY is missing. Please check your .env file and vite.config.ts');
      setLiveStatus('error');
      return;
    }

    try {
      const ai = new GoogleGenAI({ apiKey });
      const systemPrompt = getSystemPrompt() || 'You are a helpful voice assistant. Respond concisely in the user\'s language.';

      const iac = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)({ sampleRate: 16000 });
      inputAudioContextRef.current = iac;
      const inputAnalyser = iac.createAnalyser();
      setInputAnalyserNode(inputAnalyser);

      const oac = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)({ sampleRate: 24000 });
      outputAudioContextRef.current = oac;
      const oGain = oac.createGain();
      const oAnalyser = oac.createAnalyser();
      oGain.connect(oAnalyser);
      oAnalyser.connect(oac.destination);
      outputGainNodeRef.current = oGain;
      setOutputAnalyserNode(oAnalyser);

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      sessionPromiseRef.current = ai.live.connect({
        model: expertModel,
        callbacks: {
          onopen: () => {
            const source = iac.createMediaStreamSource(stream);
            mediaStreamSourceRef.current = source;
            const scriptProcessor = iac.createScriptProcessor(4096, 1, 1);
            scriptProcessorRef.current = scriptProcessor;

            scriptProcessor.onaudioprocess = (e: AudioProcessingEvent) => {
              if (cleanedUpRef.current) return;
              const inputData = e.inputBuffer.getChannelData(0);
              let sum = 0;
              for (let i = 0; i < inputData.length; i++) sum += inputData[i] * inputData[i];
              const rms = Math.sqrt(sum / inputData.length);
              if (rms > 0.02) {
                userSpeakingRef.current = true;
                if (vadTimeoutIdRef.current) {
                  window.clearTimeout(vadTimeoutIdRef.current);
                  vadTimeoutIdRef.current = null;
                }
              } else if (userSpeakingRef.current) {
                if (!vadTimeoutIdRef.current) {
                  vadTimeoutIdRef.current = window.setTimeout(() => {
                    thinkingStartedAtRef.current = Date.now();
                    setLiveStatus('thinking');
                    userSpeakingRef.current = false;
                    vadTimeoutIdRef.current = null;
                  }, 600);
                }
              }
              const l = inputData.length;
              const int16 = new Int16Array(l);
              for (let i = 0; i < l; i++) int16[i] = inputData[i] * 32768;
              const pcmBlob: Blob = { data: encode(new Uint8Array(int16.buffer)), mimeType: 'audio/pcm;rate=16000' };
              sessionPromiseRef.current?.then((s) => s.sendRealtimeInput({ media: pcmBlob })).catch(() => {});
            };
            source.connect(inputAnalyser);
            source.connect(scriptProcessor);
            scriptProcessor.connect(iac.destination);
            setLiveStatus('listening');
          },
          onmessage: async (message: LiveServerMessage) => {
            if (cleanedUpRef.current) return;

            if (message.serverContent?.outputTranscription) {
              const text = message.serverContent.outputTranscription.text;
              currentOutputTranscriptionRef.current += text;
              setCurrentTranscript(currentOutputTranscriptionRef.current, 'assistant');
            } else if (message.serverContent?.inputTranscription) {
              const text = message.serverContent.inputTranscription.text;
              currentInputTranscriptionRef.current += text;
              setCurrentTranscript(currentInputTranscriptionRef.current, 'user');
            }

            if (message.serverContent?.turnComplete) {
              const fullInput = currentInputTranscriptionRef.current.trim();
              const fullOutput = currentOutputTranscriptionRef.current.trim();
              if (fullInput) addConversationEntry({ role: 'user', text: fullInput, timestamp: Date.now() });
              const responseTimeMs = thinkingStartedAtRef.current ? Date.now() - thinkingStartedAtRef.current : undefined;
              if (fullOutput) {
                addConversationEntry({
                  role: 'assistant',
                  text: fullOutput,
                  timestamp: Date.now(),
                  metrics: { responseTimeMs },
                });
                setMetrics({ lastResponseTimeMs: responseTimeMs ?? null });
                if (responseTimeMs != null) appendLatencyLog('response', responseTimeMs);
              }
              currentInputTranscriptionRef.current = '';
              currentOutputTranscriptionRef.current = '';
              setCurrentTranscript('', null);
            }

            const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64Audio) {
              setLiveStatus('speaking');
              const oac = outputAudioContextRef.current;
              const oGain = outputGainNodeRef.current;
              if (!oac || !oGain) return;
              const audioBuffer = await decodeAudioData(decode(base64Audio), oac, 24000, 1);
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, oac.currentTime);
              const source = oac.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(oGain);
              source.addEventListener('ended', () => {
                sourcesRef.current.delete(source);
                if (sourcesRef.current.size === 0 && !cleanedUpRef.current) setLiveStatus('listening');
              });
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              sourcesRef.current.add(source);
            }

            if (message.serverContent?.interrupted) {
              for (const source of sourcesRef.current.values()) {
                try {
                  source.stop();
                } catch (e) {}
                sourcesRef.current.delete(source);
              }
              nextStartTimeRef.current = 0;
              if (!cleanedUpRef.current) setLiveStatus('listening');
            }
          },
          onerror: () => setLiveStatus('error'),
        },
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } },
          systemInstruction: systemPrompt,
        },
      });
    } catch (err) {
      setLiveStatus('error');
    }
  }, [
    getSystemPrompt,
    voice,
    expertModel,
    setLiveStatus,
    setCurrentTranscript,
    addConversationEntry,
    setMetrics,
    appendLatencyLog,
  ]);

  const stopSession = useCallback(() => {
    cleanup();
  }, [cleanup]);

  useEffect(() => {
    return () => {
      cleanedUpRef.current = true;
      if (sessionPromiseRef.current) {
        sessionPromiseRef.current.then((s) => s.close()).catch(() => {});
      }
    };
  }, []);

  const analyserNode = liveStatus === 'speaking' ? outputAnalyserNode : inputAnalyserNode;

  return {
    analyserNode,
    startSession,
    stopSession,
    isSessionActive,
  };
}
