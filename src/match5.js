// Mission 5: The Tidal Flat. Always finishes Kamome 0, Hoshima 1. Script: docs/SCRIPT.md
import { G } from './engine.js'
import { insert, caption } from './stage.js'
import { retry, score, setMatch, attack, bark, goAboard, touch, run, shoot, V } from './moments.js'
import { sfx, music } from './audio.js'
import { setPlace } from './world.js'
import { setTide, riseTide } from './flat.js'
import { scene, runParts, as, J, O } from './scene.js'

const N = Math.PI, Y = as('yui'), C = as('morita')
export const HOSHIMA = { code: 'HOS', color: '#6a58a8', keeper: 'subaru', squad: ['akio', 'yui', 'kaito', 'ren', 'subaru'], extras: ['morita'], place: 'flat' }
const HELP = [['WASD', 'Move'], ['Shift', 'Sprint'], ['Space', 'Cut past a tackle'], ['Hold F', 'Shoot']]

export async function playMatch5(A, ball, from = 0, onPart) {
  setMatch(HOSHIMA)
  const formation = (tide = -34) => {
    setPlace('flat'); setTide(tide); A.jun.show(true); [...HOSHIMA.squad, 'morita'].forEach((i) => A[i].show(true))
    A.jun.place(0, 6, N); A.oda.place(-6, 3, N); A.minato.place(4, 13, N); A.hayate.place(-5, 14, N); A.sora.place(0, 21, N).act('ready')
    A.yui.place(2, 0.5, 0); A.akio.place(-4, -3, 0); A.ren.place(6, -6, 0); A.kaito.place(-1, -12, 0); A.subaru.place(0, -21.4, 0).act('ready')
    A.morita.place(17.5, 2, -N / 2); ball.place(0, 0.115, 0)
  }
  const parts = [
    ['The letter', async () => { goAboard(); await scene('talk', [
      () => caption('May. The pier on Kamome.'),
      () => insert('letter', 2.2, 'heart'),
      C({ bg: 'letter', mood: 'calm', shot: 'close', side: 'r', text: 'I hear you are a striker now. I will be at the Hoshima match.' }),
      C({ bg: 'letter', mood: 'calm', shot: 'close', side: 'r', text: 'If you are as good as they say, there is a place for you again.' }),
      J({ bg: 'harbour', mood: 'cold', kind: 'think', text: 'He gave my place away in a week. I should have thrown it in the sea.' }),
      J({ bg: 'harbour', mood: 'think', shot: 'close', kind: 'think', text: 'I read it nine times.' }),
    ]) }],
    ['Meeting Yui', async () => { formation(-30); await scene('talk', [
      () => caption('The sand between Kamome and Hoshima. The tide is out.'),
      () => insert('goal', 1.8),
      Y({ bg: 'centre', mood: 'calm', text: 'The water reaches the halfway line in eleven minutes. After that there is only one goal to play for.' }),
      O({ bg: 'own', mood: 'think', text: 'Whose goal?', vs: { who: 'yui', mood: 'calm', bg: 'centre' } }),
      Y({ bg: 'centre', mood: 'calm', shot: 'close', text: 'Yours. I chose ends.' }),
      O({ bg: 'own', mood: 'focus', text: 'We need to score early, then. Jun, stay close to me.', vs: { who: 'jun', mood: 'tense', bg: 'right' } }),
      C({ bg: 'right', mood: 'cold', text: '...' }),
      O({ bg: 'own', mood: 'think', shot: 'close', text: 'Jun?' }),
      J({ bg: 'right', mood: 'shock', text: 'Yes. Close. I heard you.' }),
      () => sfx.whistle(),
    ]) }],
    ['Play: the good shot', async () => {
      score.min = 3; score.g = score.i = 0; music('match')
      await retry(async () => {
        formation(-28); A.jun.place(3, 1, N); A.oda.place(-6, -5, N); A.kaito.place(0.5, -10, 0); A.akio.place(-9, 2, 0); A.ren.place(10, 3, 0); A.yui.place(-3, 4, 0)
        if (!(await touch({ from: V(-6, 0.6, -5), time: 1.3, need: 0.13, perfect: 0.13, slow: 0.72, awakened: true, task: 'Dead Touch. Press Space exactly on the circle' })).ok) return false
        if (await run({ defenders: [A.kaito], range: -7, task: 'He is watching. Get past Kaito and shoot', help: HELP }) === 'lost') return false
        A.oda.place(A.jun.pos.x - 4.8, -14, N)
        return (await shoot({ scripted: 'tip', calls: true, limit: 6, task: 'Shoot. Coach Morita is watching' })).ok
      })
      await scene('tense', [
        C({ bg: 'right', mood: 'think', pose: 'down', text: 'Hm.' }),
        O({ bg: 'left', mood: 'angry', pose: 'point', text: 'I was calling you!' }),
        J({ bg: 'goal', mood: 'cold', text: 'I nearly had it.', vs: { who: 'oda', mood: 'angry', bg: 'left' } }),
      ])
    }],
    ['Play: the second shot', async () => {
      score.min = 8; score.g = score.i = 0; music('clash')
      await retry(async () => {
        formation(-20); riseTide(-15, 14); A.jun.place(-2, 4, N); A.oda.place(6, -4, N); A.kaito.place(-1.5, -4, 0); A.ren.place(3, -8, 0); A.akio.place(-10, 6, 0); A.yui.place(9, 8, 0)
        if (!(await touch({ from: V(6, 0.4, -2), time: 1.2, need: 0.2, task: 'The water is coming in. Take the ball down' })).ok) return false
        if (await run({ defenders: [A.kaito, A.ren], range: -7, task: 'Water slows you down. Get past both and shoot', help: HELP }) === 'lost') return false
        A.oda.place(A.jun.pos.x - 4.8, -14, N)
        return (await shoot({ scripted: 'bar', calls: true, limit: 6, task: 'One more shot. This one goes in' })).ok
      })
      bark('oda', 'snap', 'Jun! I was free! Again!', 1.8)
    }],
    ['Live: Hoshima score', async () => {
      score.min = 11; score.g = score.i = 0; music('clash'); formation(-6); riseTide(3, 13)
      A.jun.place(-1, -5, 0); A.yui.place(3, -6, 0); A.akio.place(-5, 1, 0); A.oda.place(-6, -11, 0); A.minato.place(4, 11, N); A.hayate.place(-4, 13, N); ball.give(A.yui)
      await attack({ task: 'Off the bar, and Yui has it. Get back', gap: 1.9, script: async (P) => {
        await P.carry(A.yui, 5, 0, 5); await P.pass(A.yui, A.akio, -5.5, 6, 0.8); P.beaten(A.hayate, -5, 9, 6)
        A.yui.run(2.4, 11, 6); await P.carry(A.akio, -4, 9, 5); P.beaten(A.minato, -1, 11.4, 6)
        await P.pass(A.akio, A.yui, 2.4, 13.4, 0.75); A.yui.stop(); A.yui.face(V(0, 0, 22))
        P.bark('yui', 'calm', 'Not yet.', 1.5); await P.wait(1.1); riseTide(17, 1)
        P.bark('yui', 'focus', 'Now.', 1.2); sfx.touch(); await ball.kick(V(2.2, 1.05, 14), 0.5); await P.shoot(A.yui, -1.8, 1.7, 0.6, 1)
        P.bark('yui', 'calm', 'Eleven minutes.', 1.8); await P.wait(1.6)
      } }); sfx.whistle(3)
    }],
    ['The argument', async () => { score.g = 0; score.i = 1; formation(19); A.morita.place(17.5, 2, -N / 2); await scene('tense', [
      () => insert('goal', 1.6, 'rail'),
      O({ bg: 'left', mood: 'angry', pose: 'point', text: 'Who is that man?' }),
      J({ bg: 'own', mood: 'cold', pose: 'down', text: 'Nobody.' }),
      O({ bg: 'left', mood: 'snap', pose: 'point', text: 'You looked at him before every shot. Who is he?!', vs: { who: 'jun', mood: 'tense', bg: 'own' } }),
      J({ bg: 'own', mood: 'shout', shot: 'close', text: 'My old coach! He wants me back, all right?!' }),
      O({ bg: 'left', mood: 'cold', shot: 'close', text: 'So this was a trial. We lost so that you could have a trial.' }),
      J({ bg: 'own', mood: 'snap', pose: 'fist', text: 'You have a family here! What do I have? I had one thing, and they took it!', vs: { who: 'oda', mood: 'angry', bg: 'left' } }),
      O({ bg: 'left', mood: 'shout', shot: 'close', text: 'You had us! I showed you my brother! I do not show people my brother!' }),
      J({ bg: 'own', mood: 'hurt', pose: 'down', text: '...' }),
      O({ bg: 'left', mood: 'hurt', shot: 'close', text: 'I am not angry about the shots. I called you, and I know you heard me.' }),
    ]) }],
    ['The man in the grey coat', async () => { score.i = 1; formation(12); await scene('title', [
      C({ bg: 'right', mood: 'calm', text: 'Good feet. Selfish, but good. Can you still keep goal if we need it?' }),
      J({ bg: 'own', mood: 'think', text: 'Why?', vs: { who: 'morita', mood: 'calm', bg: 'right' } }),
      C({ bg: 'right', mood: 'cold', shot: 'close', text: 'I like to know if a thing is fixed before I take it back.' }),
      J({ bg: 'own', mood: 'hurt', shot: 'close', kind: 'think', text: 'A thing.' }),
      C({ bg: 'right', mood: 'calm', pose: 'shrug', text: 'I will come to one more match. Think about it.' }),
    ]); setPlace('ferry') }],
  ]
  score.g = 0; score.i = from > 4 ? 1 : 0
  await runParts(parts, from, onPart); G.scale = 1
}
