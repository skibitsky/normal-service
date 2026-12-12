import { advance, chevron } from '../dom';
import { Show } from '../show';
import { down, effects, queueScore, shut, bird as tune } from '../sound';
import { numbered, play } from './base';

type Mode = 'queue' | 'bells' | 'bird';
export function perform(d: Show, mode: Mode, closed = false) {
  const bell = mode === 'bells',
    whistle = mode === 'bird';
  const labels = bell
    ? ['I · Low', 'II · Middle', 'III · High']
    : whistle
      ? ['Low', 'Second', 'Third', 'High']
      : [...effects.slice(0, 4)];
  const target = bell ? (closed ? shut : down) : whistle ? tune : queueScore;
  const task = bell
    ? 'Strike the three bells in the order on the brass plate. Record the six notes.'
    : whistle
      ? 'Answer the bird by playing the same four notes. The position of each mark shows its height.'
      : 'Tap the props in script order to make eight sounds. Take as long as you like between beats.';
  const phrasing = bell
    ? closed
      ? 'Service suspended'
      : 'Now boarding'
    : whistle
      ? 'Outside the window'
      : 'The bakery queue';
  const recipe = bell
    ? closed
      ? 'High, middle, low. Repeat once.'
      : 'Low, middle, high. Repeat once.'
    : whistle
      ? 'Low, third, second, high.'
      : 'Two heels. A coin drops into a tin. A heel, a coin, a heel. The bell rings.';
  return play(
    d,
    mode,
    {
      title: phrasing,
      label: bell ? 'Funivia   /   signal box' : whistle ? 'Kitchen window   /   1938' : 'Microphone 1   /   square',
      task,
      hints: [
        recipe,
        'Press the number keys in this order. ' + target.map((v) => v + 1).join('   ') + '   then Enter.',
      ],
    },
    (b) => {
      b.panel.innerHTML = `<div class="foley"><div class="cue-strip">${whistle ? '<div class="whistle-line">' + target.map((n) => '<i style="bottom:' + (n * 11 + 6) + 'px"></i>').join('') + '</div>' : '<b>CUE</b>' + recipe}<button class="listen-ref">▷ &nbsp; Listen</button></div>
      <div class="beats">${target.map(() => '<span></span>').join('')}</div>
      <div class="pads">${labels.map((v, i) => `<button class="pad"><kbd>${i + 1}</kbd>${v}</button>`).join('')}</div>
      <div class="buttonline"><button class="ghost undo">Undo</button><button class="ghost reset">Clear</button><button class="ghost replay">Play take</button><button class="press record">${whistle ? 'Answer' : 'Record'} ${chevron}</button></div></div>`;
      const notes: number[] = [];
      const cells = b.all('.beats span'),
        pads = b.all('.pad');
      let listen: number[] | null = null,
        start = 0,
        last = -1,
        accept = false;
      const dispatch = (n: number) => (bell ? d.audio.strike(n) : whistle ? d.audio.whistle(n) : d.audio.pad(n));
      function stop() {
        listen = null;
        last = -1;
        cells.forEach((el) => el.classList.remove('lit'));
        pads.forEach((el) => el.classList.remove('hit'));
        b.get('.listen-ref').innerText = '▷  Listen';
      }
      function draw() {
        cells.forEach((el, i) => {
          el.innerText = notes[i] === undefined ? '·' : labels[notes[i]].split(' · ')[0];
          el.classList.toggle('set', i < notes.length);
          el.classList.toggle('head', i === notes.length);
          el.classList.remove('wrong');
        });
      }
      function playBack(pattern: number[], final = false) {
        if (accept) return;
        stop();
        start = b.duration;
        last = -1;
        listen = pattern.slice();
        accept = final;
        if (!pattern.length) {
          b.fail('Play a note first.');
          return;
        }
        if (final) {
          b.el.classList.add('locked');
          b.say(whistle ? 'Listening…' : 'The stylus is down. Recording…');
        }
      }
      b.tick = () => {
        if (!listen) return;
        const t = b.duration - start;
        const i = Math.floor(t / (d.fast ? 0.012 : bell ? 0.499 : whistle ? 0.418 : 0.365));
        if (i === last) return;
        last = i;
        if (i >= listen.length) {
          stop();
          if (accept)
            b.ok(
              whistle
                ? 'The window is open.'
                : bell
                  ? 'Disc B cut. The bells are on the record.'
                  : 'The queue is on disc A.',
            );
          return;
        }
        dispatch(listen[i]);
        cells.forEach((v, j) => v.classList.toggle('lit', i === j));
        pads.forEach((v, j) => v.classList.toggle('hit', listen![i] === j));
      };
      function hit(i: number) {
        if (accept || b.finish) return;
        stop();
        if (notes.length >= target.length) {
          b.say('Take complete. Record it, undo a beat or clear the row.');
          return;
        }
        notes.push(i);
        dispatch(i);
        draw();
        b.say(
          notes.length === target.length
            ? 'Every place is filled. Confirm the take with Enter.'
            : 'Keep going. Backspace removes the last sound.',
        );
        if (d.prefs.motion)
          pads[i].animate(
            [
              { transform: 'translateY(4px)', filter: 'brightness(1.46)' },
              { transform: 'translateY(0)', filter: 'brightness(1)' },
            ],
            { duration: 189 },
          );
      }
      function undo(all = false) {
        if (accept) return;
        stop();
        if (all) notes.length = 0;
        else notes.pop();
        d.fx('switch');
        draw();
        b.say('Play the next sound.');
      }
      function check() {
        if (accept) return;
        stop();
        if (notes.length !== target.length) {
          b.fail('Fill every place first. ' + (target.length - notes.length) + ' to go.');
          return;
        }
        const i = target.findIndex((n, j) => notes[j] !== n);
        if (i !== -1) {
          cells[i].classList.add('wrong');
          b.fail('The first mismatch is beat ' + (i + 1) + '. Select a beat to start again from there.');
          return;
        }
        playBack(notes, true);
      }
      b.on('.record', check);
      b.on('.undo', () => undo());
      b.on('.reset', () => undo(true));
      b.on('.listen-ref', () => playBack(target));
      b.on('.replay', () => playBack(notes));
      pads.forEach((v, i) => (v.onclick = () => hit(i)));
      cells.forEach(
        (v, i) =>
          (v.onclick = () => {
            if (i < notes.length && !accept) {
              stop();
              notes.length = i;
              draw();
              b.say('Play from beat ' + (i + 1) + '.');
            }
          }),
      );
      b.key = (k) => {
        const i = numbered(k, labels.length);
        if (i >= 0) hit(i);
        else if (k === 'Backspace') undo();
        else if (k === 'Delete' || k === 'c') undo(true);
        else if (k === 'r') playBack(target);
        else if (k === 'p') playBack(notes);
        else if (advance(k)) check();
      };
      b.reveal = () => {
        if (accept) return;
        notes.splice(0, notes.length, ...target);
        draw();
        check();
      };
      b.say('Click a pad or use the number keys. R plays the cue. P plays your take.');
      draw();
      if (whistle) playBack(target);
    },
  );
}

// N,E,S,W occupy consecutive bits. A turn is a circular bit shift.
const rotate = (m: number) => ((m << 1) & 15) | (m >> 3);
export const circuit = [12, 5, 9, 3, 12, 12, 12, 3, 12, 9, 5, 10, 6, 10, 12, 6];
export const gridTarget = [6, 10, 12, 9, 9, 12, 3, 12, 6, 3, 10, 5, 3, 10, 9, 3];
export function liveWires(m: number[]) {
  const lit = new Set<number>();
  if (m[4] & 8) lit.add(4);
  for (const i of lit) {
    const row = Math.floor(i / 4),
      col = i % 4;
    for (const [offset, bit, opposite, ok] of [
      [-4, 1, 4, row > 0],
      [1, 2, 8, col < 3],
      [4, 4, 1, row < 3],
      [-1, 8, 2, col > 0],
    ] as const) {
      if (ok && m[i] & bit && m[i + offset] & opposite) lit.add(i + offset);
    }
  }
  return lit;
}
export function lineRepair(d: Show) {
  return play(
    d,
    'line',
    {
      title: 'A line to the hotel',
      label: 'Line exchange   /   night bell',
      task: 'Turn the brass contacts to join the studio on the left to the hotel on the right. Only the connected path needs to light up.',
      hints: [
        'Start at the glowing socket on the left. Turn each tile until the current reaches the next one.',
        'Go up from the left socket and travel across the top. Turn down in the third column, then right. Continue down the last column to the hotel.',
      ],
    },
    (b) => {
      const arr = [...circuit];
      b.panel.innerHTML = `<div class="repair"><div class="ceramic"><div class="terminal start">Studio</div><div class="terminal end">Hotel</div><div class="contacts">
      ${arr.map((_, i) => '<button aria-label="Turn contact ' + (i + 1) + '">' + [0, 1, 2, 3].map((d) => '<i style="transform:rotate(' + d * 90 + 'deg)"></i>').join('') + '<b></b></button>').join('')}</div></div>
      <aside class="repair-info"><h3>Hotel Orfeo</h3><p>Follow the live copper. A contact turns one quarter at a time.</p><div class="status"></div><button class="press ring">Ring hotel ${chevron}</button></aside></div>`;
      const cells = b.all('.contacts button');
      let index = 4,
        connected = false;
      function draw() {
        const lit = liveWires(arr);
        connected = lit.has(15) && Boolean(arr[15] & 2);
        cells.forEach((v, i) => {
          v.classList.toggle('live', lit.has(i));
          v.classList.toggle('sel', i === index);
          v.querySelectorAll('i').forEach(
            (el, j) => (el.style.visibility = arr[i] & (1 << j) ? 'visible' : 'hidden'),
          );
        });
        b.get('.end').classList.toggle('live', connected);
        b.get('.status').textContent = connected ? '●   LINE LIVE' : '○   NO CURRENT';
        b.get('.status').classList.toggle('on', connected);
      }
      function turn(i: number) {
        index = i;
        arr[i] = rotate(arr[i]);
        d.fx('switch');
        draw();
        if (connected) b.say('The hotel lamp is on. Press Enter to ring.');
      }
      function test() {
        if (connected) {
          d.fx('ring');
          b.ok('There’s a ringing in my ear.');
        } else b.fail('The current hasn’t reached the hotel. Follow the glowing line.');
      }
      b.key = (k) => {
        if (k === 'ArrowUp') index = (index + 12) % 16;
        else if (k === 'ArrowDown') index = (index + 4) % 16;
        else if (k === 'ArrowLeft') index = (index + 15) % 16;
        else if (k === 'ArrowRight') index = (index + 1) % 16;
        else if (k === 'Enter') test();
        else if (k === ' ' || k === 'e') turn(index);
        draw();
      };
      b.on('.ring', test);
      cells.forEach((v, i) => (v.onclick = () => turn(i)));
      b.reveal = () => {
        arr.splice(0, 16, ...gridTarget);
        draw();
        test();
      };
      b.say('Click a square to turn it. Or move with arrows and turn with Space.');
      draw();
    },
  );
}
