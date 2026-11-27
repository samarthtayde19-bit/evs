import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  MessageCircle,
  X,
  Send,
  Bot,
  User,
  RefreshCw,
  Key,
  Leaf,
  Zap,
  TrendingDown,
  HelpCircle,
  ChevronDown,
} from 'lucide-react';
import { sendMessageStreaming, getStoredApiKey, clearApiKey } from '../../utils/gemini';
import { ApiKeyModal } from './ApiKeyModal';
import type { FootprintResults, UserFootprintInputs } from '../../types';

interface Message {
  id: string;
  role: 'user' | 'bot';
  text: string;
  streaming?: boolean;
  error?: boolean;
}

interface EcoBotProps {
  results: FootprintResults;
  inputs: UserFootprintInputs;
  isOpen: boolean;
  onToggle: () => void;
}

const QUICK_PROMPTS = [
  { label: '🏆 My biggest source?', text: 'What is my biggest emission category and how can I reduce it?' },
  { label: '⚡ Quick win', text: 'What is the single easiest change I can make right now to lower my footprint?' },
  { label: '🌍 Paris-aligned plan', text: 'Give me a step-by-step plan to get my footprint Paris-aligned (under 2.1 tonnes).' },
  { label: '🚲 Transport tips', text: 'Give me specific transport tips to cut my travel emissions.' },
  { label: '🥦 Food impact', text: 'How much impact does my diet have and what can I change?' },
  { label: '7-day challenge', text: 'Create a personalized 7-day eco challenge based on my footprint data.' },
];

const WELCOME_MESSAGE = (results: FootprintResults): string => {
  const totalTonnes = (results.totalAnnualKg / 1000).toFixed(2);
  const topCat = Object.values(results.categories).sort((a, b) => b.annualKg - a.annualKg)[0];
  const greeting =
    results.rating === 'Guardian'
      ? `🌟 Wow, you're a true eco Guardian at ${totalTonnes} t CO₂e/yr — below the Paris target!`
      : results.rating === 'Balanced'
      ? `🌿 You're at ${totalTonnes} t CO₂e/yr — solid, with real room to grow greener!`
      : `I see you're at ${totalTonnes} t CO₂e/yr — your biggest opportunity is **${topCat.label}** (${topCat.percentage}% of your footprint).`;

  return `Hi! I'm **EcoBot** 🌿, your personal climate coach.\n\n${greeting}\n\nAsk me anything about your footprint, reduction strategies, or what lifestyle changes will have the most impact. What would you like to explore?`;
};

function formatMessage(text: string): React.ReactNode {
  // Split into paragraphs, then handle **bold** and line breaks
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    // Handle newlines within regular text
    return part.split('\n').map((line, j, arr) => (
      <React.Fragment key={`${i}-${j}`}>
        {line}
        {j < arr.length - 1 && <br />}
      </React.Fragment>
    ));
  });
}

export const EcoBot: React.FC<EcoBotProps> = ({ results, inputs, isOpen, onToggle }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [previousInteractionId, setPreviousInteractionId] = useState<string | null>(null);
  const [showApiModal, setShowApiModal] = useState(false);
  const [hasKey, setHasKey] = useState(false);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const hasInitialized = useRef(false);

  // Check for API key on mount
  useEffect(() => {
    const key = getStoredApiKey();
    setHasKey(!!key);
  }, []);

  // Initialize with welcome message when chat opens for first time
  useEffect(() => {
    if (isOpen && !hasInitialized.current && hasKey) {
      hasInitialized.current = true;
      setMessages([
        {
          id: 'welcome',
          role: 'bot',
          text: WELCOME_MESSAGE(results),
        },
      ]);
    }
  }, [isOpen, hasKey, results]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  // Scroll detection for scroll-to-bottom button
  const handleScroll = () => {
    if (!messagesContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = messagesContainerRef.current;
    setShowScrollBtn(scrollHeight - scrollTop - clientHeight > 100);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isStreaming) return;

      // Check API key
      if (!getStoredApiKey()) {
        setShowApiModal(true);
        return;
      }

      const userMsg: Message = {
        id: Date.now().toString(),
        role: 'user',
        text: trimmed,
      };

      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'bot',
        text: '',
        streaming: true,
      };

      setMessages((prev) => [...prev, userMsg, botMsg]);
      setInputText('');
      setIsStreaming(true);

      let fullText = '';

      await sendMessageStreaming(trimmed, results, inputs, previousInteractionId, {
        onChunk: (chunk) => {
          fullText += chunk;
          setMessages((prev) =>
            prev.map((m) =>
              m.id === botMsg.id ? { ...m, text: fullText, streaming: true } : m
            )
          );
        },
        onDone: (interactionId) => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === botMsg.id ? { ...m, text: fullText, streaming: false } : m
            )
          );
          if (interactionId) setPreviousInteractionId(interactionId);
          setIsStreaming(false);
        },
        onError: (errMsg) => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === botMsg.id
                ? { ...m, text: errMsg, streaming: false, error: true }
                : m
            )
          );
          setIsStreaming(false);
        },
      });
    },
    [isStreaming, results, inputs, previousInteractionId]
  );

  const handleQuickPrompt = (promptText: string) => {
    sendMessage(promptText);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(inputText);
    }
  };

  const handleResetKey = () => {
    clearApiKey();
    setHasKey(false);
    setMessages([]);
    hasInitialized.current = false;
    setPreviousInteractionId(null);
    setShowApiModal(true);
  };

  const handleKeySet = () => {
    setHasKey(true);
    setShowApiModal(false);
    hasInitialized.current = false;
    // Re-initialize with welcome message
    setMessages([
      {
        id: 'welcome',
        role: 'bot',
        text: WELCOME_MESSAGE(results),
      },
    ]);
    hasInitialized.current = true;
  };

  const totalTonnes = (results.totalAnnualKg / 1000).toFixed(2);
  const ratingColors: Record<string, string> = {
    Guardian: 'text-emerald-700 bg-emerald-100',
    Balanced: 'text-amber-800 bg-amber-100',
    Heavy: 'text-orange-800 bg-orange-100',
    Extreme: 'text-rose-800 bg-rose-100',
  };

  return (
    <>
      {/* API Key Modal */}
      {showApiModal && (
        <ApiKeyModal
          onKeySet={handleKeySet}
          onDismiss={() => setShowApiModal(false)}
        />
      )}

      {/* Floating Chat Bubble */}
      <button
        onClick={() => {
          if (!hasKey) {
            setShowApiModal(true);
          } else {
            onToggle();
          }
        }}
        className={`fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 group ${
          isOpen
            ? 'bg-stone-700 hover:bg-stone-800 scale-95'
            : 'bg-gradient-to-br from-emerald-500 to-teal-700 hover:from-emerald-600 hover:to-teal-800 hover:-translate-y-1 shadow-emerald-500/40'
        }`}
        aria-label={isOpen ? 'Close EcoBot' : 'Open EcoBot chat'}
      >
        {isOpen ? (
          <X className="w-5 h-5 text-white" />
        ) : (
          <>
            <Bot className="w-6 h-6 text-white" />
            {/* Pulse ring */}
            <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-25 pointer-events-none" />
          </>
        )}
      </button>

      {/* Chat Drawer */}
      <div
        className={`fixed bottom-24 right-6 z-40 w-[380px] max-w-[calc(100vw-24px)] flex flex-col rounded-3xl shadow-2xl border border-emerald-200/50 overflow-hidden transition-all duration-300 origin-bottom-right ${
          isOpen
            ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 scale-95 translate-y-4 pointer-events-none'
        }`}
        style={{ maxHeight: '70vh', minHeight: '480px' }}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-800 to-teal-800 px-5 py-4 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-white/20 flex items-center justify-center">
              <Leaf className="w-5 h-5 text-emerald-200" />
            </div>
            <div>
              <div className="font-serif font-bold text-white text-base leading-tight">EcoBot</div>
              <div className="text-[11px] text-emerald-200 font-medium">
                {isStreaming ? (
                  <span className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" />
                    Thinking…
                  </span>
                ) : (
                  'Powered by Gemini Flash'
                )}
              </div>
            </div>
          </div>
          {/* Footprint badge */}
          <div className="flex items-center gap-2">
            <div className="text-right">
              <div className="text-[11px] text-emerald-300 font-medium">Your footprint</div>
              <div className="text-sm font-bold text-white">{totalTonnes} t CO₂e/yr</div>
            </div>
            <span
              className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${ratingColors[results.rating] ?? 'text-stone-700 bg-stone-100'}`}
            >
              {results.rating}
            </span>
            {/* Reset key */}
            <button
              onClick={handleResetKey}
              title="Change API key"
              className="p-1 rounded-full text-emerald-300 hover:text-white hover:bg-white/10 transition-colors ml-1"
            >
              <Key className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div
          ref={messagesContainerRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto bg-[#F4F7F4] px-4 py-4 space-y-4 scroll-smooth"
        >
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-3 py-8">
              <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-emerald-100 to-teal-100 flex items-center justify-center">
                <Bot className="w-8 h-8 text-emerald-600" />
              </div>
              <p className="text-sm text-stone-500 font-medium">Ask me about your carbon footprint!</p>
            </div>
          )}

          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-2.5 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              {/* Avatar */}
              <div
                className={`w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center ${
                  msg.role === 'bot'
                    ? 'bg-gradient-to-br from-emerald-500 to-teal-700'
                    : 'bg-gradient-to-br from-stone-400 to-stone-600'
                }`}
              >
                {msg.role === 'bot' ? (
                  <Leaf className="w-4 h-4 text-white" />
                ) : (
                  <User className="w-3.5 h-3.5 text-white" />
                )}
              </div>

              {/* Bubble */}
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-emerald-800 text-white rounded-tr-sm'
                    : msg.error
                    ? 'bg-rose-50 text-rose-800 border border-rose-200 rounded-tl-sm'
                    : 'bg-white text-stone-800 shadow-sm border border-stone-100 rounded-tl-sm'
                }`}
              >
                {formatMessage(msg.text)}
                {msg.streaming && msg.text === '' && (
                  <span className="inline-flex gap-1 items-center h-4">
                    <span className="w-1.5 h-1.5 rounded-full bg-stone-400 animate-bounce [animation-delay:-0.3s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-stone-400 animate-bounce [animation-delay:-0.15s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-stone-400 animate-bounce" />
                  </span>
                )}
                {msg.streaming && msg.text !== '' && (
                  <span className="inline-block w-0.5 h-4 bg-emerald-600 animate-pulse ml-0.5 align-middle" />
                )}
              </div>
            </div>
          ))}

          <div ref={messagesEndRef} />
        </div>

        {/* Scroll to bottom button */}
        {showScrollBtn && (
          <button
            onClick={scrollToBottom}
            className="absolute bottom-20 right-6 w-8 h-8 rounded-full bg-white shadow-lg border border-stone-200 flex items-center justify-center text-stone-500 hover:text-emerald-700 transition-colors z-10"
          >
            <ChevronDown className="w-4 h-4" />
          </button>
        )}

        {/* Quick prompts */}
        {messages.length <= 1 && !isStreaming && (
          <div className="bg-[#F4F7F4] px-4 pb-2 flex gap-2 overflow-x-auto scrollbar-none flex-shrink-0">
            {QUICK_PROMPTS.slice(0, 3).map((qp) => (
              <button
                key={qp.label}
                onClick={() => handleQuickPrompt(qp.text)}
                className="flex-shrink-0 text-[11px] font-semibold px-3 py-1.5 rounded-full bg-white border border-emerald-200 text-emerald-800 hover:bg-emerald-50 transition-colors whitespace-nowrap shadow-sm"
              >
                {qp.label}
              </button>
            ))}
          </div>
        )}

        {/* Input Bar */}
        <div className="bg-white border-t border-stone-100 px-4 py-3 flex-shrink-0">
          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isStreaming}
              placeholder="Ask EcoBot anything…"
              className="flex-1 text-sm bg-stone-50 border border-stone-200 rounded-full px-4 py-2.5 text-stone-800 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all disabled:opacity-60"
            />
            <button
              onClick={() => sendMessage(inputText)}
              disabled={isStreaming || !inputText.trim()}
              className="w-9 h-9 rounded-full bg-emerald-700 hover:bg-emerald-800 disabled:bg-stone-300 text-white flex items-center justify-center transition-all hover:scale-105 disabled:scale-100 flex-shrink-0"
            >
              {isStreaming ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Quick prompts row 2 (after first reply) */}
          {messages.length > 1 && !isStreaming && (
            <div className="flex gap-2 mt-2 overflow-x-auto scrollbar-none">
              {QUICK_PROMPTS.slice(3).map((qp) => (
                <button
                  key={qp.label}
                  onClick={() => handleQuickPrompt(qp.text)}
                  className="flex-shrink-0 text-[10px] font-semibold px-2.5 py-1 rounded-full bg-stone-100 border border-stone-200 text-stone-700 hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-200 transition-colors whitespace-nowrap"
                >
                  {qp.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};
