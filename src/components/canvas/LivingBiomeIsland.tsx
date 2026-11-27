import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TimeOfDay } from '../../types';

interface LivingBiomeIslandProps {
  healthFactor: number; // 0 (polluted/degraded) to 1 (lush/pristine)
  timeOfDay: TimeOfDay;
  selectedCategory: string | null;
  onSelectCategory?: (category: string) => void;
  qualityTier?: 'high' | 'medium' | 'low' | 'lite';
}

export const LivingBiomeIsland: React.FC<LivingBiomeIslandProps> = ({
  healthFactor,
  timeOfDay,
  selectedCategory,
  onSelectCategory,
  qualityTier = 'high',
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const waterRef = useRef<THREE.Mesh>(null);
  const butterfliesRef = useRef<THREE.Group>(null);
  const birdsRef = useRef<THREE.Group>(null);
  const smogRef = useRef<THREE.Points>(null);
  const firefliesRef = useRef<THREE.Points>(null);
  const windmillBladesRef = useRef<THREE.Group>(null);
  const vehicleRef = useRef<THREE.Group>(null);

  // Smooth interpolated health for transitions
  const currentHealth = useRef(healthFactor);

  // Terrain colors based on health
  const terrainColors = useMemo(() => {
    return {
      lushGrass: new THREE.Color('#38A169'),     // vibrant emerald
      mediumGrass: new THREE.Color('#789A50'),   // mellow olive
      dryGrass: new THREE.Color('#A89F68'),      // arid golden
      smogEarth: new THREE.Color('#5E5549'),     // scorched/polluted
      soilBrown: new THREE.Color('#3D2F23'),     // rich substrate
      cliffRock: new THREE.Color('#6B7280'),     // stone base
    };
  }, []);

  // Compute interpolated landscape color
  const landscapeColor = useMemo(() => {
    const c = new THREE.Color();
    if (healthFactor > 0.7) {
      c.lerpColors(terrainColors.mediumGrass, terrainColors.lushGrass, (healthFactor - 0.7) / 0.3);
    } else if (healthFactor > 0.4) {
      c.lerpColors(terrainColors.dryGrass, terrainColors.mediumGrass, (healthFactor - 0.4) / 0.3);
    } else {
      c.lerpColors(terrainColors.smogEarth, terrainColors.dryGrass, healthFactor / 0.4);
    }
    return c;
  }, [healthFactor, terrainColors]);

  // Tree foliage color based on health
  const foliageColor = useMemo(() => {
    const c = new THREE.Color();
    if (healthFactor > 0.7) {
      c.lerpColors(new THREE.Color('#228B22'), new THREE.Color('#10B981'), (healthFactor - 0.7) / 0.3);
    } else if (healthFactor > 0.4) {
      c.lerpColors(new THREE.Color('#D97706'), new THREE.Color('#65A30D'), (healthFactor - 0.4) / 0.3);
    } else {
      c.lerpColors(new THREE.Color('#78350F'), new THREE.Color('#92400E'), healthFactor / 0.4);
    }
    return c;
  }, [healthFactor]);

  // Water color (pristine azure to murky brownish teal)
  const waterColor = useMemo(() => {
    const c = new THREE.Color();
    if (healthFactor > 0.6) {
      c.lerpColors(new THREE.Color('#0284C7'), new THREE.Color('#06B6D4'), (healthFactor - 0.6) / 0.4);
    } else {
      c.lerpColors(new THREE.Color('#475569'), new THREE.Color('#0EA5E9'), healthFactor / 0.6);
    }
    return c;
  }, [healthFactor]);

  // Tree coordinates array
  const treePositions = useMemo(() => {
    const positions: [number, number, number, number][] = [
      // x, y, z, scale
      [-1.8, 0.4, -0.8, 1.1],
      [-2.2, 0.35, -0.2, 0.9],
      [-1.5, 0.45, -1.5, 1.2],
      [-0.8, 0.5, -2.1, 1.0],
      [0.6, 0.45, -2.0, 0.85],
      [1.7, 0.4, -1.2, 1.05],
      [2.3, 0.3, -0.5, 0.95],
      [-2.4, 0.3, 0.8, 0.8],
      [-1.9, 0.38, 1.5, 1.0],
      [1.5, 0.42, 1.6, 1.15],
      [2.1, 0.35, 1.0, 0.9],
      [-0.5, 0.52, -1.2, 1.25],
      [0.9, 0.48, -1.0, 1.1],
      [1.2, 0.45, 0.2, 1.0],
    ];
    return positions;
  }, []);

  // Smog particle system
  const smogParticles = useMemo(() => {
    const count = qualityTier === 'high' ? 80 : 35;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const radius = 1.0 + Math.random() * 2.8;
      positions[i * 3] = Math.cos(theta) * radius;
      positions[i * 3 + 1] = 0.5 + Math.random() * 2.5;
      positions[i * 3 + 2] = Math.sin(theta) * radius;
    }
    return positions;
  }, [qualityTier]);

  // Fireflies particle system
  const fireflyParticles = useMemo(() => {
    const count = qualityTier === 'high' ? 60 : 25;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const radius = 0.8 + Math.random() * 2.2;
      positions[i * 3] = Math.cos(theta) * radius;
      positions[i * 3 + 1] = 0.4 + Math.random() * 1.6;
      positions[i * 3 + 2] = Math.sin(theta) * radius;
    }
    return positions;
  }, [qualityTier]);

  // Frame animation loop
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    // Smoothly interpolate health
    currentHealth.current = THREE.MathUtils.lerp(currentHealth.current, healthFactor, 0.05);

    // Subtle island breathing/rotation
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(t * 0.8) * 0.06;
    }

    // Water wave pulsation
    if (waterRef.current) {
      waterRef.current.rotation.z = t * 0.08;
      const scaleSin = 1 + Math.sin(t * 1.5) * 0.015;
      waterRef.current.scale.set(scaleSin, scaleSin, 1);
    }

    // Windmill rotation
    if (windmillBladesRef.current) {
      windmillBladesRef.current.rotation.z = -t * 2.2;
    }

    // Moving vehicle on the road
    if (vehicleRef.current) {
      const roadProgress = (t * 0.4) % (Math.PI * 2);
      const roadRadiusX = 2.4;
      const roadRadiusZ = 1.8;
      vehicleRef.current.position.x = Math.sin(roadProgress) * roadRadiusX;
      vehicleRef.current.position.z = Math.cos(roadProgress) * roadRadiusZ;
      vehicleRef.current.rotation.y = roadProgress + Math.PI / 2;
    }

    // Butterflies flutter when healthy
    if (butterfliesRef.current && healthFactor > 0.5) {
      butterfliesRef.current.rotation.y = t * 0.6;
      butterfliesRef.current.position.y = 0.8 + Math.sin(t * 3) * 0.15;
    }

    // Circling birds
    if (birdsRef.current && healthFactor > 0.4) {
      birdsRef.current.rotation.y = t * 0.4;
    }

    // Smog drift
    if (smogRef.current) {
      smogRef.current.rotation.y = t * 0.05;
      const positions = smogRef.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < positions.length / 3; i++) {
        positions[i * 3 + 1] += Math.sin(t + i) * 0.002;
      }
      smogRef.current.geometry.attributes.position.needsUpdate = true;
    }

    // Fireflies hover
    if (firefliesRef.current) {
      firefliesRef.current.rotation.y = t * 0.1;
    }
  });

  const isNight = timeOfDay === 'night';
  const isSunset = timeOfDay === 'sunset';

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      {/* 1. MAIN ISLAND TERRAIN */}
      {/* Upper grassy plateau */}
      <mesh position={[0, 0.2, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[3.2, 3.5, 0.5, 32]} />
        <meshStandardMaterial
          color={landscapeColor}
          roughness={0.7}
          metalness={0.1}
          flatShading
        />
      </mesh>

      {/* Under-cliff stone base */}
      <mesh position={[0, -0.4, 0]} receiveShadow>
        <cylinderGeometry args={[3.5, 1.8, 0.8, 16]} />
        <meshStandardMaterial
          color={terrainColors.cliffRock}
          roughness={0.9}
          flatShading
        />
      </mesh>

      {/* 2. TRANSLUCENT LIVING WATER RING */}
      <mesh
        ref={waterRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.15, 0]}
        receiveShadow
      >
        <ringGeometry args={[3.1, 4.3, 36]} />
        <meshStandardMaterial
          color={waterColor}
          transparent
          opacity={0.75}
          roughness={0.2}
          metalness={0.3}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* 3. PROCEDURAL TREES (Health responsive) */}
      <group>
        {treePositions.map(([x, y, z, s], idx) => {
          // In high pollution, only some trees survive or foliage shrinks
          const isDeadTree = healthFactor < 0.35 && idx % 2 === 0;
          const currentScale = isDeadTree ? s * 0.75 : s * (0.6 + healthFactor * 0.4);

          return (
            <group key={idx} position={[x, y, z]} scale={[currentScale, currentScale, currentScale]}>
              {/* Tree trunk */}
              <mesh position={[0, 0.3, 0]} castShadow>
                <cylinderGeometry args={[0.07, 0.11, 0.6, 6]} />
                <meshStandardMaterial color="#4A3525" roughness={0.9} />
              </mesh>

              {/* Foliage cone layers (if not completely bare) */}
              {!isDeadTree && (
                <>
                  <mesh position={[0, 0.7, 0]} castShadow>
                    <coneGeometry args={[0.42, 0.65, 7]} />
                    <meshStandardMaterial color={foliageColor} roughness={0.6} flatShading />
                  </mesh>
                  <mesh position={[0, 1.05, 0]} castShadow>
                    <coneGeometry args={[0.3, 0.55, 7]} />
                    <meshStandardMaterial color={foliageColor} roughness={0.6} flatShading />
                  </mesh>
                </>
              )}

              {/* Bare dry branches for stressed ecosystem */}
              {isDeadTree && (
                <mesh position={[0, 0.65, 0]} castShadow>
                  <cylinderGeometry args={[0.03, 0.05, 0.4, 4]} />
                  <meshStandardMaterial color="#302319" roughness={0.9} />
                </mesh>
              )}
            </group>
          );
        })}
      </group>

      {/* 4. CATEGORY 3D LANDMARKS */}

      {/* A. TRANSPORT: Circular roadway with moving low-poly EV/car */}
      <group
        onClick={(e) => {
          e.stopPropagation();
          onSelectCategory?.('transport');
        }}
      >
        {/* Road circle */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.22, 0]}>
          <ringGeometry args={[2.25, 2.55, 36]} />
          <meshStandardMaterial
            color={selectedCategory === 'transport' ? '#60A5FA' : '#4B5563'}
            roughness={0.8}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Moving Vehicle */}
        <group ref={vehicleRef} position={[2.4, 0.3, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.22, 0.12, 0.38]} />
            <meshStandardMaterial
              color={healthFactor > 0.6 ? '#10B981' : '#EF4444'}
              roughness={0.4}
              metalness={0.5}
            />
          </mesh>
          {/* Wheels */}
          <mesh position={[-0.12, -0.04, 0.12]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.05, 0.05, 0.04, 8]} />
            <meshStandardMaterial color="#111827" />
          </mesh>
          <mesh position={[0.12, -0.04, 0.12]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.05, 0.05, 0.04, 8]} />
            <meshStandardMaterial color="#111827" />
          </mesh>
          <mesh position={[-0.12, -0.04, -0.12]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.05, 0.05, 0.04, 8]} />
            <meshStandardMaterial color="#111827" />
          </mesh>
          <mesh position={[0.12, -0.04, -0.12]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.05, 0.05, 0.04, 8]} />
            <meshStandardMaterial color="#111827" />
          </mesh>
        </group>
      </group>

      {/* B. HOME: Eco-House with Solar Roof */}
      <group
        position={[-0.8, 0.45, 0.7]}
        rotation={[0, 0.3, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectCategory?.('home');
        }}
      >
        {/* House walls */}
        <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.65, 0.5, 0.55]} />
          <meshStandardMaterial
            color={selectedCategory === 'home' ? '#FDE68A' : '#F3F4F6'}
            roughness={0.7}
          />
        </mesh>
        {/* Gable Roof */}
        <mesh position={[0, 0.62, 0]} rotation={[0, 0, 0]} castShadow>
          <coneGeometry args={[0.55, 0.35, 4]} />
          <meshStandardMaterial color="#991B1B" roughness={0.6} />
        </mesh>
        {/* Solar Panel on roof */}
        <mesh position={[0.12, 0.65, 0.12]} rotation={[-0.3, 0.4, 0.2]}>
          <boxGeometry args={[0.26, 0.02, 0.35]} />
          <meshStandardMaterial
            color="#1E3A8A"
            metalness={0.8}
            roughness={0.2}
            emissive={healthFactor > 0.7 ? '#3B82F6' : '#000000'}
            emissiveIntensity={0.3}
          />
        </mesh>
        {/* Cozy Glowing Window */}
        <mesh position={[0, 0.28, 0.28]}>
          <planeGeometry args={[0.18, 0.2]} />
          <meshStandardMaterial
            color={isNight ? '#FBBF24' : '#93C5FD'}
            emissive={isNight ? '#FBBF24' : '#60A5FA'}
            emissiveIntensity={isNight ? 0.9 : 0.2}
          />
        </mesh>
      </group>

      {/* C. FOOD: Organic Farm & Windmill */}
      <group
        position={[0.7, 0.45, -0.6]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectCategory?.('food');
        }}
      >
        {/* Farm soil patch */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
          <planeGeometry args={[0.9, 0.9]} />
          <meshStandardMaterial color="#5C3D2E" roughness={0.9} />
        </mesh>
        {/* Crop rows */}
        {[-0.25, 0, 0.25].map((offZ, idx) => (
          <mesh key={idx} position={[0, 0.06, offZ]}>
            <boxGeometry args={[0.7, 0.08, 0.12]} />
            <meshStandardMaterial
              color={healthFactor > 0.5 ? '#84CC16' : '#A16207'}
              roughness={0.8}
            />
          </mesh>
        ))}
        {/* Small Windmill */}
        <group position={[0.55, 0, 0.2]}>
          <mesh position={[0, 0.4, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.08, 0.8, 6]} />
            <meshStandardMaterial color="#E5E7EB" roughness={0.5} />
          </mesh>
          {/* Windmill Hub and Blades */}
          <group ref={windmillBladesRef} position={[0, 0.8, 0.06]}>
            <mesh>
              <sphereGeometry args={[0.04, 8, 8]} />
              <meshStandardMaterial color="#9CA3AF" />
            </mesh>
            {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((angle, bIdx) => (
              <mesh key={bIdx} rotation={[0, 0, angle]} position={[0, 0, 0]}>
                <boxGeometry args={[0.04, 0.5, 0.01]} />
                <meshStandardMaterial color="#F9FAFB" />
              </mesh>
            ))}
          </group>
        </group>
      </group>

      {/* D. WASTE: Recycling sanctuary & compost dome */}
      <group
        position={[-1.2, 0.45, -0.3]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectCategory?.('waste');
        }}
      >
        {/* Compost dome */}
        <mesh position={[0, 0.12, 0]} castShadow>
          <sphereGeometry args={[0.22, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#451A03" roughness={0.95} />
        </mesh>
        {/* Green plant sprout on top of compost */}
        {healthFactor > 0.5 && (
          <mesh position={[0, 0.28, 0]}>
            <coneGeometry args={[0.06, 0.14, 5]} />
            <meshStandardMaterial color="#22C55E" />
          </mesh>
        )}
        {/* Sorting bins */}
        <mesh position={[0.3, 0.1, 0.15]}>
          <cylinderGeometry args={[0.07, 0.07, 0.18, 8]} />
          <meshStandardMaterial color="#0284C7" />
        </mesh>
        <mesh position={[0.3, 0.1, -0.1]}>
          <cylinderGeometry args={[0.07, 0.07, 0.18, 8]} />
          <meshStandardMaterial color="#16A34A" />
        </mesh>
      </group>

      {/* E. DIGITAL & CLOUD: Clean Telecom Antenna with data beacon */}
      <group
        position={[0.2, 0.45, 1.2]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectCategory?.('digital');
        }}
      >
        <mesh position={[0, 0.45, 0]} castShadow>
          <cylinderGeometry args={[0.02, 0.06, 0.9, 5]} />
          <meshStandardMaterial color="#64748B" metalness={0.7} />
        </mesh>
        {/* Pulsing Beacon Light on Top */}
        <mesh position={[0, 0.92, 0]}>
          <sphereGeometry args={[0.05, 8, 8]} />
          <meshStandardMaterial
            color="#06B6D4"
            emissive="#06B6D4"
            emissiveIntensity={isNight ? 1.5 : 0.8}
          />
        </mesh>
      </group>

      {/* 5. FAUNA & PARTICLES */}

      {/* Animated Butterflies (Active when health > 0.5) */}
      {healthFactor > 0.5 && (
        <group ref={butterfliesRef} position={[0, 0.8, 0]}>
          {[-1.0, 0.6, 1.2].map((x, i) => (
            <mesh key={i} position={[x, Math.sin(i) * 0.4, Math.cos(i) * 0.8]}>
              <boxGeometry args={[0.08, 0.03, 0.08]} />
              <meshStandardMaterial
                color={i % 2 === 0 ? '#F59E0B' : '#EC4899'}
                emissive={i % 2 === 0 ? '#F59E0B' : '#EC4899'}
                emissiveIntensity={0.5}
              />
            </mesh>
          ))}
        </group>
      )}

      {/* Soaring Birds (Active when health > 0.4) */}
      {healthFactor > 0.4 && (
        <group ref={birdsRef} position={[0, 2.5, 0]}>
          {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((angle, i) => {
            const rad = 2.4 + i * 0.3;
            return (
              <mesh
                key={i}
                position={[Math.cos(angle) * rad, Math.sin(i * 2) * 0.2, Math.sin(angle) * rad]}
                rotation={[0, -angle, 0]}
              >
                <coneGeometry args={[0.06, 0.2, 3]} />
                <meshStandardMaterial color="#1E293B" />
              </mesh>
            );
          })}
        </group>
      )}

      {/* Floating Fireflies at twilight / night when healthy */}
      {(isNight || isSunset) && healthFactor > 0.4 && (
        <points ref={firefliesRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[fireflyParticles, 3]}
            />
          </bufferGeometry>
          <pointsMaterial
            size={0.06}
            color="#A3E635"
            transparent
            opacity={0.85}
            blending={THREE.AdditiveBlending}
          />
        </points>
      )}

      {/* Smog / Pollution Layer (Visible when health < 0.55, intensifies) */}
      {healthFactor < 0.55 && (
        <points ref={smogRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[smogParticles, 3]}
            />
          </bufferGeometry>
          <pointsMaterial
            size={0.16 + (0.55 - healthFactor) * 0.2}
            color="#475569"
            transparent
            opacity={Math.min(0.7, (0.55 - healthFactor) * 1.4)}
          />
        </points>
      )}
    </group>
  );
};
