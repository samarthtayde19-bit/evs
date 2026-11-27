import React, { useState } from 'react';
import { Key, Eye, EyeOff, ExternalLink, Sparkles, X } from 'lucide-react';
import { saveApiKey } from '../../utils/gemini';

interface ApiKeyModalProps {
  onKeySet: () => void;
  onDismiss?: () => void;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ onKeySet, onDismiss }) => {
  const [key, setKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = () => {
    const trimmed = key.trim();
    if (!trimmed) {
      setError('Please enter your API key.');
      return;
    }
    if (trimmed.length < 10) {
      setError('That key looks too short. Please double-check it.');
      return;
    }
    setSaving(true);
    setError('');
    saveApiKey(trimmed);
    setTimeout(() => {
      setSaving(false);
      onKeySet();
    }, 300);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-md glass-panel rounded-3xl shadow-2xl p-8 space-y-6 border border-emerald-200/60">
        {/* Close button */}
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="absolute top-4 right-4 p-1.5 rounded-full text-stone-500 hover:text-stone-800 hover:bg-stone-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* Header */}
        <div className="space-y-3 text-center">
          <div className="w-16 h-16 mx-auto rounded-3xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/30">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h2 className="font-serif text-2xl font-extrabold text-[#0F291E]">
            Activate EcoBot AI 🌿
          </h2>
          <p className="text-sm text-stone-600 leading-relaxed">
            EcoBot is powered by Google Gemini and needs an API key to chat with you about your carbon footprint. Your key is stored only in your browser.
          </p>
        </div>

        {/* Key input */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider">
            Gemini API Key
          </label>
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400">
              <Key className="w-4 h-4" />
            </div>
            <input
              type={showKey ? 'text' : 'password'}
              value={key}
              onChange={(e) => {
                setKey(e.target.value);
                setError('');
              }}
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
              placeholder="Paste your API key here…"
              className="w-full pl-9 pr-10 py-3 rounded-2xl border border-stone-200 bg-white/90 text-sm font-mono text-stone-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-400 transition-all placeholder:text-stone-400"
              autoFocus
            />
            <button
              type="button"
              onClick={() => setShowKey((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 transition-colors"
            >
              {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {error && (
            <p className="text-xs text-rose-600 font-medium">{error}</p>
          )}
        </div>

        {/* Get key link */}
        <a
          href="https://aistudio.google.com/apikey"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-900 transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          Get a free API key from Google AI Studio
        </a>

        {/* Actions */}
        <div className="flex flex-col gap-2.5 pt-1">
          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full py-3 rounded-2xl bg-emerald-800 hover:bg-emerald-900 disabled:bg-emerald-600 text-white font-bold text-sm shadow-lg shadow-emerald-900/20 hover:-translate-y-0.5 transition-all"
          >
            {saving ? 'Activating EcoBot…' : '🌿 Activate EcoBot'}
          </button>
          {onDismiss && (
            <button
              onClick={onDismiss}
              className="w-full py-2.5 rounded-2xl text-stone-600 font-semibold text-sm hover:bg-stone-100 transition-colors"
            >
              Maybe later
            </button>
          )}
        </div>

        {/* Privacy note */}
        <p className="text-[11px] text-stone-500 text-center leading-relaxed">
          🔒 Your API key is stored only in your browser's localStorage and sent directly to Google's Gemini API — never to any third-party server.
        </p>
      </div>
    </div>
  );
};
