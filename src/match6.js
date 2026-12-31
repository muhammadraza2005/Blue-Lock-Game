// Mission 6: The School Yard. Always finishes Kamome 2, Iwasaki 3. Script: docs/SCRIPT.md
import { G, wait } from './engine.js'
import { insert, caption } from './stage.js'
import { retry, score, setMatch, attack, watch, mateScores, celebrate, goAboard, bark, touch, shoot, theCall, clearHud, V } from './moments.js'
import { undertow } from './moves.js'
import { goalie, faceShot } from './keeper.js'
import { sfx, music } from './audio.js'
import { cheer, setPlace } from './world.js'
import { scene, runParts, as, J, O } from './scene.js'
import { IWASAKI } from './match4.js'

const N = Math.PI, S = as('sora'), C = as('morita'), P0 = as('shiomi')
export const IWASAKI_AWAY = { ...IWASAKI, extras: ['morita'], place: 'yard' }

export async function playMatch6(A, ball, from = 0, onPart) {
  setMatch(IWASAKI_AWAY)
  const formation = () => {
    setPlace('yard'); ['jun', 'oda', 'minato', 'hayate', 'sora', ...IWASAKI.squad, 'morita'].forEach((i) => A[i].show(true))
    A.jun.place(0, 6, N); A.oda.place(7, 4, N); A.minato.place(-4, 13, N); A.hayate.place(5, 14, N); A.sora.place(0, 21, N).act('ready')
    A.renji.place(0, 4.4, 0); A.tetsuo.place(-3, 0.5, 0); A.isamu.place(4, -6, 0); A.goro.place(-3, -12, 0); A.daiki.place(0, -21.4, 0).act('ready')
    A.morita.place(19.8, 13, -N / 2); ball.place(0, 0.115, 0)
  }
  // Jun is the keeper from here on, so Sora leaves the pitch
  const inGoal = () => { formation(); A.sora.show(false); A.minato.place(-5, 15, N); A.hayate.place(5, 14.5, N); A.oda.place(-7, 8, N) }
  const parts = [
    ['The classroom', async () => { goAboard(); await scene('talk', [
      () => caption('June. The school on Kamome. It closes this summer.'),
      S({ bg: 'classroom', mood: 'think', text: 'Oda is not talking to you.' }),
      J({ bg: 'classroom', mood: 'cold', text: 'I noticed.' }),
      S({ bg: 'classroom', mood: 'calm', text: 'I used to watch your videos. The school ones. I learned to dive from them.' }),
      J({ bg: 'classroom', mood: 'shock', shot: 'close', text: 'Why did you never say so?' }),
      S({ bg: 'classroom', mood: 'hurt', shot: 'close', text: 'You looked like you did not want to be reminded.' }),
      () => { formation(); sfx.whistle() }, () => insert('centre', 1.8),
    ]) }],
    ['Play: the space he left', async () => {
      score.min = 5; score.g = score.i = 0; music('match')
      await retry(async () => {
        formation(); A.jun.place(1, 2, N); A.renji.place(1, 0.2, 0); A.oda.place(8, 5, N); A.minato.place(0, 7.5, N); A.tetsuo.place(-9, 9, 0); A.isamu.place(9.5, -3, 0); A.goro.place(-7, -13, 0)
        if (!(await undertow({ hunters: ['renji'], holder: 'oda', mate: 'minato', label: 'Minato', lane: { x: -1, to: -10 }, task: 'Renji is here again. Pull him away from the path', talk: [[0.6, 'renji', 'cold', 'I am with you today. Again.', 1.8]] })).ok) return false
        return true
      })
      await retry(async () => {
        // Minato takes the space and Renji goes to him, which leaves Jun alone
        await watch({ task: 'Renji goes to Minato. Now Jun is free', dz: 8.5, script: async () => {
          score.g = 0; A.jun.place(-4, 0, N); A.renji.place(-3, -1, 0); A.oda.place(8, 5, N); A.minato.place(0, 6, N); A.daiki.place(0, -21.4, 0).act('ready'); ball.give(A.oda); ball.color('#ffd21f'); A.oda.face(A.minato.pos).act('kick'); sfx.kick(); A.minato.run(-1.2, -2, 9); await ball.pass(V(-1.2, 0.115, -1.6), 0.95); ball.give(A.minato); sfx.touch()
          A.renji.run(-2, -3.6, 8); A.jun.run(4.5, -7.5, 7.6); await wait(0.9)
        } })
        A.jun.place(4, -7.5, N); A.minato.place(-3, -3, N)
        if (!(await touch({ from: V(-3, 0.4, -5), time: 1.15, need: 0.19, task: 'The ball is wet and fast. Take it down' })).ok) return false
        return (await shoot({ limit: 6, task: 'Shoot to the side Daiki is not leaning' })).ok
      })
      await celebrate(2.6, 'jun', ['hayate', 'joy', 'One nil! Oda, did you see that? Oda?'])
      await scene('tense', [
        J({ bg: 'goal', mood: 'think', shot: 'close', kind: 'think', text: 'She did not come over. She only turned and ran back.' }),
      ])
    }],
    ['Live: the puddle', async () => {
      score.min = 14; score.g = 1; score.i = 0; music('clash'); formation()
      A.jun.place(4, 0, 0); A.tetsuo.place(-6, 1, 0); A.isamu.place(3, 5, 0); A.renji.place(5, -1, 0); A.minato.place(-3, 14.5, N); A.hayate.place(4, 13, N); ball.give(A.isamu)
      await attack({ task: 'Iwasaki attack. Get back', gap: 1.9, script: async (P) => {
        await P.carry(A.isamu, 2, 8, 5); A.isamu.stop(); A.isamu.act('kick'); sfx.kick(); A.tetsuo.go(-7.5, 10, 6)
        A.minato.go(-5.3, 12.8, 4).then(() => A.minato.stop()); P.bark('minato', 'focus', 'Mine! I have it!', 1.4)
        await ball.pass(V(-5, 0.115, 11), 0.95); ball.place(-5, 0.115, 11); sfx.save()
        A.minato.face(ball.pos).act('slide'); sfx.slide(); await P.wait(0.45); P.bark('minato', 'shock', 'It stopped! In a puddle!', 1.7)
        await A.tetsuo.go(-5.2, 10.4, 7); ball.give(A.tetsuo); sfx.touch(); await P.carry(A.tetsuo, -3, 15, 7); await P.shoot(A.tetsuo, 1.7, 0.5, 0.5, 1)
      } })
    }],
    ['Play: a quiet call', async () => {
      score.min = 22; score.i = 1; music('match')
      await retry(async () => {
        score.g = 1; formation(); A.jun.place(0, -4, 0); A.oda.place(-6, -8, N); A.renji.place(-3, 1.4, 0); A.isamu.place(2, 1.8, 0); A.tetsuo.place(9, 6, 0); A.goro.place(3, -13, 0)
        const r = await theCall({ defenders: [A.renji, A.isamu], quiet: true, waves: 3, hold: 1.7, task: 'She says it only once, and quietly' })
        if (r.ok) { A.oda.place(r.side * 5.5, -8, N) } return r.ok
      })
      const s = Math.sign(A.oda.pos.x); await mateScores({ who: 'oda', to: [s * 4.4, -11.5], carry: [s * 3, -15.5], at: [-s * 1.9, 1], text: 'Oda is through' })
      await celebrate(1.9, 'oda')
      await scene('tense', [
        O({ bg: 'left', mood: 'cold', text: 'That does not fix it.' }),
        J({ bg: 'own', mood: 'hurt', text: 'I know.', vs: { who: 'oda', mood: 'cold', bg: 'left' } }),
      ])
    }],
    ['The hand', async () => {
      score.min = 30; score.g = 2; score.i = 1; music('clash'); formation()
      A.renji.place(-2, 6, 0); A.jun.place(4, 5, 0); A.minato.place(-3, 13, N); A.hayate.place(4, 15, N); ball.give(A.renji)
      await watch({ task: 'Renji is through', dz: -8, h: 3, script: async () => {
        A.minato.go(-3.4, 11, 5).then(() => A.minato.act('slide')); await A.renji.go(-0.8, 15, 7); A.sora.run(-0.6, 18.2, 6); G.scale = 0.5
        await A.renji.go(-0.5, 16.6, 6); A.renji.stop(); A.sora.dive = -1; A.sora.act('dive'); ball.roll(V(7, 1, 2)); sfx.save(); sfx.crack(); await wait(0.5); A.sora.act('slump'); G.scale = 1; await wait(0.8, true)
      } }); sfx.whistle()
      await scene('tense', [
        S({ bg: 'own', mood: 'hurt', pose: 'down', shot: 'close', text: 'My wrist. I landed on my wrist.' }),
        P0({ bg: 'centre', mood: 'calm', text: 'You have no other keeper. Any player can wear the gloves, in open play or for a penalty. That is the old rule.' }),
        J({ bg: 'own', mood: 'shock', shot: 'close', text: 'No.' }),
        O({ bg: 'left', mood: 'tense', text: 'Jun.' }),
        J({ bg: 'own', mood: 'snap', pose: 'back', text: 'Ask somebody else!' }),
        S({ bg: 'own', mood: 'hurt', text: 'I can carry on. It is not so bad.', vs: { who: 'jun', mood: 'tense', bg: 'left' } }),
        S({ bg: 'own', mood: 'tense', pose: 'down', shot: 'close', text: 'I just have to... get the glove...' }),
        J({ bg: 'goal', mood: 'hurt', shot: 'close', kind: 'think', text: 'He is fifteen. He learned this from me.' }),
        J({ bg: 'own', mood: 'focus', text: 'Give me the gloves.' }),
      ])
    }],
    ['Play: in goal', async () => {
      score.min = 34; score.g = 2; score.i = 1; music('match')
      const shots = [
        { who: 'tetsuo', from: [5, 7], at: [3, 11.5], to: [1.7, 0.55], T: 0.95, task: 'First shot. Low, to your right' },
        { who: 'isamu', from: [-4, 6], at: [-0.5, 11], to: [0.2, 1.95], T: 0.9, task: 'Second shot. High' },
      ]
      for (const s of shots) await retry(async () => {
        inGoal(); const g = goalie(s.task), a = A[s.who]; a.place(...s.from, 0); ball.give(a); await wait(0.9, true)
        await a.go(...s.at, 5.5); const ok = await faceShot(g, { ...s, slow: 0.5 }); g.end(); return ok
      })
      bark('sora', 'joy', 'Jun! That was like the videos!', 2.2); await wait(1.4, true)
      inGoal(); const g = goalie('Third shot. Hard, to your left'), a = A.tetsuo; a.place(-5, 6, 0); ball.give(a); await wait(0.9, true); sfx.heart(); await a.go(-3, 11.5, 5.5)
      await faceShot(g, { who: 'tetsuo', to: [-1.6, 1.15], T: 1, slow: 0.4, flinch: true }); g.end(); A.sora.show(true)
      await scene('tense', [
        J({ bg: 'own', mood: 'shock', shot: 'close', kind: 'think', text: 'It was there. My hand was there, and it moved by itself.' }),
      ])
    }],
    ['Live: Renji shoots', async () => {
      score.min = 40; score.g = 2; score.i = 2; music('clash'); inGoal(); const g = goalie('The last minute. Renji comes forward himself')
      A.renji.place(1, 3, 0); A.hayate.place(1.5, 9, N); A.minato.place(-1, 12.5, N); A.jun.pos.z = 22; ball.give(A.renji); await wait(0.6, true); bark('hayate', 'tense', 'He is alone! Stop him!', 1.7)
      A.renji.go(-1, 8, 5.5).then(() => A.renji.go(-3, 11.6, 6)); await wait(0.75); A.hayate.act('slide'); sfx.slide(); await wait(0.95); sfx.heart(); await wait(0.25)
      A.renji.place(-3, 11.6, 0); await faceShot(g, { who: 'renji', to: [-1.75, 1.3], T: 1, slow: 0.38, flinch: true }); g.end(); sfx.whistle(3); clearHud()
    }],
    ['After the match', async () => { score.g = 2; score.i = 3; formation(); cheer(0); await scene('title', [
      J({ bg: 'own', mood: 'hurt', pose: 'slump', shot: 'wide', text: '...' }),
      C({ bg: 'fence', mood: 'cold', text: 'You moved your hand away.' }),
      J({ bg: 'own', mood: 'hurt', pose: 'down', text: 'Yes.' }),
      C({ bg: 'fence', mood: 'calm', shot: 'close', text: 'Then it is not fixed. I am sorry, Akerai. Good luck.' }),
      () => insert('fence', 1.8),
      J({ bg: 'own', mood: 'think', shot: 'close', kind: 'think', text: 'I had been afraid of that for more than a year. Then it was over, and I was still sitting there.' }),
      O({ bg: 'own', mood: 'calm', pose: 'down', text: 'You put the gloves on.', vs: { who: 'jun', mood: 'hurt', pose: 'down', bg: 'own' } }),
      J({ bg: 'own', mood: 'hurt', text: 'I let in two.', vs: { who: 'oda', mood: 'calm', bg: 'own' } }),
      O({ bg: 'own', mood: 'hurt', shot: 'close', text: 'I saw your face when you put them on. I know what it cost you.' }),
      J({ bg: 'own', mood: 'hurt', shot: 'close', text: 'I am sorry. About the beach. You called and I heard you.' }),
      O({ bg: 'own', mood: 'smile', text: 'I know. Get up. Your trousers are disgusting.', vs: { who: 'jun', mood: 'smile', bg: 'own' } }),
    ]) }],
    ['The empty house', async () => { goAboard(); await scene('title', [
      () => caption('An old house near the pier.'),
      () => insert('oldhouse', 3.4),
      J({ bg: 'harbour', mood: 'shock', shot: 'close', kind: 'think', text: 'Toma Kagari. What is he doing on Kamome?' }),
      { who: 'toma', bg: 'harbour', mood: 'cold', shot: 'close', text: '...' },
      J({ bg: 'harbour', mood: 'think', kind: 'think', text: 'He walked past me without a word and got on the ferry.' }),
    ]) }],
  ]
  score.g = from > 3 ? 2 : from > 1 ? 1 : 0; score.i = from > 6 ? 3 : from > 5 ? 2 : from > 2 ? 1 : 0
  await runParts(parts, from, onPart); G.scale = 1
}
