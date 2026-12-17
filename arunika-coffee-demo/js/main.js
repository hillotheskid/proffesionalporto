import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lite = matchMedia('(max-width: 760px), (pointer: coarse)').matches; // phones & tablets: lighter scene

const C = {
  iron: new THREE.Color(0x141110),
  ember: new THREE.Color(0xff9354), // warm orange light, not the UI's red-orange
  dawnLight: new THREE.Color(0xffa25a),
  green: new THREE.Color(0x7d8a4e),
  roasted: new THREE.Color(0x3b2315),
};

/* ---------- Renderer, scene, camera ---------- */
const stage = document.querySelector('.stage');
const canvas = stage.querySelector('canvas');
const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !lite, powerPreference: 'high-performance' });
renderer.setClearColor(0x000000, 0); // transparent: the page's own background shows through
renderer.setPixelRatio(Math.min(window.devicePixelRatio, lite ? 1.5 : 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(C.iron, 9, 24);
const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 80);

/* ---------- Light: soft studio reflections, one warm key, rim to lift shapes off the dark, ember accent ---------- */
const pmrem = new THREE.PMREMGenerator(renderer);
const envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; // procedural studio, no HDR file
pmrem.dispose();
scene.environment = envMap;
scene.environmentIntensity = 0.45;
scene.add(new THREE.HemisphereLight(0xf3e6d6, 0x1a1410, 0.35));
const key = new THREE.DirectionalLight(0xfff1e2, 2.6);
key.position.set(-3, 6, 5);
const rim = new THREE.DirectionalLight(0xffe0c0, 1.6); // warm backlight: bright edges separate beans from the background
rim.position.set(2.5, 3, -5);
const cool = new THREE.DirectionalLight(0x6f93d8, 0.35); // faint gas-flame tint from the side
cool.position.set(5, -1, -2);
const ember = new THREE.PointLight(C.ember, 6, 10, 2);
const flameLight = new THREE.PointLight(0x4c7fd6, 0, 6, 2);
scene.add(key, rim, cool, ember, flameLight);

/* ---------- Cup & saucer (lathe-turned ceramic) ---------- */
const v = (x, y) => new THREE.Vector2(x, y);
const seg = lite ? 40 : 72;
const ceramic = new THREE.MeshStandardMaterial({ color: 0xe9e1d4, roughness: 0.45, side: THREE.DoubleSide });

function cremaTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(128, 128, 8, 128, 128, 128);
  grd.addColorStop(0, '#3a1c0c');
  grd.addColorStop(0.62, '#5a2e14');
  grd.addColorStop(0.86, '#9a5e2c');
  grd.addColorStop(1, '#c08a52');
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const cup = new THREE.Group();
const saucer = new THREE.Mesh(new THREE.LatheGeometry([
  v(0, 0), v(0.9, 0), v(1.12, 0.05), v(1.24, 0.12), v(1.21, 0.135), v(1.08, 0.085), v(0.62, 0.055), v(0, 0.055),
], seg), ceramic);
const body = new THREE.Mesh(new THREE.LatheGeometry([
  v(0, 0), v(0.5, 0), v(0.55, 0.03), v(0.6, 0.22), v(0.7, 0.62), v(0.76, 0.96), v(0.745, 1.0),
  v(0.7, 0.97), v(0.64, 0.62), v(0.54, 0.24), v(0.46, 0.1), v(0, 0.09),
], seg), ceramic);
body.position.y = 0.055;
const handle = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 14, 32, Math.PI * 1.15), ceramic);
handle.position.set(0.75, 0.6, 0);
handle.rotation.z = -0.575 * Math.PI; // arc opens toward the cup wall
const coffee = new THREE.Mesh(
  new THREE.CircleGeometry(0.67, 48),
  new THREE.MeshStandardMaterial({ map: cremaTexture(), roughness: 0.25 }),
);
coffee.rotation.x = -Math.PI / 2;
coffee.position.y = 0.875;
cup.add(saucer, body, handle, coffee);
scene.add(cup);

/* ---------- Steam: shader particles the cursor pushes aside ---------- */
const STEAM = lite ? 140 : 420;
const steamOffset = new Float32Array(STEAM * 3);
const steamSeed = new Float32Array(STEAM);
for (let i = 0; i < STEAM; i++) {
  const r = Math.sqrt(Math.random()) * 0.38;
  const a = Math.random() * Math.PI * 2;
  steamOffset[i * 3] = Math.cos(a) * r;
  steamOffset[i * 3 + 2] = Math.sin(a) * r;
  steamSeed[i] = Math.random();
}
const steamGeo = new THREE.BufferGeometry();
steamGeo.setAttribute('position', new THREE.BufferAttribute(steamOffset, 3));
steamGeo.setAttribute('aSeed', new THREE.BufferAttribute(steamSeed, 1));
const steamMat = new THREE.ShaderMaterial({
  uniforms: {
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector3(99, 99, 0) },
    uPush: { value: 0 },
    uScale: { value: 1 },
    uOpacity: { value: 1 },
  },
  vertexShader: /* glsl */ `
    uniform float uTime; uniform vec3 uMouse; uniform float uPush; uniform float uScale;
    attribute float aSeed;
    varying float vAlpha;
    void main() {
      float life = fract(uTime * 0.11 + aSeed);
      vec3 p = position;
      p.y = life * 2.4;
      p.x += sin(life * 5.0 + aSeed * 40.0) * 0.22 * life + sin(uTime * 0.6 + aSeed * 7.0) * 0.06 * life;
      p.z += cos(life * 4.0 + aSeed * 23.0) * 0.18 * life;
      vec4 world = modelMatrix * vec4(p, 1.0);
      vec2 d = world.xy - uMouse.xy;
      float dist = length(d);
      world.xy += (d / max(dist, 0.001)) * (1.0 - smoothstep(0.0, 1.1, dist)) * uPush * 0.55;
      vec4 mv = viewMatrix * world;
      gl_Position = projectionMatrix * mv;
      gl_PointSize = (0.12 + 0.5 * life) * uScale / -mv.z;
      vAlpha = smoothstep(0.0, 0.12, life) * (1.0 - life) * (1.0 - life);
    }`,
  fragmentShader: /* glsl */ `
    uniform float uOpacity;
    varying float vAlpha;
    void main() {
      float a = 1.0 - smoothstep(0.0, 0.5, length(gl_PointCoord - 0.5));
      gl_FragColor = vec4(0.93, 0.89, 0.84, a * a * vAlpha * uOpacity * 0.35);
    }`,
  transparent: true,
  depthWrite: false,
});
const steam = new THREE.Points(steamGeo, steamMat);
steam.position.y = 0.95;
steam.frustumCulled = false;
cup.add(steam);

/* ---------- Roasting: beans tumble in a ring over the gas burner ---------- */
const DRUM = new THREE.Vector3(0, 0.55, -0.6);

const JETS = lite ? 60 : 160;
const jetPos = new Float32Array(JETS * 3);
const jetSeed = new Float32Array(JETS);
for (let i = 0; i < JETS; i++) {
  jetPos[i * 3] = DRUM.x + [-0.45, 0, 0.45][i % 3] + (Math.random() - 0.5) * 0.05;
  jetPos[i * 3 + 1] = DRUM.y - 2.05;
  jetPos[i * 3 + 2] = DRUM.z + (Math.random() - 0.5) * 2.4;
  jetSeed[i] = Math.random();
}
const flameGeo = new THREE.BufferGeometry();
flameGeo.setAttribute('position', new THREE.BufferAttribute(jetPos, 3));
flameGeo.setAttribute('aSeed', new THREE.BufferAttribute(jetSeed, 1));
const flameMat = new THREE.ShaderMaterial({
  uniforms: { uTime: { value: 0 }, uScale: { value: 1 }, uOpacity: { value: 0 } },
  vertexShader: /* glsl */ `
    uniform float uTime; uniform float uScale;
    attribute float aSeed;
    varying float vLife;
    void main() {
      float life = fract(uTime * 1.6 + aSeed);
      vec3 p = position;
      p.y += life * 0.32;
      p.x += sin(uTime * 9.0 + aSeed * 30.0) * 0.015;
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      gl_PointSize = 0.09 * (1.0 - life * 0.6) * uScale / -mv.z;
      vLife = life;
    }`,
  fragmentShader: /* glsl */ `
    uniform float uOpacity;
    varying float vLife;
    void main() {
      float a = 1.0 - smoothstep(0.0, 0.5, length(gl_PointCoord - 0.5));
      vec3 col = mix(vec3(0.6, 0.8, 1.0), vec3(0.18, 0.32, 0.9), vLife);
      gl_FragColor = vec4(col, a * (1.0 - vLife) * uOpacity);
    }`,
  transparent: true,
  depthWrite: false,
});
const flame = new THREE.Points(flameGeo, flameMat);
flame.frustumCulled = false;
scene.add(flame);
flameLight.position.set(DRUM.x, DRUM.y - 1.6, DRUM.z + 0.6);

/* ---------- Beans (procedural, instanced) ---------- */
function beanGeometry() {
  const g = new THREE.SphereGeometry(1, lite ? 12 : 18, lite ? 9 : 12);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    let y = p.getY(i);
    const z = p.getZ(i);
    if (y > 0) {
      y *= 0.55; // flat face
      const d = Math.abs(x);
      if (d < 0.3) y -= 0.3 * (1 - d / 0.3) ** 2 * Math.sqrt(Math.max(0, 1 - z * z)); // centre crease
    }
    p.setXYZ(i, x, y, z);
  }
  g.scale(0.085, 0.07, 0.12);
  g.computeVertexNormals();
  return g;
}

const BEANS = lite ? 90 : 240;
const beans = new THREE.InstancedMesh(beanGeometry(), new THREE.MeshPhysicalMaterial({ roughness: 0.48, clearcoat: 0.35, clearcoatRoughness: 0.4 }) /* oily roasted sheen */, BEANS);
beans.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
scene.add(beans);

const rnd = (a, b) => a + Math.random() * (b - a);
const B = Array.from({ length: BEANS }, () => ({
  r: rnd(1.25, 3.45), a: rnd(0, Math.PI * 2), h: rnd(-0.9, 1.7), w: rnd(0.05, 0.17) * (Math.random() < 0.5 ? -1 : 1), // orbit
  cx: rnd(-4.5, 4.5), cy: rnd(-1.5, 2.5), cz: rnd(-6, 0.5), // origin field
  dr: rnd(0.9, 1.45), da: rnd(0, Math.PI * 2), dz: rnd(-1.1, 1.1), // drum ring
  spin: new THREE.Vector3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize(),
  sp: rnd(0.3, 1.5),
  bias: Math.random(), // uneven roast
}));

// Bean position for each story state: 0 hero, 1 origin, 2 drum, 3 cup, 4 visit.
function beanAt(k, b, t, out) {
  if (k === 1) return out.set(b.cx + Math.sin(t * 0.2 + b.a) * 0.3, b.cy + Math.sin(t * 0.35 + b.da) * 0.25, b.cz);
  if (k === 2) {
    const a = b.da + t * 0.9;
    return out.set(DRUM.x + Math.cos(a) * b.dr, DRUM.y + Math.sin(a) * b.dr, DRUM.z + b.dz);
  }
  if (k === 4) {
    const a = b.a + t * b.w * 0.6;
    return out.set(Math.cos(a) * b.r * 1.5, b.h + 1.2 + Math.sin(t * 0.3 + b.a) * 0.2, Math.sin(a) * b.r * 1.1 - 1);
  }
  const a = b.a + t * b.w;
  if (k === 3) return out.set(Math.cos(a) * b.r * 1.15, b.h * 0.6 - 0.3, Math.sin(a) * b.r * 0.5 - 1.6); // behind the cup
  return out.set(Math.cos(a) * b.r, b.h + Math.sin(t * 0.5 + b.a) * 0.12, Math.sin(a) * b.r * 0.75);
}

/* ---------- Camera shots per story state ---------- */
const SHOTS_WIDE = [
  { pos: [0, 1.3, 6.8], look: [0, -0.25, 0] }, // hero: the cup
  { pos: [-1.8, 1.0, 4.2], look: [1.2, 0.5, -2.6] }, // origin: green beans adrift (text left)
  { pos: [1.0, 0.8, 4.4], look: [1.0, 0.6, -0.5] }, // roast: into the drum (text right)
  { pos: [-1.1, 2.1, 3.3], look: [-1.0, -0.1, 0] }, // cup: from above (text left)
  { pos: [0, 3.0, 9.5], look: [0, 1.4, -3] }, // visit: pull back to first light
];
const SHOTS_TALL = [ // phones: subject centred, high in frame, text plates below
  { pos: [0, 1.6, 9.0], look: [0, -0.7, 0] },
  { pos: [0, 1.4, 5.5], look: [0, -0.4, -2.5] },
  { pos: [0, 1.2, 6.2], look: [0, -0.3, -0.5] },
  { pos: [0, 2.6, 4.6], look: [0, -0.9, 0] },
  { pos: [0, 3.4, 12], look: [0, 1.0, -3] },
];
let shots = SHOTS_WIDE;

/* ---------- Frame update ---------- */
const smooth = (x) => x * x * (3 - 2 * x);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const pointer = new THREE.Vector2();
const pointerSm = new THREE.Vector2();
let hasPointer = false;
let progress = 0;
let progressTarget = 0;

const ray = new THREE.Raycaster();
const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
const hit = new THREE.Vector3();
const pA = new THREE.Vector3();
const pB = new THREE.Vector3();
const lookA = new THREE.Vector3();
const lookB = new THREE.Vector3();
const look = new THREE.Vector3();
const m4 = new THREE.Matrix4();
const q = new THREE.Quaternion();
const one = new THREE.Vector3(1, 1, 1);
const beanColor = new THREE.Color();

const roastTempEl = document.getElementById('roast-temp');
const roastFillEl = document.getElementById('roast-fill');
const crackEl = document.getElementById('first-crack');
let shownTemp = -1;

function update(t, dt) {
  progress += (progressTarget - progress) * (1 - Math.exp(-dt * 6));
  pointerSm.lerp(pointer, 1 - Math.exp(-dt * 4));

  const s = progress * 4;
  const k = Math.min(3, Math.floor(s));
  const e = smooth(s - k);
  const w = [0, 0, 0, 0, 0];
  w[k] = 1 - e;
  w[k + 1] = e;
  const roast = smooth(clamp01((s - 1.4) / 0.95)); // green -> brown during the drum beat

  // Camera
  pA.fromArray(shots[k].pos).lerp(pB.fromArray(shots[k + 1].pos), e);
  look.copy(lookA.fromArray(shots[k].look)).lerp(lookB.fromArray(shots[k + 1].look), e);
  pA.x += pointerSm.x * 0.25;
  pA.y += pointerSm.y * 0.15;
  camera.position.copy(pA);
  camera.lookAt(look);

  // Cup appears in hero, cup and visit beats
  const cupW = w[0] + w[3] + w[4];
  cup.visible = cupW > 0.01;
  cup.position.y = -0.55 - (1 - cupW) * 3.2;
  cup.rotation.y = pointerSm.x * 0.35;
  cup.rotation.x = -pointerSm.y * 0.08;

  // Steam follows time; the cursor pushes it
  ray.setFromCamera(pointer, camera);
  if (ray.ray.intersectPlane(plane, hit)) steamMat.uniforms.uMouse.value.copy(hit);
  steamMat.uniforms.uPush.value += ((hasPointer ? 1 : 0) - steamMat.uniforms.uPush.value) * (1 - Math.exp(-dt * 3));
  steamMat.uniforms.uTime.value = t;
  steamMat.uniforms.uOpacity.value = cupW;

  // Drum and gas flame
  flame.visible = w[2] > 0.01;
  flameMat.uniforms.uOpacity.value = w[2];
  flameMat.uniforms.uTime.value = t;
  flameLight.intensity = w[2] * 4;

  // Ember light tracks the cursor; warms toward dawn at the end
  ember.position.set(-1.6 + pointerSm.x * 2.4, -0.6 + pointerSm.y * 1.2, 2.6);
  ember.intensity = 6 + w[2] * 14;
  ember.color.lerpColors(C.ember, C.dawnLight, w[4]);
  // Page background reacts too: hotter in the drum, sunrise at the end
  stage.style.setProperty('--heat', w[2].toFixed(3));
  stage.style.setProperty('--dawn', w[4].toFixed(3));

  // Beans
  const greenOf = (j, b) => (j === 1 ? 1 : j === 2 ? 1 - clamp01(roast * 1.25 - b.bias * 0.25) : 0);
  for (let i = 0; i < BEANS; i++) {
    const b = B[i];
    beanAt(k, b, t, pA).lerp(beanAt(k + 1, b, t, pB), e);
    q.setFromAxisAngle(b.spin, t * b.sp + b.a);
    beans.setMatrixAt(i, m4.compose(pA, q, one));
    const g = greenOf(k, b) * (1 - e) + greenOf(k + 1, b) * e;
    beans.setColorAt(i, beanColor.lerpColors(C.roasted, C.green, g));
  }
  beans.instanceMatrix.needsUpdate = true;
  beans.instanceColor.needsUpdate = true;

  // Roast gauge in the story text, synced to the same scroll
  const temp = Math.round(90 + 122 * roast);
  if (!reduceMotion && temp !== shownTemp) {
    shownTemp = temp;
    roastTempEl.textContent = temp;
    roastFillEl.style.width = `${roast * 100}%`;
    crackEl.classList.toggle('is-cracked', temp >= 196);
  }
}

/* ---------- Sizing ---------- */
function resize() {
  const width = stage.clientWidth;
  const height = stage.clientHeight;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  shots = camera.aspect < 0.9 ? SHOTS_TALL : SHOTS_WIDE;
  const scale = renderer.getContext().drawingBufferHeight * camera.projectionMatrix.elements[5] / 2;
  steamMat.uniforms.uScale.value = scale;
  flameMat.uniforms.uScale.value = scale;
}

/* ---------- Loop: runs only while the 3D scene is on screen ---------- */
const clock = new THREE.Clock(false);
let raf = 0;
let elapsed = 0; // own counter so motion resumes where it paused
function frame() {
  raf = requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.05);
  elapsed += dt;
  update(elapsed, dt);
  renderer.render(scene, camera);
}
function start() {
  if (raf) return;
  clock.start();
  raf = requestAnimationFrame(frame);
}
function stop() {
  cancelAnimationFrame(raf);
  raf = 0;
  clock.stop();
}

resize();

if (reduceMotion) {
  // One static frame, no scroll or cursor animation.
  const renderStill = () => { update(4, 1); renderer.render(scene, camera); };
  roastTempEl.textContent = '212';
  roastFillEl.style.width = '100%';
  crackEl.classList.add('is-cracked');
  new ResizeObserver(() => { resize(); renderStill(); }).observe(stage);
  renderStill();
} else {
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()))
    .observe(document.querySelector('.scene'));

  addEventListener('pointermove', (ev) => {
    pointer.set((ev.clientX / innerWidth) * 2 - 1, -(ev.clientY / innerHeight) * 2 + 1);
    hasPointer = true;
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { hasPointer = false; });

  // Scroll drives the camera through the four story beats.
  ScrollTrigger.create({
    trigger: '#cerita',
    start: 'top bottom',
    end: 'bottom bottom',
    onUpdate: (self) => { progressTarget = self.progress; },
  });

  // Text plates arrive with their beat.
  gsap.utils.toArray('.beat-plate').forEach((plate) => {
    gsap.fromTo(plate,
      { autoAlpha: 0, y: 48, filter: 'blur(6px)' },
      {
        autoAlpha: 1, y: 0, filter: 'blur(0px)', ease: 'expo.out',
        scrollTrigger: { trigger: plate, start: 'top 88%', end: 'top 48%', scrub: 0.8 },
      });
  });

  // Hero gauge: the drum temperature breathes a little.
  const drumTempEl = document.getElementById('drum-temp');
  setInterval(() => { drumTempEl.textContent = 202 + Math.round(Math.random() * 3); }, 1600);
}

/* ---------- Free GPU resources when the page really goes away ---------- */
addEventListener('pagehide', (ev) => {
  if (ev.persisted) return; // kept in the back/forward cache, will be restored as-is
  stop();
  ScrollTrigger.getAll().forEach((st) => st.kill());
  scene.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) {
      if (o.material.map) o.material.map.dispose();
      o.material.dispose();
    }
  });
  envMap.dispose();
  renderer.dispose();
});
