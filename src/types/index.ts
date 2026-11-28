export type RegionCode = 'IN' | 'GLOBAL' | 'US' | 'UK' | 'EU';

export type Timeframe = 'daily' | 'weekly' | 'monthly';

export interface RegionInfo {
  name: string;
  currency: string;
  currencySymbol: string;
  avgElectricityCostPerKwh: number;
  gridEmissionFactorKgPerKwh: number;
  source: string;
}

export interface TransportInputs {
  walkKm: number;
  cycleKm: number;
  twoWheelerKm: number;
  electricTwoWheelerKm: number;
  autoRickshawKm: number;
  carPetrolKm: number;
  carDieselKm: number;
  carCNGKm: number;
  carEVKm: number;
  busKm: number;
  metroTrainKm: number;
  flightDomesticKm: number;
  flightInternationalKm: number;
}

export interface HomeInputs {
  electricityMode: 'kwh' | 'bill';
  electricityKwh: number;
  electricityBill: number;
  lpgCylindersPerMonth: number;
  pngGasScm: number;
  householdSize: number;
  hasRenewableEnergy: boolean;
}

export type DietType =
  | 'vegan'
  | 'vegetarian'
  | 'pescatarian'
  | 'lowMeat'
  | 'mediumMeat'
  | 'highRedMeat';

export type FoodWasteLevel = 'none' | 'low' | 'moderate' | 'high';

export interface FoodInputs {
  dietType: DietType;
  dairyLitersPerWeek: number;
  foodWasteLevel: FoodWasteLevel;
  localProduceRatio: number; // 0 to 1
}

export interface ShoppingInputs {
  clothingItemsPerMonth: number;
  electronicsSmallPerYear: number;
  electronicsLargePerYear: number;
  eCommerceDeliveriesPerMonth: number;
  secondHandRatio: number; // 0 to 1
}

export type RecyclingLevel = 'none' | 'some' | 'most' | 'all';

export interface WasteInputs {
  wasteGenerationLevel: 'minimal' | 'average' | 'high';
  recyclingLevel: RecyclingLevel;
  compostsOrganics: boolean;
}

export interface DigitalInputs {
  videoStreamingHoursPerDay: number;
  videoCallHoursPerDay: number;
  aiQueriesPerDay: number;
  cloudStorageGB: number;
}

export interface UserFootprintInputs {
  timeframe: Timeframe;
  region: RegionCode;
  transport: TransportInputs;
  home: HomeInputs;
  food: FoodInputs;
  shopping: ShoppingInputs;
  waste: WasteInputs;
  digital: DigitalInputs;
}

export interface CategoryBreakdown {
  category: string;
  label: string;
  annualKg: number;
  monthlyKg: number;
  dailyKg: number;
  percentage: number;
  color: string;
  iconName: string;
}

export interface ActivityEmissionItem {
  id: string;
  category: string;
  label: string;
  annualKg: number;
  description: string;
  citation: string;
}

export interface FootprintEquivalents {
  treesNeededToOffset: number;
  iceCarKmEquivalent: number;
  smartphoneCharges: number;
  ledBulbHours: number;
}

export interface FootprintBenchmarks {
  indiaAverageAnnualKg: number;
  globalAverageAnnualKg: number;
  parisTargetAnnualKg: number;
  selectedRegionAverageAnnualKg: number;
  comparisonToIndiaPercent: number;
  comparisonToGlobalPercent: number;
  comparisonToParisPercent: number;
}

export type EcoRating = 'Guardian' | 'Balanced' | 'Heavy' | 'Extreme';

export interface FootprintResults {
  totalAnnualKg: number;
  totalMonthlyKg: number;
  totalDailyKg: number;
  categories: {
    transport: CategoryBreakdown;
    home: CategoryBreakdown;
    food: CategoryBreakdown;
    shopping: CategoryBreakdown;
    waste: CategoryBreakdown;
    digital: CategoryBreakdown;
  };
  detailedActivities: ActivityEmissionItem[];
  equivalents: FootprintEquivalents;
  benchmarks: FootprintBenchmarks;
  rating: EcoRating;
  ratingScore: number; // 0 to 100 where 100 is ultra-green (<2.1t)
  ecoHealthFactor: number; // 0 (polluted/degraded) to 1 (pristine/thriving)
  plantStage: 'seedling' | 'sprout' | 'sapling' | 'tree' | 'forest';
}

export interface ReductionTip {
  id: string;
  category: string;
  title: string;
  description: string;
  potentialAnnualSavingKg: number;
  difficulty: 'Easy' | 'Moderate' | 'Ambitious';
  actionUrl?: string;
}

export interface EcoChallenge {
  id: string;
  title: string;
  days: 7 | 30;
  category: string;
  description: string;
  impactText: string;
  badgeName: string;
  badgeIcon: string;
}

export interface UserChallengeProgress {
  challengeId: string;
  startDate: string;
  completedDays: number[];
  isCompleted: boolean;
}

export interface StoredFootprintRecord {
  id: string;
  date: string;
  totalAnnualKg: number;
  rating: EcoRating;
  region: RegionCode;
  source?: 'bill' | 'manual' | 'csv';
}

export interface VerifiedDocumentRecord {
  id: string;
  fileName: string;
  docType:
    | 'Light Bill'
    | 'Fuel & LPG Receipt'
    | 'Swiggy / Food Delivery'
    | 'Shopping / E-Commerce'
    | 'Cab / Transit Receipt'
    | 'Trustable Emission Report';
  provider: string;
  billingPeriod: string;
  summary: string;
  estimatedAnnualKg?: number;
  trustBadge: 'Verified Utility' | 'OCR Scanned' | 'Multi-Month Audit' | 'Digital Receipt';
  addedAt: string;
}

export interface AuditMetadata {
  entityName: string;
  dataSourceMode: 'manual' | 'bill' | 'hybrid';
  verifiedSources: string[];
  lastBillingPeriod?: string;
  verifiedDocuments?: VerifiedDocumentRecord[];
}

export type QualityTier = 'high' | 'medium' | 'low' | 'lite';

export type TimeOfDay = 'day' | 'sunset' | 'night';

export type WeatherState = 'clear' | 'partlyCloudy' | 'hazy' | 'smoggy';

export interface BiomeVisualState {
  healthFactor: number; // 0 (polluted) to 1 (lush)
  skyState: 'sunny' | 'hazy' | 'smog';
  timeOfDay: TimeOfDay;
  qualityTier: QualityTier;
  soundEnabled: boolean;
  selectedCategoryIsland: string | null;
}
