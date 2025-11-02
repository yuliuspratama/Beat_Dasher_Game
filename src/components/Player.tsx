import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh } from 'three';
import { LANE_POSITIONS, COLORS, GAME_CONFIG } from '@/utils/constants';

interface PlayerProps {
  lane: number;
  isJumping: boolean;
  targetLane: number;
}

export function Player({ lane, isJumping, targetLane }: PlayerProps) {
  const meshRef = useRef<Mesh>(null);
  const jumpProgressRef = useRef(0);
  const currentLaneRef = useRef(lane);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    // Smooth lane transition
    const targetX = LANE_POSITIONS[targetLane];
    const currentX = meshRef.current.position.x;
    const diff = targetX - currentX;
    
    if (Math.abs(diff) > 0.01) {
      meshRef.current.position.x += diff * GAME_CONFIG.LANE_SWITCH_SPEED * 10;
    } else {
      meshRef.current.position.x = targetX;
      currentLaneRef.current = targetLane;
    }

    // Jump animation
    if (isJumping) {
      jumpProgressRef.current += delta / GAME_CONFIG.JUMP_DURATION;
      
      if (jumpProgressRef.current >= 1) {
        jumpProgressRef.current = 0;
      }
      
      const jumpHeight = GAME_CONFIG.JUMP_HEIGHT * Math.sin(jumpProgressRef.current * Math.PI);
      meshRef.current.position.y = jumpHeight;
    } else {
      jumpProgressRef.current = 0;
      meshRef.current.position.y = 0;
    }

    // Rotation based on movement
    const laneDiff = targetLane - currentLaneRef.current;
    meshRef.current.rotation.z = laneDiff * 0.2;
  });

  return (
    <mesh ref={meshRef} position={[LANE_POSITIONS[lane], 0, 0]}>
      <boxGeometry args={[0.8, 0.8, 0.8]} />
      <meshStandardMaterial 
        color={COLORS.PLAYER}
        emissive={COLORS.PLAYER}
        emissiveIntensity={0.3}
      />
    </mesh>
  );
}
