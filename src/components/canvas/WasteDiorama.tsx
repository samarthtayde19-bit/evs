import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface WasteDioramaProps {
  healthFactor: number;
}

export const WasteDiorama: React.FC<WasteDioramaProps> = ({ healthFactor }) => {
  const recyclingRingRef = useRef<THREE.Group>(null);
  const sproutRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (recyclingRingRef.current) {
      recyclingRingRef.current.rotation.y = t * 0.4;
    }
    if (sproutRef.current) {
      sproutRef.current.rotation.y = Math.sin(t * 1.2) * 0.2;
      const sway = 1 + Math.sin(t * 2) * 0.05;
      sproutRef.current.scale.set(sway, sway, sway);
    }
  });

  return (
    <group position={[0, -0.3, 0]}>
      {/* Base Earth Pedestal */}
      <mesh position={[0, -0.15, 0]} receiveShadow>
        <cylinderGeometry args={[2.5, 2.7, 0.3, 32]} />
        <meshStandardMaterial color="#065F46" roughness={0.8} />
      </mesh>

      {/* Centerpiece: Aerobic Kitchen Compost Biodome */}
      <group position={[-0.4, 0, 0]}>
        <mesh castShadow position={[0, 0.4, 0]}>
          <sphereGeometry args={[0.7, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#3E2723" roughness={0.95} />
        </mesh>
        {/* Wooden retaining slats */}
        {[0, Math.PI / 3, (Math.PI * 2) / 3, Math.PI].map((ang, i) => (
          <mesh key={i} position={[Math.cos(ang) * 0.72, 0.2, Math.sin(ang) * 0.72]}>
            <cylinderGeometry args={[0.04, 0.04, 0.45, 6]} />
            <meshStandardMaterial color="#78350F" />
          </mesh>
        ))}

        {/* Sprouting Green Shoot on Compost Top */}
        <group ref={sproutRef} position={[0, 0.75, 0]}>
          {/* Stem */}
          <mesh position={[0, 0.15, 0]}>
            <cylinderGeometry args={[0.03, 0.04, 0.3, 8]} />
            <meshStandardMaterial color="#22C55E" />
          </mesh>
          {/* Leaves */}
          <mesh position={[0.08, 0.28, 0]} rotation={[0, 0, -0.5]}>
            <sphereGeometry args={[0.1, 8, 8]} />
            <meshStandardMaterial color="#16A34A" />
          </mesh>
          <mesh position={[-0.08, 0.28, 0]} rotation={[0, 0, 0.5]}>
            <sphereGeometry args={[0.1, 8, 8]} />
            <meshStandardMaterial color="#16A34A" />
          </mesh>
          {/* Flower bloom if healthFactor > 0.6 */}
          {healthFactor > 0.5 && (
            <mesh position={[0, 0.35, 0]}>
              <sphereGeometry args={[0.07, 8, 8]} />
              <meshStandardMaterial color="#FBBF24" emissive="#F59E0B" emissiveIntensity={0.5} />
            </mesh>
          )}
        </group>
      </group>

      {/* Color-Coded Circular Recycling Stations */}
      <group position={[1.1, 0, 0.2]}>
        {/* Blue: Paper & Cardboard */}
        <mesh position={[-0.3, 0.3, -0.3]} castShadow>
          <cylinderGeometry args={[0.18, 0.16, 0.6, 16]} />
          <meshStandardMaterial color="#0284C7" metalness={0.4} roughness={0.3} />
        </mesh>
        {/* Green: Glass */}
        <mesh position={[0.3, 0.3, -0.3]} castShadow>
          <cylinderGeometry args={[0.18, 0.16, 0.6, 16]} />
          <meshStandardMaterial color="#16A34A" metalness={0.4} roughness={0.3} />
        </mesh>
        {/* Amber / Yellow: Metals & Clean Plastics */}
        <mesh position={[0, 0.3, 0.3]} castShadow>
          <cylinderGeometry args={[0.18, 0.16, 0.6, 16]} />
          <meshStandardMaterial color="#EAB308" metalness={0.4} roughness={0.3} />
        </mesh>
      </group>

      {/* Orbiting Golden Recycling Loop Ring */}
      <group ref={recyclingRingRef} position={[0, 0.4, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.9, 0.02, 8, 36]} />
          <meshStandardMaterial
            color="#34D399"
            emissive="#10B981"
            emissiveIntensity={0.6}
            transparent
            opacity={0.7}
          />
        </mesh>
      </group>
    </group>
  );
};
