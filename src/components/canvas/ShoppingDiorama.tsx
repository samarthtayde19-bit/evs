import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface ShoppingDioramaProps {
  healthFactor: number;
}

export const ShoppingDiorama: React.FC<ShoppingDioramaProps> = ({ healthFactor }) => {
  const vanRef = useRef<THREE.Group>(null);
  const sparkleRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (vanRef.current) {
      vanRef.current.position.y = 0.18 + Math.sin(t * 3) * 0.01;
    }
    if (sparkleRef.current) {
      sparkleRef.current.rotation.y = t * 0.5;
    }
  });

  const plazaColor = '#E2E8F0';

  return (
    <group position={[0, -0.3, 0]}>
      {/* Base Pedestal */}
      <mesh position={[0, -0.15, 0]} receiveShadow>
        <cylinderGeometry args={[2.6, 2.8, 0.3, 32]} />
        <meshStandardMaterial color={plazaColor} roughness={0.7} />
      </mesh>

      {/* Sustainable Boutique Store */}
      <group position={[-0.5, 0.6, -0.4]}>
        {/* Main Store Building */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.5, 1.2, 1.1]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.4} />
        </mesh>
        {/* Striped Green Awning */}
        <mesh position={[0, 0.25, 0.65]} rotation={[0.4, 0, 0]}>
          <boxGeometry args={[1.6, 0.04, 0.45]} />
          <meshStandardMaterial color="#059669" />
        </mesh>
        {/* Glass Showroom Window */}
        <mesh position={[0, -0.1, 0.56]}>
          <planeGeometry args={[1.1, 0.6]} />
          <meshStandardMaterial
            color="#BAE6FD"
            transparent
            opacity={0.8}
            roughness={0.1}
          />
        </mesh>
      </group>

      {/* Electric Delivery Van */}
      <group ref={vanRef} position={[0.9, 0.18, 0.3]} rotation={[0, -0.4, 0]}>
        {/* Van Body */}
        <mesh castShadow position={[0, 0.2, 0]}>
          <boxGeometry args={[0.45, 0.38, 0.85]} />
          <meshStandardMaterial color="#F8FAFC" metalness={0.3} roughness={0.4} />
        </mesh>
        {/* Green Eco Stripe on side */}
        <mesh position={[0, 0.2, 0]}>
          <boxGeometry args={[0.47, 0.08, 0.7]} />
          <meshStandardMaterial color="#10B981" />
        </mesh>
        {/* Cabin Windshield */}
        <mesh position={[0, 0.28, 0.3]}>
          <boxGeometry args={[0.42, 0.18, 0.25]} />
          <meshStandardMaterial color="#1E293B" />
        </mesh>
        {/* Wheels */}
        {[-0.24, 0.24].map((x, xi) =>
          [-0.22, 0.22].map((z, zi) => (
            <mesh key={`${xi}-${zi}`} position={[x, 0.07, z]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.07, 0.07, 0.05, 12]} />
              <meshStandardMaterial color="#1F2937" />
            </mesh>
          ))
        )}
      </group>

      {/* Recyclable Cardboard Delivery Packages */}
      <group position={[0.1, 0, 0.8]}>
        <mesh position={[0, 0.1, 0]} castShadow>
          <boxGeometry args={[0.26, 0.2, 0.26]} />
          <meshStandardMaterial color="#D97706" roughness={0.9} />
        </mesh>
        <mesh position={[0.22, 0.08, -0.05]} castShadow>
          <boxGeometry args={[0.2, 0.16, 0.22]} />
          <meshStandardMaterial color="#B45309" roughness={0.9} />
        </mesh>
        <mesh position={[0.05, 0.26, 0]} castShadow>
          <boxGeometry args={[0.18, 0.14, 0.18]} />
          <meshStandardMaterial color="#D97706" roughness={0.9} />
        </mesh>
      </group>

      {/* Vintage / Pre-Loved Clothing Stand with Sparkles */}
      <group position={[-1.2, 0, 0.5]}>
        {/* Clothing Rack Rod */}
        <mesh position={[0, 0.35, 0]}>
          <boxGeometry args={[0.04, 0.7, 0.04]} />
          <meshStandardMaterial color="#64748B" metalness={0.8} />
        </mesh>
        <mesh position={[0, 0.7, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.5, 8]} />
          <meshStandardMaterial color="#64748B" metalness={0.8} />
        </mesh>
        {/* Hanging Garments */}
        {[-0.15, 0, 0.15].map((offZ, idx) => (
          <mesh key={idx} position={[0, 0.5, offZ]}>
            <boxGeometry args={[0.06, 0.3, 0.1]} />
            <meshStandardMaterial
              color={idx === 0 ? '#3B82F6' : idx === 1 ? '#EC4899' : '#10B981'}
            />
          </mesh>
        ))}

        {/* Circular Thrift Sparkles */}
        <group ref={sparkleRef} position={[0, 0.85, 0]}>
          <mesh>
            <octahedronGeometry args={[0.06]} />
            <meshStandardMaterial color="#FBBF24" emissive="#F59E0B" emissiveIntensity={0.8} />
          </mesh>
        </group>
      </group>
    </group>
  );
};
