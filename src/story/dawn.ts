import { Show } from '../play/show';
import { down, queueScore, shut } from '../play/sound';
import { mix, tune } from '../play/tools/radio';
import { lineRepair } from '../play/tools/score';
import { outcome } from './score';

export async function morningAct(d: Show) {
  switch (d.step) {
    case 27: {
      await d.text(`
        cavalli|Mind the case. It’s full of china. My mother’s.
        ada|What happened to the typewriter?
      `);
      if (d.a.phone === 'joke')
        await d.text('cavalli|It confessed. They took the ribbon out and it told them everything.');
      else await d.text('cavalli|It left in a staff car at half past four. I’ve been less fortunate.');
      await d.text(`
        @cavalli2
        ada|I read order 617.
        cavalli|Well. Give me the benefit of the good half.
        ada|Where’s that?
        cavalli|At the top. Thirty-six. They asked for seventy.
        @cavalli
        cavalli|I was in that office six hours, Ada. I got it down to thirty-six. There’s a man in there who simply draws a line through what you say and puts down another number.
        ada|And you went home and packed your china.
        cavalli|Every piece. Then I came here. I’m as interested as you are in what happens at six.
      `);
      const talk = await d.pick('director', 'Ada Serra', [
        ['bottom', 'Who chose the thirty-six?'],
        ['last', 'Did you get the number down last March too?'],
      ]);
      await d.text(
        talk === 'bottom'
          ? 'cavalli|The hotel had thirty-six beds.\nada|What a relief for you.\ncavalli|Yes. It was.'
          : 'cavalli|Last March I was still trying to get promoted.\nthought|It’s the first straight answer he’s ever given me.',
      );
      await d.text('cavalli|Check Milan for me, will you? I’d like to know who I work for this morning.');
      break;
    }
    case 28:
      await tune(d, true);
      await d.text(`
        !radio
        news|… tram depots, foundries, the railway shops … our colleagues are asked to remain at their places …
        @glass
        thought|Through the window I can see a man on the roof of the town hall. He’s taking the flag down. He’s folding it with great care.
        ada|They’re calling a strike in Milan.
        cavalli|My first thought is for the trams.
        @patch
        thought|Eighteen minutes. If Elio’s right I can still reach the Orfeo.
      `);
      break;
    case 29:
      await lineRepair(d);
      await d.text('!ring\nthought|A double ring, then a pause. An old lady of a sound I haven’t heard in months.');
      break;
    case 30: {
      await d.text(`
        freda|Hotel Orfeo. There are no rooms.
        ada|Freda? It’s Ada from the radio. Can you put me through to the mill women?
        freda|They’re in the ballroom. The police locked the doors from outside last night. They’ve got the key here at reception.
        ada|Listen. The pay call is a trick. There’s a convoy waiting.
        freda|Yes, signorina, we have a magnificent view.
        thought|Another voice. A chair scrapes. Someone asks her who it is.
        freda|The lady from the wireless. She wants to know if we can hear them upstairs.
        @live
        freda|Every word, signorina. The speaker’s right over the beds.
        freda|I can take a message to the four ladies in the infirmary. Or I can stay here and make a note of the guests who leave. What would you like?
      `);
      const reply = await d.pick('freda', 'One favour', [
        ['sick', 'Keep the four in bed. Doctor’s orders.'],
        ['list', 'Write down the names. All of them.'],
      ]);
      d.cut('phone');
      await d.text(
        reply === 'sick'
          ? 'freda|I shall tell the doctor what his orders are.'
          : 'freda|I have the guest book open. They’re going to have to sign for every suitcase.',
      );
      await d.text('!hang\nthought|She puts the receiver down so gently I can hear the brass cradle creak.');
      break;
    }
    case 31: {
      await d.text(`
        !disc
        thought|Number fourteen. There’s room to start it one groove earlier, before the catch in her throat.
        @needle
        !bird
        ~1.582
        test|Oh, that’s a terrible bird. Let it out again, Ada.
        !laugh
        thought|A room full of women who know her, listening. What do I want them to hear?
      `);
      const take = await d.pick('laugh', 'Cue disc 14', [
        ['whole', 'Leave in her words and the whistle.', 'They’ll hear her speak to you.'],
        ['clean', 'Just the familiar laugh.', 'Keep the breakfast game private.'],
      ]);
      await d.text(
        take === 'whole'
          ? 'thought|For once, she gets the last word.'
          : 'thought|I put a pencil mark at the laugh. The rest is ours.',
      );
      break;
    }
    case 32: {
      await d.text(`
        cavalli|I’ve marked where you breathe. This page first, then the sounds. Just before the laugh, “Normal service has resumed.”
        ada|You’ve put my name under it.
        cavalli|The transmission book has all our names. Who wrote each line, who cut it, the time it went to air. Right back to ’42.
        @bag
        cavalli|I thought I might take it along. There’s space in the case if I leave a saucer behind.
      `);
      if (d.a.pass === 'save')
        await d.text(
          'thought|I have his signature on the order. The book would tie that order to the broadcast, and me to Rina’s.',
        );
      else
        await d.text(
          'thought|The pass took his signature with it. The book is the last thing I have that puts his name beside the order. And mine beside last March.',
        );
      d.cut('cavalli2');
      const file = await d.pick('file', 'The transmission book', [
        [
          'copy',
          'Give me the book, Aldo. Take your saucer.',
          'Your part in last March’s broadcast will stay on record.',
        ],
        ['burn', 'Wrap the china in it.', 'He’ll take the record of both your parts.'],
      ]);
      await d.text(
        file === 'copy'
          ? 'cavalli|I used to take my son up here to see your sound table. For a year he slept with two coconut shells in case he dreamt of a horse.\nada|Give me the book.\n!page\ncavalli|Here.'
          : 'cavalli|I can put a page between each plate.\n!page\nthought|He begins with Christmas, 1942. The pages smell faintly of cloves.',
      );
      await d.text('@wide\n!chime\ncavalli|There. Six o’clock in a minute. I shall stand quite still.');
      break;
    }
    case 33:
      await mix(d);
      await broadcast(d);
      break;
  }
}

async function broadcast(d: Show) {
  const a = d.a;
  d.cut('live');
  d.stage.onAir = true;
  d.fx('tone');
  await d.text('thought|The needle lifts off the stop. Up at the hotel somebody will be looking for her other shoe.');
  const line = a.truth === 'own' ? '“My name is Ada Serra.”' : 'Put my own name on the warning.';
  await d.pick('end', 'The microphone is live', [
    ['live', line, 'Tell them what the lorries are for. Name your part in the last recall.'],
    ['signal', 'Let the records speak.', 'Play your three sounds without a word of the script.'],
    ['script', 'Read Cavalli’s copy.', 'Announce the pay call over the sounds you made.'],
  ]);
  const o = outcome(a);
  d.audio.duck(true);
  d.fx('switch');
  d.fx('disc', 0.11);
  await d.hold(0.862);
  if (o.open) {
    await d.text(`
      ada|This is Radio San Vero. My name is Ada Serra. This message is for the women in the ballroom of the Hotel Orfeo.
      @glass
      ada|There is no pay at the mill. There is a German convoy. They mean to take you with them as porters. Stay together. Stay upstairs.
      @live
      ada|Last March I made a record of my sister calling you in. I made it out of bits of other things she’d said. Rina didn’t call anybody.
      ada|I did.
    `);
  } else if (o.wordless) await d.text('film|For six seconds, thirty-six women hear a woman breathe.');
  else
    await d.text(`
    ada|Good morning, San Vero. A fine clear morning on the lake.
    ada|All employees of the silk mill are invited to collect their wages and a fresh loaf at the lower station. Please take the first available car.
  `);
  d.cut('needle');
  d.fx('disc');
  await d.hold(0.736);
  await d.scene('square', 'queue');
  d.stage.playSignals([...queueScore, -1, o.empty ? 2 : 4], 0.349);
  d.audio.sequence(queueScore, 'pad', 0.349);
  if (o.empty) {
    d.audio.pad(2, 3.019);
    d.audio.pad(2, 3.466);
  } else d.audio.pad(4, 3);
  await d.hold(3.916);
  d.stage.expression = 'hands';
  d.cut('lidia2');
  await d.text(
    o.empty
      ? 'film|Two knocks on the bottom of an empty tin. Lidia puts a hand over her ring.'
      : 'film|A tray lands, heavy with bread. Lidia, who made none of it, knows the exact weight.',
  );
  await d.scene('quay', 'bells');
  d.stage.playSignals(o.closed ? shut : down, 0.524);
  d.audio.sequence(o.closed ? shut : down, 'bell', 0.524);
  await d.hold(3.586);
  d.cut('nino2');
  d.stage.expression = o.closed ? 'bow' : 'look';
  await d.text(
    o.closed
      ? 'film|Three falling notes, twice. Service suspended. On the pier Nino bows his head.'
      : 'film|Three notes climbing, twice. Now boarding. On the pier Nino looks out across the lake.',
  );
  await d.scene('morning', 'live');
  if (!o.open && !o.wordless) await d.text('ada|And here in San Vero, normal service has resumed.');
  if (o.natural) {
    d.fx('bird');
    await d.hold(1.619);
    await d.text('test|Oh, that’s a terrible bird. Let it out again, Ada.');
  }
  d.fx('laugh');
  await d.hold(2.951);
  d.cut('glass');
  await d.text(`
    !disc
    film|A laugh. A little catch. The stylus rides round the empty groove.
    !switch
    ~1.129
    @cavalli
  `);
  d.stage.onAir = false;
  if (o.open)
    await d.text(
      'cavalli|You’ll want a coat downstairs.\nada|It’s warm.\ncavalli|It was very cold when I was there.',
    );
  else if (o.wordless)
    await d.text('cavalli|A technical fault, then.\nada|Yes.\ncavalli|I should have thought of that years ago.');
  else await d.text('cavalli|You did that beautifully.\nthought|For one dreadful second I’m pleased.');
  d.cut('tram');
  d.fx('lift');
  await d.hold(1.976);
  if (o.n === 0) {
    await d.text('film|The first cabin comes down empty. So does the second.');
    d.stage.displayTureen = true;
    d.cut('silver');
    d.fx('cup');
    await d.text('film|In the third, on the back seat, a silver soup tureen.');
  } else if (o.n <= 12)
    await d.text(
      'film|The first cabin carries ' +
        (o.n === 1 ? 'one woman' : o.n + ' women') +
        '. The doors close. The next two cars are empty.',
    );
  else
    await d.text(
      o.ledgers
        ? 'film|At the bottom station Elio counts ' + o.n + ' women off the cars. He signs his own name very slowly.'
        : 'film|At the bottom station Elio’s replacement counts ' +
            o.n +
            ' women off the cars. He has been in the job nine minutes.',
    );
  await d.text(
    '!port\n@glass\nthought|The flagpole is bare. Across the lake somebody else has started ringing the bells.\n~2.03',
  );
  await d.scene('return', 'square');
  await d.hold(1.28);
  d.cut('spawn');
}
export async function returnAct(d: Show) {
  const a = d.a,
    o = outcome(a);
  switch (d.step) {
    case 34: {
      await d.text(`
        lidia|You’re early.
        ada|It’s been seven years.
        lidia|I meant for the rolls. Have a look at the new oven.
        @loaf
        !oven
        thought|The iron door closes like a good car. The little brass plate reads *In memory of the previous oven*.
        @lidia2
      `);
      if (o.n === 0)
        await d.text(
          'lidia|The Orfeo ladies are coming at eleven. They still have that soup tureen. I think the hotel would quite like it back.\nada|How did they keep the police out?\nlidia|They turned the beds on end. Imagine trying to get past thirty-six iron beds in a ballroom.',
        );
      else if (o.n < 13)
        await d.text(
          'lidia|The women who stayed upstairs turned the beds on end. Kept the police out till the Germans left.\nada|And the ones in the first car?\nlidia|They came back on foot. It took some of them a month. They never come to the reunion.',
        );
      else
        await d.text(
          'lidia|They got most of the women back by June. Two families still come in here on the twenty-fifth to ask for news.\nada|Do you have any?\nlidia|I have bread. I’m careful about what I offer.',
        );
      if (a.freda === 'sick')
        await d.text(
          'lidia|Freda kept four women in the infirmary all day with a single case of German measles. She was very proud of the diagnosis.',
        );
      else
        await d.text(
          'lidia|Freda’s guest book is in the town archive. Every name in full. You can still smell her violet ink.',
        );
      await d.text(
        '@lidia\nlidia|There’s a letter for you by the wireless. I’ve been remarkably good about it.\nada|You opened it?\nlidia|I steamed it and it opened itself.',
      );
      break;
    }
    case 35: {
      const elio = o.ledgers
        ? 'I spent two days in a cellar at the mill. When they let me out I walked the whole way to my mother’s. She wouldn’t speak to me until I’d washed.'
        : 'That scrap of paper got me on the last bus to Como. I had to stand the whole way. Thank you for the privilege.';
      const file = o.copied
        ? 'Your transmission book was read aloud at the hearing. Even the adverts. Cavalli sat through his own cure for baldness without taking off his hat.'
        : o.ledgers
          ? 'They had his signature on the order. Without the transmission book they couldn’t settle who wrote the radio call. Cavalli now sells insurance.'
          : 'The hearing lasted an hour. Nobody could produce anything with his signature on it. Cavalli now sells insurance.';
      await d.paper(
        'Elio Villa   /   Como',
        'Dear Ada,',
        elio +
          '\n' +
          file +
          '\n' +
          (a.gift === 'give'
            ? 'I tied the packet with a bit of blue thread. Aunt Lidia will know where it came from.'
            : 'There’s a disc in the packet. Please give it a spin before the shop fills up.'),
        'AIR MAIL',
      );
      await d.paper(
        'Elio Villa   /   Enclosure',
        'One more thing',
        'A woman came to the office with some records from a workers’ hostel in Austria. One is marked [C. Serra]. Dated September 1945. No forwarding address.\nI know what you will ask. I don’t know. I’m sending it because the woman said the singer kept interrupting everyone to ask if the machine was on.\nYour friend, Elio.',
        'SIDE B',
      );
      break;
    }
    case 36:
      await d.text(`
        !disc
        @playback
        thought|The new radio has a turntable in the lid. Lidia has kept the manual in the flour bin. It comes out white.
        @sky
        !air
        ~1.5
        voice|Is it on? Is that little light supposed to be on?
      `);
      if (o.natural)
        await d.text(
          'thought|On the morning of the twenty-fifth I played her whistle to the whole town. Since then I’ve heard it in the mouths of strangers.',
        );
      else
        await d.text(
          'thought|I kept the whistle off the air. In seven years I’ve never once heard anyone else do it.',
        );
      d.fx('cup');
      await d.hold(0.831);
      d.fx('bird');
      await d.hold(1.673);
      d.cut('lidia');
      await d.text('lidia|Well? Is it her?');
      const response = await d.pick('last', 'Ada Serra', [
        ['yes', 'Yes. She always came in too early.'],
        ['again', 'Turn it over. Let’s hear the room again.'],
        ['song', 'Whistle the answer.'],
      ]);
      if (response === 'song') {
        d.audio.sequence([3, 1, 2, 0], 'bird', 0.432);
        await d.hold(1.973);
      }
      if (response === 'again') {
        d.fx('disc');
        await d.hold(1.122);
      }
      await d.text(`
        @button
        !cup
        lidia|Give me that blue button, Ada. I’m going to sew it on something.
        @square
        !bird
        ~1.718
        thought|The rolls come out a little burnt on one side.
        ~1.45
        @sky
        !bell
        ~2.213
      `);
      break;
  }
}
