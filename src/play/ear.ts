import { glyph, prompts } from './gamepad';
import { PI, angleDelta, clamp, damp } from '../math';
import { Soundmark, listened, soundmarks } from '../story/roomtone';
import { div, vinyl } from './dom';
import { Walk } from './navigation';
import { Show } from './show';

export class Ear {
  private panel: HTMLElement;
  private labels: HTMLElement[];
  private bank: Soundmark[];
  private chapter: number;
  private lock = -1;
  private lockTime = 0;
  private nearest = 0;
  private heard = -1;
  private guide = -1;
  private lastNoise = 0;
  private age = 0;
  private finished = false;
  constructor(
    public d: Show,
    public walk: Walk,
    readonly save: () => void,
  ) {
    this.chapter = d.q.chapter;
    this.bank = soundmarks[this.chapter];
    this.panel = div(
      'listening',
      walk.hud,
      `
      <div class="overline">${vinyl} Room tone</div>
      <div class="legend">${prompts('<kbd>E</kbd> Turn to sound &nbsp; <kbd>L</kbd> Back', glyph('south') + ' Turn to sound &nbsp; ' + glyph('east') + ' Back')}</div>
      <div class="reticle"></div>
      <div class="ears"><div class="readout"><h3></h3><div></div></div>
        <div class="scope"><div class="measure"></div><span class="center-notch"></span></div>
        <div class="azimuth"><span>LEFT</span><p>Turn to centre a sound, then listen.</p><span>RIGHT</span></div>
      </div>`,
    );
    this.labels = this.bank.map((_, i) =>
      div('bearing', this.panel.querySelector<HTMLElement>('.scope')!, String(i + 1)),
    );
    this.walk.hud.classList.add('by-ear');
    this.walk.stop();
    this.d.audio.duck(true);
    this.d.fx('click');
    this.display(-1);
    this.update(0);
  }
  private display(i: number) {
    const h = this.panel.querySelector('h3')!,
      msg = this.panel.querySelector<HTMLElement>('.readout div')!;
    this.heard = i;
    h.textContent = i < 0 ? '' : this.bank[i].title;
    msg.textContent = i < 0 ? '' : this.bank[i].words;
    this.panel.classList.toggle('audible', i >= 0);
  }
  steer(i?: number) {
    if (i === undefined) i = this.heard === this.nearest ? (this.nearest + 1) % this.bank.length : this.nearest;
    if (i < 0 || i >= this.bank.length) return;
    this.guide = i;
    this.walk.path = [];
    this.walk.ticket = undefined;
  }
  cancel() {
    this.guide = -1;
  }
  update(dt: number) {
    if (this.finished) return;
    this.age += dt;
    const { x, z, yaw, pitch } = this.walk;
    let best = Infinity,
      index = 0,
      bearing = 0;
    for (const [i, mark] of this.bank.entries()) {
      const [X, Y, Z] = mark.at;
      const ang = Math.atan2(x - X, z - Z),
        diff = angleDelta(yaw, ang);
      if (this.guide === i) {
        this.walk.yaw += diff * (1 - Math.exp(-7.56 * dt));
        const el = clamp(Math.atan2(Y - 1.584, Math.hypot(X - x, Z - z)), -0.57, 0.617);
        this.walk.pitch = damp(pitch, el, 6, dt);
        if (Math.abs(diff) < 0.006) this.guide = -1;
      }
      const label = this.labels[i];
      label.style.left = 50 - (diff / PI) * 49 + '%';
      const distance = Math.abs(diff);
      if (distance < best) {
        best = distance;
        index = i;
        bearing = diff;
      }
      const saved = this.d.progress.seen.includes(listened(this.chapter, i));
      label.classList.toggle('caught', saved);
      label.textContent = saved ? '✓' : String(i + 1);
      label.classList.toggle('close', distance < 0.159);
    }
    this.nearest = index;
    const stable = best < 0.159;
    if (stable) {
      if (this.lock !== index) {
        this.lockTime = 0;
        this.lock = index;
      }
      this.lockTime += dt;
    } else {
      this.lockTime = 0;
      this.lock = -1;
      if (best > 0.32 && this.heard !== -1) this.display(-1);
    }
    this.panel.style.setProperty('--gain', String(clamp(this.lockTime / 0.748, 0, 1)));
    if (this.lockTime >= 0.748 && this.heard !== index) {
      const k = listened(this.chapter, index),
        got = this.d.progress.seen.includes(k);
      this.display(index);
      this.bank[index].play(this.d.audio);
      if (!got) {
        this.d.progress.seen.push(k);
        this.save();
      }
      this.lastNoise = this.age;
    }
    if (this.heard < 0 && this.age > this.lastNoise + 0.3) {
      const quantity = Math.exp(-best * 2.7);
      this.d.audio.note(217 + 366 * quantity, 0.17, 0.011 + 0.015 * quantity, {
        attack: 0.069,
        pan: clamp(-bearing, -0.9, 0.9),
        pitch: 217 + 371 * quantity,
      });
      this.lastNoise = this.age;
    }
    const p = this.panel.querySelector('.azimuth p')!;
    const seen = this.bank.filter((_, i) => this.d.progress.seen.includes(listened(this.chapter, i))).length;
    p.textContent =
      this.heard >= 0
        ? 'Filed in notebook  ·  ' + seen + ' / ' + this.bank.length
        : stable
          ? 'Listening…'
          : 'Turn to centre a sound, then listen.';
    this.d.film.fov(damp(this.d.film.cam.fov, this.d.prefs.motion ? 53 : 63, 6, dt));
  }
  end() {
    if (this.finished) return;
    this.finished = true;
    this.panel.remove();
    this.walk.hud.classList.remove('by-ear');
    this.d.film.fov(63);
    this.d.audio.duck(false);
    this.d.fx('click');
  }
}
