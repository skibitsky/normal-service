# Development notes

## Historical setting

The town’s radio station and the specific events are inventions. For the historical backdrop, I used the [City of Milan’s account of propaganda under the Italian Social Republic](https://www.comune.milano.it/en/web/civiche-raccolte-storiche/w/1943-1944.-immagini-e-propaganda-della-repubblica-sociale-italiana), the [University of Milan’s research on radio in divided Italy](https://air.unimi.it/handle/2434/151786) and the [Museo Nazionale della Resistenza’s account of the last days of occupation in Milan](https://museonazionaleresistenza.it/story/sfilare-a-milano/). The in-game bulletins are fictional. The apparatus and frequencies are simplified for play.

## Running the source

Use a recent Node.js release and npm. The ready-to-play HTML in `docs` needs no build or server. The Mac wrapper is available as source and can be built locally with Xcode on Apple silicon.

| Command | Purpose |
| --- | --- |
| `npm ci` | Install the locked build dependencies |
| `npm run dev` | Serve a development build at [localhost](http://127.0.0.1:4177) |
| `npm run check` | Check TypeScript |
| `npm run build` | Build the offline HTML, the Pages entry point and the development copy |
| `npm run mac` | Compile and sign the macOS app with the Apple toolchain |
| `npm run package:mac` | Build and verify the distribution zip |
| `npm test` | Check types and story state, build, then drive a complete browser playthrough |
| `npm run test:explore` | Exercise exploration, listening, alternate clue order and replay |
| `npm run test:pad` | Drive a complete playthrough with a simulated standard gamepad |
| `npm run test:audio` | Render offline audio checks to build/audio |

Playwright tests need Chromium or WebKit installed. Install test browsers with `npx playwright install chromium webkit` if missing. The end-to-end harness uses isolated local saves. For example, `node test/play.mjs --release --webkit --route=script --reload --replay` checks a different route on the packaged HTML. To run at a reading pace, use `node test/play.mjs --timed --wpm=218 --turn=375`. A reading-paced playthrough reached the credits in **32 minutes 57 seconds**. This was an automated timing check during development. It used the real game, a 218-word-per-minute reading model, walking, decisions and puzzle inputs. Faster readers can finish sooner. Optional exploration adds time.

Across Chromium and WebKit, playthrough tests reached all three endings. Separate checks covered the two alternate clue orders, the twelve optional sounds, puzzle retries, pausing, settings, save restoration and act replay. The packaged Mac app passed a launch check through the opening, including WebGL and the native save bridge. The configuration tests also exercise 192 combinations of decisions in the ending logic.

## Credits and source layout

The 3D sets, characters, animations, hand-built props and render passes live under `src/world`. The script and consequences are in `src/story`. Audio, controls, checkpoint handling and the interactive equipment live in `src/play`. The native host and vector app icon are in `native`.

The renderer uses Three.js. Type is set in Barlow Condensed, Source Serif 4 and IBM Plex Mono. The corresponding licenses are embedded in the HTML. The laugh on disc 14 uses a short, filtered excerpt of [sagetyrtle’s CC0 recording](https://commons.wikimedia.org/wiki/File:Laughter(s).ogg). See the [sound credit](art/NOTICE.md) for details. The original score and other sounds are generated with Web Audio.

## Publishing

The site is static. The build produces a standalone offline file called `Normal Service.html`, a development build under `build`, and the deployable game at `docs/index.html`. The latter includes social preview metadata. If you fork the project, change the public origin in `scripts/build.mjs` before rebuilding. Set Pages to deploy from the `main` branch and `/docs`, then commit the updated site files alongside changes to the game.

## Trailer

The [widescreen trailer](docs/trailer.mp4) is 1920 × 1080 with a stereo soundtrack. The edit uses the game’s 3D sets, characters, props and sounds. The recording puzzle is played in the engine with a tighter layout. The score is a new arrangement of the station theme with the eight prop sounds on the beat.

Install Chromium with Playwright and make FFmpeg with libx264 and FFprobe available on PATH or via the FFMPEG and FFPROBE variables. Run `npm run trailer`. The renderer writes about 1.2 GB of intermediate frames under `build/trailer`. Only the horizontal video and its cover are copied to `docs`. Run `node trailer/verify.mjs` to check the frame count, duration and audio format.
