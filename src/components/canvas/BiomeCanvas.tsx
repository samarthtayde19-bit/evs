import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Float, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { LivingBiomeIsland } from './LivingBiomeIsland';
import { CarbonCloudOrb } from './CarbonCloudOrb';
import { EarthGlobeHero } from './EarthGlobeHero';
import { TransportDiorama } from './TransportDiorama';
import { HomeDiorama } from './HomeDiorama';
import { FoodDiorama } from './FoodDiorama';
import { ShoppingDiorama } from './ShoppingDiorama';
import { WasteDiorama } from './WasteDiorama';
import { DigitalDiorama } from './DigitalDiorama';
import { TrophyTreeDiorama } from './TrophyTreeDiorama';
import { LiteBiomeView } from './LiteBiomeView';
import { TimeOfDay, QualityTier, FootprintResults } from '../../types';

export type CanvasSceneMode =
  | 'globe'
  | 'island'
  | 'transport'
  | 'home'
  | 'food'
  | 'shopping'
  | 'waste'
  | 'digital'
  | 'trophy'
  | 'orb';

interface BiomeCanvasProps {
  healthFactor: number;
  timeOfDay: TimeOfDay;
  qualityTier: QualityTier;
  mode?: CanvasSceneMode;
  selectedCategory?: string | null;
  onSelectCategory?: (category: string) => void;
  showOrbMode?: boolean; // legacy alias for mode="orb"
  totalAnnualKg?: number;
  plantStage?: FootprintResults['plantStage'];
}

// Lighting setup that transitions with time of day and health
const SceneLighting: React.FC<{ timeOfDay: TimeOfDay; healthFactor: number }> = ({
  timeOfDay,
  healthFactor,
}) => {
  const isNight = timeOfDay === 'night';
  const isSunset = timeOfDay === 'sunset';
  const isSmoggy = healthFactor < 0.4;

  let sunColor = '#FFFBEB';
  let sunIntensity = 1.6;
  let ambientColor = '#E2E8F0';
  let ambientIntensity = 0.65;

  if (isNight) {
    sunColor = '#38BDF8';
    sunIntensity = 0.4;
    ambientColor = '#0F172A';
    ambientIntensity = 0.45;
  } else if (isSunset) {
    sunColor = '#FB923C';
    sunIntensity = 1.9;
    ambientColor = '#7C2D12';
    ambientIntensity = 0.65;
  } else if (isSmoggy) {
    sunColor = '#D4D4D8';
    sunIntensity = 1.1;
    ambientColor = '#71717A';
    ambientIntensity = 0.55;
  }

  return (
    <>
      <ambientLight color={ambientColor} intensity={ambientIntensity} />
      <directionalLight
        position={[6, 8, 5]}
        intensity={sunIntensity}
        color={sunColor}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={0.5}
        shadow-camera-far={25}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
      />
      {/* Secondary fill light */}
      <directionalLight
        position={[-6, 4, -4]}
        intensity={isNight ? 0.2 : 0.4}
        color={isSunset ? '#C2410C' : '#93C5FD'}
      />
      {/* Soft rim light from below */}
      <pointLight position={[0, -2, 0]} intensity={0.25} color="#10B981" />
    </>
  );
};

export const BiomeCanvas: React.FC<BiomeCanvasProps> = ({
  healthFactor,
  timeOfDay,
  qualityTier,
  mode = 'island',
  selectedCategory = null,
  onSelectCategory,
  showOrbMode = false,
  totalAnnualKg = 2100,
  plantStage = 'sapling',
}) => {
  // If user requested Lite Mode, render the 2D accessible SVG view
  if (qualityTier === 'lite') {
    return (
      <LiteBiomeView
        healthFactor={healthFactor}
        timeOfDay={timeOfDay}
        totalAnnualKg={totalAnnualKg}
      />
    );
  }

  const dpr = qualityTier === 'high' ? [1, 2] : qualityTier === 'medium' ? [1, 1.5] : [1, 1];

  // Resolve active mode
  const effectiveMode: CanvasSceneMode = showOrbMode ? 'orb' : mode;

  return (
    <div className="relative w-full h-full min-h-[420px] rounded-3xl overflow-hidden shadow-2xl border border-emerald-900/10 bg-gradient-to-b from-stone-900/5 to-emerald-950/20">
      <Canvas
        camera={{ position: [0, 2.6, 6.2], fov: 46 }}
        dpr={dpr as [number, number]}
        shadows={qualityTier !== 'low'}
        gl={{
          antialias: qualityTier !== 'low',
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
        }}
      >
        <Suspense fallback={null}>
          <SceneLighting timeOfDay={timeOfDay} healthFactor={healthFactor} />

          {/* Render dedicated section 3D object */}
          {effectiveMode === 'globe' && (
            <Float speed={1.5} rotationIntensity={0.3} floatIntensity={0.4}>
              <EarthGlobeHero healthFactor={healthFactor} timeOfDay={timeOfDay} />
            </Float>
          )}

          {effectiveMode === 'island' && (
            <Float speed={1.2} rotationIntensity={0.2} floatIntensity={0.3}>
              <LivingBiomeIsland
                healthFactor={healthFactor}
                timeOfDay={timeOfDay}
                selectedCategory={selectedCategory}
                onSelectCategory={onSelectCategory}
                qualityTier={qualityTier}
              />
            </Float>
          )}

          {effectiveMode === 'transport' && (
            <Float speed={1.4} rotationIntensity={0.15} floatIntensity={0.25}>
              <TransportDiorama healthFactor={healthFactor} />
            </Float>
          )}

          {effectiveMode === 'home' && (
            <Float speed={1.1} rotationIntensity={0.15} floatIntensity={0.2}>
              <HomeDiorama healthFactor={healthFactor} />
            </Float>
          )}

          {effectiveMode === 'food' && (
            <Float speed={1.2} rotationIntensity={0.2} floatIntensity={0.25}>
              <FoodDiorama healthFactor={healthFactor} />
            </Float>
          )}

          {effectiveMode === 'shopping' && (
            <Float speed={1.2} rotationIntensity={0.2} floatIntensity={0.25}>
              <ShoppingDiorama healthFactor={healthFactor} />
            </Float>
          )}

          {effectiveMode === 'waste' && (
            <Float speed={1.3} rotationIntensity={0.2} floatIntensity={0.3}>
              <WasteDiorama healthFactor={healthFactor} />
            </Float>
          )}

          {effectiveMode === 'digital' && (
            <Float speed={1.4} rotationIntensity={0.25} floatIntensity={0.3}>
              <DigitalDiorama healthFactor={healthFactor} />
            </Float>
          )}

          {effectiveMode === 'trophy' && (
            <Float speed={1.6} rotationIntensity={0.3} floatIntensity={0.35}>
              <TrophyTreeDiorama plantStage={plantStage} healthFactor={healthFactor} />
            </Float>
          )}

          {effectiveMode === 'orb' && (
            <Float speed={1.8} rotationIntensity={0.5} floatIntensity={0.6}>
              <CarbonCloudOrb
                totalAnnualKg={totalAnnualKg}
                healthFactor={healthFactor}
              />
            </Float>
          )}

          {/* Contact shadow beneath floating models */}
          {qualityTier !== 'low' && (
            <ContactShadows
              position={[0, -1.8, 0]}
              opacity={timeOfDay === 'night' ? 0.3 : 0.55}
              scale={8}
              blur={2.4}
              far={4.5}
            />
          )}

          <OrbitControls
            enablePan={false}
            enableZoom={true}
            minDistance={3.5}
            maxDistance={8.5}
            maxPolarAngle={Math.PI / 2.05} // Prevent camera clipping beneath horizon
            autoRotate={effectiveMode === 'globe' || effectiveMode === 'trophy'}
            autoRotateSpeed={0.8}
            dampingFactor={0.08}
          />
        </Suspense>
      </Canvas>

      {/* Interactive Controls Overlay Badge */}
      <div className="absolute bottom-4 left-4 pointer-events-none glass-panel px-3.5 py-1.5 rounded-full text-[11px] font-medium text-emerald-900 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        <span>Drag to rotate · Scroll to zoom</span>
      </div>
    </div>
  );
};
