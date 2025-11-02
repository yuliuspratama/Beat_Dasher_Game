import { SongMetadata } from '@/types/game.types';
import { getHighScore } from '@/utils/storage';

interface SongSelectProps {
  songs: SongMetadata[];
  onSelectSong: (song: SongMetadata) => void;
  isLoading?: boolean;
  difficulty: 'easy' | 'normal' | 'hard';
  onDifficultyChange: (difficulty: 'easy' | 'normal' | 'hard') => void;
  customBPM: string;
  onBPMChange: (bpm: string) => void;
  showBPMSettings: boolean;
  onToggleBPMSettings: () => void;
}

export function SongSelect({ 
  songs, 
  onSelectSong, 
  isLoading,
  difficulty,
  onDifficultyChange,
  customBPM,
  onBPMChange,
  showBPMSettings,
  onToggleBPMSettings,
}: SongSelectProps) {
  if (songs.length === 0) {
    return (
      <div style={{ 
        position: 'absolute', 
        inset: 0, 
        background: 'linear-gradient(to bottom, #581c87, #000000, #000000)',
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        zIndex: 20
      }}>
        <div style={{ textAlign: 'center', color: 'white' }}>
          <h1 style={{ fontSize: '3rem', fontWeight: 'bold', marginBottom: '1rem' }}>
            Beat Dasher
          </h1>
          <p style={{ fontSize: '1.25rem', color: '#d1d5db', marginBottom: '3rem' }}>
            No songs available
          </p>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="absolute inset-0 bg-gradient-to-b from-purple-900 via-black to-black flex items-center justify-center z-20"
      style={{ 
        position: 'absolute', 
        inset: 0, 
        background: 'linear-gradient(to bottom, #581c87, #000000, #000000)',
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        zIndex: 20
      }}
    >
      <div style={{ textAlign: 'center' }}>
        <h1 style={{ 
          fontSize: '3.75rem', 
          fontWeight: 'bold', 
          color: 'white', 
          marginBottom: '1rem',
          textShadow: '0 4px 6px rgba(0, 0, 0, 0.3)'
        }}>
          Beat Dasher
        </h1>
        <p style={{ 
          fontSize: '1.25rem', 
          color: '#d1d5db', 
          marginBottom: '1.5rem' 
        }}>
          Select a song to start
        </p>

        {/* Difficulty and BPM Settings */}
        <div style={{
          marginBottom: '2rem',
          padding: '1rem',
          background: 'rgba(255, 255, 255, 0.05)',
          borderRadius: '0.5rem',
          border: '1px solid rgba(255, 255, 255, 0.1)'
        }}>
          {/* Difficulty Selection */}
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ 
              display: 'block', 
              color: 'white', 
              marginBottom: '0.5rem',
              fontSize: '0.875rem',
              fontWeight: 'bold'
            }}>
              Difficulty
            </label>
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
              {(['easy', 'normal', 'hard'] as const).map(diff => (
                <button
                  key={diff}
                  onClick={() => onDifficultyChange(diff)}
                  style={{
                    padding: '0.5rem 1rem',
                    borderRadius: '0.25rem',
                    border: `2px solid ${difficulty === diff ? '#8b5cf6' : 'rgba(255, 255, 255, 0.2)'}`,
                    background: difficulty === diff ? 'rgba(139, 92, 246, 0.3)' : 'rgba(255, 255, 255, 0.1)',
                    color: 'white',
                    cursor: 'pointer',
                    textTransform: 'capitalize',
                    fontWeight: difficulty === diff ? 'bold' : 'normal',
                    transition: 'all 0.2s'
                  }}
                >
                  {diff === 'easy' ? 'Mudah' : diff === 'normal' ? 'Normal' : 'Susah'}
                </button>
              ))}
            </div>
            <div style={{ 
              marginTop: '0.5rem', 
              fontSize: '0.75rem', 
              color: '#9ca3af',
              textAlign: 'center'
            }}>
              {difficulty === 'easy' && 'Speed: 20% - SANGAT SANGAT LAMBAT (Sangat Mudah)'}
              {difficulty === 'normal' && 'Speed: 100% - Normal'}
              {difficulty === 'hard' && 'Speed: 200% - Lebih Cepat'}
            </div>
          </div>

          {/* BPM Settings */}
          <div>
            <button
              onClick={onToggleBPMSettings}
              style={{
                padding: '0.5rem 1rem',
                borderRadius: '0.25rem',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                background: showBPMSettings ? 'rgba(139, 92, 246, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                color: 'white',
                cursor: 'pointer',
                fontSize: '0.875rem',
                width: '100%'
              }}
            >
              {showBPMSettings ? '▼' : '▶'} Manual BPM Settings
            </button>
            
            {showBPMSettings && (
              <div style={{ marginTop: '0.75rem' }}>
                <label style={{ 
                  display: 'block', 
                  color: 'white', 
                  marginBottom: '0.5rem',
                  fontSize: '0.875rem'
                }}>
                  Custom BPM (kosongkan untuk auto-detect)
                </label>
                <input
                  type="number"
                  value={customBPM}
                  onChange={(e) => onBPMChange(e.target.value)}
                  placeholder="120"
                  min="60"
                  max="200"
                  style={{
                    width: '100%',
                    padding: '0.5rem',
                    borderRadius: '0.25rem',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    background: 'rgba(0, 0, 0, 0.3)',
                    color: 'white',
                    fontSize: '1rem'
                  }}
                />
                <div style={{ 
                  marginTop: '0.5rem', 
                  fontSize: '0.75rem', 
                  color: '#9ca3af'
                }}>
                  Kosongkan untuk menggunakan BPM otomatis dari lagu
                </div>
              </div>
            )}
          </div>
        </div>

        <div style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          gap: '1rem', 
          maxWidth: '42rem',
          margin: '0 auto'
        }}>
          {songs.map(song => {
            const highScore = getHighScore(song.id);
            return (
              <button
                key={song.id}
                onClick={() => onSelectSong(song)}
                disabled={isLoading}
                style={{
                  width: '100%',
                  background: isLoading ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.1)',
                  backdropFilter: 'blur(4px)',
                  border: '2px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: '0.5rem',
                  padding: '1.5rem',
                  textAlign: 'left',
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                  opacity: isLoading ? 0.5 : 1,
                  transition: 'all 0.3s',
                  color: 'white'
                }}
                onMouseEnter={(e) => {
                  if (!isLoading) {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.4)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isLoading) {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)';
                  }
                }}
              >
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center' 
                }}>
                  <div>
                    <h3 style={{ 
                      fontSize: '1.5rem', 
                      fontWeight: 'bold', 
                      color: 'white', 
                      marginBottom: '0.5rem' 
                    }}>
                      {song.name}
                    </h3>
                    <div style={{ 
                      display: 'flex', 
                      gap: '1rem', 
                      fontSize: '0.875rem', 
                      color: '#9ca3af' 
                    }}>
                      {song.bpm && <span>BPM: {song.bpm}</span>}
                      <span style={{ textTransform: 'capitalize' }}>{song.difficulty}</span>
                      {highScore && (
                        <span style={{ color: '#fbbf24' }}>
                          Best: {highScore.score.toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>
                  <div style={{ fontSize: '2.25rem' }}>▶</div>
                </div>
              </button>
            );
          })}
        </div>

        {isLoading && (
          <div style={{ 
            marginTop: '2rem', 
            color: 'white', 
            fontSize: '1.125rem' 
          }}>
            Loading song...
          </div>
        )}
      </div>
    </div>
  );
}
