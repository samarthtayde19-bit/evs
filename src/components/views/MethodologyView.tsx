import React from 'react';
import {
  BookOpen,
  TreeDeciduous,
  Waves,
  Bird,
  ShieldCheck,
  ExternalLink,
  HelpCircle,
  Sparkles,
} from 'lucide-react';
import emissionFactorsData from '../../data/emissionFactors.json';

export const MethodologyView: React.FC = () => {
  const sources = emissionFactorsData.metadata.primarySources;

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-16">
      {/* Header */}
      <div className="glass-panel p-8 rounded-3xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 border border-emerald-950/10">
        <div className="space-y-2 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-xs font-bold text-emerald-900">
            <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
            <span>Open Science & Verification</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-extrabold text-[#0F291E]">
            Sources, Methodology & Nature
          </h1>
          <p className="text-sm text-stone-600 max-w-lg">
            We believe environmental tools must be radically transparent. Here is the exact science, mathematics, and sources that drive EarthPulse.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold text-emerald-900 bg-emerald-50 px-4 py-2.5 rounded-2xl border border-emerald-200">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Zero Hardcoded Magic Numbers</span>
        </div>
      </div>

      {/* Primary Mathematical Formula */}
      <div className="glass-panel p-8 rounded-3xl space-y-6 shadow-xl">
        <h2 className="font-serif text-2xl font-bold text-[#0F291E]">
          Calculation Logic & Equations
        </h2>
        <div className="p-4 rounded-2xl bg-stone-900 text-emerald-300 font-mono text-xs sm:text-sm overflow-x-auto">
          Emissions (kg CO₂e) = Activity Amount × Verified Emission Factor (kg CO₂e / unit)
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-stone-700 leading-relaxed">
          <div className="space-y-2">
            <h3 className="font-bold text-sm text-emerald-950">1. Grid Electricity Intensity</h3>
            <p>
              In India, grid electricity uses the Central Electricity Authority (CEA) weighted average grid factor of <strong>0.716 kg CO₂e / kWh</strong> (v19, 2023). For electricity bills, units are derived using average state tariffs (₹ 7.50 / kWh).
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-bold text-sm text-emerald-950">2. Household Sharing</h3>
            <p>
              Utility energy (electricity, LPG cooking cylinders, PNG) represents a shared collective footprint. Emissions are evenly partitioned by household size (e.g. <code>householdSize = 3</code>).
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-bold text-sm text-emerald-950">3. Real-World Equivalents</h3>
            <p>
              Based on US EPA forestry metrics, one healthy mature tree absorbs approximately <strong>21.77 kg of CO₂ per year</strong> (or ~1 metric tonne over a 45-year lifespan). Petrol car equivalents derive from DEFRA's 0.170 kg CO₂e/km.
            </p>
          </div>
        </div>
      </div>

      {/* Scientific Citations Database Table */}
      <div className="glass-panel p-8 rounded-3xl space-y-6 shadow-xl">
        <h2 className="font-serif text-2xl font-bold text-[#0F291E]">
          Primary Peer-Reviewed Sources
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-stone-200 text-stone-500 font-bold">
                <th className="py-2.5 pr-4">Institution / Agency</th>
                <th className="py-2.5 pr-4">Report & Version</th>
                <th className="py-2.5">Scope & Factors Applied</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {sources.map((src, i) => (
                <tr key={i} className="hover:bg-emerald-50/40">
                  <td className="py-3 pr-4 font-bold text-emerald-950 whitespace-nowrap">
                    {src.name}
                  </td>
                  <td className="py-3 pr-4 text-stone-700">
                    {src.report}
                  </td>
                  <td className="py-3 text-stone-600">
                    {src.scope}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Nature Wonders & Ocean Wildlife Section */}
      <div className="space-y-6">
        <div className="space-y-1">
          <h2 className="font-serif text-2xl sm:text-3xl font-extrabold text-[#0F291E]">
            Why Every Kilogram Matters: Nature's Superheroes
          </h2>
          <p className="text-xs text-stone-600">
            Fascinating ecological wonders that our low-carbon choices actively protect.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-panel p-6 rounded-3xl space-y-3 organic-card">
            <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center">
              <Waves className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-lg font-bold text-emerald-950">
              Ocean Phytoplankton
            </h3>
            <p className="text-xs text-stone-700 leading-relaxed">
              Microscopic marine algae produce over <strong>50% of the oxygen on Earth</strong> and sequester 4x the amount of carbon captured by the entire Amazon rainforest. Lowering atmospheric CO₂ curbs ocean acidification.
            </p>
          </div>

          <div className="glass-panel p-6 rounded-3xl space-y-3 organic-card">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <TreeDeciduous className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-lg font-bold text-emerald-950">
              Ancient Mangrove Forests
            </h3>
            <p className="text-xs text-stone-700 leading-relaxed">
              Coastal mangrove forests in India's Sundarbans and Andaman store up to <strong>10 times more carbon per hectare</strong> in their anaerobic muddy roots than terrestrial forests while protecting millions from cyclone tidal surges.
            </p>
          </div>

          <div className="glass-panel p-6 rounded-3xl space-y-3 organic-card">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
              <Bird className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-lg font-bold text-emerald-950">
              Avian Migratory Flyways
            </h3>
            <p className="text-xs text-stone-700 leading-relaxed">
              Over 40% of global bird species migrate along transcontinental flyways like the Central Asian Flyway through India. Clean skies and unfragmented forest biomes ensure their survival.
            </p>
          </div>
        </div>
      </div>

      {/* Verified Reforestation Allies */}
      <div className="glass-panel p-8 rounded-3xl space-y-6 shadow-xl border border-emerald-500/20 bg-emerald-50/30">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#0F291E]">
            Plant Real Native Trees
          </h2>
          <p className="text-xs text-stone-600 pt-1">
            Support audited, GPS-tagged community agroforestry projects:
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <a
            href="https://sankalptaru.org/"
            target="_blank"
            rel="noopener noreferrer"
            className="p-5 rounded-2xl bg-white border border-emerald-200/80 shadow-sm hover:shadow-md transition-all flex items-center justify-between group"
          >
            <div>
              <div className="text-sm font-bold text-emerald-950 group-hover:text-emerald-700">
                SankalpTaru Foundation (India)
              </div>
              <div className="text-xs text-stone-500 pt-0.5">
                Community agroforestry across 26 Indian states with blockchain geotagging.
              </div>
            </div>
            <ExternalLink className="w-4 h-4 text-emerald-600 group-hover:translate-x-0.5 transition-transform shrink-0" />
          </a>

          <a
            href="https://www.grow-trees.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="p-5 rounded-2xl bg-white border border-emerald-200/80 shadow-sm hover:shadow-md transition-all flex items-center justify-between group"
          >
            <div>
              <div className="text-sm font-bold text-emerald-950 group-hover:text-emerald-700">
                Grow-Trees.com
              </div>
              <div className="text-xs text-stone-500 pt-0.5">
                Trees for wildlife corridors, tigers, elephants, and rural farmers.
              </div>
            </div>
            <ExternalLink className="w-4 h-4 text-emerald-600 group-hover:translate-x-0.5 transition-transform shrink-0" />
          </a>
        </div>
      </div>

      {/* Assumptions, Limitations & Future Scope */}
      <div className="glass-panel p-8 rounded-3xl space-y-6 shadow-xl">
        <h2 className="font-serif text-2xl font-bold text-[#0F291E]">
          Assumptions & Scientific Boundaries
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-stone-700 leading-relaxed">
          <div className="space-y-2">
            <h3 className="font-bold text-sm text-emerald-950">Scope 1, 2 & 3 Boundaries</h3>
            <p>
              This calculator estimates direct consumer lifestyle choices (fuel, travel, diet, electricity, and goods). It does not attribute macro-industrial government infrastructure, military, or capital goods emissions directly to individuals.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-bold text-sm text-emerald-950">Grid Dispatch Variations</h3>
            <p>
              Electricity grids vary hourly and seasonally (e.g. monsoon hydro in India vs peak summer coal). We apply the official annual baseline weighted average from CEA (v19).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
