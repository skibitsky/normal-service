import { chromium } from 'playwright';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { writeFile, mkdir } from 'node:fs/promises';
const out = 'build/boards';
await mkdir(out, { recursive: true });
const browser = await chromium.launch({
  args: ['--enable-gpu', '--use-gl=angle', '--use-angle=metal', '--enable-unsafe-swiftshader'],
});
const page = await browser.newPage({ viewport: { width: 720, height: 450 } });
page.on('pageerror', console.error);
try {
  await page.goto(pathToFileURL(resolve('build/dev.html')).href);
  await page.waitForFunction(() => window.game?.film.rendered >= 2);
  for (const id of process.argv.length > 2
    ? process.argv.slice(2)
    : ['studio', 'square', 'quay', 'dream', 'morning', 'ride', 'return']) {
    const data = await page.evaluate(async (id) => {
      await game.view(id, []);
      const { film } = game,
        s = film.stage;
      s.displayTureen = true;
      const views = Object.keys(s.views);
      views.unshift('spawn');
      const w = 320,
        h = 200;
      const canvas = document.createElement('canvas');
      canvas.width = 4 * w;
      canvas.height = (h + 20) * Math.ceil(views.length / 4);
      const c = canvas.getContext('2d');
      c.fillStyle = '#06121d';
      c.fillRect(0, 0, canvas.width, canvas.height);
      c.fillStyle = '#eeddc6';
      c.font = '14px monospace';
      for (const [i, name] of views.entries()) {
        film.place(name === 'spawn' ? s.spawn : s.views[name]);
        s.observer.copy(film.cam.position);
        for (let j = 0; j < 20; j++) s.update(0.045);
        film.lastMirror = -10;
        film.draw(i + 2, 0, 0.316);
        const x = (i % 4) * w,
          y = Math.floor(i / 4) * (h + 20);
        c.drawImage(film.canvas, x, y, w, h);
        c.fillText(name, x + 7, y + h + 16);
      }
      return canvas.toDataURL('image/jpeg', 0.91).split(',')[1];
    }, id);
    await writeFile(out + '/' + id + '.jpg', Buffer.from(data, 'base64'));
    console.log(id);
  }
} finally {
  await browser.close();
}
