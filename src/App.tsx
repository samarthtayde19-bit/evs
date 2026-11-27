import React, { useState, useMemo, useEffect } from 'react';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { HeroView } from './components/views/HeroView';
import { CalculatorJourneyView } from './components/views/CalculatorJourneyView';
import { ResultsView } from './components/views/ResultsView';
import { WhatIfLabView } from './components/views/WhatIfLabView';
import { ChallengesView } from './components/views/ChallengesView';
import { MethodologyView } from './components/views/MethodologyView';
import { EcoBot } from './components/chat/EcoBot';
import {
  UserFootprintInputs,
  RegionCode,
  TimeOfDay,
  QualityTier,
} from './types';
import {
  defaultUserInputs,
  calculateCarbonFootprint,
  quickEstimateProfiles,
} from './utils/calculator';
import { sound } from './utils/sound';

export function App() {
  const [activeView, setActiveView] = useState<string>('hero');
  const [inputs, setInputs] = useState<UserFootprintInputs>(() => {
    // Attempt to restore saved inputs from localStorage
    try {
      const saved = localStorage.getItem('earthpulse_user_inputs');
      if (saved) return JSON.parse(saved);
    } catch {
      // safe fallback
    }
    return defaultUserInputs;
  });

  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('day');
  const [qualityTier, setQualityTier] = useState<QualityTier>('high');
  const [soundMuted, setSoundMuted] = useState<boolean>(true);
  const [journeyInitialMode, setJourneyInitialMode] = useState<'full' | 'quick'>('full');
  const [chatOpen, setChatOpen] = useState<boolean>(false);

  // Compute live carbon footprint results
  const results = useMemo(() => {
    return calculateCarbonFootprint(inputs);
  }, [inputs]);

  // Sync inputs to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('earthpulse_user_inputs', JSON.stringify(inputs));
    } catch {
      // safe fallback
    }
  }, [inputs]);

  // Detect low power or prefers-reduced-motion
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setQualityTier('lite');
    }
  }, []);

  const handleStartJourney = (mode: 'full' | 'quick') => {
    setJourneyInitialMode(mode);
    setActiveView('calculator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectPreset = (presetKey: 'ecoChampion' | 'averageUrban' | 'highCommuter') => {
    const preset = quickEstimateProfiles[presetKey];
    if (preset) {
      setInputs((prev) => ({
        ...prev,
        ...preset,
        region: prev.region, // retain chosen country
      }));
    }
  };

  const handleRegionChange = (newRegion: RegionCode) => {
    setInputs((prev) => ({ ...prev, region: newRegion }));
  };

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-1000 ${
        timeOfDay === 'night'
          ? 'bg-[#0B1512] text-emerald-100'
          : timeOfDay === 'sunset'
          ? 'bg-[#FDF6E2] text-[#1E2922]'
          : 'bg-[#F8F6F0] text-[#1E2922]'
      }`}
    >
      {/* Universal Top Navigation */}
      <Navbar
        activeView={activeView}
        setActiveView={(v) => {
          setActiveView(v);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        region={inputs.region}
        setRegion={handleRegionChange}
        timeOfDay={timeOfDay}
        setTimeOfDay={setTimeOfDay}
        soundMuted={soundMuted}
        setSoundMuted={setSoundMuted}
        qualityTier={qualityTier}
        setQualityTier={setQualityTier}
        totalAnnualKg={results.totalAnnualKg}
        chatOpen={chatOpen}
        onToggleChat={() => setChatOpen((v) => !v)}
      />

      {/* Main Dynamic View Stage */}
      <main className="flex-1">
        {activeView === 'hero' && (
          <HeroView
            results={results}
            timeOfDay={timeOfDay}
            qualityTier={qualityTier}
            onStartJourney={handleStartJourney}
            onSelectPreset={handleSelectPreset}
            onOpenWhatIf={() => {
              sound.playClick();
              setActiveView('whatif');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            userInputs={inputs}
          />
        )}

        {activeView === 'calculator' && (
          <CalculatorJourneyView
            inputs={inputs}
            setInputs={setInputs}
            results={results}
            timeOfDay={timeOfDay}
            qualityTier={qualityTier}
            initialMode={journeyInitialMode}
            onCompleteJourney={() => {
              setActiveView('results');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeView === 'results' && (
          <ResultsView
            results={results}
            userInputs={inputs}
            timeOfDay={timeOfDay}
            qualityTier={qualityTier}
            onOpenWhatIf={() => {
              sound.playClick();
              setActiveView('whatif');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onExploreChallenges={() => {
              sound.playClick();
              setActiveView('challenges');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeView === 'whatif' && (
          <WhatIfLabView
            baseInputs={inputs}
            baseResults={results}
            timeOfDay={timeOfDay}
            qualityTier={qualityTier}
          />
        )}

        {activeView === 'challenges' && (
          <ChallengesView />
        )}

        {activeView === 'methodology' && (
          <MethodologyView />
        )}
      </main>

      {/* Persistent Footer */}
      <Footer
        onOpenMethodology={() => {
          sound.playClick();
          setActiveView('methodology');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Global AI EcoBot Chatbot */}
      <EcoBot
        results={results}
        inputs={inputs}
        isOpen={chatOpen}
        onToggle={() => setChatOpen((v) => !v)}
      />
    </div>
  );
}

export default App;

