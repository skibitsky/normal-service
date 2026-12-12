import { H, TAU, V } from '../math';
import {
  Atelier,
  brass,
  group,
  ink,
  ivory,
  line,
  loose,
  Paint,
  patina,
  print,
  Root,
  vermilion,
  wood,
} from './atelier';
import { edge, iron, knobs, nickel, oak, teal } from './props';
import { Stage } from './stage';

export function phone(a: Atelier, g: Root, x: number, y: number, z: number, ry = 0, scene?: Stage) {
  const p = group(g, x, y, z, ry);
  const c = 0x393435;
  a.loft(
    p,
    [
      [0, 0.208, 0.18],
      [0.022, 0.221, 0.193],
      [0.052, 0.199, 0.175],
      [0.12, 0.166, 0.14, 0, -0.015],
      [0.228, 0.161, 0.076, 0, -0.078],
      [0.247, 0.15, 0.068, 0, -0.08],
    ],
    c,
    24,
  );
  const dial = group(p, 0, 0.139, 0.104);
  dial.rotation.x = -0.842;
  for (const [Z, R, C] of [
    [0, 0.122, 0xb67e3e],
    [0.017, 0.092, c],
    [0.021, 0.067, 0xb98341],
    [0.024, 0.048, 0xeccba1],
  ]) {
    a.cyl(dial, 0, 0, Z, R, 0.024, C, 28).rotation.x = H;
  }
  for (let j = 0; j < 10; j++) {
    const t = j * 0.547 + 2.11;
    a.cyl(dial, Math.sin(t) * 0.079, Math.cos(t) * 0.079, 0.03, 0.012, 0.007, 0xf5c67f, 12).rotation.x = H;
  }
  a.label(dial, 0, 0, 0.037, 0.066, 0.029, '06', '', ink, 0, true, false);
  const hook = scene ? loose(group(p)) : group(p);
  for (const k of [-1, 1]) {
    a.box(p, k * 0.122, 0.269, -0.081, 0.039, 0.096, 0.126, c);
    a.cyl(hook, k * 0.234, 0.253, -0.08, 0.061, 0.126, c, 18, 0.084).rotation.z = -k * 0.19;
    a.cyl(hook, k * 0.241, 0.228, -0.08, 0.083, 0.012, brass, 18).rotation.z = -k * 0.19;
    a.oval(hook, k * 0.221, 0.313, -0.078, 0.073, 0.052, 0.071, c);
  }
  a.wire(
    hook,
    [
      [-0.227, 0.327, -0.081],
      [-0.139, 0.357, -0.081],
      [0.141, 0.357, -0.081],
      [0.227, 0.327, -0.081],
    ],
    0.037,
    c,
  );
  const cord = scene ? loose(group(p, -0.384, 0.088, -0.03)) : group(p, -0.384, 0.088, -0.03);
  a.wire(
    cord,
    [
      [0.111, 0.232, -0.051],
      [0.015, 0.218, -0.09],
      [0, 0, 0],
    ],
    0.012,
    c,
    12,
  );
  a.wire(
    p,
    [
      [-0.384, 0.088, -0.03],
      [-0.314, 0.019, 0.121],
      [-0.233, 0.023, 0.174],
      [-0.194, 0.024, 0.132],
      [-0.219, 0.024, 0.086],
      [-0.246, 0.026, 0.008],
      [-0.234, 0.021, -0.088],
      [-0.106, 0.02, -0.102],
    ],
    0.012,
    c,
    35,
  );
  if (scene) {
    let u = 0;
    scene.tick((t, dt) => {
      const ringing = scene.step === 0 && !scene.offHook && t % 5.59 < 0.93;
      u += ((scene.offHook ? 1 : 0) - u) * (1 - Math.exp(-7.3 * dt));
      hook.position.y = 0.723 * u + (ringing ? 0.003 * Math.sin(t * 84) : 0);
      hook.position.x = -0.308 * u;
      hook.position.z = 0.288 * u;
      hook.rotation.z = 0.408 * u;
      hook.rotation.y = -0.254 * u + (ringing ? 0.009 * Math.cos(t * 137) : 0);
      const end = V(-0.273, 0.32, -0.081).applyQuaternion(hook.quaternion).add(hook.position).sub(cord.position);
      const v = V(0.111, 0.232, -0.051);
      cord.quaternion.setFromUnitVectors(v.clone().normalize(), end.clone().normalize());
      cord.scale.setScalar(end.length() / v.length());
      hook.visible = u < 0.978;
      // In the reverse angle the receiver and its raised lead belong off screen.
      cord.visible = hook.visible || scene.observer.distanceTo(V(-2.401, 1.145, -2.091)) < 1.94;
    });
  }
  a.stain(p, 0, 0, 0, 0.73, 0.68);
  return p;
}

export function record(a: Atelier, p: Root, x: number, y: number, z: number, r = 0.19, c: Paint = vermilion) {
  const g = group(p, x, y, z);
  a.cyl(g, 0, 0.006, 0, r, 0.009, 0x15161a, 42);
  for (let i = 1; i <= 5; i++) a.ring(g, 0, 0.011, 0, r * (0.37 + i * 0.099), 0.0014, 0x333333, H, 0, 42);
  a.cyl(g, 0, 0.013, 0, r * 0.31, 0.005, c, 32);
  a.ring(g, 0, 0.016, 0, r * 0.263, 0.0015, ivory, H, 0, 28);
  a.cyl(g, 0, 0.017, 0, 0.006, 0.008, brass, 8);
  return g;
}
export function turntable(s: Stage, p: Root, x: number, y: number, z: number, color = vermilion) {
  const a = s.a,
    g = group(p, x, y, z);
  a.box(g, 0, 0.078, 0, 0.683, 0.153, 0.61, oak);
  a.box(g, 0, 0.158, 0, 0.661, 0.031, 0.591, iron);
  a.cyl(g, -0.043, 0.184, 0, 0.226, 0.039, nickel, 40);
  const wax = loose(record(a, g, -0.043, 0.203, 0, 0.218, color));
  a.box(wax, 0, 0.017, 0.041, 0.054, 0.0014, 0.007, ivory);
  a.box(wax, 0, 0.017, -0.036, 0.028, 0.0014, 0.011, ivory);
  a.box(wax, 0.162, 0.012, 0, 0.049, 0.001, 0.002, 0xb6b8a2);
  const carriage = loose(group(g, 0.223, 0.298, -0.189));
  const arm = group(carriage, -0.223, -0.298, 0.189);
  let speed = 0;
  s.tick((t, dt) => {
    const reading = s.onAir || s.step === 3 || s.step === 31 || s.id === 'dream' || s.step === 36;
    speed += ((reading ? 8.168 : 0.033) - speed) * (1 - Math.exp(-dt * 3));
    wax.rotation.y -= dt * speed;
    carriage.rotation.y +=
      ((reading ? -0.073 - 0.014 * Math.sin(t * 0.516) : 0.331) - carriage.rotation.y) * (1 - Math.exp(-dt * 4));
  });
  a.cyl(g, -0.043, 0.238, 0, 0.01, 0.036, brass, 12);
  a.cyl(g, 0.223, 0.238, -0.189, 0.048, 0.132, ink, 16);
  a.cyl(g, 0.223, 0.303, -0.189, 0.051, 0.035, nickel, 16);
  a.wire(
    arm,
    [
      [0.223, 0.313, -0.19],
      [0.224, 0.33, 0.041],
      [0.189, 0.305, 0.132],
      [0.119, 0.266, 0.144],
    ],
    0.017,
    brass,
  );
  a.box(arm, 0.121, 0.254, 0.146, 0.067, 0.048, 0.047, ink, 0.38);
  for (const k of [-1, 1]) a.cyl(g, 0.246, 0.19, 0.186 + 0.047 * k, 0.035, 0.041, k > 0 ? vermilion : ink, 12);
  a.label(g, 0, 0.08, 0.308, 0.32, 0.073, 'FONOVOX', ink, ivory);
  a.stain(g, 0, 0, 0, 0.856, 0.826);
  return g;
}

export function mic(a: Atelier, p: Root, x: number, y: number, z: number, ry = 0) {
  const g = group(p, x, y, z, ry),
    steel = 0xc4b996;
  a.cyl(g, 0, 0.024, 0, 0.126, 0.041, ink, 24, 0.144);
  a.cyl(g, 0, 0.056, 0, 0.052, 0.041, steel, 18, 0.094);
  a.cyl(g, 0, 0.245, 0, 0.021, 0.365, brass, 13);
  a.cyl(g, 0, 0.183, 0, 0.034, 0.176, ink, 14);
  a.cyl(g, 0, 0.263, 0, 0.035, 0.027, steel, 15);
  a.ring(g, 0, 0.548, 0, 0.158, 0.018, steel, 0, 0, 36);
  a.cyl(g, 0, 0.548, 0, 0.114, 0.125, ink, 28).rotation.x = H;
  for (let i = 0; i < 8; i++) {
    const ang = (TAU * i) / 8;
    a.beam(
      g,
      [Math.sin(ang) * 0.099, 0.548 + Math.cos(ang) * 0.099, 0],
      [Math.sin(ang) * 0.152, 0.548 + Math.cos(ang) * 0.152, 0],
      0.006,
      brass,
    );
  }
  for (const k of [-1, 1]) {
    a.ring(g, 0, 0.548, 0.064 * k, 0.111, 0.008, brass);
    for (let i = -5; i < 6; i++)
      a.box(g, 0, 0.548 + i * 0.018, 0.069 * k, 0.211 * Math.sqrt(1 - (i / 6) ** 2), 0.009, 0.008, steel);
    a.box(g, 0, 0.548, k * 0.078, 0.033, 0.213, 0.015, steel);
  }
  a.label(g, 0, 0.403, 0.043, 0.15, 0.052, 'RSV', ink, ivory);
  a.wire(
    g,
    [
      [0.022, 0.389, 0],
      [0.133, 0.263, -0.05],
      [0.201, 0.018, -0.063],
      [0.38, 0.014, -0.118],
      [0.508, 0.014, -0.239],
    ],
    0.009,
    ink,
  );
  return g;
}

export function receiver(s: Stage, p: Root, x: number, y: number, z: number, ry = 0) {
  const a = s.a,
    g = group(p, x, y, z, ry);
  a.box(g, 0, 0.309, 0, 1.04, 0.56, 0.452, edge);
  a.box(g, 0, 0.304, 0.011, 1.066, 0.514, 0.464, oak);
  for (const k of [-1, 1]) {
    a.box(g, 0, 0.315 + k * 0.271, 0.006, 1.015, 0.042, 0.462, wood);
    a.box(g, 0, 0.304 + k * 0.219, 0.253, 1.046, 0.009, 0.017, brass);
    a.box(g, 0.425 * k, 0.037, 0, 0.08, 0.074, 0.353, ink);
  }
  a.box(g, 0, 0.292, 0.249, 0.933, 0.401, 0.03, edge);
  const dial = a.graphic(
    'dial',
    614,
    216,
    (c, w, h) => {
      c.fillStyle = '#ffcb73';
      c.fillRect(0, 0, w, h);
      for (let j = 0; j < 50; j++) line(c, 12 + j * 12, 32, 12 + j * 12, j % 5 === 0 ? 73 : 55, ink, 3);
      for (let j = 0; j < 6; j++) print(c, String(200 + j * 60), 58 + j * 99, 96, 23);
      print(c, 'MILANO     •     TORINO     •     ROMA     •     LONDRA', w / 2, 135, 22);
      line(c, 282, 3, 282, 194, vermilion, 6);
      patina(c, w, h, 733);
    },
    false,
  );
  a.plane(g, 0.201, 0.361, 0.271, 0.456, 0.182, dial);
  a.box(g, -0.24, 0.291, 0.268, 0.39, 0.357, 0.012, 0x2a211d);
  for (let j = 0; j < 10; j++)
    a.box(g, -0.24, 0.142 + j * 0.033, 0.282, 0.398, 0.018, 0.024, j % 2 ? 0xa66b32 : 0xae783b);
  for (let i = 0; i < 3; i++) knobs(a, g, 0.05 + i * 0.156, 0.172, 0.285, i === 2 ? 0.061 : 0.043);
  a.label(g, 0, 0.528, 0.248, 0.42, 0.046, 'R A D I O L A', edge, ivory, 0, true, false);
  a.halo(g, 0.201, 0.364, 0.326, 0.713, 0xff983a, 0.23);
  a.stain(g, 0, 0, 0, 1.45, 0.82);
  a.wire(
    g,
    [
      [-0.385, 0.197, -0.217],
      [-0.741, 0.074, -0.162],
      [-0.83, 0.012, -0.067],
      [-0.946, 0.003, -0.105],
    ],
    0.009,
    ink,
  );
  return g;
}

export function patchbay(s: Stage, p: Root, x: number, z: number, ry = 0) {
  const a = s.a,
    g = group(p, x, 0, z, ry);
  a.box(g, 0, 1.112, 0, 1.924, 2.211, 0.573, edge);
  a.box(g, 0, 1.429, 0.297, 1.746, 1.364, 0.118, teal);
  a.box(g, 0, 2.186, 0.026, 2.04, 0.123, 0.697, oak);
  a.box(g, 0, 0.077, 0.034, 1.995, 0.14, 0.716, edge);
  a.label(g, 0, 2.011, 0.362, 1.424, 0.143, 'C E N T R A L I N O   /   R . S . V .', ink, ivory);
  const labels = ['PIAZZA', 'MOLO', 'CABINA', 'STUDIO'],
    lines = ['A', 'B', 'CUFFIA', 'RADIO'];
  for (let j = 0; j < 4; j++) {
    const y = 1.739 - 0.215 * j;
    a.label(g, -0.57, y, 0.36, 0.436, 0.118, labels[j]);
    a.label(g, 0.571, y, 0.36, 0.418, 0.118, lines[j]);
    for (let i = 0; i < 6; i++) {
      const X = -0.276 + 0.111 * i;
      a.cyl(g, X, y, 0.372, 0.042, 0.042, brass, 14).rotation.x = H;
      a.cyl(g, X, y, 0.395, 0.027, 0.009, ink, 14).rotation.x = H;
      if (j === 0 || j === 3 || i % 3 === 0)
        a.ball(g, X, y + 0.073, 0.386, 0.017, 0.017, 0.012, a.light((j + i) % 2 ? 0xffce73 : 0xb34227));
    }
  }
  for (let i = 0; i < 3; i++) {
    const x = -0.278 + 0.107 * i;
    const c = [0xbd3a22, 0xc18939, 0x292823][i];
    a.wire(
      g,
      [
        [x, 1.733 - i * 0.213, 0.38],
        [x, 1.73 - i * 0.213, 0.51],
        [x - 0.03, 0.974 - i * 0.061, 0.612],
        [x + 0.239, 0.82 - i * 0.035, 0.631],
        [x + 0.381, 1.03, 0.496],
        [x + 0.399, 1.303 + i * 0.217, 0.381],
      ],
      0.015,
      c,
      28,
    );
  }
  a.box(g, 0, 0.814, 0.4, 1.92, 0.1, 0.713, oak);
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 10; i++) {
      const X = -0.754 + 0.167 * i,
        Y = 0.628 - 0.295 * j;
      knobs(a, g, X, Y, 0.291, 0.042, i % 4 === 0 ? vermilion : ink);
      a.box(g, X, Y - 0.091, 0.291, 0.087, 0.028, 0.011, nickel);
    }
  a.stain(g, 0, 0, 0.12, 2.49, 1.43);
  return g;
}
export function mixer(s: Stage, p: Root, x: number, y: number, z: number) {
  const a = s.a,
    g = group(p, x, y, z);
  a.box(g, 0, 0.073, 0, 0.927, 0.132, 0.694, oak);
  const panel = group(g, 0, 0.155, 0);
  panel.rotation.x = 0.19;
  a.box(panel, 0, 0, 0, 0.884, 0.091, 0.665, iron);
  for (const k of [-1, 1]) {
    const f = a.graphic(
      'meter',
      257,
      124,
      (c, w, h) => {
        c.fillStyle = ivory;
        c.fillRect(0, 0, w, h);
        c.translate(w * 0.5, h * 1.35);
        for (let i = -7; i <= 7; i++) {
          c.save();
          c.rotate(i * 0.096);
          line(c, 0, -128, 0, -145, i > 4 ? vermilion : ink, 3);
          c.restore();
        }
        print(c, 'M O D', 0, -70, 18);
      },
      false,
    );
    a.plane(panel, 0.215 * k, 0.056, -0.214, 0.324, 0.157, f, 0, -H);
    const hand = loose(group(panel, 0.215 * k, 0.064, -0.133));
    a.box(hand, 0, 0, -0.057, 0.006, 0.005, 0.112, ink);
    s.tick((t) => (hand.rotation.y = 0.27 * Math.sin(t * 5.2 + k) + 0.094 * Math.sin(t * 19)));
  }
  for (let i = 0; i < 5; i++) {
    const X = (i - 2) * 0.164;
    a.box(panel, X, 0.053, 0.049, 0.015, 0.011, 0.259, 0x151917);
    a.box(panel, X, 0.079, 0.049 + 0.083 * Math.cos(i * 1.68), 0.091, 0.054, 0.056, i === 3 ? vermilion : ivory);
    a.cyl(panel, X, 0.083, 0.243, 0.047, 0.079, ink, 14);
    a.box(panel, X, 0.122, 0.22, 0.005, 0.003, 0.022, ivory);
  }
  return g;
}
export function horn(a: Atelier, p: Root, x: number, y: number, z: number, ry = 0) {
  const g = group(p, x, y, z, ry);
  a.cyl(g, 0, 0, -0.225, 0.097, 0.192, ink, 16).rotation.x = H;
  a.cyl(g, 0, 0, -0.101, 0.086, 0.091, brass, 14).rotation.x = H;
  for (let i = 0; i < 4; i++) {
    const r = (j: number) => 0.067 + 0.0179 * j * j;
    a.cyl(g, 0, 0, -0.046 + 0.086 * i, r(i + 1), 0.087, iron, 20, r(i)).rotation.x = H;
  }
  a.ring(g, 0, 0, 0.256, 0.35, 0.024, brass);
  a.cyl(g, 0, 0, 0.257, 0.337, 0.009, 0x172326, 20).rotation.x = H;
  a.cyl(g, 0, 0, 0.308, 0.035, 0.108, 0x424e42, 18, 0.098).rotation.x = H;
  return g;
}
