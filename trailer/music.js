import { Sound, queueScore } from '../src/play/sound';
import { seeded } from '../src/math';

// Twenty bars in 6/8. The piano hands the beat to the prop table in bar seven.
export async function soundtrack() {
  const sampleRate = 48000;
  const mix = new OfflineAudioContext(2, sampleRate * 30, sampleRate);
  window.AudioContext = class {
    constructor() {
      return mix;
    }
  };
  const random = Math.random;
  Math.random = seeded(9981);
  const a = new Sound();
  a.volume = 0.91;
  a.score = 0.899;
  a.start();
  Math.random = random;
  a.output.threshold.value = -16;
  a.output.ratio.value = 3.12;
  const chord = (t, keys, vel, d = 2.3) => {
    keys.forEach((v, i) => a.piano(v, t + 0.018 * i, d, vel * (i ? 0.54 : 1), i % 2 ? 0.28 : -0.24));
  };
  const sing = (t, notes, d = 0.25, vel = 0.12) => {
    notes.forEach((v, i) => {
      if (v) a.piano(v, t + i * d, 1.87, i === 0 ? vel : vel * 0.813, i % 2 ? -0.12 : 0.16);
    });
  };
  const cue = (keys, d, v, t) =>
    keys.forEach((k, i) => a.bow(k, t + 0.028 * i, d, v * (i ? 0.689 : 1), i === 0 ? -0.3 : 0.287));
  const fall = (t, velocity = 0.12) => {
    a.note(105, 0.776, velocity, {
      at: t,
      pitch: 36,
      attack: 0.007,
      decay: 0.048,
      bus: 'foley',
      harm: [1, 0.331, 0.197, 0.09],
    });
    a.dust(116, 0.695, 0.418, t, 1.45, 0.027, 'room', -0.086, 56);
  };
  const reverse = (t, d, n, vel = 0.086) => {
    const f = 440 * 2 ** ((n - 69) / 12);
    a.note(f, 0.169, vel, {
      at: t,
      attack: d,
      decay: 0.012,
      bus: 'music',
      pitch: f * 1.003,
      harm: [1, 0.4, 0.21, 0.076, 0.022],
    });
    a.dust(268, 0.59, 0.084, t, 1.3, d, 'room', 0.53, 2237);
  };
  const wire = (t, len, amp) => {
    a.note(92, len, amp, {
      at: t,
      pitch: 147,
      wobble: 0.61,
      harm: [1, 0.47, 0.121, 0.22, 0.07],
      decay: 0.514,
      attack: 0.117,
      bus: 'room',
    });
    a.dust(479, len, 0.127, t, 0.62, 0.128, 'room', -0.66, 167);
  };
  // Lake and telephone.
  a.fx('switch', 0.015);
  a.crackle(0.051, 2.1, 0.017);
  a.fx('port', 0.039);
  a.fx('air', 0.08);
  chord(0.036, [38, 53, 57, 62], 0.138, 2.542);
  a.bow(50, 0.037, 2.54, 0.051, -0.41);
  sing(0.076, [69, 0, 72, 74, 0, 0, 76, 0, 72, 69, 67], 0.2499, 0.143);
  chord(0.545, [57, 62, 65], 0.077, 0.864);
  chord(1.026, [57, 62, 65], 0.067, 0.803);
  chord(1.536, [33, 52, 57, 60, 64], 0.131);
  chord(2.044, [52, 57, 60], 0.071, 0.86);
  chord(2.536, [52, 57, 60], 0.052, 0.73);
  a.fx('ring', 2.847);
  a.fx('hang', 3.712);
  a.fx('thunder', 3.717);
  // A column on the lakeside road.
  fall(4.012, 0.187);
  wire(3.887, 2.998, 0.043);
  cue([34, 46, 53, 57], 2.401, 0.092, 3.892);
  for (let i = 0; i < 8; i++) {
    const t = 4.01 + i * 0.343;
    a.dust(117, 0.126, 0.267, t, 1.16, 0.005, 'room', 0.63 - 0.1 * i, 69);
    a.note(141, 0.124, 0.048, { at: t, pitch: 71, pan: 0.59 - i * 0.1 });
  }
  sing(4.517, [65, 0, 69, 0, 67, 0, 64, 61], 0.25, 0.134);
  reverse(5.883, 0.864, 57, 0.059);
  // Bakery. Pizzicato answers the footsteps.
  chord(6.76, [38, 53, 57, 62], 0.11);
  a.fx('cup', 6.866);
  sing(6.791, [62, 65, 69, 74, 72, 0, 69], 0.248, 0.092);
  chord(7.538, [41, 53, 57, 60], 0.13, 0.91);
  a.fx('page', 7.675);
  a.dust(166, 0.332, 0.18, 8.298, 1.48, 0.016, 'room', 0.36, 94);
  a.fx('switch', 8.806);
  queueScore.forEach((v, i) => a.pad(v, 9 + i * 0.3));
  a.piano(38, 9, 2.15, 0.063, -0.193);
  a.piano(34, 10.204, 1.45, 0.057, 0.168);
  a.strike(2, 11.413, 0.094);
  a.strike(1, 11.746, 0.109);
  a.strike(0, 12.08, 0.12);
  // The crossing. Let the whistle and the missing voice cut through the strings.
  fall(12.494, 0.136);
  a.fx('port', 12.357);
  a.fx('air', 12.451);
  cue([31, 50, 53, 58], 2.274, 0.099, 12.355);
  sing(12.875, [62, 0, 65, 67, 0, 0, 69, 0, 0, 0], 0.25, 0.125);
  chord(14.638, [33, 52, 55, 61], 0.121);
  cue([33, 49, 55], 1.548, 0.085, 14.618);
  a.fx('snap', 15.209);
  a.piano(73, 15.284, 1.31, 0.102, 0.127);
  a.fx('whirr', 15.986);
  a.fx('disc', 16.296);
  [0, 2, 1, 3].forEach((v, i) => a.whistle(v, 16.366 + i * 0.304, 0.068));
  a.fx('laugh', 17.763);
  a.bow(38, 17.546, 2.956, 0.065, -0.313);
  a.bow(62, 17.856, 2.658, 0.054, 0.21);
  a.note(73.23, 2.882, 0.05, { at: 17.81, attack: 0.306, decay: 0.513, harm: [1, 0.431, 0.11], wobble: 0.183 });
  reverse(18.271, 2.428, 69, 0.063);
  reverse(18.88, 1.816, 76, 0.033);
  a.fx('ring', 20.618);
  // Cut the return loop. Drop everything but the air just before the mic lights.
  a.fx('switch', 21.511);
  a.crackle(21.442, 0.654, 0.041);
  fall(21.502, 0.147);
  fall(22.275, 0.111);
  chord(22.253, [33, 45, 57, 61], 0.114, 1.384);
  a.fx('hang', 22.982);
  a.dust(685, 0.374, 0.048, 23.349, 0.61, 0.173, 'room', -0.21, 880);
  a.note(50, 2.447, 0.05, { at: 23.342, attack: 0.519, pitch: 53.4, harm: [1, 0.449, 0.156], decay: 0.492 });
  a.fx('tone', 23.858);
  reverse(24.18, 1.739, 61, 0.067);
  reverse(24.802, 1.135, 64, 0.041);
  a.fx('switch', 25.832);
  // Station ident.
  chord(26.02, [38, 53, 57, 62, 65], 0.15, 3.452);
  a.strike(1, 26.045, 0.078, true);
  a.fx('port', 26.094);
  cue([38, 53, 57], 2.552, 0.072, 26.051);
  sing(26.111, [69, 0, 72, 74, 76, 0, 72, 0, 69, 65, 62], 0.249, 0.14);
  chord(27.506, [34, 53, 57, 62], 0.087, 1.63);
  chord(28.6, [38, 50, 57, 62], 0.11, 1.52);
  a.fx('click', 29.604);
  const level = a.master.gain;
  level.setValueAtTime(0.91, 29.153);
  level.linearRampToValueAtTime(0, 29.993);
  const audio = await mix.startRendering();
  let block = '',
    peak = 0,
    energy = 0;
  const storage = new Int16Array(audio.length * 2);
  for (let j = 0; j < 2; j++) {
    const channel = audio.getChannelData(j);
    for (let i = 0; i < channel.length; i++) {
      const n = channel[i];
      peak = Math.max(peak, Math.abs(n));
      energy += n * n;
      storage[i * 2 + j] = Math.round(n * 32767);
    }
  }
  const bytes = new Uint8Array(storage.buffer);
  for (let i = 0; i < bytes.length; i += 8192) block += String.fromCharCode(...bytes.subarray(i, i + 8192));
  if (!Number.isFinite(peak) || peak > 1 || peak < 0.01) throw Error('Mix peak out of bounds ' + peak);
  return { peak, rms: Math.sqrt(energy / storage.length), pcm: btoa(block) };
}
