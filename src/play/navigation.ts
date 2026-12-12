import { Sticks, glyph, prompts } from './gamepad';
import { angleDelta, clamp, damp, V, vec } from '../math';
import { cue, Progress } from '../story/score';
import { Cinema } from '../world/cinema';
import { Spot, Stage } from '../world/stage';
import { byId, chevron, div, vinyl } from './dom';
import { Preferences } from './persistence';
import { Sound } from './sound';

type Point = { x: number; z: number };
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
const point = (spot: Spot) => ({ x: spot.at[0], z: spot.at[2] });

function clear(s: Stage, from: Point, to: Point) {
  const length = distance(from, to),
    n = Math.ceil(length / 0.114);
  for (let i = 1; i <= n; i++)
    if (!s.can(from.x + ((to.x - from.x) * i) / n, from.z + ((to.z - from.z) * i) / n)) return false;
  return true;
}
// Grid search runs only on a mouse destination or the optional guide key. It uses
// the same walkable rectangles and furniture clearances as the keyboard controller.
export function route(s: Stage, from: Point, target: Point, reach = 0): Point[] {
  const unit = 0.231;
  type Node = Point & { i: number; j: number; parent?: Node };
  const start: Node = { ...from, i: 0, j: 0 };
  const q: Node[] = [start],
    seen = new Set<number>([0]);
  let best = start,
    score = Infinity,
    preferred = reach ? Math.min(2.241, reach * 0.738) : 0.189;
  for (let head = 0; head < q.length && head < 21000; head++) {
    const n = q[head];
    const dist = distance(n, target);
    if (dist < score) {
      score = dist;
      best = n;
    }
    if (dist < preferred) break;
    for (const [i, j] of [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ]) {
      const ni = n.i + i,
        nj = n.j + j,
        key = ni * 1024 + nj;
      if (seen.has(key)) continue;
      const x = from.x + ni * unit,
        z = from.z + nj * unit;
      if (!s.can(x, z) || (i && j && (!s.can(n.x, z) || !s.can(x, n.z)))) continue;
      seen.add(key);
      q.push({ i: ni, j: nj, x, z, parent: n });
    }
  }
  const raw: Point[] = [];
  for (let n: Node | undefined = best; n?.parent; n = n.parent) raw.unshift({ x: n.x, z: n.z });
  const path: Point[] = [];
  for (let i = 0; i < raw.length;) {
    let j = raw.length - 1;
    while (j > i && !clear(s, path.at(-1) ?? from, raw[j])) j--;
    path.push(raw[j]);
    i = j + 1;
  }
  return path;
}
export class Walk {
  held = new Set<string>();
  x = 0;
  z = 0;
  yaw = 0;
  pitch = 0;
  bob = 0;
  pace = 0;
  foot = 0;
  stage!: Stage;
  active?: Spot;
  goal?: Spot;
  markers: { spot: Spot; el: HTMLElement; x: number; y: number; d: number; visible: boolean; rad: number }[] = [];
  path: Point[] = [];
  ticket?: Spot;
  initial = false;
  hover?: { x: number; y: number };
  drag?: { x: number; y: number; id: number; d: number };
  hintUntil = 0;
  fadeAt = 0;
  lastTarget = '';
  constructor(
    public film: Cinema,
    public audio: Sound,
    public prefs: Preferences,
    public hud: HTMLElement,
    public interact: (s: Spot) => void,
  ) {}
  get position(): [number, number, number, number] {
    return [this.x, this.z, this.yaw, this.pitch];
  }
  begin(stage: Stage, position?: Progress['position']) {
    this.stage = stage;
    this.stop();
    const { cam } = this.film;
    if (position && stage.can(position[0], position[1])) [this.x, this.z, this.yaw, this.pitch] = position;
    else {
      this.x = cam.position.x;
      this.z = cam.position.z;
      this.yaw = cam.rotation.y;
      this.pitch = cam.rotation.x;
    }
    this.pitch = clamp(this.pitch, -1.28, 1.122);
    this.bob = this.pace = this.foot = 0;
    this.place();
  }
  display(progress: Progress) {
    const q = cue(progress.step),
      stage = this.stage;
    this.goal = stage.spots.find((s) => s.id === q.id);
    this.lastTarget = '';
    this.active = undefined;
    this.stop();
    this.initial = progress.step === 0;
    this.hud.innerHTML = `
      <div id="spots"></div>
      <span class="reticle"></span>
      <div id="direction">${chevron}</div>
      <div id="prompt"></div>
      <div id="objective"><div class="overline">${vinyl} <span>${q.location}</span> <i></i> ${q.numeral}</div>
       <p>${q.task}</p>
       <div id="minihelp">${prompts('<kbd>H</kbd> Guide me <kbd>L</kbd> Listen <kbd>J</kbd> Notebook <kbd>Esc</kbd> Pause', glyph('north') + ' Guide me ' + glyph('west') + ' Listen ' + glyph('lb') + ' Notebook ' + glyph('menu') + ' Pause')}</div>
      </div>
      <div id="tutorial" class="${this.initial ? '' : 'gone'}">${prompts('<span><kbd>WASD</kbd> Walk</span><span><kbd>Drag</kbd> or <kbd>← ↑ ↓ →</kbd> Look</span><span><kbd>E</kbd> or click a marker</span>', '<span>' + glyph('ls') + ' Walk</span><span>' + glyph('rs') + ' Look</span><span>' + glyph('south') + ' Interact</span>')}</div>
      <div id="destination"></div>`;
    this.markers = stage.spots.map((spot) => {
      const el = div(
        'marker' + (spot === this.goal ? ' current' : progress.seen.includes(spot.id) ? ' visited' : ''),
        byId('spots'),
        '<i></i>',
      );
      return { spot, el, x: 0, y: 0, d: 0, visible: false, rad: 0 };
    });
    this.hud.classList.remove('hidden');
    this.fadeAt = stage.time + 6.84;
    this.place();
    this.project();
  }
  stop() {
    this.held.clear();
    this.path = [];
    this.ticket = undefined;
    this.drag = undefined;
    this.hover = undefined;
    this.film.canvas.style.cursor = 'default';
  }
  hide() {
    this.stop();
    this.hud.classList.add('hidden');
  }
  beginPointer(e: PointerEvent) {
    if (e.button !== 0 && e.button !== 2) return;
    this.drag = { x: e.clientX, y: e.clientY, id: e.pointerId, d: 0 };
    this.film.canvas.setPointerCapture?.(e.pointerId);
  }
  movePointer(e: PointerEvent) {
    if (this.drag && this.drag.id === e.pointerId) {
      const dx = e.clientX - this.drag.x,
        dy = e.clientY - this.drag.y;
      this.drag.d += Math.abs(dx) + Math.abs(dy);
      if (this.drag.d > 3) {
        this.look(dx, dy);
        this.film.canvas.style.cursor = 'grabbing';
      }
      this.drag.x = e.clientX;
      this.drag.y = e.clientY;
      this.hover = undefined;
    } else if (document.pointerLockElement) this.look(e.movementX, e.movementY);
    else this.hover = { x: e.clientX, y: e.clientY };
  }
  look(dx: number, dy: number) {
    this.yaw -= dx * 0.00344 * this.prefs.speed;
    this.pitch = clamp(this.pitch - dy * 0.00303 * this.prefs.speed, -1.28, 1.122);
    this.ticket = undefined;
    this.path = [];
    this.hover = undefined;
  }
  endPointer(e: PointerEvent) {
    if (!this.drag || e.pointerId !== this.drag.id) return;
    const d = this.drag.d;
    this.drag = undefined;
    this.film.canvas.style.cursor = 'default';
    if (e.button !== 0 || d > 4) return;
    if (document.pointerLockElement) {
      this.use();
      return;
    }
    const m = this.atMouse(e.clientX, e.clientY);
    if (m) {
      this.go(m.spot);
      return;
    }
    const cam = this.film.cam,
      ray = V((2 * e.clientX) / innerWidth - 1, 1 - (2 * e.clientY) / innerHeight, 0.5)
        .unproject(cam)
        .sub(cam.position)
        .normalize();
    if (ray.y < -0.062) {
      const tgt = ray.multiplyScalar(-cam.position.y / ray.y).add(cam.position);
      if (this.stage.can(tgt.x, tgt.z)) {
        this.path = route(this.stage, this, tgt);
        this.ticket = undefined;
        const el = byId('destination');
        el.style.left = e.clientX + 'px';
        el.style.top = e.clientY + 'px';
        el.animate(
          [
            { opacity: 0.81, transform: 'translate(-50%,-50%) scale(.6)' },
            { opacity: 0, transform: 'translate(-50%,-50%) scale(1.76)' },
          ],
          { duration: 415 },
        );
      }
    }
  }
  private atMouse(x: number, y: number) {
    let best = Infinity,
      found: (typeof this.markers)[0] | undefined;
    for (const m of this.markers)
      if (m.visible) {
        const dist = Math.hypot(x - m.x, y - m.y);
        if (dist < m.rad && dist < best) {
          best = dist;
          found = m;
        }
      }
    return found;
  }
  key(code: string) {
    this.hover = undefined;
    if (['KeyW', 'KeyS', 'KeyA', 'KeyD', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(code)) {
      this.ticket = undefined;
      this.path = [];
    }
    this.held.add(code);
    if (code === 'KeyH' && this.goal) {
      this.go(this.goal);
      return;
    }
    if (code === 'KeyE' || code === 'Enter' || code === 'Space') this.use();
  }
  use() {
    if (this.active) this.go(this.active);
    else if (this.goal) this.go(this.goal);
  }
  go(spot: Spot) {
    const dest = point(spot);
    this.hover = undefined;
    if (distance(this, dest) <= spot.reach) {
      this.start(spot);
      return;
    }
    this.ticket = spot;
    this.path = route(this.stage, this, dest, spot.reach);
    this.audio.fx('click');
    if (!this.path.length) this.start(spot);
  }
  private start(spot: Spot) {
    this.ticket = undefined;
    this.path = [];
    this.held.clear();
    this.interact(spot);
  }
  place() {
    const cam = this.film.cam;
    const f = this.prefs.motion ? this.pace : 0;
    cam.position.set(this.x, 1.584 + Math.sin(this.bob * 2) * f * 0.016, this.z);
    cam.rotation.set(this.pitch, this.yaw, f * Math.sin(this.bob) * 0.0053, 'YXZ');
    cam.updateMatrixWorld();
  }
  private project() {
    const w = innerWidth,
      h = innerHeight,
      cam = this.film.cam;
    const front = cam.getWorldDirection(V());
    let best = Infinity,
      near: Spot | undefined;
    const dir = byId('direction');
    dir.style.opacity = '0';
    for (const m of this.markers) {
      const to = vec(m.spot.at),
        v = to.clone().sub(cam.position),
        len = v.length(),
        cos = front.dot(v.normalize());
      const norm = to.project(cam);
      const X = ((norm.x + 1) * w) / 2,
        Y = ((1 - norm.y) * h) / 2;
      m.d = distance(this, point(m.spot));
      m.x = X;
      m.y = Y;
      const goal = this.goal === m.spot;
      m.visible = cos > 0.024 && X > 14 && X < w - 14 && Y > 16 && Y < h - 16 && (goal || m.d < 6.95);
      const size = clamp(((m.spot.radius * h) / Math.max(0.554, len)) * 0.67, 22, 121);
      m.rad = size;
      const centre = Math.hypot(X - w * 0.5, Y - h * 0.5);
      if (m.visible && (goal || m.d <= m.spot.reach) && centre < size + 24 && centre < best) {
        near = m.spot;
        best = centre;
      }
      m.el.style.display = m.visible && (goal || this.prefs.marks || centre < size + 9) ? 'block' : 'none';
      if (m.visible) m.el.style.transform = 'translate3d(' + Math.round(X) + 'px,' + Math.round(Y) + 'px,0)';
      if (goal && !m.visible) {
        const angle = angleDelta(this.yaw, Math.atan2(this.x - m.spot.at[0], this.z - m.spot.at[2]));
        const side = angle < 0 ? 1 : -1;
        const top = norm.y > 0;
        const vertical = cos > 0 && Math.abs(norm.x) < 1;
        dir.style.top = vertical ? (top ? '9%' : '83%') : '49%';
        dir.style.left = vertical ? '50%' : side > 0 ? '96%' : '4%';
        dir.style.opacity = '1';
        dir.style.transform =
          'translate(-50%,-50%) rotate(' + (vertical ? (top ? -90 : 90) : side > 0 ? 0 : 180) + 'deg)';
      }
    }
    const hover = this.hover ? this.atMouse(this.hover.x, this.hover.y) : undefined;
    this.active = hover?.spot ?? near;
    if (!this.drag) this.film.canvas.style.cursor = hover ? 'pointer' : 'grab';
    const target = this.ticket ?? this.active;
    const key = target
      ? (this.ticket ? 'walk' : distance(this, point(target)) > target.reach ? 'go' : 'use') + target.id
      : 'none';
    if (key !== this.lastTarget) {
      const prompt = byId('prompt');
      prompt.style.opacity = target ? '1' : '0';
      if (target)
        prompt.innerHTML = this.ticket
          ? '<i></i> Walking to ' + target.name
          : prompts('<kbd>E</kbd>', glyph('south')) + ' ' + (key.startsWith('go') ? 'Walk to · ' : '') + target.name;
      for (const m of this.markers) m.el.classList.toggle('hover', m.spot === target);
      this.lastTarget = key;
    }
    byId('objective').classList.toggle('subtle', this.stage.time > this.fadeAt && !this.initial);
  }
  update(dt: number, sticks?: Sticks) {
    if (sticks) {
      this.ticket = undefined;
      this.path = [];
      this.hover = undefined;
      this.yaw -= sticks.lookX * 2.554 * this.prefs.speed * dt;
      this.pitch = clamp(this.pitch - sticks.lookY * 1.713 * this.prefs.speed * dt, -1.28, 1.122);
    }
    const prev = { x: this.x, z: this.z };
    const down = (key: string) => Number(this.held.has(key));
    this.yaw += (down('ArrowLeft') - down('ArrowRight')) * dt * 1.843 * this.prefs.speed;
    this.pitch = clamp(
      this.pitch + (down('ArrowUp') - down('ArrowDown')) * dt * 1.257 * this.prefs.speed,
      -1.28,
      1.122,
    );
    let dx = 0,
      dz = 0;
    if (this.path.length) {
      const next = this.path[0],
        dist = distance(this, next);
      const k = Math.min(1, (dt * 2.995) / Math.max(dist, 0.00001));
      dx = (next.x - this.x) * k;
      dz = (next.z - this.z) * k;
      const rotation = Math.atan2(-dx, -dz);
      this.yaw += angleDelta(this.yaw, rotation) * (1 - Math.exp(-dt * 7.23));
      this.pitch = damp(this.pitch, -0.11, 4, dt);
      if (k === 1) this.path.shift();
    } else {
      const fw = down('KeyW') - down('KeyS') - (sticks?.moveY ?? 0),
        st = down('KeyD') - down('KeyA') + (sticks?.moveX ?? 0);
      const speed =
        ((down('ShiftLeft') || down('ShiftRight') || sticks?.run ? 4.225 : 2.613) * dt) /
        Math.max(1, Math.hypot(fw, st));
      dx = (st * Math.cos(this.yaw) - fw * Math.sin(this.yaw)) * speed;
      dz = (-fw * Math.cos(this.yaw) - st * Math.sin(this.yaw)) * speed;
    }
    if (this.stage.can(this.x + dx, this.z + dz)) {
      this.x += dx;
      this.z += dz;
    } else {
      if (this.stage.can(this.x + dx, this.z)) this.x += dx;
      if (this.stage.can(this.x, this.z + dz)) this.z += dz;
      if (this.path.length && distance(prev, this) < 0.001) {
        this.path = [];
      }
    }
    const moved = distance(prev, this);
    this.bob += moved * 3.592;
    this.foot += moved;
    this.pace = damp(this.pace, moved > 0.001 ? 1 : 0, 11, dt);
    if (this.foot > 0.848) {
      this.audio.steps();
      this.foot = 0;
    }
    this.place();
    if (this.ticket && !this.path.length) {
      if (distance(this, point(this.ticket)) < this.ticket.reach + 0.151) {
        const sp = this.ticket;
        this.yaw = Math.atan2(this.x - sp.at[0], this.z - sp.at[2]);
        this.pitch = clamp(Math.atan2(sp.at[1] - 1.584, Math.max(0.5, distance(this, point(sp)))), -0.827, 0.681);
        this.place();
        this.start(sp);
        return;
      } else this.ticket = undefined;
    }
    this.project();
  }
}
