# Saltline

An original football anime game for the browser. Jun Akerai spent nine years as a goalkeeper. After a hand injury he starts again as a striker in the Salt League, where every pitch is somewhere it shouldn't be.

**Mission 1: Ferry Deck** is playable. It opens with the penalty that broke Jun's hand, then follows Kamome Island's first match. You play the moments when Jun has the ball. When Tetsuura attack, you chase them live and see each goal go in. Every player gets the same story and the same 3-1 result; if a moment goes wrong, you retry it.

**Mission 2: Fish Market Roof** is playable too. The pitch slopes, so the ball always rolls to the low side, and Jun learns Keeper's Eye: wait until the keeper puts his weight down, then shoot to the other side.

**Mission 3: The Drained Dam** is playable too. Every sound comes back off the walls, so some of the rings are echoes. Jun learns The Call: Oda shouts first, and he passes to her voice without looking.

**Mission 4: The Shipyard at Night** is playable too. A defender follows Jun everywhere, so Jun learns Undertow: run without the ball, pull the defender away and send a teammate through the gap.

**Mission 5: The Tidal Flat** is a pitch on the sand. The sea comes in while you play, and water slows Jun down. Oda calls for the ball and Jun does not listen.

**Mission 6: The School Yard** is played in heavy rain, against Iwasaki again. Sora gets hurt, and Jun has to put the gloves on. Move the mouse to move your hands.

**Mission 7: The Breakwater** is played in thick fog. Pick a voice you can trust, listen for a second pair of feet, and take the ball down by its sound alone.

**Mission 8: The Lantern Festival** is against a friend. Pull two hunters away for Minato's header, then decide what to do with a secret.

**Mission 9: The Observatory** is played in silence. Read the lines your teammates' footsteps draw, and pass to where they will be.

**Mission 10: Second Wind** is the last match, on the ferry in a storm. The deck rolls, and everything Jun has learned is used once.

The full story is ten missions, and all ten are playable. Read the script in [docs/SCRIPT.md](docs/SCRIPT.md) (it contains spoilers).

## Run it

```
npm install
npm run dev
```

Then open http://localhost:5188.

In development the title screen lists every mission, and you can start each one from any part. Jumping ahead does not change your story progress. Add `?story` to the address to see what players get.

In a production build (`npm run build`, then `npm run preview`) the missions open in order. Progress is saved in the browser after every part, so a player continues where they stopped.

## Controls

| Key | Action |
| --- | --- |
| WASD or arrows | Move |
| Shift | Sprint |
| Mouse | Move the keeper's gloves in the flashback |
| Space | First touch, cut past a tackle, slide, next line |
| E | Pass. In The Call, point the mouse at Oda's voice first |
| Mouse, hold F | Aim, charge and release to shoot. With Keeper's Eye, hold until his foot turns yellow |
| Q | Skip scene |
| Esc / M | Pause / mute |

### On a phone

The game is played sideways. An upright phone asks you to turn it. These controls appear only on phones and tablets.

| Touch | Action |
| --- | --- |
| Left thumb stick | Move. Push to the edge to sprint |
| Round buttons | First touch, cut, slide, pass, and hold to shoot |
| Drag anywhere | Aim a shot or move the gloves |
| Tap a name or a voice | Choose who gets the pass |

To try it on your own phone, run `npm run dev -- --host` and open the network address it prints. The phone has to be on the same Wi-Fi.

## How it is built

- `src/engine.js`: the clock, the keyboard and mouse, and telling a phone from a laptop
- `src/touch.js`: the controls and hints for phones
- `src/voice.js`, `public/voice`: the spoken lines, recorded with the scripts in `tools/voices`
- `src/portraits.js`: the 2D character rig (faces, hair, hands, boots, poses), used in cutscenes and on the pitch
- `src/actor.js`: players on the pitch and the ball physics (spin, bounce, rails, nets)
- `src/stage.js`, `src/art.js`, `src/warm.js`: cutscene cuts, painted places and the yellow cutscene palette
- `src/school.js`: the flashback pitch in the rain
- `src/moments.js`: first touch, running, passing, shooting, chasing and the penalty save
- `src/match1.js`, `src/match2.js`, `src/match3.js` and so on: the script of each match, with shared helpers in `src/scene.js`
- `src/missions.js`: the mission list, saved progress and the league table
- `src/roof.js`: the fish market roof and the town around it
- `src/dam.js`: the floor of the drained dam
- `src/shipyard.js`: the slipway between two half-built ships
- `src/flat.js`: the sand between two islands, and the tide
- `src/yard.js`, `src/weather.js`: the school yard, rain and fog
- `src/keeper.js`: goalkeeping in first person
- `src/breakwater.js`: the breakwater in the fog
- `src/festival.js`: the harbour square on lantern night
- `src/observatory.js`: the terrace under the dome
- `src/tide.js`: High Tide, passing along the lines
- `src/storm.js`: the rolling deck and the waves
- `src/fogplay.js`: choosing a voice, and blocking a shot on the line
- `src/pitch.js`: the painted pitch, kerbs and signs shared by later places
- `src/moves.js`: what Jun learns from mission 4 on, mostly without the ball
- `src/world.js`, `src/toon.js`: the cel-shaded ferry (Three.js)
- `src/audio.js`: all effects and music, synthesised in the browser

The characters, story, art and sound are original to this project. The spoken lines were made with [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M), a free voice model (Apache 2.0).

The deployed site uses Vercel Web Analytics to count visits and which missions are started. The numbers are only shown in the Vercel account that owns the site.
