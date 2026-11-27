import React from 'react';
import { TimeOfDay } from '../../types';

interface LiteBiomeViewProps {
  healthFactor: number;
  timeOfDay: TimeOfDay;
  totalAnnualKg: number;
}

export const LiteBiomeView: React.FC<LiteBiomeViewProps> = ({
  healthFactor,
  timeOfDay,
  totalAnnualKg,
}) => {
  const isHealthy = healthFactor > 0.65;
  const isModerate = healthFactor >= 0.4 && healthFactor <= 0.65;
  const isStressed = healthFactor < 0.4;

  const skyBg = timeOfDay === 'night'
    ? 'linear-gradient(to bottom, #091217, #132724)'
    : timeOfDay === 'sunset'
    ? 'linear-gradient(to bottom, #7C2D12, #D97706, #FEF3C7)'
    : isHealthy
    ? 'linear-gradient(to bottom, #38BDF8, #BAE6FD, #F0FDF4)'
    : isModerate
    ? 'linear-gradient(to bottom, #94A3B8, #CBD5E1, #FEF3C7)'
    : 'linear-gradient(to bottom, #64748B, #94A3B8, #E2E8F0)';

  const treeFoliageColor = isHealthy ? '#10B981' : isModerate ? '#F59E0B' : '#78350F';
  const groundColor = isHealthy ? '#059669' : isModerate ? '#B45309' : '#475569';
  const waterColor = isHealthy ? '#0284C7' : isModerate ? '#0D9488' : '#334155';

  const screenReaderSummary = isHealthy
    ? `Planet status: Thriving and pristine. Lush emerald trees, clean skies, and singing birds. Annual footprint is ${totalAnnualKg.toLocaleString()} kg CO2e.`
    : isModerate
    ? `Planet status: Balanced but strained. Warmer skies, dry patches in meadows. Annual footprint is ${totalAnnualKg.toLocaleString()} kg CO2e.`
    : `Planet status: Heavily stressed ecosystem. Hazy skies, dry trees, and reduced biodiversity. Annual footprint is ${totalAnnualKg.toLocaleString()} kg CO2e. Action needed.`;

  return (
    <div
      role="img"
      aria-label={`Living Planet Biome Illustration. ${screenReaderSummary}`}
      className="relative w-full h-full min-h-[380px] rounded-3xl overflow-hidden shadow-inner flex flex-col justify-end p-6 border border-emerald-950/10"
      style={{ background: skyBg }}
    >
      {/* Screen Reader live announcement */}
      <span className="sr-only">{screenReaderSummary}</span>

      {/* Floating celestial body */}
      <div
        className={`absolute top-8 right-12 rounded-full transition-all duration-700 ${
          timeOfDay === 'night'
            ? 'w-14 h-14 bg-amber-100 shadow-[0_0_24px_rgba(254,243,199,0.8)]'
            : timeOfDay === 'sunset'
            ? 'w-16 h-16 bg-amber-400 shadow-[0_0_36px_rgba(245,158,11,0.9)]'
            : isHealthy
            ? 'w-16 h-16 bg-amber-300 shadow-[0_0_40px_rgba(252,211,77,0.9)]'
            : 'w-16 h-16 bg-amber-200/50 shadow-[0_0_20px_rgba(245,158,11,0.3)] filter blur-[1px]'
        }`}
      />

      {/* Atmospheric smog haze for stressed state */}
      {isStressed && (
        <div className="absolute inset-0 bg-stone-700/30 backdrop-blur-[1px] pointer-events-none" />
      )}

      {/* 2D Landscape Layer (SVG) */}
      <svg
        viewBox="0 0 800 400"
        className="w-full h-auto max-h-[320px] transition-all duration-700"
        preserveAspectRatio="none"
      >
        {/* Distant Hills */}
        <path
          d="M0 320 Q 200 220 400 300 T 800 280 L 800 400 L 0 400 Z"
          fill={isHealthy ? '#047857' : isModerate ? '#92400E' : '#334155'}
          opacity="0.6"
        />

        {/* Foreground Plateau */}
        <path
          d="M0 350 Q 250 290 500 330 T 800 320 L 800 400 L 0 400 Z"
          fill={groundColor}
        />

        {/* River stream */}
        <path
          d="M280 400 Q 360 340 450 320 T 560 400 Z"
          fill={waterColor}
          opacity="0.85"
        />

        {/* Stylized Trees */}
        {[
          { x: 120, y: 280, s: 1.2 },
          { x: 180, y: 295, s: 0.9 },
          { x: 240, y: 275, s: 1.1 },
          { x: 620, y: 290, s: 1.3 },
          { x: 680, y: 300, s: 0.8 },
          { x: 730, y: 285, s: 1.0 },
        ].map((tr, i) => (
          <g key={i} transform={`translate(${tr.x}, ${tr.y}) scale(${tr.s})`}>
            {/* Trunk */}
            <rect x="-4" y="20" width="8" height="28" fill="#3D2817" />
            {/* Foliage */}
            <circle cx="0" cy="12" r="22" fill={treeFoliageColor} />
            <circle cx="-10" cy="8" r="16" fill={treeFoliageColor} opacity="0.9" />
            <circle cx="10" cy="8" r="16" fill={treeFoliageColor} opacity="0.9" />
            <circle cx="0" cy="-6" r="15" fill={treeFoliageColor} />
          </g>
        ))}

        {/* Low-poly Eco House */}
        <g transform="translate(380, 275) scale(0.95)">
          <rect x="-30" y="20" width="60" height="40" fill="#F8FAFC" />
          <polygon points="-35,20 0,-10 35,20" fill="#B91C1C" />
          {/* Solar Panel */}
          <rect x="-20" y="-2" width="20" height="16" fill="#1E3A8A" stroke="#60A5FA" strokeWidth="1" />
          {/* Window */}
          <rect x="5" y="30" width="16" height="16" fill="#FDE047" />
        </g>

        {/* Animated birds/butterflies when healthy */}
        {isHealthy && (
          <g fill="#1E293B">
            <path d="M 160 120 Q 170 110 180 120 Q 190 110 200 120 Q 185 115 160 120 Z" />
            <path d="M 230 140 Q 238 132 246 140 Q 254 132 262 140 Q 250 136 230 140 Z" opacity="0.75" />
          </g>
        )}
      </svg>

      {/* Floating State Badge */}
      <div className="absolute top-5 left-6 glass-panel px-4 py-2 rounded-2xl flex items-center gap-3">
        <span
          className={`w-3 h-3 rounded-full animate-ping ${
            isHealthy ? 'bg-emerald-500' : isModerate ? 'bg-amber-500' : 'bg-red-500'
          }`}
        />
        <div className="text-xs font-semibold text-emerald-950">
          {isHealthy ? 'Lush & Thriving Biome' : isModerate ? 'Moderate Ecological Strain' : 'Smog & Ecological Depletion'}
        </div>
      </div>
    </div>
  );
};
