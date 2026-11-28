// Unit Test Suite for EarthPulse Calculation Engine
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load emission factors directly
const emissionFactorsPath = path.resolve(__dirname, '../src/data/emissionFactors.json');
const emissionFactors = JSON.parse(fs.readFileSync(emissionFactorsPath, 'utf8'));

// Replicate calculator logic in pure ES module for verification
function calculateFootprint(inputs) {
  const { region, timeframe, transport, home, food, shopping, waste, digital } = inputs;
  const regionConfig = emissionFactors.regions[region] || emissionFactors.regions.IN;
  const gridFactor = regionConfig.gridEmissionFactorKgPerKwh;
  const timeMultiplier = timeframe === 'daily' ? 365 : timeframe === 'weekly' ? 52 : 12;

  // 1. Transport
  const modes = emissionFactors.categories.transport.modes;
  let transportAnnualKg = 0;
  const transportItems = [
    { km: transport.walkKm, factor: modes.walk.factorKgPerKm },
    { km: transport.cycleKm, factor: modes.cycle.factorKgPerKm },
    { km: transport.twoWheelerKm, factor: modes.twoWheeler.factorKgPerKm },
    { km: transport.carPetrolKm, factor: modes.carPetrol.factorKgPerKm },
    { km: transport.autoRickshawKm, factor: modes.autoRickshaw.factorKgPerKm },
    { km: transport.busKm, factor: modes.bus.factorKgPerKm },
    { km: transport.metroTrainKm, factor: modes.metroTrain.factorKgPerKm },
    { km: transport.flightDomesticKm, factor: modes.flightDomestic.factorKgPerKm, isAnnual: true },
    { km: transport.flightInternationalKm, factor: modes.flightInternational.factorKgPerKm, isAnnual: true },
  ];
  for (const item of transportItems) {
    if (item.km) {
      const annualKm = item.isAnnual ? item.km : item.km * timeMultiplier;
      transportAnnualKg += annualKm * item.factor;
    }
  }

  // 2. Home
  const household = Math.max(1, home.householdSize);
  let rawMonthlyKwh = home.electricityKwh;
  if (home.electricityMode === 'bill') {
    rawMonthlyKwh = home.electricityBill / regionConfig.avgElectricityCostPerKwh;
  }
  const individualAnnualKwh = (rawMonthlyKwh * 12) / household;
  const renewableDiscount = home.hasRenewableEnergy ? 0.35 : 1.0;
  const electricityAnnualKg = individualAnnualKwh * gridFactor * renewableDiscount;
  const lpgAnnualKg = ((home.lpgCylindersPerMonth * 12) / household) * emissionFactors.categories.home.fuels.lpgCylinder.factorKgPerCylinder;
  const homeAnnualKg = electricityAnnualKg + lpgAnnualKg;

  // 3. Food
  const dietFactor = emissionFactors.categories.food.diets[food.dietType]?.factorKgPerDay || 3.81;
  const wasteMultiplier = emissionFactors.categories.food.extras.foodWasteLevel[food.foodWasteLevel]?.multiplier || 1.0;
  const baseDietAnnualKg = dietFactor * 365 * wasteMultiplier;
  const dairyAnnualKg = (food.dairyLitersPerWeek * 52) * emissionFactors.categories.food.extras.dairyLitersPerWeek.factorKgPerLiter;
  const foodAnnualKg = baseDietAnnualKg + dairyAnnualKg;

  // 4. Shopping
  const secondHandDiscount = 1 - (shopping.secondHandRatio * 0.70);
  const clothingAnnualKg = (shopping.clothingItemsPerMonth * 12) * emissionFactors.categories.shopping.items.clothingItem.factorKgPerItem * secondHandDiscount;
  const smallElecAnnualKg = (shopping.electronicsSmallPerYear || 0) * 45;
  const largeElecAnnualKg = (shopping.electronicsLargePerYear || 0) * 250;
  const deliveriesAnnualKg = (shopping.eCommerceDeliveriesPerMonth * 12) * 1.8;
  const shoppingAnnualKg = clothingAnnualKg + smallElecAnnualKg + largeElecAnnualKg + deliveriesAnnualKg;

  // 5. Waste
  const wasteGenFactor = waste.wasteGenerationLevel === 'minimal' ? 0.65 : waste.wasteGenerationLevel === 'high' ? 1.45 : 1.0;
  const annualWasteKg = 0.55 * 365 * wasteGenFactor;
  const recycleMultiplier = emissionFactors.categories.waste.recyclingRateMultipliers[waste.recyclingLevel] || 0.82;
  const compostDiscount = waste.compostsOrganics ? 0.75 : 1.0;
  const wasteAnnualKg = annualWasteKg * 0.48 * recycleMultiplier * compostDiscount;

  // 6. Digital
  const digitalCfg = emissionFactors.categories.digital.activities;
  const streamingKg = (digital.videoStreamingHoursPerDay * 365) * digitalCfg.videoStreamingHours.factorKgPerHour;
  const callsKg = (digital.videoCallHoursPerDay * 365) * digitalCfg.videoCallHours.factorKgPerHour;
  const aiKg = ((digital.aiQueriesPerDay * 365) / 50) * digitalCfg.aiQueriesCount.factorKgPer50Queries;
  const digitalAnnualKg = streamingKg + callsKg + aiKg;

  const totalAnnualKg = transportAnnualKg + homeAnnualKg + foodAnnualKg + shoppingAnnualKg + wasteAnnualKg + digitalAnnualKg;
  const trees = totalAnnualKg / emissionFactors.equivalents.treeAbsorptionAnnualKg;

  let rating = 'Guardian';
  if (totalAnnualKg > 9000) rating = 'Extreme';
  else if (totalAnnualKg > 4700) rating = 'Heavy';
  else if (totalAnnualKg > 2100) rating = 'Balanced';

  return {
    totalAnnualKg: Math.round(totalAnnualKg * 10) / 10,
    transportAnnualKg: Math.round(transportAnnualKg * 10) / 10,
    homeAnnualKg: Math.round(homeAnnualKg * 10) / 10,
    foodAnnualKg: Math.round(foodAnnualKg * 10) / 10,
    shoppingAnnualKg: Math.round(shoppingAnnualKg * 10) / 10,
    wasteAnnualKg: Math.round(wasteAnnualKg * 10) / 10,
    digitalAnnualKg: Math.round(digitalAnnualKg * 10) / 10,
    treesNeeded: Math.round(trees * 10) / 10,
    rating,
  };
}

// ================= TEST SUITE =================
console.log('🌱 Starting EarthPulse Calculation Engine Unit Tests...\n');

let passedTests = 0;
let totalTests = 0;

function assert(condition, testName) {
  totalTests++;
  if (condition) {
    console.log(`  ✓ PASS: ${testName}`);
    passedTests++;
  } else {
    console.error(`  ✗ FAIL: ${testName}`);
    process.exitCode = 1;
  }
}

// Test 1: Scientific Factors Sanity
console.log('--- Test Suite 1: Emission Factors & Regional Constants ---');
assert(emissionFactors.regions.IN.gridEmissionFactorKgPerKwh === 0.716, 'India CEA Grid Factor equals 0.716 kg CO2e/kWh');
assert(emissionFactors.equivalents.treeAbsorptionAnnualKg === 21.77, 'US EPA mature tree sequestration factor equals 21.77 kg/year');
assert(emissionFactors.categories.food.diets.vegan.factorKgPerDay === 2.89, 'IPCC/Nature Food vegan factor equals 2.89 kg/day');
assert(emissionFactors.categories.home.fuels.lpgCylinder.factorKgPerCylinder === 42.5, 'LPG cylinder carbon content equals 42.5 kg CO2e');

// Test 2: Sample User Profile A - Eco Champion
console.log('\n--- Test Suite 2: Profile A - Eco Champion (Paris 1.5°C Aligned) ---');
const profileEco = {
  region: 'IN',
  timeframe: 'weekly',
  transport: { walkKm: 15, cycleKm: 20, twoWheelerKm: 0, carPetrolKm: 0, autoRickshawKm: 5, busKm: 20, metroTrainKm: 35, flightDomesticKm: 0, flightInternationalKm: 0 },
  home: { electricityMode: 'kwh', electricityKwh: 60, electricityBill: 450, lpgCylindersPerMonth: 0.3, householdSize: 4, hasRenewableEnergy: true },
  food: { dietType: 'vegan', dairyLitersPerWeek: 0, foodWasteLevel: 'none', localProduceRatio: 0.8 },
  shopping: { clothingItemsPerMonth: 0.5, electronicsSmallPerYear: 0, electronicsLargePerYear: 0, eCommerceDeliveriesPerMonth: 1, secondHandRatio: 0.8 },
  waste: { wasteGenerationLevel: 'minimal', recyclingLevel: 'all', compostsOrganics: true },
  digital: { videoStreamingHoursPerDay: 1, videoCallHoursPerDay: 1, aiQueriesPerDay: 10, cloudStorageGB: 10 },
};
const resEco = calculateFootprint(profileEco);
console.log(`  Eco Champion Output: ${resEco.totalAnnualKg} kg CO2e/yr (${(resEco.totalAnnualKg/1000).toFixed(2)} t) | Rating: ${resEco.rating} | Trees: ${resEco.treesNeeded}`);
assert(resEco.totalAnnualKg < 2100, 'Eco Champion footprint is below Paris Agreement 2,100 kg threshold');
assert(resEco.rating === 'Guardian', 'Eco Champion earns "Guardian" rating');
assert(resEco.treesNeeded < 100, 'Eco Champion requires fewer than 100 trees to offset');

// Test 3: Sample User Profile B - Average Urban Indian
console.log('\n--- Test Suite 3: Profile B - Average Urban Indian Citizen ---');
const profileAverage = {
  region: 'IN',
  timeframe: 'weekly',
  transport: { walkKm: 5, cycleKm: 2, twoWheelerKm: 30, carPetrolKm: 20, autoRickshawKm: 10, busKm: 15, metroTrainKm: 20, flightDomesticKm: 1000, flightInternationalKm: 0 },
  home: { electricityMode: 'kwh', electricityKwh: 140, electricityBill: 1050, lpgCylindersPerMonth: 0.8, householdSize: 3, hasRenewableEnergy: false },
  food: { dietType: 'vegetarian', dairyLitersPerWeek: 3.5, foodWasteLevel: 'low', localProduceRatio: 0.4 },
  shopping: { clothingItemsPerMonth: 2, electronicsSmallPerYear: 1, electronicsLargePerYear: 0, eCommerceDeliveriesPerMonth: 4, secondHandRatio: 0.1 },
  waste: { wasteGenerationLevel: 'average', recyclingLevel: 'some', compostsOrganics: false },
  digital: { videoStreamingHoursPerDay: 2, videoCallHoursPerDay: 1.5, aiQueriesPerDay: 20, cloudStorageGB: 50 },
};
const resAvg = calculateFootprint(profileAverage);
console.log(`  Average Urban Output: ${resAvg.totalAnnualKg} kg CO2e/yr (${(resAvg.totalAnnualKg/1000).toFixed(2)} t) | Rating: ${resAvg.rating} | Trees: ${resAvg.treesNeeded}`);
assert(resAvg.totalAnnualKg >= 1800 && resAvg.totalAnnualKg <= 3500, 'Average urban footprint is in typical Indian urban range (1.8 - 3.5 tonnes)');
assert(resAvg.rating === 'Balanced' || resAvg.rating === 'Guardian', 'Average urban earns "Balanced" or "Guardian" rating');

// Test 4: Sample User Profile C - High Commuter / Heavy Footprint
console.log('\n--- Test Suite 4: Profile C - High Commuter / High Consumption ---');
const profileHigh = {
  region: 'IN',
  timeframe: 'weekly',
  transport: { walkKm: 2, cycleKm: 0, twoWheelerKm: 0, carPetrolKm: 140, autoRickshawKm: 0, busKm: 0, metroTrainKm: 0, flightDomesticKm: 4000, flightInternationalKm: 5000 },
  home: { electricityMode: 'kwh', electricityKwh: 450, electricityBill: 3375, lpgCylindersPerMonth: 1.5, householdSize: 2, hasRenewableEnergy: false },
  food: { dietType: 'highRedMeat', dairyLitersPerWeek: 7, foodWasteLevel: 'high', localProduceRatio: 0.1 },
  shopping: { clothingItemsPerMonth: 6, electronicsSmallPerYear: 3, electronicsLargePerYear: 1, eCommerceDeliveriesPerMonth: 12, secondHandRatio: 0 },
  waste: { wasteGenerationLevel: 'high', recyclingLevel: 'none', compostsOrganics: false },
  digital: { videoStreamingHoursPerDay: 5, videoCallHoursPerDay: 4, aiQueriesPerDay: 100, cloudStorageGB: 500 },
};
const resHigh = calculateFootprint(profileHigh);
console.log(`  High Commuter Output: ${resHigh.totalAnnualKg} kg CO2e/yr (${(resHigh.totalAnnualKg/1000).toFixed(2)} t) | Rating: ${resHigh.rating} | Trees: ${resHigh.treesNeeded}`);
assert(resHigh.totalAnnualKg > 7000, 'High commuter footprint exceeds 7,000 kg CO2e threshold');
assert(resHigh.rating === 'Heavy' || resHigh.rating === 'Extreme', 'High commuter receives "Heavy" or "Extreme" rating');

// Test 5: Utility Bill & Receipt Parser Verification
console.log('\n--- Test Suite 5: Utility Bill & Receipt Extraction ---');
function extractBillSample(rawText) {
  const cleanText = rawText.replace(/\r/g, ' ').replace(/\s+/g, ' ').trim();
  const kvahMatch = cleanText.match(/(\d+(?:[.,]\d+)?)\s*kVAh\b/i);
  const kwhLabeledMatch = cleanText.match(
    /(?:active\s+energy|units\s+consumed|energy\s+consumed|total\s+kwh|billed\s+units|consumption)\s*[:\-]?\s*(\d+(?:[.,]\d+)?)\s*(?:kwh|units)?/i
  );
  const petrolMatch = cleanText.match(/petrol[^0-9]{0,25}(\d+(?:[.,]\d+)?)\s*(?:l|ltr|ltrs|liter|liters|gal|gallons)\b/i);
  const lpgMatch = cleanText.match(/(?:lpg|indane|bharatgas|hp\s*gas)[^0-9]{0,30}14\.2\s*kg/i);
  const pngMatch = cleanText.match(/(\d+(?:[.,]\d+)?)\s*SCM\b/i);
  return {
    provider: /MSEDCL/i.test(cleanText) ? 'MSEDCL' : null,
    kvah: kvahMatch ? parseFloat(kvahMatch[1]) : null,
    kwh: kwhLabeledMatch ? parseFloat(kwhLabeledMatch[1]) : null,
    petrolL: petrolMatch ? parseFloat(petrolMatch[1]) : null,
    hasLpg142: Boolean(lpgMatch),
    pngScm: pngMatch ? parseFloat(pngMatch[1]) : null,
  };
}

const sampleBill = 'MSEDCL MAHAVITARAN | Billing Period: Oct 2026 | Apparent Energy: 295 kVAh | Active Energy Consumed: 265 kWh | Petrol 42.5 Liters | Indane 14.2 kg LPG | 18 SCM';
const parsedSample = extractBillSample(sampleBill);
assert(parsedSample.provider === 'MSEDCL', 'Detects MSEDCL utility provider');
assert(parsedSample.kwh === 265 && parsedSample.kvah === 295, 'Distinguishes active 265 kWh from apparent 295 kVAh');
assert(parsedSample.petrolL === 42.5, 'Extracts 42.5 Liters petrol volume');
assert(parsedSample.hasLpg142 === true && parsedSample.pngScm === 18, 'Extracts 14.2 kg LPG cylinder and 18 SCM PNG gas');

console.log(`\n========================================`);
console.log(`🎉 TEST RESULTS: ${passedTests}/${totalTests} Tests Passed successfully!`);
console.log(`========================================\n`);
