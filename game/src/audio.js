// Synthesized sound effects: every sound is a WebAudio oscillator, so the
// game ships zero audio files and makes zero network requests. The context is
// created lazily on the first user gesture (browsers block audio before one).
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const AC = window.AudioContext ?? window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.16;
    this.master.connect(this.ctx.destination);
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, dur, type, vol, when = 0, slideTo = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo > 0) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  // Pickup pitch climbs with the combo, so a hot streak sounds like one.
  pickup(combo) {
    const base = 520 + Math.min(combo, 5) * 70;
    this.tone(base, 0.12, 'sine', 0.9, 0, base * 1.6);
  }

  moonPollen() {
    this.tone(880, 0.1, 'triangle', 0.8);
    this.tone(1318, 0.14, 'triangle', 0.7, 0.07);
    this.tone(1760, 0.18, 'triangle', 0.6, 0.14);
  }

  hit() {
    this.tone(160, 0.28, 'sawtooth', 0.9, 0, 55);
    this.tone(90, 0.3, 'square', 0.5, 0.02, 40);
  }

  waveClear() {
    const notes = [523, 659, 784, 1046];
    notes.forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.7, i * 0.09));
  }

  gameOver() {
    const notes = [392, 330, 262, 196];
    notes.forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.7, i * 0.16));
  }

  click() {
    this.tone(700, 0.06, 'sine', 0.5);
  }
}
