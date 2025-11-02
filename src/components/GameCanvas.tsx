import { Canvas } from '@react-three/fiber';
import { PerspectiveCamera } from '@react-three/drei';
import { Tunnel } from './Tunnel';
import { Player } from './Player';
import { Obstacles } from './Obstacle';

interface GameCanvasProps {
  playerLane: number;
  isJumping: boolean;
  targetLane: number;
  obstacles: any[];
  beatEnergy: number;
  speed: number;
}

export function GameCanvas({
  playerLane,
  isJumping,
  targetLane,
  obstacles,
  beatEnergy,
  speed,
}: GameCanvasProps) {
  return (
    <Canvas
      gl={{ antialias: true, alpha: false }}
      style={{ width: '100%', height: '100%', background: '#000000' }}
    >
      <PerspectiveCamera
        makeDefault
        position={[0, 1, 5]}
        fov={75}
        near={0.1}
        far={100}
      />
      
      <ambientLight intensity={0.8} />
      <pointLight position={[0, 5, 5]} intensity={1.5} />
      <pointLight position={[0, -5, 5]} intensity={0.8} />
      <directionalLight position={[0, 2, 10]} intensity={0.5} />

      <Tunnel beatEnergy={beatEnergy} speed={speed} />
      
      <Player 
        lane={playerLane} 
        isJumping={isJumping}
        targetLane={targetLane}
      />
      
      <Obstacles obstacles={obstacles} beatEnergy={beatEnergy} />

      {/* Optional: Add orbit controls for debugging (remove in production) */}
      {/* <OrbitControls enablePan={false} enableZoom={false} /> */}
    </Canvas>
  );
}
