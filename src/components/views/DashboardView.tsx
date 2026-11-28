import React, { useState, useEffect } from 'react';
import {
  TrendingDown,
  UploadCloud,
  Calendar,
  Globe,
  ShieldCheck,
  FileDown,
  Trash2,
} from 'lucide-react';
import {
  AuditMetadata,
  FootprintResults,
  StoredFootprintRecord,
  UserFootprintInputs,
} from '../../types';
import { computeOvershootMetrics } from '../../utils/calculator';
import { BillReportUploader, BillApplyPayload } from '../upload/BillReportUploader';
import { generateOfficialAuditPdf } from '../../utils/reportGenerator';
import { sound } from '../../utils/sound';

interface DashboardViewProps {
  inputs: UserFootprintInputs;
  results: FootprintResults;
  auditMeta: AuditMetadata;
  onApplyBill: (payload: BillApplyPayload) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  inputs,
  results,
  auditMeta,
  onApplyBill,
}) => {
  const [history, setHistory] = useState<StoredFootprintRecord[]>([]);
  const [showUploader, setShowUploader] = useState(false);

  const loadHistory = () => {
    try {
      const stored = localStorage.getItem('earthpulse_footprint_history');
      if (stored) setHistory(JSON.parse(stored));
    } catch {
      // safe fallback
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleApplyAndMergeHistory = (payload: BillApplyPayload) => {
    onApplyBill(payload);
    if (payload.historicalRows && payload.historicalRows.length > 0) {
      const imported: StoredFootprintRecord[] = payload.historicalRows.map((r, i) => ({
        id: `csv-${Date.now()}-${i}`,
        date: r.month,
        totalAnnualKg: r.annualKg,
        rating:
          r.annualKg <= 2100
            ? 'Guardian'
            : r.annualKg <= 4700
            ? 'Balanced'
            : r.annualKg <= 9000
            ? 'Heavy'
            : 'Extreme',
        region: payload.region ?? inputs.region,
        source: 'csv',
      }));
      const merged = [...imported, ...history].slice(0, 12);
      setHistory(merged);
      try {
        localStorage.setItem('earthpulse_footprint_history', JSON.stringify(merged));
      } catch {
        // safe fallback
      }
    }
    setShowUploader(false);
  };

  const handleClearHistory = () => {
    sound.playClick();
    setHistory([]);
    try {
      localStorage.removeItem('earthpulse_footprint_history');
    } catch {
      // safe fallback
    }
  };

  const { overshootDate, earthsRequired } = computeOvershootMetrics(results.totalAnnualKg);

  // Build chart bars (from history or fallback sample trend including current)
  const chartData =
    history.length > 0
      ? [...history].reverse()
      : [
          { id: 'cur', date: 'Current', totalAnnualKg: results.totalAnnualKg, rating: results.rating, region: inputs.region },
        ];
  const maxChartKg = Math.max(5000, ...chartData.map((d) => d.totalAnnualKg));

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E8EFE6] text-xs font-bold text-[#123C28]">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
            <span>
              {auditMeta.dataSourceMode === 'bill'
                ? 'Verified Utility Bill Telemetry'
                : auditMeta.dataSourceMode === 'hybrid'
                ? 'Hybrid: Verified Bills + Lifestyle Inputs'
                : 'Self-Reported Lifestyle Estimates'}
            </span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-extrabold text-[#123C28]">
            Carbon &amp; Utility Dashboard
          </h1>
          <p className="text-sm text-stone-600 max-w-xl">
            Track multi-month utility trends, upload historical CSV/JSON logs or electricity bills, and download your Personal Carbon Audit Report.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => {
              sound.playClick();
              setShowUploader((v) => !v);
            }}
            className="px-4 py-2.5 rounded-2xl bg-[#123C28] hover:bg-emerald-900 text-white font-bold text-xs sm:text-sm shadow-md flex items-center gap-2 transition-colors"
          >
            <UploadCloud className="w-4 h-4 text-emerald-300" />
            <span>{showUploader ? 'Close Uploader' : 'Upload Bill / CSV Report'}</span>
          </button>

          <button
            onClick={() => {
              sound.playHealingChime();
              generateOfficialAuditPdf(inputs, results, auditMeta);
            }}
            className="px-4 py-2.5 rounded-2xl bg-[#E8EFE6] hover:bg-emerald-200/70 text-[#123C28] border border-emerald-900/20 font-bold text-xs sm:text-sm flex items-center gap-2 transition-colors"
          >
            <FileDown className="w-4 h-4" />
            <span>Download Official Audit Report (PDF)</span>
          </button>
        </div>
      </div>

      {/* Inline Uploader */}
      {showUploader && (
        <BillReportUploader
          region={inputs.region}
          onApplyToBiome={handleApplyAndMergeHistory}
        />
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel rounded-3xl p-5 space-y-1">
          <div className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
            Current Annual Footprint
          </div>
          <div className="font-serif text-3xl font-extrabold text-[#123C28] tabular-nums">
            {(results.totalAnnualKg / 1000).toFixed(2)} t
          </div>
          <div className="text-xs text-stone-600">{results.totalAnnualKg.toLocaleString()} kg CO₂e/yr</div>
        </div>

        <div className="glass-panel rounded-3xl p-5 space-y-1">
          <div className="text-[11px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-amber-600" />
            <span>Earth Overshoot Date</span>
          </div>
          <div className="font-serif text-2xl font-extrabold text-amber-800">{overshootDate}</div>
          <div className="text-xs text-stone-600">Against 2,100 kg Paris budget</div>
        </div>

        <div className="glass-panel rounded-3xl p-5 space-y-1">
          <div className="text-[11px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1">
            <Globe className="w-3.5 h-3.5 text-emerald-700" />
            <span>Earths Required</span>
          </div>
          <div className="font-serif text-3xl font-extrabold text-[#123C28] tabular-nums">
            {earthsRequired.toFixed(2)} 🌍
          </div>
          <div className="text-xs text-stone-600">EcoRating: {results.rating}</div>
        </div>

        <div className="glass-panel rounded-3xl p-5 space-y-1">
          <div className="text-[11px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1">
            <TrendingDown className="w-3.5 h-3.5 text-emerald-700" />
            <span>Verified Bill Sources</span>
          </div>
          <div className="font-serif text-2xl font-extrabold text-[#123C28]">
            {auditMeta.verifiedSources.length}
          </div>
          <div className="text-xs text-stone-600 truncate">
            {auditMeta.verifiedSources.length > 0
              ? auditMeta.verifiedSources.join(', ')
              : 'No bills uploaded yet'}
          </div>
        </div>
      </div>

      {/* Multi-Month Historical Trend Chart */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#123C28]">
              Multi-Month Emission Trend
            </h2>
            <p className="text-xs text-stone-600">
              Visualizes saved snapshots and imported CSV/JSON monthly utility logs.
            </p>
          </div>
          {history.length > 0 && (
            <button
              onClick={handleClearHistory}
              className="text-xs font-semibold text-stone-500 hover:text-rose-700 flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear History</span>
            </button>
          )}
        </div>

        <div className="h-56 flex items-end gap-3 pt-6 pb-2 px-3 rounded-2xl bg-[#F4F6F0] border border-emerald-900/10 overflow-x-auto">
          {chartData.map((item) => {
            const pct = Math.max(10, Math.min(100, (item.totalAnnualKg / maxChartKg) * 100));
            const isGreen = item.totalAnnualKg <= 2100;
            const isMid = item.totalAnnualKg <= 4700;
            return (
              <div
                key={item.id}
                className="flex-1 min-w-[54px] h-full flex flex-col items-center justify-end gap-1.5"
              >
                <span className="text-[10px] font-bold text-stone-700 tabular-nums">
                  {(item.totalAnnualKg / 1000).toFixed(2)}t
                </span>
                <div
                  className={`w-full max-w-[44px] rounded-t-xl transition-all duration-500 ${
                    isGreen ? 'bg-emerald-600' : isMid ? 'bg-amber-500' : 'bg-rose-500'
                  }`}
                  style={{ height: `${pct}%` }}
                />
                <span className="text-[10px] font-semibold text-stone-600 truncate max-w-[68px]">
                  {item.date}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Verified Light Bills & Trustable Reports Vault */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#123C28]">
              Verified Light Bills &amp; Trustable Reports
            </h2>
            <p className="text-xs text-stone-600">
              Documents parsed locally in your browser and included in your Official Carbon Audit PDF.
            </p>
          </div>
          <button
            onClick={() => {
              sound.playClick();
              setShowUploader(true);
            }}
            className="px-3.5 py-2 rounded-xl bg-[#E8EFE6] hover:bg-emerald-200/70 text-[#123C28] text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>+ Add Light Bill / Report</span>
          </button>
        </div>

        {(auditMeta.verifiedDocuments?.length ?? 0) === 0 ? (
          <div className="rounded-2xl bg-[#F4F6F0] border border-emerald-900/10 p-6 text-center text-xs text-stone-600">
            No light bills or trustable reports added yet. Click <strong>&ldquo;+ Add Light Bill / Report&rdquo;</strong> above to upload a PDF/image bill or load a sample.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {auditMeta.verifiedDocuments?.map((doc) => (
              <div
                key={doc.id}
                className="rounded-2xl bg-[#F4F6F0] border border-emerald-900/15 p-4 flex items-start justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-extrabold text-[#123C28]">{doc.docType}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300">
                      {doc.trustBadge}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-stone-800 truncate">
                    {doc.provider} · {doc.billingPeriod}
                  </div>
                  <div className="text-[11px] text-stone-600">{doc.summary}</div>
                  <div className="text-[10px] text-stone-500">
                    File: {doc.fileName} • Added {doc.addedAt}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
