import Papa from 'papaparse';
import * as pdfjsLib from 'pdfjs-dist';
import { createWorker } from 'tesseract.js';

// Configure PDF.js worker using Vite asset URL resolution
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

export type ConfidenceLevel = 'high' | 'medium' | 'low';

export interface ExtractedField<T> {
  value: T;
  confidence: ConfidenceLevel;
  note?: string;
}

export interface ParsedBillData {
  fileName: string;
  fileType: 'pdf' | 'image' | 'csv' | 'json' | 'sample';
  detectedCategory:
    | 'electricity'
    | 'fuel'
    | 'lpg'
    | 'food_delivery'
    | 'shopping'
    | 'transit'
    | 'report'
    | 'mixed';
  utilityProvider?: ExtractedField<string>;
  billingPeriod?: ExtractedField<string>;
  electricityKwh?: ExtractedField<number>;
  billAmount?: ExtractedField<number>;
  kvahIgnored?: number;
  petrolLiters?: ExtractedField<number>;
  dieselLiters?: ExtractedField<number>;
  lpgCylinders?: ExtractedField<number>;
  pngScm?: ExtractedField<number>;
  flightKm?: ExtractedField<number>;
  deliveryOrdersCount?: ExtractedField<number>;
  clothingItemsCount?: ExtractedField<number>;
  cabTripKm?: ExtractedField<number>;
  metroTripKm?: ExtractedField<number>;
  detectedDietHint?: 'vegetarian' | 'mediumMeat' | 'highRedMeat';
  monthsMerged?: number;
  historicalRows?: { month: string; annualKg: number }[];
  rawTextPreview: string;
}

export interface ParseProgress {
  stage: string;
  percent: number;
}

const KNOWN_PROVIDERS = [
  'MSEDCL',
  'Mahavitaran',
  'BESCOM',
  'Tata Power',
  'Adani Electricity',
  'BSES Rajdhani',
  'BSES Yamuna',
  'BSES',
  'CESC',
  'TANGEDCO',
  'Torrent Power',
  'UHBVN',
  'DHBVN',
  'KSEB',
  'PG&E',
  'ConEdison',
  'Duke Energy',
  'Swiggy',
  'Zomato',
  'Blinkit',
  'Zepto',
  'Amazon',
  'Flipkart',
  'Myntra',
  'Ajio',
  'Uber',
  'Ola',
  'Rapido',
  'Delhi Metro',
  'Mumbai Metro',
  'IRCTC',
  'IndiGo',
  'Air India',
];

/**
 * Extracts active kWh (explicitly ignoring kVAh), provider, billing period,
 * petrol/diesel liters or gallons, LPG 14.2kg cylinders, and flight km from raw text.
 */
export function parseBillText(
  rawText: string,
  fileName: string,
  fileType: ParsedBillData['fileType']
): ParsedBillData {
  const cleanText = rawText.replace(/\r/g, ' ').replace(/\s+/g, ' ').trim();

  // 1. Utility provider detection
  let utilityProvider: ExtractedField<string> | undefined;
  for (const provider of KNOWN_PROVIDERS) {
    if (new RegExp(provider, 'i').test(cleanText)) {
      utilityProvider = {
        value: provider === 'Mahavitaran' ? 'MSEDCL (Mahavitaran)' : provider,
        confidence: 'high',
        note: 'Matched official utility header',
      };
      break;
    }
  }

  // 2. Billing period / month detection
  let billingPeriod: ExtractedField<string> | undefined;
  const periodMatch =
    cleanText.match(
      /(?:bill(?:ing)?\s*(?:period|month|cycle)|for\s+the\s+month\s+of)\s*[:\-]?\s*([A-Za-z]{3,9}\s*[-/]?\s*20\d{2}|\d{2}[\/\-]\d{2}[\/\-]20\d{2}\s*(?:to|-)\s*\d{2}[\/\-]\d{2}[\/\-]20\d{2})/i
    ) ||
    cleanText.match(/\b((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*[\s\-]+20\d{2})\b/i);

  if (periodMatch?.[1]) {
    billingPeriod = {
      value: periodMatch[1].trim(),
      confidence: 'high',
      note: 'Detected billing cycle',
    };
  }

  // 3. Detect kVAh so we can explicitly distinguish & ignore apparent energy
  let kvahIgnored: number | undefined;
  const kvahMatch = cleanText.match(/(\d+(?:[.,]\d+)?)\s*kVAh\b/i);
  if (kvahMatch?.[1]) {
    kvahIgnored = parseFloat(kvahMatch[1].replace(',', ''));
  }

  // 4. Active kWh / Units extraction (excluding kVAh)
  let electricityKwh: ExtractedField<number> | undefined;
  const kwhLabeledMatch = cleanText.match(
    /(?:active\s+energy|units\s+consumed|energy\s+consumed|total\s+kwh|billed\s+units|consumption)\s*[:\-]?\s*(\d+(?:[.,]\d+)?)\s*(?:kwh|units)?/i
  );
  const kwhDirectMatch = cleanText.match(/(\d+(?:[.,]\d+)?)\s*kWh\b/i);
  const unitsMatch = cleanText.match(/(\d+(?:[.,]\d+)?)\s*Units\b/i);

  if (kwhLabeledMatch?.[1]) {
    const val = parseFloat(kwhLabeledMatch[1].replace(',', ''));
    if (val > 0 && val < 50000) {
      electricityKwh = {
        value: val,
        confidence: 'high',
        note: kvahIgnored
          ? `Active kWh isolated (${kvahIgnored} kVAh apparent energy excluded)`
          : 'Matched active energy label',
      };
    }
  } else if (kwhDirectMatch?.[1]) {
    const val = parseFloat(kwhDirectMatch[1].replace(',', ''));
    if (val > 0 && val < 50000) {
      electricityKwh = {
        value: val,
        confidence: 'high',
        note: kvahIgnored
          ? `Active kWh isolated (${kvahIgnored} kVAh ignored)`
          : 'Matched kWh unit',
      };
    }
  } else if (unitsMatch?.[1]) {
    const val = parseFloat(unitsMatch[1].replace(',', ''));
    if (val > 0 && val < 50000) {
      electricityKwh = {
        value: val,
        confidence: 'medium',
        note: 'Matched generic "Units" reading',
      };
    }
  }

  // 5. Fuel receipts (Petrol / Diesel in Liters or Gallons)
  let petrolLiters: ExtractedField<number> | undefined;
  let dieselLiters: ExtractedField<number> | undefined;

  const petrolMatch =
    cleanText.match(/petrol[^0-9]{0,25}(\d+(?:[.,]\d+)?)\s*(?:l|ltr|ltrs|liter|liters|gal|gallons)\b/i) ||
    cleanText.match(/(\d+(?:[.,]\d+)?)\s*(?:l|ltr|ltrs|liter|liters)\s*(?:of\s+)?(?:petrol|ms|xp95)\b/i);
  if (petrolMatch?.[1]) {
    const raw = parseFloat(petrolMatch[1].replace(',', ''));
    const isGal = /\bgal/i.test(petrolMatch[0]);
    const liters = Math.round((isGal ? raw * 3.785 : raw) * 10) / 10;
    if (liters > 0 && liters < 5000) {
      petrolLiters = {
        value: liters,
        confidence: 'high',
        note: isGal ? 'Converted from gallons to liters' : 'Matched petrol volume',
      };
    }
  }

  const dieselMatch =
    cleanText.match(/diesel[^0-9]{0,25}(\d+(?:[.,]\d+)?)\s*(?:l|ltr|ltrs|liter|liters|gal|gallons)\b/i) ||
    cleanText.match(/(\d+(?:[.,]\d+)?)\s*(?:l|ltr|ltrs|liter|liters)\s*(?:of\s+)?diesel\b/i);
  if (dieselMatch?.[1]) {
    const raw = parseFloat(dieselMatch[1].replace(',', ''));
    const isGal = /\bgal/i.test(dieselMatch[0]);
    const liters = Math.round((isGal ? raw * 3.785 : raw) * 10) / 10;
    if (liters > 0 && liters < 5000) {
      dieselLiters = {
        value: liters,
        confidence: 'high',
        note: isGal ? 'Converted from gallons to liters' : 'Matched diesel volume',
      };
    }
  }

  // Generic fuel volume if receipt says IndianOil / HPCL / BPCL / Shell without "petrol" keyword
  if (!petrolLiters && !dieselLiters && /(?:indianoil|hpcl|bpcl|bharat\s*petroleum|shell|fuel\s*station)/i.test(cleanText)) {
    const volMatch = cleanText.match(/(?:qty|volume|vol)\s*[:\-]?\s*(\d+(?:[.,]\d+)?)\s*(?:l|ltr|ltrs|liters?)\b/i);
    if (volMatch?.[1]) {
      const liters = parseFloat(volMatch[1].replace(',', ''));
      if (liters > 0 && liters < 1000) {
        petrolLiters = {
          value: liters,
          confidence: 'medium',
          note: 'Inferred from fuel station volume',
        };
      }
    }
  }

  // 6. LPG 14.2 kg Domestic Cylinder detection
  let lpgCylinders: ExtractedField<number> | undefined;
  const lpgMatch =
    cleanText.match(/(?:lpg|indane|bharatgas|hp\s*gas)[^0-9]{0,30}14\.2\s*kg/i) ||
    cleanText.match(/(\d+(?:\.\d+)?)\s*(?:x\s*)?(?:14\.2\s*kg|lpg\s*cylinder)/i);
  if (lpgMatch) {
    const count = lpgMatch[1] ? parseFloat(lpgMatch[1]) : 1;
    lpgCylinders = {
      value: Math.min(10, Math.max(0.5, count)),
      confidence: 'high',
      note: '14.2 kg domestic LPG cylinder (~42.5 kg CO₂e each)',
    };
  }

  // 7. Bill Amount (INR ₹ / USD $)
  let billAmount: ExtractedField<number> | undefined;
  const amountMatch = cleanText.match(
    /(?:total\s*(?:bill\s*)?amount|amount\s*payable|net\s*payable|bill\s*total)\s*[:\-]?\s*(?:rs\.?|inr|₹|\$)?\s*(\d+(?:,\d+)*(?:\.\d+)?)/i
  );
  if (amountMatch?.[1]) {
    const val = parseFloat(amountMatch[1].replace(/,/g, ''));
    if (val > 0 && val < 500000) {
      billAmount = {
        value: val,
        confidence: 'high',
        note: 'Detected payable bill total',
      };
    }
  }

  // 8. Piped Natural Gas (PNG in SCM)
  let pngScm: ExtractedField<number> | undefined;
  const pngMatch = cleanText.match(/(\d+(?:[.,]\d+)?)\s*SCM\b/i);
  if (pngMatch?.[1]) {
    const val = parseFloat(pngMatch[1].replace(',', ''));
    if (val > 0 && val < 5000) {
      pngScm = {
        value: val,
        confidence: 'high',
        note: 'Piped Natural Gas (1.95 kg CO₂e/SCM)',
      };
    }
  }

  // 9. Flight / Cab / Metro distance
  let flightKm: ExtractedField<number> | undefined;
  const flightMatch = cleanText.match(/(?:flight|boarding|air\s*travel|indigo|air\s*india)[^0-9]{0,30}(\d+(?:[.,]\d+)?)\s*km\b/i);
  if (flightMatch?.[1]) {
    flightKm = {
      value: parseFloat(flightMatch[1].replace(',', '')),
      confidence: 'medium',
      note: 'Detected flight distance',
    };
  }

  // 10. Swiggy / Zomato / E-Commerce Deliveries & Diet Hint
  let deliveryOrdersCount: ExtractedField<number> | undefined;
  let detectedDietHint: ParsedBillData['detectedDietHint'] | undefined;
  const isFoodDelivery = /(?:swiggy|zomato|blinkit|zepto|instamart|order\s*id|delivery\s*fee|restaurant)/i.test(cleanText);
  const isShopping = /(?:amazon|flipkart|myntra|ajio|nykaa|tax\s*invoice|sold\s*by)/i.test(cleanText);

  const ordersMatch = cleanText.match(/(\d+)\s*(?:orders?|deliver(?:y|ies)|parcels?)\b/i);
  if (ordersMatch?.[1]) {
    deliveryOrdersCount = {
      value: Math.min(60, Math.max(1, parseInt(ordersMatch[1], 10))),
      confidence: 'high',
      note: 'Extracted parcel / delivery count',
    };
  } else if (isFoodDelivery || isShopping) {
    deliveryOrdersCount = {
      value: 1,
      confidence: 'high',
      note: isFoodDelivery ? 'Detected food delivery order' : 'Detected e-commerce parcel',
    };
  }

  if (isFoodDelivery) {
    if (/(?:mutton|beef|lamb|steak|pork)/i.test(cleanText)) {
      detectedDietHint = 'highRedMeat';
    } else if (/(?:chicken|biryani|fish|prawns|egg)/i.test(cleanText)) {
      detectedDietHint = 'mediumMeat';
    } else if (/(?:paneer|veg|vegan|dal|dosa|thali|salad)/i.test(cleanText)) {
      detectedDietHint = 'vegetarian';
    }
  }

  // 11. Clothing / Apparel Items (Myntra / Amazon / Flipkart)
  let clothingItemsCount: ExtractedField<number> | undefined;
  const apparelMatch = cleanText.match(/(\d+)\s*(?:x\s*)?(?:shirt|t-shirt|jeans|dress|kurta|shoes|sneakers|apparel|jacket|top)\b/i);
  if (apparelMatch?.[1]) {
    clothingItemsCount = {
      value: Math.min(30, Math.max(1, parseInt(apparelMatch[1], 10))),
      confidence: 'high',
      note: 'Detected apparel item(s)',
    };
  } else if (/(?:shirt|t-shirt|jeans|dress|kurta|shoes|sneakers|apparel|myntra)/i.test(cleanText)) {
    clothingItemsCount = {
      value: 1,
      confidence: 'medium',
      note: 'Inferred apparel purchase',
    };
  }

  // 12. Cab (Uber/Ola) & Metro/Train Trip Distance
  let cabTripKm: ExtractedField<number> | undefined;
  let metroTripKm: ExtractedField<number> | undefined;
  const distMatch = cleanText.match(/(\d+(?:[.,]\d+)?)\s*km\b/i);
  if (distMatch?.[1]) {
    const kmVal = parseFloat(distMatch[1].replace(',', ''));
    if (/(?:uber|ola|cab|taxi|auto)/i.test(cleanText)) {
      cabTripKm = {
        value: kmVal,
        confidence: 'high',
        note: 'Detected cab/ride-hailing trip distance',
      };
    } else if (/(?:metro|dmrc|rail|irctc|train)/i.test(cleanText)) {
      metroTripKm = {
        value: kmVal,
        confidence: 'high',
        note: 'Detected metro/rail trip distance',
      };
    }
  }

  const detectedTypes = [
    electricityKwh ? 'electricity' : null,
    petrolLiters || dieselLiters ? 'fuel' : null,
    lpgCylinders || pngScm ? 'lpg' : null,
    isFoodDelivery ? 'food_delivery' : null,
    isShopping || clothingItemsCount ? 'shopping' : null,
    cabTripKm || metroTripKm || flightKm ? 'transit' : null,
  ].filter(Boolean);

  const detectedCategory: ParsedBillData['detectedCategory'] =
    detectedTypes.length > 1
      ? 'mixed'
      : (detectedTypes[0] as ParsedBillData['detectedCategory']) || 'electricity';

  return {
    fileName,
    fileType,
    detectedCategory,
    utilityProvider,
    billingPeriod,
    electricityKwh,
    billAmount,
    kvahIgnored,
    petrolLiters,
    dieselLiters,
    lpgCylinders,
    pngScm,
    flightKm,
    deliveryOrdersCount,
    clothingItemsCount,
    cabTripKm,
    metroTripKm,
    detectedDietHint,
    rawTextPreview: cleanText.slice(0, 420),
  };
}

/**
 * Parses PDF, Image (PNG/JPG), CSV, or JSON files privately inside the browser.
 */
export async function parseUploadedDocument(
  file: File,
  onProgress: (p: ParseProgress) => void
): Promise<ParsedBillData> {
  const ext = file.name.split('.').pop()?.toLowerCase() || '';

  if (ext === 'csv') {
    onProgress({ stage: 'Parsing CSV emission log...', percent: 45 });
    const text = await file.text();
    const parsed = Papa.parse<Record<string, string>>(text, {
      header: true,
      skipEmptyLines: true,
    });
    return aggregateTabularRows(parsed.data, file.name, 'csv', onProgress);
  }

  if (ext === 'json') {
    onProgress({ stage: 'Reading JSON report...', percent: 50 });
    const text = await file.text();
    const json = JSON.parse(text);
    const rows: Record<string, unknown>[] = Array.isArray(json)
      ? json
      : Array.isArray(json.months)
      ? json.months
      : [json];
    return aggregateTabularRows(rows, file.name, 'json', onProgress);
  }

  if (ext === 'pdf') {
    onProgress({ stage: 'Reading PDF...', percent: 20 });
    const buffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
    let combinedText = '';
    const pageCount = Math.min(pdf.numPages, 5);

    for (let i = 1; i <= pageCount; i++) {
      onProgress({
        stage: `Extracting PDF page ${i}/${pageCount}...`,
        percent: 25 + Math.round((i / pageCount) * 45),
      });
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const strings = content.items
        .map((item) => ('str' in item ? item.str : ''))
        .join(' ');
      combinedText += ' ' + strings;
    }

    onProgress({ stage: 'Extracting kWh & Fuel Metrics...', percent: 85 });
    const result = parseBillText(combinedText, file.name, 'pdf');
    onProgress({ stage: 'Ready for Review', percent: 100 });
    return result;
  }

  // Image OCR (PNG / JPG / JPEG / WEBP)
  onProgress({ stage: 'Initializing browser OCR engine...', percent: 15 });
  const worker = await createWorker('eng', 1, {
    logger: (m) => {
      if (m.status === 'recognizing text') {
        onProgress({
          stage: 'Scanning bill image with OCR...',
          percent: Math.min(85, 25 + Math.round(m.progress * 60)),
        });
      }
    },
  });

  try {
    const { data } = await worker.recognize(file);
    onProgress({ stage: 'Extracting kWh & Fuel Metrics...', percent: 92 });
    const result = parseBillText(data.text || '', file.name, 'image');
    onProgress({ stage: 'Ready for Review', percent: 100 });
    return result;
  } finally {
    await worker.terminate();
  }
}

function aggregateTabularRows(
  rows: Record<string, unknown>[],
  fileName: string,
  fileType: 'csv' | 'json',
  onProgress: (p: ParseProgress) => void
): ParsedBillData {
  onProgress({ stage: 'Aggregating multi-month utility rows...', percent: 80 });

  let kwhSum = 0;
  let kwhCount = 0;
  let petrolSum = 0;
  let lpgSum = 0;
  let lpgCount = 0;
  let flightSum = 0;
  const historicalRows: { month: string; annualKg: number }[] = [];

  for (let idx = 0; idx < rows.length; idx++) {
    const row = rows[idx];
    const normalized: Record<string, number> = {};
    for (const [k, v] of Object.entries(row)) {
      const num = typeof v === 'number' ? v : parseFloat(String(v).replace(/[^0-9.\-]/g, ''));
      if (!isNaN(num)) normalized[k.toLowerCase()] = num;
    }

    const kwhVal =
      normalized.kwh ??
      normalized.electricity_kwh ??
      normalized.units ??
      normalized.active_kwh;
    if (typeof kwhVal === 'number' && kwhVal > 0) {
      kwhSum += kwhVal;
      kwhCount++;
    }

    const petrolVal = normalized.petrol_liters ?? normalized.petrol ?? normalized.fuel_liters;
    if (typeof petrolVal === 'number' && petrolVal > 0) petrolSum += petrolVal;

    const lpgVal = normalized.lpg_cylinders ?? normalized.lpg;
    if (typeof lpgVal === 'number' && lpgVal > 0) {
      lpgSum += lpgVal;
      lpgCount++;
    }

    const flightVal = normalized.flight_km ?? normalized.flights_km;
    if (typeof flightVal === 'number' && flightVal > 0) flightSum += flightVal;

    const explicitKg = normalized.totalannualkg ?? normalized.annual_kg ?? normalized.co2_kg;
    const estAnnualKg =
      explicitKg ??
      ((kwhVal || 0) * 12 * 0.716) / 3 +
        (petrolVal || 0) * 12 * 2.31 +
        ((lpgVal || 0) * 12 * 42.5) / 3 +
        1400;
    const monthLabel = String(row.month || row.date || row.period || `Month ${idx + 1}`);
    historicalRows.push({ month: monthLabel, annualKg: Math.round(estAnnualKg) });
  }

  onProgress({ stage: 'Calibrating 3D Biome...', percent: 100 });

  return {
    fileName,
    fileType,
    detectedCategory: 'report',
    billingPeriod: {
      value: `${Math.max(1, rows.length)} months merged`,
      confidence: 'high',
      note: 'Averaged & annualized from spreadsheet rows',
    },
    electricityKwh:
      kwhCount > 0
        ? {
            value: Math.round(kwhSum / kwhCount),
            confidence: 'high',
            note: `Monthly avg across ${kwhCount} billing rows`,
          }
        : undefined,
    petrolLiters:
      petrolSum > 0
        ? {
            value: Math.round((petrolSum / Math.max(1, rows.length)) * 10) / 10,
            confidence: 'high',
            note: 'Monthly avg fuel volume',
          }
        : undefined,
    lpgCylinders:
      lpgCount > 0
        ? {
            value: Math.round((lpgSum / lpgCount) * 10) / 10,
            confidence: 'high',
            note: 'Monthly avg 14.2 kg cylinders',
          }
        : undefined,
    flightKm:
      flightSum > 0
        ? {
            value: Math.round(flightSum),
            confidence: 'high',
            note: 'Total annual flight km',
          }
        : undefined,
    monthsMerged: rows.length,
    historicalRows,
    rawTextPreview: `Parsed ${rows.length} rows from ${fileName}.`,
  };
}

/**
 * Instant 1-click sample bill for demo/evaluation without needing a file.
 */
export function getSampleBillExtraction(): ParsedBillData {
  const sampleText =
    'MSEDCL MAHAVITARAN ELECTRICITY BILL | Billing Period: Oct 2026 | Total Bill Amount: Rs. 2,140 | Apparent Energy: 295 kVAh | Active Energy Consumed: 265 kWh | IndianOil Fuel Receipt: Petrol 42.5 Liters | Indane Domestic Refill: 1 x 14.2 kg LPG Cylinder';
  return parseBillText(sampleText, 'Sample_MSEDCL_Oct2026_&_Fuel.pdf', 'sample');
}
