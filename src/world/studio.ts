import { H, PI, seeded } from '../math';
import {
  Atelier,
  brass,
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
} from './atelier';
import { background, steamer, town } from './coast';
import { actor } from './company';
import {
  clock,
  cup,
  desk,
  edge,
  hanging,
  iron,
  knobs,
  lamp,
  moka,
  oak,
  paper,
  papers,
  poster,
  shelf,
  stocks,
  stool,
  teal,
  valise,
} from './props';
import { horn, mic, mixer, patchbay, phone, receiver, record, turntable } from './radio';
import { Stage } from './stage';
import { cable, runningGear, tram } from './tram';
import { cypress, flock, motes, pine } from './valley';

function panelling(a: Atelier, g: Root, x: number, z: number, w: number, h: number, ry: number) {
  const p = group(g, x, 0, z, ry);
  a.box(p, 0, h / 2, -0.102, w, h, 0.204, 0xc19765);
  a.box(p, 0, 0.667, 0.027, w, 1.336, 0.08, 0x345551);
  a.box(p, 0, 0.107, 0.079, w, 0.215, 0.11, edge);
  a.box(p, 0, 1.39, 0.071, w, 0.132, 0.136, oak);
  a.box(p, 0, 1.311, 0.092, w, 0.023, 0.079, brass);
  const N = Math.ceil(w / 0.525),
    dx = w / N;
  for (let i = 0; i < N; i++) {
    const X = -w / 2 + dx * (i + 0.5);
    a.box(p, X, 0.747, 0.081, dx * 0.828, 1.017, 0.041, 0x203934);
    a.box(p, X, 0.747, 0.104, dx * 0.75, 0.961, 0.03, 0x36554b);
  }
  a.box(p, 0, h - 0.108, 0.02, w, 0.216, 0.257, edge);
  a.box(p, 0, h - 0.232, 0.02, w, 0.073, 0.172, oak);
}
function wallWindow(a: Atelier, g: Root, x: number, y: number, z: number, w: number, h: number, n: number) {
  const p = group(g, x, y, z);
  for (const k of [-1, 1]) {
    a.box(p, 0, (h / 2) * k, 0, w + 0.18, 0.13, 0.21, edge);
    a.box(p, 0, (h / 2) * k, 0.098, w + 0.33, 0.076, 0.212, oak);
    a.box(p, (w / 2) * k, 0, 0, 0.163, h, 0.21, edge);
    a.box(p, (w / 2) * k, 0, 0.131, 0.078, h, 0.104, oak);
  }
  for (let i = 1; i < n; i++) {
    const X = (i / n - 0.5) * w;
    a.box(p, X, 0, 0, i === n / 2 ? 0.126 : 0.065, h, 0.094, edge);
    a.box(p, X, 0, 0.03, 0.044, h, 0.078, 0x9e5931);
  }
  a.box(p, 0, h * 0.258, 0, w, 0.061, 0.132, edge);
  a.box(p, 0, -h * 0.334, 0, w, 0.043, 0.125, edge);
  for (let i = 0; i < n; i++) {
    const X = ((i + 0.5) / n - 0.5) * w;
    const c = a.glass(i % 3 ? 0xffdd9b : 0x9ad5cc, i % 2 ? 0.055 : 0.045);
    a.plane(p, X, 0, 0, w / n - 0.022, h, c);
  }
}
function rug(a: Atelier, g: Root) {
  const m = a.graphic('rug', 1024, 674, (c, w, h) => {
    c.fillStyle = '#752b1f';
    c.fillRect(0, 0, w, h);
    for (const [d, col, k] of [
      [14, '#dc9d68', 6],
      [39, '#1e4040', 37],
      [69, '#d2853f', 6],
      [88, '#2d3932', 8],
    ] as const) {
      c.strokeStyle = col;
      c.lineWidth = k;
      c.strokeRect(d, d, w - 2 * d, h - 2 * d);
    }
    function diamond(x: number, y: number, d: number, col: string) {
      c.save();
      c.translate(x, y);
      c.rotate(PI / 4);
      c.fillStyle = col;
      c.fillRect(-d / 2, -d / 2, d, d);
      c.restore();
    }
    for (let i = 0; i < 20; i++) for (const Y of [39, h - 39]) diamond(54 + i * 48.2, Y, 15, '#d98d51');
    for (let j = 0; j < 12; j++) for (const X of [39, w - 39]) diamond(X, 75 + j * 47.6, 15, '#d98d51');
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 3; j++) {
        const X = 188 + i * 162,
          Y = 175 + j * 162;
        for (const [d, col] of [
          [103, '#b15533'],
          [86, '#da9f53'],
          [74, '#71211d'],
          [56, '#244240'],
          [41, '#152829'],
          [25, '#d3a76a'],
        ] as const) {
          diamond(X, Y, d, col);
        }
      }
    for (let i = 0; i < h; i += 3) line(c, 0, i, w, i, '#29132a28', 1);
    patina(c, w, h, 52000);
  });
  const p = group(g, -0.06, 0.009, 0.408, -0.023);
  a.plane(p, 0, 0, 0, 5.51, 3.713, m, 0, -H);
  for (let i = 0; i < 54; i++)
    for (const k of [-1, 1]) a.box(p, k * 2.813, 0, (i - 26.5) * 0.068, 0.15, 0.008, 0.031, 0xc1996c);
}
function room(s: Stage) {
  const { set: g, a } = s,
    r = seeded(191);
  const w = 11.6,
    h = 4.14,
    d = 9.6;
  a.box(g, 0, -0.238, 0, w, 0.391, d, edge);
  a.box(g, 0, h + 0.062, 0, w, 0.15, d, 0x694331);
  for (let i = 0; i < 38; i++) {
    const z = ((i + 0.5) * d) / 38 - 4.8;
    const off = r(-1.06, 1.06);
    for (const [X, W] of [
      [-4.33 + off / 2, 2.94 + off],
      [off, 5.72],
      [4.33 + off / 2, 2.94 - off],
    ]) {
      const c = tint(0x995433, r(0.71, 1.18));
      a.box(g, X, -0.043, z, W - 0.007, 0.086, d / 38 - 0.005, c);
      for (const k of [-1, 1])
        for (const j of [-1, 1]) a.cyl(g, X + k * (W / 2 - 0.055), 0.001, z + j * 0.061, 0.007, 0.003, 0x342119, 6);
      if (r() > 0.3) a.box(g, X, 0.0005, z + r(-0.06, 0.06), W * r(0.3, 0.96), 0.001, 0.008, tint(c, 0.73));
    }
  }
  for (let j = -3; j <= 3; j++) a.box(g, 0, h - 0.137, j * 1.472, w, 0.248, 0.18, edge);
  for (const k of [-1, 1]) a.box(g, 3.396 * k, h - 0.251, 0, 0.229, 0.323, d, oak);
  panelling(a, g, -5.8, 0, d, h, H);
  panelling(a, g, 0, 4.8, w, h, PI);
  for (const k of [-1, 1]) {
    panelling(a, g, 4.76 * k, -4.8, 2.08, h, 0);
    panelling(a, g, 5.8, k * 3.23, 3.17, h, -H);
  }
  a.box(g, 5.88, 3.561, 0, 0.227, 1.16, 3.4, 0xbf905f);
  for (const k of [-1, 1]) a.box(g, 5.796, 1.514, k * 1.639, 0.32, 3.06, 0.218, edge);
  a.box(g, 5.798, 3.026, 0, 0.362, 0.241, 3.56, edge);
  a.label(g, 5.639, 3.404, 0, 2.21, 0.354, 'F U N I V I A    →', teal, ivory, -H);
  a.box(g, 0, 0.408, -4.834, 7.53, 0.843, 0.344, oak);
  a.box(g, 0, 3.952, -4.844, 7.49, 0.418, 0.308, 0x76452b);
  wallWindow(a, g, 0, 2.294, -4.762, 7.499, 2.9, 6);
  for (const k of [-1, 1]) {
    const p = group(g, k * 3.59, 0, -4.42);
    for (let i = 0; i < 9; i++) {
      const X = k * (i - 4) * 0.109;
      const col = i % 2 ? 0x733127 : 0x8e3927;
      a.loft(
        p,
        [
          [0.343 + r(-0.045, 0.051), 0.101, 0.103, X],
          [1.545, 0.05, 0.077, X * 0.411 + k * 0.26],
          [2.25, 0.066, 0.094, X * 0.628 + k * 0.189],
          [3.823, 0.098, 0.103, X],
          [3.965, 0.083, 0.086, X],
        ],
        col,
        9,
      );
    }
    a.box(p, k * 0.26, 1.59, 0, 0.576, 0.117, 0.211, brass);
    a.beam(p, [0, 3.883, 0.02], [0.84 * k, 3.883, 0.02], 0.041, brass);
  }
  a.beam(g, [-3.642, 3.873, -4.38], [3.641, 3.873, -4.38], 0.032, brass);
  rug(a, g);
  const back = group(g, 0, 0, 4.624, PI);
  a.box(back, 0, 1.34, 0, 1.538, 2.7, 0.139, edge);
  a.box(back, 0, 1.326, 0.083, 1.373, 2.59, 0.07, oak);
  a.box(back, 0, 1.79, 0.138, 1.06, 1.009, 0.057, 0x59716a);
  for (let i = -1; i < 2; i++) a.box(back, 0.338 * i, 1.79, 0.184, 0.023, 1.03, 0.041, edge);
  a.box(back, 0, 1.79, 0.172, 1.08, 0.026, 0.067, edge);
  a.label(back, 0, 1.591, 0.201, 0.61, 0.189, 'DIREZIONE', edge, ivory);
  a.ball(back, 0.526, 1.022, 0.134, 0.069, 0.069, 0.101, brass);
  for (const k of [-1, 1]) {
    const p = group(back, 1.037 * k, 0, 0.03);
    a.box(p, 0, 1.409, 0, 0.136, 2.83, 0.166, edge);
    a.box(p, 0, 2.45, 0.106, 0.183, 0.22, 0.077, brass);
    a.oval(p, 0, 2.469, 0.177, 0.088, 0.161, 0.075, a.light(0xffdb9b));
    a.halo(p, 0, 2.46, 0.267, 0.922, 0xff9454, 0.44);
  }
  clock(a, g, 0, 3.253, 4.548, 0.53, s.id === 'studio' ? 17 * 60 + 24 : 5 * 60 + 42, PI);
  shelf(a, g, 3.838, 4.379, 2.985, 2.913, 5, PI);
  shelf(a, g, -4.355, 4.384, 2.26, 2.602, 5, PI, true);
  valise(a, g, -4.661, 2.777, 4.322, 0.924, 0.439, 0.297, 0x5e4430, 3.018);
  poster(a, g, -2.246, 2.01, 4.661, 1.19, 1.682, 'mic', PI);
  poster(a, g, 1.703, 1.991, 4.672, 0.913, 1.28, 'order', PI).rotation.z = 0.046;
  poster(a, g, 5.671, 2.088, 2.933, 1.29, 1.85, 'tour', -H);
  poster(a, g, -5.67, 2.133, -3.993, 0.75, 1.136, 'train', H);
  for (const k of [-1, 1]) hanging(s, g, k * 3.033, 3.038, 1.242, 1.101, k === 1);
}
function equipment(s: Stage) {
  const { set: g, a } = s;
  const main = desk(a, g, -0.35, -2.384, 5.996, 1.342, 0.856, 0, 2);
  s.block(-0.35, -2.384, 6, 1.34);
  a.box(main, 0, 0.862, 0, 3.198, 0.011, 1.289, 0x36413b);
  mixer(s, main, 0, 0.87, 0.107);
  for (const k of [-1, 1]) turntable(s, main, k * 0.991, 0.87, 0.143, k === 1 ? vermilion : '#ebc58b');
  mic(a, main, -0.021, 0.87, -0.419, -0.054);
  lamp(s, main, -2.557, 0.854, -0.297, -0.28, true);
  phone(a, main, -2.057, 0.86, 0.297, -0.175, s);
  papers(a, main, -1.685, 0.86, -0.281, -0.06);
  paper(a, main, -1.544, 0.863, 0.405, 0.11);
  paper(a, main, 1.526, 0.876, 0.411, -0.161);
  cup(a, main, 1.735, 0.86, -0.076, 0xffce81, 0.069);
  receiver(s, main, 2.26, 0.86, -0.043, -0.19);
  record(a, main, 1.305, 0.874, -0.398, 0.167, 0xe5cc92);
  for (const k of [-1, 1])
    a.wire(
      main,
      [
        [k * 1.739, 0.025, -0.091],
        [k * 0.841, 0.018, -0.158],
        [k * 0.578, 0.05, -0.365],
        [k * 0.891, 0.391, -0.266],
        [k * 1.013, 0.718, -0.605],
        [k * 0.826, 0.824, -0.692],
        [k * 0.584, 0.893, -0.557],
      ],
      0.018,
      ink,
    );
  const sign = group(g, -0.356, 2.852, -4.155);
  a.box(sign, 0, 0, 0, 2.413, 0.536, 0.174, edge);
  a.box(sign, 0, 0, 0.019, 2.352, 0.494, 0.17, brass);
  a.plane(
    sign,
    0,
    0,
    0.106,
    2.287,
    0.422,
    a.graphic(
      'on-air',
      1036,
      192,
      (c, w, h) => {
        c.fillStyle = '#9c281e';
        c.fillRect(0, 0, w, h);
        swallow(c, 109, 91, 81, ivory);
        print(c, 'RADIO SAN VERO', 579, 91, 134, ivory);
        patina(c, w, h, 6412);
      },
      false,
    ),
  );
  for (const k of [-1, 1]) a.cyl(sign, k * 0.991, 0.765, 0, 0.014, 1.113, ink, 7);
  const signal = loose(group(main, 0.399, 0.899, -0.43));
  a.box(signal, 0, 0.066, 0, 0.381, 0.149, 0.124, edge);
  const lens = loose(group(signal));
  a.label(lens, 0, 0.066, 0.069, 0.349, 0.115, 'IN ONDA', '#ce301d', ivory, 0, false, false);
  a.halo(lens, 0, 0.073, 0.118, 0.854, 0xff3a14, 0.711);
  s.tick(() => {
    lens.visible = s.onAir;
  });
  const patch = patchbay(s, g, -5.273, -0.639, H);
  s.block(-5.087, -0.639, 1.243, 2.04);
  a.label(patch, 0, 2.587, 0.25, 1.42, 0.335, 'S I L E N Z I O', vermilion, ivory);
  stool(a, g, -3.801, -0.304, -0.36, false);
  s.block(-3.801, -0.304, 0.429, 0.435);
  for (let i = 0; i < 2; i++) {
    const p = group(g, -5.223, 0, i ? 1.287 : -2.726, H);
    a.box(p, 0, 1.325, 0, 1.275, 2.65, 0.785, ink);
    for (let j = 0; j < 6; j++) {
      const y = 0.32 + 0.401 * j;
      a.box(p, 0, y, 0.416, 1.215, 0.38, 0.066, j % 2 ? iron : teal);
      for (let k = 0; k < 6; k++) a.box(p, -0.257, y + 0.108 - k * 0.041, 0.453, 0.461, 0.016, 0.011, 0x161b1f);
      knobs(a, p, 0.134, y, 0.452, 0.076);
      knobs(a, p, 0.337, y, 0.452, 0.056);
      a.ball(p, 0.506, y, 0.465, 0.025, 0.025, 0.018, a.light(j % 2 ? 0xffb333 : 0xb34227));
    }
    s.block(-5.223, i ? 1.287 : -2.719, 1.075, 1.306);
  }
  shelf(a, g, 5.337, -3.195, 2.186, 2.354, 6, -H, true);
  s.block(5.337, -3.195, 0.745, 2.302);
  a.label(g, 5.012, 2.722, -3.195, 1.78, 0.332, 'D I S C O T E C A', ink, ivory, -H);
  a.label(g, 4.94, 1.566, -3.201, 0.674, 0.158, 'R I S A T E', vermilion, ivory, -H);
  const p = desk(a, g, 3.914, -3.803, 1.326, 0.836, 0.817, -0.26);
  s.block(3.914, -3.803, 1.477, 1.033);
  papers(a, p, -0.36, 0.826, -0.11, 0.22, 0.092);
  record(a, p, 0.262, 0.826, 0.027, 0.236, 0xe85634);
  lamp(s, p, 0.377, 0.817, -0.262, -0.46, true);
  const stack = group(p, -0.269, 0.843, 0.215);
  for (let j = 0; j < 5; j++) a.box(stack, 0, 0.016 * j, 0, 0.39, 0.017, 0.383, stocks[j], 0.126 * j);
  a.label(stack, 0, 0.079, 0, 0.307, 0.157, '1938', ink, ivory).rotation.x = -H;
  const coffee = desk(a, g, 4.491, 3.242, 1.52, 0.748, 0.746, PI, 0.75);
  s.block(4.491, 3.242, 1.57, 0.79);
  a.cyl(coffee, 0.274, 0.772, 0, 0.213, 0.057, ink, 19);
  moka(a, coffee, 0.27, 0.805, 0);
  cup(a, coffee, -0.132, 0.751, 0.053);
  cup(a, coffee, -0.369, 0.751, -0.17);
  stool(a, g, 3.293, 2.926, H, true);
  s.block(3.293, 2.926, 0.49, 0.5);
  a.stain(main, -2.157, 0.854, 0.086, 1.742, 0.757, 0.28);
}
function platform(s: Stage) {
  const { a, set: g } = s;
  a.box(g, 6.239, -0.241, 0, 2.435, 0.48, 6.41, 0x907860);
  for (let i = 0; i < 18; i++)
    a.box(g, 7.291, 0.005, 3.061 - 0.36 * i, 0.24, 0.012, 0.329, i % 2 ? 0xf9bd5c : 0x282e2d);
  for (const k of [-1, 1]) {
    for (let i = 0; i < 4; i++) a.cyl(g, 7.367, 0.526, k * (0.854 + i * 0.732), 0.033, 1.07, iron, 7);
    for (const y of [0.557, 1.012]) {
      a.beam(g, [7.367, y, k * 0.86], [7.367, y, k * 3.087], 0.042, iron);
      a.beam(g, [7.367, y, k * 3.087], [5.723, y, k * 3.087], 0.042, iron);
    }
  }
  const car = group(g, 8.981, 0.015, 0, PI);
  tram(s, car, true, s.id === 'morning');
  const tureen = loose(group(car, 0.07, 0.513, -1.332, 0.229));
  const silver = 0xd4d8c6;
  a.loft(
    tureen,
    [
      [0, 0.127, 0.097],
      [0.037, 0.142, 0.112],
      [0.068, 0.097, 0.083],
      [0.129, 0.224, 0.182],
      [0.189, 0.266, 0.202],
      [0.269, 0.278, 0.219],
      [0.28, 0.289, 0.227],
      [0.291, 0.253, 0.194],
    ],
    silver,
    32,
  );
  a.loft(
    tureen,
    [
      [0.281, 0.276, 0.219],
      [0.306, 0.254, 0.192],
      [0.333, 0.215, 0.176],
      [0.367, 0.137, 0.121],
      [0.384, 0.049, 0.041],
    ],
    0xbcc4be,
    32,
  );
  for (const [Y, R] of [
    [0.032, 0.137],
    [0.259, 0.278],
    [0.286, 0.279],
    [0.341, 0.197],
  ])
    a.ring(tureen, 0, Y, 0, R, 0.008, brass, H, 0, 26).scale.y *= 0.789;
  a.oval(tureen, 0, 0.406, 0, 0.037, 0.041, 0.035, brass);
  for (const k of [-1, 1]) a.ring(tureen, k * 0.285, 0.23, 0, 0.058, 0.012, brass).scale.x *= 1.24;
  a.label(tureen, 0, 0.198, 0.207, 0.167, 0.089, 'ORFEO', ink, ivory);
  s.tick(() => (tureen.visible = s.displayTureen));
  s.views.silver = { from: [8.671, 1.154, 0.248], to: [8.925, 0.761, 1.279], fov: 36 };
  const top = group(car, 0, 5.04, 0);
  runningGear(a, top);
  cable(a, top, -5.4, 6);
  const cableDown = group(car, 0, 5.04, 6);
  cableDown.rotation.x = 0.242;
  cable(a, cableDown, 0, 116);
  a.box(g, 8.183, 5.918, 0, 5.48, 0.33, 7.71, 0x293736);
  for (const k of [-1, 1]) a.box(g, 6.241, 2.787, k * 3.087, 0.23, 5.922, 0.25, iron);
  a.label(g, 7.112, 2.678, 0, 1.93, 0.334, 'D I S C E S A', teal, ivory, -H);
  a.box(g, 7.137, 2.67, 0, 0.034, 0.379, 2.03, edge);
  for (const k of [-1, 1]) a.cyl(g, 7.136, 4.282, k * 0.826, 0.021, 2.965, ink, 8);
  a.box(g, 7.891, 2.754, -3.002, 0.163, 5.514, 0.24, iron);
  horn(a, g, 7.778, 2.551, -2.796, -0.66);
  s.path(5, -1.305, 6.945, 1.305);
  s.path(6.13, -2.694, 7.076, 2.694);
  s.spot('tram', s.id === 'morning' ? 'Cabin 2' : 'Take the cable car', [7.914, 1.306, 0], 0.963, 3.68, {
    from: [5.133, 1.568, 0.813],
    to: [8.631, 1.521, -0.168],
    fov: 51,
  });
}
export function studio(morning = false) {
  const s = new Stage(morning ? 'morning' : 'studio'),
    { a } = s;
  const r = seeded(616);
  background(s, -10.51);
  town(s, s.far, 4, -10.5, -39, -0.184, 0.896);
  steamer(s, s.far, 14, -10.5, -19, 0.12);
  for (let i = 0; i < 36; i++) {
    const x = r(-29, -6.42),
      z = r(-16, 7);
    pine(a, s.far, x, -11, z, r(9, 18), r);
  }
  for (let i = 0; i < 19; i++) cypress(a, s.far, r(-13, 15), -11, r(-13, -7), r(6.5, 11.9), r);
  flock(s, -0.36, 3.731, -21, 10, 0.5);
  s.sun.position.set(morning ? -19 : 18, morning ? 12 : 16, -31);
  s.sun.intensity = morning ? 4.7 : 5.86;
  room(s);
  equipment(s);
  platform(s);
  a.bulb(s.set, -0.369, 2.349, -2.637, 0xffc575, 3.8, 4.2);
  a.bulb(s.set, -4.213, 2.178, -0.517, 0xffcd94, 2.36, 3.74);
  a.bulb(s.set, 0.72, 2.914, 2.728, 0xf5c383, 4.68, 5.31);
  motes(s, s.set, -0.321, 1.583, -2.563, [3.31, 1.981, 1.835], 166);
  s.path(-5.338, -4.32, 5.357, 4.361);
  s.block(3.847, 4.35, 3.21, 0.678);
  s.block(-4.33, 4.349, 2.39, 0.72);
  if (morning) {
    const who = actor(s, 'cavalli', -1.947, -0.582, 0.926);
    s.block(-1.947, -0.582, 0.659, 0.539);
    s.spot('cavalli', 'Aldo Cavalli', who.eye, 0.505, 3.407, {
      from: [-0.673, 1.616, 0.107],
      to: [-1.997, 1.473, -0.527],
      fov: 36,
    });
    s.views.cavalli2 = { from: [-1.381, 1.581, 0.98], to: [-2.139, 1.423, -0.593], fov: 34 };
    a.bulb(s.set, -0.669, 2.218, -0.381, 0xffd092, 2.283, 3.115);
    const files = group(s.set, -1.785, 0.882, -1.989);
    papers(a, files, 0, 0, 0, -0.153, 0.076);
    valise(a, s.set, -2.61, 0, -0.675, 0.654, 0.386, 0.216, 0x592925, -0.17);
    s.block(-2.61, -0.675, 0.696, 0.423);
    s.spot('bag', 'Leather case', [-2.609, 0.173, -0.675], 0.398, 2.602, {
      from: [-3.393, 1.014, 0.016],
      to: [-2.617, 0.136, -0.657],
      fov: 38,
    });
  }
  s.spawn = morning
    ? { from: [5.126, 1.588, 0.29], to: [-0.911, 1.423, -1.172], fov: 63 }
    : { from: [0.382, 1.588, 2.306], to: [-0.981, 1.327, -2.497], fov: 64 };
  s.spot('phone', 'Desk telephone', [-2.401, 1.145, -2.091], 0.38, 3.089, {
    from: [-1.96, 1.707, -1.026],
    to: [-2.389, 1.062, -2.176],
    fov: 38,
  });
  s.spot('receiver', 'Shortwave receiver', [1.911, 1.163, -2.434], 0.526, 3.115, {
    from: [1.403, 1.38, -1.065],
    to: [1.918, 1.177, -2.469],
    fov: 35,
  });
  s.spot('patch', 'Line exchange', [-4.802, 1.465, -0.618], 0.816, 3.21, {
    from: [-3.295, 1.544, -0.329],
    to: [-4.866, 1.389, -0.684],
    fov: 42,
  });
  s.spot('archive', 'Record library', [4.896, 1.569, -3.202], 0.788, 3.388, {
    from: [3.501, 1.548, -2.614],
    to: [5.031, 1.518, -3.261],
    fov: 42,
  });
  s.spot('console', 'Broadcast desk', [-0.372, 1.209, -2.449], 0.674, 3.161, {
    from: [-0.328, 1.553, -1.088],
    to: [-0.356, 1.109, -2.519],
    fov: 48,
  });
  s.spot('coffee', 'Two cups', [4.513, 0.918, 3.24], 0.417, 2.508, {
    from: [4.124, 1.395, 2.097],
    to: [4.529, 0.846, 3.273],
    fov: 33,
  });
  s.spot('notice', 'Curfew notice', [1.703, 1.994, 4.674], 0.536, 2.825, {
    from: [1.826, 1.712, 3.196],
    to: [1.714, 1.964, 4.694],
    fov: 49,
  });
  s.spot('directorDoor', 'Director’s office', [0, 1.37, 4.518], 0.463, 2.916);
  s.spot('view', 'The lake', [6.557, 1.418, -3.483], 0.549, 2.885, {
    from: [6.743, 1.617, -2.914],
    to: [4, -1.524, -32.149],
    fov: 46,
  });
  s.views = {
    ...s.views,
    wide: { from: [-3.964, 1.684, 2.26], to: [0.479, 1.358, -2.362], fov: 57 },
    studio: { from: [0.926, 1.213, -3.959], to: [-1.349, 1.43, -1.253], fov: 44 },
    live: { from: [-0.623, 1.413, -1.258], to: [-0.362, 1.36, -2.881], fov: 30 },
    needle: { from: [-1.941, 1.439, -1.636], to: [-1.32, 1.042, -2.266], fov: 31 },
    glass: { from: [-2.142, 1.915, -4.601], to: [4, -0.062, -26.3], fov: 43 },
    arrival: { from: [6.834, 1.459, 1.093], to: [0.533, 1.52, -2.614], fov: 52 },
  };
  return s;
}
