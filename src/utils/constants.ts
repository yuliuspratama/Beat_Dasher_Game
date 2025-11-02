export const GAME_CONFIG = {
  LANE_COUNT: 4,
  LANE_WIDTH: 1.5,
  TUNNEL_DEPTH: 50,
  PLAYER_SPEED: 0.01, // Base speed - extremely slow (will be modified by difficulty)
  OBSTACLE_SPAWN_DISTANCE: 40, // Obstacle spawn jauh di depan untuk gerakan dari depan jelas
  OBSTACLE_DESPAWN_DISTANCE: -5, // Remove obstacles yang sudah lewat player
  
  // Difficulty multipliers - make easy mode EXTREMELY slow
  DIFFICULTY_MULTIPLIERS: {
    easy: 0.2,    // 20% of base speed - VERY slow (0.01 * 0.2 = 0.002)
    normal: 1.0,  // 100% speed - normal (0.01 * 1.0 = 0.01)
    hard: 2.0,    // 200% speed - fast (0.01 * 2.0 = 0.02)
  },
  JUMP_HEIGHT: 1.5,
  JUMP_DURATION: 0.5,
  LANE_SWITCH_SPEED: 0.1,
  
  SCORING: {
    PERFECT_HIT: 100,
    GOOD_HIT: 50,
    MISS: -10,
    COMBO_MULTIPLIER: 0.1,
    MAX_COMBO_BONUS: 2.0,
  },
  
  TIMING_WINDOWS: {
    PERFECT: 0.1, // seconds
    GOOD: 0.2,
  },
  
  HEALTH: {
    MAX: 100,
    MISS_PENALTY: 20,
  },
  
  COLORS: {
    LANE_0: '#ff0080',
    LANE_1: '#00ff80',
    LANE_2: '#0080ff',
    LANE_3: '#ff8000',
    TUNNEL: '#1a1a2e',
    PLAYER: '#ffffff',
    OBSTACLE: '#ff0000',
    NOTE: '#ffff00',
  },
} as const;

export const LANE_POSITIONS = [
  -GAME_CONFIG.LANE_WIDTH * 1.5,
  -GAME_CONFIG.LANE_WIDTH * 0.5,
  GAME_CONFIG.LANE_WIDTH * 0.5,
  GAME_CONFIG.LANE_WIDTH * 1.5,
] as const;

// Export COLORS as separate constant for easier import
export const COLORS = GAME_CONFIG.COLORS;
