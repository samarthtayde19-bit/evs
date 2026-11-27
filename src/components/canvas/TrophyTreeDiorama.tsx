import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { FootprintResults } from '../../types';

interface TrophyTreeDioramaProps {
  plantStage: FootprintResults['plantStage'];
  healthFactor: number;
}

export const TrophyTreeDiorama: React.FC<TrophyTreeDioramaProps> = ({
  plantStage,
  healthFactor,
}) => {
  const trophyRef = useRef<THREE.Group>(null);
  const foliageRef = useRef<THREE.Group>(null);
  const firefliesRef = useRef<THREE.Points>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (trophyRef.current) {
      trophyRef.current.rotation.y = t * 0.25;
    }
    if (foliageRef.current) {
      const sway = 1 + Math.sin(t * 1.5) * 0.02;
      foliageRef.current.scale.set(sway, 1, sway);
    }
    if (firefliesRef.current) {
      firefliesRef.current.rotation.y = -t * 0.3;
    }
  });

  return (
    <group ref={trophyRef} position={[0, -0.4, 0]}>
      {/* Golden / Marble Pedestal Plinth */}
      <mesh position={[0, -0.2, 0]} receiveShadow>
        <cylinderGeometry args={[2.0, 2.2, 0.4, 32]} />
        <meshStandardMaterial
          color={healthFactor > 0.65 ? '#064E3B' : '#334155'}
          roughness={0.4}
          metalness={0.5}
        />
      </mesh>
      {/* Plinth Gold Trim Ring */}
      <mesh position={[0, 0.01, 0]}>
        <ringGeometry args={[1.7, 1.85, 36]} />
        <meshStandardMaterial
          color="#FBBF24"
          emissive="#F59E0B"
          emissiveIntensity={0.6}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* 1. SEEDLING (High Emissions state) */}
      {plantStage === 'seedling' && (
        <group position={[0, 0.15, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.22, 12, 12]} />
            <meshStandardMaterial color="#78350F" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.25, 0]}>
            <coneGeometry args={[0.06, 0.15, 6]} />
            <meshStandardMaterial color="#A3E635" />
          </mesh>
        </group>
      )}

      {/* 2. SPROUT */}
      {plantStage === 'sprout' && (
        <group position={[0, 0.1, 0]}>
          <mesh position={[0, 0.25, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.06, 0.5, 8]} />
            <meshStandardMaterial color="#22C55E" />
          </mesh>
          <mesh position={[0.12, 0.45, 0]} rotation={[0, 0, -0.6]}>
            <sphereGeometry args={[0.14, 8, 8]} />
            <meshStandardMaterial color="#16A34A" />
          </mesh>
          <mesh position={[-0.12, 0.45, 0]} rotation={[0, 0, 0.6]}>
            <sphereGeometry args={[0.14, 8, 8]} />
            <meshStandardMaterial color="#16A34A" />
          </mesh>
        </group>
      )}

      {/* 3. SAPLING */}
      {plantStage === 'sapling' && (
        <group position={[0, 0.1, 0]}>
          <mesh position={[0, 0.4, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.1, 0.8, 8]} />
            <meshStandardMaterial color="#451A03" />
          </mesh>
          <mesh position={[0, 0.85, 0]} castShadow>
            <sphereGeometry args={[0.42, 12, 12]} />
            <meshStandardMaterial color="#10B981" roughness={0.6} />
          </mesh>
          <mesh position={[0, 1.2, 0]} castShadow>
            <sphereGeometry args={[0.3, 12, 12]} />
            <meshStandardMaterial color="#34D399" roughness={0.6} />
          </mesh>
        </group>
      )}

      {/* 4. MATURE TREE & 5. MAJESTIC GUARDIAN FOREST */}
      {(plantStage === 'tree' || plantStage === 'forest') && (
        <group position={[0, 0.1, 0]}>
          {/* Mighty Gnarled Trunk */}
          <mesh position={[0, 0.6, 0]} castShadow>
            <cylinderGeometry args={[0.18, 0.32, 1.2, 10]} />
            <meshStandardMaterial color="#3E2723" roughness={0.9} />
          </mesh>

          {/* Broad Living Canopy */}
          <group ref={foliageRef} position={[0, 1.35, 0]}>
            <mesh castShadow>
              <sphereGeometry args={[0.85, 16, 16]} />
              <meshStandardMaterial
                color="#059669"
                roughness={0.6}
                flatShading
              />
            </mesh>
            <mesh position={[-0.4, 0.3, 0.2]} castShadow>
              <sphereGeometry args={[0.55, 12, 12]} />
              <meshStandardMaterial color="#10B981" roughness={0.5} flatShading />
            </mesh>
            <mesh position={[0.4, 0.35, -0.2]} castShadow>
              <sphereGeometry args={[0.58, 12, 12]} />
              <meshStandardMaterial color="#10B981" roughness={0.5} flatShading />
            </mesh>
            <mesh position={[0, 0.65, 0]} castShadow>
              <sphereGeometry args={[0.5, 12, 12]} />
              <meshStandardMaterial color="#34D399" roughness={0.4} flatShading />
            </mesh>
          </group>

          {/* Celestial Halo Ring for Guardian Forest */}
          {plantStage === 'forest' && (
            <>
              <mesh position={[0, 1.6, 0]} rotation={[-Math.PI / 2.2, 0, 0]}>
                <torusGeometry args={[1.3, 0.025, 8, 36]} />
                <meshStandardMaterial
                  color="#FBBF24"
                  emissive="#F59E0B"
                  emissiveIntensity={1.2}
                  transparent
                  opacity={0.85}
                />
              </mesh>

              {/* Glowing Fireflies */}
              <points ref={firefliesRef} position={[0, 1.4, 0]}>
                <sphereGeometry args={[1.2, 16, 16]} />
                <pointsMaterial
                  size={0.06}
                  color="#A3E635"
                  transparent
                  opacity={0.9}
                  blending={THREE.AdditiveBlending}
                />
              </points>
            </>
          )}
        </group>
      )}
    </group>
  );
};
