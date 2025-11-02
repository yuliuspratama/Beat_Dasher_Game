import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh, Group } from 'three';
import { Obstacle as ObstacleType } from '@/types/game.types';
import { LANE_POSITIONS, COLORS, GAME_CONFIG } from '@/utils/constants';

interface ObstacleProps {
  obstacle: ObstacleType;
  beatEnergy: number;
}

export function ObstacleComponent({ obstacle, beatEnergy }: ObstacleProps) {
  const groupRef = useRef<Group>(null);

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.position.z = obstacle.z;
    }
  });

  const obstacleGeometry = useMemo(() => {
    switch (obstacle.type) {
      case 'barrier':
        return <boxGeometry args={[1.2, 1.2, 1.5]} />; // Larger, more visible
      case 'jump':
        return <boxGeometry args={[1.2, 0.3, 1.5]} />; // Wider and longer
      case 'note':
        return <boxGeometry args={[1.0, 1.0, 1.0]} />; // Larger note
      default:
        return <boxGeometry args={[1.2, 1.2, 1.5]} />;
    }
  }, [obstacle.type]);

  const obstacleMaterial = useMemo(() => {
    const color = obstacle.type === 'note' ? COLORS.NOTE : COLORS.OBSTACLE;
    // Higher emissive intensity for better visibility
    const baseEmissive = obstacle.type === 'note' ? 0.8 : 0.6;
    const emissiveIntensity = baseEmissive + (beatEnergy * 0.3);
    
    return (
      <meshStandardMaterial 
        color={color}
        emissive={color}
        emissiveIntensity={emissiveIntensity}
        metalness={0.3}
        roughness={0.2}
      />
    );
  }, [obstacle.type, beatEnergy]);

  if (obstacle.hit || obstacle.missed) {
    return null;
  }

  return (
    <group ref={groupRef} position={[LANE_POSITIONS[obstacle.lane], 0, obstacle.z]}>
      <mesh>
        {obstacleGeometry}
        {obstacleMaterial}
      </mesh>
      
      {/* Add glow effect for all obstacles */}
      <mesh scale={[1.15, 1.15, 1.15]}>
        {obstacleGeometry}
        <meshStandardMaterial 
          color={obstacle.type === 'note' ? COLORS.NOTE : COLORS.OBSTACLE}
          emissive={obstacle.type === 'note' ? COLORS.NOTE : COLORS.OBSTACLE}
          emissiveIntensity={obstacle.type === 'note' ? 0.5 : 0.3}
          transparent
          opacity={0.4}
        />
      </mesh>
      
      {/* Pulse effect for notes */}
      {obstacle.type === 'note' && (
        <mesh scale={[1.3, 1.3, 1.3]}>
          <boxGeometry args={[1.0, 1.0, 1.0]} />
          <meshStandardMaterial 
            color={COLORS.NOTE}
            emissive={COLORS.NOTE}
            emissiveIntensity={0.2 + beatEnergy * 0.3}
            transparent
            opacity={0.2}
          />
        </mesh>
      )}
    </group>
  );
}

interface ObstaclesProps {
  obstacles: ObstacleType[];
  beatEnergy: number;
}

export function Obstacles({ obstacles, beatEnergy }: ObstaclesProps) {
  return (
    <>
      {obstacles.map(obstacle => (
        <ObstacleComponent key={obstacle.id} obstacle={obstacle} beatEnergy={beatEnergy} />
      ))}
    </>
  );
}
