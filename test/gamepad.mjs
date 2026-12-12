import { chromium, webkit } from 'playwright';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const has = (n) => process.argv.includes('--' + n);
const engine = has('webkit') ? webkit : chromium,
  release = has('release'),
  ps = has('ps');
const out = resolve(
  'build/tests',
  'controller-' + (has('webkit') ? 'apple' : 'chrome') + (release ? '-release' : ''),
);
await mkdir(out, { recursive: true });
const errors = [],
  log = [],
  shots = new Set();
const record = (...x) => {
  log.push(x.join(' '));
  console.log(...x);
};
const browser = await engine.launch({
  headless: true,
  ...(has('webkit')
    ? {}
    : {
        args: [
          '--enable-gpu',
          '--use-gl=angle',
          '--use-angle=metal',
          '--enable-unsafe-swiftshader',
          '--disable-backgrounding-occluded-windows',
        ],
      }),
});
const page = await browser.newPage({
  viewport: has('small') ? { width: 848, height: 560 } : { width: 1120, height: 700 },
});
page.setDefaultTimeout(7500);
page.on('pageerror', (e) => errors.push(e.stack || String(e)));
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text());
});
const shot = async (n) => {
  if (shots.has(n)) return;
  shots.add(n);
  await page.waitForTimeout(305);
  await page.screenshot({ path: out + '/' + n + '.jpg', quality: 92 });
};
const wait = async (q) => page.locator(q).first().waitFor({ state: 'visible', timeout: 8500 });
const pause = (ms) => page.waitForTimeout(ms);
const check = async (fn, timeout = 5000) => page.waitForFunction(fn, null, { timeout });
await page.addInitScript((ps) => {
  const pad = {
    index: 1,
    id: ps ? 'Sony DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c)' : 'Xbox Wireless Controller',
    connected: true,
    mapping: 'standard',
    axes: [0, 0, 0, 0],
    buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })),
  };
  Object.defineProperty(navigator, 'getGamepads', {
    configurable: true,
    value: () => [null, pad.connected ? pad : null],
  });
  window.virtual = pad;
  const frame = () => new Promise((r) => requestAnimationFrame(r));
  window.pressOnController = async (values) => {
    for (const n of values) {
      await frame();
      pad.buttons[n].pressed = true;
      pad.buttons[n].value = 1;
      await frame();
      pad.buttons[n].pressed = false;
      pad.buttons[n].value = 0;
      await frame();
    }
  };
}, ps);
const keys = { a: 0, b: 1, x: 2, y: 3, l: 4, r: 5, t: 6, f: 7, v: 8, m: 9, u: 12, d: 13, '<': 14, '>': 15 };
const press = async (seq) =>
  page.evaluate(
    (arr) => window.pressOnController(arr),
    [...seq].map((k) => keys[k]),
  );
const axes = async (x, y, u = 0, v = 0) =>
  page.evaluate(
    (a) => {
      window.virtual.axes = a;
    },
    [x, y, u, v],
  );
async function grid(q, values, width) {
  for (const n of values) {
    const from = await page.locator(q).evaluateAll((a) => a.findIndex((b) => b.classList.contains('pad-cursor')));
    assert(from !== -1, 'No focus ' + q);
    const x = (n % width) - (from % width),
      y = Math.floor(n / width) - Math.floor(from / width);
    await press((x < 0 ? '<' : '>').repeat(Math.abs(x)) + (y < 0 ? 'u' : 'd').repeat(Math.abs(y)) + 'a');
  }
}
async function solve(n) {
  record('Solving', n, await page.locator('.tool h2').innerText());
  await shot('tool-' + n);
  const errorsInView = await page.evaluate(() => {
    const tool = document.querySelector('.tool'),
      bounds = tool.getBoundingClientRect();
    const flags = ['.tool-head', '.apparatus', '.bench-guide', '.tool-foot'].map((q) =>
      tool.querySelector(q).getBoundingClientRect(),
    );
    return flags
      .map((v, i) => [i, v.height, v.bottom - bounds.bottom, i > 0 ? v.top - flags[i - 1].bottom : 0])
      .filter(([, h, off, dist]) => h < 2 || off > 3 || dist < -2);
  });
  assert.deepEqual(errorsInView, []);
  if (n === 1 || n === 28) {
    for (const hz of n === 1 ? [243, 352, 418] : [304, 462]) {
      const cur = parseInt(await page.locator('.carrier strong').innerText());
      const delta = hz - cur;
      await press(
        (delta < 0 ? 'l' : 'r').repeat(Math.floor(Math.abs(delta) / 9)) +
          (delta < 0 ? '<' : '>').repeat(Math.round((Math.abs(delta) % 9) / 3)),
      );
      assert(!(await page.locator('.log').isDisabled()), 'Missed station ' + hz);
      await press('a');
    }
  } else if (n === 2) {
    await press('addam');
    await wait('.side-view');
    await press('m');
    assert.equal(await page.locator('.wires path').count(), 3);
    // Quay to B, cabin to headphones and studio to transmitter.
    await press('addaa' + 'uuaa' + 'uua');
    assert.equal(await page.locator('.wires path').count(), 12);
    await shot('patch-connected');
    await press('r');
  } else if (n === 3) {
    await press('>>>xa');
  } else if (n === 8) {
    await grid('.coupon-list button,.baskets button', [2, 4, 3, 5, 0, 6, 1, 7], 4);
    await press('r');
  } else if (n === 9 || n === 18 || n === 21) {
    await press('lab');
    const order = n === 9 ? [0, 0, 1, 2, 0, 1, 0, 3] : n === 18 ? [2, 1, 0, 2, 1, 0] : [0, 2, 1, 3];
    await grid('.pads button', order, 4);
    await press('xr');
  } else if (n === 15 || n === 24) {
    const positions = n === 15 ? [5, 6, 0, 2, 8, 4, 7, 1, 3] : [3, 0, 4, 2, 1],
      pick = [];
    for (const [i, v] of positions.entries()) {
      if (i === v) continue;
      const j = positions.indexOf(i);
      pick.push(i, j);
      [positions[i], positions[j]] = [positions[j], positions[i]];
    }
    await grid(n === 15 ? '.scraps button' : '.strips button', pick, n === 15 ? 3 : 1);
    await press('r');
  } else if (n === 29) {
    const start = [12, 5, 9, 3, 12, 12, 12, 3, 12, 9, 5, 10, 6, 10, 12, 6];
    const end = [6, 10, 12, 9, 9, 12, 3, 12, 6, 3, 10, 5, 3, 10, 9, 3];
    let last = 4;
    for (const j of [4, 0, 1, 2, 6, 7, 11, 15]) {
      const dx = (j % 4) - (last % 4),
        dy = Math.floor(j / 4) - Math.floor(last / 4);
      last = j;
      let actions = (dx < 0 ? '<' : '>').repeat(Math.abs(dx)) + (dy < 0 ? 'u' : 'd').repeat(Math.abs(dy));
      while (start[j] !== end[j]) {
        start[j] = ((start[j] << 1) & 15) | (start[j] >> 3);
        actions += 'a';
      }
      await press(actions);
    }
    await wait('.status.on');
    await press('r');
  } else if (n === 33) {
    await press('auuuu>ddddd>uuuu');
    assert.equal(await page.locator('.sweet').count(), 3);
    await press('x');
    await shot('listen');
    await press('xr');
  } else throw new Error('Unrecognized puzzle ' + n);
  await page.waitForFunction(() => !document.querySelector('.tool'), null, { timeout: 7400 });
}
async function hudChecks() {
  await shot('walk');
  await axes(0.07, -0.09, 0.052, 0.059);
  await pause(241);
  const bearing = () => page.locator('.marker.current').evaluate((e) => e.style.transform);
  const before = await bearing();
  await pause(225);
  assert.equal(before, await bearing());
  await axes(0.6, -0.81, 0.499, -0.271);
  await pause(336);
  await axes(0, 0);
  await pause(100);
  assert.notEqual(before, await bearing());
  await press('x');
  await wait('.listening');
  await press('<');
  await wait('.audible');
  await shot('ear');
  await press('b');
  await press('v');
  await wait('.journal');
  await press('la');
  await shot('journal');
  await press('b');
  await press('m');
  await wait('.side-view');
  await shot('pause');
  await press('b');
  await page.evaluate(() => (window.virtual.connected = false));
  await wait('.side-view');
  await check(() => !document.body.dataset.pad);
  await page.evaluate(() => (window.virtual.connected = true));
  await check(() => document.body.dataset.pad);
  await press('a');
  await wait('#hud');
  record('Deadzone, analog movement/look, hearing, history, pause and hot reconnect passed.');
}
try {
  await page.goto(pathToFileURL(resolve(release ? 'Normal Service.html' : 'build/dev.html')).href);
  await wait('#front');
  if (!release) await page.evaluate(() => (game.fast = true));
  await check(() => document.body.dataset.pad);
  assert.equal(await page.evaluate(() => document.body.dataset.pad), ps ? 'ps' : 'xbox');
  await shot('title');
  await axes(0, 0.84);
  await pause(151);
  await axes(0, 0);
  await pause(84);
  assert.equal((await page.locator('.menu .sel').innerText()).toLowerCase(), 'settings');
  await press('a');
  await wait('.settings-view');
  await press('>d<b');
  await wait('#front');
  await press('ua');
  const seen = new Set(),
    solved = new Set();
  let decisions = 0,
    last = '',
    at = Date.now();
  while (true) {
    const state = await page.evaluate(() => {
      const val = JSON.parse(localStorage.getItem('it.sanvero.normal-service.v1') || '{}');
      const q = (sel) => document.querySelector(sel);
      const kind = q('.credit-view')
        ? 'end'
        : q('.tool')
          ? 'tool'
          : q('.slate')
            ? 'slate'
            : q('.line-view')
              ? 'line'
              : q('.options')
                ? 'choice'
                : q('.paper-view')
                  ? 'paper'
                  : q('.chapter')
                    ? 'chapter'
                    : q('#hud:not(.hidden)')
                      ? 'free'
                      : 'cut';
      return { step: val.step ?? 0, kind, text: q('#sceneui')?.innerText?.slice(0, 155) };
    });
    if (errors.length) throw Error(errors.join('\n'));
    const k = JSON.stringify(state);
    if (k === last) {
      if (Date.now() - at > 14800) throw Error('Stalled ' + k);
      await pause(71);
      continue;
    }
    at = Date.now();
    last = k;
    if (state.kind === 'cut') {
      await pause(59);
      continue;
    }
    if (state.kind === 'end') {
      const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('it.sanvero.normal-service.v1')));
      assert.equal(saved.finished, true);
      assert.equal(saved.answers.end, 'signal');
      assert.equal(decisions, 15);
      assert.equal(seen.size, 37);
      assert.equal(solved.size, 12);
      await shot('credits');
      await press('a');
      await wait('#front');
      await press('da');
      await wait('.side-view');
      await press('b');
      record(
        'COMPLETE',
        decisions,
        'choices',
        solved.size,
        'puzzles',
        seen.size,
        'objectives. Only virtual gamepad used.',
      );
      break;
    }
    if (state.kind === 'free' && !seen.has(state.step)) {
      seen.add(state.step);
      record('Step', state.step);
      if (state.step === 0) await hudChecks();
      await press('y');
    } else if (state.kind === 'choice') {
      decisions++;
      await pause(117);
      if (decisions === 1) {
        await press('d');
        await shot('choice');
      }
      if (decisions === 14) await press('d');
      await press('a');
    } else if (state.kind === 'tool') {
      await solve(state.step);
      solved.add(state.step);
    } else if (['line', 'slate', 'paper', 'chapter'].includes(state.kind)) {
      if (state.kind === 'line' && state.step === 0 && !shots.has('dialogue')) {
        await shot('dialogue');
        await page.evaluate(() => (window.virtual.buttons[0].pressed = true));
        await pause(550);
        await page.evaluate(() => (window.virtual.buttons[0].pressed = false));
        await pause(71);
        assert((await page.locator('.spoken').textContent()).includes('hail'));
      } else await press('a');
    }
    await writeFile(out + '/log.txt', log.join('\n'));
  }
} catch (e) {
  console.error(e, errors);
  await shot('fail');
  process.exitCode = 1;
} finally {
  await writeFile(out + '/log.txt', log.join('\n'));
  await browser.close();
}
