import { useState, useCallback } from 'react';
import { GameState, SongMetadata, Obstacle, GameSettings } from '@/types/game.types';
import { GAME_CONFIG } from '@/utils/constants';

const defaultSettings: GameSettings = {
  difficulty: 'normal',
  speedMultiplier: GAME_CONFIG.DIFFICULTY_MULTIPLIERS.normal,
};

const initialState: GameState = {
  status: 'idle',
  score: 0,
  combo: 0,
  maxCombo: 0,
  health: GAME_CONFIG.HEALTH.MAX,
  currentLane: 1,
  isJumping: false,
  currentSong: null,
  settings: defaultSettings,
};

export function useGameState() {
  const [state, setState] = useState<GameState>(initialState);

  const startGame = useCallback((song: SongMetadata) => {
    setState(prev => ({
      ...initialState,
      status: 'playing',
      currentSong: song,
      settings: prev.settings, // Preserve current settings
    }));
  }, []);

  const pauseGame = useCallback(() => {
    setState(prev => ({
      ...prev,
      status: 'paused',
    }));
  }, []);

  const resumeGame = useCallback(() => {
    setState(prev => ({
      ...prev,
      status: 'playing',
    }));
  }, []);

  const endGame = useCallback(() => {
    setState(prev => ({
      ...prev,
      status: 'gameOver',
    }));
  }, []);

  const updateScore = useCallback((points: number, newCombo: number, healthChange: number) => {
    setState(prev => ({
      ...prev,
      score: prev.score + points,
      combo: newCombo,
      maxCombo: Math.max(prev.maxCombo, newCombo),
      health: Math.max(0, Math.min(GAME_CONFIG.HEALTH.MAX, prev.health + healthChange)),
    }));
  }, []);

  const resetCombo = useCallback(() => {
    setState(prev => ({
      ...prev,
      combo: 0,
    }));
  }, []);

  const setLane = useCallback((lane: number) => {
    setState(prev => ({
      ...prev,
      currentLane: Math.max(0, Math.min(GAME_CONFIG.LANE_COUNT - 1, lane)),
    }));
  }, []);

  const setJumping = useCallback((isJumping: boolean) => {
    setState(prev => ({
      ...prev,
      isJumping,
    }));
  }, []);

  const resetGame = useCallback(() => {
    setState(prev => ({
      ...initialState,
      settings: prev.settings, // Keep settings
    }));
  }, []);

  const updateSettings = useCallback((settings: Partial<GameSettings>) => {
    setState(prev => {
      const newSettings = { ...prev.settings, ...settings };
      
      // Calculate speed multiplier based on difficulty
      if (settings.difficulty) {
        newSettings.speedMultiplier = GAME_CONFIG.DIFFICULTY_MULTIPLIERS[settings.difficulty];
      }
      
      return {
        ...prev,
        settings: newSettings,
      };
    });
  }, []);

  return {
    state,
    startGame,
    pauseGame,
    resumeGame,
    endGame,
    updateScore,
    resetCombo,
    setLane,
    setJumping,
    resetGame,
    updateSettings,
  };
}
