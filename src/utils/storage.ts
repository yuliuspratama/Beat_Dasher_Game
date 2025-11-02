// Local storage utilities for high scores

const STORAGE_KEY = 'beatDasherHighScores';

export interface HighScore {
  songId: string;
  score: number;
  maxCombo: number;
  date: number;
}

export function saveHighScore(songId: string, score: number, maxCombo: number): void {
  try {
    const scores = getHighScores();
    const existingIndex = scores.findIndex(s => s.songId === songId);
    
    const newScore: HighScore = {
      songId,
      score,
      maxCombo,
      date: Date.now(),
    };

    if (existingIndex >= 0) {
      // Update if better score
      if (score > scores[existingIndex].score) {
        scores[existingIndex] = newScore;
      }
    } else {
      scores.push(newScore);
    }

    // Sort by score descending
    scores.sort((a, b) => b.score - a.score);

    localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
  } catch (error) {
    console.error('Failed to save high score:', error);
  }
}

export function getHighScores(): HighScore[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    return JSON.parse(data);
  } catch (error) {
    console.error('Failed to load high scores:', error);
    return [];
  }
}

export function getHighScore(songId: string): HighScore | null {
  const scores = getHighScores();
  return scores.find(s => s.songId === songId) || null;
}
