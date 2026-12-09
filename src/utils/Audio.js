/**
 * Procedural Web Audio API synthesizer for SFX and ambient geothermal music.
 */
export class AudioController {
  constructor() {
    this.ctx = null;
    this.sfxVolume = 0.7;
    this.musicVolume = 0.4;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  applySettings({ sfxVolume, musicVolume, muted }) {
    if (typeof sfxVolume === 'number') this.sfxVolume = Math.max(0, Math.min(1, sfxVolume));
    if (typeof musicVolume === 'number') this.musicVolume = Math.max(0, Math.min(1, musicVolume));
    if (typeof muted === 'boolean') this.muted = muted;
  }

  playTone(freq, duration = 0.14, type = 'sine', gainPeak = 0.16, delay = 0) {
    if (this.muted || this.sfxVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    const vol = gainPeak * this.sfxVolume;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playNoiseBurst(duration = 0.3, filterFreq = 900, gainPeak = 0.14) {
    if (this.muted || this.sfxVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp((-i / bufferSize) * 2.2);
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    filter.Q.value = 1.2;

    const gain = ctx.createGain();
    gain.gain.value = gainPeak * this.sfxVolume;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  }

  playClick() {
    this.playTone(540, 0.07, 'triangle', 0.12);
    this.playTone(810, 0.06, 'sine', 0.08, 0.02);
  }

  playNodeCapture(combo = 1) {
    const base = 440 + Math.min(combo, 8) * 42;
    this.playTone(base, 0.14, 'sine', 0.15);
    this.playTone(base * 1.5, 0.12, 'triangle', 0.08, 0.03);
  }

  playCleanPass() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      this.playTone(f, 0.22, 'triangle', 0.14, idx * 0.06);
    });
  }

  playSteamWarning() {
    this.playTone(320, 0.16, 'sawtooth', 0.08);
    this.playTone(440, 0.16, 'sawtooth', 0.08, 0.18);
  }

  playSteamEruption() {
    this.playNoiseBurst(0.45, 750, 0.2);
    this.playTone(130, 0.35, 'sawtooth', 0.1);
  }

  playSteamHit() {
    this.playNoiseBurst(0.28, 1200, 0.22);
    this.playTone(180, 0.25, 'sawtooth', 0.14);
  }

  playError() {
    this.playTone(220, 0.14, 'sawtooth', 0.1);
    this.playTone(170, 0.18, 'sawtooth', 0.1, 0.09);
  }

  playVictory() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => {
      this.playTone(f, 0.32, 'triangle', 0.16, idx * 0.08);
    });
  }

  playDefeat() {
    [392, 349.23, 311.13, 261.63].forEach((f, idx) => {
      this.playTone(f, 0.3, 'sawtooth', 0.1, idx * 0.12);
    });
  }

  startMusic() {
    if (this.musicTimer) return;
    const notes = [261.63, 329.63, 392.0, 493.88, 392.0, 329.63, 293.66, 392.0];
    const tick = () => {
      if (!this.muted && this.musicVolume > 0 && this.ctx && this.ctx.state === 'running') {
        const freq = notes[this.musicStep % notes.length];
        this.musicStep += 1;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        const peak = 0.038 * this.musicVolume;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), now + 0.18);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.05);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 1.1);
      }
    };
    this.musicTimer = setInterval(tick, 950);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}
