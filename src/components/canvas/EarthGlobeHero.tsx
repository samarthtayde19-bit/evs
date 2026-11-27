import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TimeOfDay } from '../../types';

interface EarthGlobeHeroProps {
  healthFactor: number;
  timeOfDay: TimeOfDay;
}

export const EarthGlobeHero: React.FC<EarthGlobeHeroProps> = ({
  healthFactor,
  timeOfDay,
}) => {
  const globeRef = useRef<THREE.Group>(null);
  const atmosphereRef = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.Points>(null);
  const cloudsRef = useRef<THREE.Group>(null);

  // Ocean color based on ecological health
  const oceanColor = useMemo(() => {
    const c = new THREE.Color();
    if (healthFactor > 0.6) {
      c.lerpColors(new THREE.Color('#0284C7'), new THREE.Color('#0EA5E9'), (healthFactor - 0.6) / 0.4);
    } else {
      c.lerpColors(new THREE.Color('#475569'), new THREE.Color('#0284C7'), healthFactor / 0.6);
    }
    return c;
  }, [healthFactor]);

  // Continent landmass color
  const landColor = useMemo(() => {
    const c = new THREE.Color();
    if (healthFactor > 0.65) {
      c.lerpColors(new THREE.Color('#16A34A'), new THREE.Color('#10B981'), (healthFactor - 0.65) / 0.35);
    } else if (healthFactor > 0.35) {
      c.lerpColors(new THREE.Color('#D97706'), new THREE.Color('#65A30D'), (healthFactor - 0.35) / 0.3);
    } else {
      c.lerpColors(new THREE.Color('#78350F'), new THREE.Color('#9A3412'), healthFactor / 0.35);
    }
    return c;
  }, [healthFactor]);

  // Stylized continent patches on sphere
  const continentPatches = useMemo(() => {
    // Generate scattered spherical coordinate clusters (approximating global landmasses)
    const patches: [number, number, number, number][] = [
      // Asia & India
      [0.8, 1.2, 1.2, 0.7],
      [1.1, 0.8, 1.1, 0.55],
      [0.4, 0.4, 1.7, 0.6],
      // Europe & Africa
      [-0.4, 1.2, 1.2, 0.65],
      [-0.6, 0.3, 1.6, 0.75],
      [-0.7, -0.7, 1.4, 0.6],
      // Americas
      [-1.4, 1.0, -0.8, 0.75],
      [-1.3, -0.4, -1.0, 0.8],
      [-1.1, -1.1, -0.7, 0.55],
      // Australia & Oceania
      [1.2, -0.9, 0.8, 0.5],
      [1.4, -0.6, 0.3, 0.4],
    ];
    return patches;
  }, []);

  // Floating bio-particles (pollen & leaves)
  const { particlePositions, particleColors } = useMemo(() => {
    const count = 75;
    const pos = new Float32Array(count * 3);
    const cols = new Float32Array(count * 3);
    const green = new THREE.Color('#34D399');
    const gold = new THREE.Color('#FBBF24');

    for (let i = 0; i < count; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = 2.4 + Math.random() * 0.9;

      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);

      const col = i % 2 === 0 ? green : gold;
      cols[i * 3] = col.r;
      cols[i * 3 + 1] = col.g;
      cols[i * 3 + 2] = col.b;
    }
    return { particlePositions: pos, particleColors: cols };
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    if (globeRef.current) {
      globeRef.current.rotation.y = t * 0.18;
    }

    if (cloudsRef.current) {
      cloudsRef.current.rotation.y = t * 0.24;
    }

    if (atmosphereRef.current) {
      const pulse = 1 + Math.sin(t * 1.5) * 0.02;
      atmosphereRef.current.scale.set(pulse, pulse, pulse);
    }

    if (particlesRef.current) {
      particlesRef.current.rotation.y = -t * 0.1;
    }
  });

  const isNight = timeOfDay === 'night';

  return (
    <group position={[0, 0, 0]}>
      {/* Central Rotating Globe */}
      <group ref={globeRef}>
        {/* Ocean Sphere */}
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[1.9, 36, 36]} />
          <meshStandardMaterial
            color={oceanColor}
            roughness={0.3}
            metalness={0.15}
          />
        </mesh>

        {/* Procedural Continent Landmass Patches */}
        {continentPatches.map(([x, y, z, s], i) => (
          <mesh key={i} position={[x, y, z]} scale={[s, s, s]}>
            <sphereGeometry args={[0.55, 12, 12]} />
            <meshStandardMaterial
              color={landColor}
              roughness={0.8}
              flatShading
            />
          </mesh>
        ))}

        {/* Polar Ice Caps (Shrinks if healthFactor is low!) */}
        <mesh position={[0, 1.82, 0]} scale={[1, healthFactor > 0.4 ? 0.35 : 0.15, 1]}>
          <sphereGeometry args={[0.75, 16, 16]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
        </mesh>
        <mesh position={[0, -1.82, 0]} scale={[1, healthFactor > 0.4 ? 0.35 : 0.15, 1]}>
          <sphereGeometry args={[0.75, 16, 16]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
        </mesh>
      </group>

      {/* Drifting Stylized Cloud Layer */}
      <group ref={cloudsRef}>
        {[
          [1.5, 0.8, -1.2, 0.45],
          [-1.6, 0.6, 1.0, 0.5],
          [0.4, -1.2, 1.6, 0.4],
          [-1.2, -0.9, -1.4, 0.48],
        ].map(([cx, cy, cz, cs], cIdx) => (
          <mesh key={cIdx} position={[cx, cy, cz]} scale={[cs, cs * 0.6, cs]}>
            <sphereGeometry args={[0.6, 12, 12]} />
            <meshStandardMaterial
              color="#FFFFFF"
              transparent
              opacity={0.7}
              roughness={0.1}
            />
          </mesh>
        ))}
      </group>

      {/* Atmospheric Rim Glow */}
      <mesh ref={atmosphereRef}>
        <sphereGeometry args={[2.08, 32, 32]} />
        <meshStandardMaterial
          color={isNight ? '#38BDF8' : '#7DD3FC'}
          transparent
          opacity={isNight ? 0.2 : 0.35}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Orbiting Bio-Particles */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[particlePositions, 3]}
          />
          <bufferAttribute
            attach="attributes-color"
            args={[particleColors, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.07}
          vertexColors
          transparent
          opacity={0.8}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
};
