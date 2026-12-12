import * as T from 'three';
import { V, vec, XYZ } from '../math';
import { Atelier, group } from './atelier';
export type SceneId = 'cover' | 'studio' | 'ride' | 'square' | 'quay' | 'dream' | 'morning' | 'return';
export type Mood = 'honey' | 'peach' | 'indigo' | 'sleep' | 'rose' | 'blue';
export type View = { from: XYZ; to: XYZ; fov?: number };
export type Spot = { id: string; name: string; at: XYZ; radius: number; reach: number; view?: View };
export type Rect = [number, number, number, number];
export type Sky = {
  high: number;
  low: number;
  cloud: number;
  sun: number;
  sunDir: XYZ;
  sky: number;
  bounce: number;
  key: number;
  keyI: number;
  ambient: number;
  fog: number;
  mist: number;
  water: number;
  night?: boolean;
};
export const weather: Record<Mood, Sky> = {
  honey: {
    high: 0x064764,
    low: 0xffb871,
    cloud: 0xffefbf,
    sun: 0xfff4bf,
    sunDir: [0.443, 0.242, -1],
    sky: 0xb8deff,
    bounce: 0xefad88,
    key: 0xffde9c,
    keyI: 2.86,
    ambient: 1.75,
    fog: 0xf8bf8b,
    mist: 0.0094,
    water: 0x125772,
  },
  peach: {
    high: 0x3e6089,
    low: 0xff9868,
    cloud: 0xffbf89,
    sun: 0xffecb4,
    sunDir: [-0.4, 0.125, -1],
    sky: 0xb4c6ff,
    bounce: 0xff906a,
    key: 0xffb36e,
    keyI: 3.4,
    ambient: 1.64,
    fog: 0xe98e6b,
    mist: 0.018,
    water: 0x343e59,
  },
  indigo: {
    high: 0x0d183d,
    low: 0x5d7797,
    cloud: 0x526387,
    sun: 0xfaf1cc,
    sunDir: [0.28, 0.34, -1],
    sky: 0x83aaff,
    bounce: 0xd19fb3,
    key: 0x94cfff,
    keyI: 2.2,
    ambient: 1.05,
    fog: 0x536893,
    mist: 0.027,
    water: 0x0c2036,
    night: true,
  },
  sleep: {
    high: 0x051825,
    low: 0x568b8c,
    cloud: 0x1e4d58,
    sun: 0xffefd2,
    sunDir: [-0.05, 0.255, -1],
    sky: 0x72dae9,
    bounce: 0xec9379,
    key: 0xf5ebca,
    keyI: 2.6,
    ambient: 1.36,
    fog: 0x527f81,
    mist: 0.041,
    water: 0x092530,
    night: true,
  },
  rose: {
    high: 0x2d4375,
    low: 0xffa892,
    cloud: 0xe59a9e,
    sun: 0xffceac,
    sunDir: [-0.32, 0.084, -1],
    sky: 0xadbeff,
    bounce: 0xff8c5c,
    key: 0xff9b63,
    keyI: 2.82,
    ambient: 1.28,
    fog: 0xc88182,
    mist: 0.019,
    water: 0x3a364c,
  },
  blue: {
    high: 0x118bb2,
    low: 0xffe6c1,
    cloud: 0xfff7db,
    sun: 0xfff6d4,
    sunDir: [-0.24, 0.51, -1],
    sky: 0xc0eaff,
    bounce: 0xffce99,
    key: 0xffedc4,
    keyI: 2.46,
    ambient: 1.86,
    fog: 0xe9d2b1,
    mist: 0.012,
    water: 0x216c80,
  },
};

export class Stage {
  scene = new T.Scene();
  a = new Atelier();
  set = group(this.scene);
  far = group(this.scene);
  sun: T.DirectionalLight;
  palette: Sky;
  mood: Mood;
  walk: Rect[] = [];
  blocks: Rect[] = [];
  spots: Spot[] = [];
  spawn: View = { from: [0, 1.58, 3], to: [0, 1.5, -5] };
  views: Record<string, View> = {};
  tracks: Record<string, () => View> = {};
  ticks: Array<(t: number, dt: number) => void> = [];
  speak = '';
  observer = V();
  step = -1;
  action = '';
  onAir = false;
  displayTureen = false;
  expression = '';
  offHook = false;
  door = '';
  signalAt = -20;
  signals: number[] = [];
  playSignals(sequence: number[], period: number) {
    this.signalAt = this.time;
    this.signals = sequence;
    this.period = period;
  }
  period = 0;
  strike(index: number) {
    if (!this.period) return 0;
    const time = this.time - this.signalAt,
      step = Math.floor(time / this.period);
    return this.signals[step] === index ? Math.max(0, 1 - (time - step * this.period) / 0.238) : 0;
  }
  time = 0;
  mirror?: { level: number; mesh: T.Mesh; map: T.WebGLRenderTarget; matrix: T.Matrix4 };
  cleanup: Array<() => void> = [];
  constructor(
    public id: SceneId,
    override?: Mood,
  ) {
    this.mood =
      override ??
      (
        {
          cover: 'honey',
          studio: 'honey',
          ride: 'peach',
          square: 'peach',
          quay: 'indigo',
          dream: 'sleep',
          morning: 'rose',
          return: 'blue',
        } as const
      )[id];
    const sky = (this.palette = weather[this.mood]);
    this.scene.background = new T.Color(sky.low);
    this.scene.fog = new T.FogExp2(sky.fog, sky.mist);
    this.scene.add(new T.HemisphereLight(sky.sky, sky.bounce, sky.ambient));
    const s = (this.sun = new T.DirectionalLight(sky.key, sky.keyI));
    s.position.copy(vec(sky.sunDir)).normalize().multiplyScalar(44);
    s.position.y = Math.max(s.position.y, 16);
    s.castShadow = true;
    s.shadow.mapSize.set(2048, 2048);
    const w = id === 'cover' ? 11 : id === 'studio' || id === 'morning' ? 12 : 19;
    Object.assign(s.shadow.camera, { left: -w, right: w, top: w, bottom: -w, near: 1, far: 90 });
    s.shadow.camera.updateProjectionMatrix();
    s.shadow.normalBias = 0.021;
    s.shadow.bias = -0.00015;
    s.shadow.radius = 1.6;
    this.scene.add(s, s.target);
    this.far.userData.noShadow = true;
  }
  path(x0: number, z0: number, x1: number, z1: number) {
    this.walk.push([x0, z0, x1, z1]);
  }
  block(x: number, z: number, w: number, d: number, margin = 0.24) {
    this.blocks.push([x - w / 2 - margin, z - d / 2 - margin, x + w / 2 + margin, z + d / 2 + margin]);
  }
  can(x: number, z: number) {
    const contains = ([x0, z0, x1, z1]: Rect) => x >= x0 && x <= x1 && z >= z0 && z <= z1;
    return this.walk.some(contains) && !this.blocks.some(contains);
  }
  spot(id: string, name: string, at: XYZ, radius = 0.44, reach = 2.9, view?: View) {
    const s = { id, name, at, radius, reach, view };
    this.spots.push(s);
    if (view) this.views[id] = view;
    return s;
  }
  tick(fn: (t: number, dt: number) => void) {
    this.ticks.push(fn);
  }
  update(dt: number) {
    this.time += dt;
    for (const tick of this.ticks) tick(this.time, dt);
  }
  bake() {
    this.a.batch(this.far);
    this.a.batch(this.set);
    this.scene.updateMatrixWorld(true);
    this.update(0);
  }
  dispose() {
    this.mirror?.map.dispose();
    this.a.dispose(this.scene);
    this.cleanup.forEach((f) => f());
  }
}
