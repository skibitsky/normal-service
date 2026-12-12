import { native } from './persistence';

// Physical positions in the standard Gamepad layout, also used by the macOS bridge.
const buttons = [
  'south',
  'east',
  'west',
  'north',
  'lb',
  'rb',
  'lt',
  'rt',
  'view',
  'menu',
  'ls',
  'rs',
  'up',
  'down',
  'left',
  'right',
] as const;
export type Button = (typeof buttons)[number];
export type PadStyle = 'xbox' | 'ps' | 'switch';
export type Sticks = { moveX: number; moveY: number; lookX: number; lookY: number; run: boolean };
export const arrows: Partial<Record<Button, string>> = {
  left: 'ArrowLeft',
  right: 'ArrowRight',
  up: 'ArrowUp',
  down: 'ArrowDown',
};
const directionBits = 0xf000;
export const glyph = (button: Button) => '<kbd class="pad-glyph g-' + button + '" aria-label="' + button + '"></kbd>';
export const prompts = (keys: string, pad: string) =>
  '<span class="keys-only">' + keys + '</span><span class="pad-only">' + pad + '</span>';

type Reading = { style: PadStyle; buttons: number; axes: readonly number[]; id: string };
declare global {
  interface Window {
    radioPad?: (style: PadStyle | null, buttons: number, axes: number[], id: number) => void;
  }
}
function stick(x = 0, y = 0, dead = 0.18) {
  const dist = Math.hypot(x, y);
  if (!Number.isFinite(dist) || dist <= dead) return [0, 0];
  const gain = (Math.min(1, dist) - dead) / ((1 - dead) * dist);
  return [x * gain, y * gain];
}
function fromBrowser(p: Gamepad): Reading {
  const style = /dualsense|dualshock|playstation|054c|sony|ps[345]\b/i.test(p.id)
    ? 'ps'
    : /nintendo|057e|switch pro|joy-cons?/i.test(p.id)
      ? 'switch'
      : 'xbox';
  let mask = 0;
  for (let i = 0; i < Math.min(p.buttons.length, 16); i++) {
    const b = p.buttons[i];
    if (b?.pressed || b?.value > 0.53) mask |= 1 << i;
  }
  return { style, buttons: mask, axes: p.axes, id: 'web-' + p.index };
}

export class Controller {
  using = false;
  private active?: string;
  private previous = new Map<string, number>();
  private bridge: Reading | null = null;
  private taps = 0;
  private direction?: Button;
  private repeatAt = 0;
  private lastMode = '';
  private blocked = false;
  private ready = false;
  private axesArmed = true;
  private repeatBlocked = false;
  constructor(
    private press: (b: Button) => void,
    private loss: () => void,
    private activated: () => void,
  ) {
    window.radioPad = (style, mask, axes, id) => {
      // A quick tap can begin and end between two rendered frames.
      if (style) this.taps |= mask & ~(this.bridge?.buttons ?? 0);
      else this.taps = 0;
      this.bridge = style ? { style, buttons: mask, axes, id: 'native-' + id } : null;
    };
    window.addEventListener('blur', () => this.suspend());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.suspend();
      else if (document.hasFocus()) this.blocked = false;
    });
    window.addEventListener('focus', () => {
      this.blocked = false;
      this.taps = 0;
    });
  }
  keyboard() {
    if (!this.using) return;
    this.using = false;
    delete document.body.dataset.pad;
    this.direction = undefined;
    this.axesArmed = false;
  }
  private use(style: PadStyle) {
    const changed = !this.using || document.body.dataset.pad !== style;
    this.using = true;
    if (changed) {
      document.body.dataset.pad = style;
      this.activated();
    }
  }
  private suspend() {
    this.blocked = true;
    this.direction = undefined;
    this.axesArmed = false;
    this.taps = 0;
    this.repeatBlocked = true;
  }
  private devices() {
    if (this.bridge) return [this.bridge];
    // WKWebView can expose the same controller twice. The native host owns
    // input throughout hot-plug and reconnect, including the first frame.
    if (native()) return [];
    try {
      return Array.from(navigator.getGamepads?.() ?? [])
        .filter((p): p is Gamepad => !!p && p.connected !== false && p.buttons.length >= 4 && p.axes.length >= 2)
        .map(fromBrowser);
    } catch {
      return [];
    }
  }
  // Returns an analog sample only during exploration. All other controls use edges.
  sample(now: number, mode: string): Sticks | undefined {
    const pads = this.devices();
    const prev = this.previous;
    const next = new Map<string, number>();
    let selected: Reading | undefined;
    let input = 0;
    for (const state of pads) {
      let edges = state.buttons & ~(prev.get(state.id) ?? 0);
      if (state === this.bridge) edges |= this.taps;
      next.set(state.id, state.buttons);
      const moving = state.axes.slice(0, 4).some((v) => Math.abs(v) > 0.32);
      if (
        !selected ||
        edges ||
        (!input &&
          (moving || (state.id === this.active && !selected.axes.slice(0, 4).some((v) => Math.abs(v) > 0.32))))
      ) {
        selected = state;
        input = edges;
      }
    }
    this.previous = next;
    this.taps = 0;
    if (this.active && !next.has(this.active)) {
      this.active = undefined;
      this.axesArmed = false;
      this.direction = undefined;
      this.repeatBlocked = true;
      if (this.using) {
        this.keyboard();
        this.loss();
      }
    }
    if (!selected) {
      this.ready = false;
      return;
    }
    if (this.bridge && (input || selected.axes.some((value) => Math.abs(value) > 0.2)) && !document.hidden)
      this.blocked = false;
    if (this.blocked || document.hidden) return;
    const { style, axes, buttons: mask } = selected;
    const [moveX, moveY] = stick(axes[0], axes[1]);
    const [lookX, lookY] = stick(axes[2], axes[3], 0.16);
    const moving = !!(moveX || moveY || lookX || lookY);
    if (!this.ready || input || (moving && this.axesArmed)) {
      this.active = selected.id;
      this.use(style);
    }
    this.ready = true;
    if (!moving) this.axesArmed = true;
    if (!this.using) return;
    const free = mode === 'free' || mode === 'ear';
    if (this.lastMode !== mode) {
      if (this.lastMode && moving) this.axesArmed = false;
      this.direction = undefined;
      this.lastMode = mode;
      if (!input) this.repeatBlocked = true;
    }
    let dir: Button | undefined;
    const held = mask | input;
    const strength = Math.max(Math.abs(moveX), Math.abs(moveY));
    if (held & directionBits)
      dir = held & (1 << 12) ? 'up' : held & (1 << 13) ? 'down' : held & (1 << 14) ? 'left' : 'right';
    else if (!free && this.axesArmed && strength > (this.direction ? 0.27 : 0.49)) {
      dir = Math.abs(moveX) > Math.abs(moveY) ? (moveX > 0 ? 'right' : 'left') : moveY > 0 ? 'down' : 'up';
    }
    if (!dir || input & directionBits) this.repeatBlocked = false;
    // One action per frame, even when a button is held through a camera cut.
    const action = [9, 1, 0, 3, 2, 8, 4, 5, 6, 7, 10, 11].find((i) => input & (1 << i));
    if (action !== undefined) {
      this.press(buttons[action]);
      if (!(free && (action === 7 || action === 10))) return;
    } else if (dir && !this.repeatBlocked) {
      const repeatable =
        mode === 'device:receiver' || mode === 'device:mix' || mode === 'paper' || mode === 'overlay';
      if (dir !== this.direction || (repeatable && now >= this.repeatAt)) {
        this.repeatAt = now + (dir !== this.direction ? 0.354 : mode === 'device:receiver' ? 0.059 : 0.126);
        this.press(dir);
      }
    }
    this.direction = dir;
    if (free && this.axesArmed && moving) {
      const fine = (v: number) => v * (0.369 + 0.631 * Math.abs(v));
      return { moveX, moveY, lookX: fine(lookX), lookY: fine(lookY), run: !!(mask & ((1 << 7) | (1 << 10))) };
    }
    return;
  }
}
