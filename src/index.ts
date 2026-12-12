import { arrows, Button, Controller, glyph, prompts } from './play/gamepad';
import { clamp, damp } from './math';
import { advance, bird, byId, div, rich, selector, vinyl } from './play/dom';
import { Ear } from './play/ear';
import { Walk } from './play/navigation';
import { load, loadPrefs, save, savePrefs } from './play/persistence';
import { Show } from './play/show';
import { Sound } from './play/sound';
import { carbon, ration, restore } from './play/tools/paper';
import { audition, mix, patch, tune } from './play/tools/radio';
import { lineRepair, perform } from './play/tools/score';
import { act, aside, opening } from './story';
import { library } from './story/roomtone';
import { blank, chapters, cue, cues, notebook, outcome, Progress, revisit } from './story/score';
import { makeStage } from './world';
import { Cinema } from './world/cinema';
import { SceneId, Spot } from './world/stage';

type KeyHandler = (key: string) => void;
const fonts = [
  '800 24px "Barlow Condensed"',
  '600 24px "Barlow Condensed"',
  '500 14px "IBM Plex Mono"',
  '400 18px "Source Serif 4"',
  'italic 400 18px "Source Serif 4"',
];
const minutes = (p: Progress) => Math.max(1, Math.floor(p.seconds / 60));
class Game {
  film = new Cinema(byId('film') as HTMLCanvasElement);
  audio = new Sound();
  prefs = loadPrefs();
  walk: Walk;
  show?: Show;
  ear?: Ear;
  saved = load();
  menuKey?: KeyHandler;
  overlayKey?: KeyHandler;
  main = byId('stage');
  overlay: HTMLElement;
  ui: HTMLElement;
  prev = 0;
  elapsed = 0;
  clock = 0;
  saveAt = 0;
  fast = false;
  canSave = true;
  coverTarget = { x: 0, y: 0 };
  focus = { x: 0, y: 0 };
  onTitle = false;
  controller: Controller;
  private unlockTimer?: number;
  constructor() {
    this.main.innerHTML =
      '<div id="hud" class="hidden"></div><div id="bars"></div><div id="sceneui"></div><div id="overlay"></div><div id="saved"></div>';
    this.overlay = byId('overlay');
    this.ui = byId('sceneui');
    this.walk = new Walk(this.film, this.audio, this.prefs, byId('hud'), (sp) => void this.action(sp));
    this.controller = new Controller(
      (button) => this.pad(button),
      () => {
        this.walk.stop();
        if (this.show && !this.overlayKey && !this.onTitle) this.pause();
        this.note('Controller disconnected');
      },
      () => {
        this.walk.hover = undefined;
        this.walk.held.clear();
        if (document.pointerLockElement) document.exitPointerLock();
      },
    );
    this.input();
    this.applyPrefs();
    this.front();
    requestAnimationFrame((t) => this.tick(t));
    if (__DEV__) (window as any).game = this;
  }
  get free() {
    return !this.overlayKey && this.show?.kind === 'free';
  }
  get progress() {
    return this.show?.progress;
  }
  private applyPrefs() {
    const a = this.audio,
      p = this.prefs,
      f = this.film;
    a.volume = p.volume / 100;
    a.score = p.music / 100;
    a.apply();
    f.grain = p.grain ? 0.737 : 0;
    if (f.quality !== p.quality) {
      f.quality = p.quality;
      f.resize();
    }
    document.documentElement.style.setProperty('--type-scale', String(p.text));
    document.body.classList.toggle('still', !p.motion);
  }
  private stopListening() {
    this.ear?.end();
    this.ear = undefined;
  }
  private listen() {
    if (this.ear) this.stopListening();
    else if (this.free && this.show) this.ear = new Ear(this.show, this.walk, () => this.persist(false));
  }
  private activatePadAudio() {
    if (!this.audio.ctx || this.audio.ctx.state !== 'running') {
      this.audio.start();
      if (this.unlockTimer === undefined)
        this.unlockTimer = window.setTimeout(() => {
          this.unlockTimer = undefined;
          if (
            !this.controller.using ||
            this.audio.ctx?.state === 'running' ||
            document.hidden ||
            byId('unlock-sound')
          )
            return;
          const notice = div('fine', document.body, 'Click once to enable sound');
          notice.id = 'unlock-sound';
          notice.onclick = () => {
            this.audio.start();
            notice.remove();
          };
        }, 800);
    }
  }
  private pad(button: Button) {
    this.activatePadAudio();
    const arrow = arrows[button],
      confirm = button === 'south',
      back = button === 'east';
    const pause = button === 'menu',
      notebook = button === 'view' || button === 'lb';
    if (this.overlayKey) {
      if (this.overlay.querySelector('.journal')) {
        if (button === 'view' || pause || back) return this.overlayKey('Escape');
        if (button === 'lb' || button === 'rb') return this.overlayKey(button === 'lb' ? 'ArrowLeft' : 'ArrowRight');
        if (button === 'north') return this.overlayKey('h');
      }
      if (pause || back) this.overlayKey('Escape');
      else if (arrow || confirm) this.overlayKey(arrow ?? 'Enter');
      return;
    }
    if (this.menuKey) {
      if (arrow || confirm) this.menuKey(arrow ?? 'Enter');
      return;
    }
    const d = this.show;
    if (!d || d.closed) return;
    if (pause) {
      this.pause();
      return;
    }
    if (this.free) {
      this.walk.hover = undefined;
      if (notebook) {
        this.journal();
        return;
      }
      if (button === 'west') {
        this.listen();
        return;
      }
      if (back) {
        if (this.ear) this.stopListening();
        else this.walk.stop();
        return;
      }
      if (button === 'north') {
        this.stopListening();
        if (this.walk.goal) this.walk.go(this.walk.goal);
        return;
      }
      if (this.ear) {
        if (confirm) this.ear.steer();
        if (button === 'left' || button === 'right') this.ear.steer(button === 'left' ? 0 : 1);
        return;
      }
      if (confirm) this.walk.use();
      if (button === 'rs') this.walk.pitch = 0;
      return;
    }
    if (d.action?.pad) {
      d.action.pad(button);
      return;
    }
    if (d.kind === 'paper' && (button === 'up' || button === 'down')) {
      this.ui.querySelector('.document')?.scrollBy(0, button === 'down' ? 92 : -92);
    }
    if (confirm || (arrow && d.kind === 'choice')) d.key(arrow ?? 'Enter', { shiftKey: false });
  }
  private input() {
    const canvas = this.film.canvas;
    window.addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return;
      if (e.key === 'F11' || e.key === 'F5' || e.key === 'F12') return;
      e.preventDefault();
      if (e.repeat && !(e.key.startsWith('Arrow') || e.key === 'Backspace')) return;
      this.controller.keyboard();
      if (!this.overlayKey) this.audio.start();
      const k = e.key;
      if (this.overlayKey) {
        this.overlayKey(k);
        return;
      }
      if (this.menuKey) {
        this.menuKey(k);
        return;
      }
      if (k === 'Escape' && this.ear) {
        this.stopListening();
        return;
      }
      if (k === 'Escape' && this.show) {
        this.pause();
        return;
      }
      if (!this.show || this.show.closed) return;
      if (this.free) {
        if (k === 'j' || k === 'J' || k === 'Tab') {
          this.journal();
          return;
        }
        if (e.code === 'KeyL') {
          this.listen();
          return;
        }
        if (this.ear) {
          if (e.code === 'KeyH') this.stopListening();
          else if (advance(k)) {
            this.ear.steer();
            return;
          } else if (k === '1' || k === '2') {
            this.ear.steer(Number(k) - 1);
            return;
          } else this.ear.cancel();
        }
        if (e.code === 'KeyM' && canvas.requestPointerLock && !document.pointerLockElement) {
          const q = canvas.requestPointerLock();
          q?.catch(() => {});
          return;
        }
        this.walk.key(e.code);
      } else this.show.key(k, e);
    });
    window.addEventListener('keyup', (e) => this.walk.held.delete(e.code));
    window.addEventListener(
      'pointerdown',
      (e) => {
        if ((e.target as HTMLElement)?.id !== 'unlock-sound') this.controller.keyboard();
        if (!this.overlayKey) this.audio.start();
      },
      { capture: true },
    );
    canvas.addEventListener('pointerdown', (e) => {
      if (this.free) {
        this.ear?.cancel();
        this.walk.beginPointer(e);
      }
    });
    window.addEventListener('pointermove', (e) => {
      if (Math.abs(e.movementX) + Math.abs(e.movementY) > 2) this.controller.keyboard();
      this.coverTarget.x = e.clientX / innerWidth - 0.5;
      this.coverTarget.y = e.clientY / innerHeight - 0.5;
      if (this.free) this.walk.movePointer(e);
    });
    canvas.addEventListener('pointerup', (e) => {
      if (this.free) {
        if (this.walk.drag && this.walk.drag.d < 5 && (e.button === 2 || this.ear)) {
          this.walk.drag = undefined;
          if (e.button === 2) this.listen();
          else this.ear?.steer();
        } else this.walk.endPointer(e);
      }
    });
    canvas.addEventListener('pointercancel', () => this.walk.stop());
    window.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('blur', () => this.walk.stop());
    window.addEventListener('pagehide', () => this.persist(false));
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.persist(false);
        this.walk.stop();
        void this.audio.ctx?.suspend();
      } else if (this.audio.ctx) {
        this.audio.start();
        this.prev = performance.now();
      }
    });
  }
  note(text: string) {
    const tag = byId('saved');
    tag.innerHTML = vinyl + ' ' + text;
    tag.getAnimations().forEach((a) => a.cancel());
    tag.animate([{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], {
      duration: 2248,
    });
  }
  private persist(tag: boolean) {
    const d = this.show;
    if (!d || d.closed || d.kind !== 'free' || this.onTitle || d.stage.id !== d.q.place) return;
    d.progress.position = this.walk.position;
    this.saved = structuredClone(d.progress);
    this.canSave = save(this.saved);
    if (tag || !this.canSave) this.note(this.canSave ? 'Saved' : 'Storage unavailable');
    this.saveAt = this.clock + 9;
  }
  async start(progress: Progress, fresh = false) {
    this.stopListening();
    this.show?.close();
    this.onTitle = false;
    this.menuKey = undefined;
    this.closeOverlay();
    const d = (this.show = new Show(this.film, this.audio, this.prefs, this.walk, progress, this.ui));
    d.fast = this.fast;
    d.frame(true);
    d.beginAction();
    if (fresh) {
      this.audio.fx('switch');
      await d.fade(true, 0.71);
    } else byId('curtain').style.opacity = '1';
    this.ui.innerHTML = '';
    await d.load(d.q.place);
    this.walk.begin(d.stage, progress.position);
    await d.fade(false, 0.643);
    if (fresh) await opening(d);
    else if (progress.completed && !progress.position) await d.chapter();
    if (d.closed) return;
    d.free();
    this.persist(false);
  }
  private async action(spot: Spot) {
    const d = this.show;
    if (!d || d.kind !== 'free' || d.closed) return;
    const relevant = d.q.id === spot.id;
    d.kind = 'entering';
    const before = d.q.chapter;
    await d.fromSpot(spot.id);
    if (d.closed) return;
    if (relevant) {
      await act(d);
      if (d.closed) return;
      if (d.step === cues.length - 1) {
        d.progress.finished = true;
        d.progress.position = undefined;
        d.progress.completed = structuredClone({ answers: d.a, seen: d.progress.seen, seconds: d.progress.seconds });
        this.saved = structuredClone(d.progress);
        this.canSave = save(this.saved);
        this.credits(true);
        return;
      }
      d.progress.step++;
      if (
        (d.step === 7 && d.progress.seen.includes('early-board')) ||
        (d.step === 15 && d.progress.seen.includes('early-carbon'))
      )
        d.progress.step++;
      if (before !== d.q.chapter) {
        if (d.stage.id !== d.q.place) await d.scene(d.q.place);
        if (d.closed) return;
        this.walk.begin(d.stage);
        d.progress.position = this.walk.position;
        d.frame(true);
        await d.chapter();
        d.free();
      } else await d.back();
      this.persist(true);
    } else {
      await aside(d, spot.id);
      if (d.closed) return;
      if (!d.progress.seen.includes(spot.id)) d.progress.seen.push(spot.id);
      await d.back();
      this.persist(false);
    }
  }
  private tick(now: number) {
    const elapsed = this.prev ? Math.min(0.091, Math.max(0, (now - this.prev) / 1000)) : 0;
    this.prev = now;
    this.clock += elapsed;
    if (!document.hidden) {
      const mode = this.overlayKey
        ? 'overlay'
        : this.menuKey
          ? 'front'
          : this.ear
            ? 'ear'
            : (this.show?.kind ?? 'idle');
      const sticks = this.controller.sample(this.clock, mode);
      if (sticks) this.activatePadAudio();
      if (this.audio.ctx?.state === 'running' || !this.controller.using) byId('unlock-sound')?.remove();
      const stage = this.film.stage!,
        d = this.show,
        paused = Boolean(this.overlayKey);
      if (!paused || this.onTitle) {
        stage.update(elapsed);
        if (this.onTitle) {
          const cam = this.film.cam;
          this.focus.x = damp(this.focus.x, this.coverTarget.x, 2, elapsed);
          this.focus.y = damp(this.focus.y, this.coverTarget.y, 2, elapsed);
          const f = this.prefs.motion ? 1 : 0;
          const aspect = cam.aspect;
          const dx = Math.max(0, 1.53 - aspect);
          cam.position.set(f * this.focus.x * 0.252, 5 - f * this.focus.y * 0.197, 12 + dx * 3.1);
          cam.lookAt(0.13 + 0.852 * dx, 3.54, -16);
          this.film.fov(clamp(43 + dx * 23, 40, 67));
        } else if (d) {
          if (!d.closed && !d.progress.finished) d.progress.seconds += elapsed;
          if (this.free) {
            if (sticks) this.ear?.cancel();
            this.ear?.update(elapsed);
            this.walk.update(elapsed, sticks);
            if (this.clock >= this.saveAt) this.persist(false);
          } else d.tick(elapsed);
        }
        this.audio.update(Boolean(this.free && !this.ear && d?.step === 0));
      }
      this.elapsed += elapsed;
      const limit = paused ? 15 : this.onTitle ? 45 : this.prefs.quality === 0 ? 45 : 90;
      if (this.elapsed >= 1 / limit - 0.002 || this.film.rendered < 2 || this.fast) {
        this.elapsed = 0;
        this.film.draw(this.clock, paused ? 0.13 : (d?.dim ?? 0), d?.blur ?? 0);
        if (this.film.rendered === 1) byId('load').style.opacity = '0';
      }
    }
    requestAnimationFrame((t) => this.tick(t));
  }
  front() {
    this.stopListening();
    this.show?.close();
    this.show = undefined;
    this.onTitle = true;
    this.closeOverlay();
    this.focus.x = this.focus.y = 0;
    byId('bars').classList.remove('on');
    byId('curtain').style.opacity = '0';
    this.walk.hide();
    this.film.set(makeStage('cover'));
    this.audio.scene('cover');
    this.audio.duck(false);
    const p = this.saved;
    const start = () => void this.start(blank(), true);
    const entries: [string, () => void][] = [];
    if (p) {
      if (p.finished)
        entries.push([
          'Replay the broadcast',
          () => {
            void this.start(revisit(p, 4));
          },
        ]);
      else entries.push(['Continue', () => void this.start(structuredClone(p))]);
      if (p.finished || p.completed) entries.push(['Revisit an act', () => this.revisitMenu(p)]);
      entries.push(['New game', () => this.confirmStart(start)]);
    } else entries.push(['Begin', start]);
    entries.push(['Settings', () => this.settings()], ['Credits', () => this.credits(false)]);
    const f = this.ui;
    f.innerHTML = `<section id="front"><div class="station">${bird} RADIO SAN VERO</div><h1>NORMAL<br>SERVICE</h1><p class="dateline">NORTHERN ITALY &nbsp; / &nbsp; APRIL 1945</p>
    <div class="menu">${entries.map(([v]) => '<button>' + v + '</button>').join('')}</div>
    ${p ? '<div class="save-line fine">' + (p.finished ? 'Finale &nbsp; / &nbsp; ' + outcome(p.answers).title : 'Act ' + cue(p.step).numeral + ' &nbsp; / &nbsp; ' + cue(p.step).location + ' &nbsp; · &nbsp; ' + minutes(p) + ' min') + '</div>' : ''}
    <div id="guide" class="fine">${prompts('<kbd>↑</kbd><kbd>↓</kbd> Select &nbsp;<kbd>Enter</kbd> Confirm', '<kbd>↑ ↓</kbd> Select &nbsp;' + glyph('south') + ' Confirm')}</div></section>`;
    this.menuKey = selector(
      f,
      '.menu button',
      (i) => {
        this.audio.start();
        entries[i][1]();
      },
      () => this.audio.fx('click'),
    );
  }
  private openOverlay(cls: string, html: string) {
    if (document.pointerLockElement) document.exitPointerLock();
    this.stopListening();
    this.walk.stop();
    this.overlay.innerHTML = '';
    const view = div('overlay-view ' + cls, this.overlay, html);
    this.audio.duck(true);
    return view;
  }
  private closeOverlay() {
    this.overlay.innerHTML = '';
    this.overlayKey = undefined;
    this.audio.duck(!this.onTitle && this.show?.kind !== 'free');
  }
  private dialog(heading: string, labels: [string, () => void][], escape: () => void, foot: string) {
    const menu = this.openOverlay(
      'side-view',
      `<section><div class="station">${bird} RADIO SAN VERO</div><h2>${heading}</h2><div class="menu">${labels.map(([label]) => '<button>' + label + '</button>').join('')}</div><div class="pause-foot">${foot}</div></section>`,
    );
    const key = selector(
      menu,
      'button',
      (i) => {
        this.audio.fx('click');
        labels[i][1]();
      },
      () => this.audio.fx('click'),
    );
    this.overlayKey = (k) => (k === 'Escape' ? escape() : key(k));
  }
  private revisitMenu(p: Progress) {
    const back = () => this.closeOverlay();
    const entries: [string, () => void][] = chapters.map((ch, index) => [
      ch.numeral + ' &nbsp; · &nbsp; ' + ch.title,
      () => {
        void this.start(revisit(p, index), index === 0);
      },
    ]);
    entries.push(['Back', back]);
    this.dialog(
      'Revisit an act',
      entries,
      back,
      'Earlier decisions carry over from your last completed story. Replaying replaces the active checkpoint.',
    );
  }
  private confirmStart(start: () => void) {
    const back = () => this.closeOverlay();
    this.dialog(
      'Start over?',
      [
        ['Keep this save', back],
        ['Begin a new game', start],
      ],
      back,
      'A new game replaces the current autosave.',
    );
  }
  pause() {
    const resume = () => this.closeOverlay();
    this.persist(false);
    this.dialog(
      'Intermission',
      [
        ['Resume', resume],
        ['Notebook', () => this.journal(true)],
        ['Settings', () => this.settings(true)],
        ['Title screen', () => this.front()],
      ],
      resume,
      '<p>Progress saves after each interaction.</p>' +
        prompts(
          '<p>Walk with WASD. Drag or use arrows to look. Click markers or press E. Press H for guidance. Press L to listen.</p>',
          '<p>Left stick to walk. Right stick to look. Hold ' +
            glyph('rt') +
            ' to hurry.</p><p>' +
            glyph('south') +
            ' Interact &nbsp; ' +
            glyph('north') +
            ' Guide &nbsp; ' +
            glyph('west') +
            ' Listen &nbsp; ' +
            glyph('lb') +
            ' Notebook</p>',
        ),
    );
  }
  private settings(inGame = false) {
    const p = this.prefs;
    type Item = { name: string; display: () => string; nudge: (dir: number) => void };
    const items: Item[] = [
      { name: 'Volume', display: () => p.volume + '%', nudge: (i) => (p.volume = clamp(p.volume + i * 5, 0, 100)) },
      { name: 'Music', display: () => p.music + '%', nudge: (i) => (p.music = clamp(p.music + i * 5, 0, 100)) },
      {
        name: 'Look speed',
        display: () => p.speed.toFixed(1) + '×',
        nudge: (i) => (p.speed = clamp(p.speed + i * 0.2, 0.4, 2.4)),
      },
      {
        name: 'Dialogue',
        display: () => (p.text > 1 ? 'Large' : 'Standard'),
        nudge: () => (p.text = p.text > 1 ? 1 : 1.24),
      },
      {
        name: 'Picture quality',
        display: () => ['Low', 'Standard', 'High'][p.quality],
        nudge: (i) => (p.quality = (p.quality + i + 3) % 3),
      },
      { name: 'Camera motion', display: () => (p.motion ? 'On' : 'Reduced'), nudge: () => (p.motion = !p.motion) },
      { name: 'Film grain', display: () => (p.grain ? 'On' : 'Off'), nudge: () => (p.grain = !p.grain) },
      { name: 'Extra markers', display: () => (p.marks ? 'On' : 'Off'), nudge: () => (p.marks = !p.marks) },
    ];
    const view = this.openOverlay(
      'settings-view',
      `<section><h2>Settings</h2><div class="controls">${items.map(({ name }) => `<div class="setting"><label>${name}</label><button aria-label="Previous ${name}">‹</button><output></output><button aria-label="Next ${name}">›</button></div>`).join('')}</div><button class="back-button">${prompts('<kbd>Esc</kbd>', glyph('east'))} Back</button></section>`,
    );
    let current = 0;
    const controls = Array.from(view.querySelectorAll<HTMLElement>('.setting'));
    const draw = () =>
      controls.forEach((v, i) => {
        v.classList.toggle('active', i === current);
        v.querySelector('output')!.textContent = items[i].display();
      });
    const adjust = (i: number, dir: number) => {
      current = i;
      items[i].nudge(dir);
      draw();
      this.applyPrefs();
      savePrefs(p);
      this.audio.fx('click');
    };
    controls.forEach((el, i) => {
      el.onpointermove = () => {
        current = i;
        draw();
      };
      el.querySelectorAll('button').forEach((b, j) => (b.onclick = () => adjust(i, j === 0 ? -1 : 1)));
    });
    draw();
    const back = () => {
      if (inGame) this.pause();
      else this.closeOverlay();
    };
    view.querySelector<HTMLButtonElement>('.back-button')!.onclick = back;
    this.overlayKey = (k) => {
      if (k === 'Escape') back();
      else if (k === 'ArrowDown' || k === 'Tab') {
        current = (current + 1) % items.length;
        draw();
      } else if (k === 'ArrowUp') {
        current = (current + items.length - 1) % items.length;
        draw();
      } else if (k === 'ArrowLeft' || k === 'ArrowRight' || advance(k)) adjust(current, k === 'ArrowLeft' ? -1 : 1);
    };
  }
  private journal(paused = false) {
    const d = this.show;
    if (!d) return;
    const back = () => (paused ? this.pause() : this.closeOverlay());
    const notes = notebook(d.progress).reverse();
    const view = this.openOverlay(
      'journal',
      `<article>
    <section><div class="overline">${bird} ADA SERRA &nbsp; / &nbsp; ${d.q.numeral}</div>
      <h2>${d.q.title}</h2><div class="fine">${d.q.location}</div>
      <div class="leadtask">${d.q.task}</div><p>${d.q.hint}</p>
      ${!paused ? '<button class="lead">' + prompts('<kbd>H</kbd>', glyph('north')) + ' Guide me there</button>' : ''}
      <div class="guide-notes"><div class="keys-only"><p>Move with WASD or click the ground. Drag or use arrow keys to look around.</p><p>Click a diamond or press E. Orange marks the next task. White marks extra details.</p><p>Press L or right-click to listen. Turn to a sound and keep still to add it to your notebook.</p></div>
        <div class="pad-only"><p>Use the left stick to walk and the right stick to look. Hold ${glyph('rt')} to hurry.</p>
         <p>${glyph('south')} interacts with a diamond. Orange marks your task. White marks extra details.</p>
         <p>${glyph('west')} listens. Centre the sound and hold still. ${glyph('lb')} and ${glyph('rb')} change notebook tabs.</p></div></div>
    </section>
    <section class="log"><div class="tabs"><button class="sel">Notes</button><button>Dialogue</button><button>Sounds</button></div>
      <div class="log-scroll"></div></section>
    <button class="back-button">${prompts('<kbd>J</kbd>', glyph('east'))} Close</button></article>`,
    );
    let page = 0,
      selectedSound = 0;
    const tabs = view.querySelectorAll<HTMLButtonElement>('.tabs button'),
      scroll = view.querySelector<HTMLElement>('.log-scroll')!;
    const draw = (j: number) => {
      page = j;
      selectedSound = 0;
      tabs.forEach((v, i) => v.classList.toggle('sel', i === j));
      if (page === 0)
        scroll.innerHTML =
          notes.map((t) => '<p>' + rich(t) + '</p>').join('') ||
          '<p>The phone has been ringing for three minutes. A personal best for Cavalli.</p>';
      else if (page === 2) {
        const sounds = library(d.progress);
        scroll.innerHTML =
          sounds
            .map(
              (s, i) =>
                '<button class="echo"><strong>▷ &nbsp; ' +
                (i + 1) +
                ' · ' +
                s.title +
                '</strong>' +
                rich(s.words) +
                '</button>',
            )
            .join('') ||
          '<p>Press ' +
            prompts('L', glyph('west')) +
            ' in town. Face a sound and hold still for a moment. You can play it back here.</p>';
        scroll.querySelectorAll('button').forEach((el, i) => {
          el.classList.toggle('pad-echo', i === selectedSound);
          el.onclick = () => sounds[i].play(this.audio);
        });
      } else
        scroll.innerHTML =
          d.textHistory
            .slice()
            .reverse()
            .map(({ who, line }) => '<p><b>' + rich(who) + '</b>' + rich(line) + '</p>')
            .join('') || '<p>Dialogue from this sitting will appear here.</p>';
      scroll.scrollTop = 0;
    };
    draw(0);
    tabs.forEach((v, i) => (v.onclick = () => draw(i)));
    const guide = () => {
      if (paused) return;
      this.closeOverlay();
      if (this.walk.goal) this.walk.go(this.walk.goal);
    };
    view.querySelector<HTMLButtonElement>('.back-button')!.onclick = back;
    if (!paused) view.querySelector<HTMLButtonElement>('.lead')!.onclick = guide;
    this.overlayKey = (k) => {
      if (['Escape', 'j', 'J', 'Tab'].includes(k)) back();
      else if (k === 'h' || k === 'H') guide();
      else if (k === 'ArrowLeft' || k === 'ArrowRight') draw((page + (k === 'ArrowLeft' ? 2 : 1)) % 3);
      else if (page === 2 && this.controller.using && ['ArrowUp', 'ArrowDown', 'Enter'].includes(k)) {
        const sounds = Array.from(scroll.querySelectorAll('button'));
        if (!sounds.length) return;
        if (k === 'Enter') {
          sounds[selectedSound].click();
          return;
        }
        selectedSound = (selectedSound + sounds.length + (k === 'ArrowDown' ? 1 : -1)) % sounds.length;
        sounds.forEach((v, i) => v.classList.toggle('pad-echo', i === selectedSound));
        sounds[selectedSound].scrollIntoView({ block: 'nearest' });
      } else if (page === 2 && Number(k) > 0) library(d.progress)[Number(k) - 1]?.play(this.audio);
      else if (k === 'ArrowUp' || k === 'ArrowDown') scroll.scrollTop += k === 'ArrowUp' ? -98 : 98;
    };
  }
  private credits(finished: boolean) {
    const p = this.progress;
    const result = p ? outcome(p.answers) : undefined;
    const view = this.openOverlay(
      'credit-view',
      `<section><div class="station">${bird} RADIO SAN VERO</div>
      <div class="overline">${finished ? 'THE END' : 'A RADIO PLAY IN SIX ACTS'}</div>
      <h2>${finished ? result?.title : 'Normal Service'}</h2>
      <p>${finished ? 'San Vero, 1952 &nbsp; / &nbsp; ' + minutes(p!) + (minutes(p!) === 1 ? ' minute on air' : ' minutes on air') : 'An original work of historical fiction set during the final weeks of the Second World War in northern Italy.'}</p>
      <div class="credits-list"><span>At the microphone</span> Ada Serra &amp; Rina Serra<br><span>In San Vero</span> Lidia Ferro, Nino Bellini,<br>Elio Villa &amp; Aldo Cavalli<br><span>Story, art, score &amp; programming</span> Codex</div>
      <small>San Vero, its residents and its broadcasts are fictional.<br>Laughter excerpt by sagetyrtle · CC0<br>Built with Three.js · Barlow Condensed · Source Serif 4 · IBM Plex Mono</small>
      <button class="back-button">${prompts('<kbd>Enter</kbd>', glyph('south'))} ${finished ? 'Title screen' : 'Back'}</button>
    </section>`,
    );
    if (finished) {
      this.show!.frame(false);
      this.audio.duck(false);
      this.audio.fx('bird');
      this.show!.kind = 'credits';
    }
    const back = () => (finished ? this.front() : this.closeOverlay());
    view.querySelector('button')!.onclick = back;
    this.overlayKey = (k) => {
      if (k === 'Escape' || advance(k)) back();
    };
  }
  async view(id: SceneId, params: string[]) {
    if (!__DEV__) return;
    this.onTitle = false;
    this.menuKey = undefined;
    this.closeOverlay();
    this.show?.close();
    this.ui.innerHTML = '';
    const stage = makeStage(id, params.includes('night'));
    this.film.set(stage);
    if (params[0] && stage.views[params[0]]) this.film.place(stage.views[params[0]]);
    byId('curtain').style.opacity = '0';
    byId('bars').classList.remove('on');
  }
  async sample(step: number, device?: string) {
    if (!__DEV__) return;
    this.fast = true;
    await this.start({ ...blank(), step });
    const d = this.show!;
    if (device) {
      d.beginAction();
      if (device === 'lineText')
        void d.line('ada', 'This is Radio San Vero. If you have a minute, put a cup to the wall.');
      if (device === 'pick')
        void d.ask('Ada', [
          ['a', 'How many of them came back?'],
          ['b', 'I only made the noise.'],
          ['c', 'Take the record.'],
        ]);
      if (device === 'paper')
        void d.paper('Radio San Vero', 'Studio instruction', 'This sheet must remain on the premises.', 'COPIA');
      if (device === 'tune') void tune(d);
      if (device === 'patch') void patch(d);
      if (device === 'audition') void audition(d);
      if (device === 'ration') void ration(d);
      if (device === 'queue') void perform(d, 'queue');
      if (device === 'carbon') void carbon(d);
      if (device === 'bells') void perform(d, 'bells');
      if (device === 'bird') void perform(d, 'bird');
      if (device === 'restore') void restore(d);
      if (device === 'line') void lineRepair(d);
      if (device === 'mix') void mix(d);
      if (device === 'journal') {
        d.free();
        this.journal();
      }
    }
  }
}
function failure(e: unknown) {
  console.error(e);
  byId('load').style.opacity = '1';
  byId('load').innerHTML =
    '<h2>Normal Service</h2><span>This game needs WebGL 2. Try opening the offline HTML in Chrome.</span>';
}
Promise.all(fonts.map((f) => document.fonts.load(f)))
  .then(() => new Game())
  .catch(failure);
