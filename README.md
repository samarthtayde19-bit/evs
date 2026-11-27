
# EarthPulse · Living Biome 🌍
> **"Your habits shape your planet."**  
> An immersive, science-backed 3D Personal Carbon Footprint Calculator where daily choices directly transform a living natural world in real time.

---

## 🌿 Concept & Visual Philosophy
Instead of static numerical forms and guilt-tripping bar charts, **EarthPulse** translates human lifestyle activities into an interactive, evolving 3D living biome:
- **Low Emissions (< 2.1 t CO₂e/yr)**: Pristine azure waters, flourishing old-growth trees, fluttering butterflies, soaring birds, and glowing fireflies under clear starry nights.
- **Moderate Emissions (2.1 – 4.7 t CO₂e/yr)**: Warmer golden savanna patches, mellow water flow, and slight atmospheric haze.
- **High Emissions (> 4.7 t CO₂e/yr)**: Smog particulates, scorched arid earth, bare branches, and reduced wildlife.
- **Hope-Driven Dynamic Healing**: When users simulate reductions in the *What-If Lab*, the 3D world blossoms back to life and the volumetric **Carbon Cloud Orb** shrinks in real time!

---

## 🚀 Key Features

1. **6 Activity Biomes & Categories**:
   - 🚗 **Transport**: Walk, bicycle, electric two-wheeler, petrol/diesel/CNG car, EV, auto-rickshaw, bus, metro/train, and domestic/international flights (metric km).
   - 🏡 **Home Energy**: Grid electricity (kWh or monthly bill in ₹/INR), LPG cooking cylinders, PNG gas, household size divisor, and rooftop solar power discount.
   - 🥗 **Food & Diet**: Diet types (Vegan, Vegetarian, Pescatarian, Low Meat, Medium Meat, High Red Meat), dairy consumption, and food waste multipliers.
   - 🛍️ **Shopping & Goods**: Clothing items, consumer electronics (small and large), e-commerce parcel deliveries, and second-hand/thrift ratio.
   - ♻️ **Waste & Circularity**: Municipal solid waste volume, recycling tiers (none, some, most, all), and aerobic kitchen composting.
   - ⚡ **Digital Life & Cloud**: Video streaming (HD/4K), video calls, generative AI 
   queries, and cloud storage footprint.

2. **Dual Experience Modes**:
   - **Guided Forest Trail**: A step-by-step interactive journey through the 6 biomes with live 3D landmark highlights.
   - **60-Second Quick Estimate**: 5 high-impact questions capturing >85% of personal emissions for rapid results.

3. **Nature Report Card & Equivalents**:
   - Evaluates annual, monthly, and daily CO₂e emissions.
   - Benchmark comparisons against the **Paris 1.5°C target (~2,100 kg)**, the **India per-capita average (~1,950 kg)**, and the **Global average (~4,700 kg)**.
   - Real-world tangible equivalents: Mature trees needed for annual absorption (21.77 kg/tree/yr), petrol car km, smartphone charges, and LED bulb hours.
   - Plant growth stages: *Seedling → Sprout → Sapling → Tree → Majestic Forest*.

4. **"What-If" Healing Simulator**:
   - Live habit sandbox with instantaneous delta calculations.
   - Interactive 3D **Carbon Cloud Orb** that shrinks as habit switches are simulated.

5. **7-Day & 30-Day Eco Challenges & Badges**:
   - Daily checkbox habit trackers saved to `localStorage` without requiring sign-ins.
   - Confetti celebration and procedural chimes when unlocking badges like *Transit Guardian*, *Circular Champion*, and *Master Tree Guardian*.

6. **Radical Privacy**:
   - **100% Client-Side**. No trackers, no telemetry, no account required. Personal habits never leave the user's browser.

7. **Procedural Web Audio Nature Engine**:
   - Zero-dependency, low-latency audio synthesizer (gentle wind breeze, FM-synthesized birdsong, resonant healing chimes, and tactile wooden clicks). Off by default with a universal mute toggle.

8. **Performance Tiers & Accessibility**:
   - High, Medium, and Low 3D rendering tiers.
   - **2D Lite Mode**: Accessible SVG living biome with ARIA live announcements for screen readers and users with `prefers-reduced-motion`.

---

## 🔬 Scientific Methodology & Sources

All conversion factors are centralized in [`src/data/emissionFactors.json`](./src/data/emissionFactors.json):
- **India Grid Electricity**: 0.716 kg CO₂e / kWh (India Central Electricity Authority CEA CO₂ Baseline Database v19, 2023).
- **Transport & Aviation**: UK DEFRA 2023 Greenhouse Gas Conversion Factors for Company Reporting.
- **Dietary Footprints**: IPCC Sixth Assessment Report (AR6 WG3) & Nature Food (Scarborough et al.).
- **Tree Sequestration Equivalent**: US Environmental Protection Agency (EPA) GHG Equivalencies Calculator (~21.77 kg CO₂/tree/year).
- **Digital Infrastructure**: The Shift Project & IEA Cloud Computing Energy Index.

---

## 🛠️ Tech Stack
- **Framework**: React 19 + TypeScript + Vite 8
- **3D Graphics**: Three.js, `@react-three/fiber`, `@react-three/drei`
- **Styling**: Tailwind CSS v4, custom glassmorphism, responsive design tokens
- **Typography**: Fraunces (expressive editorial serif) + Plus Jakarta Sans (clean modern sans)
- **Icons & Effects**: Lucide React, Canvas Confetti
- **Audio**: Web Audio API (procedural synthesis)
- **Asset Integrity**: 100% procedural low-poly geometries (no external 3D asset downloads required, eliminating network latency and 404 failures).

---

## 📦 Project Structure

```
evs-project/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── canvas/
│   │   │   ├── BiomeCanvas.tsx        # Three.js R3F canvas wrapper with lighting & camera
│   │   │   ├── LivingBiomeIsland.tsx  # Dynamic procedural 3D island with trees, water & landmarks
│   │   │   ├── CarbonCloudOrb.tsx     # Shrinking 3D particle sphere for What-If simulator
│   │   │   └── LiteBiomeView.tsx      # Accessible 2D SVG living biome fallback
│   │   ├── layout/
│   │   │   ├── Navbar.tsx             # Universal navigation, region, audio, and quality controls
│   │   │   └── Footer.tsx             # Scientific citations, privacy badge & reforestation links
│   │   └── views/
│   │       ├── HeroView.tsx           # Interactive 3D hero with presets and quick stats
│   │       ├── CalculatorJourneyView.tsx # 6-step guided trail and 60-second quick mode
│   │       ├── ResultsView.tsx        # Nature report card, benchmarks & equivalents
│   │       ├── WhatIfLabView.tsx      # Live simulation sandbox with live healing delta
│   │       ├── ChallengesView.tsx     # 7-day and 30-day habits and unlockable badges
│   │       └── MethodologyView.tsx    # Full scientific documentation and nature facts
│   ├── data/
│   │   └── emissionFactors.json       # Centralized, fully cited emission factor database
│   ├── types/
│   │   └── index.ts                   # Complete TypeScript interfaces
│   ├── utils/
│   │   ├── calculator.ts              # Mathematical calculation engine and tips generator
│   │   └── sound.ts                   # Procedural Web Audio ambient engine
│   ├── App.tsx                        # Main state and view orchestration
│   ├── index.css                      # Design tokens, glassmorphism and organic slider styling
│   └── main.tsx                       # React application entry point
├── test/
│   └── calculator.test.js             # Automated unit tests for calculation engine
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## ⚡ Setup & Run Instructions

### Prerequisites
- Node.js (v18+ or v20+ recommended)
- npm or pnpm

### 1. Installation
```bash
npm install
```

### 2. Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 3. Run Unit Tests
```bash
npm test
```

### 4. Build for Production
```bash
npm run build
```

---

## 📊 Sample User Profiles & Test Verification

The unit test suite (`npm test`) verifies three representative user archetypes:

| Profile | Key Habits | Annual Footprint | Status & Rating | Trees Needed |
| :--- | :--- | :--- | :--- | :--- |
| **A. Eco Champion** | Vegan, cycling/metro, solar power, composting, zero fast fashion | **~1.31 t CO₂e/yr** | 🌟 **Guardian** (Paris Aligned) | 60 trees |
| **B. Average Urban (India)** | Vegetarian + dairy, two-wheeler + metro, 140 kWh/mo power | **~3.37 t CO₂e/yr** | ⚖️ **Balanced** (Typical Urban) | 155 trees |
| **C. High Commuter** | Daily solo petrol car, domestic flights, red meat, high AC load | **~12.42 t CO₂e/yr** | ⚠️ **Extreme** (High Impact) | 570 trees |

---

## 🔭 Assumptions, Limitations & Future Ideas

### Assumptions & Limitations:
1. **Scope Boundaries**: Focuses on direct consumer lifestyle choices (Scope 1 tailpipe fuel, Scope 2 electricity, and Scope 3 lifecycle diet/goods). Excludes non-discretionary national infrastructure and defense allocations.
2. **Grid Averages**: Uses the official annual weighted average emission factor (CEA v19 for India). Hourly and seasonal renewable variations (e.g. monsoon hydro vs summer coal peaks) are smoothed into the annual figure.
3. **Flight Radiative Forcing**: Standard DEFRA radiative forcing multiplier is applied to account for high-altitude nitrous oxides and contrail cirrus warming.

### Future Roadmap:
- **Smart Meter & UPI Integration**: Read monthly electricity bills via smart meter APIs (e.g., India Smart Grid Forum).
- **Multiplayer Community Forest**: A collaborative web room where classrooms or teams view a collective virtual biome thriving as members complete challenges.
- **Municipal Hyper-Local Factors**: Granular district-level solar irradiance and state-specific transit grid mixes across India and global cities.
