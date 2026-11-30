/**
 * Hero figure — procedural model.
 *
 * A clay tailor's bust plus the five Off-Shift tools, built from primitives so
 * no model files ship. Every gadget is a Group positioned at its "worn" pose;
 * `explode` holds the offset/rotation it flies in from.
 *
 * Colours are OKLCH (matching tokens.css) converted to linear sRGB.
 */
import {
  BufferGeometry,
  CatmullRomCurve3,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  Euler,
  Float32BufferAttribute,
  Group,
  InstancedMesh,
  LatheGeometry,
  LinearSRGBColorSpace,
  Matrix4,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  Quaternion,
  SphereGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from 'three';

/* ── colour ─────────────────────────────────────────────────────────────── */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** OKLCH → three.js Color (linear sRGB). */
export function oklch(L: number, C: number, h: number): Color {
  const hr = (h * Math.PI) / 180;
  const a = C * Math.cos(hr);
  const b = C * Math.sin(hr);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return new Color().setRGB(
    clamp01(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    clamp01(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    clamp01(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
    LinearSRGBColorSpace,
  );
}

export const PALETTE = {
  clay: oklch(0.86, 0.016, 75),
  brass: oklch(0.72, 0.09, 75),
  white: oklch(0.975, 0.004, 240),
  ink: oklch(0.22, 0.02, 250),
  neck: oklch(0.82, 0.05, 215),
  chrome: oklch(0.9, 0.005, 240),
  teal: oklch(0.76, 0.1, 195),
  navy: oklch(0.3, 0.06, 268),
  strap: oklch(0.7, 0.008, 250),
  sensor: oklch(0.2, 0.01, 250),
  display: oklch(0.85, 0.05, 230),
  led: oklch(0.63, 0.21, 28), // --glow in the 22:00 phase
  accent: oklch(0.66, 0.19, 35), // --accent
  dot: oklch(0.72, 0.15, 235),
};

/* ── body dimensions ────────────────────────────────────────────────────── */

export const HEAD_C = new Vector3(0, 1.55, 0);
export const HEAD_R = new Vector3(0.34, 0.45, 0.39);
const TORSO_DEPTH = 0.58;

// torso lathe profile: (radius, y)
const PROFILE = new CatmullRomCurve3(
  [
    [0.43, 0], [0.48, 0.1], [0.51, 0.32], [0.54, 0.55], [0.585, 0.75],
    [0.565, 0.86], [0.47, 0.945], [0.31, 1.0], [0.18, 1.04], [0.14, 1.08],
  ].map(([r, y]) => new Vector3(r, y, 0)),
).getPoints(80);

function rAt(y: number): number {
  for (let i = 1; i < PROFILE.length; i++) {
    const a = PROFILE[i - 1];
    const b = PROFILE[i];
    if (y <= b.y) return a.x + ((y - a.y) / (b.y - a.y || 1)) * (b.x - a.x);
  }
  return PROFILE[PROFILE.length - 1].x;
}

/** Point on the torso surface at angle θ (0 = +x, π/2 = front) and height y. */
function torsoPoint(theta: number, y: number, off = 0): { p: Vector3; n: Vector3 } {
  const r = rAt(y);
  const dr = (rAt(y + 0.005) - rAt(y - 0.005)) / 0.01;
  const p = new Vector3(r * Math.cos(theta), y, TORSO_DEPTH * r * Math.sin(theta));
  const n = new Vector3(Math.cos(theta), -dr, Math.sin(theta) / TORSO_DEPTH).normalize();
  return { p: p.addScaledVector(n, off), n };
}

/** Point on the head ellipsoid along unit-ish direction u. */
function headPoint(u: Vector3, scale = 1): { p: Vector3; n: Vector3 } {
  const d = u.clone().normalize();
  const p = new Vector3(d.x * HEAD_R.x, d.y * HEAD_R.y, d.z * HEAD_R.z).multiplyScalar(scale).add(HEAD_C);
  const n = new Vector3(d.x / HEAD_R.x, d.y / HEAD_R.y, d.z / HEAD_R.z).normalize();
  return { p, n };
}

/* ── geometry helpers ───────────────────────────────────────────────────── */

/** Flat band following points, width across tangent×normal. */
function ribbon(points: Vector3[], normals: Vector3[], width: (t: number) => number): BufferGeometry {
  const pos: number[] = [];
  const idx: number[] = [];
  const n = points.length;
  const t = new Vector3();
  const b = new Vector3();
  for (let i = 0; i < n; i++) {
    t.subVectors(points[Math.min(n - 1, i + 1)], points[Math.max(0, i - 1)]).normalize();
    b.crossVectors(t, normals[i]).normalize();
    const w = width(i / (n - 1)) / 2;
    const p = points[i];
    pos.push(p.x + b.x * w, p.y + b.y * w, p.z + b.z * w, p.x - b.x * w, p.y - b.y * w, p.z - b.z * w);
    if (i < n - 1) {
      const k = i * 2;
      idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const mat = (color: Color, o: Partial<MeshPhysicalMaterial> = {}) =>
  new MeshPhysicalMaterial({ color, roughness: 0.55, metalness: 0, ...o });

function orientTo(obj: Object3D, normal: Vector3) {
  obj.quaternion.copy(new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), normal));
}

/* ── the figure ─────────────────────────────────────────────────────────── */

export interface Gadget {
  slug: string;
  group: Group;
  explode: { offset: Vector3; rot: Euler };
  anchor: { pos: Vector3; normal: Vector3 }; // hotspot, in gadget-local space
  focusYaw: number; // figure yaw that shows this piece best
  materials: (MeshPhysicalMaterial | MeshStandardMaterial)[];
  lockAt: Vector3; // where the "lock-on" pulse fires
}

export interface Figure {
  root: Group;
  body: Group;
  gadgets: Gadget[];
  ledDots: InstancedMesh;
  glowMats: { led: MeshStandardMaterial; display: MeshStandardMaterial; dot: MeshStandardMaterial };
}

function collect(group: Group) {
  const out = new Set<MeshPhysicalMaterial | MeshStandardMaterial>();
  group.traverse((o) => {
    const m = (o as Mesh).material;
    if (m) out.add(m as MeshPhysicalMaterial);
  });
  return [...out];
}

function tagMeshes(group: Group, slug: string) {
  group.traverse((o) => {
    if ((o as Mesh).isMesh) o.userData.slug = slug;
  });
}

export function buildFigure(): Figure {
  const root = new Group();
  const body = new Group();
  root.add(body);

  /* body ── clay bust on a brass stand */
  const clay = mat(PALETTE.clay, { roughness: 0.78, sheen: 0.4, sheenColor: oklch(0.95, 0.02, 60) });
  const torso = new Mesh(new LatheGeometry(PROFILE.map((v) => new Vector2(v.x, v.y)), 72), clay);
  torso.scale.z = TORSO_DEPTH;
  const cap = new Mesh(new CircleGeometry(0.43, 64), clay);
  cap.rotation.x = Math.PI / 2;
  cap.scale.y = TORSO_DEPTH;
  const neck = new Mesh(new CylinderGeometry(0.13, 0.15, 0.36, 40), clay);
  neck.position.y = 1.17;
  const head = new Mesh(new SphereGeometry(1, 72, 48), clay);
  head.scale.copy(HEAD_R);
  head.position.copy(HEAD_C);
  const brass = mat(PALETTE.brass, { metalness: 1, roughness: 0.32 });
  const pole = new Mesh(new CylinderGeometry(0.035, 0.035, 0.9, 20), brass);
  pole.position.y = -0.45;
  const base = new Mesh(new CylinderGeometry(0.34, 0.38, 0.06, 64), brass);
  base.position.y = -0.9;
  body.add(torso, cap, neck, head, pole, base);

  const gadgets: Gadget[] = [];

  /* 01 · posture reminder — X harness, sensor between the shoulder blades */
  {
    const g = new Group();
    const strapMat = mat(PALETTE.strap, { roughness: 0.92, side: DoubleSide, sheen: 0.6, sheenColor: PALETTE.white });
    const loop: [number, number][] = [
      [-82, 0.7], [-62, 0.84], [-38, 0.945], [-8, 0.985], [28, 0.965], [56, 0.86],
      [62, 0.66], [40, 0.42], [6, 0.36], [-30, 0.4], [-62, 0.48], [-82, 0.56],
    ];
    for (const side of [1, -1]) {
      const curve = new CatmullRomCurve3(
        loop.map(([deg, y]) => {
          const th = (deg * Math.PI) / 180;
          return new Vector3(side === 1 ? th : Math.PI - th, y, 0);
        }),
      );
      const pts: Vector3[] = [];
      const nrm: Vector3[] = [];
      for (const s of curve.getPoints(140)) {
        const { p, n } = torsoPoint(s.x, s.y, 0.014);
        pts.push(p);
        nrm.push(n);
      }
      g.add(new Mesh(ribbon(pts, nrm, () => 0.075), strapMat));
    }
    const back = torsoPoint(-Math.PI / 2, 0.63, 0.03);
    const sensor = new Mesh(new SphereGeometry(1, 40, 24), mat(PALETTE.sensor, { roughness: 0.3, clearcoat: 1 }));
    sensor.scale.set(0.11, 0.15, 0.04);
    sensor.position.copy(back.p);
    orientTo(sensor, back.n);
    const displayMat = new MeshStandardMaterial({ color: PALETTE.sensor, emissive: PALETTE.display, emissiveIntensity: 0 });
    const display = new Mesh(new CircleGeometry(0.045, 32), displayMat);
    display.scale.set(1, 1.3, 1);
    display.position.copy(back.p).addScaledVector(back.n, 0.042).add(new Vector3(0, 0.035, 0));
    orientTo(display, back.n);
    g.add(sensor, display);

    const a = torsoPoint(Math.PI * 0.31, 0.74, 0.03);
    gadgets.push({
      slug: 'posture-brace',
      group: g,
      explode: { offset: new Vector3(-0.95, -0.15, -0.35), rot: new Euler(0.15, 0.9, -0.25) },
      anchor: { pos: a.p, normal: a.n },
      focusYaw: Math.PI,
      materials: [],
      lockAt: back.p.clone(),
    });
    (gadgets.at(-1) as Gadget).materials = collect(g);
    (g.userData as Record<string, unknown>).displayMat = displayMat;
  }

  /* 02 · neck massager — open U collar around the back of the neck */
  {
    const g = new Group();
    const shell = mat(PALETTE.neck, { roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.25, iridescence: 0.35 });
    const pts: Vector3[] = [];
    for (let i = 0; i <= 24; i++) {
      const a = -2.25 + (4.5 * i) / 24; // radians around, 0 = back
      const end = Math.abs(a) / 2.25;
      const R = 0.205 + 0.06 * end ** 2;
      pts.push(new Vector3(R * Math.sin(a), 1.05 - 0.07 * end ** 2, -R * Math.cos(a)));
    }
    const path = new CatmullRomCurve3(pts);
    const tube = new Mesh(new TubeGeometry(path, 96, 0.048, 20, false), shell);
    tube.scale.y = 1.25;
    tube.position.y = -0.26;
    g.add(tube);
    for (const end of [pts[0], pts[pts.length - 1]]) {
      const capM = new Mesh(new SphereGeometry(0.048, 20, 14), shell);
      capM.position.set(end.x, end.y * 1.25 - 0.26, end.z);
      capM.scale.y = 1.25;
      g.add(capM);
    }
    const chromeMat = mat(PALETTE.chrome, { metalness: 1, roughness: 0.15 });
    for (const sx of [1, -1]) {
      const pad = new Mesh(new SphereGeometry(1, 24, 16), chromeMat);
      pad.scale.set(0.035, 0.045, 0.012);
      const a = sx * 0.75;
      pad.position.set(0.16 * Math.sin(a), 1.06, -0.16 * Math.cos(a));
      pad.lookAt(0, 1.06, 0);
      g.add(pad);
    }
    const tip = pts[0];
    gadgets.push({
      slug: 'neck-massager',
      group: g,
      explode: { offset: new Vector3(1.05, -0.1, 0.45), rot: new Euler(0.3, -0.7, -0.35) },
      anchor: { pos: new Vector3(tip.x, tip.y * 1.25 - 0.26 + 0.05, tip.z), normal: new Vector3(-0.3, 0.3, 1).normalize() },
      focusYaw: 0.55,
      materials: collect(g),
      lockAt: new Vector3(0, 1.05, -0.2),
    });
  }

  /* 03 · scalp massager — eight claws on the crown, handle up and back */
  {
    const g = new Group();
    const white = mat(PALETTE.white, { roughness: 0.3, clearcoat: 0.6 });
    const tilt = new Quaternion().setFromEuler(new Euler(-0.42, 0, 0.08));
    const axis = new Vector3(0, 1, 0).applyQuaternion(tilt);
    const hub = headPoint(axis, 1).p.addScaledVector(axis, 0.14);
    for (let k = 0; k < 8; k++) {
      const az = ((k + 0.5) / 8) * Math.PI * 2;
      const dir = (polar: number) =>
        new Vector3(Math.sin(polar) * Math.cos(az), Math.cos(polar), Math.sin(polar) * Math.sin(az)).applyQuaternion(tilt);
      const tipP = headPoint(dir(0.92), 1.01).p;
      const midP = headPoint(dir(0.55), 1.22).p;
      const hubOut = hub.clone().addScaledVector(dir(1.2), 0.03);
      const curve = new CatmullRomCurve3([hub, hubOut, midP, tipP]);
      g.add(new Mesh(new TubeGeometry(curve, 40, 0.011, 8, false), white));
      const ball = new Mesh(new SphereGeometry(0.02, 12, 10), white);
      ball.position.copy(tipP);
      g.add(ball);
    }
    const ring = new Mesh(new CylinderGeometry(0.052, 0.052, 0.05, 32), mat(PALETTE.teal, { roughness: 0.4 }));
    ring.position.copy(hub);
    ring.quaternion.copy(tilt);
    const handleTop = hub.clone().addScaledVector(axis, 0.27);
    const handle = new Mesh(new CylinderGeometry(0.036, 0.044, 0.24, 28), white);
    handle.position.copy(hub).addScaledVector(axis, 0.15);
    handle.quaternion.copy(tilt);
    const knob = new Mesh(new SphereGeometry(0.036, 20, 14), white);
    knob.position.copy(handleTop);
    g.add(ring, handle, knob);
    gadgets.push({
      slug: 'scalp-massager',
      group: g,
      explode: { offset: new Vector3(0.55, 0.62, 0.15), rot: new Euler(-0.2, 0.8, 0.45) },
      anchor: { pos: handleTop.clone().addScaledVector(axis, 0.04), normal: new Vector3(0, 0.4, 1).normalize() },
      focusYaw: 0.35,
      materials: collect(g),
      lockAt: hub.clone(),
    });
  }

  /* 04 · LED light mask — glossy shell over the face, 7-tone LED grid */
  let ledDots!: InstancedMesh;
  const ledMat = new MeshStandardMaterial({ color: oklch(0.88, 0.01, 240), emissive: PALETTE.led, emissiveIntensity: 0, roughness: 0.4 });
  {
    const g = new Group();
    const S = new Vector3(HEAD_R.x * 1.08, HEAD_R.y * 1.05, HEAD_R.z * 1.1);
    const phi0 = Math.PI / 2 - 1.18;
    const th0 = 1.04;
    const thL = 1.52;
    const shell = new Mesh(
      new SphereGeometry(1, 72, 44, phi0, 2.36, th0, thL),
      mat(PALETTE.white, { roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08, side: DoubleSide }),
    );
    shell.scale.copy(S);
    shell.position.copy(HEAD_C);
    g.add(shell);
    const sp = (phi: number, th: number, k = 1) =>
      new Vector3(-Math.cos(phi) * Math.sin(th), Math.cos(th), Math.sin(phi) * Math.sin(th))
        .multiply(S).multiplyScalar(k).add(HEAD_C);
    const nAt = (phi: number, th: number) =>
      new Vector3(-Math.cos(phi) * Math.sin(th) / S.x, Math.cos(th) / S.y, Math.sin(phi) * Math.sin(th) / S.z).normalize();

    // eye + mouth openings (dark recesses)
    const hole = new MeshStandardMaterial({ color: oklch(0.42, 0.02, 250), roughness: 0.9 });
    const holes: [number, number, number, number][] = [
      [Math.PI / 2 - 0.37, 1.5, 0.062, 0.024],
      [Math.PI / 2 + 0.37, 1.5, 0.062, 0.024],
      [Math.PI / 2, 2.12, 0.07, 0.012],
    ];
    for (const [phi, th, w, h] of holes) {
      const m = new Mesh(new CircleGeometry(1, 32), hole);
      m.scale.set(w, h, 1);
      m.position.copy(sp(phi, th, 1.004));
      orientTo(m, nAt(phi, th));
      g.add(m);
    }
    const dots: Matrix4[] = [];
    const tmp = new Object3D();
    for (let th = th0 + 0.1; th < th0 + thL - 0.06; th += 0.1) {
      const rowW = 1.05 * Math.sin(th) ** 0.6;
      for (let phi = Math.PI / 2 - rowW; phi <= Math.PI / 2 + rowW + 1e-6; phi += 0.13) {
        const inHole = holes.some(([hp, ht, w, h]) => ((phi - hp) / (w * 3.2)) ** 2 + ((th - ht) / (h * 3.6)) ** 2 < 1);
        if (inHole) continue;
        tmp.position.copy(sp(phi, th, 1.006));
        orientTo(tmp, nAt(phi, th));
        tmp.updateMatrix();
        dots.push(tmp.matrix.clone());
      }
    }
    ledDots = new InstancedMesh(new SphereGeometry(0.0062, 8, 6), ledMat, dots.length);
    dots.forEach((m, i) => ledDots.setMatrixAt(i, m));
    g.add(ledDots);

    const cheek = Math.PI / 2 - 0.55;
    gadgets.push({
      slug: 'red-light-mask',
      group: g,
      explode: { offset: new Vector3(-0.85, 0.2, 0.95), rot: new Euler(0.1, -0.75, 0.12) },
      anchor: { pos: sp(cheek, 1.85, 1.02), normal: nAt(cheek, 1.85) },
      focusYaw: -0.12,
      materials: [...collect(g)],
      lockAt: sp(Math.PI / 2, 1.7, 1),
    });
  }

  /* 05 · heated eye mask — pushed up onto the forehead, ready for 22:30 */
  const dotMat = new MeshStandardMaterial({ color: PALETTE.navy, emissive: PALETTE.dot, emissiveIntensity: 0 });
  {
    const g = new Group();
    const fabric = mat(PALETTE.navy, { roughness: 0.95, sheen: 1, sheenColor: oklch(0.55, 0.06, 268), side: DoubleSide });
    const pts: Vector3[] = [];
    const nrm: Vector3[] = [];
    const N = 160;
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * Math.PI * 2; // 0 = front
      const y = 0.25 + 0.15 * Math.cos(a); // local height above head centre
      const yy = y / HEAD_R.y;
      const s = Math.sqrt(Math.max(0, 1 - yy * yy));
      const u = new Vector3(s * Math.sin(a), yy, s * Math.cos(a));
      const front = Math.max(0, Math.cos(a));
      const { p, n } = headPoint(u, 1.035 + 0.05 * front ** 3);
      pts.push(p);
      nrm.push(n);
    }
    g.add(new Mesh(ribbon(pts, nrm, (t) => {
      const c = Math.cos(t * Math.PI * 2);
      return 0.05 + 0.1 * Math.max(0, c) ** 1.6;
    }), fabric));
    // controller pill on the left of the pad
    const ctrlU = new Vector3(Math.sin(-0.5) * 0.73, 0.4 / HEAD_R.y * 0.98, Math.cos(-0.5) * 0.73);
    const c = headPoint(ctrlU, 1.12);
    const ctrl = new Mesh(new SphereGeometry(1, 32, 20), mat(oklch(0.26, 0.04, 268), { roughness: 0.25, clearcoat: 1 }));
    ctrl.scale.set(0.06, 0.035, 0.016);
    ctrl.position.copy(c.p);
    orientTo(ctrl, c.n);
    const dot = new Mesh(new SphereGeometry(0.008, 12, 8), dotMat);
    dot.position.copy(c.p).addScaledVector(c.n, 0.016);
    g.add(ctrl, dot);
    gadgets.push({
      slug: 'heated-eye-mask',
      group: g,
      explode: { offset: new Vector3(0.75, 0.32, 0.65), rot: new Euler(-0.45, 0.5, 0.2) },
      anchor: { pos: c.p.clone().addScaledVector(c.n, 0.03), normal: c.n },
      focusYaw: 0.22,
      materials: collect(g),
      lockAt: headPoint(new Vector3(0, 0.55, 0.83), 1).p,
    });
  }

  for (const gd of gadgets) {
    tagMeshes(gd.group, gd.slug);
    root.add(gd.group);
  }
  const displayMat = gadgets[0].group.userData.displayMat as MeshStandardMaterial;

  return { root, body, gadgets, ledDots, glowMats: { led: ledMat, display: displayMat, dot: dotMat } };
}
