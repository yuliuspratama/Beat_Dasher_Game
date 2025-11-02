import { useState, useEffect, useRef, useCallback } from 'react';
import { AudioAnalysis, BeatInfo } from '@/types/game.types';
import { AudioSystem } from '@/systems/audioSystem';
import { detectBPMWithEssentia, extractBeatsWithEssentia } from '@/utils/essentiaLoader';
import { getBassEnergy } from '@/utils/audioUtils';

interface AudioAnalysisOptions {
  customBPM?: number;
}

export function useAudioAnalysis() {
  const [analysis, setAnalysis] = useState<AudioAnalysis>({
    bpm: 120,
    beats: [],
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    audioContext: null,
    analyser: null,
  });
  
  const customBPMRef = useRef<number | undefined>(undefined);

  const audioSystemRef = useRef<AudioSystem | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      audioSystemRef.current?.dispose();
    };
  }, []);

  const loadSong = async (url: string, customBPM?: number): Promise<void> => {
    customBPMRef.current = customBPM;
    try {
      const audioSystem = new AudioSystem();
      await audioSystem.loadAudio(url);
      await audioSystem.initialize();
      
      audioSystemRef.current = audioSystem;

      const state = audioSystem.getState();
      const audioBuffer = audioSystem.getAudioBuffer();

      // Detect BPM and generate beats
      // Use custom BPM if provided, otherwise detect or use default
      let bpm = customBPMRef.current || 120;
      let beats: BeatInfo[] = [];

      // Only detect BPM if not using custom BPM
      if (audioBuffer && !customBPMRef.current) {
        const detectedBpm = detectBPMWithEssentia(null, audioBuffer);
        if (detectedBpm > 0) {
          bpm = detectedBpm;
        }
      }
      
      // Always generate beats based on BPM (even if detection failed)
      const estimatedBpm = bpm;
      const beatInterval = 60 / estimatedBpm;
      
      // Generate beats throughout the entire song
      for (let t = 0; t < state.duration; t += beatInterval) {
        // Check if beat already exists (avoid duplicates)
        const existingBeat = beats.find(b => Math.abs(b.timestamp - t) < 0.1);
        if (!existingBeat) {
          beats.push({
            timestamp: t,
            energy: 0.5 + (Math.random() * 0.5),
            confidence: 0.7,
          });
        }
      }
      
      // Sort beats by timestamp
      beats.sort((a, b) => a.timestamp - b.timestamp);

      setAnalysis({
        bpm,
        beats,
        isPlaying: false,
        currentTime: 0,
        duration: state.duration,
        audioContext: state.audioContext,
        analyser: state.analyser,
      });
    } catch (error) {
      console.error('Failed to load song:', error);
      throw error;
    }
  };

  const play = () => {
    audioSystemRef.current?.play();
    updateAnalysis();
  };

  const pause = () => {
    audioSystemRef.current?.pause();
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
  };

  const stop = () => {
    audioSystemRef.current?.stop();
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
  };

  const updateAnalysis = () => {
    if (!audioSystemRef.current) return;

    const currentTime = audioSystemRef.current.getCurrentTime();
    const analyser = audioSystemRef.current.getAnalyser();
    const bassEnergy = analyser ? getBassEnergy(analyser) : 0;

    setAnalysis(prev => ({
      ...prev,
      currentTime,
      isPlaying: audioSystemRef.current?.getState().isPlaying || false,
    }));

    // Update beat energy based on real-time audio analysis
    if (analyser && analysis.beats.length > 0) {
      const currentBeatIndex = analysis.beats.findIndex(
        beat => beat.timestamp > currentTime
      );
      
      if (currentBeatIndex > 0) {
        const updatedBeats = [...analysis.beats];
        // Update energy for nearby beats
        for (let i = Math.max(0, currentBeatIndex - 5); i < Math.min(updatedBeats.length, currentBeatIndex + 5); i++) {
          const beat = updatedBeats[i];
          const timeDiff = Math.abs(beat.timestamp - currentTime);
          if (timeDiff < 0.5) {
            updatedBeats[i] = {
              ...beat,
              energy: Math.max(beat.energy, bassEnergy * 2),
            };
          }
        }
        setAnalysis(prev => ({ ...prev, beats: updatedBeats }));
      }
    }

    if (audioSystemRef.current.getState().isPlaying) {
      animationFrameRef.current = requestAnimationFrame(updateAnalysis);
    }
  };

  const getBassEnergyValue = (): number => {
    return audioSystemRef.current?.getBassEnergy() || 0;
  };

  const getCurrentTime = (): number => {
    return audioSystemRef.current?.getCurrentTime() || 0;
  };

  const updateBPM = useCallback((newBPM: number) => {
    if (newBPM > 0) {
      setAnalysis(prev => {
        // Regenerate beats with new BPM
        const beatInterval = 60 / newBPM;
        const beats: BeatInfo[] = [];
        
        for (let t = 0; t < prev.duration; t += beatInterval) {
          beats.push({
            timestamp: t,
            energy: 0.5 + (Math.random() * 0.5),
            confidence: 0.8,
          });
        }
        
        beats.sort((a, b) => a.timestamp - b.timestamp);
        
        return {
          ...prev,
          bpm: newBPM,
          beats,
        };
      });
    }
  }, []);

  return {
    analysis,
    loadSong,
    play,
    pause,
    stop,
    getBassEnergy: getBassEnergyValue,
    getCurrentTime,
    updateBPM,
  };
}
