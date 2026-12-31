// Match 1: Ferry Deck. Always finishes Gullrock 1, Ironquay 3.
import { G, wait } from './engine.js'
import { say, shot, scoreCard, awakenCard, closeStage } from './stage.js'
import { touch, run, shoot, retry, toast, clearHud, score, setActors, V } from './moments.js'
import { sfx, music } from './audio.js'
import { cheer } from './world.js'

async function scene(track, lines) {
  clearHud(); music(track); G.skip = false; G.scale = 1
  for (const l of lines) await (typeof l === 'function' ? l() : say(l))
  G.skip = false; closeStage()
}

export async function playMatch(A, ball, from = 0) {
  setActors(A, ball)
  const formation = () => {
    A.jun.place(0, 7, Math.PI); A.oda.place(7.5, 3, Math.PI); A.gulA.place(-6, 13, Math.PI); A.gulB.place(5, 14, Math.PI); A.gulK.place(0, 21, Math.PI)
    A.toma.place(-3.5, 1.5, 0); A.irqA.place(-3, -9, 0); A.irqB.place(3.4, -12, 0); A.irqC.place(9, -5, 0); A.gou.place(0, -21.4, 0).act('ready')
  }
  const steps = [
    // ---------- opening ----------
    async () => { score.g = score.i = 0; formation(); await scene('talk', [
      { who: 'jun', mood: 'low', pose: 'fist', shot: 'close', kind: 'think', text: 'Eleven months ago I saved a penalty with this hand.' },
      { who: 'jun', mood: 'think', pose: 'stand', shot: 'mid', kind: 'think', text: "The ball stayed out. My days in goal ended there." },
      { who: 'jun', mood: 'fire', pose: 'fist', shot: 'close', text: "So I start again. From the other end." },
      { who: 'shiomi', mood: 'grin', pose: 'wave', bg: 'deck', shot: 'mid', kind: 'shout', text: 'Welcome to the Salt League!' },
      { who: 'shiomi', mood: 'smirk', pose: 'point', bg: 'deck', shot: 'mid', text: 'Hit the rail? Play on. Losers unload forty crates.' },
      { who: 'toma', mood: 'smirk', pose: 'token', shot: 'mid', text: 'A goalkeeper up front? Heads, I score three.', vs: { who: 'jun', mood: 'think', pose: 'stand' } },
      { who: 'jun', mood: 'calm', pose: 'stand', shot: 'mid', text: 'And tails?', vs: { who: 'toma', mood: 'grin', pose: 'token' } },
      { who: 'toma', mood: 'grin', pose: 'shrug', shot: 'close', text: 'Also three.' },
    ]) },
    // ---------- moment 1: get a shot away ----------
    async () => { score.min = 4; music('match'); sfx.whistle(); await retry(async () => {
      formation()
      const r = await touch({ from: V(7.5, 0.4, 2), time: 1.5, arc: 1, need: 0.26, task: 'Press Space when the ring meets the circle' })
      if (!r.ok) return false
      A.jun.pos.z = 6; A.oda.run(9.5, -13, 5.2)
      const o = await run({ defenders: [A.irqA, A.irqB], task: 'Get past them and shoot', help: [['WASD', 'Move'], ['Shift', 'Sprint'], ['Space', 'Cut past a tackle'], ['Hold F', 'Shoot']] })
      if (o === 'lost') return false
      return (await shoot({ scripted: 'save', limit: 5, task: 'Aim, hold F, release in the yellow' })).ok
    }) },
    // ---------- "why didn't you pass?" ----------
    async () => { await scene('clash', [
      () => shot({ art: 'gloves', word: 'SMACK', sound: 'save', dur: 1 }),
      { who: 'gou', mood: 'calm', pose: 'cross', shot: 'mid', text: 'You stare where you shoot, kid.' },
      { who: 'oda', mood: 'shout', pose: 'point', shot: 'mid', kind: 'shout', text: "Why didn't you pass?!", side: 'l', vs: { who: 'jun', mood: 'shock', pose: 'stand' } },
      { who: 'jun', mood: 'snap', pose: 'chest', shot: 'mid', side: 'r', text: 'I thought I was through on goal!', vs: { who: 'oda', mood: 'snap', pose: 'yell' } },
      { who: 'oda', mood: 'shout', pose: 'yell', shot: 'close', kind: 'shout', side: 'l', text: 'I was wide open!' },
      { who: 'jun', mood: 'think', pose: 'stand', shot: 'close', kind: 'think', text: 'He read me. In his place, I would have read me too.' },
      () => shot({ who: 'toma', mood: 'smirk', pose: 'sprint', x: 48, dur: 0.9, word: 'Counter!' }),
      () => shot({ art: 'rail', word: 'TANG', sound: 'rail', dur: 1 }),
      () => shot({ who: 'toma', mood: 'grin', pose: 'kick', x: 42, dur: 0.85, sound: 'shot' }),
      () => shot({ art: 'net', sound: 'net', dur: 0.75 }),
      () => scoreCard(0, 1, 'Toma Kagari, off the rail'),
      { who: 'toma', mood: 'smirk', pose: 'token', shot: 'close', text: 'The rail plays for my team.' },
      () => shot({ who: 'toma', mood: 'fire', pose: 'windup', x: 52, shot: 'close', dur: 0.6 }),
      () => shot({ art: 'net', sound: 'net', dur: 0.6 }),
      () => scoreCard(0, 2, 'Toma Kagari again'),
    ]); score.i = 2 },
    // ---------- moment 2: trust the pass ----------
    async () => { score.min = 21; music('match'); await retry(async () => {
      formation(); A.jun.place(-2, 6, Math.PI); A.oda.place(8, 1, Math.PI); A.irqC.place(1, -4, 0); A.irqA.place(-6, -7, 0); A.irqB.place(4.5, -9, 0)
      const r = await touch({ from: V(-6, 0.4, -2), time: 1.15, arc: 0.7, need: 0.2, task: 'Take it down. This one is faster' })
      if (!r.ok) return false
      A.jun.pos.z = 5; A.oda.run(9.5, -12.5, 4.6)
      const o = await run({ defenders: [A.irqC, A.irqA, A.irqB], canShoot: false, mate: { a: A.oda, label: 'Oda', after: 1.5 }, task: 'Draw them in, then pass to Oda', help: [['WASD', 'Move'], ['Shift', 'Sprint'], ['Space', 'Cut past a tackle'], ['E', 'Pass to Oda']] })
      if (o === 'lost') return false
      sfx.kick(); G.scale = 0.6
      await ball.fly(V(A.oda.pos.x, 0.12, A.oda.pos.z - 0.6), 0.55, 0.1); G.scale = 1
      return true
    }) },
    // ---------- post, third goal, the thought ----------
    async () => { await scene('clash', [
      () => shot({ who: 'oda', mood: 'shout', pose: 'kick', x: 42, dur: 0.9, sound: 'shot', word: 'Mine!' }),
      () => shot({ art: 'post', word: 'TONK', sound: 'post', dur: 1.1 }),
      { who: 'oda', mood: 'shout', pose: 'shrug', shot: 'mid', kind: 'shout', text: 'I hate that post!' },
      { who: 'jun', mood: 'smirk', pose: 'stand', shot: 'mid', text: 'Good run, though.', side: 'r', vs: { who: 'oda', mood: 'snap', pose: 'yell' } },
      () => shot({ who: 'toma', mood: 'grin', pose: 'sprint', x: 50, dur: 0.75 }),
      () => shot({ art: 'rail', word: 'TANG', sound: 'rail', dur: 0.8 }),
      () => shot({ art: 'net', sound: 'net', dur: 0.6 }),
      () => scoreCard(0, 3, 'Three, as promised'),
      () => { music('tense') },
      { who: 'jun', mood: 'low', pose: 'slump', shot: 'mid', kind: 'think', text: 'Nine years in goal. Which strikers scared me?' },
      { who: 'jun', mood: 'think', pose: 'fist', shot: 'close', kind: 'think', text: 'Not the hard hitters. I could hear them coming.' },
      { who: 'jun', mood: 'shock', pose: 'stand', shot: 'close', kind: 'think', text: 'The ones whose ball went quiet.' },
      { who: 'jun', mood: 'fire', pose: 'fist', shot: 'close', kind: 'shout', side: 'l', text: 'So kill the sound.' },
      () => awakenCard(),
    ]); score.i = 3 },
    // ---------- moment 3: Dead Touch ----------
    async () => { score.min = 38; music('awake'); await retry(async () => {
      formation(); A.jun.place(1.5, -9, Math.PI); A.oda.place(10, 0, Math.PI); A.irqA.place(-1.4, -13.5, 0); A.irqB.place(4.4, -13, 0); A.toma.place(-7, -2, 0)
      A.irqA.run(-0.9, -11.2, 0.9); A.irqB.run(4, -11.2, 0.9)
      const r = await touch({ from: V(10, 0.6, -1), time: 1.05, arc: 4.2, need: 0.115, perfect: 0.115, slow: 0.62, awakened: true, task: 'Dead Touch: hit it exactly', chasers: [A.irqA, A.irqB] })
      if (!r.ok) return false
      // both defenders slide through the space where a normal touch would have gone
      A.irqA.act('slide').run(-8, -7, 11); A.irqB.act('slide').run(10, -6, 11); sfx.slide()
      return (await shoot({ limit: 4.2, task: 'Gou sways. Shoot away from his lean' })).ok
    }); score.g = 1 },
    // ---------- after ----------
    async () => { cheer(3); await scene('talk', [
      () => shot({ art: 'net', sound: 'net', word: 'GOAL', dur: 1 }),
      () => scoreCard(1, 3, 'Jun Akerai', true),
      { who: 'gou', mood: 'shock', pose: 'ready', shot: 'close', text: 'I never got set.' },
      { who: 'toma', mood: 'shock', pose: 'token', shot: 'mid', text: '...Huh.' },
      () => { sfx.whistle(3) },
      { who: 'shiomi', mood: 'grin', pose: 'point', bg: 'deck', shot: 'mid', text: 'Full time! Three-one, Ironquay. Gullrock: crates.' },
      { who: 'oda', mood: 'snap', pose: 'yell', shot: 'mid', bg: 'crates', text: 'We lost. Why are you smiling?', side: 'l', vs: { who: 'jun', mood: 'smirk', pose: 'fist' } },
      { who: 'jun', mood: 'grin', pose: 'fist', shot: 'close', text: 'Now I know what it feels like from this side.' },
      { who: 'toma', mood: 'smirk', pose: 'token', shot: 'mid', text: 'Keep the token. Win the next one off me properly.', vs: { who: 'jun', mood: 'think', pose: 'stand' } },
      { who: 'jun', mood: 'fire', pose: 'fist', shot: 'close', kind: 'think', text: 'Next time, I read the rail too.' },
      () => { sfx.horn() },
    ]) },
  ]
  for (let i = from; i < steps.length; i++) { if (i > from || from) { score.i = i > 4 ? 3 : i > 2 ? 2 : 0; score.g = i > 5 ? 1 : 0 } await steps[i]() }
  clearHud()
}
