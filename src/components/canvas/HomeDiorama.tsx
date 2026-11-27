import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface HomeDioramaProps {
  healthFactor: number;
}

export const HomeDiorama: React.FC<HomeDioramaProps> = ({ healthFactor }) => {
  const fanRef = useRef<THREE.Group>(null);
  const solarGlowRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (fanRef.current) {
      fanRef.current.rotation.z = -t * 5;
    }
    if (solarGlowRef.current) {
      const pulse = 0.4 + Math.sin(t * 2) * 0.2;
      (solarGlowRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity = pulse;
    }
  });

  const lawnColor = healthFactor > 0.5 ? '#15803D' : '#854D0E';

  return (
    <group position={[0, -0.3, 0]}>
      {/* Base Foundation Lawn */}
      <mesh position={[0, -0.15, 0]} receiveShadow>
        <cylinderGeometry args={[2.5, 2.7, 0.3, 32]} />
        <meshStandardMaterial color={lawnColor} roughness={0.8} />
      </mesh>

      {/* Main Two-Story Modern Eco House */}
      <group position={[-0.2, 0.45, -0.1]}>
        {/* Ground Floor Living Structure */}
        <mesh castShadow receiveShadow position={[0, 0, 0]}>
          <boxGeometry args={[1.5, 0.9, 1.2]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.6} />
        </mesh>

        {/* Second Floor Cantilever Suite */}
        <mesh castShadow receiveShadow position={[0.2, 0.7, 0.1]}>
          <boxGeometry args={[1.3, 0.75, 1.1]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.5} />
        </mesh>

        {/* Slanted Solar Roof Deck */}
        <group position={[0.2, 1.18, 0.1]} rotation={[-0.2, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[1.4, 0.08, 1.25]} />
            <meshStandardMaterial color="#1E293B" roughness={0.3} />
          </mesh>
          {/* Photovoltaic Solar Panels */}
          <mesh ref={solarGlowRef} position={[0, 0.05, 0]}>
            <boxGeometry args={[1.25, 0.02, 1.1]} />
            <meshStandardMaterial
              color="#1D4ED8"
              emissive="#2563EB"
              emissiveIntensity={0.6}
              metalness={0.9}
              roughness={0.1}
            />
          </mesh>
        </group>

        {/* Large Energy-Efficient Glass Windows */}
        {/* Ground floor window */}
        <mesh position={[0, 0.05, 0.61]}>
          <planeGeometry args={[0.9, 0.55]} />
          <meshStandardMaterial
            color="#FEF08A"
            emissive="#FDE047"
            emissiveIntensity={0.7}
            transparent
            opacity={0.85}
          />
        </mesh>
        {/* Second floor window */}
        <mesh position={[0.2, 0.75, 0.66]}>
          <planeGeometry args={[0.8, 0.45]} />
          <meshStandardMaterial
            color="#FEF08A"
            emissive="#FDE047"
            emissiveIntensity={0.7}
            transparent
            opacity={0.85}
          />
        </mesh>
      </group>

      {/* Heat Pump / Air Exchanger Unit outside */}
      <group position={[1.1, 0.2, 0.4]}>
        <mesh castShadow>
          <boxGeometry args={[0.4, 0.4, 0.25]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.7} />
        </mesh>
        {/* Spinning Fan Blades */}
        <group ref={fanRef} position={[0, 0, 0.13]}>
          <mesh>
            <cylinderGeometry args={[0.12, 0.12, 0.01, 8]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang, i) => (
            <mesh key={i} rotation={[0, 0, ang]}>
              <boxGeometry args={[0.03, 0.22, 0.01]} />
              <meshStandardMaterial color="#0284C7" />
            </mesh>
          ))}
        </group>
      </group>

      {/* Rainwater Harvesting Tank */}
      <group position={[-1.2, 0.3, 0.3]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.22, 0.22, 0.6, 16]} />
          <meshStandardMaterial color="#059669" metalness={0.4} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.32, 0]}>
          <cylinderGeometry args={[0.23, 0.23, 0.05, 16]} />
          <meshStandardMaterial color="#065F46" />
        </mesh>
      </group>

      {/* Garden Trees & Shrubs */}
      <group position={[1.3, 0.15, -0.8]}>
        <mesh position={[0, 0.25, 0]}>
          <cylinderGeometry args={[0.06, 0.08, 0.5, 6]} />
          <meshStandardMaterial color="#451A03" />
        </mesh>
        <mesh position={[0, 0.65, 0]} castShadow>
          <sphereGeometry args={[0.35, 12, 12]} />
          <meshStandardMaterial color={healthFactor > 0.5 ? '#16A34A' : '#A16207'} />
        </mesh>
      </group>
    </group>
  );
};
