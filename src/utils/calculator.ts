import emissionFactorsData from '../data/emissionFactors.json';
import {
  UserFootprintInputs,
  FootprintResults,
  FootprintEquivalents,
  FootprintBenchmarks,
  EcoRating,
  ReductionTip,
  ActivityEmissionItem,
} from '../types';

export const emissionFactors = emissionFactorsData;

export const defaultUserInputs: UserFootprintInputs = {
  timeframe: 'weekly',
  region: 'IN',
  transport: {
    walkKm: 5,
    cycleKm: 3,
    twoWheelerKm: 25,
    electricTwoWheelerKm: 0,
    autoRickshawKm: 10,
    carPetrolKm: 20,
    carDieselKm: 0,
    carCNGKm: 0,
    carEVKm: 0,
    busKm: 15,
    metroTrainKm: 20,
    flightDomesticKm: 1200, // typical annual domestic trip
    flightInternationalKm: 0,
  },
  home: {
    electricityMode: 'kwh',
    electricityKwh: 140, // per month
    electricityBill: 1050,
    lpgCylindersPerMonth: 0.8,
    pngGasScm: 0,
    householdSize: 3,
    hasRenewableEnergy: false,
  },
  food: {
    dietType: 'vegetarian',
    dairyLitersPerWeek: 3.5,
    foodWasteLevel: 'low',
    localProduceRatio: 0.4,
  },
  shopping: {
    clothingItemsPerMonth: 2,
    electronicsSmallPerYear: 1,
    electronicsLargePerYear: 0,
    eCommerceDeliveriesPerMonth: 4,
    secondHandRatio: 0.1,
  },
  waste: {
    wasteGenerationLevel: 'average',
    recyclingLevel: 'some',
    compostsOrganics: false,
  },
  digital: {
    videoStreamingHoursPerDay: 2,
    videoCallHoursPerDay: 1.5,
    aiQueriesPerDay: 20,
    cloudStorageGB: 50,
  },
};

export const quickEstimateProfiles: Record<string, Partial<UserFootprintInputs>> = {
  ecoChampion: {
    transport: {
      walkKm: 12,
      cycleKm: 15,
      twoWheelerKm: 0,
      electricTwoWheelerKm: 15,
      autoRickshawKm: 5,
      carPetrolKm: 0,
      carDieselKm: 0,
      carCNGKm: 0,
      carEVKm: 10,
      busKm: 25,
      metroTrainKm: 35,
      flightDomesticKm: 0,
      flightInternationalKm: 0,
    },
    home: {
      electricityMode: 'kwh',
      electricityKwh: 70,
      electricityBill: 500,
      lpgCylindersPerMonth: 0.4,
      pngGasScm: 0,
      householdSize: 4,
      hasRenewableEnergy: true,
    },
    food: {
      dietType: 'vegan',
      dairyLitersPerWeek: 0,
      foodWasteLevel: 'none',
      localProduceRatio: 0.8,
    },
    shopping: {
      clothingItemsPerMonth: 0.5,
      electronicsSmallPerYear: 0.2,
      electronicsLargePerYear: 0,
      eCommerceDeliveriesPerMonth: 1,
      secondHandRatio: 0.7,
    },
    waste: {
      wasteGenerationLevel: 'minimal',
      recyclingLevel: 'all',
      compostsOrganics: true,
    },
    digital: {
      videoStreamingHoursPerDay: 1,
      videoCallHoursPerDay: 1,
      aiQueriesPerDay: 10,
      cloudStorageGB: 15,
    },
  },
  averageUrban: defaultUserInputs,
  highCommuter: {
    transport: {
      walkKm: 2,
      cycleKm: 0,
      twoWheelerKm: 0,
      electricTwoWheelerKm: 0,
      autoRickshawKm: 0,
      carPetrolKm: 120,
      carDieselKm: 0,
      carCNGKm: 0,
      carEVKm: 0,
      busKm: 0,
      metroTrainKm: 0,
      flightDomesticKm: 4500,
      flightInternationalKm: 6000,
    },
    home: {
      electricityMode: 'kwh',
      electricityKwh: 450,
      electricityBill: 3500,
      lpgCylindersPerMonth: 1.5,
      pngGasScm: 0,
      householdSize: 2,
      hasRenewableEnergy: false,
    },
    food: {
      dietType: 'highRedMeat',
      dairyLitersPerWeek: 7,
      foodWasteLevel: 'high',
      localProduceRatio: 0.1,
    },
    shopping: {
      clothingItemsPerMonth: 6,
      electronicsSmallPerYear: 3,
      electronicsLargePerYear: 1,
      eCommerceDeliveriesPerMonth: 14,
      secondHandRatio: 0,
    },
    waste: {
      wasteGenerationLevel: 'high',
      recyclingLevel: 'none',
      compostsOrganics: false,
    },
    digital: {
      videoStreamingHoursPerDay: 5,
      videoCallHoursPerDay: 4,
      aiQueriesPerDay: 100,
      cloudStorageGB: 500,
    },
  },
};

/**
 * Calculates complete annual, monthly, daily carbon emissions and real-world equivalents.
 */
export function calculateCarbonFootprint(inputs: UserFootprintInputs): FootprintResults {
  const { region, timeframe, transport, home, food, shopping, waste, digital } = inputs;
  const regionConfig = emissionFactors.regions[region] || emissionFactors.regions.IN;
  const gridFactor = regionConfig.gridEmissionFactorKgPerKwh;

  const timeMultiplier = timeframe === 'daily' ? 365 : timeframe === 'weekly' ? 52 : 12;

  const detailedActivities: ActivityEmissionItem[] = [];

  // 1. TRANSPORT CALCULATION
  const modes = emissionFactors.categories.transport.modes;
  const transportActivities: { id: keyof typeof transport; label: string; factor: number; isAnnual?: boolean }[] = [
    { id: 'walkKm', label: 'Walking', factor: modes.walk.factorKgPerKm },
    { id: 'cycleKm', label: 'Bicycle', factor: modes.cycle.factorKgPerKm },
    { id: 'twoWheelerKm', label: 'Motorbike / Scooter', factor: modes.twoWheeler.factorKgPerKm },
    { id: 'electricTwoWheelerKm', label: 'Electric Two-Wheeler', factor: modes.electricTwoWheeler.factorKgPerKm },
    { id: 'autoRickshawKm', label: 'Auto-Rickshaw', factor: modes.autoRickshaw.factorKgPerKm },
    { id: 'carPetrolKm', label: 'Petrol Car', factor: modes.carPetrol.factorKgPerKm },
    { id: 'carDieselKm', label: 'Diesel Car', factor: modes.carDiesel.factorKgPerKm },
    { id: 'carCNGKm', label: 'CNG Car', factor: modes.carCNG.factorKgPerKm },
    { id: 'carEVKm', label: 'Electric Car (EV)', factor: modes.carEV.factorKgPerKm },
    { id: 'busKm', label: 'Public Bus', factor: modes.bus.factorKgPerKm },
    { id: 'metroTrainKm', label: 'Metro / Train', factor: modes.metroTrain.factorKgPerKm },
    { id: 'flightDomesticKm', label: 'Domestic Flights', factor: modes.flightDomestic.factorKgPerKm, isAnnual: true },
    { id: 'flightInternationalKm', label: 'International Flights', factor: modes.flightInternational.factorKgPerKm, isAnnual: true },
  ];

  let transportAnnualKg = 0;
  for (const item of transportActivities) {
    const rawVal = transport[item.id] || 0;
    // Flights are entered as annual totals, other commutes scale by timeframe
    const annualKm = item.isAnnual ? rawVal : rawVal * timeMultiplier;
    const kg = annualKm * item.factor;
    transportAnnualKg += kg;

    if (kg > 0.1) {
      detailedActivities.push({
        id: `transport-${item.id}`,
        category: 'transport',
        label: item.label,
        annualKg: Math.round(kg * 10) / 10,
        description: `${Math.round(annualKm)} km/yr @ ${item.factor} kg CO2e/km`,
        citation: 'UK DEFRA 2023 / ARAI India',
      });
    }
  }

  // 2. HOME ENERGY CALCULATION
  const household = Math.max(1, home.householdSize);
  let rawMonthlyKwh = home.electricityKwh;
  if (home.electricityMode === 'bill') {
    rawMonthlyKwh = home.electricityBill / Math.max(0.01, regionConfig.avgElectricityCostPerKwh);
  }
  const annualHouseholdKwh = rawMonthlyKwh * 12;
  const individualAnnualKwh = annualHouseholdKwh / household;
  const renewableDiscount = home.hasRenewableEnergy ? 0.35 : 1.0; // 65% reduction if solar
  const electricityAnnualKg = individualAnnualKwh * gridFactor * renewableDiscount;

  const lpgAnnualKg = ((home.lpgCylindersPerMonth * 12) / household) * emissionFactors.categories.home.fuels.lpgCylinder.factorKgPerCylinder;
  const pngAnnualKg = ((home.pngGasScm * 12) / household) * emissionFactors.categories.home.fuels.pngGas.factorKgPerScm;

  const homeAnnualKg = electricityAnnualKg + lpgAnnualKg + pngAnnualKg;

  detailedActivities.push({
    id: 'home-electricity',
    category: 'home',
    label: `Grid Electricity (${regionConfig.name})`,
    annualKg: Math.round(electricityAnnualKg * 10) / 10,
    description: `${Math.round(individualAnnualKwh)} kWh/person/yr (${home.hasRenewableEnergy ? 'Rooftop Solar active' : 'Grid mix'})`,
    citation: regionConfig.source,
  });

  if (lpgAnnualKg > 0.5) {
    detailedActivities.push({
      id: 'home-lpg',
      category: 'home',
      label: 'LPG Cooking Gas',
      annualKg: Math.round(lpgAnnualKg * 10) / 10,
      description: `${(home.lpgCylindersPerMonth * 12 / household).toFixed(1)} cylinders/person/yr`,
      citation: 'DEFRA 2023 LPG factor',
    });
  }

  if (pngAnnualKg > 0.5) {
    detailedActivities.push({
      id: 'home-png',
      category: 'home',
      label: 'Piped Natural Gas (PNG)',
      annualKg: Math.round(pngAnnualKg * 10) / 10,
      description: `${Math.round((home.pngGasScm * 12) / household)} SCM/person/yr`,
      citation: 'PPAC India & DEFRA',
    });
  }

  // 3. FOOD CALCULATION
  const dietFactor = emissionFactors.categories.food.diets[food.dietType]?.factorKgPerDay || 3.81;
  const foodWasteObj = emissionFactors.categories.food.extras.foodWasteLevel[food.foodWasteLevel] || { multiplier: 1.0 };
  const wasteMultiplier = foodWasteObj.multiplier;
  const localProduceBonus = 1 - (Math.min(1, Math.max(0, food.localProduceRatio)) * 0.12);

  const baseDietAnnualKg = dietFactor * 365 * wasteMultiplier * localProduceBonus;
  const dairyAnnualKg = (food.dairyLitersPerWeek * 52) * emissionFactors.categories.food.extras.dairyLitersPerWeek.factorKgPerLiter;
  const foodAnnualKg = baseDietAnnualKg + dairyAnnualKg;

  detailedActivities.push({
    id: 'food-diet',
    category: 'food',
    label: `Diet: ${food.dietType.charAt(0).toUpperCase() + food.dietType.slice(1)}`,
    annualKg: Math.round(baseDietAnnualKg * 10) / 10,
    description: `${dietFactor} kg CO2e/day baseline with ${food.foodWasteLevel} waste multiplier`,
    citation: 'IPCC AR6 WG3 / Nature Food (Scarborough et al.)',
  });

  if (dairyAnnualKg > 0.5) {
    detailedActivities.push({
      id: 'food-dairy',
      category: 'food',
      label: 'Dairy & Milk Consumption',
      annualKg: Math.round(dairyAnnualKg * 10) / 10,
      description: `${(food.dairyLitersPerWeek * 52).toFixed(0)} liters/yr`,
      citation: 'FAO / IDF World Dairy Federation',
    });
  }

  // 4. SHOPPING & CONSUMPTION
  const secondHandDiscount = 1 - (Math.min(1, Math.max(0, shopping.secondHandRatio)) * 0.70);
  const clothingAnnualKg = (shopping.clothingItemsPerMonth * 12) * emissionFactors.categories.shopping.items.clothingItem.factorKgPerItem * secondHandDiscount;
  const smallElectronicsAnnualKg = shopping.electronicsSmallPerYear * emissionFactors.categories.shopping.items.electronicsSmall.factorKgPerItem;
  const largeElectronicsAnnualKg = shopping.electronicsLargePerYear * emissionFactors.categories.shopping.items.electronicsLarge.factorKgPerItem;
  const eCommerceAnnualKg = (shopping.eCommerceDeliveriesPerMonth * 12) * emissionFactors.categories.shopping.items.eCommerceDelivery.factorKgPerPackage;

  const shoppingAnnualKg = clothingAnnualKg + smallElectronicsAnnualKg + largeElectronicsAnnualKg + eCommerceAnnualKg;

  detailedActivities.push({
    id: 'shopping-clothing',
    category: 'shopping',
    label: 'Clothing & Apparel',
    annualKg: Math.round(clothingAnnualKg * 10) / 10,
    description: `${Math.round(shopping.clothingItemsPerMonth * 12)} items/yr (${Math.round(shopping.secondHandRatio * 100)}% pre-loved)`,
    citation: 'WRAP & Ellen MacArthur Foundation',
  });

  if (smallElectronicsAnnualKg + largeElectronicsAnnualKg > 0.5) {
    detailedActivities.push({
      id: 'shopping-electronics',
      category: 'shopping',
      label: 'Consumer Electronics',
      annualKg: Math.round((smallElectronicsAnnualKg + largeElectronicsAnnualKg) * 10) / 10,
      description: `${shopping.electronicsSmallPerYear} small + ${shopping.electronicsLargePerYear} large devices`,
      citation: 'Apple & Dell Environmental Product Reports',
    });
  }

  if (eCommerceAnnualKg > 0.5) {
    detailedActivities.push({
      id: 'shopping-ecommerce',
      category: 'shopping',
      label: 'e-Commerce & Last-Mile Parcels',
      annualKg: Math.round(eCommerceAnnualKg * 10) / 10,
      description: `${Math.round(shopping.eCommerceDeliveriesPerMonth * 12)} deliveries/yr`,
      citation: 'World Economic Forum Last-Mile Study',
    });
  }

  // 5. WASTE & CIRCULARITY
  const wasteGenFactor = waste.wasteGenerationLevel === 'minimal' ? 0.65 : waste.wasteGenerationLevel === 'high' ? 1.45 : 1.0;
  const annualWasteKg = emissionFactors.categories.waste.intensity.kgWastePerPersonPerDay * 365 * wasteGenFactor;
  const recycleMultiplier = emissionFactors.categories.waste.recyclingRateMultipliers[waste.recyclingLevel] || 0.82;
  const compostDiscount = waste.compostsOrganics ? (1 - emissionFactors.categories.waste.compostingDiscountPct) : 1.0;
  const wasteAnnualKg = annualWasteKg * emissionFactors.categories.waste.intensity.baseFactorKgPerKgWaste * recycleMultiplier * compostDiscount;

  detailedActivities.push({
    id: 'waste-municipal',
    category: 'waste',
    label: 'Household Waste & Landfill Methane',
    annualKg: Math.round(wasteAnnualKg * 10) / 10,
    description: `${Math.round(annualWasteKg)} kg waste/yr with ${waste.recyclingLevel} recycling`,
    citation: 'World Bank "What a Waste 2.0" & IPCC Waste',
  });

  // 6. DIGITAL LIFE & CLOUD
  const digitalCfg = emissionFactors.categories.digital.activities;
  const streamingAnnualKg = (digital.videoStreamingHoursPerDay * 365) * digitalCfg.videoStreamingHours.factorKgPerHour;
  const videoCallsAnnualKg = (digital.videoCallHoursPerDay * 365) * digitalCfg.videoCallHours.factorKgPerHour;
  const aiAnnualKg = ((digital.aiQueriesPerDay * 365) / 50) * digitalCfg.aiQueriesCount.factorKgPer50Queries;
  const cloudAnnualKg = (digital.cloudStorageGB / 100) * digitalCfg.cloudStorageGigabytes.factorKgPer100GBPerYear;

  const digitalAnnualKg = streamingAnnualKg + videoCallsAnnualKg + aiAnnualKg + cloudAnnualKg;

  detailedActivities.push({
    id: 'digital-streaming-calls',
    category: 'digital',
    label: 'Streaming & Video Conferencing',
    annualKg: Math.round((streamingAnnualKg + videoCallsAnnualKg) * 10) / 10,
    description: `${digital.videoStreamingHoursPerDay}h stream + ${digital.videoCallHoursPerDay}h calls daily`,
    citation: 'IEA Digital Economy / The Shift Project',
  });

  detailedActivities.push({
    id: 'digital-ai-cloud',
    category: 'digital',
    label: 'Cloud Computing & Generative AI',
    annualKg: Math.round((aiAnnualKg + cloudAnnualKg) * 10) / 10,
    description: `${digital.aiQueriesPerDay} AI queries/day & ${digital.cloudStorageGB} GB storage`,
    citation: 'de Vries (Joule 2023) / Luccioni et al.',
  });

  // TOTALS
  const totalAnnualKg = transportAnnualKg + homeAnnualKg + foodAnnualKg + shoppingAnnualKg + wasteAnnualKg + digitalAnnualKg;
  const totalMonthlyKg = totalAnnualKg / 12;
  const totalDailyKg = totalAnnualKg / 365;

  const categories = {
    transport: {
      category: 'transport',
      label: 'Transport & Mobility',
      annualKg: Math.round(transportAnnualKg * 10) / 10,
      monthlyKg: Math.round((transportAnnualKg / 12) * 10) / 10,
      dailyKg: Math.round((transportAnnualKg / 365) * 100) / 100,
      percentage: Math.round((transportAnnualKg / Math.max(1, totalAnnualKg)) * 100),
      color: '#3B82F6', // Sky blue
      iconName: 'Car',
    },
    home: {
      category: 'home',
      label: 'Home Energy',
      annualKg: Math.round(homeAnnualKg * 10) / 10,
      monthlyKg: Math.round((homeAnnualKg / 12) * 10) / 10,
      dailyKg: Math.round((homeAnnualKg / 365) * 100) / 100,
      percentage: Math.round((homeAnnualKg / Math.max(1, totalAnnualKg)) * 100),
      color: '#F59E0B', // Amber
      iconName: 'Home',
    },
    food: {
      category: 'food',
      label: 'Food & Diet',
      annualKg: Math.round(foodAnnualKg * 10) / 10,
      monthlyKg: Math.round((foodAnnualKg / 12) * 10) / 10,
      dailyKg: Math.round((foodAnnualKg / 365) * 100) / 100,
      percentage: Math.round((foodAnnualKg / Math.max(1, totalAnnualKg)) * 100),
      color: '#10B981', // Emerald
      iconName: 'Utensils',
    },
    shopping: {
      category: 'shopping',
      label: 'Shopping & Goods',
      annualKg: Math.round(shoppingAnnualKg * 10) / 10,
      monthlyKg: Math.round((shoppingAnnualKg / 12) * 10) / 10,
      dailyKg: Math.round((shoppingAnnualKg / 365) * 100) / 100,
      percentage: Math.round((shoppingAnnualKg / Math.max(1, totalAnnualKg)) * 100),
      color: '#8B5CF6', // Purple
      iconName: 'ShoppingBag',
    },
    waste: {
      category: 'waste',
      label: 'Waste & Circularity',
      annualKg: Math.round(wasteAnnualKg * 10) / 10,
      monthlyKg: Math.round((wasteAnnualKg / 12) * 10) / 10,
      dailyKg: Math.round((wasteAnnualKg / 365) * 100) / 100,
      percentage: Math.round((wasteAnnualKg / Math.max(1, totalAnnualKg)) * 100),
      color: '#14B8A6', // Teal
      iconName: 'Recycle',
    },
    digital: {
      category: 'digital',
      label: 'Digital & Cloud',
      annualKg: Math.round(digitalAnnualKg * 10) / 10,
      monthlyKg: Math.round((digitalAnnualKg / 12) * 10) / 10,
      dailyKg: Math.round((digitalAnnualKg / 365) * 100) / 100,
      percentage: Math.round((digitalAnnualKg / Math.max(1, totalAnnualKg)) * 100),
      color: '#6366F1', // Indigo
      iconName: 'Wifi',
    },
  };

  // EQUIVALENTS
  const eq = emissionFactors.equivalents;
  const equivalents: FootprintEquivalents = {
    treesNeededToOffset: Math.round((totalAnnualKg / eq.treeAbsorptionAnnualKg) * 10) / 10,
    iceCarKmEquivalent: Math.round(totalAnnualKg * eq.iceCarKmPerKg),
    smartphoneCharges: Math.round(totalAnnualKg * eq.smartphoneChargesPerKg),
    ledBulbHours: Math.round(totalAnnualKg * eq.ledBulbHoursPerKg),
  };

  // BENCHMARKS
  const bm = emissionFactors.benchmarks;
  const benchmarks: FootprintBenchmarks = {
    indiaAverageAnnualKg: bm.indiaAverageAnnualKg,
    globalAverageAnnualKg: bm.globalAverageAnnualKg,
    parisTargetAnnualKg: bm.parisTargetAnnualKg,
    selectedRegionAverageAnnualKg: region === 'US' ? bm.usAverageAnnualKg : region === 'UK' ? bm.ukAverageAnnualKg : region === 'EU' ? bm.euAverageAnnualKg : bm.indiaAverageAnnualKg,
    comparisonToIndiaPercent: Math.round(((totalAnnualKg - bm.indiaAverageAnnualKg) / bm.indiaAverageAnnualKg) * 100),
    comparisonToGlobalPercent: Math.round(((totalAnnualKg - bm.globalAverageAnnualKg) / bm.globalAverageAnnualKg) * 100),
    comparisonToParisPercent: Math.round(((totalAnnualKg - bm.parisTargetAnnualKg) / bm.parisTargetAnnualKg) * 100),
  };

  // RATING & 3D HEALTH FACTOR
  let rating: EcoRating = 'Guardian';
  let ratingScore = 100;
  let ecoHealthFactor = 1.0;
  let plantStage: FootprintResults['plantStage'] = 'forest';

  if (totalAnnualKg <= bm.parisTargetAnnualKg) {
    rating = 'Guardian';
    // Score 85 to 100
    ratingScore = Math.min(100, Math.round(85 + (1 - totalAnnualKg / bm.parisTargetAnnualKg) * 15));
    ecoHealthFactor = 0.85 + (0.15 * (1 - totalAnnualKg / bm.parisTargetAnnualKg));
    plantStage = 'forest';
  } else if (totalAnnualKg <= bm.globalAverageAnnualKg) {
    rating = 'Balanced';
    const progress = (totalAnnualKg - bm.parisTargetAnnualKg) / (bm.globalAverageAnnualKg - bm.parisTargetAnnualKg);
    ratingScore = Math.round(85 - progress * 25); // 60 to 85
    ecoHealthFactor = 0.85 - progress * 0.35; // 0.50 to 0.85
    plantStage = ecoHealthFactor > 0.7 ? 'tree' : 'sapling';
  } else if (totalAnnualKg <= 9000) {
    rating = 'Heavy';
    const progress = (totalAnnualKg - bm.globalAverageAnnualKg) / (9000 - bm.globalAverageAnnualKg);
    ratingScore = Math.round(60 - progress * 30); // 30 to 60
    ecoHealthFactor = 0.50 - progress * 0.30; // 0.20 to 0.50
    plantStage = 'sprout';
  } else {
    rating = 'Extreme';
    const progress = Math.min(1, (totalAnnualKg - 9000) / 10000);
    ratingScore = Math.max(10, Math.round(30 - progress * 20)); // 10 to 30
    ecoHealthFactor = Math.max(0.05, 0.20 - progress * 0.15); // 0.05 to 0.20
    plantStage = 'seedling';
  }

  return {
    totalAnnualKg: Math.round(totalAnnualKg * 10) / 10,
    totalMonthlyKg: Math.round(totalMonthlyKg * 10) / 10,
    totalDailyKg: Math.round(totalDailyKg * 100) / 100,
    categories,
    detailedActivities: detailedActivities.sort((a, b) => b.annualKg - a.annualKg),
    equivalents,
    benchmarks,
    rating,
    ratingScore,
    ecoHealthFactor: Math.max(0.05, Math.min(1, ecoHealthFactor)),
    plantStage,
  };
}

/**
 * Generates actionable, personalized emission reduction tips ranked by potential CO2e saved.
 */
export function generatePersonalizedTips(inputs: UserFootprintInputs, results: FootprintResults): ReductionTip[] {
  const tips: ReductionTip[] = [];

  // Transport tips
  if (inputs.transport.carPetrolKm > 10 || inputs.transport.carDieselKm > 10) {
    const weeklyKm = inputs.transport.carPetrolKm + inputs.transport.carDieselKm;
    const saving = Math.round(weeklyKm * 52 * 0.12); // Switching half or taking metro/EV
    tips.push({
      id: 'transit-shift',
      category: 'transport',
      title: 'Shift 2 commute days to Metro or Bus',
      description: 'Replacing two single-occupancy petrol drives with electric rail or metro significantly cuts city smog.',
      potentialAnnualSavingKg: saving,
      difficulty: 'Easy',
    });
  }

  if (inputs.transport.flightDomesticKm > 500) {
    tips.push({
      id: 'rail-for-short-flights',
      category: 'transport',
      title: 'Swap 1 short flight with Vande Bharat / Express Train',
      description: 'Electric trains produce up to 88% lower emissions per passenger-km compared to domestic aviation.',
      potentialAnnualSavingKg: Math.round(inputs.transport.flightDomesticKm * 0.18),
      difficulty: 'Moderate',
    });
  }

  // Home energy tips
  if (!inputs.home.hasRenewableEnergy && results.categories.home.annualKg > 400) {
    tips.push({
      id: 'solar-rooftop',
      category: 'home',
      title: 'Adopt Rooftop Solar or Green Power Tariff',
      description: 'In India and sunshine-rich zones, residential solar cuts home electricity emissions by up to 65%.',
      potentialAnnualSavingKg: Math.round(results.categories.home.annualKg * 0.65),
      difficulty: 'Ambitious',
    });
  }

  if (inputs.home.electricityKwh > 100) {
    tips.push({
      id: 'ac-thermostat-tuning',
      category: 'home',
      title: 'Set AC to 24°C instead of 18-20°C',
      description: 'BEE India studies prove each 1°C increase saves 6% power consumption and eases grid strain.',
      potentialAnnualSavingKg: Math.round(results.categories.home.annualKg * 0.18),
      difficulty: 'Easy',
    });
  }

  // Food tips
  if (inputs.food.dietType === 'highRedMeat' || inputs.food.dietType === 'mediumMeat') {
    tips.push({
      id: 'meatless-days',
      category: 'food',
      title: 'Embrace "Plant-Powered" 3 days a week',
      description: 'Replacing red meat with lentils, paneer, tofu, or seasonal vegetables saves immense water and emissions.',
      potentialAnnualSavingKg: 520,
      difficulty: 'Moderate',
    });
  }

  if (inputs.food.foodWasteLevel === 'moderate' || inputs.food.foodWasteLevel === 'high') {
    tips.push({
      id: 'zero-food-waste',
      category: 'food',
      title: 'Batch meal planning & fridge management',
      description: 'Halving your kitchen food waste prevents organic rot from producing potent landfill methane.',
      potentialAnnualSavingKg: 180,
      difficulty: 'Easy',
    });
  }

  // Shopping tips
  if (inputs.shopping.clothingItemsPerMonth >= 2) {
    tips.push({
      id: 'capsule-wardrobe',
      category: 'shopping',
      title: '30-Day Fast Fashion Freeze',
      description: 'Wearing clothes twice as long and choosing vintage/thrift cuts fashion emissions by 44%.',
      potentialAnnualSavingKg: Math.round(inputs.shopping.clothingItemsPerMonth * 12 * 10),
      difficulty: 'Moderate',
    });
  }

  // Waste tips
  if (!inputs.waste.compostsOrganics) {
    tips.push({
      id: 'balcony-compost',
      category: 'waste',
      title: 'Start aerobic kitchen composting',
      description: 'Turns wet food scraps into nutrient-rich black gold for potted plants while eliminating landfill methane.',
      potentialAnnualSavingKg: 65,
      difficulty: 'Easy',
    });
  }

  // Digital tips
  if (inputs.digital.videoStreamingHoursPerDay > 3) {
    tips.push({
      id: 'streaming-resolution',
      category: 'digital',
      title: 'Stream in 1080p instead of 4K for background shows',
      description: '4K video consumes 4x more data transmission energy across networks than crystal-clear Full HD.',
      potentialAnnualSavingKg: 40,
      difficulty: 'Easy',
    });
  }

  return tips.sort((a, b) => b.potentialAnnualSavingKg - a.potentialAnnualSavingKg);
}

/**
 * Computes Personal Earth Overshoot Date and Earths Required against the 2,100 kg Paris target.
 */
export function computeOvershootMetrics(totalAnnualKg: number): {
  overshootDate: string;
  earthsRequired: number;
} {
  const parisBudgetKg = 2100;
  const earthsRequired = Math.max(0.1, Math.round((totalAnnualKg / parisBudgetKg) * 100) / 100);
  if (totalAnnualKg <= parisBudgetKg) {
    return { overshootDate: 'No Overshoot (Within Paris 1.5°C Budget)', earthsRequired };
  }
  const dayOfYear = Math.max(1, Math.min(365, Math.round((parisBudgetKg / totalAnnualKg) * 365)));
  const d = new Date(2026, 0, dayOfYear);
  const overshootDate = d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
  return { overshootDate, earthsRequired };
}
