import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface DigitalDioramaProps {
  healthFactor: number;
}

export const DigitalDiorama: React.FC<DigitalDioramaProps> = ({ healthFactor }) => {
  const satelliteDishRef = useRef<THREE.Group>(null);
  const dataRingRef = useRef<THREE.Group>(null);
  const ledsRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (satelliteDishRef.current) {
      satelliteDishRef.current.rotation.y = Math.sin(t * 0.8) * 0.6;
    }
    if (dataRingRef.current) {
      dataRingRef.current.rotation.y = t * 0.5;
    }
    if (ledsRef.current) {
      const pulse = 0.5 + Math.sin(t * 4) * 0.4;
      ledsRef.current.children.forEach((child) => {
        if ((child as THREE.Mesh).material) {
          ((child as THREE.Mesh).material as THREE.MeshStandardMaterial).emissiveIntensity = pulse;
        }
      });
    }
  });

  return (
    <group position={[0, -0.3, 0]}>
      {/* Base Technological Cyber Pedestal */}
      <mesh position={[0, -0.15, 0]} receiveShadow>
        <cylinderGeometry args={[2.5, 2.7, 0.3, 32]} />
        <meshStandardMaterial color="#0F172A" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Futuristic Clean Energy Server Rack Tower */}
      <group position={[-0.4, 0.65, 0]}>
        {/* Chassis Frame */}
        <mesh castShadow>
          <boxGeometry args={[0.9, 1.4, 0.7]} />
          <meshStandardMaterial color="#1E293B" metalness={0.9} roughness={0.2} />
        </mesh>
        {/* Front Smoked Glass Panel */}
        <mesh position={[0, 0, 0.36]}>
          <planeGeometry args={[0.8, 1.3]} />
          <meshStandardMaterial
            color="#0EA5E9"
            transparent
            opacity={0.35}
            roughness={0.1}
          />
        </mesh>

        {/* Server Blades & Pulsing LED Arrays */}
        <group ref={ledsRef} position={[0, 0, 0.34]}>
          {[-0.45, -0.25, -0.05, 0.15, 0.35, 0.5].map((y, idx) => (
            <mesh key={idx} position={[-0.25, y, 0]}>
              <sphereGeometry args={[0.03, 8, 8]} />
              <meshStandardMaterial
                color={idx % 2 === 0 ? '#06B6D4' : '#10B981'}
                emissive={idx % 2 === 0 ? '#06B6D4' : '#10B981'}
                emissiveIntensity={0.8}
              />
            </mesh>
          ))}
          {[-0.45, -0.25, -0.05, 0.15, 0.35, 0.5].map((y, idx) => (
            <mesh key={`r-${idx}`} position={[0.25, y, 0]}>
              <sphereGeometry args={[0.03, 8, 8]} />
              <meshStandardMaterial
                color="#38BDF8"
                emissive="#38BDF8"
                emissiveIntensity={0.8}
              />
            </mesh>
          ))}
        </group>
      </group>

      {/* Satellite Communication Ground Dish */}
      <group position={[1.1, 0, -0.2]}>
        {/* Tripod Base */}
        <mesh position={[0, 0.25, 0]}>
          <cylinderGeometry args={[0.06, 0.12, 0.5, 6]} />
          <meshStandardMaterial color="#64748B" metalness={0.8} />
        </mesh>
        {/* Tilting Dish */}
        <group ref={satelliteDishRef} position={[0, 0.6, 0]} rotation={[0.5, 0, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.38, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial
              color="#F8FAFC"
              metalness={0.7}
              roughness={0.3}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* Feed Horn Stalk & Antenna */}
          <mesh position={[0, 0.25, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.3, 8]} />
            <meshStandardMaterial color="#0284C7" />
          </mesh>
          <mesh position={[0, 0.4, 0]}>
            <sphereGeometry args={[0.04, 8, 8]} />
            <meshStandardMaterial
              color="#38BDF8"
              emissive="#38BDF8"
              emissiveIntensity={1.5}
            />
          </mesh>
        </group>
      </group>

      {/* Holographic Cloud Data Orbiting Ring */}
      <group ref={dataRingRef} position={[0, 0.8, 0]}>
        <mesh rotation={[-Math.PI / 2.3, 0, 0]}>
          <torusGeometry args={[1.8, 0.02, 8, 48]} />
          <meshStandardMaterial
            color="#38BDF8"
            emissive="#0284C7"
            emissiveIntensity={0.8}
            transparent
            opacity={0.65}
          />
        </mesh>
        {/* Orbiting Data Node */}
        <mesh position={[1.8, 0, 0]}>
          <sphereGeometry args={[0.06, 8, 8]} />
          <meshStandardMaterial color="#FFFFFF" emissive="#38BDF8" emissiveIntensity={2.0} />
        </mesh>
      </group>
    </group>
  );
};
