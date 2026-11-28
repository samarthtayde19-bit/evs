import { jsPDF } from 'jspdf';
import {
  AuditMetadata,
  FootprintResults,
  UserChallengeProgress,
  UserFootprintInputs,
} from '../types';
import {
  calculateCarbonFootprint,
  computeOvershootMetrics,
  emissionFactors,
} from './calculator';
import { challengesList } from '../components/views/ChallengesView';

/** Attempts to capture the live Three.js WebGL canvas if present, or renders a crisp 2D biome fallback. */
function captureBiomeSnapshot(results: FootprintResults): string {
  try {
    const webglCanvas = document.querySelector('canvas');
    if (webglCanvas && webglCanvas.width > 0 && webglCanvas.height > 0) {
      const url = webglCanvas.toDataURL('image/png');
      if (url && url.length > 500) return url;
    }
  } catch {
    // Fallback to offscreen vector snapshot if preserveDrawingBuffer is off
  }

  const w = 640;
  const h = 300;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) return '';

  const isHealthy = results.ecoHealthFactor > 0.65;
  const isMod = results.ecoHealthFactor >= 0.4 && results.ecoHealthFactor <= 0.65;

  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, isHealthy ? '#38BDF8' : isMod ? '#94A3B8' : '#64748B');
  sky.addColorStop(1, isHealthy ? '#ECFDF5' : isMod ? '#FEF3C7' : '#E2E8F0');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = isHealthy ? '#FBBF24' : '#F59E0B';
  ctx.beginPath();
  ctx.arc(530, 68, 28, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isHealthy ? '#123C28' : isMod ? '#78350F' : '#475569';
  ctx.beginPath();
  ctx.moveTo(0, 215);
  ctx.quadraticCurveTo(180, 150, 360, 195);
  ctx.quadraticCurveTo(500, 225, w, 185);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = isHealthy ? '#0284C7' : isMod ? '#0D9488' : '#334155';
  ctx.beginPath();
  ctx.moveTo(240, h);
  ctx.quadraticCurveTo(320, 235, 395, 222);
  ctx.lineTo(465, h);
  ctx.closePath();
  ctx.fill();

  for (const tx of [95, 165, 235, 515, 575]) {
    ctx.fillStyle = '#5C4033';
    ctx.fillRect(tx - 5, 180, 10, 50);
    ctx.fillStyle = isHealthy ? '#10B981' : isMod ? '#D97706' : '#78350F';
    ctx.beginPath();
    ctx.arc(tx, 168, isHealthy ? 26 : 18, 0, Math.PI * 2);
    ctx.fill();
  }

  return c.toDataURL('image/png');
}

/**
 * Generates and downloads the multi-page EarthPulse Personal Carbon Audit & Sustainability Report (PDF).
 */
export function generateOfficialAuditPdf(
  inputs: UserFootprintInputs,
  results: FootprintResults,
  auditMeta: AuditMetadata
): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const regionCfg = emissionFactors.regions[inputs.region] || emissionFactors.regions.IN;
  const reportId = `EP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const dateStr = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  const { overshootDate, earthsRequired } = computeOvershootMetrics(results.totalAnnualKg);

  // ================= PAGE 1: COVER HEADER, SUMMARY, BIOME SNAPSHOT & BENCHMARKS =================
  doc.setFillColor(18, 60, 40); // #123C28 deep forest green
  doc.rect(0, 0, pageW, 40, 'F');

  doc.setTextColor(167, 243, 208);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('EARTHPULSE – LIVING BIOME  •  PERSONAL CARBON AUDIT REPORT', 16, 13);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.text('Personal Carbon Audit & Sustainability Report', 16, 23);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(
    `Audit ID: ${reportId}   |   Date Generated: ${dateStr}   |   Region: ${regionCfg.name} (${regionCfg.gridEmissionFactorKgPerKwh} kg CO2e/kWh)`,
    16,
    32
  );

  // Entity & Verification Badge Strip
  let y = 47;
  doc.setFillColor(244, 246, 240); // #F4F6F0 warm sage
  doc.setDrawColor(18, 60, 40);
  doc.roundedRect(16, y, pageW - 32, 20, 2.5, 2.5, 'FD');

  doc.setTextColor(18, 60, 40);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text(`Household / User: ${auditMeta.entityName || 'Personal Household'}`, 21, y + 7.5);

  const docSummary =
    auditMeta.verifiedDocuments && auditMeta.verifiedDocuments.length > 0
      ? auditMeta.verifiedDocuments
          .slice(0, 2)
          .map((d) => `${d.docType} (${d.provider}: ${d.summary})`)
          .join(' | ')
      : auditMeta.verifiedSources.slice(0, 2).join(', ');

  const badgeText =
    auditMeta.dataSourceMode === 'bill'
      ? `DATA VERIFICATION: Verified Utility Bill Inputs (${docSummary})`
      : auditMeta.dataSourceMode === 'hybrid'
      ? `DATA VERIFICATION: Hybrid (${docSummary})`
      : 'DATA VERIFICATION: Self-Reported Lifestyle Estimates';
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(55, 65, 81);
  doc.text(badgeText, 21, y + 14.5);

  // Section 2: Executive Ecological Summary & Living Biome Snapshot
  y = 75;
  doc.setTextColor(18, 60, 40);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('1. Executive Ecological Summary & 3D Living Biome Snapshot', 16, y);

  y += 5;
  const biomeImg = captureBiomeSnapshot(results);
  if (biomeImg) {
    doc.addImage(biomeImg, 'PNG', 16, y, 98, 46);
  }

  const kpiX = 119;
  const kpiW = pageW - 16 - kpiX;
  doc.setFillColor(18, 60, 40);
  doc.roundedRect(kpiX, y, kpiW, 22, 2.5, 2.5, 'F');
  doc.setTextColor(167, 243, 208);
  doc.setFontSize(8);
  doc.text('TOTAL ANNUAL FOOTPRINT', kpiX + 5, y + 7);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(15);
  doc.text(
    `${(results.totalAnnualKg / 1000).toFixed(2)} t (${results.totalAnnualKg.toLocaleString()} kg/yr)`,
    kpiX + 5,
    y + 16
  );

  doc.setFillColor(232, 239, 230);
  doc.setDrawColor(16, 185, 129);
  doc.roundedRect(kpiX, y + 24, kpiW, 22, 2.5, 2.5, 'FD');
  doc.setTextColor(18, 60, 40);
  doc.setFontSize(8);
  doc.text('MONTHLY / DAILY & ECORATING', kpiX + 5, y + 31);
  doc.setFontSize(11);
  doc.text(
    `${results.totalMonthlyKg.toFixed(0)} kg/mo • ${results.totalDailyKg.toFixed(1)} kg/day • ${results.rating}`,
    kpiX + 5,
    y + 39
  );

  // Overshoot & Earths Required Row
  y += 52;
  const halfW = (pageW - 36) / 2;
  doc.setFillColor(255, 251, 235);
  doc.setDrawColor(217, 119, 6);
  doc.roundedRect(16, y, halfW, 18, 2.5, 2.5, 'FD');
  doc.setTextColor(146, 64, 14);
  doc.setFontSize(8);
  doc.text('PERSONAL EARTH OVERSHOOT DATE (2,100 kg budget)', 21, y + 6.5);
  doc.setFontSize(11);
  doc.text(overshootDate, 21, y + 13.5);

  doc.setFillColor(232, 239, 230);
  doc.setDrawColor(18, 60, 40);
  doc.roundedRect(16 + halfW + 4, y, halfW, 18, 2.5, 2.5, 'FD');
  doc.setTextColor(18, 60, 40);
  doc.setFontSize(8);
  doc.text('PLANETARY BUDGET (EARTHS REQUIRED)', 21 + halfW + 4, y + 6.5);
  doc.setFontSize(11);
  doc.text(`${earthsRequired.toFixed(2)} Earths`, 21 + halfW + 4, y + 13.5);

  // Section 3: 6-Domain Breakdown & Benchmark Comparison
  y += 26;
  doc.setTextColor(18, 60, 40);
  doc.setFontSize(12);
  doc.text('2. 6-Domain Carbon Breakdown & Benchmarks', 16, y);
  y += 5;

  doc.setFillColor(18, 60, 40);
  doc.rect(16, y, pageW - 32, 7.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8.5);
  doc.text('EarthPulse Domain', 20, y + 5);
  doc.text('Annual (kg CO2e)', 105, y + 5);
  doc.text('Monthly (kg)', 145, y + 5);
  doc.text('Share', 178, y + 5);
  y += 7.5;

  const sortedCats = Object.values(results.categories).sort((a, b) => b.annualKg - a.annualKg);
  sortedCats.forEach((cat, idx) => {
    doc.setFillColor(idx % 2 === 0 ? 244 : 255, idx % 2 === 0 ? 246 : 255, idx % 2 === 0 ? 240 : 255);
    doc.rect(16, y, pageW - 32, 7, 'F');
    doc.setTextColor(31, 41, 55);
    doc.setFont('helvetica', 'normal');
    doc.text(cat.label, 20, y + 4.8);
    doc.text(`${cat.annualKg.toFixed(1)} kg`, 105, y + 4.8);
    doc.text(`${cat.monthlyKg.toFixed(1)} kg`, 145, y + 4.8);
    doc.text(`${cat.percentage}%`, 178, y + 4.8);
    y += 7;
  });

  // Benchmark Bars
  y += 7;
  const bmRows = [
    { label: 'Your Footprint', val: results.totalAnnualKg, col: [18, 60, 40] as [number, number, number] },
    { label: 'Paris Target', val: 2100, col: [16, 185, 129] as [number, number, number] },
    { label: 'India Average', val: 1950, col: [20, 184, 166] as [number, number, number] },
    { label: 'Global Average', val: 4700, col: [245, 158, 11] as [number, number, number] },
  ];
  const maxBm = Math.max(5500, results.totalAnnualKg);
  for (const b of bmRows) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(55, 65, 81);
    doc.text(b.label, 16, y + 3.5);
    doc.text(`${b.val.toLocaleString()} kg`, 54, y + 3.5);
    doc.setFillColor(232, 239, 230);
    doc.roundedRect(78, y + 0.5, pageW - 94, 4, 1.5, 1.5, 'F');
    doc.setFillColor(b.col[0], b.col[1], b.col[2]);
    doc.roundedRect(78, y + 0.5, Math.min(pageW - 94, ((pageW - 94) * b.val) / maxBm), 4, 1.5, 1.5, 'F');
    y += 7;
  }

  // ================= PAGE 2: EQUIVALENTS, WHAT-IF ROADMAP, CHALLENGES & CITATIONS =================
  doc.addPage();
  y = 18;

  // Section 4: Real-World Ecological Equivalents Panel
  doc.setTextColor(18, 60, 40);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('3. Real-World Ecological Equivalents', 16, y);
  y += 5;

  const eqCards = [
    { title: 'Trees Needed to Offset', val: `${Math.round(results.equivalents.treesNeededToOffset)} trees/yr`, sub: '21.77 kg CO2e/tree/yr (US EPA)' },
    { title: 'Petrol Car Distance', val: `${results.equivalents.iceCarKmEquivalent.toLocaleString()} km`, sub: '5.88 km per kg CO2e' },
    { title: 'Smartphone Charges', val: `${results.equivalents.smartphoneCharges.toLocaleString()} charges`, sub: '125 charges per kg CO2e' },
    { title: 'LED Bulb Hours', val: `${results.equivalents.ledBulbHours.toLocaleString()} hrs`, sub: '100 hours per kg CO2e' },
  ];
  const cardW = (pageW - 36) / 2;
  eqCards.forEach((eq, idx) => {
    const cx = idx % 2 === 0 ? 16 : 16 + cardW + 4;
    const cy = y + Math.floor(idx / 2) * 20;
    doc.setFillColor(244, 246, 240);
    doc.setDrawColor(167, 243, 208);
    doc.roundedRect(cx, cy, cardW, 17, 2, 2, 'FD');
    doc.setTextColor(18, 60, 40);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text(eq.title, cx + 4, cy + 5.5);
    doc.setFontSize(11);
    doc.text(eq.val, cx + 4, cy + 11.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(eq.sub, cx + 4, cy + 15.5);
  });

  // Section 5: Personalized What-If Reduction Roadmap & Active Challenges
  y += 48;
  doc.setTextColor(18, 60, 40);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('4. Personalized What-If Reduction Roadmap', 16, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(55, 65, 81);
  doc.text(
    `Top 2 Highest-Emitting Domains: 1) ${sortedCats[0].label} (${sortedCats[0].percentage}%)  &  2) ${sortedCats[1].label} (${sortedCats[1].percentage}%).`,
    16,
    y
  );
  y += 6;

  // Simulate 3 What-If scenarios directly using calculateCarbonFootprint
  const simSolar = JSON.parse(JSON.stringify(inputs)) as UserFootprintInputs;
  simSolar.home.hasRenewableEnergy = true;
  const resSolar = calculateCarbonFootprint(simSolar);

  const simMetro = JSON.parse(JSON.stringify(inputs)) as UserFootprintInputs;
  const halfCar = simMetro.transport.carPetrolKm * 0.5;
  simMetro.transport.carPetrolKm = Math.round(halfCar);
  simMetro.transport.metroTrainKm += Math.round(halfCar * 0.7);
  simMetro.transport.cycleKm += Math.round(halfCar * 0.3);
  const resMetro = calculateCarbonFootprint(simMetro);

  const simPlant = JSON.parse(JSON.stringify(inputs)) as UserFootprintInputs;
  simPlant.food.dietType = 'vegetarian';
  simPlant.food.foodWasteLevel = 'none';
  const resPlant = calculateCarbonFootprint(simPlant);

  const whatIfRows = [
    {
      title: 'Rooftop Solar (-65% Grid Load)',
      savedKg: Math.max(0, Math.round(results.totalAnnualKg - resSolar.totalAnnualKg)),
      newRating: resSolar.rating,
    },
    {
      title: 'Metro & Bicycle 50% Commute Swap',
      savedKg: Math.max(0, Math.round(results.totalAnnualKg - resMetro.totalAnnualKg)),
      newRating: resMetro.rating,
    },
    {
      title: 'Plant-Forward & Zero Food Scrap',
      savedKg: Math.max(0, Math.round(results.totalAnnualKg - resPlant.totalAnnualKg)),
      newRating: resPlant.rating,
    },
  ];

  for (const row of whatIfRows) {
    doc.setFillColor(232, 239, 230);
    doc.setDrawColor(18, 60, 40);
    doc.roundedRect(16, y, pageW - 32, 14, 2, 2, 'FD');
    doc.setTextColor(18, 60, 40);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text(row.title, 20, y + 6);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(55, 65, 81);
    doc.text(
      `Projected Reduction: -${row.savedKg.toLocaleString()} kg CO2e/yr  |  Projected EcoRating: ${row.newRating}`,
      20,
      y + 11.2
    );
    y += 17;
  }

  // Active Challenges from localStorage
  y += 6;
  doc.setTextColor(18, 60, 40);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('5. Active Sustainability Challenges (from Local Storage)', 16, y);
  y += 6;

  let activeChallengesText = 'No challenges started yet — visit the Challenges tab to begin a 7-Day or 30-Day streak.';
  try {
    const rawProg = localStorage.getItem('earthpulse_challenges_progress');
    if (rawProg) {
      const progMap = JSON.parse(rawProg) as Record<string, UserChallengeProgress>;
      const activeList = Object.values(progMap)
        .filter((p) => p.completedDays.length > 0)
        .map((p) => {
          const def = challengesList.find((c) => c.id === p.challengeId);
          return def ? `${def.title} (${p.completedDays.length}/${def.days} days)` : p.challengeId;
        });
      if (activeList.length > 0) {
        activeChallengesText = `Active / Completed: ${activeList.join('  •  ')}`;
      }
    }
  } catch {
    // safe fallback
  }

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(55, 65, 81);
  doc.text(activeChallengesText, 16, y, { maxWidth: pageW - 32 });

  // Section 6: Scientific Methodology & Citation Appendix
  y += 18;
  doc.setTextColor(18, 60, 40);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('6. Scientific Methodology & Citation Appendix', 16, y);
  y += 5;

  doc.setFillColor(244, 246, 240);
  doc.roundedRect(16, y, pageW - 32, 42, 2, 2, 'F');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(55, 65, 81);

  const citations = [
    '• India Central Electricity Authority (CEA): CO2 Baseline Database v19.0 (2023) — 0.716 kg CO2e/kWh.',
    '• UK DEFRA (2023): Passenger Transport, Rail, Aviation (incl. Radiative Forcing), and LPG (42.5 kg/14.2 kg cylinder).',
    '• IPCC AR6 Working Group III (2022) & Scarborough et al. (Nature Food): Dietary carbon intensities.',
    '• US EPA GHG Equivalencies Calculator: Tree sequestration (21.77 kg CO2/tree/yr), car km (5.88 km/kg), smartphone & LED factors.',
    '• The Shift Project & IEA: Digital streaming (0.036 kg/hr), video calls (0.055 kg/hr), and cloud/AI energy intensities.',
    '• Privacy Notice: This is a 100% client-side, privacy-first personal sustainability audit; no personal data leaves your device.',
  ];
  citations.forEach((line, idx) => {
    doc.text(line, 20, y + 6.5 + idx * 5.8, { maxWidth: pageW - 40 });
  });

  doc.save(`EarthPulse-Carbon-Audit-${reportId}.pdf`);
}
