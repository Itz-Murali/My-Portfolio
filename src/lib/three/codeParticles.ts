type ParticleOptions = {
  shapes: string[];
  control: { index: number };
  dark: boolean;
  onReady: () => void;
  onFail?: () => void;
};

const COUNT = 2600;
const WORLD_W = 6.2;
const WORLD_H = 2.6;

const sample = (text: string, count: number) => {
  const cv = document.createElement('canvas');
  cv.width = 360;
  cv.height = 150;
  const g = cv.getContext('2d', { willReadFrequently: true });
  const out = new Float32Array(count * 3);
  if (!g) return out;
  g.fillStyle = '#fff';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  let size = 120;
  g.font = `700 ${size}px "Fira Code", ui-monospace, monospace`;
  const widest = g.measureText(text).width;
  if (widest > cv.width * 0.92) {
    size = Math.floor((size * cv.width * 0.92) / widest);
    g.font = `700 ${size}px "Fira Code", ui-monospace, monospace`;
  }
  g.fillText(text, cv.width / 2, cv.height / 2 + size * 0.04);
  const data = g.getImageData(0, 0, cv.width, cv.height).data;
  const pts: number[] = [];
  for (let y = 0; y < cv.height; y += 2) {
    for (let x = 0; x < cv.width; x += 2) {
      if (data[(y * cv.width + x) * 4 + 3] > 128) pts.push(x, y);
    }
  }
  const n = pts.length / 2 || 1;
  for (let i = 0; i < count; i += 1) {
    const k = Math.floor(Math.random() * n) * 2;
    const px = pts[k] ?? cv.width / 2;
    const py = pts[k + 1] ?? cv.height / 2;
    out[i * 3] = ((px - cv.width / 2) / cv.width) * WORLD_W;
    out[i * 3 + 1] = (-(py - cv.height / 2) / cv.height) * WORLD_H;
    out[i * 3 + 2] = (Math.random() - 0.5) * 0.35;
  }
  return out;
};

export const mountCodeParticles = async (el: HTMLElement, options: ParticleOptions, isCancelled: () => boolean) => {
  const { shapes, control, dark, onReady, onFail } = options;
  try {
    const THREE = await import('three');
    if (isCancelled()) return () => {};
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(el.clientWidth || 1, el.clientHeight || 1);
    renderer.domElement.style.touchAction = 'pan-y';
    renderer.domElement.style.display = 'block';
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, (el.clientWidth || 1) / (el.clientHeight || 1), 0.1, 50);
    camera.position.z = 6.4;

    const targets = shapes.map((s) => sample(s, COUNT));
    const positions = new Float32Array(COUNT * 3);
    const velocity = new Float32Array(COUNT * 3);
    const colors = new Float32Array(COUNT * 3);
    const phase = new Float32Array(COUNT);
    const from = new THREE.Color(dark ? '#22d3ee' : '#0284c7');
    const mid = new THREE.Color(dark ? '#818cf8' : '#4f46e5');
    const to = new THREE.Color(dark ? '#f0abfc' : '#c026d3');
    const tmp = new THREE.Color();
    for (let i = 0; i < COUNT; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 9;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 4;
      phase[i] = Math.random() * Math.PI * 2;
      const f = Math.random();
      tmp.copy(f < 0.5 ? from : mid).lerp(f < 0.5 ? mid : to, (f % 0.5) * 2);
      colors.set([tmp.r, tmp.g, tmp.b], i * 3);
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const dot = document.createElement('canvas');
    dot.width = dot.height = 64;
    const dg = dot.getContext('2d');
    if (dg) {
      const grad = dg.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, 'rgba(255,255,255,1)');
      grad.addColorStop(0.35, 'rgba(255,255,255,.85)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      dg.fillStyle = grad;
      dg.fillRect(0, 0, 64, 64);
    }
    const texture = new THREE.CanvasTexture(dot);
    const material = new THREE.PointsMaterial({ size: dark ? 0.06 : 0.07, map: texture, vertexColors: true, transparent: true, opacity: dark ? 1 : 0.9, depthWrite: false, blending: dark ? THREE.AdditiveBlending : THREE.NormalBlending, sizeAttenuation: true });
    const points = new THREE.Points(geometry, material);
    scene.add(points);

    const pointer = { x: 9, y: 9, down: false };
    const toWorld = (event: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;
      const halfH = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
      pointer.x = nx * 2 * halfH * camera.aspect;
      pointer.y = -ny * 2 * halfH;
    };
    const onMove = (e: PointerEvent) => toWorld(e);
    const onLeave = () => { pointer.x = 9; pointer.y = 9; };
    renderer.domElement.addEventListener('pointermove', onMove);
    renderer.domElement.addEventListener('pointerdown', onMove);
    renderer.domElement.addEventListener('pointerleave', onLeave);
    renderer.domElement.addEventListener('pointerup', onLeave);

    const resize = () => {
      const w = el.clientWidth || 1;
      const h = el.clientHeight || 1;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(el);

    let shape = -1;
    let raf = 0;
    let last = performance.now();
    let t = 0;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      t += dt;

      if (shape !== control.index) {
        shape = control.index;
        for (let i = 0; i < COUNT; i += 1) {
          const a = Math.random() * Math.PI * 2;
          const kick = 1.2 + Math.random() * 3.2;
          velocity[i * 3] += Math.cos(a) * kick;
          velocity[i * 3 + 1] += Math.sin(a) * kick;
          velocity[i * 3 + 2] += (Math.random() - 0.5) * 2.5;
        }
      }

      const target = targets[shape] ?? targets[0];
      const stiff = still ? 40 : 26;
      const damp = Math.exp(-dt * 6);
      for (let i = 0; i < COUNT; i += 1) {
        const ix = i * 3;
        const wob = still ? 0 : Math.sin(t * 1.4 + phase[i]) * 0.012;
        let ax = (target[ix] - positions[ix]) * stiff;
        let ay = (target[ix + 1] - positions[ix + 1]) * stiff + wob * 30;
        const az = (target[ix + 2] - positions[ix + 2]) * stiff;
        const dx = positions[ix] - pointer.x;
        const dy = positions[ix + 1] - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 0.55) {
          const f = (0.55 - d2) * 38;
          const inv = 1 / (Math.sqrt(d2) + 0.02);
          ax += dx * inv * f;
          ay += dy * inv * f;
        }
        velocity[ix] = (velocity[ix] + ax * dt) * damp;
        velocity[ix + 1] = (velocity[ix + 1] + ay * dt) * damp;
        velocity[ix + 2] = (velocity[ix + 2] + az * dt) * damp;
        positions[ix] += velocity[ix] * dt;
        positions[ix + 1] += velocity[ix + 1] * dt;
        positions[ix + 2] += velocity[ix + 2] * dt;
      }
      geometry.attributes.position.needsUpdate = true;
      points.rotation.y = still ? 0 : Math.sin(t * 0.5) * 0.22;
      points.rotation.x = still ? 0 : Math.sin(t * 0.37) * 0.06;
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(frame);
    onReady();

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      renderer.domElement.removeEventListener('pointermove', onMove);
      renderer.domElement.removeEventListener('pointerdown', onMove);
      renderer.domElement.removeEventListener('pointerleave', onLeave);
      renderer.domElement.removeEventListener('pointerup', onLeave);
      geometry.dispose();
      material.dispose();
      texture.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  } catch {
    onFail?.();
    return () => {};
  }
};
