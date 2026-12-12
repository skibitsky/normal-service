import { build } from 'esbuild';
import assert from 'node:assert/strict';

async function source(file) {
  const result = await build({
    entryPoints: [file],
    loader: { '.wav': 'binary' },
    platform: 'node',
    bundle: true,
    format: 'esm',
    write: false,
  });
  return import('data:text/javascript;base64,' + Buffer.from(result.outputFiles[0].contents).toString('base64'));
}
const score = await source('src/story/score.ts');
const { liveWires, circuit, gridTarget } = await source('src/play/tools/score.ts');
const all = ['live', 'signal', 'script'];
let runs = 0;
for (const end of all)
  for (const signal of ['closed', 'down'])
    for (const queue of ['empty', 'full'])
      for (const freda of ['sick', 'list'])
        for (const pass of ['tear', 'save'])
          for (const file of ['copy', 'burn'])
            for (const laugh of ['whole', 'clean']) {
              const answers = { end, signal, queue, freda, pass, file, laugh };
              const result = score.outcome(answers);
              assert(result.n >= 0 && result.n <= 36);
              if (end === 'live' || (end === 'signal' && signal === 'closed')) assert.equal(result.n, 0);
              if (freda === 'sick') assert(result.n <= 32);
              if (end === 'script' && signal === 'down' && queue === 'full' && freda === 'list')
                assert.equal(result.n, 36);
              assert.equal(result.ledgers, pass === 'save');
              assert.equal(result.copied, file === 'copy');
              assert.equal(result.natural, laugh === 'whole');
              for (const [chapter, start] of [0, 5, 12, 20, 27, 34].entries()) {
                const old = {
                  answers,
                  seen: ['sound-0-0', 'cases', 'early-carbon'],
                  finished: true,
                  step: 36,
                  seconds: 1901,
                };
                const fresh = score.revisit(old, chapter);
                assert.equal(fresh.step, start);
                assert(!fresh.finished);
                assert.equal(fresh.answers.end, chapter === 5 ? end : undefined);
                assert.equal(fresh.answers.signal, chapter >= 3 ? signal : undefined);
                assert.equal(fresh.answers.queue, chapter >= 2 ? queue : undefined);
                assert.deepEqual(fresh.seen, ['sound-0-0']);
                assert.equal(score.cue(fresh.step).chapter, chapter);
                assert(!score.notebook(fresh).some((s) => s.includes('undefined')));
              }
              runs++;
            }
assert.equal(new Set(all.map((end) => score.outcome({ end }).title)).size, 3);
assert(!liveWires(circuit).has(15));
assert(liveWires(gridTarget).has(15) && gridTarget[15] & 2);
for (let i = 0; i < 16; i++) {
  let n = circuit[i];
  for (let j = 0; j < 4 && n !== gridTarget[i]; j++) n = ((n << 1) & 15) | (n >> 3);
  assert.equal(n, gridTarget[i]);
}
console.log(
  'Verified',
  runs,
  'combinations of broadcast, hotel, document and disc choices, all act reset boundaries and the switchboard solution.',
);
