import { Show } from '../play/show';
import { carbon, restore } from '../play/tools/paper';
import { perform } from '../play/tools/score';

export async function quayAct(d: Show, step = d.step) {
  switch (step) {
    case 12: {
      await d.text(`
        nino|Don’t look at me. Look at the boat.
        @water
        !port
        nino|I proposed to my wife on that boat. We made it across and halfway back before she answered.
        ada|What did she say?
        nino|She said to try again when she wasn’t working. She was the captain.
        @nino2
        nino|They took it this afternoon. The Germans want the engines and the fuel. All of it’s going north.
        ada|And our cars?
        nino|Three trips down at six. Twelve women a trip. A blackshirt in my office with a list of names. Same fellow as last March.
        @truck
        nino|He’s gone for a drink now. That lorry’s been waiting since dinner.
      `);
      const q = await d.pick('nino', 'Ada Serra', [
        ['last', 'You drove them down last March.'],
        ['car', 'Can you stop the cars?'],
      ]);
      d.cut('nino');
      await d.text(
        q === 'last'
          ? 'nino|I did. The whole way down Rina was asking if I had a button for her cuff.\nnino|I’ve got a matchbox full of buttons in the cabin now.'
          : 'nino|I can stop a car. They can put somebody else in my cap. The thing is to have nobody on the platform.',
      );
      await d.text(`
        nino|Go see the boy at the ticket office. He typed whatever’s on that list.
        nino|And Ada. I didn’t ask you down here to hear you say you’re sorry. I’m going to want something much more difficult.
        @warehouse
        nino|A decent recording of three bells.
      `);
      break;
    }
    case 13:
      await d.text(`
        elio|The window is shut. If you have a complaint about the window, the form is inside.
        ada|Elio. It’s Ada.
      `);
      if (d.a.gift === 'give')
        await d.text(`
        !page
        ada|Your aunt sent this. She says you’re to save the string.
        elio|She’s been telling you about the kites.
        thought|He unwraps it very carefully and gives me the larger half.
        elio|I got one across the lake once. Till the string ran out. You’d be surprised how much further it went without me.
      `);
      else
        await d.text(`
        elio|Did you see my aunt?
        ada|I did. She’s all right.
        thought|He looks at my mouth. I find a crumb on the front of my coat.
      `);
      await d.text(`
        ada|I want to know what you typed for the morning car.
        elio|Just the usual. People working, people off sick. A list of names in triplicate.
        @elio2
        ada|Can I see it?
        elio|If you’d like to see what the usual looks like, the old register is open on my left.
      `);
      break;
    case 14:
      await d.paper(
        'Silk mill  /  Labour register',
        '17 March 1944',
        'Work stoppage, day four. Twenty-two women recalled for settlement of wages. All present by 08.00.\nTransferred to German custody. Destination unentered.\n[No. 19   /   Serra, Caterina] · spinner\nReason for absence, in another hand — *left of her own accord*.',
        'FILED',
      );
      await d.text(`
        thought|Caterina. Only our father ever called her that. And only when she was up a tree.
        thought|My writing in the last column. They said they’d give us her last wage if I wrote that.
        @elio
        elio|They’re going to use the same words again. I was supposed to burn the spare copy.
        ada|And?
        elio|I tore it up on the loading desk. There were a lot of men about and I didn’t want to have to offer any of them a light.
      `);
      break;
    case 15:
      await carbon(d);
      await d.paper(
        'Order 617   /   reverse',
        'Transport detail',
        'Thirty-six porters for the German column. Loading continues on foot where the road is blocked. No return vehicles allotted.\nLocal personnel to assemble under cover of wage distribution. Radio San Vero to provide the customary signals.\n[Authority   A. Cavalli]      /      Typed by E. Villa.',
        'URGENT',
      );
      await d.text(`
        @truck
        !thunder
        thought|Six benches inside the lorry. The carpenter has rounded the corners. Somebody spent a morning doing that.
        @quay
        thought|It takes me a moment to work out why the hotel lights are so far apart. They’re the windows of the studio. The hotel is dark.
      `);
      break;
    case 16: {
      await d.text(`
        elio|I know what that looks like.
        ada|What does it look like?
        elio|Like I can type.
        @elio2
        elio|Listen. There’s a strip across the bottom of my copy. Fold it out.
        !page
        elio|It’s my travel pass. Attached so I can go with the papers. My mother’s in a village above Como. Tonight there might still be a bus.
        ada|Cavalli signed across the perforation. If I tear it off, there goes his name.
        elio|Yes. And mine. They’re both on there.
      `);
      if (d.a.gift === 'give') await d.text('elio|I know you went hungry for me already.');
      d.cut('elio');
      const choice = await d.pick('pass', 'The carbon copy', [
        ['tear', 'Tear off the pass for Elio.', 'The signed edge will go with him.'],
        ['save', 'Keep the sheet intact.', 'Keep the signed order as evidence. Elio will have to stay.'],
      ]);
      await d.text(
        choice === 'tear'
          ? '!snap\nelio|It’s a peculiar thing to owe your life to a perforation.\nada|Write to Lidia when you get there. I don’t want another person I have to make up news about.'
          : '!page\nelio|All right. Give me a minute to be angry with you.\n~1.1\nelio|There. No, I shall need a little longer.',
      );
      await d.text(
        'elio|The hotel phone was put out of service. The exchange upstairs still has the old line, if you can get it to ring.',
      );
      break;
    }
    case 17:
      await d.text(`
        @nino2
        ada|They want porters. Thirty-six, for the column going north. Cavalli signed the order.
        nino|We could go up and wake them.
        ada|Past the man in your office? Then the police on the hotel steps?
        nino|Yes. Well. I’d got as far as the lift.
        @bells
        nino|Three notes climbing mean the down car is taking passengers. Play them the other way and there’s no service. Ice on the cable, power out, any trouble at all.
        ada|Cavalli knows the signals.
        nino|He’s been taking a motorcar up the hill since 1928.
        @nino
        nino|I’ve only once had an empty car on the morning run. I’d like to try it again.
      `);
      break;
    case 18: {
      d.fx('bell');
      await d.text(`
        thought|You can hear these in every bedroom in the Orfeo. They used to let the honeymoon couples ring them.
        thought|I have one blank side. Whatever I put on it will go out at six.
      `);
      const signal = await d.pick('signal', 'Which call goes on disc B?', [
        ['closed', 'Service suspended.', 'Play the falling notes. The women know to stay upstairs.'],
        ['down', 'Now boarding.', 'Keep to the order and leave the warning to your voice.'],
      ]);
      await perform(d, 'bells', signal === 'closed');
      await d.text(`
        @night
        !port
        thought|Across the water a bell answers, a beat too late. For a moment I can see the other town doing everything we do.
        thought|Over there, I hope, the boy has the pass and I have the signature.
      `);
      break;
    }
    case 19:
      await d.text(`
        !lift
        thought|It takes until three to get a car up. We spend most of the wait behind the ticket office, separating a deck of cards that got wet in January.
      `);
      await d.scene('ride', 'seat', true);
      await d.text(`
        nino|You’re going up alone. Listen, I’ve left the box of buttons under the seat.
        ada|What for?
        nino|Well. You never know.
        @town
        !air
        ~1.8
        !stop
        thought|Halfway up, the car stops. The motor goes on turning.
        @line
        !fall
        ~2.34
        @spawn
        !cup
        voice|Ada. If you’re going to sleep at the table, at least put down your knife.
      `);
      await d.scene('dream');
      break;
  }
}
async function through(d: Show, shot: string) {
  d.fx('fall');
  d.stage.door = d.q.id;
  await d.hold(0.631);
  await d.fade(true, 0.499);
  d.cut(shot);
  d.blur = 0.244;
  await d.fade(false, 0.621);
}
export async function dreamAct(d: Show) {
  switch (d.step) {
    case 20:
      await d.text(`
        rina|You’ve sat in my place.
        ada|I’m standing.
        rina|That’s how I can tell.
        @rina2
        thought|She’s wearing the dress I was saving for her. They gave us the fabric the summer the mill put in electric light.
        ada|Are you dead?
        rina|What a thing to ask somebody over coffee.
        @rina
        rina|Have you done the bird yet? We can’t go to work until we’ve done the bird.
        ada|I seem to have lost the beginning.
        rina|Well, go and fetch it. It’ll be next to the cup. Everything in this house is next to a cup.
        @petal
        !bird
      `);
      break;
    case 21:
      await through(d, 'picnic');
      await d.text(`
        !cup
        rina|Tap tap.
        ada|Occupied!
        rina|That’s the lavatory answer.
        ada|It’s the only answer we’ve got.
        rina|Open the window then.
        !lift
        rina|You do the first bit and I’ll do the bird. Four notes. If either of us laughs, she has to do the washing up.
        ada|The microphone’s on.
        rina|Good. We need a referee.
      `);
      await perform(d, 'bird');
      await d.text(`
        !laugh
        rina|Oh, that’s a terrible bird. Let it out again, Ada.
        ada|I’ve got you. I’ve got the whole thing.
        rina|Let me hear.
        !disc
        thought|The first sound on a record is always the room. When I close my eyes I can tell you how high the ceiling was.
      `);
      break;
    case 22: {
      await through(d, 'recall');
      await d.text(`
        !hiss
        tape|17 March 1944. For immediate transmission to all striking workers at the San Vero silk mill.
        cavalli|Nobody believes it when a man says there’s money. Can you do it in a girl’s voice?
        ada|Which girl?
        cavalli|The one they know.
        @recall
        !bird
        thought|There were five years of her dropping in after work to make adverts. Numbers from a lottery. “Tomorrow” from a toothpaste competition. “Come down” from a song.
        !disc
        archive|Come down … for your pay … tomorrow. I’ll be … waiting.
        thought|It was late. I left a click between “be” and “waiting”. I’ve heard it every day since.
      `);
      const memory = await d.pick('memory', 'What did you know?', [
        ['knew', 'I knew they wanted the strike broken.'],
        ['saw', 'I’d seen the lorries in the road.'],
      ]);
      await d.text(
        memory === 'knew'
          ? 'thought|I wanted her to get her pay. I was furious with her for lending our last money to the woman upstairs.'
          : 'thought|I even knew what colour they were. I told myself a lorry could bring flour as easily as it could carry someone away.',
      );
      await d.text(`
        !click
        rina|I knew I hadn’t said it, of course.
        ada|Then why did you go?
        rina|Everybody was going to be there looking for me.
      `);
      break;
    }
    case 23:
      await through(d, 'waiting');
      await d.text(`
        !ring
        ~1.149
        ada|Hello?
        rina|You have to let it ring a little. I’m a long way from the front door.
        !ring
        ~1.167
        ada|Can you tell me where you are?
        rina|There’s a wire across the yard. A man has hung three shirts on it. It’s raining. I wish he’d bring them in.
        ada|What does it say over the gate?
        rina|I can tell you exactly what’s in those shirts.
        ada|Rina, please.
        rina|One man. Monday, Tuesday, Wednesday.
        !hang
        ~1.301
        thought|I’ve been making up this telephone call for thirteen months. Today is the first time I’ve thought about the washing.
      `);
      break;
    case 24:
      d.fx('disc');
      await restore(d);
      await d.text(`
        !cup
        @rina2
        !bird
        ~1.59
        !laugh
        test|Oh, that’s a terrible bird. Let it out again, Ada.
        thought|A spoon goes into a cup. Then out. Then in again. She was looking right at me when she did that.
      `);
      break;
    case 25: {
      await d.text(`
        rina|All this trouble to remember a spoon.
        ada|I can remember you perfectly. I can make you say almost anything.
        rina|Try saying one thing yourself.
      `);
      const truth = await d.pick('truth', 'Ada Serra', [
        ['own', 'I made the recording that called you in. I’m sorry.'],
        ['job', 'I was doing my job. We were all doing our jobs.'],
      ]);
      await d.text(
        truth === 'own'
          ? 'rina|I’m going to let that sit there a minute.\n!cup\n~1.73\nrina|That’s a very good voice you have, Ada. Deeper than you think.'
          : 'rina|What an enormous staff we have. Even the lake works here.\n!cup\n~1.11\nrina|I’d like a day off.',
      );
      await d.text(`
        @rina2
        ada|Will you be here if I come back?
        rina|I’m trying to decide what to do with my hair.
        @rina
        rina|There’s a little box under the seat. Take the blue one. My cuff’s been open for a year.
      `);
      break;
    }
    case 26:
      await d.text(`
        @wakeUp
        !lift
        thought|In the matchbox there are fourteen white buttons, one blue and a dead ant the colour of tea.
        !air
        ~1.12
        ada|I put the blue one in my mouth to keep it safe.
      `);
      await d.scene('morning', 'arrival');
      await d.text(`
        !knock
        cavalli|You look as though you’ve been swimming.
        @spawn
        thought|I take the button out of my mouth. A small wet circle on my palm.
      `);
      break;
  }
}
