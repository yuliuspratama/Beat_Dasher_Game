import { GAME_CONFIG } from '@/utils/constants';
import { CollisionResult } from '@/utils/collisionSystem';

export interface ScoreResult {
  points: number;
  newCombo: number;
  maxCombo: number;
  healthChange: number;
}

export function calculateScore(
  collision: CollisionResult,
  currentCombo: number,
  currentHealth: number
): ScoreResult {
  if (!collision.hit || !collision.timing) {
    return {
      points: 0,
      newCombo: 0,
      maxCombo: 0,
      healthChange: 0,
    };
  }

  let points = 0;
  let newCombo = currentCombo;
  let healthChange = 0;

  if (collision.timing === 'perfect') {
    points = GAME_CONFIG.SCORING.PERFECT_HIT;
    newCombo = currentCombo + 1;
  } else if (collision.timing === 'good') {
    points = GAME_CONFIG.SCORING.GOOD_HIT;
    newCombo = currentCombo + 1;
  } else if (collision.timing === 'miss') {
    points = GAME_CONFIG.SCORING.MISS;
    newCombo = 0;
    healthChange = -GAME_CONFIG.HEALTH.MISS_PENALTY;
  }

  // Apply combo multiplier
  const comboMultiplier = Math.min(
    1 + (newCombo * GAME_CONFIG.SCORING.COMBO_MULTIPLIER),
    GAME_CONFIG.SCORING.MAX_COMBO_BONUS
  );
  points = Math.floor(points * comboMultiplier);

  const newHealth = Math.max(0, Math.min(GAME_CONFIG.HEALTH.MAX, currentHealth + healthChange));

  return {
    points,
    newCombo,
    maxCombo: Math.max(currentCombo, newCombo),
    healthChange,
  };
}
