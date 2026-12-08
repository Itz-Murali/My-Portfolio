export type Channel = 'rain' | 'wind' | 'crickets';
type AudioWindow = Window & { webkitAudioContext?: typeof AudioContext };

const pinkNoise = (ctx: AudioContext, seconds: number) => {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.969 * b2 + white * 0.153852;
    b3 = 0.8665 * b3 + white * 0.3104856;
    b4 = 0.55 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.016898;
    data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
    b6 = white * 0.115926;
  }
  return buffer;
};

export class NightMixer {
  playing = false;

  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private levels: Record<Channel, GainNode> | null = null;
  private patter: GainNode | null = null;
  private chirps: [GainNode, GainNode] | null = null;
  private timers: number[] = [];
  private values: Record<Channel, number> = { rain: 0.6, wind: 0.25, crickets: 0.3 };

  private build() {
    if (this.ctx) return this.ctx;
    const AC = window.AudioContext ?? (window as AudioWindow).webkitAudioContext;
    if (!AC) throw new Error('Web Audio is not supported');
    const ctx = new AC();
    const master = ctx.createGain();
    master.gain.value = 0.0001;
    master.connect(ctx.destination);
    const noise = pinkNoise(ctx, 4);

    const loop = () => {
      const src = ctx.createBufferSource();
      src.buffer = noise;
      src.loop = true;
      return src;
    };

    const rain = ctx.createGain();
    const wash = loop();
    const washHp = ctx.createBiquadFilter();
    washHp.type = 'highpass';
    washHp.frequency.value = 500;
    const washLp = ctx.createBiquadFilter();
    washLp.type = 'lowpass';
    washLp.frequency.value = 7500;
    wash.connect(washHp);
    washHp.connect(washLp);
    washLp.connect(rain);
    const patterSrc = loop();
    patterSrc.playbackRate.value = 1.7;
    const patterHp = ctx.createBiquadFilter();
    patterHp.type = 'highpass';
    patterHp.frequency.value = 4500;
    const patter = ctx.createGain();
    patter.gain.value = 0;
    patterSrc.connect(patterHp);
    patterHp.connect(patter);
    patter.connect(rain);
    rain.connect(master);

    const wind = ctx.createGain();
    const windSrc = loop();
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 380;
    band.Q.value = 0.9;
    const gust = ctx.createGain();
    gust.gain.value = 0.55;
    const sweep = ctx.createOscillator();
    sweep.frequency.value = 0.11;
    const sweepDepth = ctx.createGain();
    sweepDepth.gain.value = 190;
    sweep.connect(sweepDepth);
    sweepDepth.connect(band.frequency);
    const gustLfo = ctx.createOscillator();
    gustLfo.frequency.value = 0.07;
    const gustDepth = ctx.createGain();
    gustDepth.gain.value = 0.4;
    gustLfo.connect(gustDepth);
    gustDepth.connect(gust.gain);
    windSrc.connect(band);
    band.connect(gust);
    gust.connect(wind);
    wind.connect(master);

    const crickets = ctx.createGain();
    const voices: GainNode[] = [4250, 4700].map((f) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      const env = ctx.createGain();
      env.gain.value = 0;
      osc.connect(env);
      env.connect(crickets);
      osc.start();
      return env;
    });
    crickets.connect(master);

    wash.start(0);
    patterSrc.start(0, 1);
    windSrc.start(0, 2);
    sweep.start();
    gustLfo.start();

    this.ctx = ctx;
    this.master = master;
    this.levels = { rain, wind, crickets };
    this.patter = patter;
    this.chirps = [voices[0], voices[1]];
    this.apply();
    return ctx;
  }

  private apply() {
    const ctx = this.ctx;
    if (!ctx || !this.levels) return;
    const t = ctx.currentTime;
    this.levels.rain.gain.setTargetAtTime(this.values.rain * 0.7, t, 0.08);
    this.levels.wind.gain.setTargetAtTime(this.values.wind * 0.9, t, 0.08);
    this.levels.crickets.gain.setTargetAtTime(this.values.crickets * 0.045, t, 0.08);
  }

  set(channel: Channel, value: number) {
    this.values[channel] = value;
    this.apply();
  }

  async start() {
    const ctx = this.build();
    if (ctx.state === 'suspended') await ctx.resume();
    const now = ctx.currentTime;
    const g = this.master?.gain;
    if (g) {
      g.cancelScheduledValues(now);
      g.setValueAtTime(Math.max(g.value, 0.0001), now);
      g.exponentialRampToValueAtTime(1, now + 1.2);
    }
    this.clearTimers();
    this.timers.push(
      window.setInterval(() => {
        if (!this.ctx || !this.patter) return;
        this.patter.gain.setTargetAtTime((0.25 + Math.random() * 0.75) * this.values.rain * 0.3, this.ctx.currentTime, 0.03);
      }, 70),
    );
    this.timers.push(
      window.setInterval(() => {
        const c = this.ctx;
        if (!c || !this.chirps || this.values.crickets < 0.02) return;
        this.chirps.forEach((env, voice) => {
          if (Math.random() < (voice === 0 ? 0.8 : 0.55)) {
            const t0 = c.currentTime + Math.random() * 0.5;
            const pulses = 3 + Math.floor(Math.random() * 3);
            for (let k = 0; k < pulses; k += 1) {
              env.gain.setValueAtTime(1, t0 + k * 0.06);
              env.gain.setValueAtTime(0, t0 + k * 0.06 + 0.032);
            }
          }
        });
      }, 650),
    );
    this.playing = true;
  }

  stop(seconds = 0.4) {
    this.playing = false;
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    const g = this.master?.gain;
    if (g) {
      g.cancelScheduledValues(now);
      g.setValueAtTime(Math.max(g.value, 0.0001), now);
      g.exponentialRampToValueAtTime(0.0001, now + seconds);
    }
    this.clearTimers();
    this.timers.push(
      window.setTimeout(() => {
        if (!this.playing) void ctx.suspend();
      }, seconds * 1000 + 100),
    );
  }

  private clearTimers() {
    this.timers.forEach((id) => {
      window.clearInterval(id);
      window.clearTimeout(id);
    });
    this.timers = [];
  }

  dispose() {
    this.playing = false;
    this.clearTimers();
    const ctx = this.ctx;
    this.ctx = null;
    if (ctx) void ctx.close().catch(() => undefined);
  }
}
