import { advance, bird, chevron } from '../dom';
import { Show } from '../show';
import { numbered, play } from './base';

export function ration(d: Show) {
  const names = ['Clinic', 'Widow', 'Twins', 'Boatman'];
  const roman = ['I', 'II', 'III', 'IV'];
  const right = [2, 3, 0, 1];
  return play(
    d,
    'ration',
    {
      paper: true,
      label: 'Comune di San Vero   /   24 aprile',
      title: 'Four baskets, four tickets',
      task: 'Choose a ticket, then choose its basket. The chalk marks and the municipal order are copied below.',
      hints: [
        'The clinic and the boatman must sit next to each other, in that order from right to left.',
        'The twins take I, boatman II, clinic III and widow IV.',
      ],
    },
    (b) => {
      b.panel.innerHTML = `<div class="sorting"><div class="coupon-list">${names.map((v, i) => `<button data-index="${i}"><small>0${i + 1}  /  PANE</small>${v}<i>${bird}</i></button>`).join('')}</div>
    <div class="baskets">${roman.map((v, i) => `<button data-index="${i}"><small>${v} <em class="keys-only"> · &nbsp; Key ${i + 5}</em></small><span class="assignment"></span></button>`).join('')}</div>
    <div class="inknotes"><div><h3>Chalk marks</h3><p>Clinic immediately after boatman.<br>Twins get an odd number.</p></div><div><h3>Municipal order</h3><p>Widow gets IV.<br>Boatman cannot take I.</p></div><button class="press stamp">Stamp ${chevron}</button></div></div>`;
      let picked = 0;
      const slots = [-1, -1, -1, -1],
        tickets = b.all('.coupon-list button'),
        bins = b.all('.baskets button');
      function show() {
        tickets.forEach((v, i) => {
          v.classList.toggle('picked', i === picked);
          v.classList.toggle('used', slots.includes(i) && i !== picked);
          bins[i].querySelector('.assignment')!.textContent = names[slots[i]] ?? '—';
          bins[i].classList.toggle('filled', slots[i] !== -1);
        });
      }
      function select(i: number) {
        picked = i;
        show();
        d.fx('page');
      }
      function place(i: number) {
        if (picked < 0) {
          if (slots[i] !== -1) {
            picked = slots[i];
            slots[i] = -1;
            show();
            d.fx('page');
          } else b.fail('First choose a ticket above.');
          return;
        }
        const old = slots.indexOf(picked);
        if (old !== -1) slots[old] = -1;
        slots[i] = picked;
        picked = names.findIndex((_, j) => !slots.includes(j));
        show();
        d.fx('page');
        b.say(
          picked < 0
            ? 'All four assigned. Stamp them with Enter.'
            : 'Next ticket in hand. You can change any assignment.',
        );
      }
      const test = () => {
        if (slots.includes(-1)) {
          b.fail('One coupon per basket. Fill all four.');
          return;
        }
        if (slots[3] !== 1) {
          b.fail('The widow was promised the last basket.');
          return;
        }
        if (slots[0] === 3) {
          b.fail('The boatman is still on the water when the first basket is collected.');
          return;
        }
        if (slots.indexOf(0) !== slots.indexOf(3) + 1) {
          b.fail('The clinic has to follow the boatman immediately.');
          return;
        }
        d.fx('stamp');
        b.ok('Stamped. Four loaves can go out this evening.');
      };
      tickets.forEach((v, i) => (v.onclick = () => select(i)));
      bins.forEach((v, i) => (v.onclick = () => place(i)));
      b.on('.stamp', test);
      b.key = (k) => {
        const i = numbered(k, 8);
        if (i >= 0) i < 4 ? select(i) : place(i - 4);
        else if (advance(k)) test();
      };
      b.reveal = () => {
        slots.splice(0, 4, ...right);
        picked = -1;
        show();
        test();
      };
      show();
      b.say('Keys 1–4 select a ticket. Keys 5–8 put it in a basket.');
    },
  );
}

export function carbon(d: Show) {
  const order = [5, 6, 0, 2, 8, 4, 7, 1, 3];
  return play(
    d,
    'carbon',
    {
      paper: true,
      label: 'Loading office   /   carbon copy',
      title: 'The torn order',
      task: 'Choose two scraps to swap them. Rebuild the order using the type, border and rubber stamp.',
      hints: [
        'Look for the four corners of the blue frame. The district heading goes at the top.',
        'Put the town emblem in the top left. The red stamp belongs at the bottom right. The middle row starts with “Collect”.',
      ],
    },
    (b) => {
      const sheet = `<div class="copy-sheet"><div class="copy-inner"><div class="sheethead">${bird} DISTRICT TRANSPORT</div>
      <p class="sheetcode">REQUISITION &nbsp; 617 &nbsp; / &nbsp; SAN VERO</p><p class="sheetrow">Collect 36 women at the lower<br>station. First car at 06.00. Use<br>pay and bread to call them in.</p>
      <p class="sheettail">25 APRIL 1945<br>Signed &nbsp; A. Cavalli</p><b>PORTERS</b></div></div>`;
      b.panel.innerHTML = `<div class="scrapwork"><div class="scraps">${order.map((_, i) => '<button data-index="' + i + '">' + sheet + '</button>').join('')}</div>
      <div class="fragment-note"><h3>Order 617</h3><p>There’s still blue ink on the desk. A second sheet was torn into nine pieces.</p><div class="count"></div><button class="press read">Check page ${chevron}</button></div></div>`;
      const scraps = b.all('.scraps button');
      let from = -1;
      function draw() {
        scraps.forEach((v, i) => {
          const sh = v.firstElementChild as HTMLElement,
            j = order[i];
          sh.style.transform = 'translate(' + (-(j % 3) * 100) / 3 + '%,' + (-Math.floor(j / 3) * 100) / 3 + '%)';
          v.classList.toggle('picked', i === from);
          v.setAttribute('aria-label', 'Piece ' + (i + 1));
        });
        const n = order.filter((v, i) => i === v).length;
        b.get('.count').innerText = n + ' / 9 in place';
      }
      function choose(i: number) {
        d.fx('page');
        if (from >= 0) {
          [order[from], order[i]] = [order[i], order[from]];
          from = -1;
        } else from = i;
        draw();
        if (order.every((v, i) => v === i)) b.say('The border is whole. Check the page.');
      }
      function test() {
        if (order.some((v, i) => i !== v)) {
          b.fail('The lines still break. Match the edges and the words across the joins.');
          return;
        }
        b.ok('The order is legible now. Read the other side.');
        d.fx('stamp');
      }
      scraps.forEach((v, i) => (v.onclick = () => choose(i)));
      b.on('.read', test);
      b.key = (k) => {
        const n = numbered(k, 9);
        if (n >= 0) choose(n);
        else if (advance(k)) test();
      };
      b.reveal = () => {
        order.sort((a, b) => a - b);
        from = -1;
        draw();
        test();
      };
      b.say('Click a pair, or use keys 1–9 from top left to bottom right. Enter checks the sheet.');
      draw();
    },
  );
}

export function restore(d: Show) {
  const lines = [
    ['Cup', 'Two taps on the rim.', 'cup'],
    ['Answer', '“Occupied!”', 'click'],
    ['Window', 'The sash goes up.', 'lift'],
    ['Bird', 'Four notes in the wrong season.', 'bird'],
    ['Laugh', 'A crack in the middle of a laugh.', 'laugh'],
  ] as const;
  const order = [3, 0, 4, 2, 1];
  return play(
    d,
    'restore',
    {
      label: 'Test recording   /   before the cut',
      title: 'Put the room back',
      task: 'Swap two grooves at a time to restore the breakfast game. Each piece plays when picked.',
      hints: [
        'The bird could only come in through an open window. The door was answered first.',
        'From top to bottom, use Cup, Answer, Window, Bird, Laugh.',
      ],
    },
    (b) => {
      b.panel.innerHTML = `<div class="splice"><div class="strips">${order.map((_, i) => '<button><kbd>' + (i + 1) + '</kbd><strong></strong><span></span></button>').join('')}</div>
    <aside class="card"><h3>Breakfast rules</h3><p>Knock with a spoon.<br>Answer before you open.</p><p>The bird gets in through the window.</p><p>Whoever laughs loses.</p><button class="press check">Cut side B ${chevron}</button></aside></div>`;
      const strips = b.all('.strips button');
      let from = -1;
      function draw() {
        strips.forEach((v, i) => {
          const [title, desc] = lines[order[i]];
          v.querySelector('strong')!.textContent = title;
          v.querySelector('span')!.textContent = desc;
          v.classList.toggle('active', i === from);
        });
      }
      function choose(i: number) {
        d.fx(lines[order[i]][2]);
        if (from < 0) from = i;
        else {
          [order[from], order[i]] = [order[i], order[from]];
          from = -1;
        }
        draw();
      }
      function test() {
        if (order.some((v, i) => i !== v)) {
          b.fail('Something happens too soon. Check the breakfast rules.');
          return;
        }
        d.fx('disc');
        b.ok('One whole take. I can even hear the spoon.');
      }
      strips.forEach((v, i) => (v.onclick = () => choose(i)));
      b.key = (k) => {
        const n = numbered(k, 5);
        if (n >= 0) choose(n);
        else if (advance(k)) test();
      };
      b.on('.check', test);
      b.reveal = () => {
        order.sort((a, b) => a - b);
        from = -1;
        draw();
        test();
      };
      b.say('Use keys 1–5 or pick two pieces. Cut the side with Enter.');
      draw();
    },
  );
}
