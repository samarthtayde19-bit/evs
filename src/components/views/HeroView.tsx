import React, { useState } from 'react';
import {
  Compass,
  Zap,
  ArrowRight,
  TreeDeciduous,
  Car,
  Utensils,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Globe,
  Layers,
  UploadCloud,
} from 'lucide-react';
import { BiomeCanvas } from '../canvas/BiomeCanvas';
import {
  FootprintResults,
  TimeOfDay,
  QualityTier,
  UserFootprintInputs,
} from '../../types';
import { sound } from '../../utils/sound';

interface HeroViewProps {
  results: FootprintResults;
  timeOfDay: TimeOfDay;
  qualityTier: QualityTier;
  onStartJourney: (mode: 'full' | 'quick') => void;
  onSelectPreset: (presetKey: 'ecoChampion' | 'averageUrban' | 'highCommuter') => void;
  onOpenWhatIf: () => void;
  onOpenBillUploader: () => void;
  userInputs: UserFootprintInputs;
}

export const HeroView: React.FC<HeroViewProps> = ({
  results,
  timeOfDay,
  qualityTier,
  onStartJourney,
  onSelectPreset,
  onOpenWhatIf,
  onOpenBillUploader,
}) => {
  const [hero3DMode, setHero3DMode] = useState<'globe' | 'island'>('globe');

  const isHealthy = results.ecoHealthFactor > 0.65;
  const isModerate = results.ecoHealthFactor >= 0.4 && results.ecoHealthFactor <= 0.65;

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 pt-6 pb-20 space-y-16">
      {/* Hero Header Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Column: Headline and Call to Actions */}
        <div className="lg:col-span-6 space-y-6">
          {/* Status Chip */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/80 border border-emerald-300 text-xs font-semibold text-emerald-900 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>Interactive 3D Climate Experience</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#0F291E] leading-[1.12] tracking-tight">
            Your daily habits <br />
            <span className="italic font-normal text-emerald-800 underline decoration-emerald-400 decoration-wavy decoration-2">
              shape your planet.
            </span>
          </h1>

          <p className="text-base sm:text-lg text-stone-700 leading-relaxed font-normal">
            Every commute, meal, kilowatt, and delivery leaves a tangible imprint on the living world. Move inputs or take our journey to watch your personal 3D biome transform in real time.
          </p>

          {/* Quick preset switchers to demo 3D transitions immediately */}
          <div className="space-y-2 pt-2">
            <span className="text-xs uppercase tracking-wider font-bold text-stone-600">
              Instant Simulation Presets:
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => {
                  sound.playHealingChime();
                  onSelectPreset('ecoChampion');
                }}
                className="text-xs font-semibold px-3 py-1.5 rounded-full bg-emerald-100/90 text-emerald-800 border border-emerald-300 hover:bg-emerald-200 transition-colors flex items-center gap-1.5"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-600" />
                <span>🌿 Eco Champion (~1.3 t)</span>
              </button>
              <button
                onClick={() => {
                  sound.playClick();
                  onSelectPreset('averageUrban');
                }}
                className="text-xs font-semibold px-3 py-1.5 rounded-full bg-amber-100/90 text-amber-900 border border-amber-300 hover:bg-amber-200 transition-colors flex items-center gap-1.5"
              >
                <span className="w-2 h-2 rounded-full bg-amber-600" />
                <span>🏙️ Average Urban (~3.4 t)</span>
              </button>
              <button
                onClick={() => {
                  sound.playClick();
                  onSelectPreset('highCommuter');
                }}
                className="text-xs font-semibold px-3 py-1.5 rounded-full bg-rose-100/90 text-rose-900 border border-rose-300 hover:bg-rose-200 transition-colors flex items-center gap-1.5"
              >
                <span className="w-2 h-2 rounded-full bg-rose-600" />
                <span>✈️ High Commuter (~12.4 t)</span>
              </button>
            </div>
          </div>

          {/* Primary Action Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-4">
            <button
              onClick={() => {
                sound.playClick();
                onStartJourney('full');
              }}
              className="px-6 py-3.5 rounded-2xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-sm sm:text-base shadow-lg shadow-emerald-900/20 hover:shadow-emerald-900/30 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 group"
            >
              <Compass className="w-5 h-5 text-emerald-300 group-hover:rotate-45 transition-transform" />
              <span>Start Guided Trail</span>
              <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={() => {
                sound.playClick();
                onStartJourney('quick');
              }}
              className="px-5 py-3.5 rounded-2xl bg-white hover:bg-emerald-50 text-emerald-950 font-bold text-sm sm:text-base border border-emerald-900/20 shadow-sm hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
            >
              <Zap className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span>Quick 60-Sec Estimate</span>
            </button>

            <button
              onClick={() => {
                sound.playClick();
                onOpenBillUploader();
              }}
              className="px-5 py-3.5 rounded-2xl bg-[#E8EFE6] hover:bg-emerald-200/80 text-[#123C28] font-bold text-sm sm:text-base border border-emerald-900/20 shadow-sm hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
            >
              <UploadCloud className="w-4 h-4 text-emerald-700" />
              <span>Upload Bill / Report</span>
            </button>
          </div>

          {/* Trust badges */}
          <div className="flex items-center gap-4 pt-2 text-xs text-stone-600">
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              CEA & IPCC Verified
            </span>
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              100% Private (No Logins)
            </span>
          </div>
        </div>

        {/* Right Column: Interactive 3D Hero Canvas */}
        <div className="lg:col-span-6 relative">
          <div className="relative aspect-[4/3] sm:aspect-square w-full">
            <BiomeCanvas
              healthFactor={results.ecoHealthFactor}
              timeOfDay={timeOfDay}
              qualityTier={qualityTier}
              mode={hero3DMode}
              selectedCategory={null}
              totalAnnualKg={results.totalAnnualKg}
            />

            {/* Toggle 3D Globe vs 3D Biome Island */}
            <div className="absolute top-4 left-4 z-10 glass-panel p-1 rounded-2xl flex items-center gap-1">
              <button
                onClick={() => {
                  sound.playClick();
                  setHero3DMode('globe');
                }}
                className={`px-3 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                  hero3DMode === 'globe'
                    ? 'bg-emerald-800 text-white shadow-sm'
                    : 'text-stone-700 hover:text-emerald-900'
                }`}
              >
                <Globe className="w-3.5 h-3.5" />
                <span>3D Earth</span>
              </button>
              <button
                onClick={() => {
                  sound.playClick();
                  setHero3DMode('island');
                }}
                className={`px-3 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                  hero3DMode === 'island'
                    ? 'bg-emerald-800 text-white shadow-sm'
                    : 'text-stone-700 hover:text-emerald-900'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Living Island</span>
              </button>
            </div>

            {/* Floating Live Footprint HUD Card */}
            <div className="absolute top-4 right-4 glass-panel p-4 rounded-2xl shadow-xl max-w-[210px] space-y-1.5 animate-float-gentle pointer-events-auto">
              <div className="flex items-center justify-between text-[11px] font-bold text-stone-600">
                <span>ESTIMATED FOOTPRINT</span>
                <span
                  className={`w-2 h-2 rounded-full ${
                    isHealthy ? 'bg-emerald-500' : isModerate ? 'bg-amber-500' : 'bg-red-500'
                  }`}
                />
              </div>
              <div className="flex items-baseline gap-1">
                <span className="font-serif text-3xl font-extrabold text-emerald-950">
                  {(results.totalAnnualKg / 1000).toFixed(2)}
                </span>
                <span className="text-xs font-semibold text-stone-600">t CO₂e/yr</span>
              </div>
              <p className="text-[11px] text-stone-700 leading-tight">
                {isHealthy
                  ? '🌟 Paris-aligned: Planet is pristine and blooming!'
                  : isModerate
                  ? '⚖️ Near average: Moderate stress on natural water and trees.'
                  : '⚠️ High emissions: Smog present. Small shifts will heal it!'}
              </p>
              <button
                onClick={onOpenWhatIf}
                className="w-full mt-2 pt-1.5 border-t border-stone-200 text-left text-[11px] font-bold text-emerald-800 hover:text-emerald-950 flex items-center justify-between"
              >
                <span>Test Healing in Lab</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            {/* Tree Equivalent Floating Pill */}
            <div className="absolute bottom-4 right-4 glass-panel px-3.5 py-2 rounded-2xl shadow-lg flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700">
                <TreeDeciduous className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-emerald-950">
                  {Math.round(results.equivalents.treesNeededToOffset)} Trees
                </div>
                <div className="text-[10px] text-stone-600">Needed to sequester</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Key Feature Pillars Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
        <div className="glass-panel p-6 rounded-3xl space-y-3 organic-card">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center shadow-inner">
            <TreeDeciduous className="w-6 h-6" />
          </div>
          <h3 className="font-serif text-xl font-bold text-emerald-950">
            Dedicated 3D Objects per Section
          </h3>
          <p className="text-sm text-stone-700 leading-relaxed">
            Forget sterile forms. Transport features animated EVs and magnetic rail; Home shows solar rooftops; Food features organic crop orchards; and Digital displays green data centers.
          </p>
        </div>

        <div className="glass-panel p-6 rounded-3xl space-y-3 organic-card">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center shadow-inner">
            <Car className="w-6 h-6" />
          </div>
          <h3 className="font-serif text-xl font-bold text-emerald-950">
            India & Global Science
          </h3>
          <p className="text-sm text-stone-700 leading-relaxed">
            Grounded in the latest India CEA v19 grid baseline (0.716 kg CO₂e/kWh), IPCC AR6 dietary factors, and UK DEFRA transport data.
          </p>
        </div>

        <div className="glass-panel p-6 rounded-3xl space-y-3 organic-card">
          <div className="w-12 h-12 rounded-2xl bg-teal-100 text-teal-800 flex items-center justify-center shadow-inner">
            <Utensils className="w-6 h-6" />
          </div>
          <h3 className="font-serif text-xl font-bold text-emerald-950">
            Hope-Driven Healing
          </h3>
          <p className="text-sm text-stone-700 leading-relaxed">
            No guilt, no eco-anxiety. Explore what-if scenarios, 7-day micro-challenges, and practical ranked steps that breathe life back into our planet.
          </p>
        </div>
      </div>
    </div>
  );
};
