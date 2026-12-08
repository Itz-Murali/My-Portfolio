import { cloudFragment, earthFragment, earthVertex, glowFragment } from '$lib/three/earthShaders';
import { loadIcon, orbCanvas } from '$lib/utils/orb';

const TEXTURES = 'https://cdn.jsdelivr.net/npm/three-globe@2/example/img';
const PLANETS = 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r160/examples/textures/planets';
const HD = 'https://cdn.jsdelivr.net/gh/turban/webgl-earth@master/images';
const HOME = { lat: 12.9716, lon: 77.5946 };

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 4.5;
export const limitZoom = (value: number) => Math.min(Math.max(value, MIN_ZOOM), MAX_ZOOM);

export type Station = { name: string; logo: string };

export type EarthState = { selected: string; aim: boolean; zoom: number };

type EarthOptions = {
  stations: Station[];
  state: EarthState;
  onSelect: (name: string) => void;
  onReady: () => void;
};

const toVector = (lat: number, lon: number) => {
  const a = (lat * Math.PI) / 180;
  const o = (lon * Math.PI) / 180;
  return [Math.cos(a) * Math.cos(o), Math.sin(a), -Math.cos(a) * Math.sin(o)] as const;
};

const subsolarPoint = (date: Date) => {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const day = (date.getTime() - start) / 86_400_000;
  const hours = date.getUTCHours() + date.getUTCMinutes() / 60;
  return { lat: -23.44 * Math.cos((2 * Math.PI * (day + 10)) / 365), lon: (12 - hours) * 15 };
};

export const mountSignalEarth = async (el: HTMLElement, options: EarthOptions, isCancelled: () => boolean) => {
  const { stations, state, onSelect, onReady } = options;
  const THREE = await import('three');
  if (isCancelled()) return () => {};
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2.5));
  const canvas = renderer.domElement;
  canvas.style.touchAction = 'pan-y';
  el.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
  camera.position.z = 7.8;

  const loader = new THREE.TextureLoader();
  const [dayMap, nightMap] = await Promise.all([
    loader.loadAsync(`${TEXTURES}/earth-blue-marble.jpg`),
    loader.loadAsync(`${TEXTURES}/earth-night.jpg`),
  ]).catch((error) => {
    renderer.dispose();
    canvas.remove();
    throw error;
  });
  if (isCancelled()) {
    renderer.dispose();
    canvas.remove();
    return () => {};
  }

  const now = subsolarPoint(new Date());
  const earth = new THREE.Group();
  scene.add(earth);
  const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
  const owned: InstanceType<typeof THREE.Texture>[] = [dayMap, nightMap];
  dayMap.anisotropy = nightMap.anisotropy = maxAnisotropy;
  const sunObject = new THREE.Vector3(...toVector(now.lat, now.lon));
  const sunW = { value: new THREE.Vector3().copy(sunObject) };
  const uniforms = {
    dayMap: { value: dayMap }, nightMap: { value: nightMap }, normalMap: { value: dayMap }, specMap: { value: dayMap },
    sunW, hasNormal: { value: 0 }, hasSpec: { value: 0 },
  };
  earth.add(new THREE.Mesh(
    new THREE.SphereGeometry(1.6, 160, 160),
    new THREE.ShaderMaterial({ vertexShader: earthVertex, fragmentShader: earthFragment, uniforms }),
  ));
  scene.add(new THREE.Mesh(
    new THREE.SphereGeometry(1.88, 64, 64),
    new THREE.ShaderMaterial({ vertexShader: earthVertex, fragmentShader: glowFragment, side: THREE.BackSide, transparent: true, depthWrite: false }),
  ));

  const normal = new THREE.Vector3(...toVector(HOME.lat, HOME.lon));
  const surface = normal.clone().multiplyScalar(1.605);
  const pin = new THREE.Mesh(new THREE.SphereGeometry(0.024, 20, 20), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  pin.position.copy(surface);
  const pulse = new THREE.Mesh(new THREE.RingGeometry(0.05, 0.065, 48), new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, side: THREE.DoubleSide }));
  pulse.position.copy(surface);
  pulse.lookAt(surface.clone().multiplyScalar(2));
  const beacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.003, 0.014, 0.3, 12, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
  );
  beacon.position.copy(normal).multiplyScalar(1.6 + 0.15);
  beacon.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
  earth.add(pin, pulse, beacon);

  const tag = document.createElement('canvas');
  tag.width = 384;
  tag.height = 96;
  const g = tag.getContext('2d')!;
  g.fillStyle = 'rgba(15, 23, 42, 0.85)';
  g.strokeStyle = '#fde047';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(48, 4);
  g.arcTo(380, 4, 380, 92, 44);
  g.arcTo(380, 92, 4, 92, 44);
  g.arcTo(4, 92, 4, 4, 44);
  g.arcTo(4, 4, 380, 4, 44);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = '#fde68a';
  g.font = 'bold 44px sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('Bengaluru', 192, 50);
  const tagTexture = new THREE.CanvasTexture(tag);
  tagTexture.colorSpace = THREE.SRGBColorSpace;
  const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: tagTexture, transparent: true, depthTest: false, depthWrite: false }));
  label.renderOrder = 20;
  scene.add(label);

  const clouds: { mesh: InstanceType<typeof THREE.Mesh> | null } = { mesh: null };
  const adopt = async (url: string) => {
    try {
      const texture = await loader.loadAsync(url);
      if (isCancelled()) {
        texture.dispose();
        return null;
      }
      texture.anisotropy = maxAnisotropy;
      owned.push(texture);
      return texture;
    } catch {
      return null;
    }
  };
  const replace = (old: InstanceType<typeof THREE.Texture>, next: InstanceType<typeof THREE.Texture>) => {
    owned.splice(owned.indexOf(old), 1);
    old.dispose();
    return next;
  };
  const enhance = async () => {
    const [relief, water, cover] = await Promise.all([
      adopt(`${PLANETS}/earth_normal_2048.jpg`),
      adopt(`${PLANETS}/earth_specular_2048.jpg`),
      adopt(`${PLANETS}/earth_clouds_1024.png`),
    ]);
    if (isCancelled()) return;
    if (relief) {
      uniforms.normalMap.value = relief;
      uniforms.hasNormal.value = 1;
    }
    if (water) {
      uniforms.specMap.value = water;
      uniforms.hasSpec.value = 1;
    }
    if (cover) {
      clouds.mesh = new THREE.Mesh(
        new THREE.SphereGeometry(1.614, 96, 96),
        new THREE.ShaderMaterial({ vertexShader: earthVertex, fragmentShader: cloudFragment, uniforms: { cloudMap: { value: cover }, sunW }, transparent: true, depthWrite: false }),
      );
      earth.add(clouds.mesh);
    }
    const saver = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saver || renderer.capabilities.maxTextureSize < 4096) return;
    const [day4k, night4k] = await Promise.all([adopt(`${HD}/2_no_clouds_4k.jpg`), adopt(`${HD}/5_night_4k.jpg`)]);
    if (isCancelled()) return;
    if (day4k) uniforms.dayMap.value = replace(uniforms.dayMap.value, day4k);
    if (night4k) uniforms.nightMap.value = replace(uniforms.nightMap.value, night4k);
  };

  const stars = new THREE.BufferGeometry();
  stars.setAttribute('position', new THREE.Float32BufferAttribute(
    Array.from({ length: 700 }, () => [(Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, -3 - Math.random() * 3]).flat(), 3,
  ));
  scene.add(new THREE.Points(stars, new THREE.PointsMaterial({ color: 0xffffff, size: 0.024, transparent: true, opacity: 0.85 })));

  const satellites = stations.map((station) => {
    const texture = new THREE.CanvasTexture(orbCanvas(station.name));
    texture.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false }));
    sprite.userData.name = station.name;
    scene.add(sprite);
    loadIcon(station.logo).then((img) => {
      if (isCancelled()) return;
      texture.image = orbCanvas(station.name, img);
      texture.needsUpdate = true;
    }).catch(() => undefined);
    return sprite;
  });

  const track = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.006, 6, 160), new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.3 }));
  track.rotation.x = Math.PI / 2 - 0.42;
  scene.add(track);

  const steps = 60;
  const beamGeometry = new THREE.BufferGeometry().setFromPoints(Array.from({ length: steps + 1 }, () => new THREE.Vector3()));
  const beam = new THREE.Line(beamGeometry, new THREE.LineBasicMaterial({ color: 0xfde68a }));
  beam.frustumCulled = false;
  const packet = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 16), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  scene.add(beam, packet);

  const homeYaw = ((-90 - HOME.lon) * Math.PI) / 180;
  const homePitch = (HOME.lat * Math.PI) / 180;
  earth.rotation.set(homePitch, homeYaw, 0);

  const pointers = new Map<number, { x: number; y: number }>();
  let travelled = 0;
  let pinched = false;
  let idle = 0;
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
    state.aim = false;
    idle = 0;
  };
  const move = (e: PointerEvent) => {
    const last = pointers.get(e.pointerId);
    if (!last) return;
    const before = pointers.size === 2 ? spread() : 0;
    const dx = e.clientX - last.x;
    const dy = e.clientY - last.y;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    travelled += Math.abs(dx) + Math.abs(dy);
    if (pointers.size === 2) {
      pinched = true;
      if (before > 0) state.zoom = limitZoom(state.zoom * (spread() / before));
    } else if (pointers.size === 1) {
      earth.rotation.y += (dx * 0.008) / camera.zoom;
      earth.rotation.x = THREE.MathUtils.clamp(earth.rotation.x + (dy * 0.005) / camera.zoom, -0.9, 0.9);
    }
    idle = 0;
  };
  const ray = new THREE.Raycaster();
  const up = (e: PointerEvent) => {
    if (pointers.has(e.pointerId) && pointers.size === 1 && !pinched && travelled < 8) {
      const box = canvas.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((e.clientX - box.left) / box.width) * 2 - 1, -((e.clientY - box.top) / box.height) * 2 + 1), camera);
      const hit = ray.intersectObjects(satellites)[0];
      if (hit) onSelect(hit.object.userData.name);
    }
    pointers.delete(e.pointerId);
  };
  const cancel = (e: PointerEvent) => { pointers.delete(e.pointerId); };
  const wheel = (e: WheelEvent) => {
    if (!e.ctrlKey) return;
    e.preventDefault();
    state.zoom = limitZoom(state.zoom * Math.exp(-e.deltaY * 0.01));
  };
  const doubleClick = () => { state.zoom = state.zoom > 1.2 ? MIN_ZOOM : 1.8; };
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', cancel);
  canvas.addEventListener('pointerleave', cancel);
  canvas.addEventListener('wheel', wheel, { passive: false });
  canvas.addEventListener('dblclick', doubleClick);

  const resize = new ResizeObserver(() => renderer.setSize(el.clientWidth, el.clientHeight));
  resize.observe(el);

  let time = 0;
  let previous = 0;
  let sent = 0;
  let last = state.selected;
  const from = new THREE.Vector3();
  const middle = new THREE.Vector3();
  const curve = new THREE.QuadraticBezierCurve3();
  const point = new THREE.Vector3();

  const render = (stamp: number) => {
    const delta = Math.min((stamp - previous) / 1000, 0.05);
    previous = stamp;
    if (!still) time += delta;
    if (last !== state.selected) {
      last = state.selected;
      sent = 0;
    }
    sent = still ? 1 : Math.min(sent + delta * 1.2, 1);

    if (state.aim) {
      const yaw = homeYaw + Math.round((earth.rotation.y - homeYaw) / (Math.PI * 2)) * Math.PI * 2;
      earth.rotation.y += (yaw - earth.rotation.y) * 0.08;
      earth.rotation.x += (homePitch - earth.rotation.x) * 0.08;
      if (Math.abs(yaw - earth.rotation.y) < 0.01) {
        state.aim = false;
        idle = 0;
      }
    } else if (pointers.size === 0 && !still && state.zoom === MIN_ZOOM) {
      idle += delta;
      if (idle > 4) earth.rotation.y += delta * 0.12;
    }

    satellites.forEach((sprite, i) => {
      const angle = (i / satellites.length) * Math.PI * 2 + time * 0.12;
      sprite.position.set(Math.cos(angle) * 2.4, 0, Math.sin(angle) * 2.4).applyAxisAngle(point.set(1, 0, 0), -0.42);
      sprite.scale.setScalar(sprite.userData.name === state.selected ? 0.78 : 0.52);
    });

    const target = satellites.find((s) => s.userData.name === state.selected) ?? satellites[0];
    earth.updateMatrixWorld();
    from.copy(surface).applyMatrix4(earth.matrixWorld);
    middle.copy(from).add(target.position);
    if (middle.lengthSq() < 0.01) middle.set(0, 1, 0);
    middle.normalize().multiplyScalar(3.1);
    curve.v0.copy(from);
    curve.v1.copy(middle);
    curve.v2.copy(target.position);
    const positions = beamGeometry.attributes.position;
    for (let i = 0; i <= steps; i++) {
      curve.getPoint((i / steps) * sent, point);
      positions.setXYZ(i, point.x, point.y, point.z);
    }
    positions.needsUpdate = true;
    curve.getPoint(still ? 1 : (time * 0.55) % 1, packet.position);
    packet.visible = sent === 1;

    const wave = (time * 0.8) % 1;
    pulse.scale.setScalar(1 + wave * 2);
    pulse.material.opacity = 1 - wave;
    sunW.value.copy(sunObject).applyQuaternion(earth.quaternion);
    if (clouds.mesh && !still) clouds.mesh.rotation.y += delta * 0.006;
    const facing = from.z / from.length();
    label.position.copy(from).normalize().multiplyScalar(1.9);
    label.position.y += 0.06;
    label.scale.set(0.62, 0.155, 1).multiplyScalar(1 / Math.sqrt(Math.max(camera.zoom, 1)));
    label.material.opacity = THREE.MathUtils.smoothstep(facing, 0.12, 0.4);
    if (camera.zoom !== state.zoom) {
      const next = camera.zoom + (state.zoom - camera.zoom) * (still ? 1 : 0.14);
      camera.zoom = Math.abs(next - state.zoom) < 0.002 ? state.zoom : next;
      camera.updateProjectionMatrix();
    }
    renderer.render(scene, camera);
  };

  const view = new IntersectionObserver(([entry]) => renderer.setAnimationLoop(entry.isIntersecting ? render : null));
  view.observe(el);
  onReady();
  enhance();

  return () => {
    view.disconnect();
    resize.disconnect();
    renderer.setAnimationLoop(null);
    scene.traverse((object) => {
      if (object instanceof THREE.Mesh || object instanceof THREE.Sprite || object instanceof THREE.Points || object instanceof THREE.Line) {
        if (!(object instanceof THREE.Sprite)) object.geometry.dispose();
        const material = object.material as InstanceType<typeof THREE.SpriteMaterial>;
        material.map?.dispose();
        material.dispose();
      }
    });
    owned.forEach((texture) => texture.dispose());
    tagTexture.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  };
};
