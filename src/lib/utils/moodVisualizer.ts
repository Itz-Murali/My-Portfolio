import type { TrackPlayer } from '$lib/audio/trackPlayer';

export type Look = {
  id: string;
  colors: [string, string, string];
  bars: number;
  inner: number;
  amp: number;
  thick: number;
  spin: number;
  ripples: number;
  dust: number;
  drift: number;
};

type RGB = [number, number, number];

const hex = (value: string): RGB => {
  const n = parseInt(value.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const css = (c: RGB, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const mix = (a: RGB, b: RGB, f: number): RGB => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];

type Dust = { x: number; y: number; vx: number; vy: number; life: number; size: number };
type Pulse = { r: number; a: number; speed: number; color: RGB; width: number };

type VisualizerOptions = { getLook: () => Look; getEngine: () => TrackPlayer | null; photo: string };

export const runMoodVisualizer = (cv: HTMLCanvasElement, { getLook, getEngine, photo }: VisualizerOptions) => {
  const ctx = cv.getContext('2d');
  if (!ctx) return () => {};

  const image = new Image();
  image.src = photo;

  const start = getLook();
  const col: RGB[] = start.colors.map(hex);
  const p = { bars: start.bars, inner: start.inner, amp: start.amp, thick: start.thick, spin: start.spin, ripples: start.ripples, dust: start.dust, drift: start.drift };
  const smooth = new Float32Array(160);
  const dust: Dust[] = [];
  const pulses: Pulse[] = [];
  let prevId: string = start.id;
  let rot = 0;
  let time = 0;
  let kick = 0;
  let flash = 0;
  let bassAvg = 0.2;
  let lastBeat = 0;
  let last = performance.now();
  let raf = 0;

  const draw = (now: number) => {
    raf = requestAnimationFrame(draw);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    time += dt;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = cv.clientWidth;
    const h = cv.clientHeight;
    if (!w || !h) return;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const target = getLook();
    const k = 1 - Math.exp(-dt * 3);
    target.colors.forEach((c, i) => {
      const t = hex(c);
      for (let j = 0; j < 3; j += 1) col[i][j] += (t[j] - col[i][j]) * k;
    });
    p.bars += (target.bars - p.bars) * k;
    p.inner += (target.inner - p.inner) * k;
    p.amp += (target.amp - p.amp) * k;
    p.thick += (target.thick - p.thick) * k;
    p.spin += (target.spin - p.spin) * k;
    p.ripples += (target.ripples - p.ripples) * k;
    p.dust += (target.dust - p.dust) * k;
    p.drift += (target.drift - p.drift) * k;

    const cx = w / 2;
    const cy = h / 2;
    const R = Math.min(w, h) / 2;
    const r0 = R * p.inner;

    if (prevId !== target.id) {
      prevId = target.id;
      flash = 0.28;
      pulses.push({ r: r0, a: 0.9, speed: R * 1.6, color: hex(target.colors[1]), width: 6 });
      pulses.push({ r: r0, a: 0.6, speed: R * 1.1, color: hex(target.colors[2]), width: 3 });
    }

    const eng = getEngine();
    eng?.analyse();
    const live = !!eng && eng.playing;

    const bass = live && eng ? (eng.freq[1] + eng.freq[2] + eng.freq[3] + eng.freq[4]) / (4 * 255) : 0;
    bassAvg += (bass - bassAvg) * Math.min(1, dt * 1.5);
    if (live && bass > 0.42 && bass > bassAvg * 1.18 && time - lastBeat > 0.2) {
      lastBeat = time;
      kick = 1;
      pulses.push({ r: r0, a: 0.55, speed: R * 0.9, color: col[1].slice() as RGB, width: 2 });
      const burst = Math.round(2 + p.dust * 9);
      for (let i = 0; i < burst; i += 1) {
        const a = Math.random() * Math.PI * 2;
        const sp = (0.25 + Math.random() * 0.75) * R * (0.25 + p.dust * 0.5);
        dust.push({ x: cx + Math.cos(a) * r0, y: cy + Math.sin(a) * r0, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - R * p.drift * 0.2, life: 1, size: 1 + Math.random() * 2 });
      }
    }
    kick *= Math.exp(-dt * 7);
    flash *= Math.exp(-dt * 3.2);
    const level = eng ? eng.level : 0;

    const glow = ctx.createRadialGradient(cx, cy, r0 * 0.4, cx, cy, R);
    glow.addColorStop(0, css(col[2], 0.34 + level * 0.5));
    glow.addColorStop(0.55, css(col[1], 0.1 + level * 0.15));
    glow.addColorStop(1, css(col[0], 0));
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    if (p.ripples > 0.2 && live && Math.random() < dt * 1.6) pulses.push({ r: r0, a: 0.28 * p.ripples, speed: R * 0.32, color: col[1].slice() as RGB, width: 1.2 });
    ctx.globalCompositeOperation = 'lighter';
    for (let i = pulses.length - 1; i >= 0; i -= 1) {
      const pl = pulses[i];
      pl.r += pl.speed * dt;
      pl.a -= dt * (pl.speed / R) * 0.9;
      if (pl.a <= 0 || pl.r > R * 1.25) {
        pulses.splice(i, 1);
        continue;
      }
      ctx.strokeStyle = css(pl.color, pl.a);
      ctx.lineWidth = pl.width;
      ctx.beginPath();
      ctx.arc(cx, cy, pl.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    rot += dt * p.spin * (0.4 + level * 2.2);
    const B = Math.max(16, Math.round(p.bars) & ~1);
    const half = B / 2;
    const span = R - r0 - 4;
    const grad = typeof ctx.createConicGradient === 'function' ? ctx.createConicGradient(rot, cx, cy) : null;
    if (grad) {
      grad.addColorStop(0, css(col[0]));
      grad.addColorStop(0.33, css(col[1]));
      grad.addColorStop(0.66, css(col[2]));
      grad.addColorStop(1, css(col[0]));
    }
    for (let pass = 0; pass < 2; pass += 1) {
      ctx.beginPath();
      for (let i = 0; i < B; i += 1) {
        const j = i < half ? i : B - 1 - i;
        const f = j / half;
        const bin = Math.min(120, Math.floor(2 + Math.pow(f, 1.6) * 72));
        if (pass === 0) {
          const target01 = live && eng ? Math.pow(eng.freq[bin] / 255, 1.15) : 0.09 + 0.07 * (Math.sin(time * 1.6 + j * 0.5) + 1) * 0.5;
          smooth[i] += (target01 - smooth[i]) * (target01 > smooth[i] ? 0.5 : 0.1);
        }
        const len = 3 + smooth[i] * p.amp * span;
        const a = (i / B) * Math.PI * 2 + rot;
        const c = Math.cos(a);
        const s = Math.sin(a);
        const from = r0 + 3;
        ctx.moveTo(cx + c * from, cy + s * from);
        ctx.lineTo(cx + c * (from + len), cy + s * (from + len));
      }
      ctx.lineCap = 'round';
      ctx.lineWidth = pass === 0 ? p.thick * 2.6 : p.thick;
      ctx.strokeStyle = grad ?? css(col[1]);
      ctx.globalAlpha = pass === 0 ? 0.22 : 0.95;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    if (eng) {
      ctx.beginPath();
      const n = 128;
      const stride = Math.floor(eng.wave.length / n);
      for (let i = 0; i <= n; i += 1) {
        const v = live ? (eng.wave[(i % n) * stride] - 128) / 128 : Math.sin(time * 2 + i * 0.3) * 0.04;
        const a = (i / n) * Math.PI * 2 - rot * 0.5;
        const rr = r0 - 6 + v * 11;
        const x = cx + Math.cos(a) * rr;
        const y = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = css(mix(col[2], [255, 255, 255], 0.55), 0.8);
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    for (let i = dust.length - 1; i >= 0; i -= 1) {
      const d = dust[i];
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.vx *= 1 - dt * 0.9;
      d.vy = d.vy * (1 - dt * 0.9) - R * p.drift * dt * 0.25;
      d.life -= dt * 0.55;
      if (d.life <= 0) {
        dust.splice(i, 1);
        continue;
      }
      ctx.fillStyle = css(mix(col[1], [255, 255, 255], 0.4), d.life * 0.85);
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.size * (0.5 + d.life * 0.7), 0, Math.PI * 2);
      ctx.fill();
    }
    if (dust.length > 160) dust.splice(0, dust.length - 160);
    ctx.globalCompositeOperation = 'source-over';

    const pr = (r0 - 12) * (1 + kick * 0.07);
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, pr, 0, Math.PI * 2);
    ctx.clip();
    const plate = ctx.createRadialGradient(cx, cy - pr * 0.3, pr * 0.1, cx, cy, pr);
    plate.addColorStop(0, css(mix(col[2], [255, 255, 255], 0.25)));
    plate.addColorStop(1, css(mix(col[0], [0, 0, 0], 0.35)));
    ctx.fillStyle = plate;
    ctx.fillRect(cx - pr, cy - pr, pr * 2, pr * 2);
    if (image.complete && image.naturalWidth) {
      const scale = (pr * 2.15) / Math.min(image.naturalWidth, image.naturalHeight);
      const iw = image.naturalWidth * scale;
      const ih = image.naturalHeight * scale;
      ctx.drawImage(image, cx - iw / 2, cy - ih / 2 + pr * 0.1, iw, ih);
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, pr, 0, Math.PI * 2);
    ctx.stroke();

    if (flash > 0.01) {
      ctx.fillStyle = `rgba(255,255,255,${flash})`;
      ctx.fillRect(0, 0, w, h);
    }
  };

  raf = requestAnimationFrame(draw);
  return () => cancelAnimationFrame(raf);
};
