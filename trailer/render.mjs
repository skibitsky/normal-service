import { build } from 'esbuild';
import { chromium } from 'playwright';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
const args = process.argv.slice(2);
const has = (name) => args.includes('--' + name);
const get = (name, alt) => args.find((s) => s.startsWith('--' + name + '='))?.split('=')[1] || alt;
const folder = resolve('build/trailer');
await mkdir(folder, { recursive: true });
const base = await readFile('Normal Service.html', 'utf8');
const style =
  base.slice(base.indexOf('<style>') + 7, base.indexOf('</style>')) + (await readFile('trailer/style.css', 'utf8'));
const { outputFiles } = await build({
  entryPoints: ['trailer/film.ts'],
  format: 'iife',
  globalName: 'SanVero',
  target: 'chrome120',
  bundle: true,
  loader: { '.wav': 'binary' },
  write: false,
  define: { __DEV__: 'false' },
});
const js = outputFiles[0].text.replaceAll(/<\/script/gi, '<\\/script');
const file = folder + '/film.html';
await writeFile(
  file,
  `<!doctype html><meta charset="utf-8"><style>${style}</style><canvas id="film"></canvas><canvas id="image"></canvas><div id="dummy"></div><div id="tool"></div><script>${js}</script>`,
);
const browser = await chromium.launch({
  headless: true,
  args: [
    '--enable-gpu',
    '--use-gl=angle',
    '--use-angle=metal',
    '--enable-unsafe-swiftshader',
    '--disable-backgrounding-occluded-windows',
    '--ignore-gpu-blocklist',
    '--force-color-profile=srgb',
  ],
});
const errors = [];
const boards = has('boards');
const selected = get('frames', '').split(',').filter(Boolean).map(Number);
const narrow = has('portrait'),
  wide = has('wide');
const start = Number(get('start', 0)),
  end = Number(get('end', 899));
const thumbFrames = [
  11, 66, 103, 159, 216, 238, 265, 299, 332, 355, 386, 439, 475, 507, 572, 616, 636, 660, 679, 732, 820, 881,
];
try {
  for (const port of wide ? [false] : narrow ? [true] : [true, false]) {
    const mode = port ? 'portrait' : 'wide';
    const dir = folder + '/' + (boards ? 'check-' : '') + mode;
    await mkdir(dir, { recursive: true });
    const short = boards ? 540 : 1080,
      long = Math.round((short * 16) / 9);
    const width = port ? short : long,
      height = port ? long : short;
    const page = await browser.newPage({ viewport: { width, height } });
    page.on('pageerror', (e) => {
      errors.push(e.stack || e.message);
      console.error(String(e));
    });
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    await page.goto(pathToFileURL(file).href);
    const shots = await page.evaluate(() => SanVero.initialise());
    const frames = selected.length
      ? selected
      : boards
        ? thumbFrames
        : Array.from({ length: 1 + end - start }, (_, i) => start + i);
    const startTime = Date.now();
    for (const frame of frames) {
      if (errors.length) throw Error(errors.join('\n'));
      const pic = await page.evaluate((f) => SanVero.render(f), frame);
      const data = pic ? Buffer.from(pic, 'base64') : await page.screenshot({ type: 'jpeg', quality: 98 });
      await writeFile(dir + '/' + String(frame).padStart(4, '0') + '.jpg', data);
      if (!boards && (frame % 90 === 0 || frame === end))
        console.log(mode, frame, 'of', end, Math.round((Date.now() - startTime) * 0.001) + 's');
    }
    await page.close();
    if (boards) {
      const samples = await Promise.all(
        frames.map(async (frame) => [
          frame,
          (await readFile(dir + '/' + String(frame).padStart(4, '0') + '.jpg')).toString('base64'),
        ]),
      );
      const cols = port ? 6 : 4,
        tw = port ? 219 : 340,
        th = port ? 390 : 191;
      const sheet = await browser.newPage({
        viewport: { width: tw * cols, height: (th + 20) * Math.ceil(samples.length / cols) },
      });
      await sheet.setContent(
        '<style>body{display:grid;margin:0;background:#111b20;color:#efd7a9;font:13px monospace;grid-template-columns:repeat(' +
          cols +
          ',1fr)} img{display:block;width:100%}span{display:block;height:20px;line-height:20px;padding-left:9px}</style>' +
          samples
            .map(
              ([f, data]) =>
                '<div><img src="data:image/jpeg;base64,' +
                data +
                '"><span>' +
                f +
                ' / ' +
                (f / 30).toFixed(2) +
                's</span></div>',
            )
            .join(''),
      );
      await sheet.screenshot({ path: folder + '/board-' + mode + '.jpg', quality: 93, fullPage: true });
      await sheet.close();
    }
    console.log(mode, frames.length, 'frames', shots.length, 'shots', width + 'x' + height);
  }
} finally {
  await browser.close();
}
