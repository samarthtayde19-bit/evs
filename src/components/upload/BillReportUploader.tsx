import React, { useState, useRef } from 'react';
import {
  UploadCloud,
  FileText,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  X,
  ShieldCheck,
  Zap,
  Fuel,
  Flame,
  Plane,
  Receipt,
} from 'lucide-react';
import {
  ParsedBillData,
  ParseProgress,
  ConfidenceLevel,
  parseUploadedDocument,
  parseBillText,
} from '../../utils/billParser';
import { RegionCode, VerifiedDocumentRecord } from '../../types';
import { sound } from '../../utils/sound';

export interface BillApplyPayload {
  electricityKwh?: number;
  electricityBill?: number;
  petrolCarKmWeekly?: number;
  dieselCarKmWeekly?: number;
  lpgCylindersPerMonth?: number;
  pngGasScm?: number;
  flightDomesticKm?: number;
  region?: RegionCode;
  providerLabel: string;
  billingPeriod?: string;
  historicalRows?: { month: string; annualKg: number }[];
  verifiedDoc: VerifiedDocumentRecord;
}

interface BillReportUploaderProps {
  region: RegionCode;
  onApplyToBiome: (payload: BillApplyPayload) => void;
  onClose?: () => void;
  isModal?: boolean;
}

const CONFIDENCE_STYLES: Record<ConfidenceLevel, string> = {
  high: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  medium: 'bg-amber-100 text-amber-900 border-amber-300',
  low: 'bg-rose-100 text-rose-900 border-rose-300',
};

export const BillReportUploader: React.FC<BillReportUploaderProps> = ({
  region,
  onApplyToBiome,
  onClose,
  isModal = false,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [progress, setProgress] = useState<ParseProgress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [parsed, setParsed] = useState<ParsedBillData | null>(null);

  // Editable telemetry review state
  const [editKwh, setEditKwh] = useState<string>('');
  const [editBillAmt, setEditBillAmt] = useState<string>('');
  const [editPetrolL, setEditPetrolL] = useState<string>('');
  const [editDieselL, setEditDieselL] = useState<string>('');
  const [editLpgCyl, setEditLpgCyl] = useState<string>('');
  const [editPngScm, setEditPngScm] = useState<string>('');
  const [editFlightKm, setEditFlightKm] = useState<string>('');
  const [editProvider, setEditProvider] = useState<string>('');
  const [editPeriod, setEditPeriod] = useState<string>('');
  const [selectedRegion, setSelectedRegion] = useState<RegionCode>(region);
  const [applying, setApplying] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const populateReview = (data: ParsedBillData) => {
    setParsed(data);
    setEditKwh(data.electricityKwh ? String(data.electricityKwh.value) : '');
    setEditBillAmt(data.billAmount ? String(data.billAmount.value) : '');
    setEditPetrolL(data.petrolLiters ? String(data.petrolLiters.value) : '');
    setEditDieselL(data.dieselLiters ? String(data.dieselLiters.value) : '');
    setEditLpgCyl(data.lpgCylinders ? String(data.lpgCylinders.value) : '');
    setEditPngScm(data.pngScm ? String(data.pngScm.value) : '');
    setEditFlightKm(data.flightKm ? String(data.flightKm.value) : '');
    setEditProvider(data.utilityProvider?.value || data.fileName);
    setEditPeriod(data.billingPeriod?.value || 'Current Cycle');
  };

  const handleFile = async (file: File) => {
    setError(null);
    setParsed(null);
    setProgress({ stage: 'Scanning utility document...', percent: 15 });

    try {
      const result = await parseUploadedDocument(file, (p) => setProgress(p));
      setProgress({ stage: 'Extracting kWh & Fuel units...', percent: 90 });
      setTimeout(() => {
        sound.playHealingChime();
        populateReview(result);
        setProgress(null);
      }, 220);
    } catch (err) {
      setProgress(null);
      setError(
        err instanceof Error
          ? `Could not parse "${file.name}": ${err.message}`
          : 'Failed to parse document. Try a clearer image, text PDF, or CSV.'
      );
    }
  };

  const handleLoadSampleType = (sampleKind: 'light' | 'fuel' | 'report') => {
    sound.playHealingChime();
    setError(null);
    setProgress({ stage: 'Scanning utility document...', percent: 35 });
    setTimeout(() => {
      setProgress({ stage: 'Extracting kWh & Fuel units...', percent: 80 });
      setTimeout(() => {
        let sample: ParsedBillData;
        if (sampleKind === 'light') {
          sample = parseBillText(
            'MSEDCL MAHAVITARAN ELECTRICITY BILL | Billing Period: Oct 2026 | Total Bill Amount: Rs. 2,140 | Apparent Energy: 295 kVAh | Active Energy Consumed: 265 kWh',
            'MSEDCL_Light_Bill_Oct2026.pdf',
            'sample'
          );
        } else if (sampleKind === 'fuel') {
          sample = parseBillText(
            'IndianOil Fuel Receipt | Billing Period: Oct 2026 | Petrol 42.5 Liters | Indane Domestic Refill: 1 x 14.2 kg LPG Cylinder | 16 SCM PNG',
            'IndianOil_&_Indane_Gas_Oct2026.jpg',
            'sample'
          );
        } else {
          sample = {
            fileName: '6Month_Verified_Utility_Audit.csv',
            fileType: 'csv',
            detectedCategory: 'report',
            utilityProvider: { value: 'BESCOM + Multi-Month Audit CSV', confidence: 'high', note: 'Verified tabular audit' },
            billingPeriod: { value: 'May 2026 – Oct 2026 (6 months)', confidence: 'high', note: '6 months merged' },
            electricityKwh: { value: 210, confidence: 'high', note: 'Monthly avg across 6 billing rows' },
            petrolLiters: { value: 28, confidence: 'high', note: 'Monthly avg fuel volume' },
            lpgCylinders: { value: 0.8, confidence: 'high', note: 'Monthly avg 14.2 kg cylinders' },
            flightKm: { value: 1400, confidence: 'high', note: 'Annualized travel log' },
            monthsMerged: 6,
            historicalRows: [
              { month: 'May 2026', annualKg: 3420 },
              { month: 'Jun 2026', annualKg: 3580 },
              { month: 'Jul 2026', annualKg: 3190 },
              { month: 'Aug 2026', annualKg: 3050 },
              { month: 'Sep 2026', annualKg: 2890 },
              { month: 'Oct 2026', annualKg: 2740 },
            ],
            rawTextPreview: '6-month verified utility & emission report.',
          };
        }
        populateReview(sample);
        setProgress(null);
      }, 220);
    }, 200);
  };

  const handleApply = () => {
    setApplying(true);
    setProgress({ stage: 'Calibrating 3D Biome...', percent: 100 });
    sound.playHealingChime();

    const kwh = parseFloat(editKwh);
    const billAmt = parseFloat(editBillAmt);
    const petrolL = parseFloat(editPetrolL);
    const dieselL = parseFloat(editDieselL);
    const lpg = parseFloat(editLpgCyl);
    const pngScm = parseFloat(editPngScm);
    const flightKm = parseFloat(editFlightKm);

    const petrolWeeklyKm = !isNaN(petrolL) && petrolL > 0 ? Math.round((petrolL * 14) / 4.33) : undefined;
    const dieselWeeklyKm = !isNaN(dieselL) && dieselL > 0 ? Math.round((dieselL * 16) / 4.33) : undefined;

    const docType: VerifiedDocumentRecord['docType'] =
      parsed?.detectedCategory === 'report'
        ? 'Trustable Emission Report'
        : parsed?.detectedCategory === 'fuel' || (!kwh && (petrolL || lpg))
        ? 'Fuel & LPG Receipt'
        : 'Light Bill';

    const summaryParts = [
      !isNaN(kwh) && kwh > 0 ? `${Math.round(kwh)} kWh/mo` : null,
      !isNaN(petrolL) && petrolL > 0 ? `${petrolL} L Petrol` : null,
      !isNaN(lpg) && lpg > 0 ? `${lpg} LPG cyl` : null,
      !isNaN(flightKm) && flightKm > 0 ? `${Math.round(flightKm)} km Flight` : null,
    ].filter(Boolean);

    const verifiedDoc: VerifiedDocumentRecord = {
      id: `doc-${Date.now()}`,
      fileName: parsed?.fileName || 'Uploaded_Document',
      docType,
      provider: editProvider || 'Verified Utility',
      billingPeriod: editPeriod || 'Current Cycle',
      summary: summaryParts.join(' • ') || 'Verified Input Applied',
      trustBadge:
        parsed?.fileType === 'image'
          ? 'OCR Scanned'
          : parsed?.fileType === 'csv' || parsed?.fileType === 'json'
          ? 'Multi-Month Audit'
          : 'Verified Utility',
      addedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    };

    setTimeout(() => {
      onApplyToBiome({
        electricityKwh: !isNaN(kwh) && kwh > 0 ? Math.round(kwh) : undefined,
        electricityBill: !isNaN(billAmt) && billAmt > 0 ? Math.round(billAmt) : undefined,
        petrolCarKmWeekly: petrolWeeklyKm,
        dieselCarKmWeekly: dieselWeeklyKm,
        lpgCylindersPerMonth: !isNaN(lpg) && lpg > 0 ? lpg : undefined,
        pngGasScm: !isNaN(pngScm) && pngScm > 0 ? Math.round(pngScm) : undefined,
        flightDomesticKm: !isNaN(flightKm) && flightKm > 0 ? Math.round(flightKm) : undefined,
        region: selectedRegion,
        providerLabel: editProvider || 'Verified Utility Bill',
        billingPeriod: editPeriod,
        historicalRows: parsed?.historicalRows,
        verifiedDoc,
      });
      setApplying(false);
      setProgress(null);
      if (onClose) onClose();
    }, 320);
  };

  const inner = (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#123C28] bg-[#E8EFE6] px-2.5 py-1 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
            <span>100% Client-Side Private Parser</span>
          </div>
          <h3 className="font-serif text-xl sm:text-2xl font-extrabold text-[#123C28] mt-2">
            Auto-Fill from Utility Bills &amp; Reports
          </h3>
          <p className="text-xs text-stone-600 mt-1">
            Upload a digital PDF bill, scanned bill photo (PNG/JPG OCR), fuel/LPG receipt, or CSV/JSON emission log. All parsing runs locally in your browser.
          </p>
        </div>

        {isModal && onClose && (
          <button
            onClick={onClose}
            aria-label="Close uploader"
            className="p-2 rounded-full bg-[#E8EFE6] text-[#123C28] hover:bg-emerald-200 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Dropzone */}
      {!parsed && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            const file = e.dataTransfer.files?.[0];
            if (file) handleFile(file);
          }}
          onClick={() => fileInputRef.current?.click()}
          className={`rounded-2xl border-2 border-dashed p-6 text-center cursor-pointer transition-all ${
            isDragging
              ? 'border-[#123C28] bg-[#E8EFE6]'
              : 'border-emerald-900/25 bg-[#F4F6F0] hover:border-[#123C28]/60 hover:bg-[#E8EFE6]/60'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.png,.jpg,.jpeg,.webp,.csv,.json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
          />

          <div className="w-12 h-12 mx-auto rounded-2xl bg-[#123C28] text-white flex items-center justify-center mb-3 shadow-md">
            <UploadCloud className="w-6 h-6 text-emerald-200" />
          </div>
          <p className="text-sm font-bold text-[#123C28]">
            Drag &amp; drop your Light Bill, Fuel Receipt, or Trustable Report
          </p>
          <p className="text-xs text-stone-600 mt-1">
            Supports PDF (MSEDCL, BESCOM, Tata Power, Adani), PNG/JPG OCR, CSV &amp; JSON logs
          </p>

          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleLoadSampleType('light');
              }}
              className="px-3.5 py-2 rounded-full bg-[#123C28] hover:bg-emerald-900 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <Zap className="w-3.5 h-3.5 text-amber-300" />
              <span>Sample Light Bill (265 kWh)</span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleLoadSampleType('fuel');
              }}
              className="px-3.5 py-2 rounded-full bg-white hover:bg-emerald-50 text-[#123C28] border border-emerald-900/20 text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <Fuel className="w-3.5 h-3.5 text-emerald-700" />
              <span>Sample Fuel &amp; LPG Bill</span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleLoadSampleType('report');
              }}
              className="px-3.5 py-2 rounded-full bg-white hover:bg-emerald-50 text-[#123C28] border border-emerald-900/20 text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>Sample 6-Mo Trustable CSV</span>
            </button>
          </div>
        </div>
      )}

      {/* Progress Indicator */}
      {progress && (
        <div className="rounded-2xl bg-[#E8EFE6] border border-emerald-900/15 p-4 space-y-2 animate-fade-in">
          <div className="flex items-center justify-between text-xs font-bold text-[#123C28]">
            <span>{progress.stage}</span>
            <span className="tabular-nums">{progress.percent}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-white overflow-hidden">
            <div
              className="h-full bg-[#123C28] transition-all duration-300"
              style={{ width: `${progress.percent}%` }}
            />
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3.5 text-xs text-rose-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Extracted Bill Telemetry Review Card */}
      {parsed && (
        <div className="rounded-2xl bg-[#F4F6F0] border border-emerald-900/20 p-5 space-y-4 animate-fade-in">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-emerald-900/10">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#123C28]" />
              <span className="text-sm font-bold text-[#123C28]">Extracted Bill Telemetry</span>
            </div>
            <button
              type="button"
              onClick={() => setParsed(null)}
              className="text-xs font-semibold text-emerald-800 hover:underline"
            >
              Upload another file
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-stone-600">
                Utility / Source
              </label>
              <input
                type="text"
                value={editProvider}
                onChange={(e) => setEditProvider(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white border border-stone-200 text-xs text-stone-800 font-semibold"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-stone-600">
                Billing Period
              </label>
              <input
                type="text"
                value={editPeriod}
                onChange={(e) => setEditPeriod(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white border border-stone-200 text-xs text-stone-800 font-semibold"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-stone-600">
                Grid Region Factor
              </label>
              <select
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value as RegionCode)}
                className="w-full px-3 py-2 rounded-xl bg-white border border-stone-200 text-xs text-stone-800 font-semibold"
              >
                <option value="IN">India CEA (0.716 kg/kWh)</option>
                <option value="GLOBAL">Global (0.440 kg/kWh)</option>
                <option value="US">US eGRID (0.386 kg/kWh)</option>
                <option value="EU">EU EEA (0.230 kg/kWh)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <TelemetryField
              icon={Zap}
              label="Active Energy (kWh / mo)"
              value={editKwh}
              onChange={setEditKwh}
              confidence={parsed.electricityKwh?.confidence}
              note={parsed.electricityKwh?.note}
              placeholder="e.g. 265"
            />
            <TelemetryField
              icon={Receipt}
              label="Total Bill Amount (₹ / $)"
              value={editBillAmt}
              onChange={setEditBillAmt}
              confidence={parsed.billAmount?.confidence}
              note={parsed.billAmount?.note}
              placeholder="e.g. 2140"
            />
            <TelemetryField
              icon={Fuel}
              label="Petrol Volume (Litres / mo)"
              value={editPetrolL}
              onChange={setEditPetrolL}
              confidence={parsed.petrolLiters?.confidence}
              note={parsed.petrolLiters?.note}
              placeholder="e.g. 42.5"
            />
            <TelemetryField
              icon={Flame}
              label="LPG Refills (14.2 kg / mo)"
              value={editLpgCyl}
              onChange={setEditLpgCyl}
              confidence={parsed.lpgCylinders?.confidence}
              note={parsed.lpgCylinders?.note}
              placeholder="e.g. 1"
            />
            {parsed.pngScm && (
              <TelemetryField
                icon={Flame}
                label="PNG Natural Gas (SCM / mo)"
                value={editPngScm}
                onChange={setEditPngScm}
                confidence={parsed.pngScm.confidence}
                note={parsed.pngScm.note}
              />
            )}
            {parsed.flightKm && (
              <TelemetryField
                icon={Plane}
                label="Flight Distance (km / yr)"
                value={editFlightKm}
                onChange={setEditFlightKm}
                confidence={parsed.flightKm.confidence}
                note={parsed.flightKm.note}
              />
            )}
          </div>

          {parsed.kvahIgnored && (
            <div className="text-[11px] text-[#123C28] bg-[#E8EFE6] border border-emerald-900/15 rounded-xl px-3 py-2">
              ✓ Distinguished active energy (<strong>{editKwh || parsed.electricityKwh?.value} kWh</strong>) from apparent energy (<strong>{parsed.kvahIgnored} kVAh</strong>).
            </div>
          )}

          <button
            type="button"
            disabled={applying}
            onClick={handleApply}
            className="w-full py-3 rounded-2xl bg-[#123C28] hover:bg-emerald-900 text-white font-bold text-sm shadow-lg flex items-center justify-center gap-2 transition-all"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-300" />
            <span>{applying ? 'Calibrating 3D Biome...' : 'Apply to Living Biome'}</span>
          </button>
        </div>
      )}
    </div>
  );

  if (isModal) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
        <div className="w-full max-w-2xl bg-[#F8F6F0] border border-emerald-950/15 rounded-3xl shadow-2xl p-6 sm:p-7 max-h-[92vh] overflow-y-auto">
          {inner}
        </div>
      </div>
    );
  }

  return <div className="bg-[#E8EFE6]/70 border border-emerald-900/15 rounded-3xl p-5">{inner}</div>;
};

interface TelemetryFieldProps {
  icon: React.ElementType;
  label: string;
  value: string;
  onChange: (v: string) => void;
  confidence?: ConfidenceLevel;
  note?: string;
  placeholder?: string;
}

const TelemetryField: React.FC<TelemetryFieldProps> = ({
  icon: Icon,
  label,
  value,
  onChange,
  confidence,
  note,
  placeholder,
}) => (
  <div className="rounded-xl bg-white border border-stone-200 p-3 space-y-1.5">
    <div className="flex items-center justify-between gap-2">
      <span className="text-[11px] font-bold text-[#123C28] flex items-center gap-1.5">
        <Icon className="w-3.5 h-3.5 text-emerald-700" />
        {label}
      </span>
      {confidence && (
        <span
          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${CONFIDENCE_STYLES[confidence]}`}
        >
          {confidence}
        </span>
      )}
    </div>
    <input
      type="number"
      step="any"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full px-2.5 py-1.5 rounded-lg bg-[#F4F6F0] border border-stone-200 text-xs font-bold text-stone-800 tabular-nums focus:outline-none focus:border-[#123C28]"
    />
    {note && <div className="text-[10px] text-stone-500">{note}</div>}
  </div>
);
