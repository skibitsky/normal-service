import { XYZ } from '../math';
import { Sound } from '../play/sound';
import { Progress } from './score';

export type Soundmark = {
  title: string;
  at: XYZ;
  words: string;
  play: (a: Sound) => void;
};
const ringPair = (a: Sound) => {
  a.strike(0, 0, 0.071);
  a.strike(2, 0.688, 0.06);
  a.strike(1, 1.173, 0.049);
};
const reverseBird = (a: Sound) => a.sequence([3, 1, 2, 0], 'bird', 0.42);
const boat = (a: Sound) => {
  a.fx('port');
  a.fx('air', 0.47);
};
const type = (a: Sound) => {
  for (let i = 0; i < 12; i++) {
    a.fx('click', i * 0.123);
    a.note(i % 3 ? 171 : 191, 0.062, 0.047, { at: i * 0.123, pitch: 87 });
  }
  a.strike(3, 1.585, 0.049);
  a.fx('page', 1.939);
};
const china = (a: Sound) => {
  a.fx('cup');
  a.fx('cup', 0.487);
  a.fx('cup', 1.72);
};
const clock = (a: Sound) => {
  for (let i = 0; i < 5; i++) {
    const t = i * 0.626;
    a.note(i % 2 ? 981 : 784, 0.049, 0.043, { at: t, pitch: 482 });
    a.fx('click', t + 0.013);
  }
  a.fx('knock', 1.721);
};
const loom = (a: Sound) => {
  for (let i = 0; i < 4; i++) {
    a.pad(0, i * 0.541);
    a.fx('page', i * 0.541 + 0.097);
    a.pad(1, i * 0.541 + 0.26);
  }
};
export const soundmarks: Soundmark[][] = [
  [
    {
      title: 'The lake boat',
      at: [2.8, 1.892, -6.32],
      words:
        'Two long notes. A short one wants to follow. Nino says the old captain could play a tarantella on that horn.',
      play: boat,
    },
    {
      title: 'Behind frosted glass',
      at: [0, 1.99, 4.516],
      words:
        'Somebody is typing in Cavalli’s locked office. I count twelve strokes, a bell, then exactly the same twelve.',
      play: type,
    },
  ],
  [
    {
      title: 'The other part',
      at: [-1.08, 1.621, -6.782],
      words: 'A low tune from behind the flour sacks. Lidia has always taken the bass part, even in the lullabies.',
      play: (a) => {
        for (const [i, f] of [147, 174, 165, 196, 131].entries())
          a.note(f, 0.539, 0.064, { attack: 0.137, at: i * 0.459, wobble: 1.55, harm: [1, 0.62, 0.22, 0.11, 0.07] });
      },
    },
    {
      title: 'Number five',
      at: [-2.66, 1.389, 1.933],
      words:
        'There’s a fifth spout under the fountain. The note goes up as somebody fills a bottle in the cellar below.',
      play: (a) => {
        a.fx('fountain');
        a.note(401, 2.733, 0.037, { attack: 0.296, pitch: 853, wobble: 2.144 });
      },
    },
  ],
  [
    {
      title: 'Shift change',
      at: [-0.425, 2.513, 9.152],
      words:
        'Four shuttles still going in the locked mill. The night watchman promised the girls he’d finish a length of silk.',
      play: loom,
    },
    {
      title: 'The captain',
      at: [10.81, 2.513, -21.441],
      words: 'A long note, then another. Out on the pier Nino quietly takes his cap off.',
      play: boat,
    },
  ],
  [
    {
      title: 'The answer',
      at: [-8.917, 3.713, -6.617],
      words: 'A flower has learned to whistle. Starting at the high note, it sings the breakfast tune backwards.',
      play: reverseBird,
    },
    {
      title: 'The passenger',
      at: [0, 1.364, 10.122],
      words: 'The cabin is empty. Somebody inside it gets up, walks to the window and taps the glass.',
      play: (a) => {
        a.pad(0);
        a.pad(0, 0.448);
        a.fx('knock', 1.1);
      },
    },
  ],
  [
    {
      title: 'Best china',
      at: [-2.6, 0.366, -0.666],
      words: 'Once, twice. A long pause and another little knock. There is a cracked saucer in that case.',
      play: china,
    },
    {
      title: 'The reply',
      at: [0, 3.253, 4.551],
      words: 'The office clock misses a beat. Someone on the other side of the door knocks three times.',
      play: clock,
    },
  ],
  [
    {
      title: 'Recovered bells',
      at: [6.51, 2.641, 3.39],
      words:
        'They gave the old cable bells to the primary school. Now the children can suspend service whenever they like.',
      play: ringPair,
    },
    {
      title: 'A new machine',
      at: [-1.218, 1.62, -6.94],
      words:
        'A clean click, twelve strokes and a little bell. Lidia has the district typewriter. She’s writing a cookbook.',
      play: type,
    },
  ],
];
export const listened = (chapter: number, index: number) => 'sound-' + chapter + '-' + index;
export function library(progress: Progress) {
  return soundmarks.flatMap((list, ch) => list.filter((_, i) => progress.seen.includes(listened(ch, i))));
}
