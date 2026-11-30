/**
 * Hero figure — scene, suit-up timeline, interaction.
 *
 * Timeline: the five tools hang exploded around the bust, then fly in one by
 * one in ritual-time order (11:40 → 22:30). Each one flashes when it locks on,
 * and the LED mask lights up last. After that you can hover, click or tab to a
 * piece: the figure turns to show it and the UI card explains it. Dragging
 * sideways rotates the figure; vertical swipes still scroll the page
 * (touch-action: pan-y).
 */
import {
  CanvasTexture,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  NeutralToneMapping,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  Group,
  Quaternion,
  Raycaster,
  RingGeometry,
  Scene,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildFigure, oklch, PALETTE, type Gadget } from './hero-figure-model';
import type { HeroFigureUI } from './hero-figure-ui';

const TAN = Math.tan((30 / 2) * (Math.PI / 180)); // fov 30°
const damp = (k: number, dt: number) => 1 - Math.exp(-k * dt);
const easeInOutCubic = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2);
const easeOutCubic = (p: number) => 1 - (1 - p) ** 3;
const wrapNear = (target: number, current: number) =>
  target + Math.round((current - target) / (Math.PI * 2)) * Math.PI * 2;

interface PartState {
  g: Gadget;
  pivot: Group;
  e: number; // 0 = worn, 1 = exploded
  tween: { from: number; to: number; start: number; dur: number; ease: (p: number) => number; done?: () => void } | null;
  sel: number; // damped 0..1 "lifted for inspection"
  opacity: number;
  flash: number;
  appear: number; // first fade-in 0..1
}

export async function mountHeroFigure(root: HTMLElement, ui: HeroFigureUI) {
  const stage = root.querySelector<HTMLElement>('[data-hf-stage]')!;
  const canvas = root.querySelector<HTMLCanvasElement>('[data-hf-canvas]')!;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // no WebGL2 → the UI's static list takes over (without three's console errors)
  if (!document.createElement('canvas').getContext('webgl2')) throw new Error('webgl2 unavailable');

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.75;
  pmrem.dispose();

  const camera = new PerspectiveCamera(30, 1, 0.1, 50);
  const key = new DirectionalLight(oklch(0.98, 0.02, 70), 2.1);
  key.position.set(-2.5, 4, 3.5);
  const rim = new DirectionalLight(oklch(0.85, 0.06, 230), 1.6);
  rim.position.set(3, 2.5, -3);
  const hemi = new HemisphereLight(oklch(0.97, 0.01, 240), oklch(0.7, 0.03, 60), 0.5);
  const ledLight = new PointLight(PALETTE.led, 0, 2.2, 1.6);
  scene.add(key, rim, hemi);

  /* contact shadow under the stand */
  const sh = document.createElement('canvas');
  sh.width = sh.height = 128;
  const ctx = sh.getContext('2d')!;
  const grd = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  grd.addColorStop(0, 'rgba(20,30,50,0.32)');
  grd.addColorStop(1, 'rgba(20,30,50,0)');
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, 128, 128);
  const shadow = new Mesh(
    new PlaneGeometry(1.5, 1.5),
    new MeshBasicMaterial({ map: new CanvasTexture(sh), transparent: true, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.935;
  scene.add(shadow);

  /* figure */
  const fig = buildFigure();
  scene.add(fig.root);
  ledLight.position.set(0, 1.5, 0.75);
  fig.root.add(ledLight);

  const parts: PartState[] = fig.gadgets.map((g) => {
    const pivot = new Group();
    pivot.position.copy(g.lockAt);
    g.group.position.copy(g.lockAt).negate();
    fig.root.remove(g.group);
    pivot.add(g.group);
    fig.root.add(pivot);
    return { g, pivot, e: 1, tween: null, sel: 0, opacity: 1, flash: 0, appear: reduced ? 1 : 0 };
  });
  const bySlug = new Map(parts.map((p) => [p.g.slug, p]));
  // assemble in the UI's order (ritual time)
  const order = ui.parts.map((p) => bySlug.get(p.slug)).filter(Boolean) as PartState[];

  /* lock-on pulse rings */
  const rings = Array.from({ length: 5 }, () => {
    const m = new Mesh(
      new RingGeometry(0.93, 1, 64),
      new MeshBasicMaterial({ color: PALETTE.accent, transparent: true, opacity: 0, depthWrite: false }),
    );
    m.visible = false;
    scene.add(m);
    return { m, t: 1 };
  });
  let ringIdx = 0;
  function pulse(at: Vector3) {
    const r = rings[ringIdx++ % rings.length];
    r.m.position.copy(at);
    r.t = 0;
    r.m.visible = true;
  }

  /* state */
  let clock = 0;
  let glow = reduced ? 1 : 0;
  let glowTarget = reduced ? 1 : 0;
  let exploded = !reduced;
  let yaw = -0.35;
  let yawTarget = 0;
  let sway = 0;
  let jolt = 0;
  let idleSince = 0;
  const pointer = new Vector2();
  const parallax = new Vector2();
  const frame = { cx: 0, cy: 1.25, halfH: 1.62, halfW: 1.75 };
  const cam = { x: 0, y: 1.25, dist: 7 };

  function tweenTo(p: PartState, to: number, delay: number, dur: number, ease: (x: number) => number, done?: () => void) {
    p.tween = { from: p.e, to, start: clock + delay, dur, ease, done };
  }

  function assemble(startDelay: number) {
    started = true;
    exploded = false;
    ui.setToggleLabel(false);
    root.classList.remove('hf--exploded');
    glowTarget = 0;
    order.forEach((p, i) => {
      if (reduced) {
        p.e = 0;
        p.tween = null;
        return;
      }
      tweenTo(p, 0, startDelay + i * 0.42, 0.95, easeInOutCubic, () => {
        p.flash = 1;
        jolt = 1;
        const at = new Vector3();
        p.pivot.getWorldPosition(at);
        pulse(at);
        if (i === order.length - 1) glowTarget = 1;
      });
    });
    if (reduced) glowTarget = glow = 1;
  }

  function explodeAll() {
    exploded = true;
    ui.setToggleLabel(true);
    root.classList.add('hf--exploded');
    glowTarget = 0;
    if (ui.selected()) ui.select(null, { focusCard: false });
    [...order].reverse().forEach((p, i) => {
      if (reduced) {
        p.e = 1;
        p.tween = null;
      } else tweenTo(p, 1, i * 0.07, 0.8, easeOutCubic);
    });
  }

  ui.onToggle(() => (exploded ? assemble(0.1) : explodeAll()));

  ui.onSelect((slug) => {
    if (slug && exploded) assemble(0);
    if (slug) {
      const p = bySlug.get(slug);
      if (p) yawTarget = wrapNear(p.g.focusYaw, yaw);
    } else {
      yawTarget = wrapNear(0, yaw);
    }
    idleSince = clock;
  });

  /* pointer: hover, click, horizontal drag */
  const ray = new Raycaster();
  let hovered: string | null = null;
  const pickables: Mesh[] = [];
  fig.root.traverse((o) => {
    if ((o as Mesh).isMesh) pickables.push(o as Mesh);
  });

  function pick(clientX: number, clientY: number): string | null {
    const r = canvas.getBoundingClientRect();
    pointer.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(pointer, camera);
    const hit = ray.intersectObjects(pickables, false)[0];
    return (hit?.object.userData.slug as string | undefined) ?? null;
  }

  let down: { x: number; y: number; id: number } | null = null;
  let dragging = false;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  canvas.addEventListener('pointerdown', (e) => {
    down = { x: e.clientX, y: e.clientY, id: e.pointerId };
    dragging = false;
  });
  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    parallax.set(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
    if (down) {
      const dx = e.clientX - down.x;
      const dy = e.clientY - down.y;
      if (!dragging && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        dragging = true;
        canvas.setPointerCapture(down.id);
        root.classList.add('hf--dragging');
      }
      if (dragging) {
        yawTarget += (e.movementX || 0) * 0.011;
        idleSince = clock;
      }
      return;
    }
    if (finePointer) {
      const s = pick(e.clientX, e.clientY);
      if (s !== hovered) {
        hovered = s;
        ui.setHover(s);
        canvas.style.cursor = s ? 'pointer' : 'grab';
      }
    }
  });
  const end = (e: PointerEvent) => {
    if (down && !dragging && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8) {
      const s = pick(e.clientX, e.clientY);
      if (s) ui.select(s === ui.selected() ? null : s, { focusCard: false });
      else if (ui.selected()) ui.select(null, { focusCard: false });
    }
    down = null;
    dragging = false;
    root.classList.remove('hf--dragging');
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', () => {
    down = null;
    dragging = false;
    root.classList.remove('hf--dragging');
  });
  canvas.addEventListener('pointerleave', () => {
    parallax.set(0, 0);
    if (hovered) {
      hovered = null;
      ui.setHover(null);
    }
  });
  ui.spots.forEach((b, slug) => {
    b.addEventListener('pointerenter', () => (hovered = slug));
    b.addEventListener('pointerleave', () => (hovered = null));
    b.addEventListener('focus', () => (hovered = slug));
    b.addEventListener('blur', () => (hovered = null));
  });

  /* sizing */
  let W = 1;
  let H = 1;
  const resize = () => {
    W = Math.max(1, stage.clientWidth);
    H = Math.max(1, stage.clientHeight);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
  };
  // label widths, measured once per resize (not per frame) to decide flip side
  const spotW = new Map<HTMLElement, number>();
  const measureSpots = () => ui.spots.forEach((b) => spotW.set(b, b.offsetWidth));
  resize();
  const ro = new ResizeObserver(() => {
    resize();
    measureSpots();
  });
  ro.observe(stage);

  /* run only while visible */
  let visible = true;
  let running = false;
  let started = reduced;
  const io = new IntersectionObserver(
    ([en]) => {
      visible = en.isIntersecting;
      if (!started && en.intersectionRatio >= 0.4) {
        started = true;
        assemble(0.6);
      }
      kick();
    },
    { threshold: [0, 0.4] },
  );
  io.observe(stage);
  document.addEventListener('visibilitychange', kick);

  let last = performance.now();
  function kick() {
    const should = visible && !document.hidden;
    if (should && !running) {
      running = true;
      last = performance.now();
      requestAnimationFrame(tick);
    } else if (!should) running = false;
  }

  const tmpV = new Vector3();
  const tmpN = new Vector3();
  const tmpQ = new Quaternion();
  const camPos = new Vector3();
  const lockW = new Vector3();

  function tick(now: number) {
    if (!running) return;
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
    last = now;
    clock += dt;
    const k = reduced ? 30 : 1;
    const selected = ui.selected();

    /* parts */
    let eSum = 0;
    order.forEach((p, i) => {
      if (p.tween && clock >= p.tween.start) {
        const q = Math.min(1, (clock - p.tween.start) / p.tween.dur);
        p.e = p.tween.from + (p.tween.to - p.tween.from) * p.tween.ease(q);
        if (q >= 1) {
          const done = p.tween.done;
          p.tween = null;
          done?.();
        }
      }
      p.appear += (1 - p.appear) * damp(3, Math.max(0, clock - 0.15 - i * 0.09) > 0 ? dt : 0);
      const isSel = selected === p.g.slug;
      const isHover = hovered === p.g.slug;
      p.sel += ((isSel ? 1 : isHover && !selected ? 0.35 : 0) - p.sel) * damp(7 * k, dt);
      const op = (selected && !isSel ? 0.22 : 1) * p.appear;
      p.opacity += (op - p.opacity) * damp(8 * k, dt);
      p.flash = Math.max(0, p.flash - dt * 1.8);

      const lift = p.e + p.sel * 0.16;
      const off = p.g.explode.offset;
      p.pivot.position.copy(p.g.lockAt).addScaledVector(off, lift);
      const r = p.g.explode.rot;
      p.pivot.rotation.set(r.x * lift, r.y * lift, r.z * lift);

      const transparent = p.opacity < 0.995;
      for (const m of p.g.materials) {
        if (m.transparent !== transparent) {
          m.transparent = transparent;
          m.needsUpdate = true;
        }
        m.opacity = p.opacity;
        if (m !== fig.glowMats.led && m !== fig.glowMats.display && m !== fig.glowMats.dot) {
          m.emissive.copy(PALETTE.accent);
          m.emissiveIntensity = p.flash * p.flash * 0.9 + (isHover && !isSel ? 0.06 : 0);
        }
      }
      eSum += p.e;
    });
    const eAvg = eSum / order.length;
    root.classList.toggle('hf--exploded', eAvg > 0.55);

    /* glow finale */
    glow += (glowTarget - glow) * damp((glowTarget > glow ? 1.6 : 6) * k, dt);
    glow = Math.min(1, Math.max(0, glow));
    const flicker = reduced ? 1 : 0.94 + 0.06 * Math.sin(clock * 3.1);
    fig.glowMats.led.emissiveIntensity = glow * 2.4 * flicker;
    fig.glowMats.display.emissiveIntensity = glow * 1.6;
    fig.glowMats.dot.emissiveIntensity = glow * 3;
    ledLight.intensity = glow * 1.4 * flicker;

    /* figure yaw / sway / parallax */
    const idle = !selected && !dragging && clock - idleSince > 1.2 && !exploded;
    sway += ((idle && !reduced ? 1 : 0) - sway) * damp(1.2, dt);
    yaw += (yawTarget - yaw) * damp(selected ? 3.4 * k : 2.4 * k, dt);
    jolt = Math.max(0, jolt - dt * 4);
    const swayYaw = Math.sin(clock * 0.42) * 0.32 * sway;
    fig.root.rotation.y = yaw + swayYaw + (reduced ? 0 : parallax.x * 0.08);
    fig.root.rotation.x = (reduced ? 0 : parallax.y * 0.03) - jolt * jolt * 0.025;

    /* camera framing */
    const wide = W / H > 0.95 && W >= 560;
    if (selected) {
      // keep the whole bust in view, centre on the piece, slide left of the card
      bySlug.get(selected)!.pivot.getWorldPosition(lockW);
      frame.halfH += (1.12 - frame.halfH) * damp(3, dt);
      frame.halfW += (0.8 - frame.halfW) * damp(3, dt);
      const cy = Math.min(1.42, Math.max(0.95, lockW.y));
      frame.cy += (cy - frame.cy) * damp(3, dt);
      const shift = wide ? -0.3 * frame.halfH * camera.aspect : 0;
      frame.cx += (shift - frame.cx) * damp(3, dt);
    } else {
      const hh = 1.3 + 0.32 * eAvg;
      const hw = 0.85 + 0.9 * eAvg;
      frame.halfH += (hh - frame.halfH) * damp(3, dt);
      frame.halfW += (hw - frame.halfW) * damp(3, dt);
      frame.cy += (1.12 + 0.13 * eAvg - frame.cy) * damp(3, dt);
      frame.cx += (0 - frame.cx) * damp(3, dt);
    }
    const dist = Math.max(frame.halfH / TAN, frame.halfW / (TAN * camera.aspect));
    cam.dist += (dist - cam.dist) * damp(4, dt);
    cam.x = -frame.cx;
    cam.y = frame.cy;
    camera.position.set(cam.x, cam.y + 0.25, cam.dist);
    camera.lookAt(cam.x, cam.y, 0);

    /* rings */
    for (const r of rings) {
      if (!r.m.visible) continue;
      r.t += dt * 1.6;
      const s = 0.05 + easeOutCubic(Math.min(1, r.t)) * 0.3;
      r.m.scale.setScalar(s);
      (r.m.material as MeshBasicMaterial).opacity = Math.max(0, 0.7 * (1 - r.t));
      r.m.lookAt(camera.position);
      if (r.t >= 1) r.m.visible = false;
    }

    renderer.render(scene, camera);

    /* hotspots follow their pieces */
    camera.getWorldPosition(camPos);
    for (const p of order) {
      const b = ui.spots.get(p.g.slug);
      if (!b) continue;
      p.g.group.updateWorldMatrix(true, false);
      tmpV.copy(p.g.anchor.pos).applyMatrix4(p.g.group.matrixWorld);
      p.g.group.getWorldQuaternion(tmpQ);
      tmpN.copy(p.g.anchor.normal).applyQuaternion(tmpQ);
      const facing = tmpN.dot(camPos.clone().sub(tmpV)) > 0;
      tmpV.project(camera);
      const x = ((tmpV.x + 1) / 2) * W;
      const y = ((1 - tmpV.y) / 2) * H;
      b.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      b.classList.toggle('is-back', !facing);
      b.classList.toggle('is-flip', x - 22 + (spotW.get(b) ?? 160) > W - 8);
      b.classList.toggle('is-dim', p.opacity < 0.6 && selected !== p.g.slug);
    }

    requestAnimationFrame(tick);
  }

  // compile every shader variant up front so the suit-up has no first-frame hitch
  if (renderer.extensions.has('KHR_parallel_shader_compile')) {
    await renderer.compileAsync(scene, camera).catch(() => undefined);
  } else {
    renderer.compile(scene, camera);
  }
  ui.ready();
  measureSpots();
  if (reduced) {
    order.forEach((p) => (p.e = 0));
    exploded = false;
    yaw = yawTarget = 0;
    frame.cy = 1.12;
    frame.halfH = 1.3;
    frame.halfW = 0.85;
    ui.setToggleLabel(false);
  } else {
    ui.setToggleLabel(true);
    root.classList.add('hf--exploded');
    yawTarget = 0;
  }
  kick();
}
