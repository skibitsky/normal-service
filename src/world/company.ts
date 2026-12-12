import * as T from 'three';
import { angleDelta, clamp, damp, H, seeded, TAU, XYZ } from '../math';
import { Atelier, brass, group, ink, ivory, loose, Root, tint } from './atelier';
import { edge } from './props';
import { Stage } from './stage';

export type Role = 'lidia' | 'nino' | 'elio' | 'cavalli' | 'rina';
const costumes = {
  lidia: {
    height: 1.602,
    build: 1.124,
    skin: 0xd08b61,
    hair: 0x49271e,
    shirt: 0x287168,
    pants: 0x213f41,
    trim: 0xefdbab,
    accent: 0xb43420,
    iris: 0x504527,
  },
  nino: {
    height: 1.754,
    build: 0.957,
    skin: 0xc78761,
    hair: 0xc5b299,
    shirt: 0x264558,
    pants: 0x263442,
    trim: 0xefe0bd,
    accent: 0xc9944b,
    iris: 0x455353,
  },
  elio: {
    height: 1.827,
    build: 0.902,
    skin: 0xd59871,
    hair: 0x35231d,
    shirt: 0x64603f,
    pants: 0x393126,
    trim: 0xc2905a,
    accent: 0x9d3e2e,
    iris: 0x422c20,
  },
  cavalli: {
    height: 1.707,
    build: 1.18,
    skin: 0xe9a87a,
    hair: 0x372221,
    shirt: 0x5b3432,
    pants: 0x412c2a,
    trim: 0xf9dec0,
    accent: 0xa67835,
    iris: 0x3a2925,
  },
  rina: {
    height: 1.667,
    build: 0.928,
    skin: 0xe9a976,
    hair: 0x261d1e,
    shirt: 0xe09b28,
    pants: 0xe09b28,
    trim: 0xffe6bf,
    accent: 0x9b2b1f,
    iris: 0x4c3f21,
  },
};
type Costume = (typeof costumes)[Role];
function face(a: Atelier, g: Root, role: Role, c: Costume) {
  const n = role === 'nino',
    l = role === 'lidia',
    v = role === 'cavalli',
    e = role === 'elio',
    r = role === 'rina',
    female = l || r;
  const { hair, skin, iris } = c;
  const head = loose(group(g, 0, 1.501, 0.012));
  const skull = group(head, 0, 0, 0.001);
  skull.scale.x = l ? 1.06 : v ? 1.035 : n ? 0.932 : e ? 0.935 : 0.967;
  const jaw = v ? 1.2 : l ? 1.146 : r ? 0.94 : n ? 1.016 : 1;
  const rings: [number, number, number, number?, number?][] = [
    [-0.029, 0.026, 0.043, 0, 0.061],
    [-0.018, 0.054 * jaw, 0.072, 0, 0.039],
    [0.013, 0.079 * jaw, 0.094, 0, 0.015],
    [0.041, 0.092 * jaw, 0.106, 0, 0.005],
    [0.064, 0.104 * jaw, 0.113, 0, -0.001],
    [0.092, 0.111, 0.117, 0, -0.003],
    [0.119, 0.108, 0.122, 0, -0.011],
    [0.146, 0.107, 0.129, 0, -0.012],
    [0.183, 0.106, 0.126, 0, -0.013],
    [0.208, 0.099, 0.111, 0, -0.012],
    [0.236, 0.079, 0.09, 0, -0.014],
    [0.252, 0.049, 0.067, 0, -0.016],
    [0.26, 0.012, 0.02, 0, -0.012],
  ];
  const base = a.loft(skull, rings, skin, 28);
  const pos = base.geometry.attributes.position,
    cols: number[] = [];
  for (let i = 0; i < pos.count; i++) {
    const x = Math.abs(pos.getX(i)),
      y = pos.getY(i),
      z = pos.getZ(i);
    const red = Math.max(0, 1 - Math.hypot((x - 0.068) / 0.057, (y - 0.073) / 0.043)) * clamp(z / 0.074, 0, 1);
    const shadow = Math.max(0, 1 - Math.hypot((x - 0.047) / 0.042, (y - 0.124) / 0.021)) * clamp(z / 0.081, 0, 1);
    const beard = y < 0.065 && !female && z > 0.01 ? (n ? 0.263 : e ? 0.1 : 0.06) : 0;
    cols.push(
      1 + 0.033 * red - beard - 0.18 * shadow,
      1 - 0.347 * red - 0.269 * shadow - beard * 0.76,
      1 - 0.229 * red - 0.27 * shadow - beard * 0.34,
    );
  }
  base.geometry.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
  const eyes: Root[] = [],
    brows: Root[] = [],
    pupils: Root[] = [];
  const nose = group(skull, 0, 0.082, 0.107);
  nose.scale.set(v ? 1.21 : l ? 1.15 : r ? 0.85 : 1, n ? 1.19 : r ? 0.83 : 1, n ? 1.31 : e ? 1.15 : r ? 0.79 : 1);
  a.loft(
    nose,
    [
      [-0.014, 0.008, 0.011, 0, 0.008],
      [-0.008, 0.02, 0.018, 0, 0.012],
      [0.007, 0.019, 0.022, 0, 0.017],
      [0.03, 0.013, 0.012, 0, 0.009],
      [0.064, 0.009, 0.01, 0, -0.002],
    ],
    tint(skin, 1.014),
    12,
  );
  for (const k of [-1, 1]) {
    a.oval(nose, k * 0.014, -0.003, 0.009, 0.012, 0.0094, 0.013, tint(skin, 0.93), 10);
    a.oval(nose, k * 0.011, -0.01, 0.016, 0.0056, 0.0023, 0.0045, 0x743c2d, 8);
    const ear = group(skull, 0.108 * k, 0.094, -0.006, 0.62 * k);
    a.oval(ear, 0, 0, 0, 0.022, 0.037, 0.015, skin, 12).rotation.z = k * -0.156;
    a.oval(ear, k * 0.002, 0.002, 0.013, 0.01, 0.021, 0.00547, 0xad5945, 10);
    if (female) a.oval(ear, 0, -0.029, 0.013, 0.0077, 0.00865, 0.0079, l ? 0xd4a050 : ivory, 10);
    const X = 0.045 * k;
    const orbit = group(skull, X, 0.116, 0.1005, 0.395 * k);
    orbit.rotation.z = k * (r ? 0.071 : e ? -0.12 : 0.016);
    const eye = loose(group(orbit));
    eyes.push(eye);
    const W = female ? 0.022 : 0.0216,
      Y = n ? 0.009 : r ? 0.0135 : e ? 0.012 : 0.011;
    a.oval(eye, 0, 0, 0.001, W, Y, 0.006, 0xffddb5, 17);
    const pupil = loose(group(eye, -k * 0.001, 0, 0.0054));
    pupils.push(pupil);
    a.oval(pupil, 0, 0, 0, 0.0097, 0.0107, 0.003, iris, 14);
    a.oval(pupil, 0, 0.0001, 0.001, 0.0057, 0.0078, 0.0032, 0x251d1f, 12);
    a.oval(pupil, -0.0038, 0.0038, 0.004, 0.0024, 0.0024, 0.001, a.light(0xffefd7), 9);
    a.wire(
      eye,
      [
        [-W - 0.002, -0.001, 0.002],
        [-W * 0.57, Y * 0.815, 0.005],
        [0.001, Y * 0.965, 0.006],
        [W * 0.55, Y * 0.716, 0.005],
        [W + 0.002, -0.001, 0.002],
      ],
      female ? 0.00254 : 0.002,
      0x492720,
      11,
      5,
    );
    if (female) a.beam(eye, [W * 0.69 * k, 0.006, 0.003], [W * 1.336 * k, 0.009, 0.001], 0.0032, 0x351b19, 0.0005);
    const brow = loose(group(orbit, 0, 0.024, 0.004));
    brow.rotation.z = -k * (r ? 0.14 : l ? 0.082 : 0.047);
    brows.push(brow);
    const browTint = n ? 0x7d6856 : hair;
    const B = 0.031 * k;
    const theta = r ? -0.002 : e ? -0.003 : n ? -0.006 : v ? 0.002 : -0.002;
    a.cut(
      brow,
      [
        [-B, 0.002],
        [-B * 0.39, 0.006],
        [B * 0.477, 0.011 + theta],
        [B * 1.109, 0.002],
        [B * 0.53, 0.002 + theta],
        [-B, -0.006],
      ],
      0,
      0.004,
      browTint,
    );
    if (n || v || l || e) {
      const creases = [0.015, 0.021];
      for (const d of creases.slice(0, n ? 2 : 1)) {
        a.wire(
          orbit,
          [
            [-0.019 * k, -d + 0.004, 0.001],
            [0, -d, 0.004],
            [0.021 * k, -d + 0.003, 0.001],
          ],
          0.00143,
          tint(skin, 0.61),
          7,
          4,
        );
      }
    }
    if (v) {
      a.ring(skull, k * 0.049, 0.114, 0.131, 0.0395, 0.0035, 0xb88541, 0, k * 0.207, 24);
      a.beam(skull, [k * 0.087, 0.117, 0.123], [0.115 * k, 0.116, 0.01], 0.00267, 0xd39844);
      a.oval(skull, 0.049 * k, 0.114, 0.131, 0.039, 0.039, 0.003, a.glass(0xa6c6c5, 0.036), 16);
    }
    if (n) {
      a.wire(
        skull,
        [
          [0.025 * k, 0.069, 0.11],
          [0.036 * k, 0.058, 0.103],
          [0.048 * k, 0.027, 0.093],
        ],
        0.00176,
        0x854333,
        8,
        4,
      );
      a.wire(
        skull,
        [
          [0.017 * k, 0.168, 0.113],
          [0.037 * k, 0.17, 0.106],
          [0.063 * k, 0.167, 0.09],
        ],
        0.00151,
        0x93543d,
        7,
        5,
      );
    }
    if (r || e)
      for (let j = 0; j < 5; j++) {
        const dx = 0.042 + j * 0.006;
        a.oval(
          skull,
          dx * k,
          0.089 + 0.006 * Math.cos(4 * j + k),
          0.114 * Math.sqrt(1 - (dx / 0.111) ** 2),
          0.0017,
          0.0018,
          0.0018,
          tint(skin, 0.46),
          7,
        );
      }
  }
  if (v)
    a.wire(
      skull,
      [
        [-0.012, 0.118, 0.139],
        [0, 0.124, 0.144],
        [0.012, 0.118, 0.139],
      ],
      0.0033,
      brass,
    );
  const mouth = loose(group(skull, 0, 0.037, 0.111));
  const W = l ? 0.036 : r ? 0.03 : 0.031;
  const lip = female ? 0x923c32 : 0x9b4e3b;
  a.oval(mouth, 0, -0.0017, 0.0002, W * 0.872, female ? 0.0041 : 0.0032, 0.0035, female ? 0xb05142 : 0xb26b55, 17);
  a.oval(mouth, 0, 0.0015, 0.002, W, 0.0022, 0.0036, 0x482325, 16);
  a.wire(
    mouth,
    [
      [-W, 0.002, -0.004],
      [-0.009, 0.0033, 0.002],
      [0, 0.0027, 0.003],
      [0.01, 0.0033, 0.002],
      [W, 0.002, -0.004],
    ],
    female ? 0.002 : 0.0014,
    lip,
    9,
  );
  if (n || v)
    for (const k of [-1, 1]) {
      const b = a.oval(skull, k * 0.021, 0.053, 0.112, n ? 0.037 : 0.021, n ? 0.015 : 0.0055, 0.009, hair, 14);
      b.rotation.z = -k * (n ? 0.27 : 0.102);
      if (n) a.oval(skull, k * 0.046, 0.044, 0.103, 0.015, 0.008, 0.009, 0xb59d84, 11).rotation.z = k * -0.64;
    }
  const cap = group(skull, 0, 0, 0);
  // Hair is built in locks, leaving the forehead clear for facial movement.
  a.oval(cap, 0, 0.156, -0.051, 0.119, 0.115, 0.115, hair, 19);
  for (const k of [-1, 1]) {
    const side = group(cap, 0.102 * k, 0.153, -0.003);
    a.oval(side, 0, 0, -0.016, 0.016, 0.064, 0.071, hair);
    a.oval(side, -0.001 * k, -0.018, 0.032, 0.011, 0.049, 0.029, hair);
    if (l || r) {
      for (let j = 0; j < 5; j++) {
        const d = a.oval(
          side,
          0.004 * k,
          0.007 - 0.024 * j,
          -0.047 - j * 0.002,
          0.033 + j * 0.003,
          0.038,
          0.077,
          tint(hair, 0.91 + j * 0.022),
        );
        d.rotation.z = k * (j - 2) * 0.107;
      }
    }
  }
  const rnd = seeded({ lidia: 12, elio: 18, nino: 22, cavalli: 31, rina: 17 }[role]);
  if (!n) {
    a.oval(cap, 0, 0.223, -0.02, 0.108, 0.052, 0.109, hair);
    for (let i = 0; i < 13; i++) {
      const f = i / 12;
      const X = -0.097 + f * 0.194;
      const Y = 0.209 + 0.034 * (1 - (X / 0.1) ** 2) + (r ? Math.sin(f * TAU) * 0.009 : 0);
      const w = e ? rnd(0.022, 0.034) : 0.027;
      const z = v ? 0.032 : e ? 0.082 : 0.065;
      const lock = a.oval(
        cap,
        X,
        Y + (e ? rnd(-0.026, 0.018) : 0),
        z - Math.pow(Math.abs(X) * 3.2, 2) * 0.34,
        w,
        e ? 0.04 : 0.036,
        e ? 0.051 : 0.057,
        tint(hair, rnd(0.85, 1.25)),
        12,
      );
      lock.rotation.set(r ? 0.166 : 0.284, Math.sin(X * 14) * 0.202, e ? rnd(-0.84, 0.62) : -0.501);
    }
    if (r || l) {
      a.oval(cap, -0.025, 0.218, 0.088, 0.084, 0.031, 0.042, hair).rotation.z = 0.265;
      a.oval(cap, 0.071, 0.213, 0.083, 0.045, 0.026, 0.031, hair).rotation.z = -0.52;
      a.oval(cap, 0, 0.089, -0.087, 0.119, 0.099, 0.087, hair);
      if (r) {
        a.oval(cap, 0.093, 0.239, 0.062, 0.032, 0.017, 0.024, 0xffdfa1).rotation.z = -0.466;
        a.oval(cap, 0.113, 0.211, 0.052, 0.018, 0.036, 0.023, 0xffdea1).rotation.z = 0.487;
      }
    }
    if (e)
      for (let j = 0; j < 6; j++) {
        a.oval(
          cap,
          -0.071 + j * 0.027,
          0.188 + 0.012 * Math.sin(5 * j),
          0.105 - 0.025 * Math.abs(j - 2.5) * 0.49,
          0.018,
          0.029,
          0.017,
          hair,
          11,
        ).rotation.z = 0.398;
      }
  }
  if (n) {
    const hat = group(cap, 0, 0.199, 0);
    hat.rotation.set(0.066, 0, -0.069);
    a.cyl(hat, 0, 0.007, 0, 0.135, 0.049, ink, 28, 0.125).scale.z *= 1.13;
    a.oval(hat, 0, -0.016, 0.093, 0.122, 0.016, 0.129, 0x1e2527, 22).rotation.x = 0.101;
    a.loft(
      hat,
      [
        [0.021, 0.127, 0.144],
        [0.064, 0.158, 0.182, 0, 0.018],
        [0.083, 0.143, 0.165, 0, 0.022],
        [0.093, 0.052, 0.088],
      ],
      c.shirt,
      21,
    );
    a.oval(hat, 0, 0.049, 0.19, 0.021, 0.023, 0.009, brass);
    a.wire(
      hat,
      [
        [-0.115, 0.006, 0.079],
        [-0.063, 0.002, 0.136],
        [0, 0.001, 0.157],
        [0.063, 0.002, 0.136],
        [0.115, 0.006, 0.079],
      ],
      0.005,
      brass,
    );
  }
  if (l) {
    const knot = group(cap, 0, 0.229, -0.019);
    a.oval(knot, 0, 0.019, -0.045, 0.139, 0.086, 0.153, c.accent, 19);
    a.oval(knot, 0, -0.041, -0.131, 0.103, 0.101, 0.084, c.accent);
    a.oval(knot, 0.027, -0.002, -0.209, 0.067, 0.041, 0.046, c.accent);
    a.oval(knot, 0.047, -0.093, -0.206, 0.032, 0.117, 0.032, c.accent).rotation.z = 0.237;
    for (let i = -5; i <= 5; i++) {
      const t = i * 0.286;
      a.oval(knot, 0.123 * Math.sin(t), 0.046, 0.134 * Math.cos(t) - 0.034, 0.009, 0.009, 0.009, ivory, 8);
    }
    a.wire(
      knot,
      [
        [-0.126, -0.039, 0.02],
        [-0.092, 0.006, 0.078],
        [0, 0.018, 0.106],
        [0.086, 0.006, 0.087],
        [0.126, -0.044, 0.022],
      ],
      0.016,
      c.accent,
    );
  }
  return { head, eyes, brows, pupils, mouth };
}

function legs(a: Atelier, p: Root, c: Costume, role: Role) {
  const { pants } = c;
  const skirt = role === 'lidia' || role === 'rina';
  for (const k of [-1, 1]) {
    const leg = group(p, 0.109 * k, 0, 0.039 * k, k * 0.13);
    const col = skirt ? 0xb88461 : pants;
    a.loft(
      leg,
      [
        [0.086, 0.052, 0.056],
        [0.181, 0.061, 0.071],
        [0.31, 0.074, 0.086, 0, -0.014],
        [0.477, 0.075, 0.075, 0, 0.012],
        [0.609, skirt ? 0.058 : 0.094, skirt ? 0.071 : 0.11],
        [skirt ? 0.65 : 0.846, skirt ? 0.034 : 0.111, skirt ? 0.031 : 0.126],
        [skirt ? 0.671 : 0.953, skirt ? 0.023 : 0.107, skirt ? 0.021 : 0.12],
      ],
      col,
      12,
    );
    if (!skirt) {
      a.loft(
        leg,
        [
          [0.103, 0.064, 0.078],
          [0.139, 0.071, 0.086],
          [0.161, 0.066, 0.081],
          [0.177, 0.074, 0.085],
          [0.205, 0.064, 0.078],
        ],
        pants,
        12,
      );
      a.loft(
        leg,
        [
          [0.46, 0.079, 0.077, 0, 0.012],
          [0.492, 0.082, 0.086, 0, 0.013],
          [0.505, 0.077, 0.081, 0, 0.01],
        ],
        pants,
        12,
      );
    }
    a.oval(leg, 0, 0.069, 0.052, 0.075, 0.062, 0.137, 0x402a23);
    a.oval(leg, 0, 0.03, 0.051, 0.081, 0.031, 0.139, 0x231e21);
    a.oval(leg, 0, 0.094, -0.006, 0.063, 0.071, 0.075, 0x452a22);
    if (skirt) a.oval(leg, 0, 0.124, 0.039, 0.069, 0.01, 0.041, 0x5a3624);
  }
  if (skirt) {
    const w = role === 'lidia' ? 0.317 : 0.342;
    a.loft(
      p,
      [
        [0.351, w, 0.244],
        [0.397, w * 0.991, 0.237],
        [0.79, 0.25, 0.19],
        [0.874, 0.212, 0.149],
        [1.038, 0.151, 0.117],
      ],
      pants,
      24,
    );
    a.loft(
      p,
      [
        [0.389, w + 0.004, 0.243],
        [0.41, w, 0.24],
      ],
      role === 'rina' ? 0xfbd980 : 0x37534b,
      24,
    );
    for (let i = -4; i <= 4; i++) {
      const angle = i * 0.302;
      a.beam(
        p,
        [0.981 * w * Math.sin(angle), 0.357, 0.234 * Math.cos(angle)],
        [0.154 * Math.sin(angle), 1.031, 0.126 * Math.cos(angle)],
        0.019,
        tint(pants, 0.936),
        0.006,
      );
    }
  }
}
function hand(a: Atelier, p: Root, skin: number, k: number) {
  const palm = group(p, 0, -0.245, 0);
  a.oval(palm, 0, -0.046, 0, 0.032, 0.066, 0.048, skin, 14);
  for (let j = 0; j < 4; j++) {
    const z = (j - 1.5) * 0.021,
      len = 0.066 - Math.abs(j - 1) * 0.008;
    a.beam(palm, [0, -0.076, z], [-0.009 * k, -0.075 - len, z], 0.0116, skin, 0.0096, 9);
    a.oval(palm, -0.009 * k, -0.075 - len, z, 0.0096, 0.013, 0.0097, skin, 9);
  }
  a.oval(palm, -k * 0.024, -0.042, 0.029, 0.021, 0.041, 0.019, skin).rotation.z = -k * 0.236;
  a.beam(palm, [-k * 0.025, -0.054, 0.031], [-k * 0.039, -0.093, 0.036], 0.015, skin, 0.011, 9);
}
function jacket(a: Atelier, p: Root, c: Costume, role: Role) {
  const { shirt, trim, skin, accent, build } = c;
  const v = role === 'cavalli',
    n = role === 'nino',
    l = role === 'lidia',
    r = role === 'rina',
    e = role === 'elio';
  const chest = group(p);
  chest.scale.x = build;
  a.loft(
    chest,
    [
      [0.744, r || l ? 0.191 : 0.261, r || l ? 0.129 : 0.211],
      [0.798, r || l ? 0.19 : 0.26, r || l ? 0.132 : 0.211],
      [0.94, r || l ? 0.187 : 0.217, r || l ? 0.157 : 0.177],
      [1.02, 0.168, 0.141],
      [1.124, 0.184, 0.146],
      [1.239, 0.206, 0.159],
      [1.341, 0.208, 0.127],
      [1.386, 0.187, 0.11],
      [1.439, 0.083, 0.081],
    ],
    shirt,
    20,
  );
  a.loft(
    chest,
    [
      [1.366, 0.089, 0.079],
      [1.455, 0.066, 0.069],
      [1.542, 0.061, 0.062, 0, 0.01],
    ],
    skin,
    14,
  );
  a.loft(
    chest,
    [
      [0.948, 0.228, 0.186],
      [0.999, 0.201, 0.169],
    ],
    n ? edge : v ? shirt : l ? trim : accent,
    18,
  );
  if (n) a.box(chest, 0, 0.975, 0.184, 0.089, 0.054, 0.014, brass);
  if (!l) {
    a.loft(
      chest,
      [
        [1.355, 0.11, 0.109, 0, 0.03],
        [1.429, 0.088, 0.104, 0, 0.011],
      ],
      trim,
    );
    if (!r)
      a.cut(
        chest,
        [
          [-0.078, 1.395],
          [0.078, 1.395],
          [0, 1.205],
        ],
        0.148,
        0.008,
        trim,
      );
    for (const k of [-1, 1]) {
      const col = v ? 0x482428 : e ? 0x4a503d : n ? tint(c.shirt, 0.701) : trim;
      const lapel = group(chest, 0, 1.399, 0.143);
      lapel.rotation.y = k * 0.323;
      lapel.rotation.x = -0.091;
      const shape = r
        ? [
            [0.011, -0.043],
            [0.099, 0.02],
            [0.181, -0.017],
            [0.12, -0.091],
            [0.063, -0.102],
          ]
        : [
            [0.004, -0.306],
            [0.147, -0.093],
            [0.103, -0.063],
            [0.154, -0.031],
            [0.086, 0.032],
          ];
      a.cut(
        lapel,
        shape.map(([x, y]) => [x * k, y]),
        0.014,
        0.012,
        col,
      );
      a.cut(
        lapel,
        [
          [0, -0.009],
          [0.06 * k, 0.032],
          [0.1 * k, 0.001],
          [0.048 * k, -0.072],
        ],
        0.024,
        0.01,
        trim,
      );
      if (n || v)
        for (let j = 0; j < 3; j++)
          a.cyl(
            chest,
            k * 0.093,
            1.237 - j * 0.105,
            0.162 - j * 0.01,
            0.012,
            0.018,
            n ? brass : 0x332220,
            10,
          ).rotation.x = H;
      if (n) a.box(chest, k * 0.128, 1.251, 0.127, 0.107, 0.033, 0.021, c.shirt, 0.53 * k);
    }
    if (!r) {
      a.cut(
        chest,
        [
          [-0.031, 1.363],
          [0, 1.396],
          [0.031, 1.363],
          [0.012, 1.318],
          [0.027, 1.186],
          [0, 1.127],
          [-0.028, 1.186],
          [-0.012, 1.318],
        ],
        0.158,
        0.013,
        v ? accent : ink,
      );
    }
    if (r) a.oval(chest, 0, 1.348, 0.178, 0.018, 0.019, 0.016, brass);
    if (v) {
      const flower = group(chest, 0.119, 1.291, 0.145);
      for (let j = 0; j < 7; j++) {
        const t = j * 2.39;
        a.oval(flower, 0.021 * Math.sin(t), 0.021 * Math.cos(t), 0.009, 0.016, 0.017, 0.013, 0xdc3220, 10);
      }
      a.oval(flower, 0, 0, 0.022, 0.017, 0.017, 0.014, 0xa21f15, 11);
      a.box(chest, 0.124, 1.208, 0.133, 0.119, 0.012, 0.019, 0x2d1f1f, 0.533);
    }
    if (e) {
      a.loft(
        chest,
        [
          [1.372, 0.144, 0.151, 0, 0.007],
          [1.428, 0.128, 0.145, 0, 0.029],
          [1.464, 0.093, 0.082, 0, 0.013],
        ],
        accent,
      );
      a.oval(chest, -0.042, 1.233, 0.166, 0.051, 0.232, 0.029, accent).rotation.z = 0.156;
    }
  } else {
    a.loft(
      chest,
      [
        [1.32, 0.081, 0.152, 0, 0.005],
        [1.384, 0.088, 0.111, 0, 0.006],
        [1.418, 0.077, 0.094],
      ],
      shirt,
    );
    for (const k of [-1, 1])
      a.wire(
        chest,
        [
          [k * 0.104, 1.377, -0.084],
          [k * 0.104, 1.423, 0.05],
          [k * 0.112, 1.339, 0.119],
          [k * 0.114, 1.228, 0.151],
        ],
        0.021,
        trim,
        12,
        8,
      );
    a.loft(
      chest,
      [
        [0.509, 0.233, 0.067, 0, 0.197],
        [0.742, 0.22, 0.05, 0, 0.169],
        [0.968, 0.178, 0.043, 0, 0.121],
        [1.136, 0.119, 0.029, 0, 0.141],
        [1.258, 0.132, 0.022, 0, 0.15],
      ],
      trim,
    );
    a.box(chest, 0.034, 0.809, 0.218, 0.196, 0.137, 0.012, tint(trim, 0.944));
    a.box(chest, 0.034, 0.869, 0.228, 0.201, 0.019, 0.009, 0xb18a57);
    for (let j = 0; j < 4; j++)
      a.box(chest, 0, 0.547 + j * 0.018, 0.26, 0.282, 0.007, 0.004, j === 2 ? 0xa64b28 : 0xcd9762);
    a.oval(chest, 0, 1.339, 0.147, 0.014, 0.014, 0.013, brass);
  }
  const arms: Root[] = [],
    wrists: Root[] = [];
  for (const k of [-1, 1]) {
    const arm = loose(group(p, 0.194 * build * k, 1.323, 0));
    const W = v || l ? 0.091 : 0.081;
    a.oval(arm, 0, -0.005, 0, W, 0.083, 0.084, shirt);
    a.loft(
      arm,
      [
        [-0.299, 0.064, 0.065],
        [-0.264, 0.072, 0.077],
        [-0.238, 0.073, 0.073],
        [-0.046, W, 0.085],
        [0.013, W * 0.971, 0.074],
      ],
      shirt,
      14,
    );
    const wrist = loose(group(arm, 0, -0.286, 0));
    a.oval(wrist, 0, 0, 0, 0.068, 0.071, 0.072, shirt);
    a.loft(
      wrist,
      [
        [-0.258, 0.05, 0.052],
        [-0.213, 0.058, 0.061],
        [-0.142, 0.067, 0.069],
        [-0.069, 0.069, 0.072],
        [-0.038, 0.065, 0.067],
        [0.01, 0.068, 0.066],
      ],
      l ? skin : shirt,
      12,
    );
    if (l) a.cyl(wrist, 0, -0.052, 0, 0.077, 0.092, shirt, 14, 0.079);
    else a.cyl(wrist, 0, -0.241, 0, 0.055, 0.052, n ? accent : trim, 14, 0.049);
    if (v) a.cyl(wrist, 0, -0.215, 0, 0.062, 0.048, 0x422421, 16);
    hand(a, wrist, skin, k);
    arms.push(arm);
    wrists.push(wrist);
  }
  return { arms, wrists };
}

export function actor(s: Stage, role: Role, x: number, z: number, ry: number, y = 0) {
  const { a } = s,
    c = { ...costumes[role] };
  if (role === 'nino' && s.id === 'return') {
    c.shirt = 0x5e694e;
    c.pants = 0x4d372b;
    c.hair = 0xf2e5ca;
    c.accent = 0xb88553;
  }
  const g = group(s.set, x, y, z, ry);
  const scale = c.height / 1.76;
  g.scale.setScalar(scale);
  legs(a, g, c, role);
  a.stain(g, 0, 0, 0, 1.14, 0.773, 0.58);
  a.stain(g, 0, 0.001, 0.033, 0.661, 0.476, 0.58);
  const body = loose(group(g));
  const { arms, wrists } = jacket(a, body, c, role);
  const { head, eyes, brows, pupils, mouth } = face(a, body, role, c);
  let speaking = 0;
  const seed = (x + z) * 1.7 + c.height * 63.1;

  s.tick((t, dt) => {
    const f = t + seed;
    const voice = s.speak === role;
    speaking = damp(speaking, voice ? 1 : 0, 7, dt);
    const dy = s.observer.y - c.height * 0.919 - y;
    const range = Math.hypot(s.observer.x - x, s.observer.z - z);
    const angle = angleDelta(ry, Math.atan2(s.observer.x - x, s.observer.z - z));
    const bow = role === 'nino' && s.expression === 'bow';
    const lookAway = role === 'nino' && s.expression === 'look';
    const hands = role === 'lidia' && s.expression === 'hands';
    const attentive = range < 6.7 && Math.abs(angle) < 1.956;
    const turn = lookAway ? 1.32 : attentive ? clamp(angle, -0.84, 0.84) : Math.sin(f * 0.613) * 0.157;
    const shift = Math.sin(f * 1.86);
    body.position.y = shift * 0.004;
    body.rotation.y = damp(body.rotation.y, turn * 0.27 + 0.031 * Math.sin(f), 4, dt);
    head.rotation.y = damp(head.rotation.y, turn * 0.731 + 0.059 * Math.sin(f * 1.54), 5, dt);
    head.rotation.x = damp(
      head.rotation.x,
      bow
        ? 0.544
        : hands
          ? 0.291
          : (attentive ? -Math.atan2(dy, range) * 0.823 : 0.099) +
            speaking * Math.sin(f * 4) * 0.059 +
            0.035 * Math.sin(f),
      6,
      dt,
    );
    head.rotation.z = 0.049 * Math.sin(f * 0.98) + speaking * 0.018 * Math.cos(f * 5);
    const blink = Math.abs(Math.sin(0.914 * f + 0.154 * Math.cos(f * 1.23)));
    const chat = voice ? (0.36 + Math.sin(17 * f) * 0.21 + Math.sin(31 * f) * 0.284) * speaking : 0;
    mouth.scale.y = 1 + 1.764 * chat;
    mouth.position.y = 0.037 - 0.003 * chat;
    for (let i = 0; i < 2; i++) {
      const k = i === 0 ? -1 : 1;
      eyes[i].scale.y = 0.048 + clamp(blink * 12, 0, 1) * 0.954;
      brows[i].position.y =
        0.026 + 0.0026 * Math.cos(f * 2.07) + speaking * (0.0047 + 0.0031 * Math.cos(f * 5.61 + k));
      pupils[i].position.x = -k * 0.001 + clamp((turn - head.rotation.y - body.rotation.y) * 0.019, -0.005, 0.005);
      arms[i].rotation.z =
        k *
        (0.161 +
          0.029 * shift +
          (role === 'cavalli' ? 0.027 : 0) +
          speaking * (0.079 + 0.058 * Math.sin(f * 3.13 + i * 5)));
      arms[i].rotation.x =
        0.032 + 0.053 * Math.sin(f * 1.171 + i * 0.709) + speaking * 0.136 * Math.cos(f * 2.515 + i);
      const gesture =
        role === 'elio' && i === 0 ? 1.224 : role === 'lidia' ? 0.481 : role === 'cavalli' ? 0.53 : 0.23;
      wrists[i].rotation.x = -(
        gesture +
        0.094 * Math.sin(f * 1.472 + k) +
        speaking * (0.651 + 0.316 * Math.cos(f * 3.313 + k)) * (i ? 0.557 : 1)
      );
      wrists[i].rotation.z = -k * (0.094 + gesture * 0.379);
      if (hands) {
        arms[i].rotation.x = -0.259;
        arms[i].rotation.z = 0.023 * k;
        wrists[i].rotation.x = -0.813 - 0.076 * i;
        wrists[i].rotation.z = -k * 0.846;
      }
    }
  });
  const eye: XYZ = [x, y + 1.616 * scale, z];
  return { g, eye };
}
