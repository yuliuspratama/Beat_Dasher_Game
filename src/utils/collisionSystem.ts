import { Obstacle, GameState } from '@/types/game.types';
import { GAME_CONFIG, LANE_POSITIONS } from '@/utils/constants';

export interface CollisionResult {
  hit: boolean;
  timing: 'perfect' | 'good' | 'miss' | null;
  obstacleId: string | null;
}

export function checkCollision(
  playerLane: number,
  playerZ: number,
  isJumping: boolean,
  jumpProgress: number,
  obstacles: Obstacle[],
  audioTime: number,
  beatTimings: number[]
): CollisionResult {
  const playerY = isJumping ? GAME_CONFIG.JUMP_HEIGHT * Math.sin(jumpProgress * Math.PI) : 0;
  const isAbove = playerY > 0.5;

  for (const obstacle of obstacles) {
    if (obstacle.hit || obstacle.missed) continue;
    if (obstacle.lane !== playerLane) continue;

    const distance = Math.abs(obstacle.z - playerZ);
    
    // Check if obstacle is in collision range (larger range for better gameplay)
    if (distance < 1.0) {
      // Check if player needs to jump for this obstacle
      if (obstacle.type === 'jump' && !isAbove) {
        // Player didn't jump, collision!
        return {
          hit: true,
          timing: 'miss',
          obstacleId: obstacle.id,
        };
      }

      if (obstacle.type === 'barrier' && isAbove) {
        // Player is jumping but hit a barrier that needs to be ducked (shouldn't happen in current design)
        continue;
      }

      // Check timing window
      const beatTiming = findNearestBeat(obstacle.z, beatTimings);
      const timeDiff = Math.abs(audioTime - beatTiming);
      
      let timing: 'perfect' | 'good' | 'miss' = 'miss';
      if (timeDiff < GAME_CONFIG.TIMING_WINDOWS.PERFECT) {
        timing = 'perfect';
      } else if (timeDiff < GAME_CONFIG.TIMING_WINDOWS.GOOD) {
        timing = 'good';
      }

      return {
        hit: true,
        timing,
        obstacleId: obstacle.id,
      };
    }

    // Note: Marking obstacles as missed is handled by the caller to avoid mutation
  }

  return {
    hit: false,
    timing: null,
    obstacleId: null,
  };
}

function findNearestBeat(z: number, beatTimings: number[]): number {
  // Convert z position to approximate audio time
  // This is a simplified conversion - you may need to adjust based on your game speed
  const approximateTime = z / 10; // Adjust divisor based on actual speed
  
  let nearest = beatTimings[0];
  let minDiff = Math.abs(beatTimings[0] - approximateTime);
  
  for (const beat of beatTimings) {
    const diff = Math.abs(beat - approximateTime);
    if (diff < minDiff) {
      minDiff = diff;
      nearest = beat;
    }
  }
  
  return nearest;
}
