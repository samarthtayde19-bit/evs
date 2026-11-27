import React, { useState, useEffect } from 'react';
import {
  Award,
  CheckCircle,
  Circle,
  Flame,
  Sparkles,
  Trophy,
  Leaf,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { EcoChallenge, UserChallengeProgress } from '../../types';
import { sound } from '../../utils/sound';

export const challengesList: EcoChallenge[] = [
  {
    id: 'transit-hero',
    title: '7-Day Transit Hero',
    days: 7,
    category: 'transport',
    description: 'Walk, cycle, or take electric metro/bus for your daily commute instead of solo driving.',
    impactText: 'Saves ~18 kg CO₂e and eases city traffic congestion.',
    badgeName: 'Transit Guardian',
    badgeIcon: '🚲',
  },
  {
    id: 'plant-pioneer',
    title: '7-Day Plant Pioneer',
    days: 7,
    category: 'food',
    description: 'Enjoy delicious plant-based or vegetarian dinners for an entire week.',
    impactText: 'Saves ~24 kg CO₂e and over 5,000 liters of freshwater.',
    badgeName: 'Plant Pioneer',
    badgeIcon: '🥗',
  },
  {
    id: 'zero-waste',
    title: '7-Day Zero Food Waste',
    days: 7,
    category: 'waste',
    description: 'Finish all leftovers, batch plan meals, and compost all wet kitchen scraps.',
    impactText: 'Prevents potent methane release from municipal landfill dumps.',
    badgeName: 'Circular Champion',
    badgeIcon: '♻️',
  },
  {
    id: 'kilowatt-keeper',
    title: '7-Day Kilowatt Keeper',
    days: 7,
    category: 'home',
    description: 'Keep AC at 24°C or above, turn off vampire standby plugs, and air dry clothes in sunshine.',
    impactText: 'Cuts household power load and reduces coal grid emissions.',
    badgeName: 'Kilowatt Keeper',
    badgeIcon: '⚡',
  },
  {
    id: 'digital-declutter',
    title: '7-Day Digital Declutter',
    days: 7,
    category: 'digital',
    description: 'Delete redundant cloud photos, stream in 1080p rather than 4K, and spend 1 screen-free evening.',
    impactText: 'Reduces data transmission demand in massive cloud server centers.',
    badgeName: 'Digital Zen',
    badgeIcon: '📶',
  },
  {
    id: 'tree-guardian-30',
    title: '30-Day Tree Guardian',
    days: 30,
    category: 'nature',
    description: 'Maintain at least 3 eco-habits continuously for a full month and plant a native sapling.',
    impactText: 'Creates durable, lifelong neural habits that preserve Earth.',
    badgeName: 'Master Tree Guardian',
    badgeIcon: '🌲',
  },
];

export const ChallengesView: React.FC = () => {
  const [progressMap, setProgressMap] = useState<Record<string, UserChallengeProgress>>({});
  const [unlockedBadges, setUnlockedBadges] = useState<string[]>([]);

  // Load from localStorage
  useEffect(() => {
    try {
      const storedProgress = localStorage.getItem('earthpulse_challenges_progress');
      const storedBadges = localStorage.getItem('earthpulse_unlocked_badges');
      if (storedProgress) setProgressMap(JSON.parse(storedProgress));
      if (storedBadges) setUnlockedBadges(JSON.parse(storedBadges));
    } catch {
      // safe fallback
    }
  }, []);

  const toggleDay = (challengeId: string, dayNum: number, totalDays: number) => {
    sound.playClick();
    const currentProg = progressMap[challengeId] || {
      challengeId,
      startDate: new Date().toISOString(),
      completedDays: [],
      isCompleted: false,
    };

    let updatedDays: number[] = [];
    if (currentProg.completedDays.includes(dayNum)) {
      updatedDays = currentProg.completedDays.filter((d) => d !== dayNum);
    } else {
      updatedDays = [...currentProg.completedDays, dayNum].sort((a, b) => a - b);
    }

    const isNowCompleted = updatedDays.length >= totalDays;

    if (isNowCompleted && !currentProg.isCompleted) {
      sound.playHealingChime();
      try {
        confetti({
          particleCount: 80,
          spread: 80,
          origin: { y: 0.5 },
          colors: ['#10B981', '#F59E0B', '#3B82F6'],
        });
      } catch {
        // safe fallback
      }

      if (!unlockedBadges.includes(challengeId)) {
        const nextBadges = [...unlockedBadges, challengeId];
        setUnlockedBadges(nextBadges);
        try {
          localStorage.setItem('earthpulse_unlocked_badges', JSON.stringify(nextBadges));
        } catch {
          // safe fallback
        }
      }
    }

    const nextProgMap = {
      ...progressMap,
      [challengeId]: {
        ...currentProg,
        completedDays: updatedDays,
        isCompleted: isNowCompleted,
      },
    };

    setProgressMap(nextProgMap);
    try {
      localStorage.setItem('earthpulse_challenges_progress', JSON.stringify(nextProgMap));
    } catch {
      // safe fallback
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-12">
      {/* Header */}
      <div className="glass-panel p-8 rounded-3xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 border border-emerald-950/10">
        <div className="space-y-2 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-xs font-bold text-emerald-900">
            <Trophy className="w-3.5 h-3.5 text-emerald-600" />
            <span>Habit Transformation Quests</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-extrabold text-[#0F291E]">
            Eco Challenges & Badges
          </h1>
          <p className="text-sm text-stone-600 max-w-lg">
            Research proves it takes 7 days to seed a habit and 30 days to cement it. Check off your daily victories and unlock planetary guardian honors.
          </p>
        </div>

        {/* Badges Tally */}
        <div className="flex items-center gap-4 bg-emerald-50 px-5 py-3 rounded-2xl border border-emerald-200">
          <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-serif text-2xl font-bold shadow-md">
            {unlockedBadges.length}
          </div>
          <div>
            <div className="text-xs font-bold text-emerald-950">Badges Unlocked</div>
            <div className="text-[11px] text-emerald-800">Out of {challengesList.length} Quests</div>
          </div>
        </div>
      </div>

      {/* Challenges List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {challengesList.map((ch) => {
          const prog = progressMap[ch.id] || {
            challengeId: ch.id,
            startDate: '',
            completedDays: [],
            isCompleted: false,
          };
          const isDone = prog.isCompleted;
          const pct = Math.round((prog.completedDays.length / ch.days) * 100);

          return (
            <div
              key={ch.id}
              className={`glass-panel p-6 rounded-3xl space-y-5 organic-card border transition-all ${
                isDone
                  ? 'border-emerald-500 bg-emerald-50/50 shadow-emerald-900/10'
                  : 'border-stone-200 shadow-md'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="w-12 h-12 rounded-2xl bg-stone-100 flex items-center justify-center text-2xl shadow-inner">
                  {ch.badgeIcon}
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-stone-100 text-stone-700">
                    {ch.days} Days
                  </span>
                  {isDone && (
                    <span className="block text-[10px] font-bold text-emerald-700 pt-1">
                      Completed ✓
                    </span>
                  )}
                </div>
              </div>

              <div>
                <h3 className="font-serif text-lg font-bold text-emerald-950">
                  {ch.title}
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed pt-1">
                  {ch.description}
                </p>
                <div className="text-[11px] font-semibold text-emerald-800 pt-2 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{ch.impactText}</span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] font-bold text-stone-600">
                  <span>Streak Progress</span>
                  <span>{prog.completedDays.length} / {ch.days} Days ({pct}%)</span>
                </div>
                <div className="w-full h-2 bg-stone-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 rounded-full transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              {/* Day Checkboxes */}
              <div className="space-y-2 pt-2 border-t border-stone-200">
                <span className="text-[11px] font-bold text-stone-600 block">
                  Tap to mark completed days:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {Array.from({ length: ch.days }, (_, idx) => idx + 1).map((d) => {
                    const isChecked = prog.completedDays.includes(d);
                    return (
                      <button
                        key={d}
                        onClick={() => toggleDay(ch.id, d, ch.days)}
                        title={`Day ${d}`}
                        className={`w-7 h-7 rounded-lg text-[10px] font-bold transition-all flex items-center justify-center ${
                          isChecked
                            ? 'bg-emerald-600 text-white shadow-sm'
                            : 'bg-white text-stone-600 border border-stone-200 hover:border-emerald-400'
                        }`}
                      >
                        {d}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
