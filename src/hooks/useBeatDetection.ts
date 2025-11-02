import { useMemo } from 'react';
import { BeatInfo } from '@/types/game.types';
import { AudioAnalysis } from '@/types/game.types';

export function useBeatDetection(analysis: AudioAnalysis, currentTime: number) {
  // Get upcoming beats within a time window
  const upcomingBeats = useMemo(() => {
    const lookAhead = 3; // seconds
    return analysis.beats.filter(
      beat => beat.timestamp >= currentTime && beat.timestamp <= currentTime + lookAhead
    );
  }, [analysis.beats, currentTime]);

  // Get the next beat
  const nextBeat = useMemo(() => {
    return analysis.beats.find(beat => beat.timestamp > currentTime) || null;
  }, [analysis.beats, currentTime]);

  // Get the nearest beat (past or future)
  const nearestBeat = useMemo(() => {
    if (analysis.beats.length === 0) return null;
    
    let nearest = analysis.beats[0];
    let minDiff = Math.abs(analysis.beats[0].timestamp - currentTime);
    
    for (const beat of analysis.beats) {
      const diff = Math.abs(beat.timestamp - currentTime);
      if (diff < minDiff) {
        minDiff = diff;
        nearest = beat;
      }
    }
    
    return nearest;
  }, [analysis.beats, currentTime]);

  // Check if we're currently on a beat (within a threshold)
  const isOnBeat = useMemo(() => {
    if (!nearestBeat) return false;
    const threshold = 60 / analysis.bpm / 4; // Quarter of a beat
    return Math.abs(nearestBeat.timestamp - currentTime) < threshold;
  }, [nearestBeat, currentTime, analysis.bpm]);

  // Get beats per second
  const beatsPerSecond = useMemo(() => {
    return analysis.bpm / 60;
  }, [analysis.bpm]);

  // Predict beat timing in the future
  const predictBeats = (count: number, offset: number = 0): BeatInfo[] => {
    const beats: BeatInfo[] = [];
    const beatInterval = 60 / analysis.bpm;
    
    let startTime = currentTime + offset;
    // Align to nearest beat
    if (nextBeat) {
      startTime = nextBeat.timestamp;
    }
    
    for (let i = 0; i < count; i++) {
      beats.push({
        timestamp: startTime + (i * beatInterval),
        energy: 0.5 + (Math.random() * 0.5),
        confidence: 0.8,
      });
    }
    
    return beats;
  };

  return {
    upcomingBeats,
    nextBeat,
    nearestBeat,
    isOnBeat,
    beatsPerSecond,
    predictBeats,
  };
}
