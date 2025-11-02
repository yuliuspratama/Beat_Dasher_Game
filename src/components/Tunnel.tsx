import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group, Mesh } from 'three';
import { GAME_CONFIG, LANE_POSITIONS, COLORS } from '@/utils/constants';

interface TunnelProps {
  beatEnergy: number;
  speed: number;
}

export function Tunnel({ beatEnergy, speed }: TunnelProps) {
  const tunnelRef = useRef<Group>(null);
  const timeRef = useRef(0);

  useFrame((state, delta) => {
    timeRef.current += delta;
    
    if (tunnelRef.current) {
      // Move tunnel segments backward
      const segments = tunnelRef.current.children;
      segments.forEach((segment, index) => {
        if (segment instanceof Mesh) {
          segment.position.z -= speed * delta;
          
          // Reset position when segment moves too far back
          if (segment.position.z < -GAME_CONFIG.TUNNEL_DEPTH) {
            segment.position.z += GAME_CONFIG.TUNNEL_DEPTH * segments.length;
          }
        }
      });
    }
  });

  // Create tunnel geometry with 4 lanes
  const tunnelSegments = useMemo(() => {
    const segments: JSX.Element[] = [];
    const segmentLength = 10;
    const numSegments = Math.ceil(GAME_CONFIG.TUNNEL_DEPTH / segmentLength) + 2;

    for (let i = 0; i < numSegments; i++) {
      const z = i * segmentLength - GAME_CONFIG.TUNNEL_DEPTH;
      
      // Floor
      segments.push(
        <mesh key={`floor-${i}`} position={[0, -1, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[GAME_CONFIG.LANE_WIDTH * GAME_CONFIG.LANE_COUNT, segmentLength]} />
          <meshStandardMaterial color={COLORS.TUNNEL} />
        </mesh>
      );

      // Ceiling
      segments.push(
        <mesh key={`ceiling-${i}`} position={[0, 2, z]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[GAME_CONFIG.LANE_WIDTH * GAME_CONFIG.LANE_COUNT, segmentLength]} />
          <meshStandardMaterial color={COLORS.TUNNEL} />
        </mesh>
      );

      // Walls
      const wallHeight = 3;
      const wallY = 0.5;
      
      // Left wall
      segments.push(
        <mesh key={`left-wall-${i}`} position={[-GAME_CONFIG.LANE_WIDTH * GAME_CONFIG.LANE_COUNT / 2, wallY, z]}>
          <planeGeometry args={[segmentLength, wallHeight]} />
          <meshStandardMaterial color={COLORS.TUNNEL} />
        </mesh>
      );

      // Right wall
      segments.push(
        <mesh key={`right-wall-${i}`} position={[GAME_CONFIG.LANE_WIDTH * GAME_CONFIG.LANE_COUNT / 2, wallY, z]}>
          <planeGeometry args={[segmentLength, wallHeight]} />
          <meshStandardMaterial color={COLORS.TUNNEL} />
        </mesh>
      );

      // Lane dividers
      for (let lane = 0; lane < GAME_CONFIG.LANE_COUNT - 1; lane++) {
        const x = (LANE_POSITIONS[lane] + LANE_POSITIONS[lane + 1]) / 2;
        const dividerHeight = 0.05;
        
        segments.push(
          <mesh key={`divider-${i}-${lane}`} position={[x, dividerHeight / 2 - 1, z]}>
            <boxGeometry args={[0.02, dividerHeight, segmentLength]} />
            <meshStandardMaterial 
              color={beatEnergy > 0.5 ? COLORS.LANE_0 : '#333333'} 
              emissive={beatEnergy > 0.5 ? COLORS.LANE_0 : '#000000'}
              emissiveIntensity={beatEnergy * 0.5}
            />
          </mesh>
        );
      }
    }

    return segments;
  }, [beatEnergy]);

  return (
    <group ref={tunnelRef}>
      {tunnelSegments}
    </group>
  );
}
