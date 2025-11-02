import { GameState } from '@/types/game.types';
import { getHighScore } from '@/utils/storage';

interface GameOverProps {
  gameState: GameState;
  onRestart: () => void;
  onBackToMenu: () => void;
}

export function GameOver({ gameState, onRestart, onBackToMenu }: GameOverProps) {
  const highScore = gameState.currentSong 
    ? getHighScore(gameState.currentSong.id)
    : null;
  
  const isNewRecord = highScore ? gameState.score > highScore.score : true;

  return (
    <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-30">
      <div className="bg-gray-900 rounded-2xl p-12 max-w-md w-full text-center border-2 border-white/20">
        <h2 className="text-5xl font-bold text-white mb-6">Game Over</h2>
        
        {isNewRecord && (
          <div className="bg-yellow-500/20 border-2 border-yellow-500 rounded-lg p-4 mb-6">
            <div className="text-yellow-400 font-bold text-xl">🎉 New High Score! 🎉</div>
          </div>
        )}
        
        <div className="space-y-4 mb-8">
          <div>
            <div className="text-gray-400 text-sm mb-1">Final Score</div>
            <div className="text-4xl font-bold text-white">{gameState.score.toLocaleString()}</div>
            {highScore && !isNewRecord && (
              <div className="text-sm text-gray-500 mt-1">
                Best: {highScore.score.toLocaleString()}
              </div>
            )}
          </div>
          
          <div>
            <div className="text-gray-400 text-sm mb-1">Max Combo</div>
            <div className="text-3xl font-bold text-yellow-400">{gameState.maxCombo}x</div>
          </div>
        </div>

        <div className="space-y-3">
          <button
            onClick={onRestart}
            className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-4 px-8 rounded-lg transition-colors duration-200"
          >
            Play Again
          </button>
          
          <button
            onClick={onBackToMenu}
            className="w-full bg-gray-700 hover:bg-gray-600 text-white font-bold py-4 px-8 rounded-lg transition-colors duration-200"
          >
            Back to Menu
          </button>
        </div>
      </div>
    </div>
  );
}
