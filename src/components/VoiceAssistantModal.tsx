import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  PhoneOff,
  Sparkles,
  Volume2,
  VolumeX,
  X,
  Zap,
  Send,
  MessageSquare,
  HelpCircle,
  Shield,
  Palette,
  Coins,
} from 'lucide-react';
import { SurpriseEvent } from '../types';

interface VoiceAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: SurpriseEvent;
}

const VOICE_PRESET_PROMPTS = [
  { label: 'Cover Story', query: 'What is our cover story for this surprise?' },
  { label: 'Budget Status', query: 'Are we within our budget, and what is our remaining balance?' },
  { label: 'Stalling Protocol', query: 'How do I stall them if guests are running 15 minutes late?' },
  { label: 'Reveal Timing', query: 'Walk me through the exact minute-by-minute timeline for the reveal moment.' },
  { label: 'Music Vibe', query: 'What playlist tracks should we queue up for the arrival and dinner?' },
];

export const VoiceAssistantModal: React.FC<VoiceAssistantModalProps> = ({
  isOpen,
  onClose,
  event,
}) => {
  const [isMuted, setIsMuted] = useState(false);
  const [callStatus, setCallStatus] = useState<
    'connecting' | 'listening' | 'speaking' | 'thinking' | 'idle'
  >('connecting');
  const [liveTranscript, setLiveTranscript] = useState<string>(
    `I'm your Gemini Surprise Concierge for "${event.title}". Speak into your microphone or tap any question below to talk!`
  );
  const [userSpeech, setUserSpeech] = useState<string>('');
  const [manualInput, setManualInput] = useState('');
  const [micActive, setMicActive] = useState(false);

  const wsRef = useRef<WebSocket | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const isSpeakingRef = useRef<boolean>(false);

  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    synthRef.current = window.speechSynthesis;

    // Connect to WebSocket Live Voice backend
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/live-voice`;
    try {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        if (!isMounted) return;
        setCallStatus('listening');
      };

      ws.onmessage = (eventMsg) => {
        try {
          const msg = JSON.parse(eventMsg.data);
          if (msg.audio) {
            setCallStatus('speaking');
            playBase64Audio(msg.audio);
          }
        } catch (err) {
          console.warn('WS message error:', err);
        }
      };

      ws.onerror = () => {
        if (isMounted) setCallStatus('listening');
      };
    } catch {
      setCallStatus('listening');
    }

    // Setup Browser Microphone & Speech Recognition
    setupMicrophoneAndSpeech();

    // Initial greeting via voice
    const relationship = event.questionnaire?.relationship || 'your special honoree';
    const greeting = `Hello! I'm Gemini Live, your stealth concierge for ${relationship}'s surprise. What would you like to plan or verify?`;
    speakVoice(greeting);

    return () => {
      isMounted = false;
      stopAllAudio();
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.close();
      }
    };
  }, [isOpen, event.title]);

  const setupMicrophoneAndSpeech = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      setMicActive(true);

      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (e: any) => {
          // If Gemini is currently speaking aloud, ignore incoming audio to prevent feedback loop
          if (isSpeakingRef.current) return;

          let interim = '';
          let final = '';
          for (let i = e.resultIndex; i < e.results.length; i++) {
            if (e.results[i].isFinal) {
              final += e.results[i][0].transcript;
            } else {
              interim += e.results[i][0].transcript;
            }
          }

          if (final.trim()) {
            setUserSpeech(final);
            handleUserVoiceQuery(final);
          } else if (interim.trim()) {
            setUserSpeech(interim);
            setCallStatus('listening');
          }
        };

        recognition.onerror = (err: any) => {
          console.warn('Speech recognition warning:', err);
        };

        recognition.onend = () => {
          // Restart recognition if still open and not stopped intentionally
          if (isOpen && !isSpeakingRef.current) {
            try {
              recognition.start();
            } catch {}
          }
        };

        recognition.start();
        recognitionRef.current = recognition;
      }
    } catch (err) {
      console.warn('Microphone access not granted or not supported:', err);
      setMicActive(false);
      setCallStatus('listening');
    }
  };

  const handleUserVoiceQuery = async (query: string) => {
    const cleanQuery = query.trim();
    if (!cleanQuery) return;
    setUserSpeech(cleanQuery);
    setCallStatus('thinking');

    const selectedPlan =
      event.generatedPlans?.find((p) => p.id === event.selectedPlanId) ||
      event.generatedPlans?.[0];

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [{ role: 'user', content: cleanQuery }],
          eventContext: {
            title: event.title,
            relationship: event.questionnaire?.relationship,
            celebration: event.questionnaire?.celebration,
            about: event.questionnaire?.about,
            loves: event.questionnaire?.loves,
            avoid: event.questionnaire?.avoid,
            guestCount: event.questionnaire?.guestCount,
            date: event.questionnaire?.date,
            locationName: event.questionnaire?.location?.name,
            budget: {
              total: event.questionnaire?.budget,
              committed: event.booking?.estimatedCost || selectedPlan?.estimatedBudget,
              remaining:
                (event.questionnaire?.budget || 15000) -
                (event.booking?.estimatedCost || selectedPlan?.estimatedBudget || 0),
            },
            coverStory: event.coverStory,
            selectedPlan: selectedPlan,
            venueName: event.selectedVenue?.name || event.booking?.venueName,
            addOns: event.selectedAddOns?.map((a) => a.name) || [],
          },
          model: 'gemini-3.8-flash',
          role: 'stealth',
        }),
      });

      if (res.ok) {
        const data = await res.json();
        // Strip markdown asterisks and hash marks for natural voice synthesis
        const text =
          data.reply
            ?.replace(/###|\*\*|\*|##|#/g, '')
            .replace(/\n+/g, ' ')
            .slice(0, 320) || 'All systems are aligned for the surprise!';
        setLiveTranscript(text);
        speakVoice(text);
      } else {
        throw new Error('Chat API returned error');
      }
    } catch {
      const fallback = `Understood! For ${event.questionnaire?.relationship || 'the honoree'}, remind accomplices of the cover story: "${event.coverStory}".`;
      setLiveTranscript(fallback);
      speakVoice(fallback);
    }
  };

  const speakVoice = (text: string) => {
    if (isMuted) return;
    isSpeakingRef.current = true;
    setCallStatus('speaking');

    if (synthRef.current) {
      synthRef.current.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.05;
      utterance.pitch = 1.0;

      // Select natural English voice if present
      const voices = synthRef.current.getVoices();
      const naturalVoice = voices.find(
        (v) =>
          (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Samantha') || v.name.includes('Karen')) &&
          v.lang.startsWith('en')
      );
      if (naturalVoice) {
        utterance.voice = naturalVoice;
      }

      utterance.onend = () => {
        isSpeakingRef.current = false;
        setCallStatus('listening');
      };
      utterance.onerror = () => {
        isSpeakingRef.current = false;
        setCallStatus('listening');
      };

      synthRef.current.speak(utterance);
    } else {
      setTimeout(() => {
        isSpeakingRef.current = false;
        setCallStatus('listening');
      }, 3000);
    }
  };

  const playBase64Audio = (base64Audio: string) => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      isSpeakingRef.current = true;
      const audio = new Audio(`data:audio/wav;base64,${base64Audio}`);
      audio.play().catch(() => {});
      audio.onended = () => {
        isSpeakingRef.current = false;
        setCallStatus('listening');
      };
    } catch (e) {
      console.warn('Audio playback error', e);
      isSpeakingRef.current = false;
      setCallStatus('listening');
    }
  };

  const stopAllAudio = () => {
    isSpeakingRef.current = false;
    if (synthRef.current) {
      synthRef.current.cancel();
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
    }
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
    if (!isMuted && synthRef.current) {
      synthRef.current.cancel();
      isSpeakingRef.current = false;
      setCallStatus('listening');
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualInput.trim()) return;
    const query = manualInput.trim();
    setManualInput('');
    handleUserVoiceQuery(query);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-purple-500/30 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative overflow-hidden flex flex-col items-center text-center text-white">
        {/* Glow backdrop */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-gradient-to-tr from-purple-600/30 via-pink-600/25 to-amber-500/15 rounded-full blur-3xl pointer-events-none" />

        {/* Top Header */}
        <div className="w-full flex items-center justify-between relative z-10 mb-4 sm:mb-6">
          <div className="flex items-center gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                callStatus === 'speaking'
                  ? 'bg-rose-400 animate-pulse'
                  : callStatus === 'thinking'
                  ? 'bg-amber-400 animate-ping'
                  : 'bg-emerald-400 animate-pulse'
              }`}
            />
            <span className="text-xs font-bold uppercase tracking-wider text-purple-200 flex items-center gap-1.5 font-mono">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              Gemini Voice Assistant
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded-full text-slate-300 font-medium">
              {micActive ? '🎙️ Mic Active' : '⌨️ Interactive Mode'}
            </span>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors"
              title="Close Voice Assistant"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Central Glowing Wave Orb */}
        <div className="relative my-4 sm:my-6 flex items-center justify-center">
          {/* Animated concentric pulse rings */}
          <div
            className={`absolute w-44 h-44 rounded-full border border-purple-400/30 transition-all duration-700 ${
              callStatus === 'speaking'
                ? 'scale-125 opacity-70 animate-ping'
                : callStatus === 'listening'
                ? 'scale-110 opacity-40 animate-pulse'
                : callStatus === 'thinking'
                ? 'scale-115 opacity-60 animate-spin'
                : 'scale-100 opacity-20'
            }`}
          />
          <div
            className={`absolute w-36 h-36 rounded-full bg-gradient-to-tr from-purple-600/40 to-pink-500/40 blur-md transition-all duration-500 ${
              callStatus === 'speaking'
                ? 'scale-115 animate-pulse'
                : callStatus === 'thinking'
                ? 'scale-105'
                : 'scale-95'
            }`}
          />

          {/* Central orb */}
          <div className="w-28 h-28 rounded-full bg-gradient-to-tr from-purple-600 via-pink-500 to-amber-400 p-[2px] shadow-2xl shadow-purple-500/50 flex items-center justify-center relative z-10">
            <div className="w-full h-full bg-slate-900 rounded-full flex flex-col items-center justify-center relative overflow-hidden">
              <Sparkles
                className={`w-9 h-9 text-white transition-all ${
                  callStatus === 'speaking'
                    ? 'text-pink-300 scale-110'
                    : callStatus === 'thinking'
                    ? 'text-amber-300 animate-spin'
                    : 'text-purple-300 animate-pulse'
                }`}
              />

              {/* Sound wave bars when speaking */}
              {callStatus === 'speaking' && (
                <div className="absolute bottom-4 flex items-center gap-1">
                  <span className="w-1 h-3 bg-pink-400 rounded-full animate-bounce [animation-delay:0.1s]" />
                  <span className="w-1 h-5 bg-amber-300 rounded-full animate-bounce [animation-delay:0.2s]" />
                  <span className="w-1 h-4 bg-purple-400 rounded-full animate-bounce [animation-delay:0.3s]" />
                  <span className="w-1 h-2 bg-pink-300 rounded-full animate-bounce [animation-delay:0.4s]" />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Call Status Badge */}
        <div className="my-1.5 relative z-10">
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white/10 text-purple-200 border border-white/10 shadow-xs">
            {callStatus === 'listening'
              ? '🎙️ Listening... (or tap below)'
              : callStatus === 'speaking'
              ? '🗣️ Gemini Speaking'
              : callStatus === 'thinking'
              ? '⚡ Consulting Surprise Strategy...'
              : 'Connecting to Gemini...'}
          </span>
        </div>

        {/* Spoken subtitle / transcript bubble */}
        <div className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 my-3 min-h-[90px] max-h-[140px] overflow-y-auto flex flex-col justify-center text-xs relative z-10 text-left">
          {userSpeech && (
            <p className="text-purple-300 font-medium mb-1 truncate">
              🗣️ You: "{userSpeech}"
            </p>
          )}
          <p className="text-slate-200 leading-relaxed font-sans">
            "{liveTranscript}"
          </p>
        </div>

        {/* Instant Topic Prompt Pills */}
        <div className="w-full mb-4 relative z-10">
          <div className="flex items-center justify-between mb-1.5 px-1">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              Quick Questions (Tap to Speak):
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5 justify-center">
            {VOICE_PRESET_PROMPTS.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleUserVoiceQuery(p.query)}
                className="text-[11px] px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 active:scale-95 text-purple-200 hover:text-white border border-white/10 transition-all font-medium"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Manual Input Fallback */}
        <form
          onSubmit={handleManualSubmit}
          className="w-full relative z-10 flex items-center gap-2 mb-4"
        >
          <input
            type="text"
            value={manualInput}
            onChange={(e) => setManualInput(e.target.value)}
            placeholder="Type a question to hear Gemini reply..."
            className="flex-1 bg-white/10 border border-white/20 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-400"
          />
          <button
            type="submit"
            disabled={!manualInput.trim()}
            className="p-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-40 text-white rounded-xl text-xs font-semibold transition-all shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

        {/* Voice Control Buttons */}
        <div className="flex items-center gap-4 relative z-10">
          <button
            onClick={toggleMute}
            className={`p-3 rounded-full transition-all ${
              isMuted
                ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
            title={isMuted ? 'Unmute Audio Output' : 'Mute Audio Output'}
          >
            {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>

          <button
            onClick={onClose}
            className="px-6 py-3 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-full flex items-center gap-2 shadow-lg shadow-rose-600/30 transition-all active:scale-95 text-xs uppercase tracking-wider"
          >
            <PhoneOff className="w-4 h-4" />
            End Voice Call
          </button>
        </div>
      </div>
    </div>
  );
};
