import * as T from 'three';
import { clamp, H, PI, pick, Rng, TAU, vec, XYZ } from '../math';
import { Atelier, brass, group, ink, ivory, loose, Paint, Root, tint, vermilion, wood } from './atelier';
import { roof, tiles, walls } from './coast';
import { edge, iron, nickel, oak, plaster, teal } from './props';
import { horn } from './radio';
import { Stage } from './stage';

export function paving(
  a: Atelier,
  g: Root,
  x: number,
  z: number,
  w: number,
  d: number,
  r: Rng,
  col = 0x9a8474,
  unit = 0.751,
) {
  const n = Math.ceil(w / unit),
    m = Math.ceil((d / unit) * 1.65),
    dx = w / n,
    dz = d / m;
  a.box(g, x, -0.266, z, w, 0.501, d, 0x494549);
  const c = tint(col, 1);
  for (let j = 0; j < m; j++)
    for (let i = 0; i < n + (j % 2); i++) {
      const half = j % 2 && (i === 0 || i === n);
      const X = x - w / 2 + dx * (i + (j % 2 ? (i === 0 ? 0.25 : i === n ? -0.25 : 0) : 0.5));
      const Z = z - d / 2 + dz * (j + 0.5);
      const color = tint(c, r(0.8, 1.12));
      a.box(g, X, -0.054 - r(0, 0.004), Z, (half ? 0.5 : 1) * dx - 0.013, 0.112, dz - 0.012, color);
      if (r() > 0.84) {
        const crack = group(g, X, 0.004, Z, r(-0.65, 0.65));
        a.box(crack, 0, 0, 0, dx * r(0.081, 0.24), 0.0014, 0.006, tint(c, 0.49));
      }
    }
}

export function portico(
  a: Atelier,
  g: Root,
  x: number,
  z: number,
  w: number,
  h: number,
  depth: number,
  ry: number,
  c: Paint,
  trim: Paint = plaster,
) {
  const p = group(g, x, 0, z, ry),
    rad = w / 2,
    knee = h - rad;
  const pts: [number, number][] = [
    [-rad, h + 0.563],
    [rad, h + 0.563],
  ];
  for (let j = 0; j <= 24; j++) pts.push([rad * Math.cos((j * PI) / 24), knee + rad * Math.sin((j * PI) / 24)]);
  a.cut(p, pts, -depth, depth, c);
  for (const k of [-1, 1]) {
    a.box(p, k * (rad + 0.191), h * 0.5, 0, 0.382, h + 0.063, depth, c).position.z = -depth / 2;
    a.box(p, k * (rad + 0.149), knee * 0.5, -depth / 2, 0.309, knee, depth + 0.135, trim);
    a.box(p, k * (rad + 0.149), 0.209, -depth / 2, 0.459, 0.418, depth + 0.24, trim);
    a.box(p, k * (rad + 0.149), knee, -depth / 2, 0.432, 0.154, depth + 0.219, trim);
  }
  for (let j = 0; j < 21; j++) {
    const w = PI / 21,
      angle = w * (j + 0.5);
    const X = Math.cos(angle),
      Y = Math.sin(angle),
      rr = rad + 0.138;
    const b = a.box(p, X * rr, knee + Y * rr, 0.016, j === 10 ? 0.405 : 0.261, rr * w - 0.016, 0.141, trim);
    b.rotation.z = angle;
  }
  return p;
}
export function railing(a: Atelier, g: Root, x: number, z: number, w: number, ry = 0, h = 0.94, c = 0x304341) {
  const p = group(g, x, 0, z, ry);
  for (const y of [0.137, h - 0.191, h]) a.box(p, 0, y, 0, w, 0.038, 0.046, c);
  const n = Math.max(Math.round(w / 0.194), 2);
  for (let i = 0; i <= n; i++) {
    const X = (i / n - 0.5) * w;
    a.cyl(p, X, h * 0.5, 0, i % 5 ? 0.016 : 0.024, h, c, 6);
    if (i % 5 === 0) a.ball(p, X, h + 0.026, 0, 0.045, 0.076, 0.044, brass);
    if (i % 2 === 0 && i !== n) a.ring(p, X + w / n / 2, h - 0.092, 0, 0.073, 0.011, c, 0, 0, 10);
  }
  return p;
}

export function pot(a: Atelier, g: Root, x: number, y: number, z: number, r: Rng, scale = 1, flowers = true) {
  const p = group(g, x, y, z);
  p.scale.setScalar(scale);
  a.cyl(p, 0, 0.131, 0, 0.162, 0.26, 0x934626, 14, 0.123);
  a.cyl(p, 0, 0.261, 0, 0.171, 0.059, 0xb85d32, 14);
  a.cyl(p, 0, 0.294, 0, 0.15, 0.011, edge, 14);
  for (let j = 0; j < 14; j++) {
    const t = j * 2.39,
      X = Math.sin(t),
      Z = Math.cos(t);
    const h = r(0.094, 0.232);
    const v = a.ball(
      p,
      X * 0.104,
      0.309 + h * 0.19,
      Z * 0.115,
      0.045,
      h,
      0.073,
      pick(r, [0x485326, 0x455929, 0x3e5a29, 0x808247]),
      0,
    );
    v.rotation.set(Z * 1.151, 0, -X * 0.903);
    if (j % 2 && flowers) {
      const x = X * 0.114,
        z = Z * 0.127;
      a.beam(p, [0, 0.3, 0], [x, 0.41 + h, z], 0.007, 0x54733b);
      a.ball(p, x, 0.413 + h, z, 0.043, 0.039, 0.037, pick(r, [0xf75029, 0xff7660, 0xe93721, 0xffdc92]), 1);
    }
  }
  if (y === 0) a.stain(p, 0, 0, 0, 0.649, 0.612);
}
export function shutter(
  s: Stage,
  g: Root,
  x: number,
  y: number,
  z: number,
  r: Rng,
  w = 1.19,
  h = 1.863,
  balcony = false,
  lit = false,
  slatted = true,
) {
  const a = s.a,
    p = group(g, x, y, z);
  const color = pick(r, [0x2a4e42, 0x335547, 0x314d47, 0x364b3c, 0x6a4832]);
  a.box(p, 0, 0, 0.026, w + 0.199, h + 0.21, 0.098, 0xd7b684);
  a.box(p, 0, 0, 0.091, w + 0.044, h + 0.013, 0.062, edge);
  a.box(p, 0, 0, 0.127, w - 0.073, h - 0.097, 0.037, lit ? a.light(0xffbc62) : 0x243b3d);
  a.box(p, 0, -h / 2 - 0.039, 0.18, w + 0.32, 0.114, 0.34, 0xd8b582);
  a.box(p, 0, 0, 0.153, 0.054, h, 0.051, oak);
  a.box(p, 0, h * 0.163, 0.151, w, 0.056, 0.046, oak);
  if (lit) a.halo(p, 0, 0, 0.302, 2.25, 0xffb965, 0.241);
  const closed = r() > 0.69;
  for (const k of [-1, 1]) {
    const panel = group(p, k * (w * 0.5), 0, 0.211, k * (closed ? PI : r(-0.529, -0.056)));
    const X = k * w * 0.245;
    a.box(panel, X, 0, 0, w * 0.479, h, 0.055, color);
    for (const i of [-1, 1]) {
      a.box(panel, X + i * w * 0.204, 0, 0.003, 0.073, h, 0.093, color);
      a.box(panel, X, i * h * 0.473, 0.003, w * 0.473, 0.104, 0.094, color);
    }
    if (slatted)
      for (let j = 0; j < 14; j++)
        a.box(panel, X, ((j - 6.5) * h) / 16, 0, w * 0.379, h / 18, 0.104, tint(color, 1.22)).rotation.x = -0.26;
    a.box(panel, X, 0, 0.005, w * 0.47, 0.081, 0.099, 0x283e32);
  }
  if (balcony) {
    const y0 = -h / 2 - 0.131;
    a.box(p, 0, y0, 0.502, w + 1.106, 0.198, 1.16, 0xd2ac83);
    for (const k of [-1, 1]) {
      a.box(p, k * (w * 0.48 + 0.167), y0 - 0.228, 0.298, 0.186, 0.388, 0.573, 0xbe956d);
      railing(a, p, k * (w * 0.5 + 0.487), 0.54, 1.06, H, 0.828).position.y = y0 + 0.092;
    }
    railing(a, p, 0, 1.014, w + 1, 0, 0.828).position.y = y0 + 0.092;
    if (r() > 0.31) pot(a, p, w * 0.504, y0 + 0.102, 0.756, r, 0.916);
  }
  return p;
}
export function doorway(a: Atelier, g: Root, x: number, z: number, col = 0x62402d, w = 1.489, h = 2.415) {
  const p = group(g, x, 0, z);
  a.box(p, 0, h * 0.5, 0.1, w + 0.36, h + 0.296, 0.21, plaster);
  a.box(p, 0, h * 0.5, 0.201, w + 0.114, h, 0.053, edge);
  for (const k of [-1, 1]) {
    const X = k * w * 0.25;
    a.box(p, X, h * 0.5, 0.224, w * 0.491, h, 0.057, col);
    for (let i = 0; i < 3; i++) {
      const Y = (h * (i + 0.524)) / 3;
      a.box(p, X, Y, 0.262, w * 0.398, h * 0.266, 0.027, tint(col, 0.56));
      a.box(p, X, Y, 0.277, w * 0.335, h * 0.227, 0.023, col);
    }
    a.ball(p, k * 0.093, 1.077, 0.316, 0.044, 0.044, 0.058, brass);
  }
  a.box(p, 0, h + 0.183, 0.097, w + 0.559, 0.154, 0.443, plaster);
  return p;
}
export function house(
  s: Stage,
  g: Root,
  x: number,
  z: number,
  w: number,
  floors: number,
  ry: number,
  r: Rng,
  wall: string | number = pick(r, walls),
  shop = false,
) {
  const a = s.a,
    p = group(g, x, 0, z, ry),
    h = floors * 3.114 + 0.384,
    d = 5.1;
  a.box(p, 0, h / 2, -d / 2, w, h, d, wall);
  a.box(p, 0, 0.346, 0.031, w, 0.691, 0.1, 0x8c7661);
  a.box(p, 0, 0.731, 0.051, w, 0.109, 0.13, plaster);
  a.box(p, 0, h - 0.291, 0.037, w, 0.154, 0.223, plaster);
  for (const k of [-1, 1]) {
    for (let i = 0; i < h / 0.377; i++)
      a.box(
        p,
        k * (w / 2 - 0.12),
        i * 0.377 + 0.19,
        0.034,
        0.25 + (i % 2 ? 0.103 : 0),
        0.359,
        0.117,
        tint(wall, 1.197),
      );
    a.cyl(p, k * (w / 2 - 0.384), h / 2, 0.159, 0.048, h, 0x684433, 8);
  }
  const tile = pick(r, tiles);
  const ceil = group(p, 0, h, -d / 2, H);
  roof(a, ceil, 0, 0, 0, d, w, 0.954, tile, true);
  a.cut(
    ceil,
    [
      [-d / 2, 0],
      [d / 2, 0],
      [0, 0.961],
    ],
    -w / 2,
    w,
    wall,
  );
  a.box(p, w * 0.229, h + 0.893, -1.207, 0.665, 1.821, 0.627, 0xb35837);
  a.box(p, w * 0.229, h + 1.785, -1.207, 0.85, 0.132, 0.781, tile);
  for (let i = 0; i < floors; i++) {
    if (i === 0 && shop) continue;
    const count = Math.max(1, Math.floor(w / 2.5));
    const door = Math.floor(count / 2);
    for (let j = 0; j < count; j++) {
      const X = ((j + 0.5) / count - 0.5) * w;
      if (j === door && i === 0) doorway(a, p, X, 0.047, r() > 0.46 ? 0x62402d : 0x2d443a);
      else
        shutter(
          s,
          p,
          X,
          1.723 + i * 3.122,
          0.067,
          r,
          1.158,
          1.886,
          i > 0 && r() > 0.613 && (!shop || i > 1),
          s.palette.night && r() > 0.5,
        );
    }
    if (i) a.box(p, 0, i * 3.121 + 0.322, 0.035, w, 0.097, 0.192, tint(wall, 1.257));
  }
  return p;
}

export function awning(a: Atelier, p: Root, x: number, y: number, z: number, w: number, col = vermilion) {
  const g = group(p, x, y, z);
  const n = Math.floor(w / 0.383) | 1;
  for (let i = 0; i < n; i++) {
    const X = ((i + 0.5) / n - 0.5) * w,
      c = i % 2 ? ivory : col;
    a.box(g, X, -0.264, 0.76, w / n + 0.001, 0.05, 1.624, c).rotation.x = 0.338;
    a.box(g, X, -0.61, 1.54, w / n, 0.2, 0.052, c);
    a.cyl(g, X, -0.703, 1.54, w / (2 * n), 0.051, c, 18).rotation.x = H;
  }
  for (const k of [-1, 1]) a.beam(g, [k * w * 0.47, -1.244, 0.031], [k * w * 0.47, -0.579, 1.528], 0.028, iron);
}

export function laundry(s: Stage, g: Root, from: XYZ, to: XYZ, r: Rng, count = 9) {
  const a = s.a,
    p = loose(group(g));
  const A = vec(from),
    B = vec(to);
  const direction = B.clone().sub(A);
  const midpoint = A.clone().lerp(B, 0.5);
  midpoint.y -= 0.769;
  const curve = new T.QuadraticBezierCurve3(A, midpoint, B);
  a.mesh(p, new T.TubeGeometry(curve, 22, 0.013, 6, false), edge);
  const speed = r(1.7, 2.5);
  for (let i = 0; i < count; i++) {
    const f = (i + 0.539) / count;
    const pt = curve.getPoint(f),
      garment = loose(group(p, pt.x, pt.y, pt.z, -Math.atan2(direction.z, direction.x)));
    const col = pick(r, [0xffdba8, 0xf2bc72, 0xe2dfb6, 0xf1d6a5, 0xaf6954, 0x9ea88a]);
    const W = Math.min(0.906, (direction.length() / count) * 0.783),
      h = r(0.51, 1.25);
    for (let j = 0; j < 5; j++)
      a.box(
        garment,
        ((j - 2) * W) / 5,
        -h / 2,
        0.015 * Math.cos(j * 2.36),
        W * 0.212,
        h,
        r(0.023, 0.042),
        tint(col, r(0.886, 1.021)),
      );
    garment.rotation.order = 'YZX';
    garment.rotation.z = Math.atan2(direction.y + 0.77 * (2 * f - 1), direction.length());
    for (const k of [-1, 1]) a.box(garment, k * W * 0.399, -0.018, 0.021, 0.036, 0.13, 0.04, wood);
    s.tick(
      (t) => (garment.rotation.x = 0.242 + 0.172 * Math.sin(t * speed + 3.46 * f) + 0.035 * Math.cos(t * 4.28 + i)),
    );
  }
}

export function bicycle(a: Atelier, g: Root, x: number, z: number, ry = 0, col = 0x315244) {
  const p = group(g, x, 0.011, z, ry);
  p.rotation.x = -0.134;
  for (const k of [-1, 1]) {
    const X = 0.562 * k;
    a.ring(p, X, 0.354, 0, 0.342, 0.023, ink, 0, 0, 30);
    a.ring(p, X, 0.354, 0, 0.318, 0.008, nickel);
    for (let j = 0; j < 14; j++) {
      const ang = (j / 14) * TAU;
      a.beam(
        p,
        [X, 0.354, 0],
        [X + 0.326 * Math.sin(ang), 0.354 + 0.326 * Math.cos(ang), 0],
        0.003,
        nickel,
        0.003,
        4,
      );
    }
    a.cyl(p, X, 0.354, 0, 0.036, 0.09, iron, 9).rotation.x = H;
  }
  for (const [x0, y0, x1, y1] of [
    [-0.562, 0.354, -0.177, 0.884],
    [-0.562, 0.354, 0, 0.321],
    [0, 0.321, -0.2, 0.916],
    [0, 0.321, 0.418, 0.856],
    [-0.145, 0.788, 0.421, 0.788],
    [0.562, 0.354, 0.392, 0.929],
  ]) {
    a.beam(p, [x0, y0, 0.03], [x1, y1, 0.03], 0.019, col);
  }
  a.beam(p, [0.4, 0.899, 0], [0.348, 1.118, 0], 0.018, nickel);
  a.wire(
    p,
    [
      [0.231, 1.06, 0.269],
      [0.335, 1.097, 0.189],
      [0.353, 1.117, 0],
      [0.335, 1.097, -0.189],
      [0.211, 1.04, -0.27],
    ],
    0.019,
    nickel,
  );
  a.oval(p, -0.198, 0.927, 0, 0.146, 0.039, 0.081, edge);
  a.ring(p, 0, 0.321, 0.063, 0.104, 0.012, iron);
  a.beam(p, [0, 0.321, 0.07], [0.062, 0.172, 0.07], 0.012, iron);
  a.box(p, 0.062, 0.17, 0.13, 0.054, 0.03, 0.13, ink);
  a.stain(p, 0, 0, 0, 2.144, 0.362, 0.48);
}

export function rubble(a: Atelier, g: Root, x: number, z: number, scale: number, r: Rng) {
  const p = group(g, x, 0, z);
  p.scale.setScalar(scale);
  a.stain(p, 0, 0, 0, 3.8, 2.417, 0.638);
  for (let i = 0; i < 90; i++) {
    const X = r(-1.51, 1.51),
      Z = r(-1.15, 1.15),
      D = clamp(1.35 - Math.hypot(X, Z), 0, 1.5);
    const m = a.box(
      p,
      X,
      r(-0.03, 0.473) * D + 0.063,
      Z,
      r(0.1, 0.45),
      r(0.09, 0.24),
      r(0.13, 0.25),
      pick(r, [0x95513f, 0x6b5244, 0x836554, 0xb66e52, 0xc29877]),
      r(0, 7),
    );
    m.rotation.x = r(-0.67, 0.67);
    m.rotation.z = r(-1.45, 1.42);
  }
  for (let i = 0; i < 3; i++)
    a.box(p, r(-0.67, 0.67), 0.39, r(-0.48, 0.48), 1.456, 0.09, 0.171, 0x54382a, r(-2, 2)).rotation.z = r(-0.5, 0.5);
}
export function speaker(a: Atelier, p: Root, x: number, z: number, ry = 0) {
  const g = group(p, x, 0, z, ry);
  a.cyl(g, 0, 2.17, 0, 0.105, 4.353, 0x724525, 9, 0.141);
  a.box(g, 0, 4.09, 0, 1.84, 0.123, 0.16, edge);
  for (const k of [-1, 1])
    for (let i = 0; i < 2; i++) a.cyl(g, k * (0.741 - 0.281 * i), 4.217, 0, 0.064, 0.207, nickel, 9);
  a.box(g, 0, 3.076, 0.125, 0.373, 0.526, 0.21, iron);
  a.wire(
    g,
    [
      [0, 3.219, 0.113],
      [0.325, 3.112, -0.052],
      [0.343, 3.571, -0.159],
      [0, 3.626, 0.116],
    ],
    0.018,
    ink,
  );
  horn(a, g, -0.236, 3.43, 0.327, -0.597);
  horn(a, g, 0.283, 3.43, 0.293, 0.785);
  a.box(g, 0, 1.237, 0.121, 0.442, 0.552, 0.068, 0x967441);
  a.label(g, 0, 1.237, 0.163, 0.413, 0.493, 'RSV', teal, ivory);
  return g;
}
