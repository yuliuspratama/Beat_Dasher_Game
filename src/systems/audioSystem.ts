import { createAudioContext, loadAudioFile, createAnalyserNode, getBassEnergy } from '@/utils/audioUtils';

export interface AudioPlaybackState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  audioContext: AudioContext | null;
  analyser: AnalyserNode | null;
  source: AudioBufferSourceNode | null;
  gainNode: GainNode | null;
}

export class AudioSystem {
  private state: AudioPlaybackState = {
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    audioContext: null,
    analyser: null,
    source: null,
    gainNode: null,
  };

  private startTime: number = 0;
  private pauseTime: number = 0;
  private animationFrame: number | null = null;
  private audioBuffer: AudioBuffer | null = null;

  async loadAudio(url: string): Promise<void> {
    try {
      this.audioBuffer = await loadAudioFile(url);
      this.state.duration = this.audioBuffer.duration;
    } catch (error) {
      console.error('Failed to load audio:', error);
      throw error;
    }
  }

  async initialize(): Promise<void> {
    if (!this.audioBuffer) {
      throw new Error('Audio buffer not loaded');
    }

    const audioContext = createAudioContext();
    const analyser = createAnalyserNode(audioContext);
    const gainNode = audioContext.createGain();
    
    const source = audioContext.createBufferSource();
    source.buffer = this.audioBuffer;
    
    source.connect(gainNode);
    gainNode.connect(analyser);
    analyser.connect(audioContext.destination);

    this.state.audioContext = audioContext;
    this.state.analyser = analyser;
    this.state.source = source;
    this.state.gainNode = gainNode;
  }

  play(): void {
    if (!this.state.audioContext || !this.audioBuffer) return;

    // Resume audio context if suspended
    if (this.state.audioContext.state === 'suspended') {
      this.state.audioContext.resume();
    }

    // Stop existing source if playing
    if (this.state.isPlaying && this.state.source) {
      try {
        this.state.source.stop();
      } catch (e) {
        // Source may already be stopped
      }
    }

    // Always create a new source (source can only be started once)
    const source = this.state.audioContext.createBufferSource();
    source.buffer = this.audioBuffer;
    
    const gainNode = this.state.gainNode || this.state.audioContext.createGain();
    const analyser = this.state.analyser || createAnalyserNode(this.state.audioContext);
    
    source.connect(gainNode);
    gainNode.connect(analyser);
    analyser.connect(this.state.audioContext.destination);
    
    // Handle source ended event
    source.onended = () => {
      this.state.isPlaying = false;
      if (this.animationFrame) {
        cancelAnimationFrame(this.animationFrame);
        this.animationFrame = null;
      }
    };
    
    this.state.source = source;
    this.state.gainNode = gainNode;
    this.state.analyser = analyser;

    this.startTime = this.state.audioContext.currentTime - this.pauseTime;
    
    try {
      // Use playbackRate to control audio speed if needed (optional for future feature)
      // source.playbackRate.value = 1.0; // Can be adjusted for slower/faster playback
      source.start(0, this.pauseTime);
      this.state.isPlaying = true;
      this.updateCurrentTime();
    } catch (error) {
      console.error('Failed to start audio:', error);
      this.state.isPlaying = false;
    }
  }

  pause(): void {
    if (!this.state.source || !this.state.audioContext) return;

    this.pauseTime = this.state.currentTime;
    this.state.source.stop();
    this.state.isPlaying = false;

    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
      this.animationFrame = null;
    }
  }

  stop(): void {
    if (this.state.source) {
      try {
        this.state.source.stop();
      } catch (e) {
        // Source may already be stopped
      }
    }
    
    this.state.isPlaying = false;
    this.pauseTime = 0;
    this.state.currentTime = 0;

    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
      this.animationFrame = null;
    }
  }

  getCurrentTime(): number {
    return this.state.currentTime;
  }

  getBassEnergy(): number {
    if (!this.state.analyser) return 0;
    return getBassEnergy(this.state.analyser);
  }

  getAnalyser(): AnalyserNode | null {
    return this.state.analyser;
  }

  private updateCurrentTime(): void {
    if (!this.state.isPlaying || !this.state.audioContext) return;

    this.state.currentTime = this.state.audioContext.currentTime - this.startTime;
    
    if (this.state.currentTime >= this.state.duration) {
      this.stop();
      return;
    }

    this.animationFrame = requestAnimationFrame(() => this.updateCurrentTime());
  }

  getState(): AudioPlaybackState {
    return { ...this.state };
  }

  getAudioBuffer(): AudioBuffer | null {
    return this.audioBuffer;
  }

  dispose(): void {
    this.stop();
    
    if (this.state.audioContext) {
      this.state.audioContext.close();
    }

    this.state = {
      isPlaying: false,
      currentTime: 0,
      duration: 0,
      audioContext: null,
      analyser: null,
      source: null,
      gainNode: null,
    };
  }
}
