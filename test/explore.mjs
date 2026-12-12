import { chromium, webkit } from 'playwright';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
const web = process.argv.includes('--webkit');
const base = 'build/explore/' + (web ? 'webkit' : 'chrome');
await mkdir(base, { recursive: true });
const br = await (web ? webkit : chromium).launch({
  headless: true,
  ...(web
    ? {}
    : {
        args: [
          '--enable-gpu',
          '--use-gl=angle',
          '--use-angle=metal',
          '--enable-unsafe-swiftshader',
          '--ignore-gpu-blocklist',
        ],
      }),
});
const page = await br.newPage({ viewport: { width: 896, height: 590 } });
const errors = [];
page.on('pageerror', (e) => {
  errors.push(e.stack || e.message);
});
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text());
});
const shot = async (n) => {
  await page.waitForTimeout(432);
  await page.screenshot({ path: base + '/' + n + '.jpg', quality: 94 });
};
const key = (k) => page.keyboard.press(k);
const wait = async (q) => page.locator(q).first().waitFor({ state: 'visible', timeout: 8500 });
try {
  await page.goto(pathToFileURL(resolve('build/dev.html')).href);
  await page.waitForFunction(() => window.game?.film.rendered >= 2);
  await page.evaluate(() => game.sample(0));
  await shot('start');
  await key('l');
  await wait('.listening');
  await key('1');
  await wait('.listening.audible');
  await shot('listen');
  await key('2');
  await page.waitForFunction(() => game.progress.seen.filter((s) => s.startsWith('sound')).length === 2);
  await key('j');
  await key('ArrowLeft');
  await wait('.echo');
  await shot('notebook');
  assert.equal(await page.locator('.echo').count(), 2);
  await page.locator('.echo').first().click();
  await key('j');
  const v = await page.evaluate(() => game.walk.position);
  await page.keyboard.down('w');
  await page.waitForTimeout(411);
  await page.keyboard.up('w');
  const u = await page.evaluate(() => game.walk.position);
  assert(Math.hypot(u[0] - v[0], u[1] - v[1]) > 0.4);
  await page.mouse.move(473, 310);
  await page.mouse.down();
  await page.mouse.move(683, 370, { steps: 10 });
  await page.mouse.up();
  const q = await page.evaluate(() => game.walk.position);
  assert(Math.abs(q[2] - u[2]) > 0.32);
  await key('Escape');
  await wait('.side-view');
  await shot('paused');
  await key('ArrowDown');
  await key('ArrowDown');
  await key('Enter');
  await wait('.settings-view');
  await key('ArrowUp');
  await key('ArrowRight');
  await shot('settings');
  await key('Escape');
  await key('Escape');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('it.sanvero.normal-service.v1')));
  assert.equal(saved.seen.length, 2);
  await page.reload();
  await wait('#front');
  await page.evaluate(() => (game.fast = true));
  await key('Enter');
  await wait('#hud');
  const restored = await page.evaluate(() => game.walk.position);
  for (let i = 0; i < 4; i++) assert(Math.abs(restored[i] - q[i]) < 0.01);
  console.log('Keyboard, drag, listening, notebook, pause, settings and position restore passed.');
  await page.evaluate(() => game.sample(2, 'patch'));
  await key('1');
  await key('7');
  await key('Escape');
  await wait('.side-view');
  await key('Enter');
  assert.equal(await page.locator('.wires path').count(), 3);
  for (const k of '283546') await key(k);
  await key('Enter');
  await page.waitForFunction(() => !document.querySelector('.tool'));
  console.log('Partial switchboard state survives pause.');
  for (const step of [2, 6, 13, 20, 28, 34]) {
    await page.evaluate((step) => game.sample(step), step);
    const list = await page.evaluate(() => game.walk.stage.spots.map((s) => s.id));
    const goal = await page.evaluate(() => game.walk.goal.id);
    for (const id of list) {
      if (goal === id) continue;
      const outcome = await page.evaluate(async (id) => {
        const w = game.walk,
          d = game.show;
        const spot = w.stage.spots.find((s) => s.id === id);
        w.go(spot);
        for (let i = 0; i < 500 && d.kind === 'free' && w.ticket; i++) w.update(0.041);
        const dist = Math.hypot(w.x - spot.at[0], w.z - spot.at[2]);
        if (d.kind === 'free') return [false, dist, w.position];
        for (let n = 0; n < 40 && d.kind !== 'free'; n++) {
          await new Promise((r) => setTimeout(r, 9));
          d.tick(0.12);
          d.key('Enter', {});
        }
        return [d.kind === 'free' && game.progress.seen.includes(id), dist, w.position];
      }, id);
      assert(outcome[0], step + ' unworkable ' + id + ' ' + JSON.stringify(outcome));
    }
    await key('l');
    await key('1');
    await page.waitForFunction(() => game.progress.seen.some((s) => s.startsWith('sound')), null, { timeout: 5500 });
    await key('2');
    await page.waitForFunction(() => game.progress.seen.filter((s) => s.startsWith('sound')).length === 2, null, {
      timeout: 4800,
    });
    await key('l');
    console.log(
      'Act at step',
      step,
      'tested',
      list.length - 1,
      'optional interactions, both ambient recordings. Memory',
      await page.evaluate(() => game.film.gl.info.memory),
    );
  }
  await page.setViewportSize({ width: 1440, height: 810 });
  await page.evaluate(() => game.sample(19));
  await shot('quay');
  await page.evaluate(() => game.sample(33, 'mix'));
  await shot('balance');
  await page.evaluate(() => game.sample(35, 'journal'));
  await shot('book');
  assert.deepEqual(errors, []);
  console.log('Exploration checks complete.');
} catch (e) {
  console.log(String(e), errors);
  await shot('FAIL');
  process.exitCode = 1;
} finally {
  await br.close();
}
