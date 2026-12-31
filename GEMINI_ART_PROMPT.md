# Art brief for Gemini: Saltline

You are the artist for **Saltline**, an original football anime game that runs in the browser. Another developer (Claude) writes the code and will put your images into the game. Your job is images only.

Read `docs/STORY.md` first. It explains who these people are and why they are angry with each other.

## Rules that matter most

1. **Everything is original.** Do not copy or base any character, uniform, logo or scene on an existing anime, manga, game or real person. If a design starts to look like a known character, change it.
2. **All characters are Japanese.** Ages 16 to 18, except Captain Shiomi, who is 61.
3. **No two characters share a face.** Changing only the hair is not enough. Face shape, eye shape, nose, eyebrows, jaw and build must all differ. If the hair and shirt were removed, the viewer should still know who it is.
4. **The two teams look like they come from different places.** See the team table below.
5. **Emotions are real.** An angry person does not smile. No grin, no smirk and no cheerful open mouth in any image named `angry`, `shout`, `hurt`, `shock`, `sad` or `tense`.
6. **Work in stages and stop when told.** Do not make everything at once.

## Art style

- Hand-drawn look of a modern, high-budget Japanese sports anime film. 2D characters, cel shading with two shadow tones, painted light on the hair and skin.
- Line thickness varies. Thin inside the face, heavier on the outer edge. No thick, even cartoon outlines.
- Real anatomy. Hands have five correct fingers. Boots, socks and legs are drawn as carefully as the face.
- Clothes behave like cloth: folds at the elbow, waist and hip, a loose shirt that moves with the body, sweat and dirt as the match goes on.
- Bright sunlight and sea air. Light theme, strong clear colours, blue-green sea, warm skin tones.
- Avoid: flat vector mascots, plastic 3D render look, glossy skin, identical faces, symmetrical stiff poses, random glowing effects, text or watermarks inside images.

## The two teams

| | Kamome Island (the player's team) | Tetsuura Island (the rivals) |
| --- | --- | --- |
| Life | Fishing island, poor, sunny | Steel and shipyards, rich, disciplined |
| Faces | Rounder, softer jaws, larger open eyes, thicker natural eyebrows | Longer, angular, high cheekbones, narrower eyes, thin sharp eyebrows |
| Skin | Tanned by the sun | Paler |
| Hair | Messy, dry from salt water, browns and sun-bleached tips | Neat or tied, black and steel tones |
| Kit | Bright yellow shirt with navy trim, white shorts, yellow socks. Faded and repaired by hand | Deep red shirt with white trim, navy shorts, red socks. New and pressed |
| Posture | Loose, restless | Upright, still, controlled |

## Main characters

**Jun Akerai, Kamome, number 12, striker. 17.**
Keep the identity in `assets/art/reference/jun-current.png`: windswept brown hair, one cream-blond lock at the front, amber eyes, two small scars on his left cheek, one mint green goalkeeper glove on his left hand. (The back view in that reference shows the glove on the wrong hand, and the right-hand figure is smiling. Do not copy either mistake.) Redraw him in the new style with better anatomy. Medium height, lean, strong shoulders. Oval face, straight nose. Quiet. He holds anger in, so it shows first in his jaw and eyes.

**Oda Natsuki, Kamome, number 7, winger. 17, girl.**
Small and quick. Short round face, wide mouth, big green eyes, thick eyebrows, small upturned nose with a plaster across it. Short choppy dark navy hair with a spiky tied-up tuft. Blue swimming goggles pushed up on her head. Scraped knees. Everything she feels is on her face.

**Toma Kagari, Tetsuura, number 9, striker. 18, boy.**
Tall, long legs, long neck. Long narrow face, sharp chin, straight high nose, half-closed dark red-brown eyes, thin eyebrows. Straight black hair to the collarbone, tied low and loose over one shoulder, with red strands underneath. One small gold earring. **A red thread tied around his right wrist. It must be visible in every image, because the story depends on it.** Clearly masculine. Calm, bored, cold. When he finally becomes serious, it is frightening.

**Gou Iwase, Tetsuura, number 1, goalkeeper. 18, boy.**
The biggest person on the deck, 198 cm, heavy shoulders and huge hands. Square face, broad flat nose, wide jaw, small deep-set eyes, one eyebrow split by a scar. Short upswept dark brown hair with a white headband. Orange goalkeeper kit with navy shorts, pale grey gloves. Speaks little.

**Captain Shiomi, ferry captain and referee. 61, woman.**
Weathered face with real wrinkles, strong nose, bright narrow eyes. Grey bob cut under a white captain's cap. White uniform shirt, navy tie and trousers, gold shoulder boards, whistle on a cord.

## Squad players

They appear on the pitch and at the side of cutscenes. Each still needs their own face and build.

| File name | Team | No. | Look |
| --- | --- | --- | --- |
| `minato` | Kamome | 4, defender | Very tall and thin, long freckled face, sleepy eyes, light brown curly hair |
| `hayate` | Kamome | 5, midfielder | Stocky, wide cheeks, gap in his teeth, shaved sides, short sandy brown hair |
| `sora` | Kamome | 1, keeper | Youngest, 16, small, large worried eyes, bowl-cut brown hair, teal kit |
| `kuroda` | Tetsuura | 3, defender | Heavy build, long square jaw, thick neck, very short black hair, broken nose |
| `reiji` | Tetsuura | 6, defender | Slim, sports glasses with a strap, sharp cheekbones, black hair combed back |
| `shun` | Tetsuura | 8, midfielder | Average height, foxlike narrow face, small mouth, straight steel-grey dyed fringe |

---

## Stage 1: style test. Then stop.

Make only these, then **stop and wait for the owner to approve the style**.

- `assets/art/characters/jun/sheet.png`
- `assets/art/characters/toma/sheet.png`
- `assets/art/style-test/argument.png`: Jun and Oda shouting at each other on the ferry pitch, waist up, both truly angry, with the pitch, goal and sea visible behind them. 16:9.

A `sheet.png` shows the same person four times at the same height: front, three-quarter, side and back, full body with feet visible, plus one large close-up of the face. Neutral expression. Plain background.

If the owner asks for changes, repeat this stage until it is approved. After that, use each character's approved sheet as the reference image for **every** later image of that person, so the face never changes.

## Stage 2: remaining character sheets. Then stop.

Make `sheet.png` for `oda`, `gou`, `shiomi`, `minato`, `hayate`, `sora`, `kuroda`, `reiji` and `shun`.

Then make `assets/art/characters/lineup.png`: all eleven people standing side by side at correct heights. Check it yourself. If any two faces could be mistaken for each other, redraw one of them before you stop.

## Stage 3: emotions

One person per image, from mid-thigh up, hands visible, body acting as well as the face. Path: `assets/art/characters/<name>/<emotion>.png`

| Character | Emotions to make |
| --- | --- |
| `jun` | `calm`, `think`, `angry`, `shout`, `shock`, `hurt`, `tense`, `determined`, `awakened`, `tired_smile` |
| `oda` | `happy`, `angry`, `shout`, `hurt`, `shock`, `serious`, `nod` |
| `toma` | `bored`, `cold`, `look_away`, `shock`, `serious`, `angry` |
| `gou` | `calm`, `serious`, `shout`, `shock` |
| `shiomi` | `calm`, `announce`, `serious`, `kind` |

What they must show:

- `shout`: mouth wide open, teeth visible, eyebrows pulled hard together, veins or strain in the neck, body leaning forward, one arm pointing or thrown out. Ugly anger is fine. It should not look cute.
- `angry`: mouth closed or teeth clenched, tight jaw, fists closed, eyes fixed on the other person.
- `hurt`: eyes lowered or wet, lips pressed together, shoulders down.
- `shock`: eyes wide, small pupils, mouth slightly open, body pulled back.
- `awakened` (Jun): completely still and focused, eyes bright, no smile, sweat on his face.
- `tired_smile` (Jun): small and honest, after the match, dirty shirt. This is the only smile Jun has.

## Stage 4: pitch poses

These become the moving players on the 3D pitch. Make one sheet for each of the ten players (everyone except Shiomi): `assets/art/characters/<name>/pitch.png`

Use a 4 by 2 grid of equal cells with one full-body pose in the centre of each cell. Same scale in every cell, feet on the same line, nothing cut off, nothing crossing into the next cell, no grid lines and no labels.

| Row | Cell 1 | Cell 2 | Cell 3 | Cell 4 |
| --- | --- | --- | --- | --- |
| Top | Running towards the viewer, left leg forward | Running towards the viewer, right leg forward | Running away, left leg forward | Running away, right leg forward |
| Bottom | Standing ready, front view | Kicking the ball hard, side view facing right, no ball drawn | Sliding tackle, side view facing right | Celebrating (Jun, Toma), hands on head (everyone else) |

For the two keepers (`gou`, `sora`), change the bottom row to: ready stance with knees bent, full-length dive to the right, both hands catching at chest height, standing dejected.

## Stage 5: places

No people in these images. 16:9, wide view, painted anime background with the same light and colour as the characters. Leave the lower middle fairly simple because characters stand there. Path: `assets/art/backgrounds/<name>.png`

The ferry pitch is painted sea green with white lines on a wooden deck. White walls with a red top rail run around it. Coloured cargo containers stand along both sides, strings of signal flags hang above, and a white ship's bridge with a yellow and blue funnel stands behind one goal.

| File name | What it shows |
| --- | --- |
| `deck_centre` | The ferry pitch from the centre circle at eye level, looking at the goal |
| `deck_touchline` | From the side of the pitch, with the rail, containers and sea behind |
| `deck_goalmouth` | Close to the goal, the net and the crowd balcony above it, balcony empty |
| `deck_own_half` | Looking back towards Kamome's own goal at the stern, with the ship's wake behind |
| `deck_sunset` | The same deck at sunset after the match, crates waiting to be unloaded |
| `school_goal` | Flashback: a mainland school pitch in grey rain, seen from inside the goal |
| `clinic_corridor` | Flashback: empty clinic corridor, evening, one chair |
| `kamome_harbour` | Small island harbour, fishing boats, half the shops shuttered, steep green hill |
| `sea_open` | Open sea and big summer clouds seen from the ferry's rail |

---

## File requirements

- PNG. Characters at least 1536 x 2048. Pitch sheets at least 2048 x 2048. Backgrounds at least 1920 x 1080.
- Characters go on a **completely flat pure magenta background (#FF00FF)**, with no shadow on the floor, no gradient and no magenta light on the character. The code removes this colour. Do not use a fake checkerboard.
- Light comes from the upper left in every character image.
- No text, logos, signatures or borders. Shirt numbers are the only exception, and they must be correct.
- Use lowercase file names exactly as written above.

## Check every image before you save it

- Is it the same person as the approved sheet, with the same face, scars, hair and accessories?
- Five fingers on each hand, two arms, two legs, correct boots?
- Correct shirt number and team colours?
- Does the emotion match the file name when you look only at the face?
- Is Toma's red thread there? Is Jun's glove on his left hand?

If any answer is no, make the image again. Do not save a broken one.

## Git rules

The owner wants to go back easily if they do not like the art, so commit in small steps.

1. Before you start, create your own branch from `main`: `git checkout -b art/gemini`. Never commit to `main`.
2. Change files only inside `assets/art/`. Do not edit `src/`, `docs/`, `index.html` or this file. Do not delete anything in `assets/art/reference/`.
3. Commit after every character and at the end of every stage. Use clear messages, such as `Art stage 3: add Oda emotions (angry, shout, hurt)`.
4. When you redraw something, make a new commit. Do not amend, rebase or force-push, because the old version must stay in the history.
5. Do not add yourself or any AI as co-author.
6. Push after each stage: `git push -u origin art/gemini`.

At the end of each stage, tell the owner what you made, what you are not happy with, and that you are waiting for approval.

**Start with stage 1 now.**
