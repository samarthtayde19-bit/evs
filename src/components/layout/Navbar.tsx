import React from 'react';
import {
  Globe,
  Volume2,
  VolumeX,
  Sun,
  Sunset,
  Moon,
  Sparkles,
  Compass,
  BarChart3,
  FlaskConical,
  Award,
  BookOpen,
  Cpu,
  Bot,
  LayoutDashboard,
  FileDown,
} from 'lucide-react';
import { RegionCode, TimeOfDay, QualityTier } from '../../types';
import { sound } from '../../utils/sound';

interface NavbarProps {
  activeView: string;
  setActiveView: (view: string) => void;
  region: RegionCode;
  setRegion: (region: RegionCode) => void;
  timeOfDay: TimeOfDay;
  setTimeOfDay: (tod: TimeOfDay) => void;
  soundMuted: boolean;
  setSoundMuted: (muted: boolean) => void;
  qualityTier: QualityTier;
  setQualityTier: (tier: QualityTier) => void;
  totalAnnualKg: number;
  chatOpen: boolean;
  onToggleChat: () => void;
  onDownloadAuditPdf: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  setActiveView,
  region,
  setRegion,
  timeOfDay,
  setTimeOfDay,
  soundMuted,
  setSoundMuted,
  qualityTier,
  setQualityTier,
  totalAnnualKg,
  chatOpen,
  onToggleChat,
  onDownloadAuditPdf,
}) => {
  const toggleSound = () => {
    const next = !soundMuted;
    setSoundMuted(next);
    sound.setMuted(next);
  };

  const navLinks = [
    { id: 'hero', label: 'Explore', icon: Sparkles },
    { id: 'calculator', label: 'Journey', icon: Compass },
    { id: 'results', label: 'Report Card', icon: BarChart3 },
    { id: 'whatif', label: 'What-If Lab', icon: FlaskConical },
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'challenges', label: 'Challenges', icon: Award },
    { id: 'methodology', label: 'Science', icon: BookOpen },
  ];

  return (
    <header className="sticky top-0 z-40 w-full px-4 sm:px-8 py-3 bg-[#F8F6F0]/85 backdrop-blur-md border-b border-emerald-950/10">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <button
          onClick={() => {
            sound.playClick();
            setActiveView('hero');
          }}
          className="flex items-center gap-2.5 text-left group focus:outline-none"
        >
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-800 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
            <Globe className="w-5 h-5 text-emerald-200" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-serif text-xl font-bold tracking-tight text-emerald-950">
                EarthPulse
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                Living Biome
              </span>
            </div>
            <p className="text-[11px] text-stone-700 hidden sm:block">
              Habits Shape Your Planet
            </p>
          </div>
        </button>

        {/* Primary Navigation Tabs */}
        <nav className="hidden lg:flex items-center gap-1 bg-white/70 p-1.5 rounded-full border border-stone-200/80 shadow-sm">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  sound.playClick();
                  setActiveView(item.id);
                }}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-emerald-800 text-white shadow-sm'
                    : 'text-stone-700 hover:text-emerald-900 hover:bg-emerald-50/70'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-300' : 'text-stone-600'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Global Controls & Status */}
        <div className="flex items-center gap-2">
          {/* Live Footprint Pill */}
          <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-xs font-semibold text-emerald-900">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
            <span>{(totalAnnualKg / 1000).toFixed(2)} t CO₂e/yr</span>
          </div>

          {/* Official PDF Report Quick Button */}
          <button
            onClick={() => {
              sound.playHealingChime();
              onDownloadAuditPdf();
            }}
            title="Download Official Audit Report (PDF)"
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#123C28] hover:bg-emerald-900 text-white text-xs font-bold shadow-sm transition-colors"
          >
            <FileDown className="w-3.5 h-3.5 text-emerald-300" />
            <span>Audit PDF</span>
          </button>

          {/* Region Selector */}
          <div className="relative">
            <select
              value={region}
              onChange={(e) => {
                sound.playClick();
                setRegion(e.target.value as RegionCode);
              }}
              aria-label="Select Country / Grid Region"
              className="appearance-none text-xs font-semibold bg-white/90 border border-stone-200 text-stone-800 pl-2.5 pr-7 py-1.5 rounded-full cursor-pointer hover:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            >
              <option value="IN">🇮🇳 India (CEA)</option>
              <option value="GLOBAL">🌐 Global Avg</option>
              <option value="US">🇺🇸 USA (eGRID)</option>
              <option value="UK">🇬🇧 UK (DEFRA)</option>
              <option value="EU">🇪🇺 European Union</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-stone-600">
              <svg className="w-3 h-3 fill-current" viewBox="0 0 20 20">
                <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
              </svg>
            </div>
          </div>

          {/* Time of Day Cycle */}
          <button
            onClick={() => {
              sound.playClick();
              const next: TimeOfDay =
                timeOfDay === 'day' ? 'sunset' : timeOfDay === 'sunset' ? 'night' : 'day';
              setTimeOfDay(next);
            }}
            title={`Time of Day: ${timeOfDay.toUpperCase()} (Click to toggle)`}
            aria-label="Toggle Sky Lighting"
            className="p-1.5 rounded-full bg-white/90 border border-stone-200 text-stone-700 hover:text-emerald-800 hover:border-emerald-400 transition-colors"
          >
            {timeOfDay === 'day' && <Sun className="w-4 h-4 text-amber-500" />}
            {timeOfDay === 'sunset' && <Sunset className="w-4 h-4 text-orange-500" />}
            {timeOfDay === 'night' && <Moon className="w-4 h-4 text-sky-500" />}
          </button>

          {/* Audio Ambience Toggle */}
          <button
            onClick={toggleSound}
            title={soundMuted ? 'Turn on nature ambience & chimes' : 'Mute audio'}
            aria-label={soundMuted ? 'Unmute nature sounds' : 'Mute nature sounds'}
            className={`p-1.5 rounded-full border transition-all ${
              !soundMuted
                ? 'bg-emerald-100 border-emerald-400 text-emerald-800 shadow-sm'
                : 'bg-white/90 border-stone-200 text-stone-600 hover:text-emerald-800'
            }`}
          >
            {soundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {/* EcoBot AI Chat Toggle */}
          <button
            onClick={onToggleChat}
            title="Open EcoBot AI chat"
            aria-label="Toggle EcoBot AI chat"
            className={`relative p-1.5 rounded-full border transition-all ${
              chatOpen
                ? 'bg-emerald-700 border-emerald-600 text-white shadow-sm'
                : 'bg-white/90 border-stone-200 text-stone-600 hover:text-emerald-800 hover:border-emerald-400'
            }`}
          >
            <Bot className="w-4 h-4" />
            {!chatOpen && (
              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white animate-pulse" />
            )}
          </button>

          {/* 3D Graphics Quality / Lite Mode Selector */}
          <div className="relative hidden sm:block">
            <select
              value={qualityTier}
              onChange={(e) => {
                sound.playClick();
                setQualityTier(e.target.value as QualityTier);
              }}
              title="Graphic Performance Tier"
              aria-label="Graphic Performance Tier"
              className="appearance-none text-[11px] font-semibold bg-white/90 border border-stone-200 text-stone-700 pl-2 pr-6 py-1.5 rounded-full cursor-pointer hover:border-emerald-400"
            >
              <option value="high">3D High</option>
              <option value="medium">3D Med</option>
              <option value="low">3D Low</option>
              <option value="lite">2D Lite</option>
            </select>
            <Cpu className="w-2.5 h-2.5 absolute right-2 top-2 text-stone-600 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Mobile Navigation Row */}
      <div className="flex lg:hidden items-center justify-between gap-1 overflow-x-auto pt-2 pb-1 scrollbar-none border-t border-stone-200/50 mt-2">
        {navLinks.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                sound.playClick();
                setActiveView(item.id);
              }}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-emerald-800 text-white'
                  : 'text-stone-700 bg-white/60'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
};
