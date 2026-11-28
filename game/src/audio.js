// Gobble's Great Escape — all sound is synthesised with WebAudio, so the
// game ships no audio files and never touches the network. A tiny tune
// loops under the run; one-shots cover jump, pickup, stumble and escape.
export class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
    // A cheerful autumn walk: C major pentatonic, two bars, banjo-ish plucks.
    this.melody = [523, 659, 784, 659, 587, 659, 784, 880, 784, 659, 587, 523, 587, 659, 523, 0];
  }

  unlock() {
    if (!this.context) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return;
      this.context = new Ctor();
    }
    if (this.context.state === 'suspended') void this.context.resume();
    if (!this.musicTimer) this.startMusic();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, seconds, type, volume, when = 0, slideTo = 0) {
    if (!this.context || this.muted) return;
    const t0 = this.context.currentTime + when;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + seconds);
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    osc.connect(gain).connect(this.context.destination);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.02);
  }

  jump() { this.tone(280, 0.18, 'sine', 0.16, 0, 620); }
  slide() { this.tone(320, 0.14, 'triangle', 0.1, 0, 140); }
  corn() { this.tone(880, 0.09, 'square', 0.08); this.tone(1318, 0.14, 'square', 0.07, 0.07); }
  feather() { [660, 880, 1108, 1318].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.09, i * 0.06)); }
  thud() { this.tone(140, 0.22, 'sawtooth', 0.2, 0, 55); }
  gobble() {
    this.tone(420, 0.07, 'square', 0.1, 0, 300);
    this.tone(420, 0.07, 'square', 0.1, 0.09, 300);
    this.tone(520, 0.12, 'square', 0.1, 0.18, 260);
  }
  caught() {
    [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.24, 'sawtooth', 0.12, i * 0.16));
  }
  escaped() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.11, i * 0.09));
  }
  spotted() { this.tone(980, 0.1, 'square', 0.09, 0, 1400); }

  startMusic() {
    if (!this.context) return;
    this.musicTimer = window.setInterval(() => {
      if (this.muted || this.context.state !== 'running') return;
      const note = this.melody[this.musicStep % this.melody.length];
      this.musicStep += 1;
      if (note) this.tone(note, 0.22, 'triangle', 0.045);
      if (this.musicStep % 4 === 1) this.tone(131, 0.3, 'sine', 0.06);
    }, 210);
  }
}
