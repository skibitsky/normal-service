import { arrows, Button, glyph, prompts } from '../gamepad';
import type { Bench } from './base';

const buttonLabels: Record<string, string> = {
  receiver: 'Tune with ← →. Use the shoulders for large steps.',
  patch: 'Choose a source, then a destination.',
  disc: 'Change grooves with ← →.',
  ration: 'Select a ticket, then place it in a basket.',
  carbon: 'Choose two scraps to swap them.',
  restore: 'Choose two grooves to swap them.',
  line: 'Use the D-pad to select a contact.',
  mix: 'Use ← → for a channel and ↑ ↓ for its fader.',
};
const mainLabel: Record<string, string> = {
  receiver: 'Log',
  patch: 'Plug',
  disc: 'Mark start',
  ration: 'Select',
  carbon: 'Select',
  restore: 'Select',
  line: 'Turn',
  mix: 'Audition',
};
const submitLabel: Record<string, string> = {
  patch: 'Test',
  ration: 'Stamp',
  carbon: 'Check',
  restore: 'Cut side B',
  line: 'Ring',
  mix: 'Check mix',
  bird: 'Answer',
};
const padTools = ['queue', 'bells', 'bird'];
const inputGrids: Record<string, [string, number]> = {
  patch: ['.jacks button', 2],
  ration: ['.coupon-list button, .baskets button', 4],
  carbon: ['.scraps button', 3],
  restore: ['.strips button', 1],
  queue: ['.pad', 4],
  bells: ['.pad', 3],
  bird: ['.pad', 4],
};

export function benchGuide(name: string) {
  const confirm =
    name === 'receiver' || name === 'disc' ? '' : ' ' + glyph('rb') + ' ' + (submitLabel[name] ?? 'Record');
  const extra =
    name === 'mix' ? ' ' + glyph('west') + ' Play mix' : name === 'disc' ? ' ' + glyph('west') + ' Replay' : '';
  if (padTools.includes(name))
    return (
      '← →  ' +
      glyph('south') +
      ' Tap ' +
      glyph('east') +
      ' Undo ' +
      glyph('lb') +
      ' Cue ' +
      glyph('west') +
      ' Play' +
      confirm
    );
  return glyph('south') + ' ' + mainLabel[name] + extra + confirm;
}

export function padTask(name: string, original: string) {
  if (name === 'receiver')
    return 'Tune with ← → or the shoulders for large steps. Log each clear signal under the pale strips.';
  if (name === 'mix')
    return 'Bring each channel into its gold band. Use ← → to pick a channel and ↑ ↓ to adjust the level.';
  if (name === 'disc')
    return 'Change grooves with ← →. Find the first laugh on the test recording and mark the start.';
  return original;
}

// Both input schemes drive the same puzzle operations. A separate focus ring
// distinguishes the tile under the D-pad from a tile already picked up.
export class BenchPad {
  private index = 0;
  private cells: HTMLElement[] = [];
  private columns = 1;
  constructor(
    private b: Bench,
    private name: string,
  ) {
    const grid = inputGrids[name];
    if (grid) {
      this.columns = grid[1];
      this.cells = b.all(grid[0]);
      if (name === 'patch') this.cells = [0, 4, 1, 5, 2, 6, 3, 7].map((i) => this.cells[i]);
      this.highlight();
    }
  }
  private highlight() {
    this.cells.forEach((v, i) => v.classList.toggle('pad-cursor', i === this.index));
  }
  private move(button: Button) {
    const w = this.columns,
      h = this.cells.length / w,
      i = this.index;
    const dx = button === 'right' ? 1 : button === 'left' ? -1 : 0;
    const dy = button === 'down' ? 1 : button === 'up' ? -1 : 0;
    if (w === 1 || h === 1) this.index = (i + (dx || dy) + this.cells.length) % this.cells.length;
    else this.index = ((Math.floor(i / w) + dy + h) % h) * w + (((i % w) + dx + w) % w);
    this.highlight();
    this.b.d.fx('click');
  }
  private choose() {
    const b = this.b;
    this.cells[this.index].click();
    if (this.name === 'patch') {
      if (this.index % 2 === 0) this.index++;
      else {
        const next = b.all('.src button').findIndex((v) => !v.classList.contains('plugged'));
        this.index = next < 0 ? 0 : next * 2;
      }
    }
    if (this.name === 'ration') {
      if (this.index < 4) this.index += 4;
      else
        this.index = Math.max(
          0,
          b.all('.coupon-list button').findIndex((v) => v.classList.contains('picked')),
        );
    }
    this.highlight();
  }
  handle(button: Button) {
    const b = this.b;
    if (b.finish || b.el.classList.contains('locked')) return;
    if (button === 'north') return b.hint();
    if (button === 'lt' && !b.answer.classList.contains('gone')) return b.solve();
    const key = (value: string, shiftKey = false) => b.key?.(value, { shiftKey });
    const arrow = arrows[button];
    if (arrow) return this.cells.length ? this.move(button) : key(arrow);
    if (this.name === 'receiver' && (button === 'lb' || button === 'rb'))
      return key(button === 'lb' ? 'ArrowLeft' : 'ArrowRight', true);
    if (button === 'rb') return key('Enter');
    if (button === 'south') {
      if (this.cells.length) return this.choose();
      if (this.name === 'line') return key(' ');
      if (this.name === 'mix') return b.get('.picked .listen-ch').click();
      return key('Enter');
    }
    if (button === 'west') return key(this.name === 'disc' ? 'r' : 'p');
    if (padTools.includes(this.name)) {
      if (button === 'lb') return key('r');
      if (button === 'east') return key('Backspace');
      if (button === 'rt') return key('Delete');
    }
  }
}
export function benchMessage(name: string, html: string) {
  let pad = html;
  if (
    !html.startsWith('Press the number keys') &&
    /number keys|use keys|keys 1|numbered (keys|groove)|click a square|click a pair/i.test(html)
  ) {
    pad = buttonLabels[name] ?? 'Choose a sound with ← →. Right trigger clears the take.';
  }
  pad = pad
    .replaceAll('Enter', name === 'receiver' || name === 'disc' ? glyph('south') : glyph('rb'))
    .replace('Backspace', glyph('east'))
    .replace('Select a beat to start again from there.', 'Undo to that beat, then try again.')
    .replace(/Press the number keys in this order\. (.+?)   then/, 'Choose these pads in order. $1   then');
  return pad === html ? html : prompts(html, pad);
}
