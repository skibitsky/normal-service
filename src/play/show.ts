import { Button, glyph, prompts } from './gamepad';
import { clamp, ease, lerp, vec, XYZ } from '../math';
import { cue, Progress } from '../story/score';
import { Cinema } from '../world/cinema';
import { makeStage } from '../world/index';
import { type SceneId, Stage, View } from '../world/stage';
import { advance, bird, byId, chevron, div, rich, selector } from './dom';
import { Walk } from './navigation';
import { Preferences } from './persistence';
import { type Cue, Sound } from './sound';

const names: Record<string, string> = {
  ada: 'Ada Serra',
  thought: 'Ada',
  cavalli: 'Aldo Cavalli',
  lidia: 'Lidia Ferro',
  nino: 'Nino Bellini',
  elio: 'Elio Villa',
  rina: 'Rina Serra',
  air: 'Radio San Vero',
  voice: 'On the line',
  lake: 'The lake',
  desk: 'Night office',
  test: 'Disc 14  /  1938',
  film: '',
  letter: 'Letter',
  archive: 'Disc 14  /  Playback',
  london: 'Radio London',
  operator: 'Wireless operator',
  news: 'From Milan',
  tape: 'Station archive',
  freda: 'Freda  /  Hotel Orfeo',
  hotel: 'Hotel Orfeo',
  cue: 'Cue sheet',
  child: 'Kitchen window',
};
export type Action = {
  pad?: (button: Button) => void;
  key?: (k: string, e: Pick<KeyboardEvent, 'shiftKey'>) => void;
  click?: () => void;
  tick?: (dt: number) => void;
  dispose?: () => void;
};
export type Choice = readonly [string, string, string?];
export class Show {
  action?: Action;
  kind = 'loading';
  window?: HTMLElement;
  stage!: Stage;
  closed = false;
  clock = 0;
  dim = 0;
  blur = 0;
  fast = false;
  lastSpeaker = '';
  tracking = '';
  textHistory: { who: string; line: string }[] = [];
  constructor(
    public film: Cinema,
    public audio: Sound,
    public prefs: Preferences,
    public walk: Walk,
    public progress: Progress,
    public root: HTMLElement,
  ) {
    this.stage = this.film.stage!;
  }
  get a() {
    return this.progress.answers;
  }
  get q() {
    return cue(this.progress.step);
  }
  get step() {
    return this.progress.step;
  }
  get canvas() {
    return this.film.canvas;
  }
  tick(dt: number) {
    this.clock += dt;
    const track = this.stage.tracks[this.tracking];
    if (track) this.film.place(track());
    this.action?.tick?.(dt);
  }
  fx(sound: Cue, delay = 0) {
    this.audio.fx(sound, delay);
  }
  key(key: string, e: Pick<KeyboardEvent, 'shiftKey'>) {
    this.action?.key?.(key, e);
  }
  clear() {
    this.action?.dispose?.();
    this.action = undefined;
    this.root.innerHTML = '';
    this.stage.speak = '';
    this.root.onclick = null;
    this.root.style.pointerEvents = '';
  }
  close() {
    this.closed = true;
    this.clear();
    this.walk.hide();
    this.stage.speak = '';
  }
  frame(visible = true) {
    byId('bars').classList.toggle('on', visible);
  }
  waitFor<T>(kind: string, install: (done: (v: T) => void) => Action): Promise<T> {
    if (this.closed) return new Promise(() => {});
    this.clear();
    this.kind = kind;
    return new Promise<T>((resolve) => {
      let ended = false;
      const done = (v: T) => {
        if (ended || this.closed) return;
        ended = true;
        this.clear();
        this.kind = 'between';
        resolve(v);
      };
      this.action = install(done);
      if (this.action.click) {
        this.root.style.pointerEvents = 'auto';
        this.root.onclick = () => this.action?.click?.();
      }
    });
  }
  async animate(duration: number, update: (value: number) => void, skip = false) {
    if (this.closed) return;
    const time = this.fast ? 0.00001 : duration;
    if (time < 0.001) {
      update(1);
      return;
    }
    update(0);
    await this.waitFor<void>('cut', (done) => {
      let passed = 0;
      const finish = () => {
        update(1);
        done();
      };
      return {
        tick: (dt) => {
          passed += dt;
          if (passed < time) update(passed / time);
          else finish();
        },
        key: (k) => {
          if (skip && advance(k)) finish();
        },
        click: () => {
          if (skip) finish();
        },
      };
    });
  }
  hold(seconds: number, skip = true) {
    return this.animate(seconds, () => {}, skip);
  }
  async fade(black: boolean, duration = 0.46) {
    const cl = byId('curtain');
    cl.style.transition = 'none';
    const start = Number(cl.style.opacity || (black ? 0 : 1));
    await this.animate(duration, (t) => (cl.style.opacity = String(lerp(start, black ? 1 : 0, ease(t)))));
  }
  async load(id: SceneId, night = false) {
    if (this.closed) return;
    this.tracking = '';
    this.kind = 'loading';
    this.walk.hide();
    this.clear();
    const stage = makeStage(id, night, this.step === 33);
    stage.step = this.step;
    stage.onAir = this.step === 33 && this.a.end !== undefined;
    this.stage = stage;
    this.film.set(stage);
    this.audio.scene(id);
    this.dim = this.blur = 0;
    this.film.draw(this.clock);
  }
  async scene(id: SceneId, shot?: string, night = false) {
    await this.fade(true, 0.47);
    await this.load(id, night);
    if (shot) this.cut(shot);
    await this.fade(false, 0.66);
  }
  cut(id: string | View) {
    if (this.closed) return;
    const view = typeof id === 'string' ? (id === 'spawn' ? this.stage.spawn : this.stage.views[id]) : id;
    if (!view) {
      if (__DEV__) console.warn('Missing shot', id);
      return;
    }
    this.tracking = typeof id === 'string' && this.stage.tracks[id] ? id : '';
    this.film.place(view);
  }
  async frameTo(dest: string | View, duration = 0.515, blur = 0.437) {
    const cam = this.film.cam;
    const pos = cam.position.clone(),
      q = cam.quaternion.clone(),
      fov = cam.fov;
    const previous = this.blur;
    this.cut(dest);
    const q1 = cam.quaternion.clone(),
      end = cam.position.clone(),
      f = cam.fov;

    const abrupt = pos.distanceTo(end) > 3.9 || (this.stage.id === 'dream' && pos.distanceTo(end) > 2);
    if (abrupt || !this.prefs.motion) {
      this.blur = blur;
      return;
    }
    const k = clamp(duration, 0.1, 0.79);
    await this.animate(
      k,
      (t) => {
        const a = ease(t);
        cam.quaternion.slerpQuaternions(q, q1, a);
        cam.position.lerpVectors(pos, end, a);
        this.film.fov(lerp(fov, f, a));
        this.blur = lerp(previous, blur, a);
      },
      true,
    );
  }
  beginAction() {
    if (document.pointerLockElement) document.exitPointerLock();
    this.walk.hide();
    this.audio.duck(true);
    this.frame(true);
  }
  free() {
    if (this.closed) return;
    this.clear();
    this.kind = 'free';
    this.stage.step = this.step;
    this.stage.action = '';
    this.stage.door = '';
    this.stage.offHook = false;
    this.frame(false);
    this.blur = 0;
    this.dim = 0;
    this.audio.duck(false);
    this.film.fov(63);
    this.walk.place();
    this.walk.display(this.progress);
  }
  async fromSpot(id: string) {
    this.beginAction();
    this.stage.action = id;
    if (this.stage.views[id]) await this.frameTo(id);
    if (id === 'phone' && this.q.id === id) {
      this.stage.offHook = true;
      this.fx('hang');
      await this.hold(0.36);
    }
  }
  async back() {
    const cam = this.film.cam;
    const { x, z, yaw, pitch } = this.walk;
    const to: XYZ = [
      x - 3 * Math.sin(yaw) * Math.cos(pitch),
      1.584 + 3 * Math.sin(pitch),
      z - 3 * Math.cos(yaw) * Math.cos(pitch),
    ];
    const from: XYZ = [x, 1.584, z];
    if (cam.position.distanceTo(vec(from)) > 3.75) {
      await this.fade(true, 0.206);
      this.cut({ from, to, fov: 63 });
      this.blur = 0;
      await this.fade(false, 0.252);
    } else await this.frameTo({ from, to, fov: 63 }, 0.316, 0);
    this.free();
  }
  async text(scene: string) {
    for (const row of scene.trim().split('\n')) {
      const s = row.trim();
      if (!s || this.closed) continue;
      if (s.startsWith('@')) {
        this.cut(s.slice(1));
        continue;
      }
      if (s.startsWith('!')) {
        if (s === '!hang') this.stage.offHook = false;
        this.fx(s.slice(1) as Cue);
        continue;
      }
      if (s.startsWith('~')) {
        await this.hold(Number(s.slice(1)));
        continue;
      }
      const i = s.indexOf('|');
      await this.line(i === -1 ? 'thought' : s.slice(0, i), s.slice(i + 1));
    }
  }
  async line(who: string, txt: string) {
    await this.waitFor<void>('line', (done) => {
      const title = names[who] ?? who;
      this.textHistory.push({ who: title, line: txt });
      if (this.textHistory.length > 160) this.textHistory.shift();
      const p = div('line-view', this.root);
      const actor = who === 'thought' || who === 'film' ? 'internal' : '';
      const talk = div(
        'subtitle ' + actor,
        p,
        `<div class="speaker">${title}</div><div class="spoken">${rich(txt)}</div><span class="next">${chevron}</span>`,
      );
      div('line-hint fine', p, prompts('<kbd>Space</kbd>', glyph('south')) + ' Continue');
      this.stage.speak = who;
      const time = clamp(txt.length / 17, 0.781, 8);
      let spent = 0;
      const next = () => done();
      if (this.lastSpeaker !== who && who !== 'thought' && who !== 'film') this.audio.fx('click');
      this.lastSpeaker = who;
      return {
        key: (k) => {
          if (advance(k) || k === 'ArrowRight') next();
        },
        click: next,
        tick: (dt) => {
          spent += dt;
          if (spent > time) this.stage.speak = '';
          if (spent > 0.295) talk.classList.add('ready');
        },
      };
    });
  }
  async ask(label: string, choices: Choice[]) {
    return this.waitFor<string>('choice', (done) => {
      const inner = div('choice-view', this.root);
      const p = div(
        'options',
        inner,
        `<div class="speaker">${label}</div>` +
          choices
            .map(
              ([val, txt, sub], i) =>
                `<button data-choice="${val}">${prompts('<kbd>' + (i + 1) + '</kbd>', glyph('south'))}<span>${rich(txt)}${sub ? '<small>' + rich(sub) + '</small>' : ''}</span></button>`,
            )
            .join(''),
      );
      let spent = 0;
      const arrival = performance.now();
      const key = selector(
        p,
        'button',
        (i) => {
          if (!this.fast && performance.now() - arrival < 78) return;
          this.fx('switch');
          done(choices[i][0]);
        },
        () => this.fx('click'),
        true,
      );
      return { key, tick: (dt) => (spent += dt) };
    });
  }
  async pick(flag: string, label: string, choices: Choice[]) {
    const value = await this.ask(label, choices);
    this.a[flag] = value;
    return value;
  }
  async paper(kicker: string, title: string, body: string, stamp = '', action = 'Fold away') {
    this.fx('page');
    return this.waitFor<void>('paper', (done) => {
      const frame = div('paper-view', this.root);
      const p = div(
        'document',
        frame,
        `<div class="letterhead">${bird} <span>${kicker}</span></div><h2>${title}</h2>
        <div class="copy">${rich(body)
          .split('\n')
          .map((txt) => '<p>' + txt + '</p>')
          .join('')}</div>
        ${stamp ? '<div class="rubber">' + stamp + '</div>' : ''}<button><span class="pad-only">${glyph('south')} </span>${action} ${chevron}</button>`,
      );
      const finish = () => {
        this.fx('page');
        done();
      };
      p.querySelector('button')!.onclick = finish;
      return {
        key: (k) => {
          if (advance(k)) finish();
        },
      };
    });
  }
  async slate(kicker: string, title: string, body: string, next = 'Continue') {
    await this.waitFor<void>('slate', (done) => {
      const inner = div('slate', this.root);
      inner.innerHTML = `<article><div class="overline">${bird} ${kicker}</div><h2>${title}</h2>${body
        .split('\n')
        .map((s) => '<p>' + rich(s) + '</p>')
        .join(
          '',
        )}<button class="next-button"><span class="pad-only">${glyph('south')} </span>${next} ${chevron}</button></article>`;
      return {
        key: (k) => {
          if (advance(k)) done();
        },
        click: () => done(),
      };
    });
  }
  async chapter() {
    if (this.fast) return;
    const q = this.q;
    await this.waitFor<void>('chapter', (done) => {
      const el = div(
        'chapter',
        this.root,
        `<div><div class="overline">ACT ${q.numeral} &nbsp; / &nbsp; ${q.when}</div><h2>${q.title}</h2><p>${q.location}</p></div>`,
      );
      let time = 0;
      return {
        key: (k) => {
          if (advance(k)) done();
        },
        click: () => done(),
        tick: (dt) => {
          time += dt;
          if (time > 3.6) done();
          else if (time > 2.917) el.style.opacity = String(1 - ease((time - 2.917) / 0.679));
        },
      };
    });
  }
}
