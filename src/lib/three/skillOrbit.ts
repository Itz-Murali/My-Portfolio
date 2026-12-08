import { fragmentShader, vertexShader } from '$lib/three/blackHole';
import { loadIcon, orbCanvas } from '$lib/utils/orb';

export type OrbitSkill = { name: string; icon: string };

export type OrbitControl = { selected: string; paused: boolean; focus: boolean };

type OrbitOptions = {
  skills: OrbitSkill[];
  control: OrbitControl;
  onSelect: (name: string, x: number, y: number) => void;
  onContextLost: () => void;
  onReady: () => void;
};

let hasEmerged = false;

export const mountSkillOrbit = async (el: HTMLElement, options: OrbitOptions, isCancelled: () => boolean) => {
  const { skills, control, onSelect, onContextLost, onReady } = options;
  const THREE = await import('three');
  if (isCancelled()) return () => {};
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  const canvas = renderer.domElement;
  canvas.style.touchAction = 'pan-y';
  el.appendChild(canvas);
  renderer.setSize(el.clientWidth || 1, el.clientHeight || 1);

  let lostTimer: ReturnType<typeof setTimeout> | undefined;
  const lost = (event: Event) => {
    event.preventDefault();
    clearTimeout(lostTimer);
    lostTimer = setTimeout(() => { if (!isCancelled()) onContextLost(); }, 500);
  };
  const restored = () => clearTimeout(lostTimer);
  canvas.addEventListener('webglcontextlost', lost);
  canvas.addEventListener('webglcontextrestored', restored);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
  camera.position.z = 8.2;

  const hole = new THREE.Mesh(
    new THREE.PlaneGeometry(4.7, 4.7),
    new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms: { uTime: { value: 2.5 } }, transparent: true, depthWrite: false }),
  );
  scene.add(hole);

  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(
    Array.from({ length: 260 }, () => [(Math.random() - 0.5) * 11, (Math.random() - 0.5) * 11, -3 - Math.random() * 3]).flat(), 3,
  ));
  const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: 0xfff7d6, size: 0.035, transparent: true, opacity: 0.8 }));
  scene.add(stars);

  const globe = new THREE.Group();
  scene.add(globe);
  const sprites = skills.map((skill, i) => {
    const y = 1 - ((i + 0.5) / skills.length) * 2;
    const angle = i * Math.PI * (3 - Math.sqrt(5));
    const r = Math.sqrt(1 - y * y);
    const texture = new THREE.CanvasTexture(orbCanvas(skill.name));
    texture.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false }));
    sprite.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r).multiplyScalar(2.4);
    sprite.userData.name = skill.name;
    sprite.userData.home = sprite.position.clone();
    globe.add(sprite);
    loadIcon(skill.icon).then((img) => {
      if (isCancelled()) return;
      texture.image = orbCanvas(skill.name, img);
      texture.needsUpdate = true;
    }).catch(() => undefined);
    return sprite;
  });

  const axisX = new THREE.Vector3(1, 0, 0);
  const axisY = new THREE.Vector3(0, 1, 0);
  const front = new THREE.Vector3(0, -0.55, 0.835).normalize();
  const turn = new THREE.Quaternion();
  const rotate = (axis: InstanceType<typeof THREE.Vector3>, angle: number) => globe.quaternion.premultiply(turn.setFromAxisAngle(axis, angle));

  let drag: { x: number; y: number; moved: number } | null = null;
  let spin = 0.004;
  const down = (e: PointerEvent) => {
    drag = { x: e.clientX, y: e.clientY, moved: 0 };
    control.focus = false;
  };
  const move = (e: PointerEvent) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    drag = { x: e.clientX, y: e.clientY, moved: drag.moved + Math.abs(dx) + Math.abs(dy) };
    rotate(axisY, dx * 0.008);
    rotate(axisX, dy * 0.008);
    spin = dx * 0.002;
  };
  const ray = new THREE.Raycaster();
  const up = (e: PointerEvent) => {
    if (drag && drag.moved < 8) {
      const box = canvas.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((e.clientX - box.left) / box.width) * 2 - 1, -((e.clientY - box.top) / box.height) * 2 + 1), camera);
      const hit = ray.intersectObjects(sprites)[0];
      if (hit) onSelect(hit.object.userData.name, e.clientX, e.clientY);
    }
    drag = null;
  };
  const cancel = () => { drag = null; };
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', cancel);
  canvas.addEventListener('pointerleave', cancel);

  const resize = new ResizeObserver(() => renderer.setSize(el.clientWidth, el.clientHeight));
  resize.observe(el);

  const world = new THREE.Vector3();
  let previous = 0;
  let released = still || hasEmerged;
  let age = released ? 60 : 0;
  const render = (now: number) => {
    const delta = Math.min((now - previous) / 1000, 0.05);
    previous = now;
    if (control.paused) return;
    if (released) age += delta;
    if (!still) hole.material.uniforms.uTime.value += delta;
    const chosen = sprites.find((s) => s.userData.name === control.selected);
    if (control.focus && chosen) {
      turn.setFromUnitVectors(world.copy(chosen.userData.home).applyQuaternion(globe.quaternion).normalize(), front);
      const target = turn.multiply(globe.quaternion);
      globe.quaternion.slerp(target, still ? 1 : 0.09);
      if (globe.quaternion.angleTo(target) < 0.01) control.focus = false;
      spin = 0;
    } else if (!drag && !still) {
      spin += (0.003 - spin) * 0.03;
      rotate(axisY, spin);
    }
    sprites.forEach((sprite, i) => {
      const t = Math.min(Math.max((age - 0.35 - i * 0.11) / 1.5, 0), 1);
      const out = 1 - Math.pow(1 - t, 3);
      const pop = t === 0 ? 0 : 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
      sprite.position.copy(sprite.userData.home).applyAxisAngle(axisY, (1 - out) * 5).multiplyScalar(pop);
      sprite.visible = t > 0;
      sprite.getWorldPosition(world);
      const active = sprite === chosen;
      sprite.material.opacity = active ? 1 : 0.45 + ((world.z + 2.4) / 4.8) * 0.55;
      sprite.scale.setScalar((active ? 0.86 : 0.6) * Math.max(out, 0.05));
    });
    if (!still) stars.rotation.z += 0.0004;
    renderer.render(scene, camera);
  };

  let releaseTimer: ReturnType<typeof setTimeout> | undefined;
  const release = () => {
    released = true;
    hasEmerged = true;
  };
  const view = new IntersectionObserver(([entry]) => {
    const tall = entry.rootBounds ? entry.intersectionRect.height >= entry.rootBounds.height * 0.5 : false;
    if (!released && (entry.intersectionRatio >= 0.45 || tall)) release();
    clearTimeout(releaseTimer);
    if (!released && entry.isIntersecting) releaseTimer = setTimeout(release, 1200);
    renderer.setAnimationLoop(entry.isIntersecting ? render : null);
  }, { threshold: [0, 0.2, 0.45, 0.75] });
  view.observe(el);
  onReady();

  return () => {
    clearTimeout(releaseTimer);
    clearTimeout(lostTimer);
    canvas.removeEventListener('webglcontextlost', lost);
    canvas.removeEventListener('webglcontextrestored', restored);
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
