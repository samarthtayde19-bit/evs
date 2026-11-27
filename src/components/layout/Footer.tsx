import React from 'react';
import { ShieldCheck, Heart, Leaf, ExternalLink } from 'lucide-react';

interface FooterProps {
  onOpenMethodology: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenMethodology }) => {
  return (
    <footer className="w-full bg-[#0F291E] text-emerald-100/80 pt-16 pb-12 px-6 border-t border-emerald-900/60 mt-20">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-emerald-800/40">
        {/* Brand & Purpose */}
        <div className="md:col-span-2 space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300">
              <Leaf className="w-4 h-4" />
            </div>
            <span className="font-serif text-2xl font-bold text-white tracking-tight">
              EarthPulse
            </span>
          </div>
          <p className="text-sm text-emerald-200/70 leading-relaxed max-w-md">
            An open climate intelligence initiative designed to transform abstract carbon emissions into an intuitive, living 3D natural world. Every choice you make actively shapes our shared biosphere.
          </p>
          <div className="flex items-center gap-2 pt-2 text-xs text-emerald-300/90 bg-emerald-950/60 px-3 py-2 rounded-xl border border-emerald-800/50 w-fit">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span><strong>Privacy Guarantee:</strong> All calculations execute 100% locally in your browser. Zero telemetry.</span>
          </div>
        </div>

        {/* Scientific Sources */}
        <div className="space-y-3">
          <h4 className="text-xs uppercase tracking-wider font-bold text-emerald-400">
            Scientific Methodology
          </h4>
          <ul className="text-xs space-y-2 text-emerald-100/70">
            <li>• India CEA CO₂ Baseline v19 (0.716 kg/kWh)</li>
            <li>• IPCC Sixth Assessment Report (AR6 WG3)</li>
            <li>• UK DEFRA 2023 GHG Conversion Factors</li>
            <li>• US EPA eGRID2022 National Averages</li>
            <li>• The Shift Project & IEA Cloud Indices</li>
          </ul>
          <button
            onClick={onOpenMethodology}
            className="text-xs text-emerald-300 hover:text-white underline inline-flex items-center gap-1 font-semibold pt-1"
          >
            <span>View Full Math & Sources</span>
            <ExternalLink className="w-3 h-3" />
          </button>
        </div>

        {/* Nature Reforestation Allies */}
        <div className="space-y-3">
          <h4 className="text-xs uppercase tracking-wider font-bold text-emerald-400">
            Support Real Forests
          </h4>
          <p className="text-xs text-emerald-100/70">
            Directly plant indigenous trees with verified on-ground reforestation partners:
          </p>
          <div className="flex flex-col gap-2 pt-1 text-xs">
            <a
              href="https://sankalptaru.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-300 hover:text-white inline-flex items-center justify-between bg-emerald-900/50 px-3 py-1.5 rounded-lg border border-emerald-700/40"
            >
              <span>SankalpTaru (India)</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href="https://www.grow-trees.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-300 hover:text-white inline-flex items-center justify-between bg-emerald-900/50 px-3 py-1.5 rounded-lg border border-emerald-700/40"
            >
              <span>Grow-Trees (Global & India)</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-emerald-200/50 gap-4">
        <p>© {new Date().getFullYear()} EarthPulse · Crafted for Environmental Studies & Ecological Action.</p>
        <p className="flex items-center gap-1.5">
          <span>Rooted in science, inspired by nature</span>
          <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400" />
        </p>
      </div>
    </footer>
  );
};
