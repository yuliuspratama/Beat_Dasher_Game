import { GAME_CONFIG } from '@/utils/constants';
import { GameState } from '@/types/game.types';

interface ScoreDisplayProps {
  gameState: GameState;
}

export function ScoreDisplay({ gameState }: ScoreDisplayProps) {
  const healthPercentage = (gameState.health / GAME_CONFIG.HEALTH.MAX) * 100;

  return (
    <div className="absolute top-4 left-4 right-4 z-10 pointer-events-none">
      <div className="flex justify-between items-start">
        <div className="bg-black/70 backdrop-blur-sm rounded-lg p-4 text-white">
          <div className="text-3xl font-bold mb-2">{gameState.score.toLocaleString()}</div>
          <div className="text-lg">
            Combo: <span className="font-bold text-yellow-400">{gameState.combo}x</span>
          </div>
          {gameState.maxCombo > 0 && (
            <div className="text-sm text-gray-400">
              Max Combo: {gameState.maxCombo}x
            </div>
          )}
        </div>

        <div className="bg-black/70 backdrop-blur-sm rounded-lg p-4 text-white">
          <div className="text-sm mb-2">Health</div>
          <div className="w-48 h-4 bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full transition-all duration-300 rounded-full"
              style={{
                width: `${healthPercentage}%`,
                backgroundColor: healthPercentage > 50 ? '#10b981' : healthPercentage > 25 ? '#f59e0b' : '#ef4444',
              }}
            />
          </div>
          <div className="text-xs mt-1 text-gray-400">{gameState.health}/{GAME_CONFIG.HEALTH.MAX}</div>
        </div>
      </div>
    </div>
  );
}
