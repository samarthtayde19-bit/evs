import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface TransportDioramaProps {
  healthFactor: number;
}

export const TransportDiorama: React.FC<TransportDioramaProps> = ({ healthFactor }) => {
  const carRef = useRef<THREE.Group>(null);
  const trainRef = useRef<THREE.Group>(null);
  const bikeRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    // Electric car looping on road
    if (carRef.current) {
      const angle = (t * 0.7) % (Math.PI * 2);
      carRef.current.position.x = Math.cos(angle) * 1.8;
      carRef.current.position.z = Math.sin(angle) * 1.8;
      carRef.current.rotation.y = -angle + Math.PI / 2;
    }

    // High speed train gliding on elevated rail
    if (trainRef.current) {
      const trainAngle = (t * 0.9 + Math.PI) % (Math.PI * 2);
      trainRef.current.position.x = Math.cos(trainAngle) * 2.3;
      trainRef.current.position.z = Math.sin(trainAngle) * 2.3;
      trainRef.current.rotation.y = -trainAngle + Math.PI / 2;
    }

    // Cyclist
    if (bikeRef.current) {
      const bikeAngle = (t * 0.4 + 1.5) % (Math.PI * 2);
      bikeRef.current.position.x = Math.cos(bikeAngle) * 1.4;
      bikeRef.current.position.z = Math.sin(bikeAngle) * 1.4;
      bikeRef.current.rotation.y = -bikeAngle + Math.PI / 2;
    }
  });

  const roadColor = healthFactor > 0.5 ? '#374151' : '#1F2937';
  const groundColor = healthFactor > 0.6 ? '#10B981' : healthFactor > 0.35 ? '#B45309' : '#57534E';

  return (
    <group position={[0, -0.4, 0]}>
      {/* Base Pedestal */}
      <mesh position={[0, -0.2, 0]} receiveShadow>
        <cylinderGeometry args={[2.8, 3.0, 0.4, 32]} />
        <meshStandardMaterial color={groundColor} roughness={0.8} />
      </mesh>

      {/* Ground Road Ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[1.5, 2.1, 48]} />
        <meshStandardMaterial color={roadColor} roughness={0.7} side={THREE.DoubleSide} />
      </mesh>
      {/* White Road Center Divider */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[1.78, 1.82, 32]} />
        <meshStandardMaterial color="#F9FAFB" side={THREE.DoubleSide} />
      </mesh>

      {/* Elevated Rail Line with support pillars */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.8, 0]}>
        <ringGeometry args={[2.2, 2.4, 48]} />
        <meshStandardMaterial color="#94A3B8" metalness={0.8} roughness={0.2} side={THREE.DoubleSide} />
      </mesh>
      {[0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2].map((ang, i) => (
        <mesh key={i} position={[Math.cos(ang) * 2.3, 0.38, Math.sin(ang) * 2.3]}>
          <cylinderGeometry args={[0.06, 0.08, 0.8, 8]} />
          <meshStandardMaterial color="#64748B" metalness={0.5} />
        </mesh>
      ))}

      {/* Animated Electric Car */}
      <group ref={carRef} position={[1.8, 0.15, 0]}>
        {/* Car Chassis */}
        <mesh castShadow position={[0, 0.08, 0]}>
          <boxGeometry args={[0.26, 0.14, 0.48]} />
          <meshStandardMaterial color="#3B82F6" metalness={0.7} roughness={0.3} />
        </mesh>
        {/* Cabin Roof */}
        <mesh position={[0, 0.18, -0.04]}>
          <boxGeometry args={[0.2, 0.1, 0.28]} />
          <meshStandardMaterial color="#1E293B" metalness={0.9} roughness={0.1} />
        </mesh>
        {/* Headlights */}
        <mesh position={[0.08, 0.08, 0.25]}>
          <sphereGeometry args={[0.03, 8, 8]} />
          <meshStandardMaterial color="#FDE047" emissive="#FDE047" emissiveIntensity={1.2} />
        </mesh>
        <mesh position={[-0.08, 0.08, 0.25]}>
          <sphereGeometry args={[0.03, 8, 8]} />
          <meshStandardMaterial color="#FDE047" emissive="#FDE047" emissiveIntensity={1.2} />
        </mesh>
      </group>

      {/* Animated High Speed Electric Train */}
      <group ref={trainRef} position={[2.3, 0.95, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.22, 0.18, 0.7]} />
          <meshStandardMaterial color="#F8FAFC" metalness={0.6} roughness={0.2} />
        </mesh>
        {/* Blue aerodynamic nose stripe */}
        <mesh position={[0, 0, 0.2]}>
          <boxGeometry args={[0.24, 0.06, 0.4]} />
          <meshStandardMaterial color="#0284C7" />
        </mesh>
      </group>

      {/* Stylized Bicycle */}
      <group ref={bikeRef} position={[1.4, 0.12, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.06, 0.06, 0.02, 8]} />
          <meshStandardMaterial color="#10B981" />
        </mesh>
      </group>

      {/* Center Landscaping: Green roundabout park with trees */}
      <group position={[0, 0.02, 0]}>
        <mesh>
          <cylinderGeometry args={[1.2, 1.2, 0.08, 24]} />
          <meshStandardMaterial color={healthFactor > 0.5 ? '#15803D' : '#854D0E'} />
        </mesh>
        {/* Fountain / Central Monolith */}
        <mesh position={[0, 0.35, 0]}>
          <cylinderGeometry args={[0.15, 0.25, 0.6, 8]} />
          <meshStandardMaterial color="#38BDF8" metalness={0.6} roughness={0.2} />
        </mesh>
      </group>
    </group>
  );
};
