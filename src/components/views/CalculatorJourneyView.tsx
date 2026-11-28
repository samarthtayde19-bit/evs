import React, { useState } from 'react';
import {
  Car,
  Home,
  Utensils,
  ShoppingBag,
  Recycle,
  Wifi,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  Sparkles,
  Info,
  Zap,
  UploadCloud,
} from 'lucide-react';
import {
  UserFootprintInputs,
  FootprintResults,
  TimeOfDay,
  QualityTier,
  Timeframe,
  DietType,
  FoodWasteLevel,
  RecyclingLevel,
} from '../../types';
import { BiomeCanvas } from '../canvas/BiomeCanvas';
import { sound } from '../../utils/sound';

interface CalculatorJourneyViewProps {
  inputs: UserFootprintInputs;
  setInputs: React.Dispatch<React.SetStateAction<UserFootprintInputs>>;
  results: FootprintResults;
  timeOfDay: TimeOfDay;
  qualityTier: QualityTier;
  initialMode?: 'full' | 'quick';
  onCompleteJourney: () => void;
  onOpenBillUploader?: () => void;
}

export const CalculatorJourneyView: React.FC<CalculatorJourneyViewProps> = ({
  inputs,
  setInputs,
  results,
  timeOfDay,
  qualityTier,
  initialMode = 'full',
  onCompleteJourney,
  onOpenBillUploader,
}) => {
  const [journeyMode, setJourneyMode] = useState<'full' | 'quick'>(initialMode);
  const [activeStep, setActiveStep] = useState<number>(0);
  const [journey3DView, setJourney3DView] = useState<'category' | 'island'>('category');

  // Category steps along the trail
  const steps = [
    { id: 'transport', label: 'Transport', icon: Car, color: 'text-blue-600', bg: 'bg-blue-50' },
    { id: 'home', label: 'Home Energy', icon: Home, color: 'text-amber-600', bg: 'bg-amber-50' },
    { id: 'food', label: 'Food & Diet', icon: Utensils, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { id: 'shopping', label: 'Shopping', icon: ShoppingBag, color: 'text-purple-600', bg: 'bg-purple-50' },
    { id: 'waste', label: 'Waste', icon: Recycle, color: 'text-teal-600', bg: 'bg-teal-50' },
    { id: 'digital', label: 'Digital Life', icon: Wifi, color: 'text-indigo-600', bg: 'bg-indigo-50' },
  ];

  const handleTimeframeChange = (tf: Timeframe) => {
    sound.playClick();
    setInputs((prev) => ({ ...prev, timeframe: tf }));
  };

  const currentCategory = steps[activeStep].id;

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-8">
      {/* Top Bar: Mode Switcher & Timeframe Toggle */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 glass-panel p-4 rounded-3xl">
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              sound.playClick();
              setJourneyMode('full');
            }}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all ${
              journeyMode === 'full'
                ? 'bg-emerald-800 text-white shadow-sm'
                : 'text-stone-700 hover:bg-stone-100'
            }`}
          >
            Guided Trail (6 Biomes)
          </button>
          <button
            onClick={() => {
              sound.playClick();
              setJourneyMode('quick');
            }}
            className={`px-4 py-2 rounded-2xl text-xs font-bold flex items-center gap-1.5 transition-all ${
              journeyMode === 'quick'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-stone-700 hover:bg-stone-100'
            }`}
          >
            <Zap className="w-3.5 h-3.5 fill-current" />
            <span>Quick 5-Question Mode</span>
          </button>
        </div>

        {/* Timeframe Toggle: Daily / Weekly / Monthly */}
        <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-2xl border border-stone-200">
          <span className="text-xs font-semibold text-stone-600 px-2">Frequency:</span>
          {(['daily', 'weekly', 'monthly'] as Timeframe[]).map((tf) => (
            <button
              key={tf}
              onClick={() => handleTimeframeChange(tf)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all ${
                inputs.timeframe === tf
                  ? 'bg-white text-emerald-900 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {journeyMode === 'full' ? (
        /* ================= FULL GUIDED TRAIL ================= */
        <div className="space-y-8">
          {/* Visual Forest Trail Checkpoints */}
          <div className="relative">
            <div className="hidden md:block absolute top-1/2 left-0 right-0 h-1 bg-stone-200 -translate-y-1/2 z-0" />
            <div className="grid grid-cols-6 gap-2 relative z-10">
              {steps.map((st, idx) => {
                const Icon = st.icon;
                const isCurrent = activeStep === idx;
                const isPassed = activeStep > idx;
                return (
                  <button
                    key={st.id}
                    onClick={() => {
                      sound.playClick();
                      setActiveStep(idx);
                    }}
                    className={`flex flex-col items-center gap-1.5 p-2 rounded-2xl transition-all ${
                      isCurrent
                        ? 'bg-emerald-800 text-white shadow-md -translate-y-1'
                        : isPassed
                        ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                        : 'bg-white/80 text-stone-600 hover:bg-stone-50'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                        isCurrent
                          ? 'bg-emerald-700 text-white'
                          : isPassed
                          ? 'bg-emerald-200 text-emerald-800'
                          : 'bg-stone-100 text-stone-500'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-[11px] font-bold hidden sm:block truncate max-w-full">
                      {st.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main Stage: Left Input Panel + Right Live 3D Biome */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Input Panel Column */}
            <div className="lg:col-span-7 glass-panel p-6 sm:p-8 rounded-3xl space-y-6 shadow-xl border border-emerald-950/10">
              {/* Category Header */}
              <div className="flex items-center justify-between border-b border-stone-200 pb-4">
                <div>
                  <span className="text-xs uppercase font-bold tracking-wider text-emerald-700">
                    Step {activeStep + 1} of 6
                  </span>
                  <h2 className="font-serif text-2xl sm:text-3xl font-extrabold text-[#0F291E]">
                    {steps[activeStep].label}
                  </h2>
                </div>
                <div className="text-right">
                  <span className="text-xs text-stone-600 block">Category Footprint</span>
                  <span className="font-serif text-xl font-bold text-emerald-800">
                    {results.categories[currentCategory as keyof typeof results.categories]?.annualKg.toLocaleString()} kg/yr
                  </span>
                </div>
              </div>

              {/* Step 1: Transport Inputs */}
              {activeStep === 0 && (
                <div className="space-y-6">
                  <p className="text-xs text-stone-600">
                    Enter your typical distance traveled per <strong>{inputs.timeframe}</strong> in km. Tailpipe emissions and lifecycle factors are computed per mode.
                  </p>

                  <div className="space-y-4">
                    {/* Commute Sliders */}
                    <div>
                      <div className="flex justify-between text-xs font-bold text-stone-700 mb-1">
                        <span>Motorbike / Scooter (Petrol)</span>
                        <span className="text-emerald-800">{inputs.transport.twoWheelerKm} km / {inputs.timeframe}</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max={inputs.timeframe === 'daily' ? 80 : inputs.timeframe === 'weekly' ? 400 : 1500}
                        value={inputs.transport.twoWheelerKm}
                        onChange={(e) => {
                          setInputs((prev) => ({
                            ...prev,
                            transport: { ...prev.transport, twoWheelerKm: Number(e.target.value) },
                          }));
                        }}
                        className="w-full"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-xs font-bold text-stone-700 mb-1">
                        <span>Petrol / Diesel Car</span>
                        <span className="text-emerald-800">{inputs.transport.carPetrolKm} km / {inputs.timeframe}</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max={inputs.timeframe === 'daily' ? 120 : inputs.timeframe === 'weekly' ? 600 : 2500}
                        value={inputs.transport.carPetrolKm}
                        onChange={(e) => {
                          setInputs((prev) => ({
                            ...prev,
                            transport: { ...prev.transport, carPetrolKm: Number(e.target.value) },
                          }));
                        }}
                        className="w-full"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-xs font-bold text-stone-700 mb-1">
                        <span>Auto-Rickshaw (CNG / Petrol)</span>
                        <span className="text-emerald-800">{inputs.transport.autoRickshawKm} km / {inputs.timeframe}</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max={inputs.timeframe === 'daily' ? 40 : inputs.timeframe === 'weekly' ? 200 : 800}
                        value={inputs.transport.autoRickshawKm}
                        onChange={(e) => {
                          setInputs((prev) => ({
                            ...prev,
                            transport: { ...prev.transport, autoRickshawKm: Number(e.target.value) },
                          }));
                        }}
                        className="w-full"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-2">
                      <div>
                        <div className="flex justify-between text-xs font-bold text-stone-700 mb-1">
                          <span>Public Bus</span>
                          <span className="text-emerald-800">{inputs.transport.busKm} km</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max={inputs.timeframe === 'daily' ? 60 : inputs.timeframe === 'weekly' ? 300 : 1200}
                          value={inputs.transport.busKm}
                          onChange={(e) => {
                            setInputs((prev) => ({
                              ...prev,
                              transport: { ...prev.transport, busKm: Number(e.target.value) },
                            }));
                          }}
                          className="w-full"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-xs font-bold text-stone-700 mb-1">
                          <span>Metro / Train</span>
                          <span className="text-emerald-800">{inputs.transport.metroTrainKm} km</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max={inputs.timeframe === 'daily' ? 80 : inputs.timeframe === 'weekly' ? 400 : 1600}
                          value={inputs.transport.metroTrainKm}
                          onChange={(e) => {
                            setInputs((prev) => ({
                              ...prev,
                              transport: { ...prev.transport, metroTrainKm: Number(e.target.value) },
                            }));
                          }}
                          className="w-full"
                        />
                      </div>
                    </div>

                    {/* Flights (Annual) */}
                    <div className="pt-2 border-t border-stone-200">
                      <div className="flex justify-between text-xs font-bold text-stone-700 mb-1">
                        <span>Domestic Flights (Annual total)</span>
                        <span className="text-emerald-800">{inputs.transport.flightDomesticKm} km/yr</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="12000"
                        step="500"
                        value={inputs.transport.flightDomesticKm}
                        onChange={(e) => {
                          setInputs((prev) => ({
                            ...prev,
                            transport: { ...prev.transport, flightDomesticKm: Number(e.target.value) },
                          }));
                        }}
                        className="w-full"
                      />
                      <span className="text-[11px] text-stone-500">
                        (~1,000 km is a round-trip Mumbai - Delhi or London - Edinburgh)
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Home Energy Inputs */}
              {activeStep === 1 && (
                <div className="space-y-6">
                  {onOpenBillUploader && (
                    <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#E8EFE6] border border-emerald-900/15">
                      <div className="text-xs text-[#123C28]">
                        <strong className="font-bold">Have an electricity or LPG bill?</strong>{' '}
                        <span className="text-stone-600">Auto-extract kWh &amp; units privately in-browser.</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          onOpenBillUploader();
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-[#123C28] hover:bg-emerald-900 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
                      >
                        <UploadCloud className="w-3.5 h-3.5 text-emerald-300" />
                        <span>Upload Bill / Report</span>
                      </button>
                    </div>
                  )}

                  {/* Mode Toggle: kWh vs Bill */}
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-stone-700">Enter Electricity by:</span>
                    <div className="flex rounded-xl bg-stone-100 p-1 border border-stone-200">
                      <button
                        onClick={() => {
                          sound.playClick();
                          setInputs((prev) => ({
                            ...prev,
                            home: { ...prev.home, electricityMode: 'kwh' },
                          }));
                        }}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                          inputs.home.electricityMode === 'kwh'
                            ? 'bg-white text-emerald-900 shadow-sm'
                            : 'text-stone-600'
                        }`}
                      >
                        kWh Units
                      </button>
                      <button
                        onClick={() => {
                          sound.playClick();
                          setInputs((prev) => ({
                            ...prev,
                            home: { ...prev.home, electricityMode: 'bill' },
                          }));
                        }}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                          inputs.home.electricityMode === 'bill'
                            ? 'bg-white text-emerald-900 shadow-sm'
                            : 'text-stone-600'
                        }`}
                      >
                        Monthly Bill (₹ / $)
                      </button>
                    </div>
                  </div>

                  {inputs.home.electricityMode === 'kwh' ? (
                    <div>
                      <div className="flex justify-between text-xs font-bold text-stone-700 mb-1">
                        <span>Household Monthly Electricity (kWh)</span>
                        <span className="text-emerald-800">{inputs.home.electricityKwh} kWh / month</span>
                      </div>
                      <input
                        type="range"
                        min="20"
                        max="800"
                        step="10"
                        value={inputs.home.electricityKwh}
                        onChange={(e) => {
                          setInputs((prev) => ({
                            ...prev,
                            home: { ...prev.home, electricityKwh: Number(e.target.value) },
                          }));
                        }}
                        className="w-full"
                      />
                    </div>
                  ) : (
                    <div>
                      <div className="flex justify-between text-xs font-bold text-stone-700 mb-1">
                        <span>Household Monthly Electricity Bill</span>
                        <span className="text-emerald-800">₹ {inputs.home.electricityBill}</span>
                      </div>
                      <input
                        type="range"
                        min="200"
                        max="8000"
                        step="100"
                        value={inputs.home.electricityBill}
                        onChange={(e) => {
                          setInputs((prev) => ({
                            ...prev,
                            home: { ...prev.home, electricityBill: Number(e.target.value) },
                          }));
                        }}
                        className="w-full"
                      />
                    </div>
                  )}

                  {/* Household Size */}
                  <div>
                    <div className="flex justify-between text-xs font-bold text-stone-700 mb-1">
                      <span>Number of People in Household</span>
                      <span className="text-emerald-800">{inputs.home.householdSize} persons</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="8"
                      value={inputs.home.householdSize}
                      onChange={(e) => {
                        setInputs((prev) => ({
                          ...prev,
                          home: { ...prev.home, householdSize: Number(e.target.value) },
                        }));
                      }}
                      className="w-full"
                    />
                    <span className="text-[11px] text-stone-500">
                      Total home emissions are divided equally per person.
                    </span>
                  </div>

                  {/* LPG Cylinders */}
                  <div>
                    <div className="flex justify-between text-xs font-bold text-stone-700 mb-1">
                      <span>LPG Cylinders used per month (Household)</span>
                      <span className="text-emerald-800">{inputs.home.lpgCylindersPerMonth} cylinders</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="3"
                      step="0.1"
                      value={inputs.home.lpgCylindersPerMonth}
                      onChange={(e) => {
                        setInputs((prev) => ({
                          ...prev,
                          home: { ...prev.home, lpgCylindersPerMonth: Number(e.target.value) },
                        }));
                      }}
                      className="w-full"
                    />
                  </div>

                  {/* Rooftop Solar Toggle */}
                  <div className="flex items-center justify-between p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
                    <div>
                      <h4 className="text-xs font-bold text-emerald-950">Rooftop Solar or Green Power</h4>
                      <p className="text-[11px] text-emerald-800">Cuts residential grid emissions by ~65%</p>
                    </div>
                    <button
                      onClick={() => {
                        sound.playHealingChime();
                        setInputs((prev) => ({
                          ...prev,
                          home: { ...prev.home, hasRenewableEnergy: !prev.home.hasRenewableEnergy },
                        }));
                      }}
                      className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
                        inputs.home.hasRenewableEnergy
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : 'bg-white text-stone-600 border border-stone-200'
                      }`}
                    >
                      {inputs.home.hasRenewableEnergy ? 'Active ✓' : 'Inactive'}
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3: Food & Diet Inputs */}
              {activeStep === 2 && (
                <div className="space-y-6">
                  <span className="text-xs font-bold text-stone-700 block">Select Primary Diet Pattern:</span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {[
                      { key: 'vegan', label: 'Vegan (Plant)', icon: '🌱', desc: 'Lowest footprint' },
                      { key: 'vegetarian', label: 'Vegetarian', icon: '🥗', desc: 'Plant + dairy' },
                      { key: 'pescatarian', label: 'Pescatarian', icon: '🐟', desc: 'Fish + plant' },
                      { key: 'lowMeat', label: 'Low Meat', icon: '🍗', desc: '<50g meat/day' },
                      { key: 'mediumMeat', label: 'Medium Meat', icon: '🥩', desc: 'Regular poultry' },
                      { key: 'highRedMeat', label: 'High Red Meat', icon: '🍖', desc: 'Daily beef/lamb' },
                    ].map((d) => (
                      <button
                        key={d.key}
                        onClick={() => {
                          sound.playClick();
                          setInputs((prev) => ({
                            ...prev,
                            food: { ...prev.food, dietType: d.key as DietType },
                          }));
                        }}
                        className={`p-3 rounded-2xl text-left border transition-all ${
                          inputs.food.dietType === d.key
                            ? 'bg-emerald-800 text-white border-emerald-900 shadow-md'
                            : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-emerald-50'
                        }`}
                      >
                        <div className="text-lg">{d.icon}</div>
                        <div className="text-xs font-bold">{d.label}</div>
                        <div className={`text-[10px] ${inputs.food.dietType === d.key ? 'text-emerald-200' : 'text-stone-500'}`}>
                          {d.desc}
                        </div>
                      </button>
                    ))}
                  </div>

                  {/* Dairy */}
                  <div>
                    <div className="flex justify-between text-xs font-bold text-stone-700 mb-1">
                      <span>Dairy & Milk (Liters per week)</span>
                      <span className="text-emerald-800">{inputs.food.dairyLitersPerWeek} L / week</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="14"
                      step="0.5"
                      value={inputs.food.dairyLitersPerWeek}
                      onChange={(e) => {
                        setInputs((prev) => ({
                          ...prev,
                          food: { ...prev.food, dairyLitersPerWeek: Number(e.target.value) },
                        }));
                      }}
                      className="w-full"
                    />
                  </div>

                  {/* Food Waste */}
                  <div>
                    <span className="text-xs font-bold text-stone-700 block mb-2">Household Food Waste:</span>
                    <div className="grid grid-cols-4 gap-2">
                      {(['none', 'low', 'moderate', 'high'] as FoodWasteLevel[]).map((fw) => (
                        <button
                          key={fw}
                          onClick={() => {
                            sound.playClick();
                            setInputs((prev) => ({
                              ...prev,
                              food: { ...prev.food, foodWasteLevel: fw },
                            }));
                          }}
                          className={`py-2 px-1 rounded-xl text-xs font-bold capitalize transition-all ${
                            inputs.food.foodWasteLevel === fw
                              ? 'bg-emerald-700 text-white'
                              : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                          }`}
                        >
                          {fw}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 4: Shopping Inputs */}
              {activeStep === 3 && (
                <div className="space-y-6">
                  <div>
                    <div className="flex justify-between text-xs font-bold text-stone-700 mb-1">
                      <span>New Clothing Items (per month)</span>
                      <span className="text-emerald-800">{inputs.shopping.clothingItemsPerMonth} items / mo</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="12"
                      value={inputs.shopping.clothingItemsPerMonth}
                      onChange={(e) => {
                        setInputs((prev) => ({
                          ...prev,
                          shopping: { ...prev.shopping, clothingItemsPerMonth: Number(e.target.value) },
                        }));
                      }}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold text-stone-700 mb-1">
                      <span>Online Parcel Deliveries (per month)</span>
                      <span className="text-emerald-800">{inputs.shopping.eCommerceDeliveriesPerMonth} deliveries</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="25"
                      value={inputs.shopping.eCommerceDeliveriesPerMonth}
                      onChange={(e) => {
                        setInputs((prev) => ({
                          ...prev,
                          shopping: { ...prev.shopping, eCommerceDeliveriesPerMonth: Number(e.target.value) },
                        }));
                      }}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold text-stone-700 mb-1">
                      <span>Second-Hand / Thrifted Ratio</span>
                      <span className="text-emerald-800">{Math.round(inputs.shopping.secondHandRatio * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={inputs.shopping.secondHandRatio}
                      onChange={(e) => {
                        setInputs((prev) => ({
                          ...prev,
                          shopping: { ...prev.shopping, secondHandRatio: Number(e.target.value) },
                        }));
                      }}
                      className="w-full"
                    />
                  </div>
                </div>
              )}

              {/* Step 5: Waste Inputs */}
              {activeStep === 4 && (
                <div className="space-y-6">
                  <div>
                    <span className="text-xs font-bold text-stone-700 block mb-2">Recycling Habit:</span>
                    <div className="grid grid-cols-4 gap-2">
                      {(['none', 'some', 'most', 'all'] as RecyclingLevel[]).map((rc) => (
                        <button
                          key={rc}
                          onClick={() => {
                            sound.playClick();
                            setInputs((prev) => ({
                              ...prev,
                              waste: { ...prev.waste, recyclingLevel: rc },
                            }));
                          }}
                          className={`py-2 px-1 rounded-xl text-xs font-bold capitalize transition-all ${
                            inputs.waste.recyclingLevel === rc
                              ? 'bg-teal-700 text-white'
                              : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                          }`}
                        >
                          {rc}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Composting */}
                  <div className="flex items-center justify-between p-4 rounded-2xl bg-teal-50 border border-teal-200">
                    <div>
                      <h4 className="text-xs font-bold text-teal-950">Compost Wet Kitchen Organics</h4>
                      <p className="text-[11px] text-teal-800">Prevents methane release from sealed municipal landfills</p>
                    </div>
                    <button
                      onClick={() => {
                        sound.playHealingChime();
                        setInputs((prev) => ({
                          ...prev,
                          waste: { ...prev.waste, compostsOrganics: !prev.waste.compostsOrganics },
                        }));
                      }}
                      className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
                        inputs.waste.compostsOrganics
                          ? 'bg-teal-600 text-white shadow-sm'
                          : 'bg-white text-stone-600 border border-stone-200'
                      }`}
                    >
                      {inputs.waste.compostsOrganics ? 'Composting ✓' : 'No'}
                    </button>
                  </div>
                </div>
              )}

              {/* Step 6: Digital & Cloud Inputs */}
              {activeStep === 5 && (
                <div className="space-y-6">
                  <div>
                    <div className="flex justify-between text-xs font-bold text-stone-700 mb-1">
                      <span>Video Streaming (HD / 4K, hours per day)</span>
                      <span className="text-emerald-800">{inputs.digital.videoStreamingHoursPerDay} hrs / day</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="10"
                      step="0.5"
                      value={inputs.digital.videoStreamingHoursPerDay}
                      onChange={(e) => {
                        setInputs((prev) => ({
                          ...prev,
                          digital: { ...prev.digital, videoStreamingHoursPerDay: Number(e.target.value) },
                        }));
                      }}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold text-stone-700 mb-1">
                      <span>Video Conferencing / Work Calls (hours per day)</span>
                      <span className="text-emerald-800">{inputs.digital.videoCallHoursPerDay} hrs / day</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="8"
                      step="0.5"
                      value={inputs.digital.videoCallHoursPerDay}
                      onChange={(e) => {
                        setInputs((prev) => ({
                          ...prev,
                          digital: { ...prev.digital, videoCallHoursPerDay: Number(e.target.value) },
                        }));
                      }}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold text-stone-700 mb-1">
                      <span>Generative AI Queries (per day)</span>
                      <span className="text-emerald-800">{inputs.digital.aiQueriesPerDay} queries</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="150"
                      step="5"
                      value={inputs.digital.aiQueriesPerDay}
                      onChange={(e) => {
                        setInputs((prev) => ({
                          ...prev,
                          digital: { ...prev.digital, aiQueriesPerDay: Number(e.target.value) },
                        }));
                      }}
                      className="w-full"
                    />
                    <span className="text-[11px] text-stone-500">
                      GPU data centers consume electricity for matrix calculations and server cooling.
                    </span>
                  </div>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex items-center justify-between pt-6 border-t border-stone-200">
                <button
                  disabled={activeStep === 0}
                  onClick={() => {
                    sound.playClick();
                    setActiveStep((p) => Math.max(0, p - 1));
                  }}
                  className="px-4 py-2.5 rounded-xl border border-stone-200 text-stone-700 text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-stone-50 flex items-center gap-1.5"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                {activeStep < 5 ? (
                  <button
                    onClick={() => {
                      sound.playClick();
                      setActiveStep((p) => Math.min(5, p + 1));
                    }}
                    className="px-6 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
                  >
                    <span>Next: {steps[activeStep + 1].label}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      sound.playHealingChime();
                      onCompleteJourney();
                    }}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white text-xs font-bold flex items-center gap-2 shadow-md hover:scale-105 transition-all"
                  >
                    <Sparkles className="w-4 h-4 text-emerald-200" />
                    <span>View Nature Report Card</span>
                  </button>
                )}
              </div>
            </div>

            {/* Right Mini-Preview 3D Biome */}
            <div className="lg:col-span-5 space-y-4">
              <div className="glass-panel p-3 rounded-2xl flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                  <span>{journey3DView === 'category' ? `${steps[activeStep].label} 3D Diorama` : 'Living Biome Island'}</span>
                </span>
                <div className="flex rounded-xl bg-stone-100 p-0.5 border border-stone-200 text-[11px]">
                  <button
                    onClick={() => {
                      sound.playClick();
                      setJourney3DView('category');
                    }}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                      journey3DView === 'category' ? 'bg-emerald-800 text-white shadow-sm' : 'text-stone-600'
                    }`}
                  >
                    3D Object
                  </button>
                  <button
                    onClick={() => {
                      sound.playClick();
                      setJourney3DView('island');
                    }}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                      journey3DView === 'island' ? 'bg-emerald-800 text-white shadow-sm' : 'text-stone-600'
                    }`}
                  >
                    Island
                  </button>
                </div>
              </div>

              <div className="aspect-square w-full">
                <BiomeCanvas
                  healthFactor={results.ecoHealthFactor}
                  timeOfDay={timeOfDay}
                  qualityTier={qualityTier}
                  mode={journey3DView === 'category' ? (currentCategory as any) : 'island'}
                  selectedCategory={currentCategory}
                  totalAnnualKg={results.totalAnnualKg}
                />
              </div>

              {/* Dynamic Health Feedback */}
              <div className="glass-panel p-4 rounded-2xl space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-stone-700">
                  <span>LIVE ECOSYSTEM HEALTH</span>
                  <span className="text-emerald-800">{Math.round(results.ecoHealthFactor * 100)}%</span>
                </div>
                <div className="w-full h-2.5 bg-stone-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 ${
                      results.ecoHealthFactor > 0.65
                        ? 'bg-emerald-500'
                        : results.ecoHealthFactor > 0.4
                        ? 'bg-amber-500'
                        : 'bg-rose-500'
                    }`}
                    style={{ width: `${Math.round(results.ecoHealthFactor * 100)}%` }}
                  />
                </div>
                <p className="text-[11px] text-stone-600 leading-normal">
                  {journey3DView === 'category'
                    ? `Viewing custom animated 3D model for ${steps[activeStep].label}. Sliders update objects in real time.`
                    : `Island highlights the ${steps[activeStep].label} landmark. Sliders update foliage, wildlife, and air quality.`}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ================= QUICK 5-QUESTION ESTIMATE ================= */
        <div className="max-w-2xl mx-auto glass-panel p-8 rounded-3xl space-y-8 shadow-xl">
          <div className="text-center space-y-2 border-b border-stone-200 pb-4">
            <h2 className="font-serif text-3xl font-extrabold text-[#0F291E]">
              60-Second Quick Estimate
            </h2>
            <p className="text-xs text-stone-600">
              5 core questions that account for over 85% of personal carbon emissions.
            </p>
          </div>

          <div className="space-y-6">
            {/* Q1: Commute */}
            <div>
              <label className="text-xs font-bold text-stone-800 block mb-2">
                1. How do you mostly commute to work or study?
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { label: 'Walk / Bicycle', km: 0, carKm: 0 },
                  { label: 'Public Metro / Bus', km: 25, carKm: 0 },
                  { label: 'Motorbike', km: 0, twoWhKm: 25, carKm: 0 },
                  { label: 'Car (Petrol/Diesel)', km: 0, carKm: 30 },
                ].map((opt, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      sound.playClick();
                      setInputs((prev) => ({
                        ...prev,
                        transport: {
                          ...prev.transport,
                          metroTrainKm: opt.km || 0,
                          twoWheelerKm: opt.twoWhKm || 0,
                          carPetrolKm: opt.carKm || 0,
                        },
                      }));
                    }}
                    className="p-3 rounded-xl border border-stone-200 text-xs font-semibold text-stone-700 hover:border-emerald-500 hover:bg-emerald-50 transition-colors"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Q2: Diet */}
            <div>
              <label className="text-xs font-bold text-stone-800 block mb-2">
                2. What best describes your primary diet?
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { key: 'vegetarian', label: 'Vegetarian' },
                  { key: 'vegan', label: 'Vegan' },
                  { key: 'mediumMeat', label: 'Meat Eater' },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    onClick={() => {
                      sound.playClick();
                      setInputs((prev) => ({
                        ...prev,
                        food: { ...prev.food, dietType: opt.key as DietType },
                      }));
                    }}
                    className={`p-3 rounded-xl text-xs font-bold transition-all ${
                      inputs.food.dietType === opt.key
                        ? 'bg-emerald-800 text-white'
                        : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Q3: Monthly Electricity Bill */}
            <div>
              <div className="flex justify-between text-xs font-bold text-stone-800 mb-1">
                <span>3. Monthly home electricity bill</span>
                <span className="text-emerald-800">₹ {inputs.home.electricityBill}</span>
              </div>
              <input
                type="range"
                min="300"
                max="6000"
                step="100"
                value={inputs.home.electricityBill}
                onChange={(e) => {
                  setInputs((prev) => ({
                    ...prev,
                    home: { ...prev.home, electricityBill: Number(e.target.value), electricityMode: 'bill' },
                  }));
                }}
                className="w-full"
              />
            </div>

            {/* Q4: Flights */}
            <div>
              <div className="flex justify-between text-xs font-bold text-stone-800 mb-1">
                <span>4. Domestic flights taken per year</span>
                <span className="text-emerald-800">{Math.round(inputs.transport.flightDomesticKm / 1000)} flights (~{inputs.transport.flightDomesticKm} km)</span>
              </div>
              <input
                type="range"
                min="0"
                max="8000"
                step="1000"
                value={inputs.transport.flightDomesticKm}
                onChange={(e) => {
                  setInputs((prev) => ({
                    ...prev,
                    transport: { ...prev.transport, flightDomesticKm: Number(e.target.value) },
                  }));
                }}
                className="w-full"
              />
            </div>

            {/* Q5: Recycling */}
            <div>
              <label className="text-xs font-bold text-stone-800 block mb-2">
                5. Do you actively recycle and compost?
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => {
                    sound.playHealingChime();
                    setInputs((prev) => ({
                      ...prev,
                      waste: { ...prev.waste, recyclingLevel: 'all', compostsOrganics: true },
                    }));
                  }}
                  className={`p-3 rounded-xl text-xs font-bold transition-all ${
                    inputs.waste.compostsOrganics
                      ? 'bg-teal-700 text-white'
                      : 'bg-stone-100 text-stone-700'
                  }`}
                >
                  Yes, Active Recycler & Composter
                </button>
                <button
                  onClick={() => {
                    sound.playClick();
                    setInputs((prev) => ({
                      ...prev,
                      waste: { ...prev.waste, recyclingLevel: 'some', compostsOrganics: false },
                    }));
                  }}
                  className={`p-3 rounded-xl text-xs font-bold transition-all ${
                    !inputs.waste.compostsOrganics
                      ? 'bg-teal-700 text-white'
                      : 'bg-stone-100 text-stone-700'
                  }`}
                >
                  Occasional / Municipal only
                </button>
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              sound.playHealingChime();
              onCompleteJourney();
            }}
            className="w-full py-4 rounded-2xl bg-emerald-800 hover:bg-emerald-900 text-white font-serif text-lg font-bold shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
          >
            <Sparkles className="w-5 h-5 text-emerald-300" />
            <span>Generate Nature Report Card</span>
          </button>
        </div>
      )}
    </div>
  );
};
