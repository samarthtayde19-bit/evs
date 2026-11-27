import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  RefreshCw,
  TrendingDown,
  TreeDeciduous,
  Car,
  Sun,
  Utensils,
  ShoppingBag,
  RotateCcw,
  Layers,
  CircleDot,
} from 'lucide-react';
import {
  UserFootprintInputs,
  FootprintResults,
  TimeOfDay,
  QualityTier,
} from '../../types';
import { calculateCarbonFootprint } from '../../utils/calculator';
import { BiomeCanvas } from '../canvas/BiomeCanvas';
import { sound } from '../../utils/sound';

interface WhatIfLabViewProps {
  baseInputs: UserFootprintInputs;
  baseResults: FootprintResults;
  timeOfDay: TimeOfDay;
  qualityTier: QualityTier;
}

export const WhatIfLabView: React.FC<WhatIfLabViewProps> = ({
  baseInputs,
  baseResults,
  timeOfDay,
  qualityTier,
}) => {
  // Local simulated copy of user inputs
  const [simulatedInputs, setSimulatedInputs] = useState<UserFootprintInputs>(baseInputs);
  const [viewMode, setViewMode] = useState<'island' | 'orb'>('island');

  // Compute live simulated results
  const simulatedResults = useMemo(() => {
    return calculateCarbonFootprint(simulatedInputs);
  }, [simulatedInputs]);

  // Delta savings
  const annualSavedKg = Math.max(0, baseResults.totalAnnualKg - simulatedResults.totalAnnualKg);
  const percentageReduced = Math.round((annualSavedKg / Math.max(1, baseResults.totalAnnualKg)) * 100);
  const treesSpared = Math.round(annualSavedKg / 21.77);

  // Preset habit interventions
  const applyIntervention = (type: string) => {
    sound.playHealingChime();
    setSimulatedInputs((prev) => {
      const next = JSON.parse(JSON.stringify(prev)) as UserFootprintInputs;
      if (type === 'solar') {
        next.home.hasRenewableEnergy = true;
      } else if (type === 'metro') {
        // Shift 50% car petrol km into metro and cycling
        const halfCar = next.transport.carPetrolKm * 0.5;
        next.transport.carPetrolKm = Math.round(next.transport.carPetrolKm * 0.5);
        next.transport.metroTrainKm += Math.round(halfCar * 0.7);
        next.transport.cycleKm += Math.round(halfCar * 0.3);
      } else if (type === 'diet') {
        next.food.dietType = 'vegetarian';
        next.food.foodWasteLevel = 'none';
      } else if (type === 'zeroWaste') {
        next.waste.recyclingLevel = 'all';
        next.waste.compostsOrganics = true;
      } else if (type === 'allGreen') {
        next.home.hasRenewableEnergy = true;
        next.transport.carPetrolKm = 0;
        next.transport.metroTrainKm += 25;
        next.transport.cycleKm += 10;
        next.food.dietType = 'vegan';
        next.food.foodWasteLevel = 'none';
        next.waste.recyclingLevel = 'all';
        next.waste.compostsOrganics = true;
        next.shopping.secondHandRatio = 0.8;
      }
      return next;
    });
  };

  const handleReset = () => {
    sound.playClick();
    setSimulatedInputs(baseInputs);
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="glass-panel p-8 rounded-3xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 border border-emerald-950/10">
        <div className="space-y-2 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-xs font-bold text-emerald-900">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>Interactive Biome Healing Sandbox</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-extrabold text-[#0F291E]">
            The "What-If" Healing Lab
          </h1>
          <p className="text-sm text-stone-600 max-w-lg">
            Slide lifestyle levers below to witness how small, achievable habit changes shrink your carbon cloud and restore blooming health to your 3D planet.
          </p>
        </div>

        {/* View Switcher: 3D Living Island vs 3D Carbon Cloud Orb */}
        <div className="flex items-center gap-2 bg-stone-100 p-1.5 rounded-2xl border border-stone-200">
          <button
            onClick={() => {
              sound.playClick();
              setViewMode('island');
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
              viewMode === 'island'
                ? 'bg-emerald-800 text-white shadow-sm'
                : 'text-stone-700 hover:text-emerald-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>3D Living Island</span>
          </button>
          <button
            onClick={() => {
              sound.playClick();
              setViewMode('orb');
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
              viewMode === 'orb'
                ? 'bg-emerald-800 text-white shadow-sm'
                : 'text-stone-700 hover:text-emerald-900'
            }`}
          >
            <CircleDot className="w-3.5 h-3.5" />
            <span>3D Carbon Cloud Orb</span>
          </button>
        </div>
      </div>

      {/* Main Simulation Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Interactive Levers */}
        <div className="lg:col-span-6 space-y-6">
          {/* Quick One-Click Intervention Badges */}
          <div className="glass-panel p-6 rounded-3xl space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-bold tracking-wider text-stone-500">
                1-Click Intervention Presets
              </span>
              <button
                onClick={handleReset}
                className="text-xs font-bold text-stone-500 hover:text-emerald-800 flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset to Baseline</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => applyIntervention('solar')}
                className="p-3 rounded-2xl text-left bg-amber-50 hover:bg-amber-100 border border-amber-200 transition-colors"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                  <Sun className="w-4 h-4 text-amber-600" />
                  <span>Rooftop Solar</span>
                </div>
                <div className="text-[11px] text-amber-700 pt-0.5">
                  Cuts home power by 65%
                </div>
              </button>

              <button
                onClick={() => applyIntervention('metro')}
                className="p-3 rounded-2xl text-left bg-blue-50 hover:bg-blue-100 border border-blue-200 transition-colors"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-blue-900">
                  <Car className="w-4 h-4 text-blue-600" />
                  <span>Metro + Bicycle</span>
                </div>
                <div className="text-[11px] text-blue-700 pt-0.5">
                  Swap 50% driving for rail
                </div>
              </button>

              <button
                onClick={() => applyIntervention('diet')}
                className="p-3 rounded-2xl text-left bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                  <Utensils className="w-4 h-4 text-emerald-600" />
                  <span>Zero Food Waste</span>
                </div>
                <div className="text-[11px] text-emerald-700 pt-0.5">
                  Plant meal + 0 scrap
                </div>
              </button>

              <button
                onClick={() => applyIntervention('allGreen')}
                className="p-3 rounded-2xl text-left bg-gradient-to-r from-emerald-600 to-teal-700 text-white shadow-md hover:scale-[1.02] transition-transform"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  <Sparkles className="w-4 h-4 text-emerald-200" />
                  <span>Full Earth Guardian</span>
                </div>
                <div className="text-[11px] text-emerald-100 pt-0.5">
                  Paris-aligned lifestyle
                </div>
              </button>
            </div>
          </div>

          {/* Granular Habit Sliders */}
          <div className="glass-panel p-6 rounded-3xl space-y-6 shadow-xl">
            <h3 className="font-serif text-lg font-bold text-[#0F291E]">
              Fine-Tune Habit Sliders
            </h3>

            {/* Slider 1: Petrol Car Distance */}
            <div>
              <div className="flex justify-between text-xs font-bold text-stone-700 mb-1">
                <span>Petrol Car Distance ({simulatedInputs.timeframe})</span>
                <span className="text-emerald-800">{simulatedInputs.transport.carPetrolKm} km</span>
              </div>
              <input
                type="range"
                min="0"
                max="400"
                value={simulatedInputs.transport.carPetrolKm}
                onChange={(e) => {
                  setSimulatedInputs((prev) => ({
                    ...prev,
                    transport: { ...prev.transport, carPetrolKm: Number(e.target.value) },
                  }));
                }}
                className="w-full"
              />
            </div>

            {/* Slider 2: Domestic Flights */}
            <div>
              <div className="flex justify-between text-xs font-bold text-stone-700 mb-1">
                <span>Domestic Flights (km/year)</span>
                <span className="text-emerald-800">{simulatedInputs.transport.flightDomesticKm} km/yr</span>
              </div>
              <input
                type="range"
                min="0"
                max="8000"
                step="500"
                value={simulatedInputs.transport.flightDomesticKm}
                onChange={(e) => {
                  setSimulatedInputs((prev) => ({
                    ...prev,
                    transport: { ...prev.transport, flightDomesticKm: Number(e.target.value) },
                  }));
                }}
                className="w-full"
              />
            </div>

            {/* Slider 3: Electricity kWh */}
            <div>
              <div className="flex justify-between text-xs font-bold text-stone-700 mb-1">
                <span>Household Monthly Electricity</span>
                <span className="text-emerald-800">{simulatedInputs.home.electricityKwh} kWh</span>
              </div>
              <input
                type="range"
                min="20"
                max="600"
                step="10"
                value={simulatedInputs.home.electricityKwh}
                onChange={(e) => {
                  setSimulatedInputs((prev) => ({
                    ...prev,
                    home: { ...prev.home, electricityKwh: Number(e.target.value), electricityMode: 'kwh' },
                  }));
                }}
                className="w-full"
              />
            </div>

            {/* Slider 4: Fast Fashion items */}
            <div>
              <div className="flex justify-between text-xs font-bold text-stone-700 mb-1">
                <span>New Clothes Purchased (per month)</span>
                <span className="text-emerald-800">{simulatedInputs.shopping.clothingItemsPerMonth} items</span>
              </div>
              <input
                type="range"
                min="0"
                max="10"
                value={simulatedInputs.shopping.clothingItemsPerMonth}
                onChange={(e) => {
                  setSimulatedInputs((prev) => ({
                    ...prev,
                    shopping: { ...prev.shopping, clothingItemsPerMonth: Number(e.target.value) },
                  }));
                }}
                className="w-full"
              />
            </div>
          </div>
        </div>

        {/* Right Column: Live 3D Healing Biome / Orb + Delta Metrics */}
        <div className="lg:col-span-6 space-y-6">
          {/* 3D Scene Preview */}
          <div className="aspect-[4/3] w-full">
            <BiomeCanvas
              healthFactor={simulatedResults.ecoHealthFactor}
              timeOfDay={timeOfDay}
              qualityTier={qualityTier}
              selectedCategory={null}
              showOrbMode={viewMode === 'orb'}
              totalAnnualKg={simulatedResults.totalAnnualKg}
            />
          </div>

          {/* Live Healing Delta HUD */}
          <div className="glass-panel p-6 rounded-3xl space-y-4 shadow-xl border border-emerald-500/20 bg-emerald-50/40">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-extrabold tracking-wider text-emerald-900">
                Live Simulation Impact
              </span>
              {percentageReduced > 0 && (
                <span className="px-3 py-1 rounded-full bg-emerald-600 text-white font-extrabold text-xs shadow-sm">
                  -{percentageReduced}% Cut
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4 pt-1">
              <div>
                <span className="text-xs text-stone-500 block">Baseline Footprint</span>
                <span className="font-serif text-2xl font-bold text-stone-700 line-through">
                  {(baseResults.totalAnnualKg / 1000).toFixed(2)} t
                </span>
              </div>

              <div>
                <span className="text-xs text-emerald-800 font-bold block">Simulated Footprint</span>
                <span className="font-serif text-3xl font-extrabold text-emerald-950">
                  {(simulatedResults.totalAnnualKg / 1000).toFixed(2)} t CO₂e
                </span>
              </div>
            </div>

            {/* Trees Spared & Hope Message */}
            <div className="pt-3 border-t border-emerald-200/60 flex items-center justify-between text-xs text-emerald-900">
              <div className="flex items-center gap-2">
                <TreeDeciduous className="w-5 h-5 text-emerald-600" />
                <span>
                  <strong>{treesSpared} Trees</strong> spared from offsetting this year!
                </span>
              </div>
              <span className="font-bold text-emerald-700">
                {simulatedResults.rating} Status
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
