import { seeded } from '../math';
import { group, loose, tint } from './atelier';
import { background, skiff, steamer, town } from './coast';
import { Stage } from './stage';
import { cable, runningGear, tower, tram } from './tram';
import { flock, pine } from './valley';
export function cover() {
  const s = new Stage('cover');
  const a = s.a,
    r = seeded(277);
  background(s, -9);
  town(s, s.far, -1.6, -9, -46, -0.38, 0.81);
  town(s, s.far, -55, -9, -5, 0.92, 0.79);
  skiff(s, s.far, 15, -9, -22, 0.6, 0.77, true);
  const launch = group(s.far, 2.1, -9, -22, -0.27);
  launch.scale.setScalar(0.68);
  steamer(s, launch, 0, 0, 0);
  s.tick((t) => (launch.position.x = 2.1 + Math.sin(t * 0.05) * 5));
  const p = group(s.set, 4.47, 2.06, -1.31, 0.887);
  const gradient = 0.333;
  const lines = group(p, 0, 5.04, 0);
  lines.rotation.x = -gradient;
  cable(a, lines, -113, 75);
  const car = loose(group(p));
  car.name = 'cabin';
  const gondola = loose(group(car, 0, 5.04, 0));
  const body = group(gondola, 0, -5.04, 0);
  tram(s, body, false, false);
  const gear = group(car, 0, 5.04, 0);
  gear.rotation.x = -gradient;
  runningGear(a, gear);
  const parallel = group(p, -6.54, 5.04, 0);
  parallel.rotation.x = -gradient;
  cable(a, parallel, -110, 47);
  tower(a, p, -3.27, -15, -24, 20.04 - 24 * Math.tan(gradient));
  for (let i = 0; i < 36; i++) {
    const x = r(-24, -3.6),
      z = r(-7, 10);
    const y = -6.7 - x * 0.33 + z * 0.455;
    a.ball(s.set, x, y - 6, z, r(3.2, 5.2), 6.2, r(3.4, 6), tint(0x243b36, r(0.75, 1.23)), 1);
    if (x < -6 || z < 5) pine(a, s.set, x, y - 0.95, z, r(3.7, 11.8), r, '#213d36');
  }
  for (let i = 0; i < 9; i++) {
    const x = r(5, 13),
      z = r(3, 8.5);
    pine(a, s.set, x, -12, z, r(6.6, 13), r);
  }
  flock(s, -0.4, 8.95, -15, 11, 0.65);
  s.sun.position.set(13, 25, 40);
  s.spawn = { from: [0, 5, 12], to: [0, 3.49, -16], fov: 43 };
  s.tick((t) => {
    car.position.z = Math.sin(t * 0.118 - 0.18) * 0.96;
    car.position.y = car.position.z * Math.tan(gradient);
    gondola.rotation.z = 0.021 * Math.sin(t * 1.6);
    gondola.rotation.x = 0.021 * Math.cos(t * 1.3);
  });
  return s;
}
