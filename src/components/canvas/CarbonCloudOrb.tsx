import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface CarbonCloudOrbProps {
  totalAnnualKg: number;
  healthFactor: number;
}

export const CarbonCloudOrb: React.FC<CarbonCloudOrbProps> = ({
  totalAnnualKg,
  healthFactor,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const ringRef1 = useRef<THREE.Mesh>(null);
  const ringRef2 = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.Points>(null);

  // Compute radius: 2.5 t/yr -> ~0.7 radius, 12 t/yr -> ~2.0 radius
  const targetRadius = useMemo(() => {
    return Math.max(0.6, Math.min(2.2, 0.5 + (totalAnnualKg / 5000) * 0.7));
  }, [totalAnnualKg]);

  // Particle cloud positions
  const { positions, colors } = useMemo(() => {
    const count = 120;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    const greenColor = new THREE.Color('#10B981');
    const smogColor = new THREE.Color('#475569');
    const amberColor = new THREE.Color('#F59E0B');

    for (let i = 0; i < count; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = Math.cbrt(Math.random()) * targetRadius * 1.3;

      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);

      const particleColor = new THREE.Color();
      if (healthFactor > 0.6) {
        particleColor.lerpColors(amberColor, greenColor, (healthFactor - 0.6) / 0.4);
      } else {
        particleColor.lerpColors(smogColor, amberColor, healthFactor / 0.6);
      }

      col[i * 3] = particleColor.r;
      col[i * 3 + 1] = particleColor.g;
      col[i * 3 + 2] = particleColor.b;
    }

    return { positions: pos, colors: col };
  }, [targetRadius, healthFactor]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.15;
    }

    if (coreRef.current) {
      const pulse = 1 + Math.sin(t * 2) * 0.04;
      coreRef.current.scale.set(pulse, pulse, pulse);
    }

    if (ringRef1.current) {
      ringRef1.current.rotation.x = t * 0.3;
      ringRef1.current.rotation.y = t * 0.2;
    }

    if (ringRef2.current) {
      ringRef2.current.rotation.y = -t * 0.25;
      ringRef2.current.rotation.z = t * 0.15;
    }

    if (particlesRef.current) {
      particlesRef.current.rotation.y = -t * 0.08;
    }
  });

  const coreColor = healthFactor > 0.6 ? '#10B981' : healthFactor > 0.35 ? '#F59E0B' : '#64748B';
  const emissiveColor = healthFactor > 0.6 ? '#059669' : healthFactor > 0.35 ? '#D97706' : '#334155';

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      {/* Central Volumetric Core */}
      <mesh ref={coreRef}>
        <sphereGeometry args={[targetRadius * 0.65, 24, 24]} />
        <meshStandardMaterial
          color={coreColor}
          emissive={emissiveColor}
          emissiveIntensity={0.6}
          roughness={0.4}
          metalness={0.2}
          transparent
          opacity={0.88}
        />
      </mesh>

      {/* Orbiting Planetary rings */}
      <mesh ref={ringRef1}>
        <torusGeometry args={[targetRadius * 1.15, 0.02, 12, 48]} />
        <meshStandardMaterial
          color={healthFactor > 0.6 ? '#6EE7B7' : '#94A3B8'}
          transparent
          opacity={0.6}
        />
      </mesh>

      <mesh ref={ringRef2}>
        <torusGeometry args={[targetRadius * 1.35, 0.015, 12, 48]} />
        <meshStandardMaterial
          color={healthFactor > 0.6 ? '#38BDF8' : '#64748B'}
          transparent
          opacity={0.45}
        />
      </mesh>

      {/* Surrounding particle cloud */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
          />
          <bufferAttribute
            attach="attributes-color"
            args={[colors, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.08}
          vertexColors
          transparent
          opacity={0.7}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
};
