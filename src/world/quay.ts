import { H, PI, pick, Rng, seeded } from '../math';
import { brass, group, ink, ivory, loose, Root, tint, vermilion } from './atelier';
import { background, skiff, steamer, town } from './coast';
import { actor } from './company';
import {
  clock,
  crate,
  cup,
  desk,
  edge,
  hanging,
  iron,
  lamp,
  lamps,
  nickel,
  oak,
  paper,
  papers,
  poster,
  stool,
  teal,
  valise,
} from './props';
import { mic, phone } from './radio';
import { Stage } from './stage';
import { house, paving, portico, railing, speaker } from './street';
import { chimneySmoke, cypress, motes } from './valley';

export function lorry(s: Stage, g: Root, x: number, z: number, ry: number) {
  const a = s.a,
    p = group(g, x, 0, z, ry);
  const c = 0x5c5841,
    d = 0x3e4033,
    b = 0x23211f;
  a.stain(p, 0, 0, 0, 7.864, 3.45, 0.721);
  a.box(p, 0, 0.761, 0, 5.934, 0.526, 1.944, b);
  for (const k of [-1, 1])
    for (const X of [-2.143, 1.514]) {
      const Z = k * 1.013;
      a.cyl(p, X, 0.529, Z, 0.524, 0.387, b, 24).rotation.x = H;
      a.cyl(p, X, 0.529, k * 1.206, 0.33, 0.06, c, 18).rotation.x = H;
      a.cyl(p, X, 0.529, k * 1.259, 0.186, 0.08, d, 14).rotation.x = H;
      for (let i = 0; i < 6; i++)
        a.cyl(
          p,
          X + 0.249 * Math.cos((i * PI) / 3),
          0.529 + 0.249 * Math.sin((i * PI) / 3),
          k * 1.241,
          0.04,
          0.034,
          iron,
          8,
        ).rotation.x = H;
      a.box(p, X, 1.113, Z, 1.44, 0.125, 0.51, c);
    }
  a.box(p, -1.52, 1.399, 0, 2.885, 0.744, 1.882, c);
  a.box(p, -2.344, 1.797, 0, 1.328, 0.141, 1.462, d);
  a.box(p, -2.992, 1.361, 0, 0.074, 0.942, 1.331, b);
  for (let i = -6; i <= 6; i++) a.box(p, -3.04, 1.373, i * 0.092, 0.041, 0.777, 0.054, iron);
  a.box(p, -3.113, 0.727, 0, 0.192, 0.172, 2.3, d);
  a.box(p, -0.903, 2.126, 0, 1.356, 0.974, 1.879, c);
  a.box(p, -0.931, 2.214, 0, 1.374, 0.639, 1.895, 0x243336);
  a.box(p, -0.913, 2.631, 0, 1.484, 0.117, 2.059, d);
  a.box(p, -1.626, 2.236, 0, 0.044, 0.758, 0.063, c);
  for (const k of [-1, 1]) {
    for (const X of [-1.604, -0.311, -0.825]) a.box(p, X, 2.241, k * 0.949, 0.071, 0.731, 0.076, d);
    a.box(p, -0.565, 1.765, k * 0.953, 0.17, 0.052, 0.041, iron);
    a.cyl(p, -2.918, 1.295, k * 0.891, 0.162, 0.209, b, 16).rotation.z = H;
    a.cyl(p, -3.025, 1.295, k * 0.891, 0.132, 0.029, 0xc5ac71, 14).rotation.z = H;
    a.box(p, -2.35, 1.555, k * 0.941, 0.959, 0.267, 0.022, d);
    for (let i = 0; i < 8; i++) a.box(p, -2.698 + i * 0.095, 1.557, k * 0.957, 0.036, 0.237, 0.018, ink);
    a.box(p, 1.527, 0.988, k * 1.026, 3.35, 0.143, 0.137, c);
  }
  a.box(p, 1.543, 1.446, 0, 3.316, 0.782, 2.242, d);
  for (let i = 0; i < 4; i++) a.box(p, 1.537, 1.211 + i * 0.186, 0, 3.385, 0.172, 2.277, c);
  const tarp = 0x73705b;
  a.box(p, 1.531, 2.274, 0, 3.201, 1.01, 2.155, tarp);
  for (const k of [-1, 1]) a.box(p, 1.535, 2.889, 0.54 * k, 3.216, 0.163, 1.151, tarp).rotation.x = k * 0.317;
  for (let i = 0; i < 5; i++) {
    const X = 0.022 + 0.746 * i;
    for (const k of [-1, 1]) {
      a.box(p, X, 1.488, k * 1.158, 0.085, 0.768, 0.047, iron);
      a.box(p, X, 2.278, k * 1.086, 0.072, 0.969, 0.057, d);
      a.box(p, X, 2.941, 0.547 * k, 0.075, 0.114, 1.174, d).rotation.x = k * 0.317;
    }
  }
  a.label(p, 3.239, 1.446, 0, 0.871, 0.228, '  T R A S P O R T I  ', '#3b3e31', ivory, H);
}
function silkMill(s: Stage) {
  const { a, set: g } = s,
    r = seeded(998);
  const wall = group(g, 0, 0, 9.43, PI);
  const mortar = 0x9a533d;
  for (let i = -1; i <= 1; i++) {
    const p = group(wall, i * 8, 0, 0);
    a.box(p, 0, 3.257, -3.431, 8, 6.514, 6.862, mortar);
    a.cut(
      p,
      [
        [-4, 6.51],
        [3.978, 9.292],
        [4, 6.51],
      ],
      -6.862,
      6.865,
      0x7d4639,
    );
    a.box(p, 0, 7.928, -3.431, 8.604, 0.19, 7.11, iron).rotation.z = 0.34;
    a.box(p, 3.987, 7.934, -3.433, 0.09, 2.795, 6.937, 0x354351);
    for (const k of [-1, 1]) {
      a.box(p, k * 3.841, 3.284, 0.131, 0.306, 6.61, 0.297, 0x804433);
      a.box(p, k * 3.841, 0.452, 0.131, 0.423, 0.966, 0.503, 0x664a41);
    }
    for (const Y of [0.842, 3.444, 6.351]) a.box(p, 0, Y, 0.038, 8.176, 0.176, 0.194, 0xe1ad78);
    for (let j = 0; j < 245; j++) {
      const X = Math.floor(r(-11, 11)) * 0.347 + 0.082,
        Y = 0.081 + Math.floor(r(0, 37)) * 0.17;
      a.box(p, X, Y, 0.006, 0.326, 0.144, 0.013, tint(mortar, r(0.643, 1.381)));
    }
    for (let j = 0; j < 4; j++)
      for (let m = 0; m < 2; m++) {
        if (!i && !m) continue;
        const X = -2.761 + j * 1.845,
          Y = 1.996 + m * 2.965;
        a.box(p, X, Y, 0.079, 1.448, 2.144, 0.171, 0x332c29);
        for (let u = 0; u < 3; u++)
          for (let v = 0; v < 4; v++) {
            const color =
              r() > 0.857
                ? a.light(r() > 0.3 ? 0xe79241 : 0x9f4f21)
                : pick(r, [0x172327, 0x3a4651, 0x211c23, 0x47535d]);
            a.box(p, X + (u - 1) * 0.434, Y + (v - 1.5) * 0.49, 0.182, 0.394, 0.448, 0.04, color);
          }
        a.box(p, X, Y - 1.089, 0.168, 1.644, 0.146, 0.353, 0x926746);
      }
  }
  a.box(wall, 0, 1.607, 0.121, 5.761, 3.216, 0.233, ink);
  for (let j = -9; j <= 9; j++) a.box(wall, j * 0.292, 1.528, 0.21, 0.272, 3.06, 0.186, 0x324342);
  for (const k of [-1, 1]) {
    a.bar(wall, [2.662 * k, 2.93, 0.327], [k * 0.186, 0.231, 0.327], 0.114, 0.088, 0x22302f);
    a.box(wall, 1.421 * k, 1.544, 0.342, 2.732, 0.143, 0.083, iron);
    hanging(s, wall, k * 2.587, 2.975, 0.677, 0.621, k === 1);
    a.box(wall, k * 2.584, 3.618, 0.389, 0.132, 0.123, 0.861, iron);
  }
  a.label(wall, 0, 3.539, 0.398, 5.93, 0.744, 'F I L A N D A   •   S A N    V E R O', ink, ivory, 0, false);
  poster(a, wall, 3.449, 1.941, 0.291, 0.722, 1.158, 'order');
  a.cyl(wall, 6.47, 8.517, -4.917, 0.871, 17.1, mortar, 19, 1.435);
  for (const [Y, R] of [
    [11.3, 1.096],
    [12.3, 1.054],
    [15.9, 0.984],
    [16.9, 1.177],
  ])
    a.cyl(wall, 6.47, Y, -4.917, R, 0.312, 0xc68558, 19);
  chimneySmoke(s, s.far, -6.47, 17.013, 14.347, 2.939, true);
  s.spot('mill', 'Locked silk mill', [0.114, 1.721, 8.981], 1.512, 3.737, {
    from: [-0.621, 1.464, 6.441],
    to: [1.153, 2.551, 9.471],
    fov: 67,
  });
}
function wharf(s: Stage, r: Rng) {
  const { a, set: g } = s;
  paving(a, g, 0, 3.622, 24.313, 11.413, r, 0x897877);
  a.box(g, 0, -1.39, 3.57, 24.192, 2.155, 11.273, 0x705952);
  for (let i = 0; i < 30; i++) a.box(g, -11.745 + i * 0.81, 0.008, -1.984, 0.789, 0.148, 0.443, 0xba9c77);
  for (const k of [-1, 1]) {
    railing(a, g, k * 7.26, -1.958, 9.171);
    for (let j = 0; j < 4; j++) a.box(g, k * (2.717 + j * 2.923), 0.59, -1.954, 0.276, 1.222, 0.331, 0xc6ac88);
  }
  const pier = group(g, 0, 0, -2.025);
  for (let i = 0; i < 48; i++) {
    a.box(pier, 0, -0.078, -0.142 - i * 0.242, 4.59, 0.161, 0.232, tint(0x926040, r(0.777, 1.133)));
    for (const k of [-1, 1]) a.cyl(pier, k * 1.821, 0.005, -0.142 - i * 0.242, 0.019, 0.009, iron, 7);
  }
  for (const k of [-1, 1])
    for (let j = 0; j < 6; j++) {
      const X = 2.227 * k,
        Z = -0.104 - j * 2.26;
      a.cyl(pier, X, -0.568, Z, 0.142, 2.722, edge, 11, 0.179);
      a.cyl(pier, X, 0.683, Z, 0.154, 0.118, iron, 11);
      if (j < 5)
        a.wire(
          pier,
          [
            [X, 0.641, Z],
            [X, 0.422, Z - 1.131],
            [X, 0.641, Z - 2.263],
          ],
          0.032,
          0xa08056,
          12,
        );
    }
  for (const k of [-1, 1]) a.box(pier, k * 1.862, -0.252, -5.844, 0.231, 0.304, 11.71, 0x463124);
  lamps(s, pier, -1.831, -9.533, true, true);
  lamps(s, pier, 1.83, -2.253, true, true);
  valise(a, pier, -1.283, 0, -8.116, 0.924, 0.487, 0.311, 0x864127, 0.522);
  valise(a, pier, -1.213, 0.333, -8.126, 0.767, 0.414, 0.236, 0x725336, 0.22);
  valise(a, pier, -1.384, 0, -7.489, 0.803, 0.462, 0.283, 0x393f35, -0.223);
  a.ring(pier, 1.164, 0.089, -10.397, 0.416, 0.089, vermilion, H, 0, 22);
  s.block(-1.368, -9.812, 1.121, 1.193);
  s.path(-11.25, -1.514, 11.182, 8.578);
  s.path(-1.824, -13.251, 1.824, -1.196);
  s.block(-1.831, -11.558, 0.424, 0.419);
  s.block(1.83, -4.279, 0.426, 0.43);
  const who = actor(s, 'nino', 1.056, -7.365, -0.38);
  s.block(1.056, -7.365, 0.424, 0.414);
  s.spot('nino', 'Nino Bellini', who.eye, 0.651, 3.313, {
    from: [0.079, 1.619, -6.019],
    to: [1.113, 1.481, -7.413],
    fov: 32,
  });
  s.views.nino2 = { from: [1.433, 1.504, -5.493], to: [0.774, 1.411, -7.218], fov: 36 };
  a.bulb(pier, 0.51, 2.235, -4.462, 0xffbd76, 1.683, 3.22);
  s.spot('cases', 'Left luggage', [-1.28, 0.431, -9.973], 0.651, 2.972, {
    from: [-0.357, 1.322, -9.008],
    to: [-1.304, 0.311, -9.905],
    fov: 41,
  });
  s.spot('water', 'Other shore', [0, 1.183, -14.11], 1.257, 3.416, {
    from: [-0.221, 1.59, -13.134],
    to: [5.827, 1.771, -33.114],
    fov: 43,
  });
  for (const [X, Z] of [
    [6.734, -0.881],
    [-5.527, -0.954],
    [1.894, 7.214],
    [-7.179, 6.952],
  ]) {
    lamps(s, g, X, Z, true, X !== 1.894);
    s.block(X, Z, 0.387, 0.374);
  }
}
function ticket(s: Stage) {
  const { set: g, a } = s;
  const booth = group(g, -10.343, 0, 2.794, H);
  a.box(booth, 0, 0.057, -0.43, 6.57, 0.114, 2.937, oak);
  a.box(booth, 0, 1.531, -1.716, 6.576, 3.067, 0.229, teal);
  for (let i = 0; i < 3; i++) {
    const X = -3.163 + 3.163 * i;
    a.box(booth, X, 1.522, -0.376, 0.123, 3.067, 2.785, 0x1b2c2d);
    a.box(booth, X, 1.536, 1.013, 0.152, 3.067, 0.146, teal);
  }
  a.box(booth, 0, 3.014, -0.251, 7.024, 0.289, 3.553, 0x203332);
  a.box(booth, 0, 3.203, -0.251, 6.778, 0.187, 3.256, iron);
  a.label(booth, 0, 3.048, 1.532, 5.81, 0.483, 'B I G L I E T T I   /   S C A L O   N º   2', teal, ivory, 0, false);
  clock(a, booth, 1.536, 1.912, -1.563, 0.431, 22 * 60 + 17);
  poster(a, booth, -1.511, 1.955, -1.531, 1.185, 1.78, 'train');
  for (const k of [-1, 1]) {
    hanging(s, booth, k * 1.517, 2.436, 0.076, 0.552, k === -1);
    a.box(booth, k * 1.591, 0.498, 0.991, 3.134, 1.016, 0.138, 0x345450);
    a.box(booth, k * 1.593, 1.012, 1.052, 3.167, 0.098, 0.702, 0x955934);
    for (let i = -4; i <= 4; i++) a.box(booth, k * 1.58 + 0.33 * i, 0.504, 1.068, 0.252, 0.915, 0.064, 0x3b6058);
    a.label(booth, k * 1.594, 0.559, 1.102, 1.221, 0.342, k === -1 ? 'BIGLIETTI' : 'REGISTRO', ink, ivory);
  }
  const who = actor(s, 'elio', -10.191, 4.304, H + 0.123, 0.117);
  s.spot('elio', 'Elio Villa', who.eye, 0.548, 3.931, {
    from: [-8.663, 1.636, 4.484],
    to: [-10.219, 1.623, 4.194],
    fov: 34,
  });
  s.views.elio2 = { from: [-8.691, 1.521, 3.422], to: [-10.21, 1.47, 4.463], fov: 41 };
  a.bulb(booth, -1.566, 1.993, 1.294, 0xffb672, 1.67, 3.2);
  desk(a, booth, 1.543, -0.622, 2.306, 0.888, 0.966);
  phone(a, booth, 1.932, 0.974, -0.413, 0.194);
  papers(a, booth, -2.746, 1.072, 1.148, -0.224, 0.156);
  lamp(s, booth, 2.485, 1.064, 1.028, 0.24, true);
  cup(a, booth, -0.62, 1.073, 0.911);
  for (const k of [-1, 1]) {
    const p = group(booth, 1.314 + 0.231 * k, 1.118, 1.136);
    p.rotation.z = k * 0.137;
    a.box(p, 0, 0, 0, 0.459, 0.093, 0.526, edge);
    a.box(p, 0, 0.028, 0, 0.439, 0.069, 0.502, ivory);
    paper(a, p, 0, 0.064, 0, 0, k > 0 ? 'TURNO' : 'REGISTRO', 1.396);
  }
  s.spot('ledger', 'Mill register', [-9.102, 1.248, 1.511], 0.618, 3.141, {
    from: [-8.367, 1.765, 1.851],
    to: [-9.213, 1.181, 1.501],
    fov: 43,
  });
  s.block(-10.68, 2.769, 3.816, 6.61);
}
function cargo(s: Stage, r: Rng) {
  const { set: g, a } = s;
  lorry(s, g, 7.313, 6.952, 0.061);
  s.block(7.322, 6.965, 6.988, 2.763);
  for (let i = 0; i < 8; i++) {
    crate(
      a,
      g,
      10.521 + (i % 2) * 1.206,
      Math.floor(i / 4) * 0.938,
      3.579 + Math.floor((i % 4) / 2) * 1.019,
      1.173,
      0.901,
      0.948,
      r(-0.029, 0.073),
    );
  }
  s.block(10.941, 4.013, 2.276, 2.19);
  const d = desk(a, g, 7.839, 4.646, 3.472, 1.048, 0.883, PI, 1);
  lamp(s, d, -1.345, 0.893, -0.204, 0.219, true);
  papers(a, d, 0.901, 0.906, -0.06, 0.269, 0.094);
  for (let i = -1; i < 2; i++) {
    const f = group(d, i * 0.293, 0.994, 0.166, r(-0.344, 0.445));
    paper(a, f, 0, 0.012 * i, 0, 0, ['OPERAIE', 'TRASPORTI', 'FILANDA'][i + 1]);
    a.box(f, 0, -0.023 + 0.012 * i, 0, 0.283, 0.037, 0.371, 0x9a5932);
  }
  a.label(d, 0, 0.721, 0.536, 1.979, 0.289, 'U F F I C I O    C A R I C O', ivory, edge);
  s.spot('carbon', 'Loading office', [7.812, 1.123, 4.411], 0.808, 3.327, {
    from: [7.415, 1.643, 3.376],
    to: [7.968, 1.006, 4.569],
    fov: 47,
  });
  s.block(7.839, 4.646, 3.506, 1.251);
  stool(a, g, 9.871, 4.606, -1.614, true);
  s.block(9.871, 4.606, 0.484, 0.485);
  for (let i = 0; i < 4; i++)
    valise(
      a,
      g,
      4.169 + i * 0.082,
      i * 0.291,
      7.812,
      0.916,
      0.621,
      0.28,
      i % 2 ? 0x7b422c : 0x454738,
      r(-0.613, 0.163),
    );
  s.block(4.291, 7.812, 1.293, 1.065);
  const bells = desk(a, g, 4.314, -1.075, 2.839, 0.904, 0.817, 0.063);
  s.block(4.314, -1.075, 2.934, 1.082);
  for (let i = -1; i < 2; i++) {
    const X = i * 0.521;
    a.box(bells, X, 0.931, 0, 0.422, 0.192, 0.469, edge);
    a.cyl(bells, X, 1.167, -0.053, 0.028, 0.347, brass, 9);
    const bell = loose(group(bells, X, 1.396, -0.053));
    const b = group(bell, -X, -1.396, 0.053);
    s.tick((t) => (bell.rotation.z = 0.19 * s.strike(i + 1) * Math.sin((t - s.signalAt) * 56)));
    a.loft(
      b,
      [
        [1.086, 0.185, 0.185],
        [1.116, 0.196, 0.196],
        [1.158, 0.173, 0.173],
        [1.282, 0.146, 0.146],
        [1.325, 0.101, 0.101],
        [1.35, 0.03, 0.03],
      ],
      brass,
      21,
    ).position.set(X, i * 0.032, -0.051);
    a.ring(b, X, 1.139 + i * 0.032, -0.052, 0.178, 0.009, 0x5f4329, H);
    a.cyl(b, X, 1.384 + i * 0.032, -0.052, 0.032, 0.069, nickel, 11);
    a.label(bells, X, 0.924, 0.238, 0.297, 0.098, ['I', 'II', 'III'][i + 1], ivory, ink);
  }
  mic(a, bells, 1.012, 0.817, 0.168);
  lamp(s, bells, -1.146, 0.817, -0.149, 0.237, true);
  a.box(bells, 0, 1.697, -0.422, 1.99, 0.368, 0.067, edge);
  a.label(bells, 0, 1.697, -0.381, 1.947, 0.318, 'S E G N A L I   /   2', teal, ivory);
  for (const k of [-1, 1]) a.box(bells, k * 0.893, 1.183, -0.422, 0.057, 0.781, 0.057, iron);
  s.spot('bells', 'Signal bells', [4.326, 1.277, -1.036], 0.712, 3.18, {
    from: [4.758, 1.552, 0.35],
    to: [4.319, 1.191, -1.077],
    fov: 48,
  });
  s.views.truck = { from: [3.262, 1.497, 4.281], to: [6.278, 1.633, 7.033], fov: 52 };
}
export function quay(dawn = false) {
  const s = new Stage('quay', dawn ? 'rose' : undefined),
    r = seeded(52817),
    { a, set: g, far } = s;
  background(s, -1.392);
  town(s, far, -31.226, -1.392, -40, 0.484, 0.906);
  steamer(s, far, 11.028, -1.392, -25.125, -0.132);
  skiff(s, far, -4.312, -1.39, -9.292, -0.264);
  skiff(s, far, -7.127, -1.39, -7.24, -1.296);
  skiff(s, far, 6.663, -1.39, -10.014, 0.269);
  wharf(s, r);
  silkMill(s);
  ticket(s);
  cargo(s, r);
  house(s, far, -14.693, 4.516, 10.923, 3, H, r);
  house(s, far, 12.445, 4.153, 12.768, 2, -H, r);
  for (let i = 0; i < 7; i++) cypress(a, far, 12.781 + r(0.521, 3.455), -3.356, r(-4.441, 3.716), r(7, 14), r);
  const g2 = group(g, -6.94, 0, 8.175, PI);
  portico(a, g2, 0, 0, 3.291, 3.938, 1.142, 0, 0x6a4839, 0xac8460);
  a.label(g2, 0, 3.699, 0.306, 2.938, 0.489, 'F U N I V I A', teal, ivory, 0, false);
  a.box(g2, 0, 1.578, -0.816, 3.241, 3.176, 0.179, 0x3a2825);
  for (const k of [-1, 1]) a.box(g2, 0.807 * k, 1.529, -0.684, 1.57, 3.063, 0.233, 0x355157);
  a.label(g2, 0, 1.725, -0.549, 1.902, 0.327, 'S A L I T A', ivory, ink);
  for (let j = 0; j < 2; j++) a.cyl(g2, (j - 0.5) * 0.241, 1.281, -0.49, 0.031, 0.541, brass, 10);
  s.block(-6.928, 8.717, 4.271, 1.257);
  s.spot('ascent', 'Return to the cable car', [-6.823, 1.644, 8.412], 1.151, 4.326, {
    from: [-6.511, 1.615, 5.517],
    to: [-6.904, 1.723, 8.109],
    fov: 48,
  });
  speaker(a, g, -2.915, -1.347, 1.161);
  s.block(-2.915, -1.347, 0.418, 0.418);
  a.wire(
    g,
    [
      [-10.722, 5.973, 2.848],
      [-6.305, 4.024, -0.583],
      [-2.914, 4.093, -1.368],
      [3.319, 4.383, 1.983],
      [8.788, 7.242, 7.151],
    ],
    0.013,
    ink,
  );
  for (let i = 0; i < 3; i++) crate(a, g, -3.526, 0, 5.616 + i * 0.914, 1.211, 0.734, 0.856, -0.056);
  s.block(-3.526, 6.515, 1.209, 2.856);
  motes(s, g, 0, 2.433, 1.326, [9.846, 2.934, 6.213], 173, 0xffbb56);
  s.spawn = { from: [0.463, 1.591, 6.216], to: [0.143, 1.841, -8.577], fov: 62 };
  s.views = {
    ...s.views,
    night: { from: [-1.642, 1.644, -4.051], to: [0.814, 2.171, -14.765], fov: 56 },
    quay: { from: [0.075, 1.503, -12.616], to: [-0.522, 2.483, 2.321], fov: 54 },
    crossing: { from: [-4.296, 1.491, -1.356], to: [-23.531, 3.655, -39.917], fov: 36 },
    warehouse: { from: [-0.271, 1.594, 1.78], to: [-9.034, 1.89, 2.486], fov: 58 },
  };
  return s;
}
