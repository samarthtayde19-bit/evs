import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface FoodDioramaProps {
  healthFactor: number;
}

export const FoodDiorama: React.FC<FoodDioramaProps> = ({ healthFactor }) => {
  const windmillRef = useRef<THREE.Group>(null);
  const butterflyRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (windmillRef.current) {
      windmillRef.current.rotation.z = -t * 1.8;
    }
    if (butterflyRef.current) {
      butterflyRef.current.position.x = Math.sin(t * 1.5) * 0.8;
      butterflyRef.current.position.z = Math.cos(t * 1.5) * 0.8;
      butterflyRef.current.position.y = 0.9 + Math.sin(t * 4) * 0.15;
    }
  });

  const cropColor = healthFactor > 0.6 ? '#22C55E' : healthFactor > 0.35 ? '#84CC16' : '#A16207';
  const soilColor = '#451A03';

  return (
    <group position={[0, -0.3, 0]}>
      {/* Base Earth Pedestal */}
      <mesh position={[0, -0.15, 0]} receiveShadow>
        <cylinderGeometry args={[2.6, 2.8, 0.3, 32]} />
        <meshStandardMaterial color={healthFactor > 0.5 ? '#15803D' : '#78350F'} roughness={0.9} />
      </mesh>

      {/* Organic Farm Soil Bed */}
      <mesh position={[-0.4, 0.02, 0.4]}>
        <boxGeometry args={[1.8, 0.04, 1.4]} />
        <meshStandardMaterial color={soilColor} roughness={0.95} />
      </mesh>

      {/* Furrowed Crop Rows (Lettuce & Vegetable beds) */}
      {[-0.4, -0.15, 0.1, 0.35].map((zPos, rowIdx) => (
        <group key={rowIdx} position={[-0.4, 0.08, 0.4 + zPos]}>
          {[-0.6, -0.3, 0, 0.3, 0.6].map((xPos, plantIdx) => (
            <mesh key={plantIdx} position={[xPos, 0, 0]} castShadow>
              <sphereGeometry args={[0.07, 8, 8]} />
              <meshStandardMaterial color={cropColor} roughness={0.6} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Fruit Orchard Apple Tree */}
      <group position={[-1.2, 0, -0.6]}>
        {/* Tree Trunk */}
        <mesh position={[0, 0.45, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.14, 0.9, 6]} />
          <meshStandardMaterial color="#3E2723" roughness={0.9} />
        </mesh>
        {/* Canopy */}
        <mesh position={[0, 1.05, 0]} castShadow>
          <sphereGeometry args={[0.55, 12, 12]} />
          <meshStandardMaterial
            color={healthFactor > 0.5 ? '#15803D' : '#B45309'}
            roughness={0.7}
          />
        </mesh>
        {/* Red Apples */}
        {healthFactor > 0.4 && (
          <>
            <mesh position={[0.25, 0.95, 0.35]}>
              <sphereGeometry args={[0.05, 8, 8]} />
              <meshStandardMaterial color="#DC2626" roughness={0.3} />
            </mesh>
            <mesh position={[-0.3, 1.1, 0.25]}>
              <sphereGeometry args={[0.05, 8, 8]} />
              <meshStandardMaterial color="#DC2626" roughness={0.3} />
            </mesh>
            <mesh position={[0.1, 1.25, -0.3]}>
              <sphereGeometry args={[0.05, 8, 8]} />
              <meshStandardMaterial color="#DC2626" roughness={0.3} />
            </mesh>
          </>
        )}
      </group>

      {/* Traditional Farm Windmill */}
      <group position={[1.2, 0, -0.4]}>
        {/* Windmill Tower */}
        <mesh position={[0, 0.7, 0]} castShadow>
          <cylinderGeometry args={[0.12, 0.22, 1.4, 8]} />
          <meshStandardMaterial color="#F3F4F6" roughness={0.6} />
        </mesh>
        {/* Cap */}
        <mesh position={[0, 1.45, 0]}>
          <coneGeometry args={[0.16, 0.2, 8]} />
          <meshStandardMaterial color="#DC2626" />
        </mesh>
        {/* Rotating Blades */}
        <group ref={windmillRef} position={[0, 1.4, 0.14]}>
          <mesh>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshStandardMaterial color="#6B7280" />
          </mesh>
          {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang, i) => (
            <mesh key={i} rotation={[0, 0, ang]}>
              <boxGeometry args={[0.06, 0.85, 0.01]} />
              <meshStandardMaterial color="#FFFFFF" />
            </mesh>
          ))}
        </group>
      </group>

      {/* Grain Silo */}
      <group position={[0.6, 0, -0.9]}>
        <mesh position={[0, 0.5, 0]} castShadow>
          <cylinderGeometry args={[0.25, 0.25, 1.0, 16]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0, 1.05, 0]}>
          <sphereGeometry args={[0.25, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.8} roughness={0.2} />
        </mesh>
      </group>

      {/* Floating Animated Butterfly */}
      <group ref={butterflyRef} position={[0, 0.9, 0]}>
        <mesh>
          <boxGeometry args={[0.08, 0.02, 0.08]} />
          <meshStandardMaterial color="#F59E0B" emissive="#F59E0B" emissiveIntensity={0.6} />
        </mesh>
      </group>
    </group>
  );
};
