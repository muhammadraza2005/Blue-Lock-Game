# Saltline

An original football anime game for the browser. Jun Akerai spent nine years as a goalkeeper. After a hand injury he starts again as a striker in the Salt League, where every pitch is somewhere it shouldn't be.

**Mission 1: Ferry Deck** is playable. It opens with the penalty that broke Jun's hand, then follows Kamome Island's first match. You play the moments when Jun has the ball. When Tetsuura attack, you chase them live and see each goal go in. Every player gets the same story and the same 3-1 result; if a moment goes wrong, you retry it.

The full story is ten missions. Read the script in [docs/SCRIPT.md](docs/SCRIPT.md) (it contains spoilers).

## Run it

```
npm install
npm run dev
```

Then open http://localhost:5188.

## Controls

| Key | Action |
| --- | --- |
| WASD or arrows | Move |
| Shift | Sprint |
| Mouse | Move the keeper's gloves in the flashback |
| Space | First touch, cut past a tackle, slide, next line |
| E | Pass |
| Mouse, hold F | Aim, charge and release to shoot |
| Q | Skip scene |
| Esc / M | Pause / mute |

## How it is built

- `src/portraits.js`: the 2D character rig (faces, hair, hands, boots, poses), used in cutscenes and on the pitch
- `src/actor.js`: players on the pitch and the ball physics (spin, bounce, rails, nets)
- `src/stage.js`, `src/art.js`, `src/warm.js`: cutscene cuts, painted places and the yellow cutscene palette
- `src/school.js`: the flashback pitch in the rain
- `src/moments.js`: first touch, running, passing, shooting, chasing and the penalty save
- `src/match1.js`: the script of the first match
- `src/world.js`, `src/toon.js`: the cel-shaded ferry (Three.js)
- `src/audio.js`: all sound and music, synthesised in the browser

The characters, story, art and sound are original to this project.
