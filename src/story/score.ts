import type { SceneId } from '../world/stage';

export type Chapter = { place: SceneId; numeral: string; title: string; when: string; location: string };
export const chapters: Chapter[] = [
  {
    place: 'studio',
    numeral: 'I',
    title: 'Weather for tomorrow',
    when: '24 APR 1945   /   17.24',
    location: 'Radio San Vero',
  },
  {
    place: 'square',
    numeral: 'II',
    title: 'A queue of twelve',
    when: '24 APR 1945   /   19.10',
    location: 'Piazza del Forno',
  },
  {
    place: 'quay',
    numeral: 'III',
    title: 'The weight of a passenger',
    when: '24 APR 1945   /   22.17',
    location: 'The silk mill',
  },
  {
    place: 'dream',
    numeral: 'IV',
    title: 'Breakfast on the lake',
    when: '25 APR 1945   /   03.03',
    location: 'Somewhere between stations',
  },
  {
    place: 'morning',
    numeral: 'V',
    title: 'Normal service',
    when: '25 APR 1945   /   05.42',
    location: 'Radio San Vero',
  },
  { place: 'return', numeral: 'VI', title: 'Side B', when: '25 APR 1952   /   10.30', location: 'Piazza del Forno' },
];
export const cues: [number, string, string, string][] = [
  [
    0,
    'phone',
    'Answer the telephone',
    'The black telephone is on the left end of the long desk, beneath the green lamp.',
  ],
  [
    0,
    'receiver',
    'Find Nino on the receiver',
    'Sweep the radio on the right end of the desk. Log all three signals to find Nino’s test.',
  ],
  [0, 'patch', 'Connect the recording lines', 'The green exchange is on the wall under the SILENZIO sign.'],
  [
    0,
    'archive',
    'Find the laugh on disc 14',
    'Look for the drawers marked DISCOTECA, to the right of the big window.',
  ],
  [0, 'tram', 'Ride down to the square', 'Walk through the open doorway opposite the exchange. Cabin 2 is waiting.'],
  [1, 'lidia', 'Talk to Lidia at the bakery', 'Look for a red and cream awning on the far side of the square.'],
  [1, 'baskets', 'Examine the four baskets', 'Find the row of baskets on the table left of the bread counter.'],
  [1, 'board', 'Read the municipal board', 'The posters are near the bicycle, on the wall beyond the fountain.'],
  [1, 'ration', 'Sort the bread coupons', 'Lidia keeps the day’s coupons at the right end of her counter.'],
  [
    1,
    'queue',
    'Make a queue for the microphone',
    'The radio table holds a tin, a bell and a microphone, near the row of chairs.',
  ],
  [1, 'lidia', 'Let Lidia hear the take', 'Return to the bakery counter and talk to Lidia.'],
  [
    1,
    'pierGate',
    'Go to the mill after dark',
    'Walk to the big arch marked MOLO between the houses beside the chairs.',
  ],
  [2, 'nino', 'Find Nino on the pier', 'The man in the blue uniform is halfway down the pier.'],
  [2, 'elio', 'Question the night clerk', 'From the pier, face the mill. Elio is in the ticket office to the right.'],
  [2, 'ledger', 'Check the register', 'Find the open book on the counter beside Elio.'],
  [
    2,
    'carbon',
    'Recover the torn order',
    'Look on the loading desk in front of the lorry, across from the ticket office.',
  ],
  [2, 'elio', 'Ask Elio about the order', 'Bring the carbon copy to the clerk at the ticket window.'],
  [2, 'nino', 'Tell Nino what you found', 'Return to Nino halfway down the wooden pier.'],
  [2, 'bells', 'Record a cable car signal', 'Look for three brass bells on the table beside the pier.'],
  [2, 'ascent', 'Return to the upper station', 'Walk through the arch marked FUNIVIA beside the ticket office.'],
  [3, 'rina', 'Join Rina at the table', 'The woman in yellow is standing under the hanging light.'],
  [3, 'doorKitchen', 'Find where the sound began', 'Follow the paper trail to the door with the coffee cup.'],
  [3, 'doorMill', 'Find the day of the recall', 'Follow the paper trail to the microphone under the moon.'],
  [3, 'doorHome', 'Find the call that never came', 'Follow the paper trail to the black telephone at the blue door.'],
  [3, 'record', 'Restore the breakfast record', 'A record lies on the table between the two cups.'],
  [3, 'rina', 'Ask Rina about the morning', 'Stand at the breakfast table and look at Rina.'],
  [3, 'wake', 'Get back in cabin 2', 'Find the red cable car across the water, opposite the moon.'],
  [4, 'cavalli', 'Face Cavalli', 'The director is waiting in the brown suit beside the desk.'],
  [4, 'receiver', 'Check the early bulletins', 'The receiver is at the right end of the desk. Find both signals.'],
  [4, 'patch', 'Bring the hotel line back', 'Use the line exchange under the SILENZIO sign.'],
  [4, 'phone', 'Call the hotel', 'Try the black telephone by the green lamp.'],
  [4, 'archive', 'Choose Rina’s take', 'Open the record drawers under the DISCOTECA sign.'],
  [4, 'cavalli', 'Settle the script with Cavalli', 'Talk to the director by the desk one last time.'],
  [
    4,
    'console',
    'Build the six o’clock broadcast',
    'Use the microphone between the turntables. Your last chance to set the levels.',
  ],
  [5, 'lidia', 'Say good morning to Lidia', 'Seven years. Same bread counter, new awning.'],
  [5, 'letter', 'Open the letter', 'Look on the table with the radio, to the right of the bakery.'],
  [5, 'last', 'Play the other side', 'Use the brown radio beside the letter.'],
];
export const creditsAt = cues.length;
export type Notes = Record<string, string>;
export type RecordBook = { answers: Notes; seen: string[]; seconds: number };
export type Progress = RecordBook & {
  step: number;
  position?: [number, number, number, number];
  finished: boolean;
  completed?: RecordBook;
};
const answerAt: Record<string, number> = {
  phone: 0,
  first: 5,
  gift: 8,
  queue: 9,
  nino: 12,
  pass: 16,
  signal: 18,
  memory: 22,
  truth: 25,
  director: 27,
  freda: 30,
  laugh: 31,
  file: 32,
  end: 33,
  last: 36,
};
export function revisit(p: Progress, chapter: number): Progress {
  const finished = p.completed ?? { answers: p.answers, seen: p.seen, seconds: p.seconds };
  const step = Math.max(
    0,
    cues.findIndex((c) => c[0] === chapter),
  );
  const answers = Object.fromEntries(Object.entries(finished.answers).filter(([id]) => answerAt[id] < step));
  return {
    step,
    answers,
    seen: [...new Set([...finished.seen, ...p.seen])].filter((s) => s.startsWith('sound-')),
    seconds: 0,
    finished: false,
    completed: finished,
  };
}
export const blank = (): Progress => ({ step: 0, answers: {}, seen: [], seconds: 0, finished: false });
export function cue(step: number) {
  const [chapter, id, title, hint] = cues[Math.min(step, cues.length - 1)];
  return { chapter, id, task: title, hint, ...chapters[chapter] };
}
export type Ending = 'live' | 'signal' | 'script';
export function outcome(a: Notes) {
  const open = a.end === 'live',
    wordless = a.end === 'signal',
    closed = a.signal === 'closed',
    empty = a.queue === 'empty';
  const warning = Number(closed) + Number(empty);
  const ledgers = a.pass === 'save';
  const copied = a.file === 'copy';
  const natural = a.laugh === 'whole';
  const boarded = open ? 0 : wordless ? (closed ? 0 : empty ? 5 : 12) : closed ? (empty ? 5 : 12) : empty ? 24 : 36;
  const n = Math.max(0, boarded - (a.freda === 'sick' ? 4 : 0));
  const title = open ? 'A voice with a name' : wordless ? 'A fault on the line' : 'A fine clear morning';
  return { open, wordless, closed, empty, warning, ledgers, copied, natural, n, title };
}
export function notebook(progress: Progress) {
  const { step: s, answers: a } = progress;
  const notes: string[] = [];
  if (s > 0)
    notes.push(
      'Cavalli wants a bread queue, the descent bells and Rina’s laugh for six o’clock. A morning cut on lacquer.',
    );
  if (s > 2)
    notes.push(
      'The square goes to cutter A. The quay goes to B. Press the red switch at either microphone to start the disc upstairs.',
    );
  if (s > 3)
    notes.push('Disc 14. The label says “Female, cheerful”. It’s my sister. I know where she takes a breath.');
  if (s > 5) notes.push('Lidia has bread for four households. Our broadcast promises enough for the entire mill.');
  if (s > 6 && s < 9)
    notes.push('Pick-up baskets go from I to IV. Clinic immediately follows the boatman. Twins take an odd number.');
  if ((s > 7 || progress.seen.includes('early-board')) && s < 9)
    notes.push('The widow takes IV. The boatman cannot take I.');
  if (s > 8)
    notes.push(
      a.gift === 'keep'
        ? 'I kept my ration. The paper bag is warm.'
        : 'My ration is going to the night clerk. Lidia tied the bag with a blue thread.',
    );
  if (s > 9)
    notes.push(
      a.queue === 'empty'
        ? 'Disc A ends with an empty bread tin.'
        : 'Disc A ends with a full tray. An excellent piece of fraud.',
    );
  if (s > 12)
    notes.push('Three cars of twelve. The mill women are sleeping in the old Hotel Orfeo, uphill beyond our studio.');
  if (s > 14) notes.push('Rina, 17 March 1944. The last line of her entry is in my handwriting.');
  if (s > 15 || progress.seen.includes('early-carbon'))
    notes.push(
      'The order is for thirty-six porters for the German retreat. They’re to report for pay and bread at the bottom station.',
    );
  if (s > 16)
    notes.push(
      a.pass === 'save'
        ? 'I kept the signed carbon intact. Elio’s name is still on it.'
        : 'Elio has his travel pass. The bottom of the order went with it.',
    );
  if (s > 18)
    notes.push(a.signal === 'closed' ? 'Disc B says service suspended.' : 'Disc B says down car, boarding now.');
  if (s > 21)
    notes.push('Our breakfast game. Cup, answer, window, bird, laugh. Before the war, we had time to be bad at it.');
  if (s > 25)
    notes.push(
      a.truth === 'own'
        ? 'I said it out loud. I made the voice that called her in.'
        : 'I told my sister we were only doing a job.',
    );
  if (s > 30) notes.push('There’s a loudspeaker over the hotel beds. They can hear Radio San Vero.');
  if (s > 31)
    notes.push(a.laugh === 'whole' ? 'Disc 14 now starts before the laugh.' : 'Disc 14 is cued to the clean laugh.');
  if (s > 32)
    notes.push(
      a.file === 'copy' ? 'The transmission book leaves with me.' : 'I let Cavalli take the transmission book.',
    );
  if (s > 33) notes.push('Six o’clock. ' + outcome(a).title + '.');
  return notes;
}
