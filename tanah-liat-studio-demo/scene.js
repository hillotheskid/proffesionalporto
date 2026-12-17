// 3D studio: procedurally turned pottery on a rotating plinth. 1 unit = 10 cm.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { gsap } from "gsap";

const TAU = Math.PI * 2;
const RING_RADIUS = 5;
const CAMERA_BASE = new THREE.Vector3(0, 2.4, RING_RADIUS + 7.5);
const TARGET_BASE = new THREE.Vector3(0, 0.9, RING_RADIUS);

// Outer profile from foot to rim as [radius, height]; the inner wall is offset by `wall`.
const SHAPES = {
  "cangkir-pendek": { outer: [[0.28, 0], [0.3, 0.04], [0.36, 0.12], [0.4, 0.4], [0.41, 0.7]], wall: 0.035, handle: { x: 0.38, y: 0.38, r: 0.2 } },
  "cangkir-tinggi": { outer: [[0.26, 0], [0.28, 0.04], [0.32, 0.12], [0.34, 0.5], [0.355, 0.9]], wall: 0.035 },
  "mug": { outer: [[0.38, 0], [0.4, 0.04], [0.44, 0.15], [0.45, 0.6], [0.45, 1.0]], wall: 0.04, handle: { x: 0.43, y: 0.5, r: 0.27 } },
  "mangkuk-kecil": { outer: [[0.22, 0], [0.24, 0.05], [0.4, 0.18], [0.55, 0.4], [0.6, 0.6]], wall: 0.035 },
  "mangkuk-dalam": { outer: [[0.3, 0], [0.32, 0.05], [0.55, 0.22], [0.78, 0.55], [0.85, 0.8]], wall: 0.045 },
  "mangkuk-lebar": { outer: [[0.4, 0], [0.42, 0.04], [0.8, 0.2], [1.1, 0.5], [1.2, 0.7]], wall: 0.05 },
  "vas-botol": { outer: [[0.35, 0], [0.4, 0.05], [0.5, 0.5], [0.48, 1.3], [0.25, 1.8], [0.16, 2.2], [0.2, 2.6]], wall: 0.04 },
  "vas-bulat": { outer: [[0.45, 0], [0.55, 0.1], [0.95, 0.7], [1.0, 1.1], [0.8, 1.7], [0.45, 2.0], [0.42, 2.2]], wall: 0.05 },
  "piring-datar": { outer: [[0.5, 0], [0.52, 0.03], [0.56, 0.06], [1.05, 0.1], [1.25, 0.22], [1.3, 0.25]], wall: 0.04, tilt: 1.2 },
  "piring-kecil": { outer: [[0.3, 0], [0.32, 0.03], [0.35, 0.05], [0.6, 0.08], [0.72, 0.18], [0.75, 0.2]], wall: 0.035, tilt: 1.2 },
};

function profile({ outer, wall }) {
  const pts = new THREE.SplineCurve(outer.map(([x, y]) => new THREE.Vector2(x, y))).getSpacedPoints(40);
  const floorY = wall * 1.6;
  const inner = pts
    .map((p, i) => {
      const t = pts[Math.min(i + 1, pts.length - 1)].clone().sub(pts[Math.max(i - 1, 0)]).normalize();
      // inward normal of the outer wall is (-t.y, t.x)
      return new THREE.Vector2(Math.max(p.x - t.y * wall, 0.002), Math.max(p.y + t.x * wall, floorY));
    })
    .reverse();
  const rim = pts[pts.length - 1];
  const rimTangent = rim.clone().sub(pts[pts.length - 2]).normalize();
  const lip = rim.clone().add(inner[0]).multiplyScalar(0.5).addScaledVector(rimTangent, wall * 0.5);
  return [new THREE.Vector2(0.002, 0), ...pts, lip, ...inner, new THREE.Vector2(0.002, inner[inner.length - 1].y)];
}

function buildPottery(shape, material) {
  const body = new THREE.Group();
  body.add(new THREE.Mesh(new THREE.LatheGeometry(profile(shape), 72), material));
  if (shape.handle) {
    const { x, y, r } = shape.handle;
    const handle = new THREE.Mesh(new THREE.TorusGeometry(r, 0.045, 12, 32, Math.PI), material);
    handle.rotation.z = -Math.PI / 2; // half ring on the +x side
    handle.position.set(x, y, 0);
    body.add(handle);
  }
  if (shape.tilt) body.rotation.x = shape.tilt; // plates lean back to face the camera
  return body;
}

function canvasTexture(size, draw) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  draw(canvas.getContext("2d"), size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Iron specks of stoneware clay showing through the glaze (multiplies the glaze colour).
const speckleTexture = () => {
  const texture = canvasTexture(512, (g, s) => {
    g.fillStyle = "#fff";
    g.fillRect(0, 0, s, s);
    for (let i = 0; i < 1400; i++) {
      g.fillStyle = `rgba(70, 50, 35, ${0.15 + Math.random() * 0.35})`;
      g.beginPath();
      g.arc(Math.random() * s, Math.random() * s, 0.6 + Math.random() * 1.4, 0, TAU);
      g.fill();
    }
  });
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 2);
  return texture;
};

const shadowTexture = () =>
  canvasTexture(128, (g, s) => {
    const blob = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    blob.addColorStop(0, "rgba(55, 40, 28, 0.5)");
    blob.addColorStop(1, "rgba(55, 40, 28, 0)");
    g.fillStyle = blob;
    g.fillRect(0, 0, s, s);
  });

const wrapAngle = (a) => ((((a + Math.PI) % TAU) + TAU) % TAU) - Math.PI;
const nearestTurn = (from, to) => to + Math.round((from - to) / TAU) * TAU;

export function createShowroom({ canvas, products, glazes, reduceMotion, onFocus, onPick, onAnchor }) {
  const dur = (seconds) => (reduceMotion ? 0 : seconds);
  const step = TAU / Math.max(products.length, 8); // fixed spacing keeps a filtered set side by side

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.NeutralToneMapping;

  const scene = new THREE.Scene();
  const backdrop = new THREE.Color("#d8d0c4");
  scene.background = backdrop;
  scene.fog = new THREE.Fog(backdrop, 13, 26);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const envMap = pmrem.fromScene(room, 0.04).texture;
  room.dispose();
  pmrem.dispose();
  scene.environment = envMap;
  scene.environmentIntensity = 0.55;

  scene.add(new THREE.HemisphereLight("#fff6ea", "#8a7a68", 1.1));
  const key = new THREE.DirectionalLight("#fff1de", 1.8);
  key.position.set(-4, 8, 10);
  scene.add(key);

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
  const shift = { y: 0 }; // px the image moves up on phones, so a selected piece sits above its bubble

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: "#d1c8bb", roughness: 1 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.3;
  scene.add(floor);

  const ring = new THREE.Group();
  scene.add(ring);
  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(RING_RADIUS + 1.6, RING_RADIUS + 1.7, 0.3, 96),
    new THREE.MeshStandardMaterial({ color: "#c7baa8", roughness: 0.85 })
  );
  plinth.position.y = -0.15;
  ring.add(plinth);

  const speckle = speckleTexture();
  const shadowMap = shadowTexture();
  const shadowGeometry = new THREE.PlaneGeometry(1, 1);

  function place(item) {
    item.group.position.set(Math.sin(item.angle) * RING_RADIUS, 0, Math.cos(item.angle) * RING_RADIUS);
    item.group.rotation.y = item.angle;
  }

  const items = products.map((product, i) => {
    const glaze = glazes[product.glazes[0]];
    const material = new THREE.MeshPhysicalMaterial({
      map: speckle,
      color: glaze.color,
      roughness: glaze.roughness,
      clearcoat: 0.5,
      clearcoatRoughness: 0.25,
      side: THREE.DoubleSide,
    });
    const body = buildPottery(SHAPES[product.shape], material);
    const holder = new THREE.Group();
    holder.add(body);
    const box = new THREE.Box3().setFromObject(body);
    body.position.y -= box.min.y; // rest on the plinth
    const size = box.getSize(new THREE.Vector3());

    const shadow = new THREE.Mesh(shadowGeometry, new THREE.MeshBasicMaterial({ map: shadowMap, transparent: true, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.005;
    shadow.scale.set(size.x * 1.4, size.z * 1.4 + 0.3, 1);

    const group = new THREE.Group();
    group.add(holder, shadow);
    ring.add(group);

    // Starts hidden; the first setFilter() call brings every piece in.
    group.visible = false;
    group.scale.setScalar(0.001);
    const item = { product, group, holder, shadow, material, size, angle: i * step, slot: i * step, visible: false, spin: null };
    holder.userData.item = item;
    place(item);
    return item;
  });

  const view = { rot: 0 };
  let visible = items.slice();
  let focused = items[0];
  let selected = null;

  const byId = (id) => items.find((it) => it.product.id === id);

  function focus(item) {
    focused = item;
    gsap.to(view, { rot: nearestTurn(view.rot, -item.slot), duration: dur(0.8), ease: "power3.out", overwrite: true });
    onFocus(item.product);
  }

  function frontMost() {
    return visible.reduce((best, it) =>
      Math.abs(wrapAngle(view.rot + it.slot)) < Math.abs(wrapAngle(view.rot + best.slot)) ? it : best
    );
  }

  function lift(item) {
    const scale = THREE.MathUtils.clamp(1.7 / Math.max(item.size.x, item.size.y), 1, 2.4);
    gsap.to(item.holder.position, { y: 0.2, z: 2.2, duration: dur(0.8), ease: "power3.out", overwrite: true });
    gsap.to(item.holder.scale, { x: scale, y: scale, z: scale, duration: dur(0.8), ease: "power3.out", overwrite: true });
    gsap.to(item.shadow.material, { opacity: 0, duration: dur(0.4), overwrite: true });
    if (!reduceMotion) {
      item.spin = gsap.to(item.holder.rotation, { y: `+=${TAU}`, duration: 9, ease: "none", repeat: -1, delay: 0.6 });
    }
  }

  function release(item) {
    item.spin?.kill();
    item.spin = null;
    gsap.to(item.holder.position, { y: 0, z: 0, duration: dur(0.6), ease: "power3.inOut", overwrite: true });
    gsap.to(item.holder.scale, { x: 1, y: 1, z: 1, duration: dur(0.6), ease: "power3.inOut", overwrite: true });
    gsap.to(item.holder.rotation, { y: nearestTurn(item.holder.rotation.y, 0), duration: dur(0.6), ease: "power3.inOut", overwrite: true });
    gsap.to(item.shadow.material, { opacity: 1, duration: dur(0.6), overwrite: true });
  }

  function select(id) {
    const item = byId(id);
    if (selected === item) return;
    if (selected) release(selected);
    selected = item;
    focus(item);
    lift(item);
  }

  function deselect() {
    if (!selected) return;
    release(selected);
    selected = null;
    gsap.to(shift, { y: 0, duration: dur(0.6), ease: "power3.inOut", overwrite: true });
  }

  function stepBy(dir) {
    if (!visible.length) return;
    const next = visible[(visible.indexOf(focused) + dir + visible.length) % visible.length];
    if (selected) onPick(next.product.id); // app re-opens the bubble, which selects `next`
    else focus(next);
  }

  function setFilter(category) {
    deselect();
    visible = items.filter((it) => category === "Semua" || it.product.category === category);
    for (const it of items) {
      const show = visible.includes(it);
      if (show) {
        it.slot = visible.indexOf(it) * step;
        if (!it.visible) {
          it.angle = it.slot; // reappear in its new place instead of sliding in from the old one
          place(it);
          it.group.visible = true;
        }
        gsap.to(it.group.scale, { x: 1, y: 1, z: 1, duration: dur(0.6), delay: dur(0.2 + visible.indexOf(it) * 0.05), ease: "back.out(1.6)", overwrite: true });
        gsap.to(it, { angle: it.slot, duration: dur(0.9), ease: "power3.inOut", overwrite: true, onUpdate: () => place(it) });
      } else if (it.visible) {
        gsap.to(it.group.scale, {
          x: 0.001, y: 0.001, z: 0.001, duration: dur(0.35), ease: "power2.in", overwrite: true,
          onComplete: () => (it.group.visible = false),
        });
      }
      it.visible = show;
    }
    if (visible.length) focus(visible[0]);
    else onFocus(null);
  }

  // Bottom strip (px) covered by the bubble on phones; the view moves up to centre the piece above it.
  function setBottomReserve(px) {
    gsap.to(shift, { y: px / 2, duration: dur(0.8), ease: "power3.out", overwrite: true });
  }

  function setGlaze(id, name) {
    const item = byId(id);
    const target = new THREE.Color(glazes[name].color);
    gsap.to(item.material.color, { r: target.r, g: target.g, b: target.b, duration: dur(0.6), overwrite: true });
    gsap.to(item.material, { roughness: glazes[name].roughness, duration: dur(0.6), overwrite: true });
  }

  // Pointer: drag turns the plinth (or the selected piece), a click picks.
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const drag = { down: false, x: 0, startX: 0, moved: false };

  function pick(event) {
    const rect = canvas.getBoundingClientRect();
    ndc.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hit = raycaster.intersectObjects(visible.map((it) => it.holder), true)[0];
    let node = hit?.object;
    while (node && !node.userData.item) node = node.parent;
    return node?.userData.item ?? null;
  }

  function onPointerDown(event) {
    drag.down = true;
    drag.x = drag.startX = event.clientX;
    drag.moved = false;
    canvas.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event) {
    if (!drag.down) {
      canvas.style.cursor = pick(event) ? "pointer" : "grab";
      return;
    }
    const dx = event.clientX - drag.x;
    drag.x = event.clientX;
    if (Math.abs(event.clientX - drag.startX) > 6) drag.moved = true;
    if (!drag.moved) return;
    canvas.style.cursor = "grabbing";
    if (selected) {
      selected.spin?.kill();
      selected.holder.rotation.y += dx * 0.012;
    } else {
      gsap.killTweensOf(view);
      view.rot += dx * 0.006;
    }
  }

  function onPointerUp(event) {
    if (!drag.down) return;
    drag.down = false;
    canvas.style.cursor = "grab";
    if (!drag.moved) {
      const item = pick(event);
      if (item) onPick(item.product.id);
      else if (selected) onPick(null);
    } else if (!selected && visible.length) {
      focus(frontMost());
    }
  }

  function onPointerCancel() {
    drag.down = false;
    if (!selected && visible.length) focus(frontMost());
  }

  let wheelLockUntil = 0;
  function onWheel(event) {
    event.preventDefault();
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    if (Math.abs(delta) < 4 || performance.now() < wheelLockUntil) return;
    wheelLockUntil = performance.now() + 450; // one piece per gesture, trackpads fire many events
    stepBy(Math.sign(delta));
  }

  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointercancel", onPointerCancel);
  canvas.addEventListener("wheel", onWheel, { passive: false });
  canvas.style.cursor = "grab";

  const resizeObserver = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = camera.aspect < 1 ? 44 : 32; // portrait phones need a wider view of the plinth
    camera.updateProjectionMatrix();
  });
  resizeObserver.observe(canvas.parentElement);

  // Screen position (CSS px) and radius of the selected piece, for the bubble. A sphere, so spinning doesn't make it wobble.
  const anchorCenter = new THREE.Vector3();
  const anchorEdge = new THREE.Vector3();
  const cameraRight = new THREE.Vector3();
  function reportAnchor() {
    const { holder, size } = selected;
    holder.localToWorld(anchorCenter.set(0, size.y / 2, 0));
    cameraRight.setFromMatrixColumn(camera.matrixWorld, 0);
    anchorEdge.copy(anchorCenter).addScaledVector(cameraRight, (Math.max(size.x, size.y) / 2) * holder.scale.x).project(camera);
    anchorCenter.project(camera);
    const width = canvas.clientWidth;
    onAnchor({
      x: ((anchorCenter.x + 1) / 2) * width,
      y: ((1 - anchorCenter.y) / 2) * canvas.clientHeight,
      r: (Math.abs(anchorEdge.x - anchorCenter.x) / 2) * width,
    });
  }

  function render() {
    ring.rotation.y = view.rot;
    camera.position.copy(CAMERA_BASE);
    camera.lookAt(TARGET_BASE);
    if (shift.y) camera.setViewOffset(canvas.clientWidth, canvas.clientHeight, 0, shift.y, canvas.clientWidth, canvas.clientHeight);
    else camera.clearViewOffset();
    renderer.render(scene, camera);
    if (selected) reportAnchor();
  }

  const onVisibility = () => renderer.setAnimationLoop(document.hidden ? null : render);
  document.addEventListener("visibilitychange", onVisibility);
  onVisibility();

  function dispose() {
    renderer.setAnimationLoop(null);
    document.removeEventListener("visibilitychange", onVisibility);
    resizeObserver.disconnect();
    gsap.killTweensOf([view, shift]);
    for (const it of items) {
      it.spin?.kill();
      gsap.killTweensOf([it, it.group.scale, it.holder.position, it.holder.scale, it.holder.rotation, it.material, it.material.color, it.shadow.material]);
    }
    scene.traverse((node) => {
      if (node.isMesh) {
        node.geometry.dispose();
        node.material.dispose();
      }
    });
    speckle.dispose();
    shadowMap.dispose();
    envMap.dispose();
    renderer.dispose();
    renderer.forceContextLoss(); // hand the GPU back on phones that switch to the list
  }

  return { setFilter, select, deselect, step: stepBy, setGlaze, setBottomReserve, dispose };
}
