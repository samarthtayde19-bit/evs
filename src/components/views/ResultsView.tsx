import React, { useState, useEffect } from 'react';
import {
  TreeDeciduous,
  Car,
  Smartphone,
  Lightbulb,
  ArrowRight,
  Bookmark,
  Share2,
  CheckCircle2,
  Sparkles,
  TrendingDown,
  Info,
  Calendar,
  ExternalLink,
  FileDown,
  ShieldCheck,
  Globe,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  AuditMetadata,
  FootprintResults,
  TimeOfDay,
  QualityTier,
  StoredFootprintRecord,
  UserFootprintInputs,
} from '../../types';
import { BiomeCanvas } from '../canvas/BiomeCanvas';
import { computeOvershootMetrics, generatePersonalizedTips } from '../../utils/calculator';
import { generateOfficialAuditPdf } from '../../utils/reportGenerator';
import { sound } from '../../utils/sound';

interface ResultsViewProps {
  results: FootprintResults;
  userInputs: UserFootprintInputs;
  timeOfDay: TimeOfDay;
  qualityTier: QualityTier;
  auditMeta: AuditMetadata;
  setAuditMeta: React.Dispatch<React.SetStateAction<AuditMetadata>>;
  onOpenWhatIf: () => void;
  onExploreChallenges: () => void;
}

export const ResultsView: React.FC<ResultsViewProps> = ({
  results,
  userInputs,
  timeOfDay,
  qualityTier,
  auditMeta,
  setAuditMeta,
  onOpenWhatIf,
  onExploreChallenges,
}) => {
  const [history, setHistory] = useState<StoredFootprintRecord[]>([]);
  const [hasSaved, setHasSaved] = useState<boolean>(false);
  const [copiedShare, setCopiedShare] = useState<boolean>(false);
  const [results3DMode, setResults3DMode] = useState<'trophy' | 'island'>('trophy');

  const tips = generatePersonalizedTips(userInputs, results);
  const { overshootDate, earthsRequired } = computeOvershootMetrics(results.totalAnnualKg);

  // Trigger celebration confetti on mount if healthy/guardian
  useEffect(() => {
    if (results.rating === 'Guardian') {
      try {
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#10B981', '#34D399', '#FBBF24'],
        });
      } catch {
        // safe fallback
      }
    }
  }, [results.rating]);

  // Load history from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('earthpulse_footprint_history');
      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch {
      // safe fallback
    }
  }, []);

  const handleSaveToHistory = () => {
    sound.playHealingChime();
    const newRecord: StoredFootprintRecord = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      totalAnnualKg: results.totalAnnualKg,
      rating: results.rating,
      region: userInputs.region,
    };
    const updated = [newRecord, ...history.slice(0, 9)];
    setHistory(updated);
    setHasSaved(true);
    try {
      localStorage.setItem('earthpulse_footprint_history', JSON.stringify(updated));
    } catch {
      // safe fallback
    }
  };

  const handleShare = () => {
    sound.playClick();
    const text = `🌍 My personal carbon footprint is ${(results.totalAnnualKg / 1000).toFixed(2)} t CO2e/year on EarthPulse! See how your daily habits shape a living 3D planet:`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`${text} ${window.location.href}`);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 3000);
    }
  };

  const plantDescriptions: Record<string, { label: string; icon: string; desc: string }> = {
    forest: {
      label: 'Majestic Forest Ecosystem',
      icon: '🌲',
      desc: 'Your emissions are within the Paris 1.5°C threshold! The biome has flourishing old-growth trees and vibrant fauna.',
    },
    tree: {
      label: 'Thriving Mature Tree',
      icon: '🌳',
      desc: 'Close to balanced planetary limits. Strong roots, active birdlife, and clear streams.',
    },
    sapling: {
      label: 'Growing Young Sapling',
      icon: '🌿',
      desc: 'Near global average footprint. With modest shifts in commute and home energy, your sapling will expand into a forest.',
    },
    sprout: {
      label: 'Vulnerable Green Sprout',
      icon: '🌱',
      desc: 'Heavier consumption than planetary equilibrium. Needs regenerative care to heal from atmospheric smog.',
    },
    seedling: {
      label: 'Dormant Seed in Soil',
      icon: '🌰',
      desc: 'Elevated lifestyle emissions. Explore our What-If simulator to see how quick habit swaps awaken your seed!',
    },
  };

  const currentPlant = plantDescriptions[results.plantStage] || plantDescriptions.sapling;

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-12">
      {/* Top Banner / Nature Report Card Header */}
      <div className="glass-panel p-8 rounded-3xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 border border-emerald-950/10">
        <div className="space-y-2 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-xs font-bold text-emerald-900">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>Official Nature Report Card</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-extrabold text-[#0F291E]">
            Your Ecological Status
          </h1>
          <p className="text-sm text-stone-600 max-w-md">
            Based on your transport, utilities, dietary inputs, and digital footprint for {userInputs.region === 'IN' ? 'India' : userInputs.region}.
          </p>
        </div>

        {/* Action Buttons: Download Official PDF, Save & Share */}
        <div className="flex flex-wrap items-center justify-center md:justify-end gap-3">
          <button
            onClick={() => {
              sound.playHealingChime();
              generateOfficialAuditPdf(userInputs, results, auditMeta);
            }}
            className="px-4 py-2.5 rounded-2xl text-xs font-bold bg-[#123C28] hover:bg-emerald-900 text-white shadow-md flex items-center gap-2 transition-all"
          >
            <FileDown className="w-4 h-4 text-emerald-300" />
            <span>Download Official Audit Report (PDF)</span>
          </button>

          <button
            onClick={handleSaveToHistory}
            disabled={hasSaved}
            className={`px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 transition-all ${
              hasSaved
                ? 'bg-emerald-100 text-emerald-800 cursor-default'
                : 'bg-white hover:bg-stone-50 text-stone-800 border border-stone-200 shadow-sm'
            }`}
          >
            <Bookmark className="w-4 h-4 text-emerald-600" />
            <span>{hasSaved ? 'Saved to History ✓' : 'Save to History'}</span>
          </button>

          <button
            onClick={handleShare}
            className="px-4 py-2.5 rounded-2xl text-xs font-bold bg-emerald-800 hover:bg-emerald-900 text-white shadow-sm flex items-center gap-2 transition-all"
          >
            <Share2 className="w-4 h-4 text-emerald-300" />
            <span>{copiedShare ? 'Link Copied! ✓' : 'Share Results'}</span>
          </button>
        </div>
      </div>

      {/* Audit Metadata, Overshoot Date & Earths Required Bar */}
      <div className="glass-panel p-5 rounded-3xl grid grid-cols-1 md:grid-cols-12 gap-4 items-center border border-emerald-950/10">
        <div className="md:col-span-5 flex flex-col sm:flex-row sm:items-center gap-2.5">
          <label className="text-xs font-bold text-[#123C28] whitespace-nowrap">
            Report Name:
          </label>
          <input
            type="text"
            value={auditMeta.entityName}
            onChange={(e) =>
              setAuditMeta((prev) => ({ ...prev, entityName: e.target.value }))
            }
            placeholder="Optional User / Household Name"
            className="flex-1 px-3 py-1.5 rounded-xl bg-white border border-stone-200 text-xs font-semibold text-stone-800 focus:outline-none focus:border-[#123C28]"
          />
        </div>

        <div className="md:col-span-3 flex items-center gap-2 text-xs">
          <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
          <span className="font-semibold text-stone-700">
            {auditMeta.dataSourceMode === 'bill'
              ? 'Verified Utility Bills'
              : auditMeta.dataSourceMode === 'hybrid'
              ? 'Hybrid (Bills + Estimates)'
              : 'Self-Reported Estimates'}
          </span>
        </div>

        <div className="md:col-span-2 text-xs">
          <span className="text-stone-500 block text-[10px] font-bold uppercase">Overshoot Date</span>
          <span className="font-bold text-amber-800">{overshootDate}</span>
        </div>

        <div className="md:col-span-2 text-xs flex items-center gap-1.5">
          <Globe className="w-4 h-4 text-emerald-700" />
          <div>
            <span className="text-stone-500 block text-[10px] font-bold uppercase">Earths Required</span>
            <span className="font-bold text-[#123C28]">{earthsRequired.toFixed(2)} Earths</span>
          </div>
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Big Numbers & Visual Plant Growth Stage */}
        <div className="lg:col-span-5 space-y-6">
          {/* Big Score Card */}
          <div className="glass-panel p-8 rounded-3xl space-y-6 shadow-xl relative overflow-hidden">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs uppercase font-bold tracking-wider text-stone-500">
                  Total Annual Emissions
                </span>
                <div className="flex items-baseline gap-2 pt-1">
                  <span className="font-serif text-5xl font-extrabold text-[#0F291E]">
                    {(results.totalAnnualKg / 1000).toFixed(2)}
                  </span>
                  <span className="text-base font-bold text-stone-600">tonnes CO₂e / yr</span>
                </div>
                <div className="text-xs text-stone-500 pt-0.5">
                  ({results.totalAnnualKg.toLocaleString()} kg/yr · {results.totalDailyKg.toFixed(1)} kg/day)
                </div>
              </div>

              {/* Rating Badge */}
              <div
                className={`px-3 py-1.5 rounded-2xl text-xs font-extrabold uppercase tracking-wider ${
                  results.rating === 'Guardian'
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : results.rating === 'Balanced'
                    ? 'bg-amber-100 text-amber-900 border border-amber-300'
                    : 'bg-rose-100 text-rose-900 border border-rose-300'
                }`}
              >
                {results.rating}
              </div>
            </div>

            {/* Benchmark Comparison Bars */}
            <div className="space-y-3 pt-2 border-t border-stone-200">
              <span className="text-xs font-bold text-stone-700 block">Global & National Benchmarks:</span>

              {/* Target 1: Paris Agreement Target (~2,100 kg) */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] font-semibold text-stone-600">
                  <span>Paris 1.5°C Global Target</span>
                  <span className="font-bold text-emerald-700">2,100 kg/yr</span>
                </div>
                <div className="w-full h-2 bg-stone-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full"
                    style={{ width: `${Math.min(100, (results.totalAnnualKg / 2100) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Target 2: India National Average (~1,950 kg) */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] font-semibold text-stone-600">
                  <span>India Per Capita Average</span>
                  <span className="font-bold text-blue-700">1,950 kg/yr</span>
                </div>
                <div className="w-full h-2 bg-stone-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500 rounded-full"
                    style={{ width: `${Math.min(100, (results.totalAnnualKg / 1950) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Target 3: World Average (~4,700 kg) */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] font-semibold text-stone-600">
                  <span>World Per Capita Average</span>
                  <span className="font-bold text-amber-700">4,700 kg/yr</span>
                </div>
                <div className="w-full h-2 bg-stone-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-500 rounded-full"
                    style={{ width: `${Math.min(100, (results.totalAnnualKg / 4700) * 100)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Plant Stage Badge */}
            <div className="p-4 rounded-2xl bg-emerald-50/90 border border-emerald-200 space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{currentPlant.icon}</span>
                <span className="font-serif text-base font-bold text-emerald-950">
                  {currentPlant.label}
                </span>
              </div>
              <p className="text-xs text-emerald-900 leading-relaxed">
                {currentPlant.desc}
              </p>
            </div>
          </div>

          {/* Real-World Equivalents Card */}
          <div className="glass-panel p-6 rounded-3xl space-y-4 shadow-xl">
            <h3 className="font-serif text-lg font-bold text-[#0F291E]">
              Real-World Equivalents
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3.5 rounded-2xl bg-white/80 border border-stone-200/80 space-y-1">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                  <TreeDeciduous className="w-4 h-4" />
                </div>
                <div className="font-serif text-2xl font-bold text-emerald-950">
                  {Math.round(results.equivalents.treesNeededToOffset)}
                </div>
                <div className="text-[11px] text-stone-600 font-medium leading-tight">
                  Mature trees required for 1 year to absorb this
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-white/80 border border-stone-200/80 space-y-1">
                <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center">
                  <Car className="w-4 h-4" />
                </div>
                <div className="font-serif text-2xl font-bold text-emerald-950">
                  {results.equivalents.iceCarKmEquivalent.toLocaleString()}
                </div>
                <div className="text-[11px] text-stone-600 font-medium leading-tight">
                  km driven in a standard petrol car
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-white/80 border border-stone-200/80 space-y-1">
                <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
                  <Smartphone className="w-4 h-4" />
                </div>
                <div className="font-serif text-2xl font-bold text-emerald-950">
                  {(results.equivalents.smartphoneCharges / 1000).toFixed(0)}k
                </div>
                <div className="text-[11px] text-stone-600 font-medium leading-tight">
                  Smartphone battery charges
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-white/80 border border-stone-200/80 space-y-1">
                <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-800 flex items-center justify-center">
                  <Lightbulb className="w-4 h-4" />
                </div>
                <div className="font-serif text-2xl font-bold text-emerald-950">
                  {(results.equivalents.ledBulbHours / 1000).toFixed(0)}k
                </div>
                <div className="text-[11px] text-stone-600 font-medium leading-tight">
                  Hours of bright LED bulb illumination
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: 3D Living Biome + Category Breakdown */}
        <div className="lg:col-span-7 space-y-6">
          {/* 3D Scene Controls */}
          <div className="glass-panel p-3 rounded-2xl flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              <span>{results3DMode === 'trophy' ? `Ecosystem Plant Trophy: ${currentPlant.label}` : 'Full Living Biome Island'}</span>
            </span>
            <div className="flex rounded-xl bg-stone-100 p-0.5 border border-stone-200 text-[11px]">
              <button
                onClick={() => {
                  sound.playClick();
                  setResults3DMode('trophy');
                }}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                  results3DMode === 'trophy' ? 'bg-emerald-800 text-white shadow-sm' : 'text-stone-600'
                }`}
              >
                3D Trophy
              </button>
              <button
                onClick={() => {
                  sound.playClick();
                  setResults3DMode('island');
                }}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                  results3DMode === 'island' ? 'bg-emerald-800 text-white shadow-sm' : 'text-stone-600'
                }`}
              >
                Full Island
              </button>
            </div>
          </div>

          {/* 3D Scene */}
          <div className="aspect-[16/10] w-full">
            <BiomeCanvas
              healthFactor={results.ecoHealthFactor}
              timeOfDay={timeOfDay}
              qualityTier={qualityTier}
              mode={results3DMode}
              plantStage={results.plantStage}
              selectedCategory={null}
              totalAnnualKg={results.totalAnnualKg}
            />
          </div>

          {/* Category Breakdown Progress Bars */}
          <div className="glass-panel p-6 rounded-3xl space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-bold text-[#0F291E]">
                Category Breakdown
              </h3>
              <button
                onClick={onOpenWhatIf}
                className="text-xs font-bold text-emerald-800 hover:text-emerald-950 flex items-center gap-1"
              >
                <span>Simulate Habit Reductions</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {Object.values(results.categories).map((cat) => (
                <div key={cat.category} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold text-stone-700">
                    <span className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: cat.color }}
                      />
                      {cat.label}
                    </span>
                    <span>
                      {cat.annualKg.toLocaleString()} kg ({cat.percentage}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${Math.max(3, cat.percentage)}%`,
                        backgroundColor: cat.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Personalized Actionable Tips Section */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-extrabold text-[#0F291E]">
              Highest-Impact Reduction Pathways
            </h2>
            <p className="text-xs text-stone-600">
              Ranked by total kg CO₂e saved per year for your specific lifestyle profile.
            </p>
          </div>
          <button
            onClick={onExploreChallenges}
            className="px-4 py-2 rounded-2xl bg-emerald-100 text-emerald-900 font-bold text-xs hover:bg-emerald-200 transition-colors flex items-center gap-1.5"
          >
            <span>Take a 7-Day Challenge</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {tips.slice(0, 3).map((tip) => (
            <div
              key={tip.id}
              className="glass-panel p-6 rounded-3xl space-y-4 organic-card flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    {tip.category}
                  </span>
                  <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                    <TrendingDown className="w-3.5 h-3.5" />
                    Save ~{tip.potentialAnnualSavingKg} kg/yr
                  </span>
                </div>
                <h3 className="font-serif text-lg font-bold text-emerald-950">
                  {tip.title}
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {tip.description}
                </p>
              </div>

              <div className="pt-3 border-t border-stone-200 flex items-center justify-between text-xs">
                <span className="text-stone-500 font-medium">Difficulty: <strong>{tip.difficulty}</strong></span>
                <button
                  onClick={onOpenWhatIf}
                  className="font-bold text-emerald-800 hover:text-emerald-950 underline"
                >
                  Test in Lab →
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Saved History Trendline */}
      {history.length > 0 && (
        <div className="glass-panel p-6 rounded-3xl space-y-4 shadow-xl">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-emerald-700" />
            <h3 className="font-serif text-lg font-bold text-[#0F291E]">
              Your Footprint History & Progress
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-stone-200 text-stone-500">
                  <th className="py-2">Date</th>
                  <th className="py-2">Annual Emissions</th>
                  <th className="py-2">Status</th>
                  <th className="py-2">Region</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {history.map((rec) => (
                  <tr key={rec.id} className="hover:bg-emerald-50/50">
                    <td className="py-2.5 font-medium text-stone-700">{rec.date}</td>
                    <td className="py-2.5 font-bold text-emerald-950">
                      {(rec.totalAnnualKg / 1000).toFixed(2)} tonnes CO₂e
                    </td>
                    <td className="py-2.5">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-stone-100 text-stone-700">
                        {rec.rating}
                      </span>
                    </td>
                    <td className="py-2.5 text-stone-500">{rec.region}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
