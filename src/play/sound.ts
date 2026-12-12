import take from '../../art/disc14.wav';
import { clamp, seeded } from '../math';
import type { SceneId } from '../world/stage';

const freq = (key: number) => 440 * Math.pow(2, (key - 69) / 12);
export const bird = [0, 2, 1, 3],
  pitches = [72, 74, 76, 79];
export const effects = ['Heel', 'Coin', 'Tin', 'Bell', 'Tray'] as const;
export const queueScore = [0, 0, 1, 2, 0, 1, 0, 3];
export const down = [0, 1, 2, 0, 1, 2],
  shut = [2, 1, 0, 2, 1, 0];
// Original 6/8 score. Pitch numbers are equal-tempered semitones, 60 is middle C.
const chords = [
  [38, 53, 57, 62, 65],
  [33, 52, 57, 60, 64],
  [34, 53, 57, 62, 65],
  [33, 52, 55, 61, 64],
  [38, 53, 57, 62, 65],
  [41, 53, 57, 60, 64],
  [34, 50, 53, 57, 62],
  [36, 52, 55, 58, 64],
  [41, 53, 57, 60, 65],
  [40, 52, 55, 60, 64],
  [38, 50, 53, 57, 62],
  [33, 52, 55, 61, 64],
  [34, 50, 53, 57, 62],
  [31, 50, 53, 58, 62],
  [33, 52, 55, 61, 64],
  [38, 53, 57, 62, 65],
];
const melody = [
  [69, 0, 72, 74],
  [76, 0, 0, 72, 69],
  [65, 0, 0, 69, 67],
  [64, 0, 61, 64],
  [62, 0, 65, 69],
  [72, 0, 76, 79],
  [77, 0, 0, 74],
  [67, 0, 0, 64, 67],
  [69, 0, 0, 72, 74],
  [76, 0, 79, 76],
  [74, 0, 72, 69],
  [73, 0, 0, 76, 69],
  [74, 0, 0, 69, 65],
  [62, 0, 65, 67],
  [69, 0, 0, 61, 64],
  [62],
];
export type Cue =
  | 'click'
  | 'page'
  | 'stamp'
  | 'tune'
  | 'save'
  | 'bell'
  | 'ring'
  | 'hang'
  | 'port'
  | 'win'
  | 'switch'
  | 'fall'
  | 'air'
  | 'recall'
  | 'bird'
  | 'laugh'
  | 'disc'
  | 'cup'
  | 'foot'
  | 'thunder'
  | 'oven'
  | 'lift'
  | 'chime'
  | 'stop'
  | 'whirr'
  | 'knock'
  | 'quiet'
  | 'hiss'
  | 'fountain'
  | 'radio'
  | 'tone'
  | 'snap';
type Bus = 'music' | 'room' | 'foley' | 'device';
interface Note {
  at?: number;
  attack?: number;
  decay?: number;
  pitch?: number;
  wobble?: number;
  pan?: number;
  bus?: Bus;
  harm?: number[];
}
export class Sound {
  ctx?: AudioContext;
  master?: GainNode;
  output?: DynamicsCompressorNode;
  buses!: Record<Bus, GainNode>;
  reverb!: ConvolverNode;
  previewBus?: GainNode;
  noise!: AudioBuffer;
  laugh!: AudioBuffer;
  vocal?: AudioBufferSourceNode;
  waves = new Map<string, PeriodicWave>();
  ambiences: AudioBufferSourceNode[] = [];
  motors: OscillatorNode[] = [];
  r = seeded(88);
  place: SceneId = 'cover';
  nextBar = 0;
  bar = 0;
  actionAt = 0;
  callAt = 0;
  stepNo = 0;
  reduction = 1;
  volume = 0.78;
  score = 0.68;
  muted = false;
  get now() {
    return this.ctx?.currentTime ?? 0;
  }
  start() {
    if (!this.ctx) {
      const ctx = (this.ctx = new AudioContext());
      this.master = ctx.createGain();
      const out = (this.output = ctx.createDynamicsCompressor());
      out.threshold.value = -17;
      out.ratio.value = 5;
      out.knee.value = 14;
      out.attack.value = 0.005;
      out.release.value = 0.24;
      this.master.connect(out).connect(ctx.destination);
      this.buses = {
        music: ctx.createGain(),
        room: ctx.createGain(),
        foley: ctx.createGain(),
        device: ctx.createGain(),
      };
      const verbIn = ctx.createGain();
      verbIn.gain.value = 0.34;
      const imp = ctx.createBuffer(2, Math.floor(ctx.sampleRate * 2.35), ctx.sampleRate);
      for (let j = 0; j < 2; j++) {
        const d = imp.getChannelData(j);
        for (let i = 0; i < d.length; i++) {
          const t = i / ctx.sampleRate;
          d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3.717) * (t < 0.023 ? 0 : 1);
        }
      }
      this.reverb = ctx.createConvolver();
      this.reverb.buffer = imp;
      verbIn.connect(this.reverb).connect(this.master);
      for (const bus of Object.values(this.buses)) bus.connect(this.master);
      this.buses.music.connect(verbIn);
      this.buses.foley.connect(verbIn);
      this.buses.device.connect(verbIn);
      const samples = new DataView(take.buffer, take.byteOffset, take.byteLength);
      this.laugh = ctx.createBuffer(1, (take.byteLength - 44) / 2, 12000);
      const laugh = this.laugh.getChannelData(0);
      for (let j = 0; j < laugh.length; j++) laugh[j] = samples.getInt16(44 + 2 * j, true) / 32768;
      this.noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
      const n = this.noise.getChannelData(0);
      for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
      this.apply();
      this.scene(this.place);
    }
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
  }
  apply() {
    if (!this.ctx || !this.master) return;
    const t = this.now;
    this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume, t, 0.041);
    this.buses.music.gain.setTargetAtTime(this.score * this.reduction, t, 0.171);
    this.buses.room.gain.setTargetAtTime(0.641 + 0.21 * this.reduction, t, 0.142);
  }
  duck(on: boolean) {
    this.reduction = on ? 0.29 : 1;
    this.apply();
  }
  private send(n: AudioNode, bus: Bus, pan = 0) {
    if (!this.ctx) return;
    const target = this.previewBus ?? this.buses[bus];
    if (pan && this.ctx.createStereoPanner) {
      const p = this.ctx.createStereoPanner();
      p.pan.value = clamp(pan, -1, 1);
      n.connect(p).connect(target);
    } else n.connect(target);
  }
  // Each test take gets a dedicated gain stage. Changing the fader changes the
  // level of sounds that are already playing as well as future notes on this side.
  monitor(volume: number, play: () => void) {
    const c = this.ctx;
    if (!c) return;
    const gain = c.createGain(),
      meter = c.createAnalyser();
    meter.fftSize = 1024;
    const samples = new Float32Array(meter.fftSize);
    gain.gain.value = volume;
    gain.connect(meter).connect(this.buses.device);
    this.previewBus = gain;
    try {
      play();
    } finally {
      this.previewBus = undefined;
    }
    return {
      level: (v: number) => gain.gain.setTargetAtTime(v, c.currentTime, 0.017),
      read: () => {
        meter.getFloatTimeDomainData(samples);
        let energy = 0;
        for (const v of samples) energy += v * v;
        return Math.sqrt(energy / samples.length);
      },
      stop: () => {
        gain.gain.setTargetAtTime(0, c.currentTime, 0.012);
        setTimeout(() => {
          gain.disconnect();
          meter.disconnect();
        }, 94);
      },
    };
  }
  private env(t: number, d: number, level: number, attack = 0.005, fall = 0.08) {
    const e = this.ctx!.createGain();
    const g = e.gain;
    g.setValueAtTime(0.00001, t);
    g.linearRampToValueAtTime(Math.max(0.00002, level), t + attack);
    g.exponentialRampToValueAtTime(Math.max(0.00002, level * fall), t + attack + d * 0.78);
    g.exponentialRampToValueAtTime(0.00001, t + attack + d);
    return e;
  }
  note(hz: number, duration: number, level: number, o: Note = {}) {
    if (!this.ctx || level <= 0) return;
    const ctx = this.ctx,
      t = this.now + (o.at || 0),
      osc = ctx.createOscillator(),
      attack = o.attack ?? 0.005;
    if (o.harm) {
      const key = o.harm.join(',');
      if (!this.waves.has(key)) {
        const arr = new Float32Array([0, ...o.harm]);
        this.waves.set(key, ctx.createPeriodicWave(new Float32Array(arr.length), arr));
      }
      osc.setPeriodicWave(this.waves.get(key)!);
    }
    osc.frequency.setValueAtTime(hz, t);
    if (o.pitch !== undefined) osc.frequency.exponentialRampToValueAtTime(o.pitch, t + duration * 0.79);
    if (o.wobble) {
      const vibrato = ctx.createOscillator();
      vibrato.frequency.value = 4.72 + (hz % 0.42);
      const amount = ctx.createGain();
      amount.gain.value = o.wobble;
      vibrato.connect(amount).connect(osc.frequency);
      vibrato.start(t);
      vibrato.stop(t + duration + attack + 0.037);
    }
    const e = this.env(t, duration, level, attack, o.decay);
    osc.connect(e);
    this.send(e, o.bus ?? 'foley', o.pan);
    osc.start(t);
    osc.stop(t + duration + attack + 0.022);
  }
  private dust(
    center: number,
    d: number,
    amp: number,
    at = 0,
    q = 0.65,
    attack = 0.004,
    bus: Bus = 'foley',
    pan = 0,
    to = 0,
  ) {
    const ctx = this.ctx;
    if (!ctx) return;
    const n = ctx.createBufferSource(),
      f = ctx.createBiquadFilter(),
      t = this.now + at;
    n.buffer = this.noise;
    n.loop = true;
    f.type = 'bandpass';
    f.frequency.setValueAtTime(center, t);
    f.Q.value = q;
    if (to) f.frequency.exponentialRampToValueAtTime(to, t + d * 0.781);
    const e = this.env(t, d, amp, attack, 0.117);
    n.connect(f).connect(e);
    this.send(e, bus, pan);
    n.start(t, this.r(0, 2.1));
    n.stop(t + d + attack + 0.02);
  }
  private bed(hz: number, q: number, amp: number, motion: number, pan: number) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = hz;
    f.Q.value = q;
    const gain = ctx.createGain();
    gain.gain.value = amp;
    const sw = ctx.createOscillator();
    sw.frequency.value = motion;
    const d = ctx.createGain();
    d.gain.value = amp * 0.416;
    sw.connect(d).connect(gain.gain);
    sw.start();
    this.motors.push(sw);
    src.connect(f).connect(gain);
    this.send(gain, 'room', pan);
    src.start(this.now, this.r(0, 3));
    this.ambiences.push(src);
  }
  private hum(hz: number, volume: number) {
    const ctx = this.ctx!,
      osc = ctx.createOscillator();
    const g = ctx.createGain();
    g.gain.value = volume;
    osc.frequency.value = hz;
    osc.connect(g);
    this.send(g, 'room');
    osc.start();
    this.motors.push(osc);
  }
  scene(place: SceneId) {
    this.place = place;
    if (!this.ctx) return;
    this.ambiences.forEach((n) => n.stop());
    this.ambiences = [];
    this.motors.forEach((m) => m.stop());
    this.motors = [];
    const home = place === 'studio' || place === 'morning';
    const night = place === 'quay' || place === 'dream';
    this.bed(home ? 274 : 474, home ? 0.7 : 2.33, home ? 0.082 : 0.112, 0.135, -0.38);
    this.bed(home ? 854 : 1343, 1.121, home ? 0.013 : 0.018, 0.128, 0.44);
    if (home) {
      this.hum(50, 0.023);
      this.hum(100.236, 0.008);
      this.hum(151, 0.0035);
    }
    if (night || place === 'ride') {
      this.hum(55, 0.026);
      this.hum(82.31, 0.009);
      this.bed(190, 2, 0.073, 0.343, 0.27);
    }
    if (place === 'ride') {
      this.hum(127, 0.031);
      this.hum(130.2, 0.018);
    }
    if (place === 'dream') {
      this.hum(219.429, 0.019);
      this.hum(220.214, 0.018);
    }
    this.bar = place === 'morning' ? 12 : place === 'return' ? 8 : 0;
    this.nextBar = this.now + 0.457;
    this.callAt = this.now + 1.6;
    this.actionAt = this.now + 2;
  }
  private piano(key: number, at: number, d: number, level: number, pan = 0) {
    const f = freq(key);
    this.note(f, d, level, {
      at,
      harm: [1, 0.34, 0.101, 0.066, 0.042, 0.005, 0.009],
      bus: 'music',
      pan,
      attack: 0.011,
      decay: 0.056,
    });
    this.note(f * 1.00177, d * 0.774, level * 0.413, {
      at: at + 0.008,
      harm: [1, 0.162, 0.13, 0.06],
      bus: 'music',
      pan,
      attack: 0.01,
      decay: 0.029,
    });
    this.note(f * 2.002, d * 0.3, level * 0.126, { at, pan, bus: 'music' });
    this.dust(701, 0.082, level * 0.167, at, 0.8, 0.006, 'music', pan);
  }
  private bow(key: number, at: number, d: number, level: number, pan = 0) {
    this.note(freq(key), d, level, {
      at,
      attack: 0.392,
      harm: [1, 0.45, 0.331, 0.197, 0.093, 0.063, 0.071, 0.013, 0.028],
      bus: 'music',
      decay: 0.391,
      wobble: 0.967,
      pan,
    });
    this.note(freq(key) * 0.997, d * 0.943, level * 0.476, {
      at: at + 0.021,
      attack: 0.29,
      harm: [1, 0.522, 0.194, 0.074],
      bus: 'music',
      decay: 0.433,
      pan,
    });
  }
  private music() {
    const t = Math.max(0.025, this.nextBar - this.now);
    const place = this.place;
    const after = place === 'return',
      wake = place === 'morning',
      dark = place === 'quay',
      dream = place === 'dream',
      jolly = place === 'square' || place === 'ride';
    const B = this.bar++,
      i = B % 16,
      cycle = Math.floor(B / 16) % 4;
    const beat = after ? 0.294 : jolly ? 0.326 : wake ? 0.436 : dream ? 0.532 : dark ? 0.514 : 0.377;
    const measure = beat * 6;
    const chord = chords[i],
      tune = melody[i];
    const silent = cycle === 2 && place !== 'cover';
    if (silent && i < 12) {
      this.nextBar += measure;
      return;
    }
    if (dark || dream) {
      if (i % 2 === 0) this.bow(chord[0], t, measure * 1.72, 0.059, -0.376);
      if (i % 2 !== 0) this.bow(chord[1], t, measure * 1.083, 0.037, 0.431);
      this.piano(chord[3] + (dream ? 12 : 0), t + beat * (i % 3), measure, 0.053, 0.31);
      if (dream)
        this.note(freq(chord[2]), 0.57, 0.059, {
          at: t + beat * 2.1,
          attack: beat * 3.49,
          bus: 'music',
          decay: 0.025,
          wobble: 1.381,
          pan: -0.153,
          harm: [1, 0.3, 0.15, 0.06, 0.02],
        });
      if (dark && i === 5) this.piano(67, t + beat * 4, 3.44, 0.039, -0.34);
    } else {
      const swing = jolly ? 0.054 : 0.021;
      this.piano(chord[0], t, measure * 1.19, 0.113, -0.23);
      if (jolly || i % 3 !== 2) {
        for (const j of [2, 4])
          for (let n = 1; n < 4; n++) {
            if (!jolly && n === 2 && j === 2) continue;
            this.piano(chord[n], t + beat * j + swing + n * 0.015, jolly ? 0.74 : 1.766, 0.022 + n * 0.0043, 0.15);
          }
      }
      if (wake || cycle === 1 || (i >= 8 && i < 14)) this.bow(chord[2], t + 0.08, measure, 0.037, 0.35);
      if (cycle !== 3 || i % 4 === 0) {
        tune.forEach((key, j) => {
          if (!key) return;
          const start = t + j * beat + (j % 2 ? swing : 0);
          const f = key + ((cycle === 1 && i % 4 === 2) || (after && i >= 12) ? 12 : 0);
          if ((wake && j % 2) || (i % 4 === 1 && cycle === 1)) this.bow(f - 12, start, 1.462, 0.061, -0.292);
          else this.piano(f, start, j === 0 ? 2.684 : 2.143, j === 0 ? 0.092 : 0.061, j % 2 ? 0.2 : -0.05);
          if (jolly && cycle === 0)
            this.note(freq(f - 12), 0.395, 0.024, {
              at: start,
              bus: 'music',
              harm: [1, 0.392, 0.26, 0.23, 0.02],
              wobble: 1.2,
              attack: 0.057,
              decay: 0.556,
            });
        });
      }
      if (jolly)
        for (let k = 0; k < 3; k++) this.dust(4111, 0.167, 0.008, t + beat * 2 * k, 1.11, 0.007, 'music', -0.196);
    }
    this.nextBar += measure;
  }
  update(ringing: boolean) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    if (this.now + 0.104 >= this.nextBar) {
      if (this.nextBar < this.now - 0.08) this.nextBar = this.now + 0.044;
      this.music();
    }
    if (ringing && this.now > this.callAt) {
      this.fx('ring');
      this.callAt = this.now + 5.584;
    }
    if (this.now > this.actionAt) {
      const place = this.place,
        r = this.r;
      this.actionAt = this.now + r(4.5, 10);
      if (place === 'quay' || place === 'cover') {
        if (r() > 0.55) this.fx('port');
        else this.dust(915, 2.46, 0.062, 0, 1.3, 0.848, 'room', -0.741, 1766);
      } else if (place === 'studio' || place === 'morning') {
        if (r() > 0.65) this.fx('thunder');
        else for (let j = 0; j < 4; j++) this.dust(1626 + (j % 2) * 116, 0.063, 0.021, j, 2.114, 0.002, 'room', 0.53);
      } else if (place === 'square' || place === 'return') this.fx(r() > 0.286 ? 'fountain' : 'bird');
      else if (place === 'ride') {
        this.fx('lift');
        this.actionAt = this.now + 3.46;
      } else if (place === 'dream')
        this.note(freq(69), 0.76, 0.044, {
          attack: 3.781,
          harm: [1, 0.431, 0.309],
          wobble: 4.156,
          pan: r(-0.84, 0.85),
          bus: 'room',
        });
    }
  }
  steps() {
    const k = ++this.stepNo % 2 ? 1 : -1;
    const mat = this.place;
    const water = mat === 'dream';
    const f = mat === 'studio' || mat === 'morning' ? 152 : mat === 'quay' ? 121 : 197;
    this.dust(f, 0.194, 0.275, 0, 1.526, 0.004, 'foley', 0.136 * k);
    this.dust(
      water ? 1723 : this.r(618, 916),
      water ? 0.44 : 0.125,
      water ? 0.118 : 0.074,
      0.044,
      0.7,
      0.005,
      'foley',
      k * 0.127,
      water ? 3477 : 0,
    );
    if (water) this.note(this.r(718, 1134), 0.185, 0.021, { pitch: 1268 });
    else this.note(f * this.r(0.55, 0.7), 0.136, 0.056, { pitch: 51, pan: k * 0.174 });
  }
  // Bell overtones deliberately depart from the harmonic series.
  strike(i: number, at = 0, level = 0.162, long = false) {
    const root = freq([57, 62, 65, 69][i]);
    for (const [ratio, amp, d] of [
      [1, 0.84, 3.17],
      [2.011, 0.568, 2.332],
      [2.409, 0.309, 1.66],
      [3.015, 0.207, 1.984],
      [4.178, 0.139, 0.868],
      [5.41, 0.054, 0.557],
    ]) {
      this.note(root * ratio, long ? d * 1.74 : d, amp * level, {
        at,
        bus: 'device',
        pan: (i - 1) * 0.142,
        decay: 0.031,
      });
    }
    this.dust(1973, 0.069, 0.069, at, 1.5, 0.002, 'device');
  }
  whistle(i: number, at = 0, amp = 0.078) {
    const f = freq(pitches[i] + 12);
    this.note(f * 0.965, 0.422, amp, {
      at,
      attack: 0.057,
      decay: 0.37,
      pitch: f * 1.031,
      wobble: 4.3,
      bus: 'device',
      harm: [1, 0.084, 0.013],
    });
    this.dust(f * 1.04, 0.351, 0.069, at, 11, 0.05, 'device', 0.16);
  }
  pad(i: number, at = 0) {
    if (i === 0) {
      this.note(124, 0.197, 0.19, { at, pitch: 71, bus: 'device' });
      this.note(362, 0.071, 0.058, { at, pitch: 281, bus: 'device' });
      this.dust(754, 0.116, 0.169, at, 0.935, 0.003, 'device');
    } else if (i === 1) {
      for (const [f, d] of [
        [2933, 0.231],
        [3710, 0.244],
        [6138, 0.132],
      ])
        this.note(f, d, 0.038, { at, bus: 'device' });
      this.dust(4670, 0.083, 0.08, at + 0.037, 1.3, 0.003, 'device');
    } else if (i === 2) {
      for (const f of [354, 723, 967, 1707]) this.note(f, 0.303, 0.061, { at, bus: 'device' });
      this.dust(1561, 0.117, 0.157, at, 0.857, 0.002, 'device');
    } else if (i === 3) this.strike(3, at, 0.101);
    else {
      this.dust(361, 0.325, 0.206, at, 0.877, 0.029, 'device');
      this.note(93, 0.336, 0.197, { at, pitch: 48, bus: 'device' });
    }
  }
  sequence(notes: number[], which: 'pad' | 'bell' | 'bird', interval = 0.398) {
    notes.forEach((n, j) => {
      if (n >= 0)
        which === 'pad'
          ? this.pad(n, interval * j)
          : which === 'bell'
            ? this.strike(n, interval * j, 0.117)
            : this.whistle(n, interval * j);
    });
  }
  crackle(at = 0, duration = 2.52, level = 0.06) {
    this.dust(2206, duration, level, at, 0.871, 0.056, 'device');
    for (let i = 0; i < duration * 16; i++)
      this.dust(
        this.r(900, 5211),
        this.r(0.009, 0.051),
        this.r(0.008, 0.127),
        at + this.r(0, duration),
        1.344,
        0.001,
        'device',
      );
  }
  tuning(strength: number, pct: number) {
    const level = 0.114 * (1 - strength) + 0.013;
    this.dust(2481, 0.187, level, 0, 0.79, 0.016, 'device', -0.061);
    this.note(320 + Math.abs(Math.cos(pct * 41)) * 1160, 0.113, 0.015 * (1 - strength), {
      bus: 'device',
      wobble: 8,
      pitch: 873 + Math.sin(pct * 57) * 354,
    });
    if (strength > 0.86) this.note(512, 0.142, 0.028, { bus: 'device', attack: 0.033 });
  }
  hushVocal() {
    if (!this.vocal) return;
    try {
      this.vocal.stop();
    } catch {}
    this.vocal = undefined;
  }
  fx(name: Cue, at = 0) {
    if (!this.ctx) return;
    const n = (hz: number, d: number, v: number, offset = 0, to?: number) =>
      this.note(hz, d, v, { at: at + offset, pitch: to });
    const grit = (hz: number, d: number, v: number, offset = 0) => this.dust(hz, d, v, at + offset);
    switch (name) {
      case 'click':
        n(766, 0.036, 0.034, 0, 461);
        grit(1951, 0.051, 0.035);
        break;
      case 'page':
        this.dust(2083, 0.194, 0.093, at, 0.51, 0.041, 'foley', -0.18, 772);
        grit(3584, 0.144, 0.035, 0.092);
        break;
      case 'stamp':
        n(177, 0.192, 0.23, 0, 53);
        grit(444, 0.234, 0.223);
        grit(933, 0.171, 0.112, 0.057);
        n(327, 0.087, 0.07, 0.131, 161);
        break;
      case 'tune':
        this.dust(1033, 0.712, 0.111, at, 1.481, 0.101, 'device', 0, 3136);
        n(817, 0.516, 0.046, 0.023, 1381);
        break;
      case 'win':
      case 'save':
        [62, 69, 74].forEach((k, j) => n(freq(k), 0.92, name === 'win' ? 0.065 : 0.032, j * 0.105));
        break;
      case 'bell':
        this.strike(2, at, 0.099, true);
        break;
      case 'chime':
        [0, 2, 1].forEach((v, i) => this.strike(v, at + 0.623 * i, 0.085, true));
        break;
      case 'ring':
        for (let i = 0; i < 15; i++) {
          const f = i % 2 ? 1327 : 1148,
            t = i * 0.058;
          n(f, 0.275, 0.047, t);
          n(f * 1.704, 0.326, 0.032, t + 0.003);
          n(f * 2.507, 0.298, 0.012, t + 0.002);
          n(f * 3.455, 0.197, 0.007, t);
          grit(2147, 0.064, 0.047, t);
          n(217, 0.053, 0.019, t);
        }
        break;
      case 'switch':
      case 'hang':
        grit(730, 0.092, 0.225);
        n(211, 0.113, 0.133, 0, 87);
        grit(1304, 0.098, 0.118, 0.074);
        break;
      case 'port':
        for (const v of [102.197, 152.016])
          this.note(v, 3.476, 0.035, {
            at,
            attack: 0.482,
            decay: 0.53,
            bus: 'room',
            harm: [1, 0.46, 0.115, 0.013],
            wobble: 0.4,
            pan: 0.415,
          });
        break;
      case 'fall':
        this.note(327, 3.89, 0.083, { at, pitch: 49, wobble: 2.12, harm: [1, 0.3, 0.1] });
        grit(376, 2.797, 0.264);
        break;
      case 'air':
        this.dust(716, 3.181, 0.103, at, 0.463, 0.604, 'foley', -0.35, 1561);
        break;
      case 'recall':
        for (const k of [466, 478])
          this.note(k, 2.781, 0.046, { at, attack: 0.263, harm: [1, 0.36, 0.175], pitch: k * 1.061, decay: 0.514 });
        break;
      case 'bird':
        bird.forEach((v, i) => this.whistle(v, at + i * 0.38, 0.061));
        break;
      case 'laugh': {
        this.hushVocal();
        const ctx = this.ctx,
          source = ctx.createBufferSource(),
          gain = ctx.createGain();
        source.buffer = this.laugh;
        const t = ctx.currentTime + at;
        source.playbackRate.setValueAtTime(1.037, t);
        source.playbackRate.linearRampToValueAtTime(1.022, t + 1.31);
        source.playbackRate.linearRampToValueAtTime(1.041, t + 2.67);
        gain.gain.value = 0.339;
        source.connect(gain);
        this.send(gain, 'device');
        this.vocal = source;
        source.start(t);
        this.crackle(at, 2.677, 0.023);
        break;
      }
      case 'disc':
        this.crackle(at);
        grit(821, 0.084, 0.177);
        break;
      case 'cup':
        n(1463, 0.736, 0.061);
        n(2234, 0.461, 0.03);
        n(1054, 0.271, 0.071, 0.121);
        break;
      case 'foot':
        this.steps();
        break;
      case 'thunder':
        this.dust(83, 3.778, 0.352, at, 1.58, 0.381, 'room', -0.699, 61);
        n(43, 2.689, 0.059, 0.089, 28);
        break;
      case 'oven':
        this.pad(4, at);
        grit(762, 0.641, 0.137, 0.096);
        break;
      case 'lift':
        n(145, 0.564, 0.061, 0, 111);
        grit(236, 0.384, 0.176);
        grit(417, 0.156, 0.186, 0.344);
        n(723, 0.583, 0.027, 0.421, 557);
        break;
      case 'stop':
        n(98, 0.423, 0.127, 0, 51);
        grit(309, 0.726, 0.235);
        n(2111, 0.349, 0.017, 0.089, 482);
        break;
      case 'whirr':
        this.dust(418, 3.154, 0.128, at, 0.7, 0.162, 'device', 0.176, 776);
        n(97, 2.983, 0.061, 0, 118);
        break;
      case 'knock':
        for (let i = 0; i < 3; i++) {
          n(139, 0.136, 0.153, i * 0.285, 78);
          grit(496, 0.111, 0.139, i * 0.285);
        }
        break;
      case 'quiet':
        this.duck(true);
        break;
      case 'hiss':
        this.crackle(at, 1.476, 0.147);
        break;
      case 'fountain':
        this.dust(1581, 2.681, 0.057, at, 0.93, 0.582, 'room', -0.531, 2144);
        break;
      case 'radio':
        this.crackle(at, 1.65, 0.064);
        n(717, 0.2, 0.027, 0.059);
        break;
      case 'tone':
        n(440, 0.791, 0.043);
        break;
      case 'snap':
        grit(2880, 0.151, 0.22);
        grit(547, 0.19, 0.199, 0.063);
        break;
    }
  }
}
