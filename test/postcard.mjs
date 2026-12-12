import { chromium } from 'playwright';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdir } from 'node:fs/promises';
const browser = await chromium.launch({
  args: ['--enable-gpu', '--use-gl=angle', '--use-angle=metal', '--enable-unsafe-swiftshader'],
});
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
const url = (name) => pathToFileURL(resolve(name)).href;
page.on('pageerror', console.error);
try {
  await page.goto(url('Normal Service.html'));
  await page.waitForSelector('#front h1');
  await page.waitForTimeout(1324);
  await page.screenshot({ path: 'art/title.jpg', quality: 94 });
  await page.goto(url('build/dev.html'));
  await page.waitForFunction(() => window.game?.film.rendered >= 2);
  for (const [scene, shot, file] of [
    ['studio', 'wide', 'studio'],
    ['square', 'square', 'square'],
    ['quay', 'night', 'pier'],
  ]) {
    await page.evaluate(
      async ([id, shot]) => {
        await game.view(id, [shot]);
      },
      [scene, shot],
    );
    await page.waitForTimeout(836);
    await page.screenshot({ path: 'art/' + file + '.jpg', quality: 93 });
  }
} finally {
  await browser.close();
}
