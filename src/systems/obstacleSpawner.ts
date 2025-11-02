import { Obstacle, BeatInfo } from '@/types/game.types';
import { GAME_CONFIG } from '@/utils/constants';

let obstacleIdCounter = 0;

export function generateObstaclePattern(
  beats: BeatInfo[],
  currentZ: number,
  playerZ: number
): Obstacle[] {
  const obstacles: Obstacle[] = [];
  const spawnDistance = playerZ + GAME_CONFIG.OBSTACLE_SPAWN_DISTANCE;
  const despawnDistance = playerZ + GAME_CONFIG.OBSTACLE_DESPAWN_DISTANCE;

  for (const beat of beats) {
    // Convert beat timestamp to z position
    const beatZ = spawnDistance + (beat.timestamp * 10); // Adjust multiplier based on game speed
    
    // Only spawn obstacles ahead of the player and within spawn range
    if (beatZ > playerZ && beatZ < spawnDistance + 20) {
      // Random lane (0-3)
      const lane = Math.floor(Math.random() * GAME_CONFIG.LANE_COUNT);
      
      // Random obstacle type (70% note, 20% barrier, 10% jump)
      const rand = Math.random();
      let type: 'barrier' | 'note' | 'jump' = 'note';
      if (rand > 0.9) {
        type = 'jump';
      } else if (rand > 0.7) {
        type = 'barrier';
      }

      obstacles.push({
        id: `obstacle-${obstacleIdCounter++}`,
        lane,
        z: beatZ,
        type,
        hit: false,
        missed: false,
      });
    }
  }

  return obstacles;
}

export function updateObstacles(
  obstacles: Obstacle[],
  playerZ: number,
  speed: number
): Obstacle[] {
  return obstacles
    .map(obstacle => ({
      ...obstacle,
      z: obstacle.z - speed, // Move obstacle toward player
    }))
    .filter(obstacle => {
      // Remove obstacles that are too far behind
      return obstacle.z > playerZ + GAME_CONFIG.OBSTACLE_DESPAWN_DISTANCE;
    });
}
