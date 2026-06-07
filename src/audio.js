export class RiftAudio {
  constructor() {
    this.context = null;
    this.musicVolume = .35;
    this.sfxVolume = .8;
    this.muted = false;
    this.musicTimer = null;
  }

  ensure() {
    if (!this.context) this.context = new AudioContext();
    if (this.context.state === "suspended") this.context.resume();
    return this.context;
  }

  tone(frequency, duration, type = "sine", gain = .2, slide = 0) {
    if (this.muted || this.sfxVolume === 0) return;
    const context = this.ensure();
    const oscillator = context.createOscillator();
    const volume = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, frequency + slide), context.currentTime + duration);
    volume.gain.setValueAtTime(gain * this.sfxVolume, context.currentTime);
    volume.gain.exponentialRampToValueAtTime(.0001, context.currentTime + duration);
    oscillator.connect(volume).connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + duration);
  }

  button() { this.tone(360, .07, "square", .06, 120); }
  launch() { this.tone(180, .34, "sawtooth", .12, 640); }
  impact() { this.tone(90, .28, "square", .18, -40); this.tone(740, .16, "sine", .08, -300); }
  skill() { [320, 480, 720].forEach((note, index) => setTimeout(() => this.tone(note, .2, "triangle", .12, 160), index * 45)); }
  victory() { [392, 523, 659, 784].forEach((note, index) => setTimeout(() => this.tone(note, .35, "triangle", .11, 20), index * 100)); }
  defeat() { [280, 220, 160].forEach((note, index) => setTimeout(() => this.tone(note, .4, "sawtooth", .08, -40), index * 140)); }
}
