import { Show } from '../play/show';
import { down, queueScore, shut } from '../play/sound';
import { morningAct, returnAct } from './dawn';
import { squareAct, studioAct } from './first';
import { dreamAct, quayAct } from './night';
export { opening } from './first';

export function act(d: Show) {
  return [studioAct, squareAct, quayAct, dreamAct, morningAct, returnAct][d.q.chapter](d);
}

export async function aside(d: Show, id: string) {
  const step = d.step,
    a = d.a,
    seen = d.progress.seen.includes(id);
  const last = d.stage.id === 'return',
    early = d.stage.id === 'studio';
  // During both investigations the physical clues may be inspected in either order.
  if (step === 6 && id === 'board' && !d.progress.seen.includes('early-board')) {
    await squareAct(d, 7);
    d.progress.seen.push('early-board');
    return;
  }
  if (step === 14 && id === 'carbon' && !d.progress.seen.includes('early-carbon')) {
    await quayAct(d, 15);
    d.progress.seen.push('early-carbon');
    return;
  }
  switch (id) {
    case 'coffee':
      if (seen)
        return d.text('thought|Two cups. I put them both away every evening and take them both out every morning.');
      d.fx('cup');
      return d.text(`
        thought|I take mine without sugar. Rina likes three spoons. We’ve been having it my way since 1941.
        thought|There’s a little crescent missing from the rim of hers. A birthday present from her front tooth.
      `);
    case 'notice':
      return d.paper(
        'German command  /  Local translation',
        'Curfew',
        'From eight in the evening until six in the morning. All street traffic is forbidden. Keep windows covered.\nExemptions include medical staff, radio employees on duty and persons in possession of a valid travel order.\nHandwritten below — *Ask for a pass for the moon. It is making a fool of the whole street.*',
        '20.00 — 06.00',
      );
    case 'view':
      d.fx('port');
      return d.text(
        early
          ? 'thought|We used to have visitors from England. One of them wrote to say how much he’d enjoyed the echo. We sent him another copy of his letter.'
          : 'thought|A row of blankets, steaming on the line. Somebody down there has already done a day’s work.',
      );
    case 'directorDoor':
      return d.text(
        early
          ? 'thought|Cavalli keeps a spare key in the lock, on the inside. He insists it works beautifully.'
          : 'thought|The frosted glass used to say ARTISTIC DIRECTOR. He’s had the first word off since yesterday.',
      );
    case 'phone':
      return d.text(
        step < 27
          ? 'thought|No other calls. There was a time when this thing used to ring for birthdays.'
          : step < 30
            ? '!hiss\nthought|No tone. The hotel line needs a path through the exchange.'
            : '!hang\nthought|Freda has left the line open. Somewhere a clock is running very fast.',
      );
    case 'console':
      if (early)
        return d.text(
          'thought|Two cutting heads and a microphone on brass springs. If I stand just here, I can hear the lake and the hum of the valves in the same ear.',
        );
      if (step > 31) {
        d.fx(a.laugh === 'whole' ? 'bird' : 'laugh');
        return d.text('thought|The three sides are ready. I want to know what’s in that book before I sit down.');
      }
      return d.text(
        'thought|The VU meters twitch in time with a pulse in my wrist. With the microphone switched off.',
      );
    case 'archive':
      if (early && step < 3)
        return d.text(
          'thought|Drawer after drawer of crowds. Rain. A tram turning a corner. The Kardella family having an exceptionally good Christmas.',
        );
      if (d.a.laugh === 'whole') {
        d.fx('bird');
        return d.text('thought|The whole take, including the spoon.');
      }
      d.fx('laugh');
      return d.text('thought|I slip the disc back into its sleeve. The label is coming off where my thumb goes.');
    case 'patch':
      return d.text(
        step === 0
          ? 'thought|Four lines, a red light for each. The telephone has been ringing long enough to make them tremble.'
          : 'thought|For a whispered conversation, put a hand round the earpiece. For a public meeting, leave it off the hook.',
      );
    case 'receiver':
      d.fx('radio');
      return d.text(
        'thought|Lugano is playing a waltz. Three mountains away a man is making an entirely different breakfast.',
      );
    case 'tram':
      return d.text(
        early
          ? 'thought|Nino is keeping the car here for me. I still have work to do upstairs.'
          : 'thought|The car is going to stay here until six. By then the whole town will have heard us.',
      );
    case 'bag':
      return d.text(
        'thought|A page of the sports section sticks out of the case. Last week’s results. Seven plates in a stack, wrapped in a country where people still play football.',
      );
    case 'cavalli':
      return d.text(
        step < 32
          ? 'cavalli|Don’t let me put you off. I’m quite happy here with my hands in my pockets.'
          : 'cavalli|I was going to ask you to wish me luck. It’s probably better if you don’t.',
      );
    case 'lidia':
      return d.text(
        last
          ? 'lidia|If that new machine gives you any trouble, a firm slap on the right. Mine, I mean. I paid for it.'
          : step < 9
            ? 'lidia|Four loaves, four tickets, four baskets. It took seven men in an office to come up with that.'
            : 'lidia|Nino’s down by the water. Go through the arch when you’re ready.',
      );
    case 'board':
      if (last)
        return d.paper(
          'Comune di San Vero',
          'Found property',
          'At the annual picnic, one miniature silver spoon with a very long history.\nThe owner is asked to identify the spoon. The history is already well known.',
          'APRILE 1952',
        );
      return d.text(
        'thought|Most of the new notices go straight over the old ones. In another year the wall will be a foot thicker.',
      );
    case 'baskets':
      return d.text(
        step < 6
          ? 'thought|Lidia has been writing on the table again. I’d better ask her first.'
          : 'thought|I, II, III, IV. The letters have been traced over so many times I can read them with my fingers.',
      );
    case 'ration':
      return d.text(
        step < 8
          ? 'thought|The coupons are out of order. I need the collection rules before I touch them.'
          : 'thought|A good stamp leaves a little mark on the table through two sheets of paper.',
      );
    case 'queue':
      if (a.queue) {
        d.audio.sequence(queueScore, 'pad');
        return d.text('thought|My twelve customers buy their bread and leave in exactly three seconds.');
      }
      return d.text(
        'thought|The microphone is live at the other end. I promised myself I’d ask Lidia before I put her shop on the air again.',
      );
    case 'spring':
      d.fx('fountain');
      return d.text(
        last
          ? 'thought|The water still has that penny taste.'
          : 'thought|When they took the bronze statue for scrap they left his feet. Somebody brought him a pair of socks last winter.',
      );
    case 'chairs':
      return d.text(
        'thought|Lidia labels her shoes with the numbers of the people who used to stand here. Number four had one leg shorter. The heel is built up with leather.',
      );
    case 'back':
      return d.text('thought|I’ll go back up after I’ve seen Nino at the mill.');
    case 'pierGate':
      return d.text(
        last
          ? 'thought|The mill is a shirt factory now. The siren sounds twice a year, to test that it still can.'
          : 'thought|Too early. The street is still full of uniforms. I can finish my work here while I wait.',
      );
    case 'mill':
      if (seen) return d.text('thought|Behind the doors, the looms are quiet.');
      d.fx('recall');
      return d.text(`
        thought|For fifteen years the mill whistle blew at half past five. Even the dogs would get up.
        thought|It stopped when the women came out on strike. On the fourth day the dogs stayed in bed.
        thought|That was the day we put out the call.
      `);
    case 'cases':
      return d.paper(
        'Cloakroom   /   unclaimed',
        'Left luggage',
        'One case, brown. Two dresses and a jar of plums.\nOne case, green. Nursing shoes, never worn.\nOne hatbox containing another hatbox.\nAll fees suspended until the owners return.',
        '17 MAR 1944',
      );
    case 'water':
      d.fx('port');
      return d.text(
        'thought|The water holds the light very still until the boat moves. Then all those little windows open at once.',
      );
    case 'nino':
      return d.text(
        step === 12
          ? 'nino|It’s a good night for the crossing.'
          : step < 17
            ? 'nino|The boy’s at the ticket counter. As long as he thinks I’m standing here, he’ll tell you the truth.'
            : 'nino|Four times a day for thirty years I’ve had this view. I can draw it on the ceiling in the dark.',
      );
    case 'elio':
      return d.text(
        step < 13
          ? 'elio|I’m on my break. If you have a ticket, show it to the man on the pier.'
          : step < 16
            ? 'elio|You’ll want to compare the book with the order at the loading desk.'
            : a.pass === 'tear'
              ? 'elio|One more minute. I’d like to finish this page in my own handwriting.'
              : 'elio|I still need a little longer, Ada.',
      );
    case 'ledger':
      return d.text(
        step < 14
          ? 'thought|An open book and a boy whose hand is covering the page. I’ll have to talk to him first.'
          : 'thought|All the women in that column are still drawing the occasional wage. Someone is signing their names with the same pen.',
      );
    case 'carbon':
      return d.text(
        step < 15
          ? 'thought|Blue shreds of paper. I can see the boy at the ticket office watching me.'
          : 'thought|There’s a clean rectangle where the order was. The rest of the table is black with dust.',
      );
    case 'bells':
      if (a.signal) {
        d.audio.sequence(a.signal === 'closed' ? shut : down, 'bell');
        return d.text('thought|Six notes. I have six notes to do it with.');
      }
      return d.text('thought|Nino’s matched these bells by ear. I need the call from him before I cut the record.');
    case 'ascent':
      return d.text(
        'thought|The operator has gone to the office. I can’t go up until I’ve got the sound of the car.',
      );
    case 'rina':
      return d.text(
        step < 25
          ? 'rina|I’ll keep the coffee warm. I have a great deal of practice.'
          : 'rina|Don’t lose that button.',
      );
    case 'record':
      d.fx('disc');
      return d.text('thought|The groove runs right off the edge and carries on across the water.');
    case 'doorKitchen':
    case 'doorMill':
    case 'doorHome':
      d.fx(id === 'doorKitchen' ? 'cup' : id === 'doorMill' ? 'hiss' : 'ring');
      return d.text('thought|A narrow bar of yellow light. Somebody’s on the other side, leaning against the door.');
    case 'wake':
      return d.text('thought|Through one window I see the table. Through the next, the table is set for one.');
    case 'oldFriend':
      if (seen)
        return d.text('nino|It’s warm enough to go out without a coat. The word you’re looking for is miraculous.');
      await d.text(`
        ada|Still wearing that cap?
        nino|It was this or comb my hair.
        ada|How’s the captain?
        nino|At work. Every morning at ten she takes twelve schoolchildren across the lake and brings twelve different ones back.
        nino|We think it’s a perfectly respectable way of seeing the world.
      `);
      if (a.signal === 'closed')
        await d.text(
          'nino|First time I heard the bells go down instead of up, I thought I’d gone deaf in the wrong order. I knew who to thank.',
        );
      return d.text('nino|Did you ever find a use for the button?');
    case 'letter':
      return d.text(
        step === 34
          ? 'thought|My name is on the envelope. Let me say hello to Lidia first.'
          : 'thought|I fold the pages along the old creases. Someone else has read this a good many times.',
      );
    case 'last':
      return d.text('thought|There’s a parcel next to the radio. I can see the corner of a record sleeve.');
    default:
      return d.text('thought|I should get back to work.');
  }
}
