import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  Sparkles,
  X,
  Send,
  Minimize2,
  Maximize2,
  Trash2,
  Copy,
  Check,
  Bot,
  User,
  HelpCircle,
  Globe,
  Mic,
  MicOff,
  Phone,
  Shield,
  Palette,
  Coins,
  ExternalLink,
  ChevronDown,
} from 'lucide-react';
import { SurpriseEvent } from '../types';
import {
  ChatMessage,
  sendEventChatMessage,
  transcribeAudio,
} from '../services/api';
import { VoiceAssistantModal } from './VoiceAssistantModal';

interface FloatingAIChatProps {
  event: SurpriseEvent;
}

const PRESET_PROMPTS = [
  'How do I stall them if guests are running late?',
  'What playlist tracks fit this atmosphere best?',
  'Draft a convincing alibi text to send 2 hours before.',
  'Find local flower shops & bakeries nearby.',
  'How do we handle parking so they don’t spot cars?',
];

export const FloatingAIChat: React.FC<FloatingAIChatProps> = ({ event }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);

  // Settings states
  const [selectedModel, setSelectedModel] = useState<string>('gemini-3.8-flash');
  const [selectedRole, setSelectedRole] = useState<'stealth' | 'stylist' | 'negotiator'>('stealth');
  const [useSearchGrounding, setUseSearchGrounding] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem(`event_chat_${event.id}`);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Could not load chat cache', e);
    }
    return [
      {
        id: 'msg_welcome',
        role: 'assistant',
        content: `Hi there! 👋 I'm your Gemini Surprise Concierge. I have full context on **${event.title}** for **${event.questionnaire.relationship}**.\n\nAsk me anything—timing scripts, backup plans, stealth arrival tactics, or diversion messages!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ];
  });

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Auto-scroll on new message
  useEffect(() => {
    if (isOpen && !isMinimized) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isMinimized]);

  // Persist messages in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(`event_chat_${event.id}`, JSON.stringify(messages));
    } catch (e) {
      console.warn('Could not save chat cache', e);
    }
  }, [messages, event.id]);

  const selectedPlan =
    event.generatedPlans?.find((p) => p.id === event.selectedPlanId) ||
    event.generatedPlans?.[0];

  const handleSend = async (textToSend?: string) => {
    const query = (textToSend || input).trim();
    if (!query || isLoading) return;

    const userMessage: ChatMessage = {
      id: `usr_${Date.now()}`,
      role: 'user',
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newHistory = [...messages, userMessage];
    setMessages(newHistory);
    setInput('');
    setIsLoading(true);

    const eventContext = {
      title: event.title,
      relationship: event.questionnaire.relationship,
      celebration: event.questionnaire.celebration,
      about: event.questionnaire.about,
      loves: event.questionnaire.loves,
      avoid: event.questionnaire.avoid,
      guestCount: event.questionnaire.guestCount,
      date: event.questionnaire.date,
      locationName: event.questionnaire.location?.name,
      budget: {
        total: event.questionnaire.budget,
        committed: event.booking?.estimatedCost || selectedPlan?.estimatedBudget,
        remaining: event.questionnaire.budget - (event.booking?.estimatedCost || selectedPlan?.estimatedBudget || 0),
      },
      selectedPlan: {
        name: selectedPlan?.name,
        subtitle: selectedPlan?.subtitle,
        description: selectedPlan?.description,
        surpriseReveal: selectedPlan?.surpriseReveal,
        food: selectedPlan?.food,
        decor: selectedPlan?.decor,
      },
      coverStory: event.coverStory,
      venueName: event.selectedVenue?.name || event.booking?.venueName,
      addOns: event.selectedAddOns?.map((a) => a.name) || [],
    };

    try {
      const response = await sendEventChatMessage(
        newHistory.map((m) => ({ role: m.role, content: m.content })),
        eventContext,
        {
          model: selectedModel,
          role: selectedRole,
          useSearchGrounding,
        }
      );

      const assistantMessage: ChatMessage = {
        id: `ast_${Date.now()}`,
        role: 'assistant',
        content: response.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        sources: response.sources,
        model: selectedModel,
        roleType: selectedRole,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      console.error('Error generating chat reply', err);
      const errorMessage: ChatMessage = {
        id: `err_${Date.now()}`,
        role: 'assistant',
        content: `I ran into a temporary issue. Here is a quick tip: Stick to the "${event.coverStory}" cover story and keep arrival updates in your stealth group chat!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Audio Recording & Transcription with gemini-3.5-transcribe
  const handleToggleRecord = async () => {
    if (isRecording) {
      // Stop recording
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
        setIsRecording(false);
      }
    } else {
      // Start recording
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        audioChunksRef.current = [];
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;

        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            audioChunksRef.current.push(event.data);
          }
        };

        mediaRecorder.onstop = async () => {
          setIsTranscribing(true);
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          stream.getTracks().forEach((track) => track.stop());

          // Convert blob to base64
          const reader = new FileReader();
          reader.readAsDataURL(audioBlob);
          reader.onloadend = async () => {
            const base64Audio = (reader.result as string).split(',')[1];
            if (base64Audio) {
              const transcript = await transcribeAudio(base64Audio, 'audio/webm');
              if (transcript) {
                setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
              }
            }
            setIsTranscribing(false);
          };
        };

        mediaRecorder.start();
        setIsRecording(true);
      } catch (err) {
        console.warn('Microphone recording error:', err);
        setIsRecording(false);
      }
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClearHistory = () => {
    const welcomeMsg: ChatMessage = {
      id: `msg_welcome_${Date.now()}`,
      role: 'assistant',
      content: `Chat history cleared! How can I help you perfect **${event.title}**?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages([welcomeMsg]);
    localStorage.removeItem(`event_chat_${event.id}`);
  };

  return (
    <>
      {/* Floating Launcher Button */}
      {!isOpen && (
        <div className="fixed bottom-20 lg:bottom-6 right-5 z-40 flex items-center gap-2">
          {/* Live Voice button */}
          <button
            onClick={() => setIsVoiceModalOpen(true)}
            className="flex items-center gap-2 px-3.5 py-3 bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-600 hover:to-rose-600 text-white rounded-full shadow-lg shadow-amber-500/30 transition-all duration-300 hover:scale-105 active:scale-95 text-xs font-bold"
            title="Start real-time voice conversation (gemini-3.8-live)"
          >
            <Phone className="w-4 h-4 animate-pulse" />
            <span className="hidden sm:inline">Voice Mode</span>
          </button>

          {/* Chat Bubble launcher */}
          <button
            onClick={() => {
              setIsOpen(true);
              setIsMinimized(false);
              setTimeout(() => inputRef.current?.focus(), 150);
            }}
            className="group relative flex items-center gap-2.5 px-4 py-3 bg-gradient-to-r from-purple-700 via-purple-600 to-pink-600 hover:from-purple-800 hover:to-pink-700 text-white rounded-full shadow-xl shadow-purple-500/30 transition-all duration-300 hover:scale-105 active:scale-95"
            aria-label="Ask Gemini about this plan"
          >
            <span className="absolute -inset-0.5 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 opacity-70 blur-xs group-hover:opacity-100 transition duration-300 animate-pulse" />

            <div className="relative flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                <Sparkles className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="text-xs font-bold tracking-tight">
                Ask Gemini
              </span>
            </div>

            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-pink-300" />
            </span>
          </button>
        </div>
      )}

      {/* Floating Chat Modal Panel */}
      {isOpen && (
        <div
          className={`fixed z-50 transition-all duration-300 ${
            isMinimized
              ? 'bottom-20 lg:bottom-6 right-5 w-72'
              : 'bottom-20 lg:bottom-6 right-4 sm:right-6 w-[calc(100vw-2rem)] sm:w-[440px] max-h-[85vh] h-[620px]'
          } bg-white rounded-3xl shadow-2xl border border-purple-200/90 flex flex-col overflow-hidden animate-in fade-in zoom-in-95`}
        >
          {/* Header */}
          <div className="p-4 bg-gradient-to-r from-purple-700 via-purple-600 to-pink-600 text-white flex items-center justify-between shrink-0 select-none">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-white shrink-0">
                <Sparkles className="w-4 h-4 text-amber-300" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h4 className="text-xs font-bold tracking-tight text-white truncate">
                    Gemini Event Concierge
                  </h4>
                  <span className="text-[9px] font-bold uppercase tracking-wider bg-white/20 px-1.5 py-0.2 rounded-full font-mono">
                    {selectedModel.split('-')[1]}
                  </span>
                </div>
                <p className="text-[10px] text-purple-200 truncate mt-0.5">
                  Trained on: {event.title}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 text-purple-200">
              {/* Voice mode trigger inside header */}
              <button
                onClick={() => setIsVoiceModalOpen(true)}
                className="p-1.5 hover:text-white hover:bg-white/10 rounded-lg transition-colors text-amber-300"
                title="Start Voice Conversation (gemini-3.8-live)"
              >
                <Phone className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={handleClearHistory}
                className="p-1.5 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                title="Clear conversation history"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => setIsMinimized(!isMinimized)}
                className="p-1.5 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                title={isMinimized ? 'Expand window' : 'Minimize window'}
              >
                {isMinimized ? (
                  <Maximize2 className="w-3.5 h-3.5" />
                ) : (
                  <Minimize2 className="w-3.5 h-3.5" />
                )}
              </button>

              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                title="Close chat"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* When Not Minimized: Full Chat Body */}
          {!isMinimized && (
            <>
              {/* Controls bar: Roles & Search Grounding Toggle */}
              <div className="px-3.5 py-2 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px] shrink-0">
                {/* Persona selector */}
                <div className="flex items-center gap-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Role:</span>
                  <div className="flex bg-white p-0.5 rounded-lg border border-slate-200">
                    <button
                      onClick={() => setSelectedRole('stealth')}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 transition-colors ${
                        selectedRole === 'stealth'
                          ? 'bg-purple-600 text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                      title="Stealth Operations Director (Discreet alibis & timing)"
                    >
                      <Shield className="w-3 h-3" />
                      Stealth
                    </button>
                    <button
                      onClick={() => setSelectedRole('stylist')}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 transition-colors ${
                        selectedRole === 'stylist'
                          ? 'bg-pink-600 text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                      title="Creative Experience Stylist (Decor & music vibes)"
                    >
                      <Palette className="w-3 h-3" />
                      Stylist
                    </button>
                    <button
                      onClick={() => setSelectedRole('negotiator')}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 transition-colors ${
                        selectedRole === 'negotiator'
                          ? 'bg-emerald-600 text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                      title="Budget Negotiator (Smart cost-saving swaps)"
                    >
                      <Coins className="w-3 h-3" />
                      Budget
                    </button>
                  </div>
                </div>

                {/* Google Search Grounding toggle */}
                <button
                  onClick={() => setUseSearchGrounding(!useSearchGrounding)}
                  className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 border transition-all ${
                    useSearchGrounding
                      ? 'bg-blue-50 text-blue-700 border-blue-300 ring-1 ring-blue-400/20'
                      : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-100'
                  }`}
                  title="Enable Google Search Grounding (gemini-3.5-flash) for live web data"
                >
                  <Globe className={`w-3 h-3 ${useSearchGrounding ? 'text-blue-600 animate-spin' : ''}`} style={{ animationDuration: '8s' }} />
                  <span>Google Search</span>
                </button>
              </div>

              {/* Message Thread */}
              <div className="flex-1 p-4 overflow-y-auto space-y-3.5 text-xs bg-slate-50/40">
                {messages.map((msg) => {
                  const isUser = msg.role === 'user';
                  return (
                    <div
                      key={msg.id}
                      className={`flex gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
                    >
                      {!isUser && (
                        <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 text-white flex items-center justify-center shrink-0 mt-0.5">
                          <Bot className="w-3.5 h-3.5" />
                        </div>
                      )}

                      <div
                        className={`group relative max-w-[85%] rounded-2xl p-3 leading-relaxed ${
                          isUser
                            ? 'bg-purple-600 text-white rounded-tr-xs shadow-xs'
                            : 'bg-white border border-slate-200/90 text-slate-800 rounded-tl-xs shadow-2xs'
                        }`}
                      >
                        <div className="whitespace-pre-wrap font-sans text-xs">
                          {msg.content}
                        </div>

                        {/* Search Grounding Sources if present */}
                        {msg.sources && msg.sources.length > 0 && (
                          <div className="mt-2.5 pt-2 border-t border-slate-100 text-[10px]">
                            <span className="font-bold text-slate-500 flex items-center gap-1 mb-1">
                              <Globe className="w-3 h-3 text-blue-600" />
                              Web Sources (Google Search Grounding):
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {msg.sources.slice(0, 3).map((src, idx) => (
                                <a
                                  key={idx}
                                  href={src.uri}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors truncate max-w-[200px]"
                                >
                                  <span className="truncate">{src.title}</span>
                                  <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                                </a>
                              ))}
                            </div>
                          </div>
                        )}

                        <div
                          className={`flex items-center justify-between text-[9px] mt-1.5 pt-1 border-t ${
                            isUser
                              ? 'border-purple-500/50 text-purple-200'
                              : 'border-slate-100 text-slate-400'
                          }`}
                        >
                          <span className="font-mono-numbers">{msg.timestamp}</span>

                          {!isUser && (
                            <button
                              onClick={() => handleCopy(msg.id, msg.content)}
                              className="text-slate-400 hover:text-purple-600 transition-colors ml-2 opacity-0 group-hover:opacity-100"
                              title="Copy response"
                            >
                              {copiedId === msg.id ? (
                                <Check className="w-3 h-3 text-emerald-600" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </button>
                          )}
                        </div>
                      </div>

                      {isUser && (
                        <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                          <User className="w-3.5 h-3.5" />
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Gemini is typing indicator */}
                {isLoading && (
                  <div className="flex gap-2.5 items-center text-slate-400 text-xs">
                    <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 text-white flex items-center justify-center shrink-0">
                      <Bot className="w-3.5 h-3.5 animate-spin" />
                    </div>
                    <div className="bg-white border border-slate-200 rounded-2xl px-3.5 py-2.5 rounded-tl-xs shadow-2xs flex items-center gap-1.5">
                      <span className="text-[11px] font-medium text-purple-900">
                        Gemini is consulting your blueprint
                        {useSearchGrounding ? ' with Google Search...' : '...'}
                      </span>
                      <span className="flex gap-1 ml-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-purple-600 animate-bounce" />
                        <span className="w-1.5 h-1.5 rounded-full bg-purple-600 animate-bounce [animation-delay:0.2s]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-purple-600 animate-bounce [animation-delay:0.4s]" />
                      </span>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Quick Prompt Suggestions */}
              {messages.length <= 3 && !isLoading && (
                <div className="px-3 py-2 bg-white border-t border-slate-100 shrink-0">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1">
                    <HelpCircle className="w-3 h-3" />
                    Suggested Questions
                  </div>
                  <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                    {PRESET_PROMPTS.map((prompt, i) => (
                      <button
                        key={i}
                        onClick={() => handleSend(prompt)}
                        className="text-[11px] bg-slate-100 hover:bg-purple-50 hover:text-purple-700 text-slate-700 px-2.5 py-1 rounded-full whitespace-nowrap border border-slate-200/80 transition-colors shrink-0"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Chat Input Bar with Audio Transcription (gemini-3.5-transcribe) */}
              <div className="p-3 bg-white border-t border-slate-200 shrink-0 space-y-2">
                {isTranscribing && (
                  <div className="text-[10px] text-purple-700 font-bold flex items-center gap-1.5 animate-pulse">
                    <Sparkles className="w-3 h-3 text-purple-600" />
                    Transcribing your voice note with gemini-3.5-transcribe...
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSend();
                  }}
                  className="flex items-center gap-2"
                >
                  {/* Microphone dictation button */}
                  <button
                    type="button"
                    onClick={handleToggleRecord}
                    className={`p-2.5 rounded-xl border transition-all ${
                      isRecording
                        ? 'bg-rose-500 text-white border-rose-600 animate-pulse'
                        : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                    }`}
                    title={isRecording ? 'Stop Recording' : 'Dictate with voice (gemini-3.5-transcribe)'}
                  >
                    {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  </button>

                  <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={
                      isRecording
                        ? 'Listening to your voice...'
                        : `Ask about ${event.questionnaire.relationship}'s surprise...`
                    }
                    disabled={isLoading}
                    className="flex-1 bg-slate-100 focus:bg-white border border-slate-200 focus:border-purple-600 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-purple-600 transition-all"
                  />

                  <button
                    type="submit"
                    disabled={!input.trim() || isLoading}
                    className="p-2.5 bg-purple-600 hover:bg-purple-700 disabled:opacity-40 disabled:hover:bg-purple-600 text-white rounded-xl transition-all shadow-xs shrink-0 active:scale-95"
                    aria-label="Send query"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </>
          )}
        </div>
      )}

      {/* Real-Time Voice Conversation Assistant (gemini-3.8-live) */}
      <VoiceAssistantModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        event={event}
      />
    </>
  );
};
