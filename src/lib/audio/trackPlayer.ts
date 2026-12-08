type AudioWindow = Window & { webkitAudioContext?: typeof AudioContext };

export class TrackPlayer {
  playing = false;
  level = 0;
  freq = new Uint8Array(256);
  wave = new Uint8Array(512);
  failed = false;

  private audio: HTMLAudioElement;
  private ctx: AudioContext | null = null;
  private gain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private current = '';
  private timer: number | undefined;

  constructor() {
    this.audio = new Audio();
    this.audio.loop = true;
    this.audio.preload = 'auto';
    this.audio.addEventListener('error', () => {
      this.failed = true;
      this.playing = false;
    });
  }

  private graph() {
    if (this.ctx) return;
    try {
      const AC = window.AudioContext ?? (window as AudioWindow).webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const source = ctx.createMediaElementSource(this.audio);
      const gain = ctx.createGain();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.8;
      source.connect(gain);
      gain.connect(analyser);
      analyser.connect(ctx.destination);
      this.ctx = ctx;
      this.gain = gain;
      this.analyser = analyser;
      this.freq = new Uint8Array(analyser.frequencyBinCount);
      this.wave = new Uint8Array(analyser.fftSize);
    } catch {
      this.ctx = null;
    }
  }

  private fade(to: number, seconds: number) {
    if (!this.ctx || !this.gain) return;
    const now = this.ctx.currentTime;
    this.gain.gain.cancelScheduledValues(now);
    this.gain.gain.setValueAtTime(this.gain.gain.value, now);
    this.gain.gain.linearRampToValueAtTime(to, now + seconds);
  }

  async play(src: string) {
    this.graph();
    window.clearTimeout(this.timer);
    if (this.ctx?.state === 'suspended') await this.ctx.resume();
    if (this.current !== src) {
      this.audio.src = src;
      this.current = src;
    }
    this.failed = false;
    this.fade(0, 0);
    await this.audio.play();
    this.fade(1, 0.5);
    this.playing = true;
  }

  change(src: string) {
    if (!this.playing) return;
    window.clearTimeout(this.timer);
    this.fade(0, 0.18);
    this.timer = window.setTimeout(() => {
      this.audio.src = src;
      this.current = src;
      this.audio
        .play()
        .then(() => this.fade(1, 0.6))
        .catch(() => {
          this.failed = true;
          this.playing = false;
        });
    }, 200);
  }

  pause() {
    this.playing = false;
    window.clearTimeout(this.timer);
    this.fade(0, 0.15);
    this.timer = window.setTimeout(() => this.audio.pause(), 170);
  }

  get time() {
    return this.audio.currentTime || 0;
  }

  get length() {
    return Number.isFinite(this.audio.duration) ? this.audio.duration : 0;
  }

  analyse() {
    if (!this.analyser || !this.playing) {
      this.level *= 0.92;
      return;
    }
    this.analyser.getByteFrequencyData(this.freq);
    this.analyser.getByteTimeDomainData(this.wave);
    let sum = 0;
    for (let i = 0; i < 48; i += 1) sum += this.freq[i];
    this.level = sum / (48 * 255);
  }

  dispose() {
    this.playing = false;
    window.clearTimeout(this.timer);
    this.audio.pause();
    this.audio.removeAttribute('src');
    this.audio.load();
    const ctx = this.ctx;
    this.ctx = null;
    if (ctx) void ctx.close().catch(() => undefined);
  }
}
