import { useState, useEffect, useRef } from 'react';
import { GameCanvas } from './components/GameCanvas';
import { ScoreDisplay } from './components/UI/ScoreDisplay';
import { SongSelect } from './components/UI/SongSelect';
import { GameOver } from './components/UI/GameOver';
import { useGameState } from './hooks/useGameState';
import { useAudioAnalysis } from './hooks/useAudioAnalysis';
import { useBeatDetection } from './hooks/useBeatDetection';
import { useControls } from './hooks/useControls';
import { checkCollision } from './utils/collisionSystem';
import { calculateScore } from './utils/scoringSystem';
import { generateObstaclePattern, updateObstacles } from './systems/obstacleSpawner';
import { saveHighScore } from './utils/storage';
import { SongMetadata, Obstacle } from './types/game.types';
import { GAME_CONFIG } from './utils/constants';
import './App.css';

const SONGS: SongMetadata[] = [
  {
    id: 'cascade',
    name: 'Cascade Breathe',
    file: '/Music/cascade-breathe-future-garage-412839.mp3',
    difficulty: 'medium',
  },
  {
    id: 'groovy',
    name: 'Groovy Vibe',
    file: '/Music/groovy-vibe-427121.mp3',
    difficulty: 'easy',
  },
];

export default function App() {
  const {
    state: gameState,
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
  } = useGameState();
  
  const [selectedDifficulty, setSelectedDifficulty] = useState<'easy' | 'normal' | 'hard'>('normal');
  const [customBPM, setCustomBPM] = useState<string>('');
  const [showBPMSettings, setShowBPMSettings] = useState(false);

  const {
    analysis,
    loadSong,
    play,
    pause,
    stop,
    getBassEnergy,
    getCurrentTime,
  } = useAudioAnalysis();

  // Use initial currentTime for beat detection to avoid calling getCurrentTime() on every render
  const [currentTime, setCurrentTime] = useState(0);
  
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(getCurrentTime());
    }, 100);
    return () => clearInterval(interval);
  }, [getCurrentTime]);

  const { upcomingBeats, isOnBeat } = useBeatDetection(analysis, currentTime);

  const [obstacles, setObstacles] = useState<Obstacle[]>([]);
  const [targetLane, setTargetLane] = useState(1);
  const jumpProgressRef = useRef(0);
  const lastObstacleSpawnRef = useRef(0);
  const playerZ = 0; // Player stays at z=0, obstacles move toward player

  // Handle song selection
  const handleSelectSong = async (song: SongMetadata) => {
    try {
      // Apply settings before loading
      const bpmToUse = customBPM ? parseFloat(customBPM) : undefined;
      if (bpmToUse && bpmToUse > 0) {
        updateSettings({ customBPM: bpmToUse, difficulty: selectedDifficulty });
      } else {
        updateSettings({ difficulty: selectedDifficulty });
      }
      
      await loadSong(song.file, bpmToUse);
      startGame(song);
      play();
    } catch (error) {
      console.error('Failed to start game:', error);
    }
  };

  // Handle controls
  const handleLaneLeft = () => {
    if (gameState.status !== 'playing') return;
    const newLane = Math.max(0, gameState.currentLane - 1);
    setTargetLane(newLane);
    setLane(newLane);
  };

  const handleLaneRight = () => {
    if (gameState.status !== 'playing') return;
    const newLane = Math.min(GAME_CONFIG.LANE_COUNT - 1, gameState.currentLane + 1);
    setTargetLane(newLane);
    setLane(newLane);
  };

  const handleJump = () => {
    if (gameState.status !== 'playing' || gameState.isJumping) return;
    setJumping(true);
    
    setTimeout(() => {
      setJumping(false);
    }, GAME_CONFIG.JUMP_DURATION * 1000);
  };

  const handlePause = () => {
    if (gameState.status === 'playing') {
      pause();
      pauseGame();
    } else if (gameState.status === 'paused') {
      play();
      resumeGame();
    }
  };

  useControls({
    onLaneLeft: handleLaneLeft,
    onLaneRight: handleLaneRight,
    onJump: handleJump,
    onPause: handlePause,
  });

  // Game loop
  useEffect(() => {
    if (gameState.status !== 'playing') return;

    let animationFrameId: number;
    const gameLoop = () => {
      const currentTime = getCurrentTime();
      const beatEnergy = getBassEnergy();
      // Apply difficulty multiplier to speed
      const baseSpeed = GAME_CONFIG.PLAYER_SPEED;
      const speed = baseSpeed * gameState.settings.speedMultiplier;
      
      // Debug logging disabled for production
      // Uncomment for troubleshooting:
      // if (Math.random() < 0.01) {
      //   console.log('Game Speed:', speed, 'Multiplier:', gameState.settings.speedMultiplier, 'Difficulty:', gameState.settings.difficulty);
      // }

      // Update player position (moved forward in tunnel)
      // Player stays at z=0, obstacles move backward

      // Spawn obstacles continuously based on beats
      // Player is at z=0, obstacles spawn at z>0 and move toward player (z decreases)
      const spawnDistance = GAME_CONFIG.OBSTACLE_SPAWN_DISTANCE;
      
      // Spawn obstacles more frequently and consistently
      // Use a Set to track spawned beat timestamps more reliably
      if (analysis.beats.length > 0) {
        // Track which beats have been spawned using a ref to persist across renders
        const spawnedBeatTimestamps = new Set(
          obstacles.map(obs => {
            // Extract timestamp from obstacle ID
            const match = obs.id.match(/obstacle-([\d.]+)-/);
            if (match) {
              return parseFloat(match[1]);
            }
            return null;
          }).filter((ts): ts is number => ts !== null)
        );
        
        // Get all beats that should be spawned (3-10 seconds ahead for better visibility at slow speed)
        // Obstacle spawn dari jauh di depan untuk gerakan jelas dari depan
        const beatsToSpawn = analysis.beats.filter(beat => {
          const timeDiff = beat.timestamp - currentTime;
          // Spawn obstacles 3-10 seconds ahead (longer window for very slow speed)
          return timeDiff > 3 && timeDiff < 10 && !spawnedBeatTimestamps.has(beat.timestamp);
        });
        
        // Spawn up to 5 obstacles per frame to ensure continuous spawning
        const newObstacles = beatsToSpawn
          .slice(0, 5)
          .map(beat => {
            const timeDiff = beat.timestamp - currentTime;
            // Calculate z position: obstacle needs to travel from spawnDistance to player (z=0) in timeDiff seconds
            // Obstacle datang dari depan (z positif besar) menuju player (z=0)
            // Speed is per frame (60fps), so total distance = timeDiff * 60 * speed
            const effectiveSpeed = speed; // Already includes multiplier
            const distanceToTravel = timeDiff * 60 * effectiveSpeed;
            // Obstacle spawn jauh di depan dan bergerak ke player
            const z = spawnDistance + distanceToTravel;
            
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
            
            return {
              id: `obstacle-${beat.timestamp.toFixed(3)}-${lane}-${type}-${Math.random().toString(36).substr(2, 5)}`,
              lane,
              z,
              type,
              hit: false,
              missed: false,
            };
          });
        
        if (newObstacles.length > 0) {
          setObstacles(prev => {
            // Avoid duplicates by checking both ID and approximate timestamp
            const existingIds = new Set(prev.map(o => o.id));
            const uniqueObstacles = newObstacles.filter(o => !existingIds.has(o.id));
            
            if (uniqueObstacles.length > 0) {
              return [...prev, ...uniqueObstacles];
            }
            return prev;
          });
        }
      }

      // Update obstacles - move them toward player
      setObstacles(prev => {
        const updated = updateObstacles(prev, playerZ, speed);
        
        // Mark obstacles as missed if they're past the player
        return updated.map(obs => {
          if (obs.z < playerZ - 1 && !obs.missed && !obs.hit) {
            return { ...obs, missed: true };
          }
          return obs;
        });
      });

      // Check collisions
      const collision = checkCollision(
        gameState.currentLane,
        playerZ,
        gameState.isJumping,
        jumpProgressRef.current,
        obstacles,
        currentTime,
        analysis.beats.map(b => b.timestamp)
      );

      if (collision.hit && collision.timing && collision.obstacleId) {
        const scoreResult = calculateScore(collision, gameState.combo, gameState.health);
        
        // Mark obstacle as hit
        setObstacles(prev =>
          prev.map(obs =>
            obs.id === collision.obstacleId ? { ...obs, hit: true } : obs
          )
        );

        updateScore(scoreResult.points, scoreResult.newCombo, scoreResult.healthChange);

        if (collision.timing === 'miss') {
          resetCombo();
        }

        // Check game over condition after health update
        // Note: health will be updated in the next render, so check the new value
        const newHealth = Math.max(0, gameState.health + scoreResult.healthChange);
        if (newHealth <= 0) {
          if (gameState.currentSong) {
            saveHighScore(gameState.currentSong.id, gameState.score + scoreResult.points, Math.max(gameState.maxCombo, scoreResult.maxCombo));
          }
          endGame();
          stop();
          return;
        }
      }

      // Check if song ended
      if (currentTime >= analysis.duration && analysis.isPlaying) {
        if (gameState.currentSong) {
          saveHighScore(gameState.currentSong.id, gameState.score, gameState.maxCombo);
        }
        endGame();
        stop();
        return;
      }

      // Update jump progress
      if (gameState.isJumping) {
        jumpProgressRef.current += 1 / 60 / GAME_CONFIG.JUMP_DURATION;
        if (jumpProgressRef.current >= 1) {
          jumpProgressRef.current = 0;
        }
      } else {
        jumpProgressRef.current = 0;
      }

      animationFrameId = requestAnimationFrame(gameLoop);
    };

    gameLoop();

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [
    gameState.status,
    gameState.currentLane,
    gameState.isJumping,
    gameState.combo,
    gameState.health,
    gameState.settings,
    obstacles,
    analysis.beats,
    analysis.duration,
    currentTime,
    getCurrentTime,
    getBassEnergy,
    updateScore,
    resetCombo,
    endGame,
    stop,
  ]);

  // Handle game over
  const handleRestart = async () => {
    const currentSong = gameState.currentSong;
    const currentSettings = gameState.settings;
    resetGame();
    setObstacles([]);
    setTargetLane(1);
    lastObstacleSpawnRef.current = 0;
    
    // Restore settings after reset
    updateSettings(currentSettings);
    
    if (currentSong) {
      try {
        const bpmToUse = currentSettings.customBPM;
        await loadSong(currentSong.file, bpmToUse);
        startGame(currentSong);
        play();
      } catch (error) {
        console.error('Failed to restart game:', error);
      }
    }
  };

  const handleBackToMenu = () => {
    stop();
    resetGame();
    setObstacles([]);
    setTargetLane(1);
    lastObstacleSpawnRef.current = 0;
  };

  const beatEnergy = getBassEnergy();

  // Debug logging disabled for production
  // Uncomment for troubleshooting:
  // useEffect(() => {
  //   console.log('Game State:', gameState.status);
  // }, [gameState.status]);

  return (
    <div className="app-container" style={{ width: '100%', height: '100%', position: 'relative', background: '#000000' }}>
      <div className="canvas-wrapper" style={{ width: '100%', height: '100%', position: 'relative' }}>
        {gameState.status !== 'idle' && gameState.status !== 'gameOver' && (
          <GameCanvas
            playerLane={gameState.currentLane}
            isJumping={gameState.isJumping}
            targetLane={targetLane}
            obstacles={obstacles}
            beatEnergy={beatEnergy}
            speed={GAME_CONFIG.PLAYER_SPEED * gameState.settings.speedMultiplier}
          />
        )}

        {gameState.status === 'playing' && (
          <ScoreDisplay gameState={gameState} />
        )}

        {gameState.status === 'idle' && (
          <SongSelect 
            songs={SONGS} 
            onSelectSong={handleSelectSong}
            difficulty={selectedDifficulty}
            onDifficultyChange={setSelectedDifficulty}
            customBPM={customBPM}
            onBPMChange={setCustomBPM}
            showBPMSettings={showBPMSettings}
            onToggleBPMSettings={() => setShowBPMSettings(!showBPMSettings)}
          />
        )}
        
        {/* Debug: Show if nothing is rendering */}
        {gameState.status !== 'idle' && gameState.status !== 'playing' && gameState.status !== 'paused' && gameState.status !== 'gameOver' && (
          <div style={{ 
            position: 'absolute', 
            inset: 0, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            color: 'white',
            fontSize: '2rem',
            zIndex: 100
          }}>
            Unknown state: {gameState.status}
          </div>
        )}

        {gameState.status === 'gameOver' && (
          <GameOver
            gameState={gameState}
            onRestart={handleRestart}
            onBackToMenu={handleBackToMenu}
          />
        )}

        {gameState.status === 'paused' && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-20">
            <div className="bg-gray-900 rounded-lg p-8 text-white text-center">
              <h2 className="text-4xl font-bold mb-4">Paused</h2>
              <p className="text-lg text-gray-400">Press P or ESC to resume</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
