import { chromium, webkit } from 'playwright';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const has = (x) => process.argv.includes('--' + x);
const param = (key, alt) => process.argv.find((s) => s.startsWith('--' + key + '='))?.split('=')[1] || alt;
const route = param('route', 'live');
const paced = has('timed'),
  release = has('release') || paced,
  webkitTest = has('webkit');
const name = param('name', (paced ? 'timed-' : release ? 'release-' : 'dev-') + route);
const out = resolve('build/tests', name);
await mkdir(out, { recursive: true });
const errors = [],
  log = [],
  screens = [],
  hints = has('assist'),
  clickWalk = has('mouse');
const record = (...data) => {
  log.push(data.join(' '));
  console.log(...data);
};
const w = Number(param('width', paced ? 1280 : 1060));
const h = Number(param('height', paced ? 800 : 672));
const browser = await (webkitTest ? webkit : chromium).launch({
  headless: true,
  ...(webkitTest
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
          '--disable-renderer-backgrounding',
        ],
      }),
});
const page = await browser.newPage({ viewport: { width: w, height: h } });
page.on('pageerror', (e) => {
  errors.push(e.stack || e.message);
  record('pageerror', String(e));
});
page.on('console', (m) => {
  if (m.type() === 'error' || (m.type() === 'warning' && !m.text().includes('ReadPixels'))) {
    errors.push(m.text());
    record(m.type(), m.text().slice(0, 200));
  }
});
page.setDefaultTimeout(9500);
const press = (key) => page.keyboard.press(key);
const click = (s, i = 0) => page.locator(s).nth(i).click({ timeout: 4500 });
const sleep = (ms) => page.waitForTimeout(ms);
const start = Date.now();
let last = Date.now(),
  prev = '',
  words = 0,
  steps = 0,
  dept = 0;
const elapsed = () => Math.round((Date.now() - start) / 100) / 10;
const screenshot = async (id) => {
  if (!screens.includes(id)) {
    screens.push(id);
    await page.screenshot({ path: out + '/' + id + '.jpg', quality: 92, timeout: 14000 });
  }
};
const stamp = async () => {
  await writeFile(out + '/log.txt', log.join('\n') + '\n');
  await writeFile(out + '/steps.json', JSON.stringify(history, null, 2));
};
const history = [];
const read = (txt) => {
  const count = String(txt || '')
    .trim()
    .split(/\s+/)
    .filter((s) => /[a-z0-9]/i.test(s)).length;
  words += count;
  return count;
};
const waitForReading = async (t, extra = 0) => {
  const n = read(t);
  if (paced) await sleep((60000 / Number(param('wpm', 208))) * n + Number(param('turn', 440)) + extra);
};
const settings =
  route === 'script'
    ? [1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1]
    : route === 'signal'
      ? [0, 1, 1, 0, 0, 0, 0, 1, 1, 0, 1, 0, 0, 1, 2]
      : [0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
let chooseN = 0;
async function device(index) {
  if (has('shots') || paced) await screenshot('puzzle-' + index);
  const title = await page.locator('.tool h2').innerText();
  record('Device', index, title);
  const intro = await page.locator('.tool-head p').innerText();
  await waitForReading(intro, 1650);
  const pace = async () => {
    if (paced) await sleep(930);
  };
  const keys = async (seq) => {
    for (const k of seq) {
      await press(k === ' ' ? 'Space' : k);
      await pace();
    }
  };
  if (hints) {
    await keys('hh');
    await page.locator('.solution').waitFor({ state: 'visible' });
    await press('g');
  } else if (index === 1 || index === 28) {
    const freq = index === 1 ? [243, 352, 418] : [304, 462];
    const rect = await page.locator('.freq').boundingBox();
    if (index === 1 && has('negative')) {
      await press('Enter');
      assert((await page.locator('.feedback').innerText()).includes('clear'));
    }
    for (const n of freq) {
      const x = rect.x + (rect.width * (n - 200)) / 300;
      await page.mouse.click(x, rect.y + 26);
      const text = await page.locator('.message').innerText();
      await waitForReading(text, 1000);
      await click('.log');
      await pace();
    }
  } else if (index === 2) {
    if (paced) await waitForReading(await page.locator('.card').innerText(), 3500);
    if (has('negative')) {
      await keys('15263748');
      await press('Enter');
      assert.equal(await page.locator('.feedback.fail').count(), 1);
    }
    await keys('17283546');
    if (has('shots')) await screenshot('wired');
    await press('Enter');
  } else if (index === 3) {
    for (let i = 0; i < 4; i++) {
      await press(String(i + 1));
      await waitForReading(await page.locator('.sample').innerText(), 550);
    }
    await press('Enter');
  } else if (index === 8) {
    if (paced) await waitForReading(await page.locator('.inknotes').innerText(), 7300);
    await keys('35461728');
    await press('Enter');
  } else if (index === 9 || index === 18 || index === 21) {
    if (paced) {
      await press('r');
      await sleep(3660);
      await waitForReading(await page.locator('.cue-strip').innerText());
    }
    const closed = await page.locator('.tool-head h2').innerText();
    const solution =
      index === 9
        ? '11231214'
        : index === 18
          ? closed.toLowerCase().includes('suspended')
            ? '321321'
            : '123123'
          : '1324';
    if (has('negative') && index === 9) {
      await keys('12341234');
      await press('Enter');
      assert.equal(await page.locator('.feedback.fail').count(), 1);
      await press('c');
    }
    await keys(solution);
    if (paced) {
      await press('p');
      await sleep(3200);
    }
    await press('Enter');
  } else if (index === 15 || index === 24) {
    const arr = index === 15 ? [5, 6, 0, 2, 8, 4, 7, 1, 3] : [3, 0, 4, 2, 1];
    if (paced) await sleep(index === 15 ? 12400 : 5180);
    for (let i = 0; i < arr.length; i++) {
      if (arr[i] === i) continue;
      const j = arr.indexOf(i);
      if (paced) await sleep(index === 15 ? 2230 : 1190);
      await keys(String(i + 1) + String(j + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    if (has('shots')) await screenshot('restored-' + index);
    await press('Enter');
  } else if (index === 29) {
    const arr = [12, 5, 9, 3, 12, 12, 12, 3, 12, 9, 5, 10, 6, 10, 12, 6];
    const solution = [6, 10, 12, 9, 9, 12, 3, 12, 6, 3, 10, 5, 3, 10, 9, 3];
    for (const n of [4, 0, 1, 2, 6, 7, 11, 15]) {
      if (paced) await sleep(1280);
      for (let j = 0; j < 4 && arr[n] !== solution[n]; j++) {
        await click('.contacts button', n);
        arr[n] = ((arr[n] << 1) & 15) | (arr[n] >> 3);
        if (paced) await sleep(548);
      }
    }
    assert.equal(await page.locator('.status.on').count(), 1);
    if (has('shots')) await screenshot('connected');
    await press('Enter');
  } else if (index === 33) {
    const vals = [6, 3, 8];
    for (let i = 0; i < 3; i++) {
      await click('.listen-ch', i);
      if (paced) await sleep(3600);
      const box = await page.locator('.track').nth(i).boundingBox();
      await page.mouse.click(box.x + box.width * 0.5, box.y + box.height * (1 - vals[i] * 0.1));
      await pace();
    }
    if (has('shots')) await screenshot('mastered');
    await press('Enter');
  } else throw new Error('unexpected tool at ' + index);
  await page.waitForFunction(() => !document.querySelector('.tool'), null, { timeout: 8500 });
}

async function current() {
  return page.evaluate(() => {
    const $ = (s) => document.querySelector(s),
      t = (s) => $(s)?.innerText || '';
    const saved = JSON.parse(localStorage.getItem('it.sanvero.normal-service.v1') || '{}');
    const page = $('.credit-view')
      ? 'end'
      : $('.slate')
        ? 'slate'
        : $('.choice-view')
          ? 'choice'
          : $('.line-view')
            ? 'line'
            : $('.paper-view')
              ? 'paper'
              : $('.tool')
                ? 'tool'
                : $('.chapter')
                  ? 'chapter'
                  : document.querySelector('#hud:not(.hidden)')
                    ? 'free'
                    : 'cut';
    const words =
      page === 'line'
        ? t('.spoken')
        : page === 'choice'
          ? t('.options')
          : page === 'paper'
            ? t('.copy')
            : page === 'free'
              ? t('#objective p')
              : t('.slate article');
    const marker = $('.current.marker');
    const box = marker?.getBoundingClientRect();
    return {
      page,
      text: words,
      index: saved.step ?? 0,
      goal: t('#objective p'),
      visible: !!(box && (box.x > 1 || box.y > 1)),
      x: box?.x,
      y: box?.y,
      kind: window.game?.show?.kind,
      where: window.game?.walk?.position,
      path: window.game?.walk?.path?.length,
      who: t('.speaker'),
      choiceCount: document.querySelectorAll('.options button').length,
    };
  });
}
try {
  await page.goto(pathToFileURL(resolve(release ? 'Normal Service.html' : 'build/dev.html')).href);
  await page.locator('#front button').first().waitFor({ state: 'visible', timeout: 20000 });
  if (!release) await page.evaluate(() => (game.fast = true));
  if (has('shots')) await screenshot('title');
  if (has('settings')) {
    await click('.menu button', 1);
    await press('ArrowRight');
    await press('ArrowDown');
    await press('ArrowLeft');
    await press('Escape');
    assert(await page.locator('#front').isVisible());
  }
  await click('.menu button');
  const seen = new Set(),
    deadline = has('timed') ? 3950 : release ? 620 : 450;
  let activeWalk = false;
  while (elapsed() < deadline) {
    const state = await current();
    const { index, page: mode, text, kind } = state;
    if (errors.length > 0) throw new Error('render errors: ' + errors.join(',').slice(0, 800));
    if (mode === 'end') {
      const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('it.sanvero.normal-service.v1')));
      assert.equal(saved.finished, true);
      assert.equal(saved.step, 36);
      assert.equal(saved.answers.end, route);
      await sleep(300);
      await screenshot('credits');
      record('COMPLETE', elapsed() + 's', words, 'words', chooseN, 'choices', JSON.stringify(saved));
      await press('Enter');
      await page.locator('#front').waitFor({ state: 'visible' });
      assert((await page.locator('#front .menu').innerText()).toLowerCase().includes('replay the broadcast'));
      if (has('replay')) {
        await click('.menu button');
        await page.waitForSelector('#hud:not(.hidden)');
        assert.equal((await current()).index, 27);
        record('Replay opens act V');
      }
      break;
    }
    const key = [mode, index, state.who, text].join('/');
    if (prev === key) {
      if (Date.now() - last > 18000) throw new Error('Stalled ' + JSON.stringify(state));
      await sleep(mode === 'cut' || mode === 'free' ? 66 : 112);
      continue;
    }
    last = Date.now();
    prev = key;
    if (mode === 'cut') {
      await sleep(45);
      continue;
    }
    history.push({ t: elapsed(), ...state });
    if (mode === 'free') {
      if (!seen.has(index)) {
        seen.add(index);
        steps++;
        record('Act step', index, elapsed() + 's', text);
        if (has('shots') || paced) await screenshot('free-' + index);
        await stamp();
        if (has('settings') && index === 0) {
          await press('j');
          await page.waitForSelector('.journal');
          await press('j');
          await press('Escape');
          await page.waitForSelector('.side-view');
          await press('Enter');
        }
        if (has('reload') && [3, 14, 30].includes(index)) {
          await page.reload();
          await page.waitForSelector('#front .menu button');
          if (!release) await page.evaluate(() => (game.fast = true));
          await click('#front .menu button');
          await page.waitForSelector('#hud:not(.hidden)');
          assert.equal((await current()).index, index);
          record('Restored', index);
        }
        if (paced) await sleep(3250 + Math.random() * 2450);
        if ((clickWalk || paced) && state.visible) {
          await page.mouse.click(state.x, state.y);
        } else await press('h');
        activeWalk = true;
      } else if (activeWalk && mode === 'free') {
        await press('h');
      }
      continue;
    }
    activeWalk = false;
    if (mode === 'tool') {
      await device(index);
      continue;
    }
    if (mode === 'chapter') {
      if (!paced) await press('Space');
      continue;
    }
    if (mode === 'slate') {
      await waitForReading(text, 980);
      await press('Enter');
      continue;
    }
    if (mode === 'choice') {
      const choice = settings[chooseN++] ?? 0;
      record('Decision', chooseN, index, choice);
      if (has('shots')) await screenshot('choice-' + chooseN);
      assert(choice < state.choiceCount);
      await waitForReading(text, 1830);
      if (!paced) await sleep(191);
      if (has('mouse')) await click('.options button', choice);
      else await press(String(choice + 1));
      continue;
    }
    if (mode === 'paper') {
      if (has('shots')) await screenshot('paper-' + index);
      await waitForReading(text, 1024);
      await press('Enter');
      continue;
    }
    if (mode === 'line') {
      if (has('shots') && index % 2 === 0) await screenshot('dialogue-' + index);
      await waitForReading(text);
      if (!paced) await sleep(release ? 139 : 27);
      if (has('mouse')) await page.mouse.click(w * 0.731, h * 0.863);
      else await press('Space');
    }
  }
  assert(elapsed() < deadline, 'test deadline');
  assert.equal(steps, 37);
} catch (e) {
  await screenshot('FAIL');
  record('Failure', elapsed(), String(e), JSON.stringify(await current()).slice(0, 620));
  record('last moments', JSON.stringify(history.slice(-3)));
  process.exitCode = 1;
} finally {
  await stamp();
  await browser.close();
}
