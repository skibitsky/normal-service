import { H, V, seeded } from '../math';
import { group, ink, ivory, loose, tint } from './atelier';
import { actor } from './company';
import { cup, stool } from './props';
import { Stage } from './stage';

// The square after the war is no longer reserved for the radio crew.
export function after(s: Stage) {
  const { a, set: g } = s,
    r = seeded(57219);
  const old = actor(s, 'nino', -3.913, 3.719, 1.976);
  s.block(-3.913, 3.719, 0.514, 0.518);
  s.spot('oldFriend', 'Nino Bellini', old.eye, 0.571, 3.267, {
    from: [-2.468, 1.543, 3.314],
    to: [-3.988, 1.459, 3.672],
    fov: 36,
  });
  const table = group(g, -5.985, 0, -2.671);
  a.cyl(table, 0, 0.391, 0, 0.054, 0.781, ink, 11, 0.112);
  a.cyl(table, 0, 0.035, 0, 0.344, 0.076, ink, 18, 0.396);
  a.cyl(table, 0, 0.804, 0, 0.761, 0.084, 0xd18a52, 24);
  for (const k of [-1, 1]) {
    stool(a, table, k * 0.876, 0, -H * k, true);
    cup(a, table, k * 0.372, 0.851, -0.141 * k, ivory);
  }
  a.oval(table, 0, 0.926, 0, 0.092, 0.146, 0.094, 0x356478);
  for (let i = 0; i < 5; i++) {
    const X = r(-0.16, 0.16),
      Z = r(-0.136, 0.135),
      Y = r(1.268, 1.388);
    a.beam(table, [0, 1.012, 0], [X, Y, Z], 0.007, 0x495b2b);
    a.ball(table, X, Y, Z, 0.057, 0.044, 0.059, i % 3 ? 0xe04022 : 0xfbbf53);
  }
  s.block(-5.985, -2.671, 2.528, 1.516);
  const kite = loose(group(g, 4.561, 9.201, -1.774));
  for (const k of [-1, 1]) {
    a.cut(
      kite,
      [
        [0, 0.646],
        [k * 0.549, 0],
        [0, -0.856],
      ],
      0,
      0.012,
      k === 1 ? ivory : 0xcf4028,
    );
    a.cut(
      kite,
      [
        [0, 0.646],
        [k * 0.549, 0],
        [0, 0],
      ],
      0.013,
      0.011,
      k === 1 ? 0xe16932 : 0xf1ad52,
    );
  }
  a.bar(kite, [0, 0.658, 0.031], [0, -0.869, 0.031], 0.02, 0.022, 0x694729);
  a.beam(kite, [-0.549, 0, 0.03], [0.55, 0, 0.03], 0.014, 0x694729);
  const tail = loose(group(kite, 0, -0.851, 0));
  a.wire(
    tail,
    [
      [0, 0, 0],
      [0.212, -0.391, 0.02],
      [-0.117, -0.978, 0],
      [0.219, -1.534, 0.088],
    ],
    0.013,
    ivory,
  );
  for (let i = 0; i < 4; i++) {
    const x = [0.112, 0.146, -0.091, 0.074][i],
      y = -0.18 - i * 0.374;
    for (const k of [-1, 1])
      a.cut(
        tail,
        [
          [x, y],
          [x + k * 0.144, y + 0.082],
          [x + k * 0.152, y - 0.062],
        ],
        0,
        0.022,
        i % 2 ? 0x3887a3 : 0xf34f2b,
      );
  }
  const anchor = V(8.756, 4.311, -4.776);
  const thread = loose(group(g, anchor.x, anchor.y, anchor.z));
  const len = anchor.distanceTo(kite.position);
  a.beam(thread, [0, 0, 0], [0, len, 0], 0.006, 0xffd5a5, 0.006, 5);
  s.tick((t) => {
    kite.position.set(
      3.976 + 1.385 * Math.cos(t * 0.434),
      8.678 + 0.681 * Math.sin(t * 0.691),
      -2.086 + Math.cos(t * 0.376),
    );
    kite.rotation.set(
      0.177 * Math.sin(t * 0.732) - 0.357,
      -0.366 + 0.177 * Math.cos(t * 0.939),
      -0.357 + 0.321 * Math.cos(t * 0.557),
    );
    tail.rotation.z = 0.318 * Math.sin(t * 2.116);
    tail.rotation.x = 0.245 * Math.cos(t * 2.322);
    const v = kite.position.clone().sub(anchor);
    thread.scale.y = v.length() / len;
    thread.quaternion.setFromUnitVectors(V(0, 1, 0), v.normalize());
  });
  // Pigeons peck in the sun, then climb out over the awning if the player gets close.
  for (let i = 0; i < 9; i++) {
    const X = r(-1.542, 1.617),
      Z = r(-3.01, -1.071),
      seed = r(0, 5);
    const bird = loose(group(g, X, 0, Z, r(-1.5, 1.5)));
    const shadow = loose(group(g, X, 0, Z));
    a.stain(shadow, 0, 0.004, 0, 0.383, 0.316, 0.48);
    const c = i % 4 === 0 ? 0xd4c4a0 : 0x627073;
    a.oval(bird, 0, 0.161, 0, 0.099, 0.099, 0.153, c, 10);
    a.oval(bird, 0, 0.163, -0.166, 0.072, 0.026, 0.13, tint(c, 0.647), 8).rotation.x = 0.296;
    const head = loose(group(bird, 0, 0.187, 0.079));
    a.oval(head, 0, 0.068, 0.021, 0.057, 0.096, 0.063, 0x3f5652, 10);
    a.oval(head, 0, 0.134, 0.05, 0.058, 0.061, 0.061, 0x445462, 10);
    a.beam(head, [0, 0.134, 0.099], [0, 0.124, 0.179], 0.021, 0xb88552, 0.002, 6);
    const wings: ReturnType<typeof group>[] = [];
    for (const k of [-1, 1]) {
      a.ball(head, 0.051 * k, 0.14, 0.069, 0.009, 0.009, 0.008, 0xffbe61, 0);
      a.beam(bird, [0.044 * k, 0.003, 0.025], [0.044 * k, 0.096, -0.01], 0.008, 0xb06140);
      const wing = loose(group(bird, 0.064 * k, 0.186, 0.018));
      const patch = group(wing);
      patch.rotation.x = H;
      a.cut(
        patch,
        [
          [0, 0.06],
          [k * 0.181, 0.072],
          [k * 0.341, -0.081],
          [k * 0.137, -0.149],
          [0, -0.139],
        ],
        0,
        0.012,
        tint(c, 1.263),
      );
      for (let j = 0; j < 4; j++)
        a.box(wing, k * (0.138 + j * 0.049), 0.008, -0.099 + j * 0.006, 0.026, 0.01, 0.104, 0x39464d, 0.238 * k);
      wings.push(wing);
    }
    let flying = -1;
    s.tick((t) => {
      if (flying < 0 && t > 1 && Math.hypot(s.observer.x - X, s.observer.z - Z) < 1.827 + 0.22 * seed) flying = t;
      const gap = t - flying,
        flight = flying >= 0;
      const flap = flight ? 0.87 * Math.sin(24 * t + seed) : 0;
      head.rotation.x = flight ? 0.466 : 1.027 * Math.pow(Math.sin(t * 3.393 + seed), 6);
      wings.forEach((wing, j) => {
        const k = j ? 1 : -1;
        wing.rotation.y = flight ? 0 : k * 1.241;
        wing.rotation.z = flight ? flap * k : 0;
        wing.scale.setScalar(flight ? 1 : 0.58);
      });
      if (flight) {
        bird.position.set(
          X + gap * (X < 0 ? -1 : 1) * 1.953,
          Math.min(11.57, 2.822 * gap + 0.296 * Math.sin(gap * 4)),
          Z + gap * 2.853,
        );
        bird.rotation.set(-0.379, X < 0 ? -0.591 : 0.591, 0.06 * Math.sin(t * 6));
        shadow.visible = gap < 0.5;
        bird.visible = gap < 4.279;
      }
    });
  }
}
