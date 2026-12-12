import { Object3D } from 'three';
import { Cinema } from '../src/world/cinema';
import { makeStage } from '../src/world';
import { Stage, View, SceneId } from '../src/world/stage';
import { swallow } from '../src/world/atelier';
import { clamp, ease, lerp, XYZ, vec } from '../src/math';
import { perform } from '../src/play/tools/score';
import { Show } from '../src/play/show';
import { Walk } from '../src/play/navigation';
import { Sound, queueScore } from '../src/play/sound';
import { loadPrefs } from '../src/play/persistence';
import { blank } from '../src/story/score';

type Shot = { at: number; stage: SceneId; view: string; offset?: number };
const shots: Shot[] = [
  { at: 0, stage: 'cover', view: 'opening', offset: 1.55 },
  { at: 90, stage: 'studio', view: 'phone', offset: 5.5 },
  { at: 120, stage: 'ride', view: 'convoy', offset: 5.5 },
  { at: 203, stage: 'square', view: 'square', offset: 1.6 },
  { at: 226, stage: 'square', view: 'lidia', offset: 0.454 },
  { at: 249, stage: 'square', view: 'chairs' },
  { at: 270, stage: 'square', view: 'perform' },
  { at: 342, stage: 'quay', view: 'bells' },
  { at: 375, stage: 'quay', view: 'pier', offset: 4 },
  { at: 456, stage: 'quay', view: 'elio', offset: 1.472 },
  { at: 489, stage: 'studio', view: 'needle' },
  { at: 540, stage: 'dream', view: 'lake', offset: 2.396 },
  { at: 623, stage: 'dream', view: 'waiting' },
  { at: 645, stage: 'dream', view: 'recall' },
  { at: 668, stage: 'morning', view: 'cavalli' },
  { at: 689, stage: 'morning', view: 'live' },
  { at: 780, stage: 'cover', view: 'title', offset: 4.71 },
];
let stage: Stage,
  cinema: Cinema,
  last = -1,
  previous = -1,
  body: Object3D | undefined;
let queue: Show | undefined,
  played = 0;
const W = innerWidth,
  H = innerHeight,
  portrait = W < H;
const paper = '#ffedc9',
  orange = '#ff6537',
  warm = '#ffb560';
const screen = document.querySelector<HTMLCanvasElement>('#image')!;
screen.width = W;
screen.height = H;
const c = screen.getContext('2d', { alpha: false })!;
const unit = Math.min(W, H) / 1080;
function view(from: XYZ, to: XYZ, fov: number): View {
  return { from, to, fov };
}
function tween(a: XYZ, b: XYZ, u: number): XYZ {
  return a.map((n, i) => lerp(n, b[i], u)) as XYZ;
}
function camera(name: string, u: number): View {
  const P = portrait;
  const travel = (from: XYZ, end: XYZ, to: XYZ, toEnd: XYZ, fov: number, out = fov) =>
    view(tween(from, end, u), tween(to, toEnd, u), lerp(fov, out, u));
  const dolly = (base: View, amount: number, side: number, dy: number, pfov: number, fov?: number) => {
    const end = tween(base.from, base.to, amount);
    end[0] += side;
    end[1] += dy;
    return travel(base.from, end, base.to, base.to, P ? pfov : (fov ?? base.fov ?? 45));
  };
  switch (name) {
    case 'opening':
      return P
        ? travel([-1.429, 4.987, 11.346], [0.67, 4.18, 11.162], [2.929, 6.394, -1.62], [4.248, 6.083, -1.403], 65, 60)
        : travel(
            [-1.753, 4.722, 11.417],
            [0.095, 4.681, 12.284],
            [-1.765, 3.737, -16.81],
            [-0.918, 3.919, -16.724],
            44,
            41,
          );
    case 'phone':
      return travel(
        [-1.835, 1.692, -0.973],
        [-2.327, 1.534, -1.269],
        [-2.341, 1.094, -2.083],
        [-2.413, 1.036, -2.01],
        P ? 57 : 32,
        P ? 61 : 31,
      );
    case 'convoy': {
      const moving = stage.tracks.convoy();
      const f = vec(moving.from),
        a = vec(moving.to);
      f.x += 3.8 - 7 * u;
      f.y += u * 1.633;
      a.x += P ? 2.45 - 3.88 * u : -2.1 - u * 2.844;
      a.y += P ? -1.27 : 0;
      return view(f.toArray(), a.toArray(), P ? 52 : 32);
    }
    case 'square':
      return travel(
        [2.869, 1.351, 2.127],
        [1.271, 1.691, 0.004],
        [-1.544, 2.228, -6.912],
        [-1.392, 2.236, -6.518],
        P ? 80 : 54,
      );
    case 'lidia':
      return dolly(
        P ? { ...stage.views.lidia, to: [-1.116, 1.366, -6.948] } : stage.views.lidia,
        0.154,
        -0.148,
        0.023,
        44,
        32,
      );
    case 'chairs':
      return P
        ? travel([4.825, 1.061, -2.29], [5.285, 0.947, -2.535], [6.128, 0.655, -3.155], [6.145, 0.684, -3.11], 65, 66)
        : travel(
            [4.371, 1.346, -2.955],
            [4.856, 1.067, -2.344],
            [5.807, 0.689, -3.947],
            [6.048, 0.693, -3.503],
            46,
            43,
          );
    case 'perform':
      return dolly(stage.views.queue, 0.123, 0.064, 0, 66, 47);
    case 'bells':
      return travel(
        [3.516, 1.392, 0.524],
        [4.512, 1.41, 0.379],
        [4.213, 1.226, -1.067],
        [4.495, 1.226, -1.067],
        P ? 78 : 35,
        P ? 72 : 31,
      );
    case 'pier':
      return P
        ? travel(
            [-1.13, 1.483, -2.861],
            [-0.155, 1.604, -4.113],
            [0.64, 1.269, -7.365],
            [0.925, 1.203, -7.365],
            63,
            58,
          )
        : travel(
            [-1.27, 1.456, -2.098],
            [-0.278, 1.389, -4.775],
            [-1.297, 1.851, -16.426],
            [0.118, 1.566, -14.359],
            55,
            52,
          );
    case 'elio':
      return travel(
        [-8.886, 1.646, 3.746],
        [-9.142, 1.697, 4.184],
        [-10.19, 1.692, 4.295],
        [-10.171, 1.726, 4.295],
        P ? 44 : 34,
        P ? 46 : 35,
      );
    case 'needle':
      return travel(
        [-2.03, 1.465, -1.914],
        [-1.478, 1.352, -1.641],
        [-1.382, 1.089, -2.257],
        [-1.336, 1.096, -2.216],
        P ? 60 : 34,
        P ? 58 : 33,
      );
    case 'lake':
      return travel(
        [0.491, 1.318, 10.513],
        [0.044, 1.298, 4.044],
        [0, 2.19, -1.506],
        [-0.126, 1.857, -1.796],
        P ? 68 : 51,
        P ? 59 : 48,
      );
    case 'waiting':
      return dolly(stage.views.waiting, 0.283, -0.072, 0.09, 68, 49);
    case 'recall':
      return dolly(stage.views.recall, 0.258, 0.149, -0.021, 60, 45);
    case 'cavalli':
      return dolly(
        P ? { ...stage.views.cavalli2, to: [-1.922, 1.462, -0.565] } : stage.views.cavalli2,
        0.211,
        0.105,
        0.052,
        42,
        32,
      );
    case 'live':
      return P
        ? travel(
            [-0.262, 1.453, -0.98],
            [-0.607, 1.392, -1.533],
            [-0.35, 1.26, -2.789],
            [-0.347, 1.288, -2.829],
            48,
            43,
          )
        : travel(
            [0.207, 1.522, -0.891],
            [-0.404, 1.452, -1.395],
            [-0.861, 1.324, -2.811],
            [-0.697, 1.365, -2.813],
            36,
            33,
          );
    case 'title':
      return P
        ? travel(
            [0.043, 5.183, 12.296],
            [0.978, 5.127, 12.036],
            [4.136, -0.312, -1.894],
            [4.814, -0.513, -1.716],
            68,
            67,
          )
        : travel([-0.29, 5.154, 12.571], [0.422, 4.995, 12.191], [-0.62, 3.484, -16], [0.384, 3.552, -16], 43, 43);
    default:
      return stage.spawn;
  }
}
function begin(i: number) {
  const shot = shots[i];
  queue?.close();
  queue = undefined;
  stage = makeStage(shot.stage);
  cinema.set(stage);
  stage.step = -1;
  body = stage.set.getObjectByName('cabin');
  stage.onAir = shot.view === 'live' || shot.view === 'recall' || shot.view === 'needle';
  if (shot.view === 'phone') stage.step = 0;
  if (shot.view === 'perform') {
    const a = new Sound(),
      settings = loadPrefs();
    settings.motion = false;
    const w = new Walk(cinema, a, settings, document.querySelector('#dummy')!, () => {});
    const p = blank();
    p.step = 9;
    queue = new Show(cinema, a, settings, w, p, document.querySelector('#tool')!);
    void perform(queue, 'queue');
    played = 0;
  }
  stage.time = shot.offset ?? 0;
  const startView = camera(shot.view, 0);
  stage.observer.copy(vec(startView.from));
  // Let gestures, focus and damped props settle before the first exposure.
  for (let j = 0; j < 20; j++) stage.update(1 / 30);
  if (shot.view === 'bells') stage.playSignals([2, 1, 0], 0.33333);
  previous = shot.at - 1;
  last = i;
}

function advance(i: number, frame: number) {
  const shot = shots[i],
    duration = (shots[i + 1]?.at ?? 900) - shot.at;
  const local = frame - shot.at,
    elapsed = local / 30;
  const p = local / duration;
  const u = p * 0.784 + ease(p) * 0.216;
  const position = camera(shot.view, u);
  stage.observer.copy(vec(position.from));
  if (shot.view === 'phone') stage.offHook = elapsed >= 0.688;
  if (shot.view === 'cavalli') stage.speak = 'cavalli';
  if (shot.view === 'lidia') stage.speak = 'lidia';
  if (shot.view === 'elio') stage.speak = elapsed < 0.54 ? 'elio' : '';
  stage.update(1 / 30);
  previous = frame;
  if (body) {
    body.position.z = shot.view === 'opening' ? lerp(-1.961, 0.821, u) : lerp(-0.734, 0.479, u);
    body.position.y = body.position.z * Math.tan(0.333);
  }
  if (queue) {
    const count = Math.min(8, Math.floor(local / 9) + 1);
    while (played < count) {
      queue.key(String(queueScore[played] + 1), { shiftKey: false });
      played++;
    }
    const hit = local % 9 < 5 && local < 70;
    document
      .querySelectorAll('.pad')
      .forEach((el, k) => el.classList.toggle('hit', hit && k === queueScore[count - 1]));
    document.querySelectorAll('.beats span').forEach((el, k) => el.classList.toggle('lit', hit && k === count - 1));
  }
}

function fade(zone: 'left' | 'bottom' | 'top', power: number) {
  const left = zone === 'left',
    top = zone === 'top';
  const g = c.createLinearGradient(0, top || left ? 0 : H, left ? W : 0, left ? 0 : top ? H : 0);
  g.addColorStop(0, 'rgba(6,16,24,' + power + ')');
  g.addColorStop(0.28, 'rgba(6,16,24,' + power * 0.735 + ')');
  g.addColorStop(0.65, 'rgba(6,16,24,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
}
function display(
  text: string,
  x: number,
  mid: number,
  size: number,
  width: number,
  color = paper,
  align: CanvasTextAlign = 'left',
  type = 'display',
) {
  const mono = type === 'mono';
  c.font = (mono ? '500 ' : '800 ') + size + 'px "' + (mono ? 'IBM Plex Mono' : 'Barlow Condensed') + '"';
  c.letterSpacing = (mono ? size * 0.123 : -size * 0.014) + 'px';
  c.fillStyle = color;
  c.textAlign = align;
  c.textBaseline = 'alphabetic';
  const met = c.measureText('H');
  c.fillText(text, x, mid + met.actualBoundingBoxAscent * 0.5, Math.min(width, c.measureText(text).width));
}
function typeSize(lines: string[], width: number, max: number) {
  c.font = '800 100px "Barlow Condensed"';
  c.letterSpacing = '-1.4px';
  return Math.min(max, ...lines.map((s) => (width * 100) / c.measureText(s).width));
}
function copy(lines: string[], kind: 'opening' | 'convoy' | 'pier' | 'live' | 'title', f: number, ending: number) {
  const P = portrait,
    isTitle = kind === 'title',
    lead = kind === 'opening';
  const top = P && lead;
  const alpha = clamp((ending - f) / 5, 0, 1);
  c.save();
  fade(P ? (top ? 'top' : 'bottom') : 'left', isTitle ? 0.913 : lead ? 0.839 : 0.76);
  const maxW = P ? W * 0.826 : W * (isTitle ? 0.402 : 0.46);
  const size = typeSize(lines, maxW, unit * (P ? (isTitle ? 248 : 121) : isTitle ? 229 : 136));
  const space = size * (isTitle ? 0.837 : 0.925);
  const x = P ? W * 0.47 : W * 0.071;
  const center =
    H *
    (P
      ? top
        ? 0.223
        : isTitle
          ? 0.599
          : kind === 'live'
            ? 0.647
            : 0.674
      : isTitle
        ? 0.505
        : kind === 'pier'
          ? 0.585
          : 0.523);
  const align = P ? 'center' : 'left';
  const first = center - (lines.length - 1) * space * 0.5;
  c.globalAlpha = alpha;
  const upper = first - size * 0.627;
  if (isTitle || lead) {
    const info = isTitle ? 'RADIO SAN VERO' : 'OCCUPIED ITALY   /   APRIL 1945';
    const tagSize = unit * (P ? (isTitle ? 37 : 30) : isTitle ? 26 : 23);
    const posX = P ? x : x + tagSize * (isTitle ? 2.86 : 0);
    if (isTitle) {
      const offset = P ? -tagSize * 5.981 : tagSize * 1.063;
      swallow(c, x + offset, upper - tagSize * 0.185, tagSize * 1.23, paper);
    }
    display(
      info,
      posX + (P && isTitle ? tagSize * 0.885 : 0),
      upper - tagSize * 0.265,
      tagSize,
      maxW,
      paper,
      align,
      'mono',
    );
  } else {
    const w = unit * (P ? 111 : 83) * ease(f / 7);
    c.fillStyle = orange;
    c.fillRect(P ? x - w * 0.5 : x, upper, w, 7 * unit);
  }
  for (const [j, l] of lines.entries()) {
    const arrive = lead ? 1 : isTitle ? (j === 0 ? 1 : ease((f - 1) / 7)) : ease((f - j * 2 + 2) / 6);
    c.globalAlpha = arrive * alpha;
    c.shadowColor = 'rgba(15,9,10,.39)';
    c.shadowBlur = 9 * unit;
    c.shadowOffsetY = 3 * unit;
    display(l, x, first + j * space + (1 - arrive) * size * 0.161, size, maxW, paper, align);
  }
  if (isTitle) {
    c.globalAlpha = alpha * ease((f - 7) / 9);
    const y = center + space * 0.5 + size * 0.58;
    const h = unit * 6,
      w = unit * (P ? 74 : 61);
    c.fillStyle = orange;
    if (P) {
      c.fillRect(x - w * 0.5, y - h, w, h);
      display('A 30-MINUTE STORY GAME', x, y + unit * 54, unit * 33, maxW, paper, align, 'mono');
      display('MAC   /   BROWSER', x, y + unit * 105, unit * 27, maxW, warm, align, 'mono');
    } else {
      c.fillRect(x, y, w, h);
      display('A 30-MINUTE STORY GAME', x + w + unit * 21, y + h * 0.5, unit * 24, maxW - w, paper, 'left', 'mono');
      display('MAC   /   BROWSER', x + w + unit * 21, y + unit * 52, unit * 19, maxW - w, warm, 'left', 'mono');
    }
  }
  c.restore();
}
export async function initialise() {
  await Promise.all(
    [
      '800 100px "Barlow Condensed"',
      '600 40px "Barlow Condensed"',
      '500 24px "IBM Plex Mono"',
      '400 20px "Source Serif 4"',
    ].map((f) => document.fonts.load(f)),
  );
  cinema = new Cinema(document.querySelector('#film')!);
  cinema.grain = 0.296;
  cinema.quality = 2;
  cinema.resize();
  document.body.classList.toggle('portrait', portrait);
  document.documentElement.style.setProperty('--videoScale', String(unit));
  return shots;
}
export function render(frame: number) {
  const i = shots.reduce((mostRecent, shot, index) => (shot.at <= frame ? index : mostRecent), 0);
  if (last !== i || frame < previous) begin(i);
  while (previous < frame) advance(i, previous + 1);
  const shot = shots[i],
    length = (shots[i + 1]?.at ?? 900) - shot.at;
  const local = frame - shot.at,
    p = local / length;
  const position = camera(shot.view, p * 0.784 + ease(p) * 0.216);
  cinema.place(position);
  cinema.lastMirror = -20;
  cinema.shadowTime = -20;
  const blur = ['phone', 'lidia', 'elio', 'needle', 'cavalli', 'live'].includes(shot.view) ? 0.766 : 0.127;
  cinema.draw(frame / 30, 0, blur);
  c.drawImage(cinema.canvas, 0, 0, W, H);
  if (shot.view === 'opening') copy(['THEY WANT THE', 'SOUND OF PEACE.'], 'opening', local, length);
  if (shot.view === 'convoy')
    copy(
      portrait ? ['YOU HAVE ONE', 'NIGHT TO FAKE IT.'] : ['YOU HAVE ONE NIGHT', 'TO FAKE IT.'],
      'convoy',
      local,
      length,
    );
  if (shot.view === 'pier') copy(['36 WOMEN WILL', 'TRUST YOUR VOICE.'], 'pier', local, length);
  if (shot.view === 'live') copy(['WHAT WILL YOU', 'PUT ON AIR?'], 'live', local, length);
  if (shot.view === 'title') copy(['NORMAL', 'SERVICE'], 'title', local, length + 3);
  if (frame > 892) {
    c.fillStyle = 'rgba(7,15,20,' + ease((frame - 892) / 7) + ')';
    c.fillRect(0, 0, W, H);
  }
  if (queue) {
    const t = ease(clamp(p, 0, 1));
    document.querySelector<HTMLElement>('.tool')!.style.transform =
      'translate(-50%,-50%) scale(' + unit * (portrait ? 1.048 + t * 0.051 : 1.476 + t * 0.086) + ')';
    return null;
  }
  return screen.toDataURL('image/jpeg', 0.98).split(',')[1];
}
