import { Show } from '../play/show';
import { queueScore } from '../play/sound';
import { ration } from '../play/tools/paper';
import { audition, patch, tune } from '../play/tools/radio';
import { perform } from '../play/tools/score';

export async function opening(d: Show) {
  d.cut('glass');
  d.fx('port');
  await d.slate(
    '24 April 1945',
    'The last spring',
    'Northern Italy. German troops are retreating. In the towns along the lakes, Mussolini’s officials still sign the orders.\nYou are [Ada Serra]. You make sound effects for a radio station above the little town of San Vero.',
    'Begin the evening shift',
  );
  d.fx('chime');
  await d.text(`
    @wide
    thought|For hail I use a jar of split peas. For a crowd leaving a theatre, the sports page folded into a fan.
    @live
    thought|In December we ate the hail.
    !ring
    @phone
    ~0.82
    @spawn
  `);
  await d.chapter();
}
export async function studioAct(d: Show) {
  switch (d.step) {
    case 0: {
      await d.text(`
        ada|Radio San Vero. Good evening.
        cavalli|Ada, my treasure. What does tomorrow morning sound like?
        ada|Do you want the weather office?
        cavalli|I did. They’ve gone to Switzerland.
        @wide
        cavalli|At six we’re going to give the district a minute of life on the lake. All shops open, cable car running, everyone settled and happy at work.
        ada|Who’s we?
        cavalli|You. I’m still at Fascist headquarters. Someone here has a question about a typewriter.
      `);
      const reply = await d.pick('phone', 'Ada Serra', [
        ['joke', 'Has it confessed?'],
        ['plain', 'What exactly do they want me to record?'],
      ]);
      if (reply === 'joke')
        await d.text(`
        cavalli|It’s a German machine with an Italian keyboard. Everybody wants it to go home.
        ada|I know the feeling.
      `);
      await d.text(`
        @phone
        @studio
        cavalli|I need a queue for bread. A good, substantial queue. Shoes on cobbles, change on the counter. Let them hear the weight of the bread.
        cavalli|Then the bells for the first car down to the silk mill. Finish with that girl we used to have on the soap adverts.
        @phone
        ada|Rina.
        cavalli|Number fourteen on the shelf. The laugh with the little catch in it.
        @archive
        thought|My sister is filed under *Female, cheerful*. There used to be a whole drawer of us.
        @phone
        ada|The women from the mill still ask me about her.
        cavalli|Good. A familiar voice will get them out of bed. They’re to come down for their back pay tomorrow.
        ada|Who’s going to pay them?
        !hiss
        cavalli|Oh, there’s the man about the typewriter. Get Nino to test the lines. I’ll bring the script up before six.
        !hang
      `);
      break;
    }
    case 1:
      await d.text(`
        !tune
        thought|Nino looks after the cables. The one you ride in a red box and the ones that bring me everybody’s business.
        thought|He puts his test signal through the aerial socket. There are two other stations I want to hear while Cavalli’s out.
      `);
      await tune(d);
      await d.text(`
        !radio
        nino|Ada? When you can hear me, cough once.
        ada|It’s a receiver, Nino.
        nino|I’m aware of that. The walls here are very thin.
        @tram
        nino|The square and the quay are plugged in downstairs. Put each on a separate cutter. Keep the cabin in your headphones.
        nino|Meet you at the mill after curfew. Bring your radio pass. I’ve been asked to have both cars running by six.
      `);
      break;
    case 2:
      await d.text(
        'thought|Two blank discs. One for bread, one for bells. Enough lacquer for about three minutes of the truth.',
      );
      await patch(d);
      await d.text(`
        @needle
        !whirr
        thought|When I press a red switch down in town, a needle up here drops onto a turning disc. I built that part myself.
        thought|A spider once got onto a fresh side and wound up in the middle of the National Anthem. It went out like that for weeks.
      `);
      break;
    case 3:
      await d.text(`
        !page
        thought|Fourteen. August, 1938. She came to bring me my lunch and stayed until I’d taught her to cut a record.
        thought|That was the summer we both wanted the same job. She got the mill. I got this.
      `);
      await audition(d);
      await d.text(`
        @needle
        !laugh
        ~2.91
        thought|There it is. Listen to the second half and you can hear her trying to stop.
        @glass
        thought|Last March, the Germans took a group of women from the mill. My sister’s last postcard had a picture of a hotel on it, somewhere in Austria.
        thought|Cavalli’s been keeping her in work.
      `);
      break;
    case 4:
      await d.text(
        '!lift\nthought|My pass says I may travel at any hour for the purpose of improving public morale.',
      );
      await d.scene('ride');
      await d.text(`
        !lift
        @town
        nino|Cabin two, descending. Doors fastened? No loose parcels? No livestock?
        ada|Just me.
        nino|Then we’ll put you down as one parcel. There’s a limit on civilians.
        @line
        !air
        ~2.6
        @view
        nino|Look at the road by the water. All those little roofs going north.
        @convoy
        !lift
        thought|Lorries. In the gaps between them people are walking with their bedding on their backs.
        @side
        !thunder
        ~1.8
        ada|Nino, what’s at the mill?
        nino|I’d sooner tell you on the pier. There’s an ear in my office with a whole man attached to it.
        @town
        ~1.4
        !stop
      `);
      break;
  }
}
export async function squareAct(d: Show, step = d.step) {
  switch (step) {
    case 5: {
      await d.text(`
        lidia|You’re early. It isn’t tomorrow yet.
        ada|Cavalli wants me to record your morning rush.
        lidia|Will this take long? I’ve a funeral at eight.
        ada|Who died?
        lidia|My oven. Come round the front, you can still feel the forehead.
        @loaf
        lidia|That’s the last bake. The German kitchen took the flour. The town hall took my scales so I wouldn’t be tempted to sell anything underweight.
      `);
      const p = await d.pick('first', 'Ada Serra', [
        ['oven', 'What did the oven die of?'],
        ['women', 'Have they told you about the back pay?'],
      ]);
      d.cut('lidia2');
      if (p === 'oven')
        await d.text(`
        lidia|Old age, assisted by a man from Turin who needed the iron door.
        lidia|I shall wear black until he brings it back. Then we’ll see who wears black.
      `);
      else
        await d.text(`
        lidia|A nice little man came by with a list of women and a big roll of banknotes.
        ada|Really?
        lidia|No, Ada.
      `);
      await d.text(`
        @lidia
        lidia|You can use the things I put by your microphone. First help me with four baskets. I promised four families a loaf. I’m going to keep one promise today.
        lidia|The tickets have to be stamped in collection order. Somebody washed half my chalk off. The rest of the rules are on that municipal board.
        ada|Do you want me to make an announcement?
        lidia|Absolutely not. You remember what happened the last time you helped with an announcement.
      `);
      break;
    }
    case 6:
      await d.paper(
        'Forno Ferro  /  Evening collection',
        'Chalk on the table',
        'Four baskets, left to right. I through IV.\nThe [clinic] comes immediately after the [boatman].\nThe [twins] take an odd number.\nThe rest has come off in a damp sleeve.',
        '24 APR',
      );
      await d.text(
        'thought|She’s lined the baskets with our programme listings. A boiled egg could listen to a whole opera in here.',
      );
      break;
    case 7:
      await d.paper(
        'Municipal copy  /  English translation',
        'Bread collection',
        'The [widow] is assigned basket IV.\nThe [boatman] cannot collect basket I, as he must first complete his crossing.\nThe committee reminds residents that loss of a ration card is punishable by loss of the replacement card.',
        'APPROVED',
      );
      await d.text(
        'thought|Under the notices, a corner of last year’s paper. The photograph is gone. I know where my face would be.',
      );
      break;
    case 8: {
      await ration(d);
      await d.text(`
        @lidia
        lidia|Good. Come here. That little heel by the cup is yours.
        ada|I thought you counted them.
        lidia|I did. Then I counted them again the way the government does.
        @loaf
        lidia|If you’re going to the pier, my nephew Elio is on nights. He’s had a pencil in his mouth since noon. Nothing else.
      `);
      const gift = await d.pick('gift', 'One piece of bread', [
        ['give', 'Wrap it for Elio.'],
        ['keep', 'I haven’t eaten today either.'],
      ]);
      await d.text(
        gift === 'give'
          ? 'lidia|Tell him the blue thread is mine. He saves it for his kites.\nthought|The bag makes a soft, expensive sound when she folds the top.'
          : 'lidia|Then chew it here, slowly. I like to see it go.\n!oven\nthought|The crust takes a little skin off the roof of my mouth. It’s wonderful.',
      );
      break;
    }
    case 9: {
      await d.text(`
        @chairs
        thought|Four chairs, eight shoes. Three passes along the cobbles and I’ll have my twelve people.
        @bell
        !cup
        thought|A wooden heel, a coin, Lidia’s tin and a counter bell. I used to be able to do the whole market with these.
        @queue
      `);
      await perform(d, 'queue');
      await d.text(`
        thought|One last sound. A heavy tray landing would make them hungry.
        thought|The women at the mill know what Lidia does when she’s sold out. She turns the tin over. Two knocks with a wedding ring.
      `);
      const tail = await d.pick('queue', 'Last groove of disc A', [
        ['empty', 'Turn the tin over. Two knocks.', 'The women will hear “sold out”.'],
        ['full', 'Put the tray down hard.', 'Make it sound as if there’s plenty of bread.'],
      ]);
      if (tail === 'empty') {
        d.audio.pad(2);
        d.audio.pad(2, 0.438);
      } else d.audio.pad(4);
      await d.hold(0.956);
      d.fx('switch');
      break;
    }
    case 10:
      d.audio.sequence(queueScore, 'pad', 0.217);
      if (d.a.queue === 'empty') {
        d.audio.pad(2, 1.874);
        d.audio.pad(2, 2.218);
      } else d.audio.pad(4, 1.874);
      await d.hold(2.519);
      await d.text(
        d.a.queue === 'empty'
          ? 'lidia|That’s my ring. You even got the little rattle of the stone.\nada|What will they make of it?\nlidia|They’ll know to eat before they go. Some might stay in bed.'
          : 'lidia|All that bread. For a second I believed you.\nada|It’s just a tray.\nlidia|That’s good work, Ada. I mean it. Sometimes I wish you were worse at your job.',
      );
      await d.text(`
        @lidia2
        lidia|The mill girls are sleeping up at the Hotel Orfeo. They moved them after the roof came off the dormitory.
        ada|All the way up past the studio?
        lidia|Thirty-six girls and the hotel silver. The silver got a room of its own.
        @sky
        !thunder
        ~1.2
        lidia|Stay until they shut the shutters. Then go through the arch to the quay.
        @lidia
        lidia|Rina used to steal the burnt ones. Did you know that?
        ada|You used to burn them for her.
        lidia|Yes.
      `);
      break;
    case 11:
      await d.text(`
        !bell
        thought|We sit on flour sacks and shell a handful of beans. After a while Lidia starts to sing the bass part of a duet.
        thought|I know the other part. I let her sing alone.
        @station
        ~1.56
      `);
      await d.scene('quay', 'night');
      await d.text('!port\n~1.83\n@spawn');
      break;
  }
}
