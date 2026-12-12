import { glyph, prompts } from '../gamepad';
import { BenchPad, benchMessage, benchGuide, padTask } from './gamepad';
import { clamp } from '../../math';
import { advance, bird, div, rich, vinyl } from '../dom';
import { Action, Show } from '../show';

type Setup = { label: string; title: string; task: string; hints: string[]; paper?: boolean };
export const keyDirection = (key: string) =>
  key === 'ArrowLeft' || key === 'ArrowUp' || key === 'a' || key === 'w'
    ? -1
    : key === 'ArrowRight' || key === 'ArrowDown' || key === 'd' || key === 's'
      ? 1
      : 0;
export const numbered = (key: string, n: number) => (Number(key) > 0 && Number(key) <= n ? Number(key) - 1 : -1);
export class Bench {
  el: HTMLElement;
  panel: HTMLElement;
  feedback: HTMLElement;
  help: HTMLButtonElement;
  answer: HTMLButtonElement;
  key?: (key: string, event: Pick<KeyboardEvent, 'shiftKey'>) => void;
  tick?: (dt: number) => void;
  resize?: () => void;
  dispose?: () => void;
  reveal?: () => void;
  finish?: number;
  hints = 0;
  choice = 'ok';
  duration = 0;
  last = '';
  constructor(
    public d: Show,
    public name: string,
    public setup: Setup,
    public resolve: (value: string) => void,
  ) {
    const outer = div('device', d.root);
    const { paper, title, label, task } = setup;
    this.el = div(
      'tool ' + (paper ? 'paper' : 'bakelite'),
      outer,
      `
    <div class="tool-head"><div class="machine-id">${paper ? bird : vinyl} ${label}</div><h2>${title}</h2><p>${prompts(rich(task), rich(padTask(name, task)))}</p></div>
    <div class="apparatus"></div>
    <div class="pad-only bench-guide">${benchGuide(name)}</div>
    <div class="tool-foot"><p class="feedback" aria-live="polite"></p><button class="hint">${prompts('<kbd>H</kbd>', glyph('north'))} Hint</button><button class="solution gone">Let Ada do it</button></div>`,
    );
    this.panel = this.el.querySelector('.apparatus')!;
    this.feedback = this.el.querySelector('.feedback')!;
    this.help = this.el.querySelector('.hint')!;
    this.answer = this.el.querySelector('.solution')!;
    this.help.onclick = () => this.hint();
    this.answer.onclick = () => this.solve();
    if (setup.hints.length === 0) this.help.classList.add('gone');
    this.fit();
  }
  fit() {
    const scale = Math.min((innerWidth - 24) / 1016, (innerHeight - 24) / 679, 1.93);
    this.el.style.transform = 'translate(-50%,-50%) scale(' + scale + ')';
    this.resize?.();
  }
  solve() {
    if (!this.finish && this.hints >= this.setup.hints.length && this.reveal) this.reveal();
  }
  hint() {
    if (this.finish || !this.setup.hints.length) return;
    const i = Math.min(this.hints, this.setup.hints.length - 1);
    this.say(this.setup.hints[i], 'help');
    this.d.fx('page');
    this.hints++;
    if (this.hints >= this.setup.hints.length && this.reveal) {
      this.answer.classList.remove('gone');
      this.answer.innerHTML = prompts('<kbd>G</kbd>', glyph('lt')) + ' Let Ada do it';
    }
  }
  say(txt: string, tone = '') {
    if (this.last === txt + tone) return;
    this.last = txt + tone;
    this.feedback.innerHTML = benchMessage(this.name, rich(txt));
    this.feedback.className = 'feedback ' + tone;
  }
  ok(message: string, choice = 'ok', delay = 0.89) {
    if (this.finish) return;
    this.choice = choice;
    this.finish = this.duration + (this.d.fast ? 0.00001 : delay);
    this.el.classList.add('won');
    this.say(message, 'success');
    this.d.fx('win');
    this.help.classList.add('gone');
    this.answer.classList.add('gone');
  }
  fail(message: string) {
    this.say(message, 'fail');
    this.d.audio.note(117, 0.24, 0.062, { pitch: 84 });
    if (this.d.prefs.motion)
      this.panel.animate(
        [
          { transform: 'translateX(0)' },
          { transform: 'translateX(-4px)' },
          { transform: 'translateX(4px)' },
          { transform: 'translateX(0)' },
        ],
        { duration: 187 },
      );
  }
  buttons() {
    return Array.from(this.el.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')).filter(
      (b) => b.offsetWidth,
    );
  }
  action(): Action {
    const resize = () => this.fit();
    window.addEventListener('resize', resize);
    const gamepad = new BenchPad(this, this.name);
    let focusMode = false;
    this.el.addEventListener('pointerdown', () => {
      focusMode = false;
    });
    return {
      pad: (button) => {
        focusMode = false;
        gamepad.handle(button);
      },
      key: (key, event) => {
        if (this.finish) return;
        if (key === 'h' || key === 'H') return this.hint();
        if ((key === 'g' || key === 'G') && !this.answer.classList.contains('gone')) return this.solve();
        if (key === 'Tab') {
          const arr = this.buttons();
          if (!arr.length) return;
          const i = arr.indexOf(document.activeElement as HTMLButtonElement);
          arr[(i + (event.shiftKey ? -1 : 1) + arr.length) % arr.length].focus({ preventScroll: true });
          focusMode = true;
        } else if (
          focusMode &&
          advance(key) &&
          document.activeElement instanceof HTMLButtonElement &&
          this.el.contains(document.activeElement)
        )
          document.activeElement.click();
        else {
          focusMode = false;
          this.key?.(key, event);
        }
      },
      tick: (dt) => {
        this.duration += dt;
        this.tick?.(dt);
        if (this.finish && this.duration >= this.finish) this.resolve(this.choice);
      },
      dispose: () => {
        window.removeEventListener('resize', resize);
        this.dispose?.();
      },
    };
  }
  get<T extends HTMLElement = HTMLElement>(sel: string) {
    return this.panel.querySelector<T>(sel)!;
  }
  all<T extends HTMLElement = HTMLButtonElement>(sel: string) {
    return Array.from(this.panel.querySelectorAll<T>(sel));
  }
  on(sel: string, fn: () => void) {
    this.get(sel).onclick = () => {
      if (!this.finish) fn();
    };
  }
}
export async function play(d: Show, name: string, setup: Setup, build: (b: Bench) => void) {
  const before = d.blur;
  d.blur = 0.81;
  d.fx(setup.paper ? 'page' : 'switch');
  const result = await d.waitFor<string>('device:' + name, (done) => {
    const b = new Bench(d, name, setup, done);
    build(b);
    return b.action();
  });
  d.blur = before;
  return result;
}
export function slide(track: HTMLElement, fn: (v: number) => void, axis: 'x' | 'y' = 'x') {
  function move(e: PointerEvent) {
    const r = track.getBoundingClientRect();
    const v = axis === 'x' ? (e.clientX - r.left) / r.width : 1 - (e.clientY - r.top) / r.height;
    fn(clamp(v, 0, 1));
  }
  track.onpointerdown = (e) => {
    track.setPointerCapture(e.pointerId);
    move(e);
  };
  track.onpointermove = (e) => {
    if (track.hasPointerCapture(e.pointerId)) move(e);
  };
}
