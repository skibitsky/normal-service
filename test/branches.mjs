import { chromium, webkit } from 'playwright';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
const web = process.argv.includes('--webkit');
const base = 'build/explore/' + (web ? 'webkit' : 'chrome');
await mkdir(base, { recursive: true });
const browser = await (web ? webkit : chromium).launch({
  headless: true,
  ...(web ? {} : { args: ['--enable-gpu', '--use-gl=angle', '--use-angle=metal', '--enable-unsafe-swiftshader'] }),
});
const page = await browser.newPage({ viewport: { width: 1250, height: 780 } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text());
});
const key = (k) => page.keyboard.press(k);
const frame = async (label) => {
  await page.waitForTimeout(507);
  await page.screenshot({ path: base + '/' + label + '.jpg', quality: 94 });
};
const wait = async (q) => page.locator(q).first().waitFor({ state: 'visible', timeout: 8500 });
try {
  await page.goto(pathToFileURL(resolve('build/dev.html')).href);
  await page.waitForFunction(() => window.game?.film.rendered >= 2);
  for (const [step, id, expected] of [
    [6, 'board', 8],
    [14, 'carbon', 16],
  ]) {
    await page.evaluate((step) => game.sample(step), step);
    const res = await page.evaluate(
      async ({ id, expected }) => {
        const w = game.walk,
          d = game.show;
        for (const item of [id, w.goal.id]) {
          w.go(w.stage.spots.find((s) => s.id === item));
          for (let i = 0; i < 480 && w.ticket; i++) w.update(0.034);
          let count = 0;
          while (d.kind !== 'free' && count++ < 155) {
            if (d.kind.startsWith('device:')) {
              d.key('h', {});
              d.key('h', {});
              d.key('g', {});
            } else d.key('Enter', {});
            d.tick(0.12);
            await new Promise((r) => setTimeout(r, 4));
          }
        }
        return { step: d.step, seen: d.progress.seen };
      },
      { id, expected },
    );
    assert.equal(res.step, expected);
    assert(res.seen.includes('early-' + id));
  }
  console.log('Both pairs of physical clues can be investigated in reverse order.');
  await page.evaluate(() => game.sample(33, 'mix'));
  await key('p');
  await frame('monitor');
  const current = await page.locator('.hearing').count();
  assert.equal(current, 1);
  await key('p');
  assert.equal(await page.locator('.hearing').count(), 0);
  await key('p');
  await page.waitForFunction(() => document.querySelector('.channel:last-child.hearing'), null, { timeout: 12000 });
  await key('h');
  await key('h');
  await key('g');
  await page.waitForFunction(() => !document.querySelector('.tool'), null, { timeout: 4000 });
  console.log('Monitor starts, stops and auditions all three tracks.');
  await page.evaluate(() => {
    const p = {
      step: 36,
      answers: {
        phone: 'joke',
        gift: 'give',
        pass: 'tear',
        end: 'signal',
        queue: 'full',
        laugh: 'whole',
        file: 'copy',
        signal: 'down',
      },
      seen: ['sound-0-0', 'cases', 'early-carbon'],
      seconds: 1901,
      finished: true,
    };
    game.saved = p;
    game.front();
  });
  await frame('finish-menu');
  await page.locator('#front button').nth(1).click();
  await wait('.side-view');
  await frame('replay-menu');
  await page.locator('.side-view button').nth(2).click();
  await wait('#hud:not(.hidden)');
  const save = await page.evaluate(() => game.saved);
  assert.equal(save.step, 12);
  assert.equal(save.answers.queue, 'full');
  assert.equal(save.answers.pass, undefined);
  assert.equal(save.completed.answers.pass, 'tear');
  assert.deepEqual(save.seen, ['sound-0-0']);
  await key('Escape');
  await page.locator('.side-view button').last().click();
  await wait('#front');
  assert.equal(await page.locator('#front .menu button').count(), 5);
  await page.locator('#front button').nth(2).click();
  await wait('.side-view');
  await key('Enter');
  await wait('#front');
  assert.equal(await page.evaluate(() => game.saved.step), 12);
  await page.locator('#front button').nth(2).click();
  await key('ArrowDown');
  await key('Enter');
  await wait('.slate');
  console.log('Completed-story chapter replay, answer rollback and new-game protection passed.');
  assert.deepEqual(errors, []);
} catch (e) {
  console.error(e, errors);
  await frame('branches-FAIL');
  process.exitCode = 1;
} finally {
  await browser.close();
}
