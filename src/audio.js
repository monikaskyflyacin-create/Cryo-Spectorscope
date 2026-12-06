/**
 * Procedural Web Audio synthesizer for Cryo Spectroscope.
 * Generates clean sci-fi sound effects without external audio asset dependencies.
 */

class CryoAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureContext() {
    if (this.muted || typeof window === 'undefined') return null;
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

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone({ freq = 440, endFreq = null, type = 'sine', duration = 0.16, gain = 0.12, delay = 0 }) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const vol = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    vol.gain.setValueAtTime(0.0001, now);
    vol.gain.linearRampToValueAtTime(gain, now + 0.015);
    vol.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(vol);
    vol.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playWavelengthSelect(wavelengthId) {
    const baseFreqs = { red: 360, green: 480, blue: 620, violet: 760 };
    const freq = baseFreqs[wavelengthId] || 520;
    this.playTone({ freq, endFreq: freq * 1.18, type: 'triangle', duration: 0.11, gain: 0.09 });
  }

  playBeamFire(wavelengthId) {
    const freqs = { red: 280, green: 340, blue: 420, violet: 520 };
    const f = freqs[wavelengthId] || 360;
    this.playTone({ freq: f, endFreq: f * 2.1, type: 'sawtooth', duration: 0.18, gain: 0.08 });
    this.playTone({ freq: f * 1.5, endFreq: f * 0.85, type: 'sine', duration: 0.25, gain: 0.07 });
  }

  playBounce(bounceIndex = 0) {
    const freq = 660 + bounceIndex * 95;
    this.playTone({ freq, endFreq: freq * 1.25, type: 'sine', duration: 0.09, gain: 0.06 });
  }

  playLockActivate() {
    this.playTone({ freq: 523.25, type: 'triangle', duration: 0.18, gain: 0.11, delay: 0 });
    this.playTone({ freq: 659.25, type: 'triangle', duration: 0.18, gain: 0.11, delay: 0.07 });
    this.playTone({ freq: 783.99, type: 'sine', duration: 0.28, gain: 0.12, delay: 0.14 });
  }

  playMismatch() {
    this.playTone({ freq: 210, endFreq: 135, type: 'sawtooth', duration: 0.24, gain: 0.1 });
    this.playTone({ freq: 185, endFreq: 110, type: 'square', duration: 0.22, gain: 0.06, delay: 0.05 });
  }

  playFractureHit() {
    this.playTone({ freq: 920, endFreq: 120, type: 'sawtooth', duration: 0.3, gain: 0.12 });
    this.playTone({ freq: 440, endFreq: 75, type: 'square', duration: 0.28, gain: 0.09, delay: 0.03 });
  }

  playLevelComplete() {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      this.playTone({ freq, type: 'triangle', duration: 0.24, gain: 0.1, delay: idx * 0.09 });
    });
  }

  playGameOver() {
    [349.23, 311.13, 261.63, 196.0].forEach((freq, idx) => {
      this.playTone({ freq, type: 'sawtooth', duration: 0.26, gain: 0.08, delay: idx * 0.11 });
    });
  }
}

export const cryoAudio = new CryoAudio();
