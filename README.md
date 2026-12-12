# Normal Service

**[Play online or offline](PLAY.md)** · About 30 minutes · Three endings · Keyboard, mouse or gamepad

Northern Italy, April 1945. You’re Ada Serra, the sound effects artist at Radio San Vero. Your boss wants a minute of ordinary life for the six o’clock broadcast.

He’s asked for the sound of twelve people buying bread. The bakery is out of flour.

https://github.com/user-attachments/assets/5270a0b4-51a1-4ff1-b8ee-41bc741d684c

[Widescreen trailer](docs/trailer.mp4) · [Controls](PLAY.md#controls) · [Run from source](#run-from-source)

## One prompt and a screenshot

Gleb gave **GPT-6.3 Astra** one prompt and a screenshot of his Letterboxd favorites. He asked for an original, half-hour 3D game about World War II, with dark humor and a little dream logic. The challenge was to work out what those films had in common without borrowing their scenes.

Astra made the first complete, playable game in one shot. It chose the setting, wrote the story, built the town, composed the score and tested the routes through all six acts.

One thread it picked up on was the pleasure of watching someone do a job well. Another was the way an awful decision can sound perfectly reasonable at work. Both came together at Ada’s sound desk. A wooden heel, a coin and a tin can make a very convincing crowd. Who’s going to believe it?

![The radio studio above San Vero, with the cable car waiting outside](art/studio.jpg)

## Playing

Open the website linked under **About** or use the [play guide](PLAY.md). For an offline copy, download [the standalone HTML file](docs/index.html) and open it in a desktop browser with WebGL 2. No installation or account required.

Headphones help. Dialogue appears as text and every sound puzzle has a visual clue. The game saves locally after each interaction. You can revisit individual acts after the credits.

San Vero and its residents are fictional. The story deals with occupation, forced labour, bereavement and complicity.

## Run from source

With Node.js and npm installed, run the following in the project directory.

```sh
npm ci
npm run dev
```

Open [the local game](http://127.0.0.1:4177). Run `npm run build` to regenerate the self-contained browser game in `docs/index.html`. GitHub Pages publishes the `docs` folder on `main`.

The [development notes](DEVELOPMENT.md) cover the project structure, tests, trailer tools and historical sources.

## Credits

The game uses Three.js, Web Audio, Barlow Condensed, Source Serif 4 and IBM Plex Mono. The HTML includes their applicable licenses. The laugh on disc 14 uses [a short recording by sagetyrtle](art/NOTICE.md), released under CC0.
