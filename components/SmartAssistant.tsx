
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, useDragControls } from 'framer-motion';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';

const encode = (bytes: Uint8Array) => {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
};

const decode = (base64: string) => {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
};

async function decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

interface Props {
  theme?: 'dark' | 'light';
}

export const SmartAssistant: React.FC<Props> = ({ theme = 'dark' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [transcription, setTranscription] = useState<string>('');
  const [isConnecting, setIsConnecting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const isLight = theme === 'light';

  const [isLocked, setIsLocked] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const dragControls = useDragControls();
  const timerRef = useRef<number | null>(null);

  const audioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const activeSessionRef = useRef<any>(null);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef<number>(0);
  const isComponentMounted = useRef(true);

  const disconnect = useCallback(() => {
    if (activeSessionRef.current) {
      try { activeSessionRef.current.close(); } catch (e) {}
      activeSessionRef.current = null;
    }
    if (scriptProcessorRef.current) {
      scriptProcessorRef.current.disconnect();
      scriptProcessorRef.current.onaudioprocess = null;
      scriptProcessorRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    for (const source of sourcesRef.current.values()) {
      try { source.stop(); } catch(e) {}
    }
    sourcesRef.current.clear();
    nextStartTimeRef.current = 0;
    if (isComponentMounted.current) {
      setIsActive(false);
      setTranscription('');
      setIsConnecting(false);
    }
  }, []);

  const handlePointerDown = (e: React.PointerEvent) => {
    const event = e;
    timerRef.current = window.setTimeout(() => {
      setIsLocked(false);
      if ('vibrate' in navigator) navigator.vibrate(50);
      dragControls.start(event);
    }, 600);
  };

  const handlePointerUp = () => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (!isDragging) setIsLocked(true);
  };

  const connect = async () => {
    if (isConnecting || isActive || !isLocked) return;
    setIsConnecting(true);
    setErrorMessage(null);
    setTranscription('Establishing Neural Link...');

    try {
      if (!process.env.API_KEY) throw new Error("AUTH_KEY_MISSING");
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      
      if (!audioContextRef.current) audioContextRef.current = new AudioCtx({ sampleRate: 16000 });
      if (!outputAudioContextRef.current) outputAudioContextRef.current = new AudioCtx({ sampleRate: 24000 });
      
      if (audioContextRef.current.state === 'suspended') await audioContextRef.current.resume();
      if (outputAudioContextRef.current.state === 'suspended') await outputAudioContextRef.current.resume();
      
      let stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: () => {
            if (!isComponentMounted.current) return;
            setIsActive(true);
            setIsConnecting(false);
            setTranscription('Link Synchronized. Listening...');
            
            const source = audioContextRef.current!.createMediaStreamSource(stream);
            const scriptProcessor = audioContextRef.current!.createScriptProcessor(4096, 1, 1);
            scriptProcessorRef.current = scriptProcessor;
            
            scriptProcessor.onaudioprocess = (e) => {
              if (!activeSessionRef.current) return;
              const inputData = e.inputBuffer.getChannelData(0);
              const int16 = new Int16Array(inputData.length);
              for (let i = 0; i < inputData.length; i++) int16[i] = inputData[i] * 32768;
              const pcmBlob = { data: encode(new Uint8Array(int16.buffer)), mimeType: 'audio/pcm;rate=16000' };
              
              sessionPromise.then(session => {
                if (activeSessionRef.current === session) session.sendRealtimeInput({ media: pcmBlob });
              });
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(audioContextRef.current!.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            if (!isComponentMounted.current) return;
            
            if (message.serverContent?.outputTranscription) {
              setTranscription(message.serverContent.outputTranscription.text || "");
            }
            
            const audioData = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (audioData && outputAudioContextRef.current) {
              const ctx = outputAudioContextRef.current;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              
              const audioBuffer = await decodeAudioData(decode(audioData), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(ctx.destination);
              source.onended = () => sourcesRef.current.delete(source);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              sourcesRef.current.add(source);
            }
            
            if (message.serverContent?.interrupted) {
              for (const source of sourcesRef.current.values()) try { source.stop(); } catch(e) {}
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }
          },
          onclose: () => disconnect(),
          onerror: () => { setErrorMessage("Neural signal lost."); disconnect(); }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
          systemInstruction: 'You are the SG Call Taxi Neural Voice Link. Keep responses brief, tactical, and helpful.'
        }
      });
      activeSessionRef.current = await sessionPromise;
    } catch (e: any) {
      setIsConnecting(false);
      setErrorMessage("LINK FAILED");
    }
  };

  useEffect(() => {
    isComponentMounted.current = true;
    return () => { isComponentMounted.current = false; disconnect(); };
  }, [disconnect]);

  return (
    <motion.div 
      drag
      dragControls={dragControls}
      dragListener={false}
      dragMomentum={false}
      dragConstraints={{ left: -1000, right: 1000, top: -1000, bottom: 1000 }}
      onDragStart={() => setIsDragging(true)}
      onDragEnd={() => { setIsDragging(false); setIsLocked(true); }}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      className="fixed bottom-10 right-10 z-[9000] flex flex-col items-end cursor-grab active:cursor-grabbing"
    >
      <AnimatePresence>
        {isOpen && (
          <motion.div initial={{ opacity: 0, y: 20, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.9 }} className={`w-[320px] border-2 rounded-[40px] shadow-4xl mb-6 overflow-hidden flex flex-col backdrop-blur-3xl transition-colors duration-500 ${isLight ? 'bg-white border-black' : 'bg-slate-900 border-yellow-400/50'}`}>
            <div className="p-5 bg-yellow-400 text-black flex justify-between items-center shadow-lg">
               <div className="flex items-center gap-2">
                 <span className="w-2 h-2 bg-black rounded-full animate-pulse" />
                 <span className="font-black text-[10px] uppercase tracking-[3px]">Neural Assistant</span>
               </div>
               <button onClick={() => setIsOpen(false)} className="w-8 h-8 rounded-full hover:bg-black/10 flex items-center justify-center transition-colors">✕</button>
            </div>
            
            <div className="p-8 flex flex-col items-center gap-8 min-h-[250px] justify-center relative">
               <div className="absolute inset-0 tactical-grid opacity-10 pointer-events-none" />
               <button onClick={isActive ? disconnect : connect} disabled={isConnecting} className={`w-24 h-24 rounded-[40px] flex items-center justify-center text-4xl transition-all relative z-10 border-b-8 active:translate-y-1 ${isActive ? 'bg-red-500 border-red-700 text-white' : 'bg-yellow-400 border-yellow-600 text-black'} ${isConnecting ? 'opacity-50' : 'hover:scale-110 shadow-yellow-tactical'}`}>
                  {isConnecting ? (
                    <motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: "linear" }}>📡</motion.span>
                  ) : (isActive ? '⏹' : '🎙️')}
               </button>
               <div className="text-center space-y-3 relative z-10 px-4">
                 <p className={`text-[11px] font-black uppercase tracking-[4px] ${isActive ? 'text-green-500' : 'opacity-50'}`}>
                    {isActive ? 'Voice Uplink Live' : 'Initiate Link'}
                 </p>
                 <p className="text-[10px] font-bold text-yellow-500 italic leading-tight uppercase line-clamp-3">
                   {transcription || (errorMessage || 'Secure channel standing by.')}
                 </p>
               </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => !isDragging && setIsOpen(!isOpen)} className={`w-20 h-20 rounded-[30px] flex items-center justify-center text-4xl shadow-2xl transition-all border-b-8 z-[9001] relative ${isOpen ? 'bg-white text-black border-slate-300' : 'bg-yellow-400 text-black border-yellow-600 shadow-yellow-tactical'} ${!isLocked ? 'ring-4 ring-yellow-400/40 brightness-110' : ''}`}>
        {isOpen ? '✕' : '💬'}
      </motion.button>
    </motion.div>
  );
};
