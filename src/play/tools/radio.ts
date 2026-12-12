import { glyph, prompts } from '../gamepad';
import { clamp } from '../../math';
import { advance, bird, chevron } from '../dom';
import { Show } from '../show';
import { Cue, down, queueScore, shut } from '../sound';
import { keyDirection, numbered, play, slide } from './base';

export function tune(d: Show, morning = false) {
  const channels = morning
    ? ([
        [
          304,
          'Lugano',
          'The roads north are full of German vehicles. Families on foot are being turned back.',
          'port',
        ],
        [
          462,
          'Milan',
          'A woman reads the names of striking factories. She has to slow down to turn the page.',
          'bird',
        ],
      ] as const)
    : ([
        [
          243,
          'London',
          'British news in Italian. The Allies are across the Po. The announcer sounds tired.',
          'chime',
        ],
        [
          352,
          'District relay',
          'An official bulletin. The northbound roads are reserved for the German army.',
          'recall',
        ],
        [418, 'Cabin 2', 'Nino tests the cabin line. “Three, two, one. Never count upwards in a lift.”', 'bell'],
      ] as const);
  return play(
    d,
    'receiver',
    {
      title: morning ? 'Before the bulletin' : 'The shortwave band',
      label: 'Radiola   /   receiver',
      task:
        'Slide the red needle or use the arrow keys. When a signal comes through clearly, [log it]. Find all ' +
        (morning ? 'two' : 'three') +
        ' signals.',
      hints: [
        'Each pale strip on the scale holds one signal. Watch the tuning lamp as you sweep.',
        'The signals are at ' + channels.map((c) => c[0]).join(', ') + ' metres. Log each one with Enter.',
      ],
    },
    (b) => {
      b.panel.innerHTML = `<div class="dial-frame">
      <div class="pointers">${Array.from({ length: 61 }, (_, i) => `<i class="${i % 5 === 0 ? 'big' : ''}">${i % 10 === 0 ? '<span>' + (200 + i * 5) + '</span>' : ''}</i>`).join('')}</div>
      <div class="freq"><div class="broadcasts">${channels.map(([v]) => `<i style="left:${(v - 200) / 3}%"></i>`).join('')}</div><div class="needle"></div></div>
      <div class="scale-names">LONDRA &nbsp; • &nbsp; PARIGI &nbsp; • &nbsp; TORINO &nbsp; • &nbsp; ROMA &nbsp; • &nbsp; MILANO &nbsp; • &nbsp; BERNA</div></div>
      <div class="tuner"><div class="wheel"><i></i></div><div class="signal"><div class="carrier"><i></i><strong></strong><span></span></div><div class="message"></div></div><button class="press log">Log signal ${chevron}</button></div>
      <div class="received">${channels.map((_, i) => '<div>0' + (i + 1) + ' &nbsp; —</div>').join('')}</div>`;
      let value = morning ? 376 : 274;
      const logged = new Set<number>();
      let heard = -1,
        last = -1;
      const set = (v: number) => {
        if (b.finish) return;
        value = clamp(Math.round(v), 200, 500);
        const offsets = channels.map(([hz]) => Math.abs(value - hz));
        const i = offsets.indexOf(Math.min(...offsets));
        const q = clamp(1 - offsets[i] / 20, 0, 1);
        const index = offsets[i] <= 5 ? i : -1;
        b.get('.needle').style.left = (value - 200) / 3 + '%';
        b.get('.wheel i').style.transform = 'rotate(' + (value - 350) * 1.57 + 'deg)';
        b.get('.carrier strong').innerText = value + ' m';
        b.get('.carrier span').innerText = index >= 0 ? channels[i][1] : q > 0.06 ? 'Faint signal' : 'Static';
        b.get('.carrier i').style.opacity = String(0.17 + 0.83 * q);
        b.get('.message').innerText =
          index >= 0
            ? channels[i][2]
            : q > 0
              ? 'A voice is coming through. Make a smaller adjustment.'
              : 'Wind, interference, the motor upstairs.';
        if (index !== heard && index >= 0) d.fx(channels[i][3] as Cue);
        heard = index;
        const btn = b.get<HTMLButtonElement>('.log');
        btn.disabled = heard === -1 || logged.has(heard);
        btn.innerHTML = logged.has(heard) ? 'Logged ✓' : 'Log signal ' + chevron;
        if (b.duration - last > 0.087) {
          d.audio.tuning(q, value / 300);
          last = b.duration;
        }
      };
      slide(b.get('.dial-frame'), (v) => set(200 + ((v * 871 - 35) / 801) * 300));
      b.get('.dial-frame').onwheel = (e) => {
        e.preventDefault();
        set(value + Math.sign(e.deltaY));
      };
      const log = () => {
        if (heard < 0) {
          b.fail('Find a clear voice first. The lamp will shine steadily.');
          return;
        }
        if (logged.has(heard)) return;
        d.fx('stamp');
        logged.add(heard);
        const el = b.all('.received div')[heard];
        el.classList.add('received-ok');
        el.innerText = channels[heard][1] + '   /   ' + channels[heard][0] + ' m';
        set(value);
        if (logged.size === channels.length) b.ok('All signals logged. The receiver is clear.');
        else
          b.say(
            (channels.length - logged.size === 1 ? 'One signal' : 'Two signals') +
              ' left to log. Sweep the other pale strips.',
          );
      };
      b.on('.log', log);
      b.say('The wavelength runs from 200 to 500 metres. The dial moves in either direction.');
      b.key = (key, e) => {
        if (advance(key)) log();
        else if (keyDirection(key)) set(value + keyDirection(key) * (e.shiftKey ? 9 : 3));
      };
      b.reveal = () => {
        channels.forEach(([hz]) => {
          set(hz);
          log();
        });
      };
      set(value);
    },
  );
}

export function patch(d: Show) {
  const left = ['Square', 'Quay', 'Cabin 2', 'Studio'],
    right = ['Headphones', 'Transmitter', 'Cutter A', 'Cutter B'];
  const solution = [2, 3, 0, 1],
    colors = ['#e46837', '#e8ae43', '#76bbb4', '#dbccb0'];
  return play(
    d,
    'patch',
    {
      label: 'Line exchange   /   01',
      title: 'Set the recording lines',
      task: 'Pick a socket on the left, then its partner on the right. Reuse a socket to unplug the old lead.',
      hints: [
        'Square and quay both need a cutter. The square must be recorded first.',
        'Connect Square to A and Quay to B. Plug Cabin 2 into Headphones and Studio into Transmitter.',
      ],
    },
    (b) => {
      const make = (arr: string[], side: string) =>
        '<div class="jacks ' +
        side +
        '">' +
        arr
          .map(
            (v, i) =>
              '<button data-n="' +
              i +
              '"><kbd>' +
              (side === 'src' ? i + 1 : i + 5) +
              '</kbd> ' +
              v +
              ' <i></i></button>',
          )
          .join('') +
        '</div>';
      b.panel.innerHTML = `<div class="patch">
      <div class="loom">${make(left, 'src')}<svg class="wires" viewBox="0 0 540 363"></svg>${make(right, 'snk')}</div>
      <aside class="card"><h3>Night routine</h3><p>First sound from the square. Second from the quay.</p><p>Cutter A runs before B.</p><p>Keep the cabin in my ear and only the studio on air.</p><button class="press test">Test lines ${chevron}</button></aside></div>`;
      let pairs = [-1, -1, -1, -1],
        selected = -1;
      const leftBtns = b.all('.src button'),
        rightBtns = b.all('.snk button');
      function show() {
        leftBtns.forEach((v, i) => {
          v.classList.toggle('picked', i === selected);
          v.classList.toggle('plugged', pairs[i] !== -1);
          v.style.setProperty('--wire', pairs[i] === -1 && selected !== i ? '#181c1b' : colors[i]);
          rightBtns[i].style.setProperty('--wire', colors[pairs.indexOf(i)] || '#181c1b');
        });
        const cables = pairs.map((j, i) => {
          if (j < 0) return '';
          const start = 50 + i * 85.6,
            end = 50 + j * 85.6;
          const path = 'M171 ' + start + ' C216 ' + (start + 57) + ' 293 ' + (end + 101) + ' 369 ' + end;
          return (
            '<path d="' +
            path +
            '" stroke="#191d1b" stroke-width="14"/><path d="' +
            path +
            '" stroke="' +
            colors[i] +
            '" stroke-width="9"/><path d="' +
            path +
            '" stroke="#ffedc466" stroke-width="2"/>'
          );
        });
        b.get('.wires').innerHTML = cables.join('');
      }
      function choose(i: number) {
        selected = i;
        d.fx('click');
        show();
        b.say(left[i] + ' selected. Choose a destination on the right.');
      }
      function connect(j: number) {
        if (selected < 0) {
          b.fail('Select a source on the left first.');
          return;
        }
        const i = pairs.indexOf(j);
        if (i >= 0) pairs[i] = -1;
        pairs[selected] = j;
        d.fx('switch');
        selected = -1;
        show();
        b.say(
          pairs.includes(-1) ? 'Connect the remaining leads.' : 'All four leads are in. Test the lines with Enter.',
        );
      }
      function test() {
        if (pairs.includes(-1)) {
          b.fail('All four lines need a plug.');
          return;
        }
        const n = pairs.filter((v, i) => v === solution[i]).length;
        if (n === 4) {
          b.ok('Two cutters ready. Cabin in my ear, studio on air.');
          return;
        }
        b.fail(
          4 -
            n +
            ' lines crossed. ' +
            (pairs[2] !== 0
              ? 'I need to hear the cabin.'
              : pairs[3] !== 1
                ? 'Only the studio goes to the transmitter.'
                : 'Check the order of the cutters.'),
        );
      }
      leftBtns.forEach((v, i) => (v.onclick = () => choose(i)));
      rightBtns.forEach((v, i) => (v.onclick = () => connect(i)));
      b.on('.test', test);
      b.key = (k) => {
        const i = numbered(k, 8);
        if (i >= 0) i < 4 ? choose(i) : connect(i - 4);
        else if (advance(k)) test();
      };
      b.reveal = () => {
        pairs = solution.slice();
        show();
        test();
      };
      b.say('Use the numbered keys or click the sockets. Test all four when ready.');
      show();
    },
  );
}

export function audition(d: Show) {
  const grooves = [
    ['An engine starts. Someone gets out. The engine is still running.', 'lift'],
    ['Small change in a saucer. Two spoons striking a cup.', 'cup'],
    ['Four notes. A woman trying to imitate a bird.', 'bird'],
    ['A bright laugh, twice. Then a sharp intake of breath.', 'laugh'],
    ['The room after everyone has left it.', 'air'],
  ] as const;
  return play(
    d,
    'disc',
    {
      label: 'Record library   /   RSV 14',
      title: 'Cue the laugh',
      task: 'Move the pickup across the grooves. Find [the first laugh] on the test recording and mark the start.',
      hints: [
        'Start near the outside of the disc. The woman whistles just before she laughs.',
        'Select groove 4, then mark the start.',
      ],
    },
    (b) => {
      b.panel.innerHTML = `<div class="lathe">
      <div class="platter"><div class="wax"><div class="label-disc">${bird}<strong>14</strong><small>PROVA</small></div></div><div class="pickup"><i></i><b></b></div></div>
      <div class="listen"><div class="fine">Side A &nbsp; / &nbsp; August 1938</div>
      <div class="grooves">${grooves.map((_, i) => '<button>' + (i + 1) + '</button>').join('')}</div>
      <div class="sample"></div>
      <div class="buttonline"><button class="ghost again">Replay</button><button class="press mark">Mark start ${chevron}</button></div></div></div>`;
      let index = 0;
      const go = (i: number) => {
        index = clamp(i, 0, 4);
        d.audio.hushVocal();
        b.all('.grooves button').forEach((el, j) => el.classList.toggle('active', j === index));
        b.get('.sample').innerText = grooves[index][0];
        b.get('.pickup').style.transform = 'rotate(' + (-1.3 + 6.531 * index) + 'deg)';
        d.audio.crackle(0, 0.438, 0.046);
        d.fx(grooves[index][1], 0.091);
      };
      b.all('.grooves button').forEach((v, i) => (v.onclick = () => go(i)));
      const mark = () => {
        if (index === 3) b.ok('The laugh is marked. One revolution before the breath.');
        else b.fail('That’s not the laugh. Listen to another groove.');
      };
      b.on('.again', () => go(index));
      b.on('.mark', mark);
      b.key = (k) => {
        const i = numbered(k, 5);
        if (i >= 0) go(i);
        else if (keyDirection(k)) go(index + keyDirection(k));
        else if (advance(k)) mark();
        else if (k === 'r') go(index);
      };
      b.reveal = () => {
        go(3);
        mark();
      };
      b.say('Choose a numbered groove or use the arrow keys. Enter to mark the start.');
      go(0);
    },
  );
}

export function mix(d: Show) {
  const a = d.a;
  const labels = [
    ['I', 'Bread', a.queue === 'empty' ? 'Empty tin' : 'Full tray'],
    ['II', 'Cable car', a.signal === 'closed' ? 'Suspended' : 'Boarding'],
    ['III', 'Disc 14', a.laugh === 'whole' ? 'Uncut take' : 'Clean laugh'],
  ];
  const want = [6, 3, 8],
    levels = [2, 8, 4];
  return play(
    d,
    'mix',
    {
      label: 'Studio   /   on air at 06.00',
      title: 'Balance the three sides',
      task: 'Bring each channel into its [gold band]. Slide the faders or select with 1–3 and adjust with ↑ ↓. Check the mix before going live.',
      hints: [
        'The discs were cut at different volumes. Each fader has its own gold mark.',
        'Set Bread to 6, Cable car to 3 and Disc 14 to 8. Then check the mix.',
      ],
    },
    (b) => {
      b.panel.innerHTML = `<div class="mix"><div class="faders">${labels
        .map(
          ([n, v, sub], i) => `
      <div class="channel"><button class="listen-ch">${n} &nbsp; ${v}<small>${sub}</small></button>
      <div class="track"><div class="marks">${Array.from({ length: 11 }, (_, j) => '<i class="' + (10 - j === want[i] ? 'safe' : '') + '">' + (10 - j) + '</i>').join('')}</div>
      <span></span></div><output></output></div>`,
        )
        .join('')}</div>
      <aside><div class="vu"><b>VU</b><i></i></div><button class="monitor"><i></i> Play mix ${prompts('· P', glyph('west'))}</button><button class="press test">Check mix ${chevron}</button></aside></div>`;
      const strips = b.all('.channel');
      let index = 0;
      let monitor: ReturnType<typeof d.audio.monitor>,
        playing = -1,
        until = 0,
        all = false,
        needle = -33;
      const volume = (i: number) =>
        levels[i] === 0 ? 0 : Math.min(1.48, Math.pow(10, (levels[i] - want[i]) * 0.077));
      const listen = b.get('.monitor');
      function stop() {
        monitor?.stop();
        monitor = undefined;
        playing = -1;
        all = false;
        listen.innerHTML = '<i></i> Play mix ' + prompts('· P', glyph('west'));
        strips.forEach((ch) => ch.classList.remove('hearing'));
      }
      b.dispose = stop;
      function draw() {
        strips.forEach((ch, i) => {
          ch.classList.toggle('picked', index === i);
          ch.querySelector('span')!.style.bottom = levels[i] * 10 + '%';
          const out = ch.querySelector('output')!;
          out.innerText = (levels[i] === want[i] ? '✓ ' : '') + ' ' + levels[i];
          ch.classList.toggle('sweet', levels[i] === want[i]);
        });
        const diff = levels[index] - want[index];
        b.get('.vu i').style.transform = 'rotate(' + clamp(diff * 7, -46, 46) + 'deg)';
        b.say(
          labels[index][1] +
            ' • ' +
            (diff === 0 ? 'Level set.' : diff > 0 ? 'Too loud. Lower the fader.' : 'Too quiet. Raise the fader.'),
        );
      }
      function playSample(i: number, chain = false) {
        stop();
        playing = index = i;
        all = chain;
        draw();
        listen.innerHTML = '<i></i> Stop ' + prompts('· P', glyph('west'));
        strips[i].classList.add('hearing');
        monitor = d.audio.monitor(volume(i), () => {
          if (i === 0) d.audio.sequence([...queueScore, ...(a.queue === 'empty' ? [2, 2] : [4])], 'pad', 0.272);
          else if (i === 1) d.audio.sequence(a.signal === 'closed' ? shut : down, 'bell', 0.372);
          else {
            if (a.laugh === 'whole') d.fx('bird');
            d.fx('laugh', a.laugh === 'whole' ? 1.621 : 0);
          }
        });
        until = b.duration + [3.128, 2.822, a.laugh === 'whole' ? 4.684 : 2.983][i];
      }
      function playAll() {
        if (playing >= 0) {
          stop();
          draw();
        } else playSample(0, true);
      }
      b.tick = (dt) => {
        if (playing < 0 || b.finish) return;
        const signal = monitor?.read() ?? 0;
        needle += (clamp(-46 + signal * 710, -46, 46) - needle) * (1 - Math.exp(-dt * 17));
        b.get('.vu i').style.transform = 'rotate(' + needle + 'deg)';
        if (b.duration >= until) {
          if (all && playing < 2) playSample(playing + 1, true);
          else {
            stop();
            draw();
          }
        }
      };
      function move(i: number, v: number) {
        const value = clamp(Math.round(v), 0, 10);
        if (levels[i] !== value) d.fx('click');
        levels[i] = value;
        index = i;
        if (playing === i) monitor?.level(volume(i));
        draw();
      }
      b.on('.monitor', playAll);
      strips.forEach((ch, i) => {
        slide(ch.querySelector('.track')!, (v) => move(i, v * 10), 'y');
        ch.querySelector('button')!.onclick = () => playSample(i);
      });
      const check = () => {
        stop();
        const wrong = levels.findIndex((v, i) => v !== want[i]);
        if (wrong === -1) b.ok('Levels steady. The next voice goes out across the lake.');
        else {
          index = wrong;
          draw();
          b.fail(
            'Check ' + labels[index][1] + '. The slider is too ' + (levels[index] > want[index] ? 'high.' : 'low.'),
          );
        }
      };
      b.on('.test', check);
      b.key = (k) => {
        const i = numbered(k, 3);
        if (i >= 0) playSample(i);
        else if (k === 'p' || k === 'P') playAll();
        if (k === 'ArrowLeft' || k === 'ArrowRight') {
          index = (index + keyDirection(k) + 3) % 3;
          draw();
        }
        if (k === 'ArrowUp' || k === 'ArrowDown') move(index, levels[index] - keyDirection(k));
        if (advance(k)) check();
      };
      b.reveal = () => {
        want.forEach((v, i) => move(i, v));
        check();
      };
      draw();
    },
  );
}
