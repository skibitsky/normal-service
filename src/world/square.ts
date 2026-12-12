import { clamp, H, PI, pick, Rng, seeded, TAU, V, XYZ } from '../math';
import { after } from './after';
import {
  Atelier,
  brass,
  geometry,
  group,
  ink,
  ivory,
  line,
  loose,
  patina,
  print,
  Root,
  swallow,
  tint,
  vermilion,
  wood,
} from './atelier';
import { background, bellTower, distantHouse } from './coast';
import { actor } from './company';
import {
  cup,
  desk,
  edge,
  hanging,
  iron,
  lamps,
  moka,
  nickel,
  oak,
  paper,
  papers,
  plaster,
  poster,
  stool,
  teal,
} from './props';
import { mic, receiver, turntable } from './radio';
import { Stage } from './stage';
import {
  awning,
  bicycle,
  doorway,
  house,
  laundry,
  paving,
  portico,
  pot,
  railing,
  rubble,
  shutter,
  speaker,
} from './street';
import { tram } from './tram';
import { chimneySmoke, cypress, flock, motes, tree } from './valley';

function loaf(a: Atelier, g: Root, x: number, y: number, z: number, ry: number, c = 0xdb843d) {
  const b = group(g, x, y, z, ry);
  const close = y === 0.882,
    seed = seeded(Math.round(10037 + 156 * x + 982 * ry)),
    M = close ? 92 : 39,
    N = close ? 42 : 19;
  const pos: number[] = [],
    tints: number[] = [],
    ix: number[] = [];
  const toasted = tint(0x892c10, 0.741),
    plain = tint(c, 0.937),
    inside = tint(0xffcc79, 0.936);
  const phase = seed(0, 6);
  for (let i = 0; i <= M; i++) {
    const u = (i / M) * PI - PI / 2,
      X = Math.sin(u) * 0.208;
    const cross = Math.pow(Math.max(0.003, Math.cos(u)), 0.782);
    for (let j = 0; j < N; j++) {
      const v = (j * TAU) / N;
      const rough = seed(-0.0014, 0.0014) + 0.0036 * Math.sin(16 * u + phase) * Math.cos(6 * v);
      const Z = 0.122 * cross * Math.sin(v) + rough;
      let Y = 0.069 + 0.126 * cross * Math.cos(v) + rough;
      const top = clamp((Y - 0.063) / 0.126, 0, 1);
      const shade = 0.134 * Math.sin(u * 8 + phase) + seed(-0.136, 0.129);
      const color = plain.clone().lerp(toasted, clamp(0.243 + shade + (1 - top) * 0.421, 0, 1));
      if (Y > 0.1) {
        // Three diagonal scores in the crust, with a toasted lip and pale torn crumb.
        const t = X + 0.446 * Z;
        const cut = Math.min(
          ...[-1, 0, 1].map((n) => Math.hypot((t - n * 0.088) / 0.021, Z / (n === 0 ? 0.092 : 0.074))),
        );
        const crumb = clamp(1.184 - cut + seed(-0.116, 0.122), 0, 1);
        Y += 0.0068 * Math.exp(-42 * (cut - 1.11) ** 2) - 0.024 * crumb;
        color.lerp(inside, clamp(crumb * 2.7, 0, 1)).multiplyScalar(1 - 0.27 * Math.exp(-62 * (cut - 0.865) ** 2));
        if (seed() > 0.813) color.lerp(inside, seed(0.061, 0.296));
      }
      pos.push(X, Math.max(Y, 0.001), Z);
      tints.push(color.r, color.g, color.b);
      const m = i * N + j,
        k = i * N + ((j + 1) % N);
      if (i) ix.push(m - N, k - N, m, k - N, k, m);
    }
  }
  a.mesh(b, geometry(pos, ix, tints), 0xffffff);
  if (close) {
    a.stain(b, 0, 0, 0, 0.526, 0.301, 0.576);
    for (let j = 0; j < 21; j++) {
      const angle = seed(0, TAU);
      a.ball(
        b,
        0.216 * Math.cos(angle),
        0.004,
        0.151 * Math.sin(angle),
        seed(0.001, 0.006),
        0.0026,
        0.0032,
        0xecbd68,
        0,
      );
    }
  }
  return b;
}
function basket(a: Atelier, g: Root, x: number, y: number, z: number, ry: number, c = 0xa46334) {
  const p = group(g, x, y, z, ry);
  for (let i = 0; i < 6; i++)
    a.ring(p, 0, 0.028 + i * 0.034, 0, 0.224 + 0.006 * i, 0.021, i % 2 ? c : tint(c, 0.87), H, 0, 20);
  a.cyl(p, 0, 0.04, 0, 0.221, 0.042, edge, 22);
  for (let i = 0; i < 16; i++) {
    const t = (i / 16) * TAU;
    a.beam(
      p,
      [0.217 * Math.cos(t), 0.019, 0.219 * Math.sin(t)],
      [0.258 * Math.cos(t), 0.212, 0.258 * Math.sin(t)],
      0.012,
      0xc99354,
    );
  }
  a.wire(
    p,
    [
      [-0.247, 0.182, 0],
      [-0.184, 0.387, 0],
      [0, 0.481, 0],
      [0.191, 0.401, 0],
      [0.25, 0.182, 0],
    ],
    0.018,
    c,
  );
  return p;
}
function bakery(s: Stage, r: Rng, later: boolean) {
  const { a, set: g } = s;
  const shop = house(s, g, -0.717, -8.25, 8.739, 3, 0, r, 0xda8460, true);
  a.box(shop, 0, 1.51, 0.114, 8.256, 3.019, 0.21, 0x85482d);
  a.box(shop, -0.536, 1.405, 0.234, 5.397, 2.533, 0.09, 0x362620);
  doorway(a, shop, 3.035, 0.199, 0x305249, 1.316, 2.695);
  a.label(shop, 3.034, 1.791, 0.523, 0.864, 0.246, later ? 'APERTO' : 'CHIUSO', ivory, ink).rotation.z = 0.053;
  for (const k of [-1, 1]) {
    a.box(shop, -0.526 + k * 2.568, 1.416, 0.383, 0.166, 2.651, 0.23, oak);
    a.box(shop, -0.523 + k * 2.551, 1.521, 0.525, 0.079, 2.839, 0.072, 0xe6a45e);
  }
  for (const Y of [0.882, 1.479, 2.079]) {
    a.box(shop, -0.543, Y, 0.427, 4.995, 0.076, 0.326, wood);
    for (let i = 0; i < 8; i++) {
      const X = -2.736 + i * 0.626;
      if (later) loaf(a, shop, X, Y + 0.029, 0.441, r(-0.419, 0.419));
      else if (i % 3 === 0 && i !== 3) a.cyl(shop, X, Y + 0.216, 0.43, 0.115, 0.382, i % 2 ? 0xa64e36 : 0xb88257, 11);
      else if (i % 2 === 0) cup(a, shop, X, Y + 0.036, 0.449, ivory, 0.084);
    }
  }
  awning(a, shop, -0.54, 3.367, 0.101, 6.178, later ? '#348578' : '#b73521');
  a.box(shop, -0.537, 3.485, 0.201, 6.711, 0.732, 0.194, edge);
  a.label(shop, -0.537, 3.477, 0.307, 6.605, 0.616, 'F O R N O    •    F E R R O', ivory, '#662c1c');
  for (const k of [-1, 1]) hanging(s, shop, -0.54 + k * 1.93, 2.359, 1.043, 0.621, k === -1);
  const bench = desk(a, g, -1.301, -6.037, 5.527, 1.064, 0.856);
  a.box(bench, 0, 0.415, 0, 5.38, 0.8, 0.932, 0x79391f);
  for (let i = 0; i < 18; i++)
    a.box(bench, -2.523 + i * 0.297, 0.438, 0.482, 0.282, 0.747, 0.06, tint(wood, r(0.859, 1.146)));
  a.box(bench, 0, 0.076, 0.512, 5.42, 0.099, 0.063, edge);
  a.label(bench, 0, 0.431, 0.531, 1.844, 0.422, 'P A N E', ivory, '#723622');
  a.box(bench, -0.191, 0.869, 0.11, 1.453, 0.016, 0.773, 0xf2cc91);
  for (let j = 0; j < 7; j++) a.box(bench, -0.687 + 0.129 * j, 0.88, 0.11, 0.027, 0.007, 0.768, 0xb64d2e);
  basket(a, bench, -1.941, 0.861, -0.133, 0.371);
  loaf(a, bench, -0.564, 0.882, 0.103, -0.301);
  loaf(a, bench, -0.111, 0.882, 0.09, 0.204, 0xbb6624);
  cup(a, bench, 0.898, 0.861, -0.103, 0xffcf8a);
  if (later) {
    for (let i = 0; i < 4; i++) loaf(a, bench, 1.33 + i * 0.32, 0.861, 0.132, 1.29);
    for (let i = 0; i < 3; i++) loaf(a, bench, -1.991 + i * 0.046, 0.966 + i * 0.056, -0.12, i * 0.73);
  } else {
    papers(a, bench, 1.938, 0.862, 0.031, 0.113, 0.061);
    paper(a, bench, 1.527, 0.863, 0.232, -0.14, 'TESSERA');
    a.box(bench, 1.461, 0.91, -0.139, 0.28, 0.098, 0.212, 0x874329);
    a.cyl(bench, 1.426, 1.011, -0.11, 0.037, 0.091, 0x43241e, 10);
    a.ball(bench, 1.426, 1.08, -0.11, 0.061, 0.049, 0.061, 0x412624);
  }
  s.block(-1.301, -6.431, 5.625, 2.301);
  const who = actor(s, 'lidia', -1.144, -6.924, 0.025);
  s.spot('lidia', 'Lidia Ferro', who.eye, 0.376, 3.88, {
    from: [-0.602, 1.529, -5.514],
    to: [-1.257, 1.36, -6.906],
    fov: 36,
  });
  s.views.lidia2 = { from: [-2.161, 1.601, -5.018], to: [-0.937, 1.315, -6.924], fov: 35 };
  s.views.loaf = { from: [-1.329, 1.329, -5.269], to: [-1.925, 0.975, -6.071], fov: 38 };
  if (!later)
    s.spot('ration', 'Bread coupons', [0.484, 1.012, -5.851], 0.426, 2.734, {
      from: [0.813, 1.517, -5.112],
      to: [0.418, 0.891, -5.952],
      fov: 36,
    });
  pot(a, g, 1.799, 0, -6.484, r, 1.573);
  pot(a, g, -4.465, 0, -6.024, r, 1.798);
  s.block(1.799, -6.484, 0.523, 0.513);
  s.block(-4.465, -6.024, 0.582, 0.612);
  s.block(-1.203, -7.662, 8.218, 0.524);
  if (!later) {
    const t = desk(a, g, -5.332, -3.024, 2.872, 1.266, 0.834, 0.11);
    s.block(-5.332, -3.024, 3.031, 1.547);
    for (let i = 0; i < 4; i++) {
      const X = -1.047 + 0.69 * i;
      basket(a, t, X, 0.836, 0.001, -0.137 + i * 0.054);
      a.label(t, X, 0.762, 0.641, 0.491, 0.126, ['I', 'II', 'III', 'IV'][i], ivory, edge);
    }
    a.wire(
      t,
      [
        [-1.28, 0.867, 0.479],
        [-0.164, 0.85, 0.426],
        [1.281, 0.882, 0.437],
      ],
      0.023,
      0xc8a563,
    );
    a.label(t, 0, 0.486, 0.143, 1.273, 0.274, 'R I T I R O', teal, ivory);
    s.spot('baskets', 'Four empty baskets', [-5.332, 1.112, -3.024], 0.873, 3.295, {
      from: [-4.726, 1.395, -1.417],
      to: [-5.399, 1.006, -3.132],
      fov: 51,
    });
  }
}
function queue(s: Stage, later: boolean, r: Rng) {
  const { a, set: g } = s;
  const p = group(g, 3.99, 0, -2.226, -0.531);
  const t = desk(a, p, 0, 0, 2.643, 1.11, 0.842);
  s.block(3.99, -2.226, 2.64, 1.924);
  if (!later) {
    a.box(t, 0, 0.781, 0.567, 1.258, 0.199, 0.051, edge);
    a.label(t, 0, 0.784, 0.596, 1.213, 0.164, 'R A D I O   /   1', vermilion, ivory);
    mic(a, t, 0, 0.844, -0.251, 0.182);
    const bell = group(t, 0.889, 0.846, 0.09);
    a.cyl(bell, 0, 0.028, 0, 0.121, 0.056, ink, 17);
    a.oval(bell, 0, 0.082, 0, 0.103, 0.08, 0.102, brass, 18);
    a.cyl(bell, 0, 0.168, 0, 0.012, 0.065, iron, 9);
    a.cyl(bell, 0, 0.202, 0, 0.043, 0.012, nickel, 12);
    const heel = loose(group(t, -0.845, 0.899, 0.027));
    a.box(heel, 0, 0, 0, 0.428, 0.114, 0.362, 0xa86334);
    const coin = loose(group(t, -0.575, 0.871, 0.336));
    a.cyl(coin, 0, 0, 0, 0.073, 0.016, brass, 22);
    a.ring(coin, 0, 0.01, 0, 0.061, 0.003, 0xe7bc63, H, 0, 20);
    const tray = loose(group(t, 0.398, 0.905, 0.213));
    s.tick((t) => {
      const hit = s.strike(0),
        glint = s.strike(1);
      heel.position.y = 0.899 + 0.101 * hit;
      heel.rotation.z = -hit * 0.38;
      coin.position.y = 0.871 + 0.157 * glint;
      coin.rotation.z = glint * 3.14;
      bell.rotation.z = 0.132 * s.strike(3) * Math.sin(t * 56);
      tray.position.y = 0.905 + 0.153 * s.strike(4);
    });
    a.cyl(t, -0.409, 0.9, 0.088, 0.12, 0.109, nickel, 17);
    a.cyl(t, -0.409, 0.953, 0.088, 0.107, 0.012, ink, 17);
    a.cyl(tray, 0, 0, 0, 0.162, 0.126, oak, 17);
    a.cyl(tray, 0, 0.067, 0, 0.158, 0.014, ivory, 17);
    a.box(t, 0.951, 0.917, -0.257, 0.372, 0.16, 0.328, ink);
    a.ball(t, 0.951, 1.028, -0.257, 0.058, 0.054, 0.048, a.light(0xff5634));
    a.wire(
      t,
      [
        [0.508, 0.858, -0.49],
        [0.572, 0.858, -0.404],
        [0.623, 0.882, -0.238],
        [0.774, 0.909, -0.26],
      ],
      0.011,
      ink,
    );
    paper(a, t, -0.551, 0.844, -0.271, 0.112, 'EFFETTI');
    s.spot('queue', 'Effects table', [3.948, 1.151, -2.197], 0.734, 3.412, {
      from: [3.098, 1.566, -0.881],
      to: [4.045, 1.083, -2.36],
      fov: 47,
    });
    s.views.bell = { from: [4.153, 1.241, -1.155], to: [4.662, 0.998, -1.768], fov: 36 };
  } else {
    receiver(s, t, 0, 0.843, -0.11);
    moka(a, t, -0.937, 0.846, 0.033);
    cup(a, t, -0.669, 0.846, 0.108);
    const deck = turntable(s, t, 0, 1.423, -0.111, '#276d73');
    deck.scale.set(0.963, 0.485, 0.738);
    const lid = group(t, 0, 1.509, -0.323);
    lid.rotation.x = -0.24;
    a.box(lid, 0, 0.198, 0, 1.015, 0.416, 0.043, oak);
    a.box(lid, 0, 0.199, 0.026, 0.925, 0.357, 0.028, edge);
    a.box(lid, 0, 0.199, 0.046, 0.863, 0.311, 0.021, 0x985e31);
    a.label(lid, 0, 0.194, 0.06, 0.402, 0.094, 'RADIOLA', edge, ivory, 0, true, false);
    const packet = group(t, 0.853, 0.85, 0.063, -0.183);
    a.box(packet, 0, 0.008, 0, 0.476, 0.017, 0.427, 0xcb9962);
    a.box(packet, 0, 0.023, 0, 0.439, 0.018, 0.4, 0xe3c389);
    a.plane(
      packet,
      0,
      0.034,
      0,
      0.372,
      0.223,
      a.graphic('ada-envelope', 460, 273, (c, w, h) => {
        c.fillStyle = '#efe6c9';
        c.fillRect(0, 0, w, h);
        print(c, 'Signorina', 56, 87, 27, edge, 'Source Serif 4', 400, 'left');
        print(c, 'Ada Serra', w * 0.45, 143, 54, edge, 'Source Serif 4', 400);
        print(c, 'SAN VERO   /   COMO', w * 0.517, 212, 24, ink);
        c.fillStyle = '#d86a48';
        c.fillRect(367, 14, 77, 96);
        swallow(c, 408, 61, 37, ivory);
        c.strokeStyle = ink;
        c.lineWidth = 4;
        c.beginPath();
        c.arc(359, 78, 58, 0, TAU);
        c.stroke();
        for (let j = 0; j < 4; j++) line(c, 329, 56 + j * 13, 451, 56 + j * 13, ink, 2);
        patina(c, w, h);
      }),
      0,
      -H,
    );
    a.box(packet, -0.154, 0.041, 0, 0.004, 0.006, 0.42, 0x35687c);
    const button = group(t, -0.486, 0.852, 0.302, 0.198);
    a.cyl(button, 0, 0, 0, 0.035, 0.01, 0x3278a3, 23);
    a.ring(button, 0, 0.006, 0, 0.03, 0.003, 0x70b6be, H);
    for (const k of [-1, 1])
      for (const j of [-1, 1]) a.cyl(button, 0.008 * k, 0.006, 0.008 * j, 0.003, 0.003, ink, 7);
    function local(x: number, y: number, z: number) {
      return V(x, y, z)
        .applyAxisAngle(V(0, 1, 0), p.rotation.y)
        .add(p.position)
        .toArray() as XYZ;
    }
    s.views.enclosure = { from: local(0.718, 1.341, 0.579), to: local(0.849, 0.855, 0.025), fov: 38 };
    s.views.playback = { from: local(-0.47, 1.993, 0.618), to: local(0.018, 1.525, -0.096), fov: 32 };
    s.views.button = { from: local(-0.336, 1.029, 0.54), to: local(-0.486, 0.852, 0.302), fov: 31 };

    s.spot('letter', 'The post', [4.55, 1.046, -1.717], 0.492, 2.812, {
      from: [4.025, 1.477, -0.807],
      to: [4.577, 0.946, -1.807],
      fov: 36,
    });
    s.views.letter = s.views.enclosure;
    s.spot('last', 'Table radio', [4.019, 1.256, -2.328], 0.518, 3.216, {
      from: [3.333, 1.294, -1.296],
      to: [4.014, 1.156, -2.257],
      fov: 43,
    });
  }
  for (let i = 0; i < 4; i++) {
    const st = stool(a, g, 5.84 + i * 0.317, -4.481 + i * 1.335, -0.887 + r(-0.48, 0.14), true);
    if (!later) {
      a.label(st, 0, 0.828, -0.113, 0.394, 0.174, ['01', '04', '08', '12'][i], ivory, edge);
      for (const k of [-1, 1]) {
        a.oval(st, 0.113 * k, 0.585, -0.014, 0.078, 0.069, 0.154, 0x362824, 12);
        a.cyl(st, 0.107 * k, 0.675, -0.069, 0.065, 0.139, 0x422f23, 12, 0.075);
      }
    }
    s.block(st.position.x, st.position.z, 0.562, 0.59);
  }
  if (!later)
    s.spot('chairs', 'The audience', [6.218, 0.897, -3.191], 0.651, 3.58, {
      from: [5.153, 1.507, -2.288],
      to: [6.039, 0.829, -3.42],
      fov: 41,
    });
}
function spring(s: Stage, p: Root, x: number, z: number) {
  const { a } = s,
    g = group(p, x, 0, z);
  for (const [Y, R, h, c] of [
    [0.077, 1.317, 0.154, 0x95745b],
    [0.24, 1.152, 0.237, 0xb5a490],
    [0.402, 1.191, 0.143, 0xddb392],
    [0.485, 1.072, 0.03, 0x477370],
  ]) {
    a.cyl(g, 0, Y, 0, R, h, c, 12);
  }
  a.ring(g, 0, 0.509, 0, 1.14, 0.074, 0xd3b183, H, 0, 12);
  a.cyl(g, 0, 1.279, 0, 0.197, 1.59, 0x938776, 8, 0.296);
  a.cyl(g, 0, 1.896, 0, 0.348, 0.18, 0xcba778, 8, 0.294);
  a.ball(g, 0, 2.137, 0, 0.24, 0.343, 0.24, 0xb79866);
  for (let j = 0; j < 4; j++) {
    const p = group(g, 0, 0, 0, j * H);
    a.oval(p, 0, 1.433, 0.236, 0.13, 0.149, 0.143, brass);
    a.beam(p, [0, 1.413, 0.31], [0, 1.371, 0.459], 0.03, iron);
    a.wire(
      p,
      [
        [0, 1.377, 0.456],
        [0, 1.298, 0.606],
        [0, 1.042, 0.711],
        [0, 0.522, 0.821],
      ],
      0.014,
      a.glass(0xa6e8df, 0.599),
    );
    const ring = loose(group(p, 0, 0.51, 0.821));
    a.ring(ring, 0, 0, 0, 0.114, 0.006, 0xabdbbc, H);
    s.tick((t) => ring.scale.setScalar(0.862 + 0.29 * Math.sin(t * 5.442 + j)));
  }
  a.stain(g, 0, 0, 0, 3.87, 3.87, 0.738);
  s.block(x, z, 2.27, 2.27, 0.316);
  s.spot('spring', 'Drinking fountain', [x, 1.287, z], 0.581, 3.419, {
    from: [x + 1.316, 1.36, z + 1.411],
    to: [x, 1.123, z + 0.356],
    fov: 43,
  });
}
function buildings(s: Stage, r: Rng, later: boolean) {
  const { set: g, far, a } = s;
  paving(a, g, 0, 0, 18.86, 17.796, r, 0xb38b6d);
  const wall = house(s, g, -9.097, 1.563, 7.44, 2, H, r, 0xc59460);
  house(s, g, -9.094, -5.282, 6.25, 3, H, r, 0xa36842);
  house(s, g, -6.678, 8.362, 5.071, 2, PI, r, 0xc2774b);
  const passageWest = group(g, -9.173, 0, 6.943, H);
  a.box(passageWest, 0, 0.604, 0, 3.719, 1.249, 0.476, 0xca8c63);
  a.box(passageWest, 0, 1.281, 0, 3.845, 0.128, 0.554, 0xf5c38b);
  const garden = seeded(1914);
  tree(a, far, -12, 0.18, 6.875, 5.93, garden, 0x697f40);
  cypress(a, far, -9.88, -1, 5.971, 7.143, garden);
  a.box(g, 7.3, 0.57, 8.275, 4.291, 1.246, 0.366, 0xb88561);
  a.box(g, 7.3, 1.242, 8.275, 4.415, 0.136, 0.484, 0xd18c71);
  cypress(a, far, 6.671, -0.82, 9.214, 7.27, garden);
  cypress(a, far, 8.237, -0.81, 10.26, 9.215, garden);
  const rail = house(s, g, 0.717, 8.751, 9.744, 2, PI, r, 0x99926a, true);
  a.box(rail, 0, 1.491, 0.121, 7.439, 2.993, 0.283, 0x1e2929);
  a.box(rail, 0, 2.947, 1.199, 8.55, 0.18, 2.727, iron);
  for (const X of [-3.61, 3.61]) {
    a.box(rail, X, 1.476, 2.41, 0.18, 2.941, 0.213, iron);
    a.bar(rail, [X, 2.16, 2.42], [X, 2.923, 1.578], 0.14, 0.14, iron);
  }
  a.label(rail, 0, 3.342, 2.394, 6.602, 0.564, 'F U N I V I A     •     S A N    V E R O', teal, ivory);
  const car = group(g, 0.701, -0.026, 6.997, H);
  tram(s, car, false);
  s.block(0.701, 7.328, 8.735, 2.127);
  if (!later) s.spot('back', 'Upper station', [0.619, 1.328, 5.681], 0.951, 3.43);
  const board = group(wall, 1.364, 0, 0.371);
  a.box(board, 0, 1.526, 0.022, 2.542, 1.744, 0.148, edge);
  a.box(board, 0, 1.517, 0.099, 2.431, 1.647, 0.088, 0x9f7349);
  for (let i = 0; i < 3; i++)
    poster(
      a,
      board,
      -0.73 + 0.738 * i,
      1.53,
      0.152,
      0.656,
      1.153,
      later ? (['milk', 'tour', 'train'] as const)[i] : (['order', 'ration', 'mic'] as const)[i],
    ).rotation.z = 0.032 * Math.cos(i * 2);
  a.label(board, 0, 2.494, 0.154, 2.43, 0.259, 'M U N I C I P I O', teal, ivory);
  s.spot('board', later ? 'Town notices' : 'Municipal board', [-8.542, 1.602, 0.221], 0.882, 3.321, {
    from: [-6.948, 1.583, 0.717],
    to: [-8.51, 1.557, 0.126],
    fov: 48,
  });
  bicycle(a, g, -8.054, 2.712, H);
  s.block(-8.071, 2.705, 0.412, 1.955);
  if (!later) {
    rubble(a, g, -7.506, -5.83, 1.289, r);
    s.block(-7.529, -5.83, 2.719, 2.424);
    a.box(g, -7.366, 1.734, -8.12, 3.642, 3.591, 0.431, 0x795044);
    a.box(g, -8.339, 4.083, -8.138, 1.588, 3.61, 0.468, 0x935e46);
    for (let i = 0; i < 18; i++)
      a.box(g, r(-8.953, -5.571), r(3.499, 4.285), -8.12, 0.403, r(0.28, 1.895), 0.53, 0x815439);
    a.bar(g, [-8.421, 6.685, -8.021], [-5.579, 3.864, -7.139], 0.191, 0.275, edge);
    chimneySmoke(s, far, -7.561, 3.643, -10.045, 1.538, true);
    house(s, far, -8.521, -16, 8.557, 2, 0.268, r);
  } else house(s, g, -7.344, -8.153, 4.363, 2, 0, r, 0xdbb378);
  bellTower(s, far, -12.743, 0, -10.681, 21);
  const passage = portico(a, g, 8.616, 1.563, 3.855, 4.003, 2.57, -H, 0xb86946, plaster);
  a.box(passage, 0, 6.109, -1.285, 4.441, 3.178, 2.571, 0xdb965e);
  a.label(passage, 0, 4.399, 0.131, 3.006, 0.508, later ? 'L A G O   →' : 'M O L O   →', teal, ivory);
  shutter(s, passage, 0, 6.126, 0.067, r, 1.3, 1.859, true);
  hanging(s, passage, 0, 3.394, -1.168, 0.576);
  paving(a, passage, 0, -3.04, 4.147, 6.079, r);
  distantHouse(s, far, 24, 0, 1.024, r, 1.481);
  tree(a, far, 18.902, 0, 2.121, 5.392, r);
  a.box(far, 17, -0.41, 1.189, 14.4, 0.781, 8.971, 0x977965);
  a.box(g, 6.12, 0.446, -8.179, 5.641, 0.92, 0.379, 0xa26642);
  a.box(g, 6.12, 0.927, -8.179, 5.81, 0.16, 0.512, 0xe29d6c);
  railing(a, g, 6.057, -8.188, 5.796, 0, 0.487).position.y = 1.006;
  for (let i = 0; i < 5; i++) cypress(a, far, 3.8 + i * 1.22, -2.337, -9.19 - i * 0.48, r(6, 10), r);
  house(s, far, 6.716, -17.451, 5.827, 2, -0.188, r);
  const corner = house(s, g, 8.859, -4.335, 7.813, 2, -H, r, 0xe4b071);
  house(s, g, 8.862, 6.453, 5.696, 3, -H, r, 0xc2724a);
  poster(a, corner, -2.752, 1.565, 0.362, 0.986, 1.461, 'milk', 0);
  s.spot('pierGate', later ? 'Lakeside arcade' : 'Walk to the quay', [9.081, 1.387, 1.569], 1.441, 4.726, {
    from: [6.528, 1.57, 1.782],
    to: [11.451, 1.688, 1.563],
    fov: 49,
  });
  const green = group(g, -5.106, 0, 5.279);
  a.cyl(green, 0, 0.229, 0, 1.116, 0.467, 0xd5996f, 12);
  a.cyl(green, 0, 0.483, 0, 0.94, 0.057, 0x543d2f, 12);
  tree(a, green, 0, 0.457, 0, 6.348, r, 0x808130, true);
  s.block(-5.106, 5.279, 2.09, 2.09);
  for (let i = 0; i < 8; i++) cypress(a, far, r(-16, 3), 0, r(-16, -11), r(9, 14), r);
  bicycle(a, g, 6.593, -7.388, 0.296);
  s.block(6.593, -7.388, 1.984, 0.611);
  for (const [X, Z] of [
    [-7.727, 3.989],
    [7.126, 4.362],
    [4.863, -5.826],
  ]) {
    lamps(s, g, X, Z, !later, true);
    s.block(X, Z, 0.376, 0.376);
  }
  speaker(a, g, -4.841, 1.296, 1.37);
  s.block(-4.841, 1.296, 0.274, 0.274);
  a.wire(
    g,
    [
      [-9.13, 5.056, 0.778],
      [-7.403, 4.106, 1.134],
      [-4.846, 4.077, 1.296],
      [2.811, 3.729, 0.017],
      [8.892, 4.49, -1.023],
    ],
    0.014,
    ink,
  );
  laundry(s, g, [-8.976, 7.843, -1.842], [-1.849, 7.633, -8.161], r, 8);
  laundry(s, g, [3.094, 7.322, -8.181], [8.718, 5.294, -2.83], r, 8);
  if (later) laundry(s, g, [8.725, 7.223, 5.142], [-8.539, 5.66, 4.629], r, 17);
  for (let j = 0; j < 149; j++) {
    const X = r(-8, 8),
      Z = r(-6, 7);
    a.ball(g, X, 0.014, Z, 0.032, 0.006, 0.025, pick(r, [0xe7a77e, 0xc78c44, 0xa57837, 0xffcba6]), 0).rotation.y = r(
      -3,
      3,
    );
  }
}
export function square(later = false, dawn = false) {
  const s = new Stage(later ? 'return' : 'square', dawn ? 'rose' : undefined),
    r = seeded(161);
  background(s, -4.5, false);
  s.sun.position.set(later ? 13 : 24, later ? 28 : 17, later ? 14 : 7);
  s.sun.intensity = later ? 3.264 : dawn ? 2.846 : 5.12;
  if (dawn) s.sun.position.set(-20, 11, 16);
  s.path(-8.067, -7.526, 8.015, 7.532);
  s.path(7.43, 0.138, 9.74, 2.962);
  buildings(s, r, later);
  bakery(s, r, later);
  queue(s, later, r);
  spring(s, s.set, -2.673, 1.948);
  flock(s, -4.626, 11.754, -12.281, 14, 0.69);
  motes(s, s.set, 1.031, 2.494, -3.832, [5.838, 3.063, 4.297], 134);
  s.a.bulb(s.set, -0.731, 2.172, -5.396, 0xffcb94, 2.773, 3.12);
  s.a.bulb(s.set, 3.739, 2.381, -2.684, 0xffbf73, 2.097, 3.526);
  if (later) after(s);
  s.spawn = { from: [1.248, 1.585, 5.19], to: [-0.668, 1.626, -5.374], fov: 62 };
  s.views = {
    ...s.views,
    square: { from: [5.736, 1.36, 3.515], to: [-1.356, 1.968, -4.21], fov: 57 },
    oven: { from: [3.041, 1.514, -1.397], to: [-1.683, 1.537, -6.684], fov: 44 },
    sky: later
      ? { from: [-0.619, 1.577, 3.766], to: [2.777, 6.93, -3.591], fov: 66 }
      : { from: [-0.619, 1.577, 2.539], to: [1.253, 6.322, -7.905], fov: 64 },
    bread: { from: [0.096, 1.157, -4.525], to: [-1.203, 0.932, -5.973], fov: 34 },
    station: { from: [-1.381, 1.357, 0.5], to: [0.694, 1.374, 6.839], fov: 49 },
  };
  return s;
}
