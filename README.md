# Saltline

An original football anime game for the browser. Jun Akerai spent nine years as a goalkeeper. After a hand injury he starts again as a striker in the Salt League, where every pitch is somewhere it shouldn't be.

**Match 1: Ferry Deck** is playable. You play the moments when Jun has the ball. Everything else is told in short 2D cutscenes. Every player gets the same story and the same 3-1 result; if a moment goes wrong, you retry it.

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
| Space | First touch, cut past a tackle, next line |
| E | Pass |
| Mouse, hold F | Aim, charge and release to shoot |
| Q | Skip scene |
| Esc / M | Pause / mute |

## How it is built

- `src/portraits.js`: the 2D character rig (faces, hair, hands, boots, poses), used in cutscenes and on the pitch
- `src/stage.js`, `src/art.js`: cutscene cuts, split-panel arguments and action panels
- `src/moments.js`: first touch, running, passing and shooting
- `src/match1.js`: the script of the first match
- `src/world.js`, `src/toon.js`: the cel-shaded ferry (Three.js)
- `src/audio.js`: all sound and music, synthesised in the browser

The characters, story, art and sound are original to this project.
