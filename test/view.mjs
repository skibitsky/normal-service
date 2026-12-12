import { chromium, webkit } from 'playwright';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdir } from 'node:fs/promises';
const out = 'build/screens';
await mkdir(out, { recursive: true });
const web = !!process.env.WEBKIT;
const browser = await (web ? webkit : chromium).launch({
  headless: true,
  ...(web
    ? {}
    : {
        args: [
          '--enable-gpu',
          '--use-gl=angle',
          '--use-angle=metal',
          '--enable-webgl',
          '--ignore-gpu-blocklist',
          '--enable-unsafe-swiftshader',
          '--disable-backgrounding-occluded-windows',
        ],
      }),
});
try {
  const p = await browser.newPage({
    viewport: { width: Number(process.env.W || 928), height: Number(process.env.H || 580) },
  });
  p.on('pageerror', (e) => console.log(e));
  p.on('console', (m) => {
    if (m.type() !== 'warning' || !m.text().includes('ReadPixels'))
      console.log(m.type() + ':', m.text().slice(0, 3200));
  });
  const start = Date.now();
  await p.goto(pathToFileURL(resolve('build/dev.html')).href);
  await p.waitForFunction(() => window.game?.film.rendered >= 2, null, { timeout: 20000 });
  console.log(
    await p.evaluate(() => {
      const { film } = game;
      const gl = film.gl.getContext();
      return [
        gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL || gl.RENDERER),
        film.calls,
        film.gl.info.memory,
      ];
    }),
  );
  for (const entry of process.argv.length > 2 ? process.argv.slice(2) : ['cover']) {
    const [id, ...params] = entry.split(':');
    await p.evaluate(
      async ({ id, params }) => {
        if (id === 'play') await game.sample(+params[0], params[1]);
        else if (id !== 'cover') await game.view(id, params);
        if (location.hash === '#hide') document.getElementById('stage').style.display = 'none';
      },
      { id, params },
    );
    await p.waitForTimeout(740);
    await p.screenshot({ path: out + '/' + entry.replaceAll(':', '-') + '.jpg', quality: 94, timeout: 30000 });
    console.log(
      entry,
      Date.now() - start,
      await p.evaluate(() => [game.film.rendered, game.film.calls, game.film.gl.info.memory]),
    );
  }
} finally {
  await browser.close();
}
