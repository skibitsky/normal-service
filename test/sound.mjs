import { chromium } from 'playwright';
import { build } from 'esbuild';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
const dump = 'build/audio';
await mkdir(dump, { recursive: true });
const src = await build({
  entryPoints: ['src/play/sound.ts'],
  format: 'iife',
  globalName: 'Studio',
  bundle: true,
  loader: { '.wav': 'binary' },
  write: false,
});
const br = await chromium.launch();
try {
  const p = await br.newPage();
  p.on('pageerror', console.error);
  await p.addScriptTag({ content: src.outputFiles[0].text });
  const rawFile = process.argv.includes('--source');
  const input = rawFile ? (await readFile(dump + '/laughter.ogg')).toString('base64') : '';
  for (const id of rawFile ? ['takes'] : ['studio', 'square', 'quay', 'dream', 'foley']) {
    const take = await p.evaluate(
      async ({ scene, input }) => {
        const rate = 24000,
          duration = input ? 63 : scene === 'foley' ? 16 : 14;
        const dest = new OfflineAudioContext(2, rate * duration, rate);
        if (input) {
          const n = dest.createBufferSource();
          n.buffer = await dest.decodeAudioData(Uint8Array.from(atob(input), (c) => c.charCodeAt(0)).buffer);
          n.connect(dest.destination);
          n.start(0);
        } else {
          window.AudioContext = class {
            constructor() {
              return dest;
            }
          };
          const sound = new Studio.Sound();
          sound.start();
          sound.scene(scene === 'foley' ? 'studio' : scene);
          if (scene === 'foley') {
            sound.duck(true);
            sound.fx('disc', 0.2);
            sound.fx('cup', 0.6);
            sound.fx('bird', 1.81);
            sound.fx('laugh', 3.65);
            sound.fx('click', 6.53);
            Studio.queueScore.forEach((v, i) => sound.pad(v, 6.844 + i * 0.315));
            sound.pad(2, 9.694);
            sound.pad(2, 10.05);
            Studio.shut.forEach((v, i) => sound.strike(v, 10.654 + i * 0.436, 0.093));
            sound.fx('save', 14.15);
          } else if (scene === 'studio') {
            sound.fx('ring', 4.831);
            sound.fx('hang', 6.041);
          } else if (scene === 'square') {
            sound.fx('fountain', 1.302);
            sound.fx('bell', 7.144);
          } else if (scene === 'quay') {
            sound.fx('port', 1.544);
            sound.fx('thunder', 8.621);
          }
          while (sound.nextBar < duration) sound.music();
        }
        const buff = await dest.startRendering();
        const left = buff.getChannelData(0),
          right = buff.getChannelData(1);
        const audio = new Int16Array(left.length);
        let energy = 0,
          peak = 0,
          centroid = 0;
        for (let i = 0; i < left.length; i++) {
          const v = (left[i] + right[i]) * 0.5;
          peak = Math.max(peak, Math.abs(v));
          energy += v * v;
          audio[i] = Math.round(v * 32767);
        }
        let raw = '',
          array = new Uint8Array(audio.buffer);
        for (let i = 0; i < array.length; i += 4096) raw += String.fromCharCode(...array.subarray(i, i + 4096));
        return { rate, duration, peak, rms: Math.sqrt(energy / left.length), wave: btoa(raw) };
      },
      { scene: id, input },
    );
    const data = Buffer.from(take.wave, 'base64');
    const header = Buffer.alloc(44);
    header.write('RIFF', 0);
    header.writeUInt32LE(data.length + 36, 4);
    header.write('WAVEfmt ', 8);
    header.writeUInt32LE(16, 16);
    header.writeUInt16LE(1, 20);
    header.writeUInt16LE(1, 22);
    header.writeUInt32LE(take.rate, 24);
    header.writeUInt32LE(take.rate * 2, 28);
    header.writeUInt16LE(2, 32);
    header.writeUInt16LE(16, 34);
    header.write('data', 36);
    header.writeUInt32LE(data.length, 40);
    console.log(id, 'peak', take.peak.toFixed(3), 'RMS', take.rms.toFixed(3));
    if (!Number.isFinite(take.peak) || take.peak >= 1 || take.rms < 0.002) throw Error('audio out of range ' + id);
    await writeFile(dump + '/' + id + '.wav', Buffer.concat([header, data]));
  }
} finally {
  await br.close();
}
