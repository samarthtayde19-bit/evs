/**
 * Procedural Web Audio Engine for EarthPulse
 * Generates organic ambient sounds (breeze, birdsong, flowing water, wooden clicks, healing bells)
 * Zero external audio file requests, 100% reliable, zero latency, off by default.
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = true;
  private ambientGain: GainNode | null = null;
  private isAmbientRunning: boolean = false;
  private noiseNode: AudioBufferSourceNode | null = null;
  private birdTimer: number | null = null;

  constructor() {
    // Starts muted by default as requested
    this.isMuted = true;
  }

  private initContext() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (!muted) {
      this.initContext();
      this.startAmbient();
      this.playChime(520, 'sine', 0.2);
    } else {
      this.stopAmbient();
    }
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  /**
   * Subtle organic wood-tap / UI click
   */
  public playClick() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(80, this.ctx.currentTime + 0.04);

      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.04);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.05);
    } catch {
      // AudioContext policy safe fallback
    }
  }

  /**
   * Resonant nature chime when healing or achieving a badge
   */
  public playHealingChime() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      // Play a peaceful major chord (F# - A# - C# - F#)
      const frequencies = [369.99, 466.16, 554.37, 739.99];
      frequencies.forEach((freq, i) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime + i * 0.06);

        const startTime = this.ctx.currentTime + i * 0.06;
        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.linearRampToValueAtTime(0.07, startTime + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 1.4);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + 1.5);
      });
    } catch {
      // safe fallback
    }
  }

  private playChime(freq: number, type: OscillatorType = 'sine', duration: number = 0.3) {
    if (this.isMuted || !this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  /**
   * Chirping bird synthesized with frequency modulation
   */
  private playBirdChirp() {
    if (this.isMuted || !this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      // Bird warble envelope
      const baseFreq = 2200 + Math.random() * 800;
      osc.frequency.setValueAtTime(baseFreq, t);
      osc.frequency.exponentialRampToValueAtTime(baseFreq + 600, t + 0.05);
      osc.frequency.exponentialRampToValueAtTime(baseFreq - 300, t + 0.12);
      osc.frequency.exponentialRampToValueAtTime(baseFreq + 400, t + 0.18);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.025, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(t);
      osc.stop(t + 0.25);
    } catch {
      // safe fallback
    }
  }

  /**
   * Continuous gentle wind / stream ambient generator
   */
  private startAmbient() {
    if (this.isAmbientRunning || !this.ctx) return;
    try {
      this.isAmbientRunning = true;

      // 2 seconds of pink/brown noise in a loop
      const bufferSize = this.ctx.sampleRate * 2;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        // Low-pass brown filter for wind sound
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 3.5;
      }

      this.noiseNode = this.ctx.createBufferSource();
      this.noiseNode.buffer = buffer;
      this.noiseNode.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(380, this.ctx.currentTime);

      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.setValueAtTime(0.001, this.ctx.currentTime);
      this.ambientGain.gain.linearRampToValueAtTime(0.04, this.ctx.currentTime + 1.5);

      this.noiseNode.connect(filter);
      filter.connect(this.ambientGain);
      this.ambientGain.connect(this.ctx.destination);

      this.noiseNode.start();

      // Schedule occasional serene bird chirps every 4-8 seconds
      const scheduleBird = () => {
        if (!this.isAmbientRunning || this.isMuted) return;
        const delay = 4000 + Math.random() * 5000;
        this.birdTimer = window.setTimeout(() => {
          this.playBirdChirp();
          scheduleBird();
        }, delay);
      };
      scheduleBird();
    } catch {
      // safe fallback
    }
  }

  private stopAmbient() {
    this.isAmbientRunning = false;
    if (this.birdTimer) {
      window.clearTimeout(this.birdTimer);
      this.birdTimer = null;
    }
    if (this.ambientGain && this.ctx) {
      try {
        this.ambientGain.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + 0.5);
        setTimeout(() => {
          this.noiseNode?.stop();
          this.noiseNode?.disconnect();
          this.noiseNode = null;
          this.ambientGain = null;
        }, 600);
      } catch {
        // safe fallback
      }
    }
  }
}

export const sound = new SoundEngine();
