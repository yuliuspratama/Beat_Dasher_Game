export interface SongMetadata {
  id: string;
  name: string;
  file: string;
  bpm?: number;
  difficulty: 'easy' | 'medium' | 'hard';
  duration?: number;
}

export interface GameSettings {
  difficulty: 'easy' | 'normal' | 'hard';
  customBPM?: number;
  speedMultiplier: number;
}

export interface GameState {
  status: 'idle' | 'playing' | 'paused' | 'gameOver';
  score: number;
  combo: number;
  maxCombo: number;
  health: number;
  currentLane: number;
  isJumping: boolean;
  currentSong: SongMetadata | null;
  settings: GameSettings;
}

export interface Obstacle {
  id: string;
  lane: number; // 0-3
  z: number; // position in tunnel
  type: 'barrier' | 'note' | 'jump';
  hit: boolean;
  missed: boolean;
}

export interface BeatInfo {
  timestamp: number;
  energy: number;
  confidence: number;
}

export interface AudioAnalysis {
  bpm: number;
  beats: BeatInfo[];
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  audioContext: AudioContext | null;
  analyser: AnalyserNode | null;
}
