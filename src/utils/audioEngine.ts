export type SoundscapeMode = 'drone' | 'rain' | 'waves';

class OfflineSoundscapeEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeNodes: AudioNode[] = [];
  private oscillators: OscillatorNode[] = [];
  private sources: AudioBufferSourceNode[] = [];
  private currentMode: SoundscapeMode | null = null;
  private volume = 0.45;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private createPinkNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const bufferSize = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  start(mode: SoundscapeMode, volume?: number): void {
    if (typeof volume === 'number') {
      this.volume = Math.max(0, Math.min(1, volume));
    }
    this.stop(true);

    const ctx = this.ensureContext();
    const now = ctx.currentTime;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(Math.max(0.001, this.volume * 0.55), now + 0.65);
    master.connect(ctx.destination);
    this.masterGain = master;
    this.activeNodes.push(master);
    this.currentMode = mode;

    if (mode === 'drone') {
      // Warm D-major fifth/cello-like harmonic pad (D2, A2, D3, F#3)
      const freqs = [
        { hz: 73.42, gain: 0.38, type: 'triangle' as OscillatorType, detune: -2 },
        { hz: 110.0, gain: 0.25, type: 'sine' as OscillatorType, detune: 1.5 },
        { hz: 146.83, gain: 0.20, type: 'triangle' as OscillatorType, detune: 2 },
        { hz: 185.0, gain: 0.09, type: 'sine' as OscillatorType, detune: -1 }
      ];

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(420, now);
      lp.Q.setValueAtTime(0.9, now);
      lp.connect(master);
      this.activeNodes.push(lp);

      // Gentle slow organic LFO on filter cutoff
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.07, now);
      lfoGain.gain.setValueAtTime(95, now);
      lfo.connect(lfoGain);
      lfoGain.connect(lp.frequency);
      lfo.start(now);
      this.oscillators.push(lfo);
      this.activeNodes.push(lfo, lfoGain);

      for (const voice of freqs) {
        const osc = ctx.createOscillator();
        const vg = ctx.createGain();
        osc.type = voice.type;
        osc.frequency.setValueAtTime(voice.hz, now);
        osc.detune.setValueAtTime(voice.detune, now);
        vg.gain.setValueAtTime(voice.gain, now);
        osc.connect(vg);
        vg.connect(lp);
        osc.start(now);
        this.oscillators.push(osc);
        this.activeNodes.push(osc, vg);
      }
    } else if (mode === 'rain') {
      const buffer = this.createPinkNoiseBuffer(ctx);
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(180, now);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(920, now);

      const rainGain = ctx.createGain();
      rainGain.gain.setValueAtTime(1.15, now);

      src.connect(hp);
      hp.connect(lp);
      lp.connect(rainGain);
      rainGain.connect(master);
      src.start(now);
      this.sources.push(src);
      this.activeNodes.push(src, hp, lp, rainGain);
    } else if (mode === 'waves') {
      const buffer = this.createPinkNoiseBuffer(ctx);
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(520, now);

      const waveGain = ctx.createGain();
      waveGain.gain.setValueAtTime(0.65, now);

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.09, now);

      const lfoDepth = ctx.createGain();
      lfoDepth.gain.setValueAtTime(0.45, now);

      const lfoFilterDepth = ctx.createGain();
      lfoFilterDepth.gain.setValueAtTime(220, now);

      lfo.connect(lfoDepth);
      lfoDepth.connect(waveGain.gain);
      lfo.connect(lfoFilterDepth);
      lfoFilterDepth.connect(lp.frequency);

      src.connect(lp);
      lp.connect(waveGain);
      waveGain.connect(master);

      src.start(now);
      lfo.start(now);
      this.sources.push(src);
      this.oscillators.push(lfo);
      this.activeNodes.push(src, lp, waveGain, lfo, lfoDepth, lfoFilterDepth);
    }
  }

  setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(Math.max(0.0001, this.volume * 0.55), now, 0.1);
    }
  }

  stop(immediate = false): void {
    const oldOscs = this.oscillators;
    const oldSources = this.sources;
    const oldMaster = this.masterGain;
    const oldNodes = this.activeNodes;
    this.oscillators = [];
    this.sources = [];
    this.masterGain = null;
    this.activeNodes = [];
    this.currentMode = null;

    if (!this.ctx || !oldMaster) return;

    const now = this.ctx.currentTime;
    const release = immediate ? 0.08 : 0.45;
    try {
      oldMaster.gain.cancelScheduledValues(now);
      oldMaster.gain.setValueAtTime(Math.max(0.0001, oldMaster.gain.value), now);
      oldMaster.gain.exponentialRampToValueAtTime(0.0001, now + release);
    } catch {
      // Ignore if AudioContext is already closed
    }

    window.setTimeout(() => {
      for (const osc of oldOscs) {
        try {
          osc.stop();
        } catch {
          // ignore
        }
      }
      for (const src of oldSources) {
        try {
          src.stop();
        } catch {
          // ignore
        }
      }
      for (const node of oldNodes) {
        try {
          node.disconnect();
        } catch {
          // ignore
        }
      }
    }, Math.ceil((release + 0.08) * 1000));
  }

  getActiveMode(): SoundscapeMode | null {
    return this.currentMode;
  }

  playSoftChime(pitch: 'inhale' | 'hold' | 'exhale'): void {
    try {
      const ctx = this.ensureContext();
      const now = ctx.currentTime;
      const freq = pitch === 'inhale' ? 293.66 : pitch === 'hold' ? 369.99 : 220.0; // D4 / F#4 / A3
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.075, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.55);
    } catch {
      // Ignore audio failures when autoplay is blocked
    }
  }
}

export const soundscape = new OfflineSoundscapeEngine();
