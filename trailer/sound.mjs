import { build } from 'esbuild';
import { chromium } from 'playwright';
import { writeFile, mkdir } from 'node:fs/promises';
const target = 'build/trailer';
await mkdir(target, { recursive: true });
const { outputFiles } = await build({
  entryPoints: ['trailer/music.js'],
  platform: 'browser',
  format: 'iife',
  globalName: 'Score',
  write: false,
  bundle: true,
  loader: { '.wav': 'binary' },
});
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  page.on('pageerror', console.error);
  await page.addScriptTag({ content: outputFiles[0].text });
  const { peak, rms, pcm } = await page.evaluate(() => Score.soundtrack());
  const data = Buffer.from(pcm, 'base64');
  if (data.length !== 48000 * 2 * 2 * 30) throw Error('Invalid soundtrack length');
  const h = Buffer.alloc(44);
  h.write('RIFF', 0);
  h.writeUInt32LE(data.length + 36, 4);
  h.write('WAVEfmt ', 8);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(2, 22);
  h.writeUInt32LE(48000, 24);
  h.writeUInt32LE(192000, 28);
  h.writeUInt16LE(4, 32);
  h.writeUInt16LE(16, 34);
  h.write('data', 36);
  h.writeUInt32LE(data.length, 40);
  await writeFile(target + '/theme.wav', Buffer.concat([h, data]));
  console.log('Stereo · 48 kHz · 30.000 seconds · peak', peak, 'RMS', rms);
} finally {
  await browser.close();
}
