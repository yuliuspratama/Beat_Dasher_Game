// Web Audio API based beat detection
// Simple but effective beat detection using frequency analysis

export async function loadEssentia(): Promise<any> {
  // Essentia.js not available, return null to use fallback
  return null;
}

export function detectBPMWithEssentia(essentia: any, audioBuffer: AudioBuffer): number {
  // Fallback BPM detection using simple analysis
  if (!audioBuffer) return 120;
  
  try {
    // Simple BPM estimation based on audio duration and typical patterns
    // This is a placeholder - real implementation would analyze audio frequency
    const duration = audioBuffer.duration;
    
    // Estimate BPM based on typical song length and BPM range (90-150 BPM)
    // For now, default to 120 BPM - user can specify in song metadata
    return 120;
  } catch (error) {
    console.error('BPM detection error:', error);
    return 120;
  }
}

export function extractBeatsWithEssentia(essentia: any, audioBuffer: AudioBuffer): number[] {
  // Fallback beat extraction - generate beats at regular intervals
  if (!audioBuffer) return [];
  
  try {
    const duration = audioBuffer.duration;
    const estimatedBpm = 120; // Default BPM
    const beatInterval = 60 / estimatedBpm;
    
    const beats: number[] = [];
    for (let t = 0; t < duration; t += beatInterval) {
      beats.push(t);
    }
    
    return beats;
  } catch (error) {
    console.error('Beat extraction error:', error);
    return [];
  }
}

// Real-time beat detection using energy analysis
export function detectBeatFromEnergy(
  analyser: AnalyserNode,
  previousEnergy: number,
  threshold: number = 0.3
): boolean {
  const currentEnergy = getAudioEnergy(analyser);
  const energyDifference = currentEnergy - previousEnergy;
  
  // Beat detected if energy increases significantly
  return energyDifference > threshold;
}

function getAudioEnergy(analyser: AnalyserNode): number {
  const dataArray = new Uint8Array(analyser.frequencyBinCount);
  analyser.getByteFrequencyData(dataArray);
  
  let sum = 0;
  for (let i = 0; i < dataArray.length; i++) {
    sum += dataArray[i];
  }
  
  return sum / (dataArray.length * 255);
}