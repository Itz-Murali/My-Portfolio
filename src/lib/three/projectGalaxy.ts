import { fragmentShader as holeFragment, vertexShader as holeVertex } from '$lib/three/blackHole';
import { atmosphereFragment, planetFragment, planetVertex, ringFragment, ringVertex, starFragment, starVertex } from '$lib/three/galaxyShaders';
import type { Project } from '$lib/data/projects';

export type GalaxyState = { shown: Set<string>; picked: string | null; zoom: number };

export type GalaxyNote = { id: number; text: string };

type GalaxyOptions = {
  projects: Project[];
  state: GalaxyState;
  onSelect: (title: string | null) => void;
  onNote: (note: GalaxyNote | null) => void;
  onReady: () => void;
};

const AIR = [0x66a6ff, 0xffcc8c, 0xff854d, 0x73d1ff, 0x73737f];

export const MIN_ZOOM = 0.7;
export const MAX_ZOOM = 3.2;
export const limitZoom = (value: number) => Math.min(Math.max(value, MIN_ZOOM), MAX_ZOOM);

export const mountProjectGalaxy = async (el: HTMLElement, options: GalaxyOptions, isCancelled: () => boolean) => {
  const { projects, state, onSelect, onNote, onReady } = options;
  const THREE = await import('three');
  if (isCancelled()) return () => {};
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  let ratio = Math.min(Math.max(window.devicePixelRatio, 2), 3);
  renderer.setPixelRatio(ratio);
  const canvas = renderer.domElement;
  canvas.style.touchAction = 'pan-y';
  el.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 80);

  const galaxy = new THREE.Group();
  scene.add(galaxy);

  const starTime = { value: 0 };
  const starHeight = { value: 600 };
  const starZoom = { value: 1 };
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
  const cloud = (count: number, opacity: number, blending: number, order: number, make: (color: InstanceType<typeof THREE.Color>) => [number, number, number, number]) => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const color = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const [x, y, z, size] = make(color);
      positions.set([x, y, z], i * 3);
      colors.set([color.r, color.g, color.b], i * 3);
      sizes[i] = size;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    const points = new THREE.Points(geometry, new THREE.ShaderMaterial({
      vertexShader: starVertex, fragmentShader: starFragment,
      uniforms: { uHeight: starHeight, uZoom: starZoom, uTime: starTime, uOpacity: { value: opacity }, uSharp: { value: opacity > 0.5 ? 1 : 0 } },
      transparent: true, depthWrite: false, blending: blending as typeof THREE.NormalBlending,
    }));
    points.renderOrder = order;
    points.frustumCulled = false;
    return points;
  };

  const arm = (radius: number, spread: number, offset = 0): [number, number] => {
    const branch = (Math.floor(Math.random() * 4) / 4) * Math.PI * 2;
    const angle = branch + Math.log(radius + 0.35) * 3.1 + gauss() * spread + offset;
    return [Math.cos(angle) * radius, Math.sin(angle) * radius];
  };

  galaxy.add(cloud(220, 0.075, THREE.AdditiveBlending, 0, (color) => {
    const radius = 0.5 + Math.random() * 3.8;
    const [x, z] = arm(radius, 0.35);
    color.set(Math.random() < 0.25 ? 0xd9468f : radius < 1.7 ? 0xc9935a : 0x4668d8);
    return [x, gauss() * 0.1, z, 0.55 + Math.random() * 0.75];
  }));

  galaxy.add(cloud(14000, 0.9, THREE.AdditiveBlending, 1, (color) => {
    const radius = 0.35 + Math.pow(Math.random(), 1.35) * 4.5;
    const [x, z] = arm(radius, Math.random() < 0.78 ? 0.42 : 2.6);
    color.set(0xffd9a0).lerp(new THREE.Color(Math.random() < 0.06 ? 0xff6fae : 0x9dbdff), Math.min(radius / 3, 1));
    color.multiplyScalar(0.45 + Math.random() * 0.55);
    return [x, gauss() * 0.22 * Math.exp(-radius / 3), z, Math.random() < 0.012 ? 0.09 : 0.016 + Math.random() * 0.026];
  }));

  galaxy.add(cloud(3500, 0.85, THREE.AdditiveBlending, 1, (color) => {
    const radius = Math.pow(Math.random(), 1.8) * 1.35;
    const angle = Math.random() * Math.PI * 2;
    color.set(0xffdca3).multiplyScalar(0.35 + Math.random() * 0.45);
    return [Math.cos(angle) * radius, gauss() * 0.3 * Math.exp(-radius * 1.5), Math.sin(angle) * radius, 0.018 + Math.random() * 0.025];
  }));

  galaxy.add(cloud(700, 0.2, THREE.NormalBlending, 2, (color) => {
    const radius = 0.8 + Math.random() * 3.2;
    const [x, z] = arm(radius, 0.18, 0.42);
    color.set(0x120806);
    return [x, gauss() * 0.04 + 0.03, z, 0.12 + Math.random() * 0.2];
  }));

  const sky = cloud(1400, 0.9, THREE.AdditiveBlending, 0, (color) => {
    const direction = new THREE.Vector3(gauss(), gauss(), gauss()).normalize().multiplyScalar(28 + Math.random() * 12);
    const roll = Math.random();
    color.set(roll < 0.15 ? 0x9fc0ff : roll < 0.28 ? 0xffc48a : 0xffffff).multiplyScalar(0.4 + Math.random() * 0.6);
    return [direction.x, direction.y, direction.z, 0.07 + Math.random() * 0.13];
  });
  scene.add(sky);

  const hole = new THREE.Mesh(
    new THREE.PlaneGeometry(1.05, 1.05),
    new THREE.ShaderMaterial({ vertexShader: holeVertex, fragmentShader: holeFragment, uniforms: { uTime: { value: 2.5 } }, transparent: true, depthWrite: false }),
  );
  hole.renderOrder = 3;
  scene.add(hole);

  const shock = new THREE.Mesh(
    new THREE.RingGeometry(0.9, 1, 128),
    new THREE.MeshBasicMaterial({ color: 0xffc46b, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  shock.rotation.x = -Math.PI / 2;
  shock.renderOrder = 6;
  shock.visible = false;
  scene.add(shock);

  let velocity = 0;
  const WAVE_TIME = 2.2;
  const messages = ['Gravity surge! 🌀', "Careful, don't fall in!", 'Spaghettification detected 🍝', 'The whole galaxy is spinning!', 'Stop poking the black hole 😅'];
  let surge = 0;
  let wave = 99;
  let clicks = 0;
  let noteTimer: ReturnType<typeof setTimeout> | undefined;
  const trigger = () => {
    clicks += 1;
    surge = Math.min(surge + 1, 1.6);
    wave = 0;
    if (!still) velocity = Math.sign(velocity || 1) * 0.045;
    navigator.vibrate?.(35);
    onNote({ id: clicks, text: messages[(clicks - 1) % messages.length] });
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => onNote(null), 2200);
  };

  const sphere = new THREE.SphereGeometry(0.22, 64, 48);
  const shell = new THREE.SphereGeometry(0.255, 48, 32);
  const planets = projects.map((project, i) => {
    const type = i % 5;
    const dim = { value: 1 };
    const detail = { value: 5 };
    const seed = (i * 7.31) % 19;
    const planet = new THREE.Mesh(sphere, new THREE.ShaderMaterial({
      vertexShader: planetVertex, fragmentShader: planetFragment,
      uniforms: { uType: { value: type }, uSeed: { value: seed }, uTime: starTime, uDim: dim, uDetail: detail },
    }));
    const air = new THREE.Mesh(shell, new THREE.ShaderMaterial({
      vertexShader: planetVertex, fragmentShader: atmosphereFragment,
      uniforms: { uColor: { value: new THREE.Color(AIR[type]) }, uDim: dim },
      side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    air.renderOrder = 4;
    if (type !== 4) planet.add(air);
    const radius = 1.35 + Math.sqrt((i + 0.5) / projects.length) * 2.7;
    const angle = i * 2.39996;
    planet.position.set(Math.cos(angle) * radius, Math.sin(i * 1.7) * 0.4 + 0.18, Math.sin(angle) * radius);
    planet.rotation.z = 0.35 - (i % 3) * 0.2;
    if (type === 1 && i % 2 === 1) {
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.29, 0.48, 96), new THREE.ShaderMaterial({
        vertexShader: ringVertex, fragmentShader: ringFragment,
        uniforms: { uSeed: { value: seed }, uDim: dim },
        side: THREE.DoubleSide, transparent: true, depthWrite: false,
      }));
      ring.rotation.x = Math.PI / 2.25;
      ring.renderOrder = 5;
      planet.add(ring);
    }
    planet.userData = { title: project.title, dim, detail };
    galaxy.add(planet);
    return planet;
  });

  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.006, 8, 96), new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.75 }));
  scene.add(halo);

  const screen = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false }));
  screen.visible = false;
  screen.renderOrder = 10;
  scene.add(screen);
  const loader = new THREE.TextureLoader();
  let screenFor: string | null = null;
  const showScreen = (title: string | null) => {
    screenFor = title;
    screen.visible = false;
    screen.material.map?.dispose();
    screen.material.map = null;
    const project = projects.find((item) => item.title === title);
    if (!project) return;
    const apply = (texture: InstanceType<typeof THREE.Texture>) => {
      if (isCancelled() || screenFor !== title) {
        texture.dispose();
        return;
      }
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
      screen.material.map = texture;
      screen.material.needsUpdate = true;
      const ratio = texture.image.width / texture.image.height || 1.6;
      screen.userData.size = ratio > 1 ? [1.7, 1.7 / ratio] : [1.2 * ratio, 1.2];
      screen.userData.grow = 0;
      screen.visible = true;
    };
    loader.load(project.image, apply, undefined, () => loader.load('/main.png', apply));
  };

  const point = new THREE.Vector3();
  const look = new THREE.Vector3();
  const goalLook = new THREE.Vector3();
  const goalCamera = new THREE.Vector3();
  let fit = 1;

  const pointers = new Map<number, { x: number; y: number }>();
  let travelled = 0;
  let pinched = false;
  let steering = false;
  let tilt = 0;
  const spread = () => {
    const [a, b] = Array.from(pointers.values());
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  const down = (e: PointerEvent) => {
    if (pointers.size === 0) {
      travelled = 0;
      pinched = false;
    }
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    velocity = 0;
  };
  const move = (e: PointerEvent) => {
    const old = pointers.get(e.pointerId);
    if (!old) return;
    const before = pointers.size === 2 ? spread() : 0;
    const dx = e.clientX - old.x;
    const dy = e.clientY - old.y;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    travelled += Math.abs(dx) + Math.abs(dy);
    if (pointers.size === 2) {
      pinched = true;
      if (before > 0) state.zoom = limitZoom(state.zoom * (spread() / before));
    } else if (pointers.size === 1 && !pinched) {
      if (travelled > 6) steering = false;
      galaxy.rotation.y += (dx * 0.007) / camera.zoom;
      if (e.pointerType === 'mouse') tilt = THREE.MathUtils.clamp(tilt + dy * 0.02, -3, 3);
      velocity = dx * 0.0015;
    }
  };
  const up = (e: PointerEvent) => {
    if (pointers.has(e.pointerId) && pointers.size === 1 && !pinched && travelled < 8) {
      const box = canvas.getBoundingClientRect();
      let best: string | null = null;
      let nearest = 34;
      planets.forEach((planet) => {
        if (!state.shown.has(planet.userData.title)) return;
        planet.getWorldPosition(point).project(camera);
        const distance = Math.hypot(((point.x + 1) / 2) * box.width - (e.clientX - box.left), ((1 - point.y) / 2) * box.height - (e.clientY - box.top));
        if (distance < nearest) {
          nearest = distance;
          best = planet.userData.title;
        }
      });
      if (best) onSelect(best);
      else {
        point.set(0, 0, 0).project(camera);
        const cx = ((point.x + 1) / 2) * box.width;
        const cy = ((1 - point.y) / 2) * box.height;
        point.set(0.3, 0, 0).applyQuaternion(camera.quaternion).project(camera);
        const radius = Math.max(Math.hypot(((point.x + 1) / 2) * box.width - cx, ((1 - point.y) / 2) * box.height - cy), 30);
        if (Math.hypot(cx - (e.clientX - box.left), cy - (e.clientY - box.top)) < radius) {
          if (state.picked) onSelect(null);
          trigger();
        }
      }
    }
    pointers.delete(e.pointerId);
  };
  const cancel = (e: PointerEvent) => { pointers.delete(e.pointerId); };
  const wheel = (e: WheelEvent) => {
    if (!e.ctrlKey) return;
    e.preventDefault();
    state.zoom = limitZoom(state.zoom * Math.exp(-e.deltaY * 0.01));
  };
  const doubleClick = () => { state.zoom = state.zoom > 1.3 ? 1 : 2; };
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', cancel);
  canvas.addEventListener('pointerleave', cancel);
  canvas.addEventListener('wheel', wheel, { passive: false });
  canvas.addEventListener('dblclick', doubleClick);

  const resize = new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = el;
    if (!width || !height) return;
    renderer.setSize(width, height);
    camera.aspect = width / height;
    fit = camera.aspect < 1.2 ? 1.12 / camera.aspect : 0.9;
    camera.updateProjectionMatrix();
    starHeight.value = height * renderer.getPixelRatio();
  });
  resize.observe(el);

  let previous = 0;
  let frames = 0;
  let elapsed = 0;
  let time = 0;
  let intro = still ? 1 : 0;
  let last: string | null = null;
  camera.position.set(0, 14, 20);

  const render = (stamp: number) => {
    const delta = Math.min((stamp - previous) / 1000, 0.05);
    previous = stamp;
    if (!still) {
      time += delta;
      hole.material.uniforms.uTime.value += delta * (1 + surge * 9);
    }
    surge *= Math.exp(-delta * 2.2);
    wave += delta;
    const ringRadius = 0.25 + wave * 3.6;
    shock.visible = !still && wave < WAVE_TIME;
    if (shock.visible) {
      shock.scale.setScalar(ringRadius);
      shock.material.opacity = Math.pow(1 - wave / WAVE_TIME, 1.5) * 0.85;
    }
    hole.scale.setScalar(1 + (still ? 0 : surge * 0.28));
    starTime.value = time;
    intro = Math.min(intro + delta / 2, 1);
    if (last !== state.picked) {
      last = state.picked;
      steering = last !== null;
      showScreen(last);
    }
    const chosen = planets.find((planet) => planet.userData.title === last);

    if (chosen && steering) {
      const wanted = Math.atan2(chosen.position.z, chosen.position.x) - Math.PI / 2;
      const turns = Math.round((galaxy.rotation.y - wanted) / (Math.PI * 2));
      const target = wanted + turns * Math.PI * 2;
      galaxy.rotation.y += (target - galaxy.rotation.y) * (still ? 1 : 0.07);
      velocity = 0;
    } else if (pointers.size === 0 && !chosen && !still) {
      galaxy.rotation.y += 0.0007 + velocity;
      velocity *= 0.94;
    }

    const eased = 1 - Math.pow(1 - intro, 3);
    planets.forEach((planet, i) => {
      const on = state.shown.has(planet.userData.title);
      const bump = !still && wave < WAVE_TIME ? 1 + 0.45 * Math.exp(-Math.pow((ringRadius - planet.position.length()) / 0.5, 2)) : 1;
      const size = (on ? 1 : 0.4) * (planet === chosen ? 1.5 : 1) * eased * bump;
      planet.scale.lerp(point.setScalar(size), 0.12);
      const dim = planet.userData.dim;
      dim.value += ((on ? 1 : 0.2) - dim.value) * 0.1;
      planet.getWorldPosition(point);
      const pixels = (starHeight.value * camera.projectionMatrix.elements[5] * 0.22 * planet.scale.x) / camera.position.distanceTo(point);
      planet.userData.detail.value = THREE.MathUtils.clamp(Math.log2(Math.max(pixels, 8)) - 1, 4, 8);
      if (!still) planet.rotation.y += 0.006 + (i % 4) * 0.002;
    });

    scene.updateMatrixWorld();
    if (chosen) {
      chosen.getWorldPosition(goalLook);
      halo.position.copy(goalLook);
      halo.rotation.set(1.2, time * 1.4, 0);
      halo.visible = true;
      if (screen.visible) {
        screen.userData.grow = still ? 1 : Math.min(screen.userData.grow + delta * 2.5, 1);
        const [w, h] = screen.userData.size;
        const size = screen.userData.grow / camera.zoom;
        screen.scale.set(w * size, h * size, 1);
        screen.position.copy(goalLook);
        screen.position.y += (0.55 + h / 2) / camera.zoom + Math.sin(time * 2) * 0.02;
      }
      goalCamera.set(goalLook.x, goalLook.y + 2.2, goalLook.z + 4.4 * Math.max(fit, 1));
      goalLook.y += 0.55;
    } else {
      halo.visible = false;
      goalLook.set(0, 0, 0);
      goalCamera.set(0, (4.6 + tilt) * fit, 8.8 * fit);
    }
    const ease = still ? 1 : 0.055;
    camera.position.lerp(goalCamera, ease);
    if (surge > 0.02 && !still) camera.position.add(point.set(Math.random() - 0.5, Math.random() - 0.5, 0).multiplyScalar(0.05 * surge));
    look.lerp(goalLook, ease);
    camera.lookAt(look);
    hole.quaternion.copy(camera.quaternion);
    if (Math.abs(camera.zoom - state.zoom) > 0.001) {
      camera.zoom += (state.zoom - camera.zoom) * (still ? 1 : 0.14);
      camera.updateProjectionMatrix();
    }
    starZoom.value = camera.zoom;
    frames += 1;
    elapsed += delta;
    if (elapsed > 2.5) {
      if (frames / elapsed < 28 && ratio > 1.5) {
        ratio = Math.max(ratio - 0.5, 1.5);
        renderer.setPixelRatio(ratio);
        renderer.setSize(el.clientWidth, el.clientHeight);
        starHeight.value = el.clientHeight * ratio;
      }
      frames = 0;
      elapsed = 0;
    }
    renderer.render(scene, camera);
  };

  const view = new IntersectionObserver(([entry]) => renderer.setAnimationLoop(entry.isIntersecting ? render : null));
  view.observe(el);
  onReady();

  return () => {
    clearTimeout(noteTimer);
    view.disconnect();
    resize.disconnect();
    renderer.setAnimationLoop(null);
    scene.traverse((object) => {
      if (object instanceof THREE.Mesh || object instanceof THREE.Sprite || object instanceof THREE.Points) {
        if (!(object instanceof THREE.Sprite)) object.geometry.dispose();
        const material = object.material as InstanceType<typeof THREE.SpriteMaterial>;
        material.map?.dispose();
        material.dispose();
      }
    });
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  };
};
