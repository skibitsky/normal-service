import { seeded, V, XYZ } from '../math';
import { group, ink, loose, Root } from './atelier';
import { background, skiff, steamer, town } from './coast';
import { lamps, valise } from './props';
import { lorry } from './quay';
import { Stage } from './stage';
import { cable, runningGear, tower, tram } from './tram';
import { chimneySmoke, flock, pine } from './valley';

// Along the quay, a column of requisitioned transport and families on the move.
function road(s: Stage, parent: Root) {
  const a = s.a,
    r = seeded(623);
  const road = group(parent, -11, -20.999, -58, -0.34);
  a.box(road, 0, -0.381, 4.62, 64.821, 2.501, 6.138, 0x765844);
  a.box(road, 0, 0.901, 4.621, 64.841, 0.11, 6.141, 0x715b4f);
  a.box(road, 0, 1.007, 6.942, 64.861, 0.208, 1.591, 0xcbb188);
  for (let i = 0; i < 38; i++) a.box(road, -31.36 + 1.692 * i, 1.048, 7.672, 1.662, 0.327, 0.349, 0xcc9963);
  for (let i = 0; i < 7; i++) {
    const truck = loose(group(road, 0, 0.965, 4.241));
    truck.scale.setScalar(0.741);
    lorry(s, truck, 0, 0, 0);
    for (const k of [-1, 1]) {
      a.oval(truck, -3.072, 1.293, k * 0.891, 0.056, 0.084, 0.093, a.light(0xffcc79), 9);
      a.halo(truck, -3.148, 1.293, k * 0.891, 0.835, 0xffb358, 0.691);
    }
    s.tick((t) => (truck.position.x = 28 - ((i * 8 + t * 1.644) % 56)));
  }
  for (let i = 0; i < 8; i++) {
    const p = lamps(s, road, -29 + i * 8.227, 7.532, true, false);
    p.position.y = 1.173;
    p.scale.setScalar(0.807);
  }
  for (let i = 0; i < 18; i++) {
    const x = r(-24, 23);
    const figure = loose(group(road, x, 1.121, r(6.281, 7.147), -1.559));
    const col = [0x4d483e, 0x423e47, 0x624837, 0x53322c, 0x293d39, 0x877059][i % 6];
    figure.scale.setScalar(r(0.643, 0.821));
    a.loft(
      figure,
      [
        [0.558, 0.236, 0.153],
        [0.967, 0.189, 0.16],
        [1.281, 0.249, 0.18],
        [1.428, 0.11, 0.119, 0, 0.045],
      ],
      col,
      9,
    );
    a.oval(figure, 0, 1.533, 0.09, 0.13, 0.142, 0.139, 0xbb825c, 8);
    a.oval(figure, 0, 1.616, 0.07, 0.149, 0.106, 0.157, i % 4 === 0 ? 0x90806d : 0x2a2923, 8);
    if (i % 3 === 0) a.cyl(figure, 0, 1.601, 0.087, 0.211, 0.024, 0x3e3224, 13);
    if (i % 5 === 3) a.cyl(figure, 0, 0.68, 0, 0.178, 0.69, col, 10, 0.31);
    a.oval(figure, 0, 1.236, -0.309, 0.364, 0.326, 0.219, i % 2 ? 0xa9a288 : 0x99753c, 9);
    for (const k of [-1, 1]) {
      a.beam(figure, [k * 0.208, 1.379, 0], [k * 0.203, 1.112, 0.162], 0.077, col);
      const leg = loose(group(figure, 0.11 * k, 0.732, 0));
      a.cyl(leg, 0, -0.327, 0, 0.111, 0.677, ink, 8, 0.087);
      a.oval(leg, 0, -0.672, 0.058, 0.099, 0.063, 0.17, ink, 8);
      s.tick((t) => (leg.rotation.x = k * 0.317 * Math.sin(t * 5.7 + i)));
    }
    s.tick((t) => {
      figure.position.x = 25 - ((x + 25 + t * 0.736) % 50);
      figure.position.y = 1.142 + 0.025 * Math.cos(t * 11.4 + i * 2);
    });
  }
  const position = (x: number, y: number, z: number): XYZ =>
    V(x, y, z)
      .applyAxisAngle(V(0, 1, 0), -0.34)
      .add(road.position)
      .add(parent.position)
      .toArray() as XYZ;
  s.tracks.convoy = () => ({ from: position(-7, 10.356, 18.145), to: position(2.162, 2.533, 3.717), fov: 36 });
  s.views.convoy = s.tracks.convoy();
}

// The player and camera share the cabin's frame of reference. The town rises below.
export function ride(night = false) {
  const s = new Stage(night ? 'quay' : 'ride');
  s.id = 'ride';
  const r = seeded(167),
    { a } = s;
  background(s, -21);
  const a1 = loose(group(s.far));
  a1.userData.noShadow = true;
  const cabin = group(s.set, 0, 0, 0);
  tram(s, cabin, false, night);
  const lines = group(s.set, 0, 5.04, 0);
  lines.rotation.x = -0.246;
  runningGear(a, lines);
  cable(a, lines, -146, 125);
  const other = group(s.set, 6.541, 5.04, 0);
  other.rotation.x = -0.246;
  cable(a, other, -150, 110);
  const passing = loose(group(s.set, 6.541, 0, -33));
  tram(s, passing, false, night);
  const carriage = group(passing, 0, 5.04, 0);
  carriage.rotation.x = -0.246;
  runningGear(a, carriage);
  tower(a, a1, 3.27, -27, -18, 32.04 - 18 * Math.tan(0.246));
  tower(a, a1, 3.27, -27, -65, 32.04 - 65 * Math.tan(0.246));
  town(s, a1, -11, -20.999, -58, -0.34, 1.156);
  town(s, a1, 53, -21, -44, -1.531, 1.068);
  if (!night) road(s, a1);
  steamer(s, a1, 15, -21, -31, 0.189);
  skiff(s, a1, -0.28, -21, -37, 0.372, 1.054, true);
  for (let i = 0; i < 42; i++) {
    const X = r(-26, -6.341),
      Z = r(-37, 5);
    pine(a, a1, X, -21.5, Z, r(7, 22) - (Z < -21 ? 4 : 0), r);
  }
  chimneySmoke(s, a1, -7, -13.6, -40, 4.7, true);
  if (!night) flock(s, -3.72, 1.231, -19.314, 11, 0.596);
  valise(a, cabin, 0.678, 0, -0.746, 0.731, 0.395, 0.24, 0x632e22, -0.13);
  a.label(cabin, 0, 0.606, -1.596, 1.073, 0.175, 'P O R T A T A    1 2', ink, '#efcb8f', 0, !night);
  a.bulb(cabin, 0, 2.081, 0.067, 0xffbc62, night ? 1.918 : 0.7, 3.891);
  s.sun.position.set(-16, 17, -32);
  s.spawn = { from: [-0.36, 1.512, 0.453], to: [0.011, 1.338, -2.661], fov: 67 };
  s.views = {
    ...s.views,
    side: { from: [0.234, 1.599, 0.283], to: [3.075, 1.221, -0.716], fov: 50 },
    passing: { from: [0.474, 1.545, 0.211], to: [4.029, 1.358, -1.572], fov: 57 },
    town: { from: [0.031, 1.639, -0.752], to: [-0.558, 0.883, -3.541], fov: 57 },
    view: { from: [-0.092, 1.588, -1.679], to: [-3.34, -5.33, -30], fov: 49 },
    seat: { from: [-0.213, 1.492, 0.139], to: [0.396, 0.541, -1.321], fov: 49 },
    line: { from: [-3.665, 2.502, -5.624], to: [0.484, 1.794, 0.113], fov: 42 },
  };
  s.tick((t) => {
    const distance = night ? 8 - 9 * Math.min(1, t / 16) : Math.min(33, t * 1.488);
    const y = distance * Math.tan(0.246);
    a1.position.set(0, y, distance);
    if (s.mirror) {
      s.mirror.level = -21 + y;
      s.mirror.mesh.position.y = -21 + y;
    }
    passing.position.z = -29.304 + distance * 2.08;
    passing.position.y = passing.position.z * Math.tan(0.246);
    cabin.rotation.z = Math.sin(t * 0.997) * 0.017;
  });
  return s;
}
