// Mission 8: The Lantern Festival. Always finishes Kamome 2, Tatejima 1. Script: docs/SCRIPT.md
import { G, wait } from './engine.js'
import { insert, caption } from './stage.js'
import { retry, score, setMatch, attack, mateScores, celebrate, shoot, touch, watch, bark, V, kit } from './moments.js'
import { undertow } from './moves.js'
import { sfx, music } from './audio.js'
import { cheer, setPlace } from './world.js'
import { scene, runParts, as, J, O, W, H } from './scene.js'
import { TATEJIMA } from './match2.js'

const N = Math.PI, K = as('riku')
export const TATEJIMA_AWAY = { ...TATEJIMA, place: 'festival' }

export async function playMatch8(A, ball, from = 0, onPart) {
  setMatch(TATEJIMA_AWAY)
  const formation = () => {
    setPlace('festival'); ['jun', 'oda', 'minato', 'hayate', 'sora', ...TATEJIMA.squad].forEach((i) => A[i].show(true))
    A.jun.place(0, 7, N); A.oda.place(-7.5, 3, N); A.minato.place(5, 13, N); A.hayate.place(-5, 14, N); A.sora.place(0, 21, N).act('ready')
    A.genta.place(3, 1.6, 0); A.kei.place(7, -5, 0); A.masa.place(-3, -10, 0); A.ryo.place(3.6, -12, 0); A.wataru.place(0, -21.4, 0).act('ready')
    ball.place(0, 0.115, 0)
  }
  const parts = [
    ['Fish on the wall', async () => { formation(); await scene('talk', [
      () => caption('August. The night of the lanterns on Kamome.'),
      () => insert('centre', 2.4),
      W({ bg: 'harbourwall', mood: 'joy', pose: 'fishes', text: 'Number 12! I brought fish. Do you know how hard it is to bring fish as a guest to a fishing island?' }),
      J({ bg: 'harbourwall', mood: 'think', text: 'You look tired.' }),
      W({ bg: 'harbourwall', mood: 'calm', text: 'We are second from last. My father does not sleep, so I do not sleep.' }),
      J({ bg: 'harbourwall', mood: 'hurt', text: 'Wataru. If we win tonight, you are last.' }),
      W({ bg: 'harbourwall', mood: 'focus', pose: 'point', text: 'I can count. Play properly. If you go easy on me, I will know, and I will never bring you fish again.' }),
      () => insert('backs', 2.2),
      W({ bg: 'harbourwall', mood: 'think', text: 'Do you know what I am bad at? Low, on my left. I hurt that knee when I was twelve. I have never told a striker.' }),
      J({ bg: 'harbourwall', mood: 'shock', text: 'Why are you telling me?' }),
      W({ bg: 'harbourwall', mood: 'smile', shot: 'close', text: 'I thought I was talking to a friend.' }),
    ]) }],
    ['Play: two away, one in', async () => {
      score.min = 12; score.g = score.i = 0; music('drums')
      await retry(async () => {
        formation(); A.jun.place(0, 0, N); A.genta.place(-1.4, -2, 0); A.masa.place(1.4, -2.2, 0); A.oda.place(-9, 2, N); A.minato.place(1, 7, N); A.kei.place(10, 4, 0); A.ryo.place(-8, -12, 0)
        return (await undertow({ hunters: ['genta', 'masa'], holder: 'oda', mate: 'minato', label: 'Minato', lane: { x: 2, to: -16 }, need: 6, limit: 18, task: 'Two of them this time. Pull both away from the path' })).ok
      })
      A.minato.run(1.6, -8, 8); bark('minato', 'shock', 'High? To me? With my head?', 1.8); await wait(0.9)
      await mateScores({ who: 'minato', from: 'oda', to: [2, -16.2], high: true, T: 1.35, at: [-1.6, 1.1], text: 'Oda sends it high. Minato is there' })
      await celebrate(2.4, 'minato')
      await scene('talk', [
        () => insert('mother', 2.4),
        { who: 'minato', bg: 'left', mood: 'joy', pose: 'yell', kind: 'shout', text: 'Tell her to unpack!' },
      ])
    }],
    ['Live: the keeper scores', async () => {
      score.min = 27; score.g = 1; score.i = 0; music('drums'); formation()
      A.jun.place(1, -9, N); A.oda.place(9, -12, N); A.sora.place(0, 16.5, N); A.hayate.place(-4, 6, N); A.minato.place(4, 4, N); A.kei.place(3, -2, 0); A.genta.place(-5, 3, 0); ball.give(A.oda)
      await attack({ task: 'Oda crosses. Wataru comes for it', gap: 1.6, script: async (P) => {
        await P.wait(0.5); A.oda.act('kick'); sfx.kick(); A.wataru.run(0.6, -18.6, 5); await ball.kick(V(0.6, 1.7, -18.3), 1.15, { curl: -4 }); ball.give(A.wataru); sfx.save()
        P.bark('wataru', 'joy', 'Mine! Run, everybody!', 1.5); await P.carry(A.wataru, 0.4, -14, 5.5); A.wataru.stop(); A.wataru.act('kick'); sfx.shot(); kit.cam.shake = 0.25
        A.kei.go(2, 11, 6); await ball.kick(V(0.7, 0.115, 12.2), 2.3); sfx.touch(); P.bark('sora', 'shock', 'It bounced! It is going over me!', 1.8)
        P.slow(0.6); A.sora.run(0.4, 19.8, 6); wait(0.25).then(() => A.sora.act('cheer')); await ball.kick(V(0.5, 1.85, 22), 1.05); await P.goal(A.wataru)
        P.bark('wataru', 'shock', 'I was aiming for my striker!', 2); await P.wait(1.7)
      } })
    }],
    ['The drums stop', async () => { score.g = 1; score.i = 1; formation(); cheer(0); await scene('tense', [
      () => caption('The drums stop for the last minute.'),
      O({ bg: 'left', mood: 'focus', text: 'You are going to get one chance. What is he bad at?' }),
      J({ bg: 'own', mood: 'tense', text: '...', vs: { who: 'oda', mood: 'focus', bg: 'left' } }),
      O({ bg: 'left', mood: 'think', shot: 'close', text: 'Jun. You know something.' }),
      J({ bg: 'own', mood: 'hurt', text: 'He told me as a friend.' }),
      O({ bg: 'left', mood: 'hurt', text: 'Then I cannot tell you what to do.' }),
      J({ bg: 'goal', mood: 'hurt', shot: 'close', kind: 'think', text: 'If I do not use it, I am lying to him. If I use it, I am the sort of person who uses it.' }),
      J({ bg: 'goal', mood: 'focus', shot: 'close', kind: 'think', text: 'He said play properly. He knew what he was saying.' }),
    ]) }],
    ['Play: low left', async () => {
      score.min = 40; score.g = 1; score.i = 1; music(null)
      await retry(async () => {
        score.g = 1; formation(); A.jun.place(0.5, -7.5, N); A.oda.place(-6, -4, N); A.masa.place(-7, -8, 0); A.ryo.place(7, -9, 0); A.genta.place(2, 2, 0)
        if (!(await touch({ from: V(-6, 0.4, -6), time: 1.2, need: 0.18, awakened: true, slow: 0.7, task: 'The last minute. Take it down' })).ok) return false
        return (await shoot({ flat: true, limit: 14, task: 'Both feet are flat. He is waiting for you to choose', talk: [[0.8, 'focus', 'Go on. Properly.']] })).ok
      })
      // nobody plays music for this one
      A.jun.place(0.5, -7.4, N); A.wataru.place(1.4, -21, 0); A.wataru.act('slump'); sfx.roar(1); cheer(3)
      await watch({ task: 'Kamome score', dz: 8, script: async () => {
        kit.view((_, real) => { kit.cam.p.lerp(V(-1.4, 1.7, -2.6), 1 - Math.exp(-2 * real)); kit.cam.l.lerp(V(0.8, 1.1, -12), 1 - Math.exp(-3 * real)); kit.cam.fov += (40 - kit.cam.fov) * Math.min(1, real * 2) })
        await wait(3.6, true)
      } }); sfx.whistle(3)
    }],
    ['After the match', async () => { score.g = 2; score.i = 1; formation(); cheer(1); await scene('tense', [
      W({ bg: 'goal', mood: 'hurt', text: 'Low left.' }),
      J({ bg: 'own', mood: 'hurt', text: 'Yes.', vs: { who: 'wataru', mood: 'hurt', bg: 'goal' } }),
      W({ bg: 'goal', mood: 'hurt', pose: 'down', text: 'Good. Good. I said play properly.' }),
      W({ bg: 'goal', mood: 'hurt', shot: 'close', text: 'My little sister asked me this morning if the boat will still come. I said of course.' }),
      J({ bg: 'own', mood: 'hurt', text: 'Wataru, I am sorry.' }),
      W({ bg: 'goal', mood: 'cold', shot: 'close', text: 'Do not be sorry. Just do not tell me it is only a game.' }),
      () => insert('backs', 4),
    ]) }],
    ['Late that night', async () => { await scene('title', [
      () => insert('float', 2.8),
      H({ bg: 'float', mood: 'think', pose: 'shrug', text: 'Third! We are third! Why is nobody happy?' }),
      K({ bg: 'float', mood: 'cold', side: 'l', text: 'Because somebody has to be last. Who made that rule?' }),
      O({ bg: 'float', mood: 'think', text: '...' }),
      J({ bg: 'float', mood: 'think', shot: 'close', kind: 'think', text: 'Nobody had an answer. It was the first good question anyone had asked all year.' }),
    ]); setPlace('ferry') }],
  ]
  score.g = from > 4 ? 2 : from > 1 ? 1 : 0; score.i = from > 2 ? 1 : 0
  await runParts(parts, from, onPart); G.scale = 1
}
