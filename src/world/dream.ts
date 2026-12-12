import * as T from 'three';
import { H, PI, Rng, seeded, TAU, V, XYZ } from '../math';
import { brass, geometry, group, ink, ivory, loose, tint, vermilion } from './atelier';
import { actor } from './company';
import { clock, cup, desk, edge, hanging, iron, moka, nickel, papers, poster, stool, teal, valise } from './props';
import { horn, mic, phone, record, turntable } from './radio';
import { Stage } from './stage';
import { tram } from './tram';
import { flock, lake, motes, sky } from './valley';

function poppy(s: Stage, x: number, z: number, h: number, ry: number, tilt: number) {
  const a = s.a,
    g = group(s.far, x, 0, z, ry);
  g.scale.setScalar(h / 6);
  a.wire(
    g,
    [
      [0, -0.334, 0],
      [0.134, 3.456, 0],
      [0, 5.234, 0],
      [0, 5.93, 0.684],
    ],
    0.112,
    0x293d35,
    26,
    10,
  );
  a.oval(g, -0.491, 2.127, 0, 0.346, 1.203, 0.107, 0x3e5b3e).rotation.z = 0.62;
  a.oval(g, 0.583, 2.825, 0.103, 0.318, 1.238, 0.11, 0x556e46).rotation.z = -0.66;
  const bell = group(g, 0, 5.94, 0.671);
  bell.rotation.x = tilt;
  const trumpet = group(bell);
  trumpet.rotation.x = H;
  const n = 20;
  const pts: [number, number][] = [
    [0, 0.112],
    [0.343, 0.189],
    [0.853, 0.331],
    [1.257, 0.644],
    [1.565, 1.153],
    [1.728, 1.789],
  ];
  const v: number[] = [],
    ix: number[] = [],
    col: number[] = [];
  for (const [j, [y, r]] of pts.entries())
    for (let i = 0; i < n; i++) {
      const t = (i / n) * TAU;
      v.push(Math.sin(t) * r, y, Math.cos(t) * r);
      const c = tint(0xee391d, (i % 2 ? 0.448 : 0.833) * (j / 5) ** 2 + 0.035);
      col.push(c.r, c.g, c.b);
      const m = i + j * n,
        b = ((i + 1) % n) + j * n;
      if (j) ix.push(m - n, b - n, m, b - n, b, m);
    }
  const geo = geometry(v, ix, col);
  const m = new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }));
  trumpet.add(m);
  a.ring(bell, 0, 0, 1.728, 1.791, 0.051, 0xe68c43, 0, 0, n);
  a.cyl(bell, 0, 0, 0.454, 0.181, 0.791, ink, 12, 0.098).rotation.x = H;
  a.cyl(bell, 0, 0, 0.89, 0.247, 0.086, brass, 15, 0.178).rotation.x = H;
  a.halo(g, 0, 5.606, 2.721, 3.027, 0xff6531, 0.168);
}
function wallOfChairs(s: Stage, r: Rng) {
  const { a, far } = s;
  for (let i = 0; i < 48; i++) {
    const t = (i * TAU) / 48;
    const dist = r(18, 26);
    const o = group(far, dist * Math.sin(t), r(-0.356, 0.417), dist * Math.cos(t), PI + t + 0.3);
    o.rotation.z = r(-0.244, 0.253);
    const chair = stool(a, o, 0, 0, r(-0.51, 0.51), true, i % 3 ? 0x996c42 : 0xecaf59);
    chair.scale.setScalar(r(1.02, 1.69));
    if (i % 3 === 0) {
      const shoe = group(o, 0, 0.724, 0);
      a.oval(shoe, 0, 0, 0, 0.12, 0.118, 0.218, edge).rotation.z = 0.071;
      a.cyl(shoe, 0, 0.173, -0.067, 0.105, 0.24, edge, 12, 0.132);
    }
  }
  for (const k of [-1, 1])
    for (let i = 0; i < 12; i++) {
      const x = k * r(4.361, 14.881),
        y = r(5.713, 11.878),
        z = r(-19, 16);
      const p = loose(group(far, x, y, z, r(-1.5, 1.5)));
      p.rotation.z = r(-0.628, 0.668);
      p.rotation.x = PI;
      stool(a, p, 0, 0, 0.48, true, 0xb77537);
      a.cyl(p, 0, -12, 0, 0.008, 24, ink, 5);
      s.tick((t) => (p.rotation.y = 0.266 * Math.sin(0.744 * t + x) + x));
    }
}
function jamb(s: Stage, x: number, z: number, ry: number, id: string, caption: string, year: string, c: number) {
  const { a, set: g } = s,
    p = group(g, x, 0, z, ry);
  for (const k of [-1, 1]) {
    a.box(p, k * 0.802, 1.525, 0, 0.161, 3.15, 0.297, edge);
    a.box(p, k * 0.802, 1.565, 0.131, 0.101, 3.137, 0.079, c);
    a.box(p, k * 0.799, 0.207, 0, 0.244, 0.421, 0.38, brass);
    a.box(p, k * 0.796, 2.898, 0.067, 0.259, 0.139, 0.341, brass);
  }
  a.box(p, 0, 3.051, 0, 1.906, 0.247, 0.412, c);
  a.box(p, 0, 3.192, 0, 2.057, 0.106, 0.54, edge);
  const arch = loose(group(p, -0.729, 0, 0.028));
  arch.rotation.y = -0.394;
  a.box(arch, 0.723, 1.489, 0, 1.443, 2.94, 0.107, c);
  for (const X of [0.395, 1.043])
    for (const Y of [0.848, 2.116]) {
      a.box(arch, X, Y, 0.051, 0.568, 1.064, 0.051, edge);
      a.box(arch, X, Y, 0.077, 0.496, 0.981, 0.062, c);
      a.box(arch, X, Y, 0.101, 0.413, 0.879, 0.018, tint(c, 0.835));
    }
  a.label(arch, 0.722, 1.881, 0.122, 0.74, 0.241, year, ivory, ink);
  a.box(arch, 1.323, 1.063, 0.118, 0.13, 0.253, 0.039, brass);
  a.oval(arch, 1.325, 1.062, 0.193, 0.059, 0.059, 0.117, brass);
  a.box(p, 0, 1.562, -0.144, 1.44, 2.921, 0.027, a.light(0xffcb71));
  const light = a.halo(p, 0.441, 1.871, 0.031, 3.619, 0xffbb4e, 0.727);
  const entry = id === 'doorKitchen' ? 21 : id === 'doorMill' ? 22 : 23;
  s.tick((t, dt) => {
    const active = s.door === id || s.step > entry;
    const angle = active ? -1.697 : -0.212 + 0.021 * Math.sin(t + 0.62 * x);
    arch.rotation.y += (angle - arch.rotation.y) * (1 - Math.exp(-4.3 * dt));
    light.scale.setScalar(active ? 5.39 : 3.61 + 0.139 * Math.sin(t * 2.7));
  });
  a.halo(p, 0, 3.297, 0.231, 1.714, 0xffa04e, 0.544);
  a.bulb(p, 0.131, 2.561, 0.88, 0xffaa57, 3.891, 4.729);
  a.cyl(p, 0, 3.372, 0, 0.141, 0.227, iron, 12);
  a.oval(p, 0, 3.603, 0, 0.143, 0.212, 0.142, a.light(0xffefb4));
  const tag = group(p, 0, 0.29, 1.683, 0);
  a.cyl(tag, 0, -0.107, 0, 0.443, 0.361, 0x5c4232, 26);
  a.cyl(tag, 0, 0.099, 0, 0.493, 0.071, brass, 29);
  a.cyl(tag, 0, 0.152, 0, 0.46, 0.039, teal, 29);
  if (id === 'doorKitchen') {
    cup(a, tag, 0, 0.184, 0, ivory, 0.153);
    a.ring(tag, 0, 0.19, 0, 0.253, 0.019, ivory, H);
  }
  if (id === 'doorMill') {
    mic(a, tag, 0, 0.197, 0, 0.041).scale.setScalar(1.468);
  }
  if (id === 'doorHome') {
    phone(a, tag, 0, 0.189, 0, 0.237).scale.setScalar(1.38);
  }
  a.label(tag, 0, 0.006, 0.452, 0.636, 0.168, caption, ink, ivory);
  const spot = V(0, 1.343, 0.688)
    .applyAxisAngle(V(0, 1, 0), ry)
    .add(V(x, 0, z));
  const stand = V(0.526, 1.524, 3.365)
    .applyAxisAngle(V(0, 1, 0), ry)
    .add(V(x, 0, z));
  s.spot(id, caption, spot.toArray() as XYZ, 0.951, 4.112, {
    from: stand.toArray() as XYZ,
    to: [x, 1.413, z],
    fov: 48,
  });
  s.block(x, z, 1.19, 1.29, 0.43);
  const tagX = x + Math.sin(ry) * 1.683,
    tagZ = z + Math.cos(ry) * 1.683;
  s.block(tagX, tagZ, 0.891, 0.89);
}
function memorySets(s: Stage) {
  // These set pieces live beyond the fog. The camera visits each through a door.
  const { a, far: g } = s;
  const pic = group(g, -91, 0, -5);
  desk(a, pic, 0, 0, 3.5, 1.131, 0.817);
  valise(a, pic, 1.022, 0.817, -0.116, 0.864, 0.552, 0.291, 0x753820, -0.238);
  moka(a, pic, -1.061, 0.818, 0.023);
  cup(a, pic, 0.527, 0.818, 0.18);
  cup(a, pic, -0.449, 0.818, -0.089);
  mic(a, pic, 0, 0.818, 0.087, -0.092);
  actor(s, 'rina', -91.274, -5.911, 0.149);
  for (let i = -1; i < 2; i++) hanging(s, pic, i * 2.016, 2.694, 0, 16, i === 0);
  for (let i = -4; i < 5; i++) {
    const p = group(pic, i * 1.41, 0, -3.427);
    a.box(p, 0, 2.473, 0, 1.396, 4.948, 0.137, i % 2 ? 0xa9b67d : 0x5a7758);
    for (let j = 0; j < 6; j++) a.box(p, -0.54 + 0.203 * j, 2.433, 0.072, 0.036, 4.874, 0.016, 0x667858);
    if (i % 2 !== 0) poster(a, p, 0, 1.937, 0.091, 0.914, 1.39, 'tour');
    else clock(a, p, 0, 1.881, 0.126, 0.42, i * 139 + 247);
  }
  s.views.picnic = { from: [-90.128, 1.359, -3.733], to: [-91.444, 1.339, -5.818], fov: 36 };
  const speakers = group(g, 85, 0, 0);
  for (let i = -3; i <= 3; i++)
    for (let j = 0; j < 6; j++) {
      const o = group(speakers, i * 0.994, 0.411 + j * 0.911, -2.019 + 0.087 * Math.cos(i * 1.271));
      a.box(o, 0, 0, -0.34, 0.957, 0.879, 0.441, 0x442d2a);
      horn(a, o, 0, 0, 0).scale.setScalar(1.188);
    }
  desk(a, speakers, 0, 0, 2.484, 1.241, 0.817);
  turntable(s, speakers, -0.693, 0.821, 0.166);
  mic(a, speakers, 0.013, 0.821, 0.076);
  papers(a, speakers, 0.691, 0.821, 0.024, 0.191);
  hanging(s, speakers, 0, 2.346, 0, 20, true);
  s.views.recall = { from: [85.271, 1.326, 1.819], to: [84.849, 1.336, -0.188], fov: 42 };
  const hall = group(g, 0, 0, 96);
  for (let j = -4; j <= 4; j++)
    for (const k of [-1, 1]) {
      const p = group(hall, k * 1.614, 0, j * 1.376, -H * k);
      stool(a, p, 0, 0, 0, true, 0x643a2d);
      phone(a, p, 0, 0.539, 0.035);
      a.label(p, 0, 1.082, -0.176, 0.449, 0.209, String(11 + j * 2 + k), ivory, ink);
      hanging(s, p, 0, 2.261, 0, 12, j === 2);
    }
  actor(s, 'rina', 0, 94.816, PI);
  s.views.waiting = { from: [0.111, 1.494, 98.985], to: [0, 1.111, 95.666], fov: 42 };
}
export function dream() {
  const s = new Stage('dream'),
    r = seeded(191),
    { set: g, a } = s;
  sky(s);
  lake(s, -0.022);
  s.sun.position.set(-11, 21, -24);
  for (const k of [-1, 1]) {
    for (let j = 0; j < 5; j++)
      poppy(s, k * r(9.27, 29.153), -27 + j * 7.242, r(4.963, 13.512), -k * r(0.853, 1.4), r(-0.235, 0.443));
  }
  wallOfChairs(s, r);
  flock(s, -0.071, 4.937, -21.761, 15, 0.576);
  const table = desk(a, g, 0, 0, 2.683, 1.32, 0.831, 0, 0, 0x65402a);
  a.box(table, 0, 0.844, 0, 2.742, 0.028, 1.375, 0xeacf93);
  for (const k of [-1, 1]) {
    a.box(table, k * 1.36, 0.63, 0, 0.035, 0.43, 1.375, ivory);
    a.box(table, k * 1.383, 0.517, 0, 0.016, 0.047, 1.368, vermilion);
    stool(a, g, k * 1.229, 1.15, -k * 0.537, true);
    const X = 0.714 * k;
    a.cyl(table, X, 0.869, 0.039, 0.249, 0.016, ivory, 29);
    a.ring(table, X, 0.879, 0.039, 0.218, 0.009, 0x427269, H);
    cup(a, table, X, 0.881, 0.041, ivory, 0.077);
    a.box(table, X + 0.312 * k, 0.863, 0.069, 0.023, 0.011, 0.217, nickel);
    a.oval(table, X + 0.312 * k, 0.867, -0.061, 0.03, 0.01, 0.051, nickel);
    s.block(k * 1.229, 1.15, 0.586, 0.548);
  }

  record(a, table, 0, 0.871, 0.019, 0.294, vermilion);
  hanging(s, g, 0, 2.477, -0.024, 14.235, true, '#8e3c2c');
  const who = actor(s, 'rina', 0.067, -0.971, -0.127);
  s.block(0, 0.154, 2.751, 1.628);
  s.block(0.067, -0.971, 0.541, 0.494);
  s.spot('rina', 'Rina', who.eye, 0.49, 3.917, { from: [-0.621, 1.441, 0.719], to: [0.113, 1.411, -0.987], fov: 32 });
  s.spot('record', 'The breakfast record', [0, 0.907, 0.227], 0.387, 2.836, {
    from: [-0.476, 1.513, 0.789],
    to: [-0.024, 0.886, 0.043],
    fov: 41,
  });
  s.views.rina2 = { from: [0.887, 1.364, 1.176], to: [-0.287, 1.225, -1.038], fov: 37 };
  jamb(s, -10.321, -3.124, H - 0.281, 'doorKitchen', 'Coffee', '1938', 0x327869);
  jamb(s, 1.234, -11.072, -0.067, 'doorMill', 'Microphone', '1944', 0xad3f1e);
  jamb(s, 10.367, -2.318, -H + 0.211, 'doorHome', 'Telephone', '1945', 0x44597e);
  for (const [X, Z] of [
    [-10.32, -3.12],
    [1.23, -11.07],
    [10.37, -2.32],
  ]) {
    for (let j = 3; j <= 11; j++) {
      const n = j / 15;
      const t = group(
        g,
        X * n + 0.14 * Math.cos(j * 2.57),
        0.002,
        Z * n + 0.16 * Math.cos(j * 3),
        Math.atan2(X, Z) + 0.052 * Math.sin(j),
      );
      a.box(t, 0, 0, 0, 0.284, 0.008, 0.427, 0xddb16b);
      a.box(t, 0, 0.006, 0.032, 0.24, 0.009, 0.014, vermilion);
    }
  }
  const arrival = group(g, 0, 0, 11.097, H);
  tram(s, arrival, true, true);
  a.bulb(arrival, 0, 1.581, 0.212, 0xffbc56, 2.123, 3.916);
  s.spot('wake', 'Cabin 2', [0, 1.453, 9.968], 1.22, 4.361, {
    from: [1.53, 1.466, 6.127],
    to: [0, 1.701, 10.935],
    fov: 56,
  });
  s.block(0, 11.059, 3.809, 2.976);
  s.path(-11.527, -12.782, 11.556, 11.611);
  motes(s, g, 0, 3.146, 0, [10.92, 5.443, 10.486], 313, 0xffb637);
  for (let j = 0; j < 7; j++) {
    const wake = loose(group(g, 0, -0.013, 3.5));
    a.ring(wake, 0, 0, 0, 1, 0.005, a.glass(0xa0e8d1, 0.227), H, 0, 48);
    let at = -3;
    s.tick((t) => {
      if ((t + j * 0.27) % 1.89 < 0.11 && t - at > 0.736 && s.observer.x > -20 && s.observer.z < 15) {
        at = t;
        wake.position.set(s.observer.x, -0.012, s.observer.z);
      }
      wake.visible = t - at < 1.871;
      wake.scale.setScalar(0.141 + 1.322 * (t - at));
    });
  }
  memorySets(s);
  s.spawn = { from: [0.31, 1.587, 7.972], to: [0, 1.881, -2.579], fov: 60 };
  s.views = {
    ...s.views,
    night: { from: [-3.712, 1.39, 4.996], to: [2.012, 1.762, -3.203], fov: 58 },
    petal: { from: [0.835, 1.336, 4.892], to: [-10.866, 3.559, -3.369], fov: 57 },
    wakeUp: { from: [-0.514, 1.559, 5.529], to: [0, 1.801, 10.892], fov: 43 },
  };
  return s;
}
