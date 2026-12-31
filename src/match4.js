// Mission 4: The Shipyard at Night. Always finishes Kamome 2, Iwasaki 2. Script: docs/SCRIPT.md
import { G, wait } from './engine.js'
import { insert, caption, awakenCard } from './stage.js'
import { retry, score, setMatch, attack, mateScores, celebrate, goAboard, bark, V } from './moments.js'
import { shadowed, undertow, collide, relay } from './moves.js'
import { sfx, music } from './audio.js'
import { cheer, setPlace, setLight } from './world.js'
import { swingLamp } from './shipyard.js'
import { scene, runParts, as, J, O, H } from './scene.js'

const N = Math.PI, R = as('renji'), K = as('riku'), C = as('shiomi')
export const IWASAKI = { code: 'IWA', color: '#5a5552', keeper: 'daiki', squad: ['tetsuo', 'renji', 'goro', 'isamu', 'daiki'], place: 'shipyard' }

export async function playMatch4(A, ball, from = 0, onPart) {
  setMatch(IWASAKI)
  const formation = () => {
    setPlace('shipyard'); A.jun.show(true); IWASAKI.squad.forEach((i) => A[i].show(true))
    A.jun.place(0, 6, N); A.oda.place(7, 4, N); A.minato.place(-4, 13, N); A.hayate.place(5, 14, N); A.sora.place(0, 21, N).act('ready')
    A.renji.place(0, 4.4, 0); A.tetsuo.place(-3, 0.5, 0); A.isamu.place(4, -6, 0); A.goro.place(-3, -12, 0); A.daiki.place(0, -21.4, 0).act('ready')
    ball.place(0, 0.115, 0)
  }
  const parts = [
    ["Riku's list", async () => { goAboard(); await scene('talk', [
      () => caption("April. Oda's kitchen."),
      K({ bg: 'kitchen', mood: 'cold', pose: 'point', side: 'r', text: 'Mistake number one. You only smile when it is over.' }),
      J({ bg: 'kitchen', mood: 'shock', text: 'You wrote that down?' }),
      K({ bg: 'kitchen', mood: 'calm', pose: 'point', text: 'Mistake number two. You run to the ball. Everyone runs to the ball. It is crowded there.' }),
      J({ bg: 'kitchen', mood: 'think', text: 'How many mistakes are there?' }),
      K({ bg: 'kitchen', mood: 'cold', shot: 'close', text: 'Fourteen.' }),
      O({ bg: 'kitchen', mood: 'smile', pose: 'shrug', text: 'I told you to bring a pen.' }),
    ]) }],
    ['Meeting Renji', async () => { formation(); await scene('talk', [
      () => caption('Iwasaki. A pitch between two ships that are not finished.'),
      () => insert('goal', 1.8, 'rail'),
      R({ bg: 'goal', mood: 'cold', text: 'Number 12. I am with you today.', vs: { who: 'jun', mood: 'calm', bg: 'own' } }),
      J({ bg: 'own', mood: 'shock', text: 'With me?' }),
      R({ bg: 'goal', mood: 'cold', shot: 'close', text: 'Wherever you go. I do not care about the ball.' }),
      J({ bg: 'own', mood: 'tense', kind: 'think', text: 'I could not hear the ball here, or Oda. There was only the hammering, and him.' }),
      () => sfx.whistle(),
    ]) }],
    ['Play: nowhere to go', async () => {
      score.min = 6; score.g = score.i = 0; music('match'); formation(); A.jun.place(-3, 3, N); A.renji.place(-2, 2, 0); A.oda.place(6, 5, N); A.tetsuo.place(9, -3, 0)
      await shadowed({ who: 'renji', holder: 'oda', task: 'Get away from Renji and call for the ball', says: [['renji', 'cold', 'No.', 1.4], ['oda', 'tense', 'Move, Jun! Get free!', 1.8], ['jun', 'angry', 'He is always there.', 1.8]] })
    }],
    ['Live: Iwasaki score', async () => {
      score.min = 11; score.g = score.i = 0; music('clash'); formation()
      A.jun.place(-2, 1, 0); A.renji.place(-1, 0, 0); A.tetsuo.place(4, 3, 0); A.minato.place(-2, 14, N); A.hayate.place(4, 13, N); A.oda.place(7, -2, 0); ball.give(A.jun)
      await attack({ task: 'Renji takes the ball off you', gap: 1.8, script: async (P) => {
        await P.wait(0.5); ball.give(A.renji); sfx.save(); P.down(2.6); P.bark('renji', 'bored', 'Shoot, Tetsuo.', 1.8)
        await P.carry(A.renji, 0.5, 2.2, 4); await P.pass(A.renji, A.tetsuo, 4.4, 5.6, 0.8)
        P.beaten(A.hayate, 4, 9.6, 6); P.bark('sora', 'shock', 'From there?!', 1.7); await P.wait(0.25)
        await P.shoot(A.tetsuo, 1.9, 1.75, 0.95, 1)
      } })
    }],
    ['Live: the lamp', async () => {
      score.min = 19; score.g = 0; score.i = 1; music('match'); formation()
      A.jun.place(2, 4, 0); A.renji.place(2.6, 2.6, 0); A.isamu.place(-7, 4, 0); A.tetsuo.place(2, 9, 0); A.minato.place(1, 13, N); A.hayate.place(-4, 11, N); ball.give(A.isamu)
      await attack({ task: 'Iwasaki again. Get back', gap: 2, script: async (P) => {
        A.renji.run(3, 12, 5); await P.carry(A.isamu, -9.5, 9.5, 6); P.beaten(A.hayate, -8, 11, 7); A.isamu.stop(); A.isamu.act('kick'); sfx.shot(); swingLamp()
        document.getElementById('hud').insertAdjacentHTML('beforeend', '<div class="glare"></div>')
        wait(0.5).then(() => { A.sora.act('slump'); bark('sora', 'shock', 'The lamp! I cannot see it!', 2.2) })
        await ball.kick(V(-1.2, 1.9, 21.9), 1.9); await P.shoot(A.isamu, -1.2, 1, 0.12, 0)
      } })
      await scene('tense', [
        { who: 'sora', bg: 'own', mood: 'hurt', pose: 'slump', text: 'I am sorry. I could not see it.' },
        J({ bg: 'own', mood: 'calm', text: 'It is not your fault. Stand one step to the left, out of the lamp.', vs: { who: 'sora', mood: 'hurt', pose: 'down' } }),
      ])
    }],
    ['Half time', async () => { score.g = 0; score.i = 2; formation(); await scene('tense', [
      J({ bg: 'own', mood: 'angry', pose: 'down', text: 'Take me off. I have not touched the ball once.' }),
      O({ bg: 'left', mood: 'think', text: 'Has he?', vs: { who: 'jun', mood: 'angry', pose: 'down', bg: 'own' } }),
      J({ bg: 'own', mood: 'snap', text: 'Who?!' }),
      O({ bg: 'left', mood: 'calm', pose: 'point', text: 'Renji. He is their best defender, and he has not defended anything except you.' }),
      J({ bg: 'goal', mood: 'think', shot: 'close', kind: 'think', text: "Riku's mistake number two. Everyone runs to the ball." }),
      J({ bg: 'goal', mood: 'focus', text: 'If I go away from the ball, he comes with me.' }),
      H({ bg: 'left', mood: 'think', pose: 'shrug', text: 'So where do you want to take him?' }),
      J({ bg: 'goal', mood: 'focus', pose: 'fist', shot: 'close', text: 'Somewhere useless.' }),
      () => awakenCard({ art: 'under', title: 'Undertow', text: 'Run without the ball. The defender follows you, and a path opens behind him. When it turns yellow, press E to send a teammate into it.' }),
    ]) }],
    ['Play: Undertow', async () => {
      score.min = 26; score.i = 2; music('awake')
      await retry(async () => {
        score.g = 0; formation(); A.jun.place(1, 1, N); A.renji.place(1, -0.8, 0); A.oda.place(8, 4, N); A.minato.place(1, 8, N); A.tetsuo.place(-9, 9, 0); A.isamu.place(9.5, -3, 0); A.goro.place(-7, -13, 0)
        return (await undertow({ hunters: ['renji'], holder: 'oda', mate: 'minato', label: 'Minato', lane: { x: 0, to: -16 }, task: 'You have no ball. Pull Renji away from the path' })).ok
      })
      bark('minato', 'shock', 'Me? Go up there?', 1.8); A.goro.run(-4, -15, 3)
      await mateScores({ who: 'minato', from: 'oda', to: [0.6, 1], carry: [0.2, -16.5], speed: 6.4, at: [1.3, 0.8], text: 'Minato walks straight through' })
      await celebrate(3.4, 'minato', ['minato', 'smile', 'I have never been this far up the pitch. It is nice here.'])
    }],
    ['Play: two at once', async () => {
      score.min = 38; score.i = 2; music('awake')
      await retry(async () => {
        score.g = 1; formation(); A.jun.place(0, 0, N); A.renji.place(-5, -3, 0); A.goro.place(5, -4, 0); A.oda.place(8, 3, N); A.hayate.place(-8, 5, N); A.isamu.place(9, -9, 0); A.tetsuo.place(-10, 10, 0)
        return (await collide({ hunters: ['renji', 'goro'], holder: 'oda', task: 'Two of them now. Let both get close' })).ok
      })
      A.isamu.run(6, -12, 3); await relay({ from: 'oda', text: 'Oda and Hayate are free', steps: [['hayate', -4, -4, 1], ['oda', 3.4, -9, 0.95]] })
      await mateScores({ who: 'oda', from: 'oda', to: [2.6, -11], carry: [1.8, -15], T: 0.3, at: [-1.9, 1.3], text: 'Oda is alone' })
      await celebrate(2.7, 'oda', ['oda', 'joy', 'Two each! Jun, where did they go?']); sfx.whistle(3)
      await scene('talk', [
        R({ bg: 'goal', mood: 'shock', pose: 'down', text: 'You did not touch it. You did not touch it at all.', vs: { who: 'jun', mood: 'calm', bg: 'own' } }),
        J({ bg: 'own', mood: 'calm', text: 'No.' }),
        J({ bg: 'own', mood: 'smile', shot: 'close', kind: 'think', text: 'I did not score and I did not pass. It was the best I had felt since I came home.' }),
      ])
    }],
    ['The old ship', async () => {
      score.g = 2; formation(); cheer(1); setLight('night')
      await scene('title', [
        () => caption('Behind the pitch they are taking an old ferry apart.'),
        () => insert('oldferry', 3),
        J({ bg: 'oldferry', mood: 'think', text: 'Captain. What are these?' }),
        C({ bg: 'oldferry', mood: 'calm', text: 'Goodbyes. The person leaving held one end. Somebody on the pier held the other.' }),
        C({ bg: 'oldferry', mood: 'hurt', text: 'The boat pulled away until the thread broke. You each kept your piece.' }),
        J({ bg: 'oldferry', mood: 'calm', text: 'Which island did that?' }),
        C({ bg: 'oldferry', mood: 'hurt', shot: 'close', text: 'Yours. We stopped it twelve years ago. Too many people were leaving, and it was too sad.' }),
        () => insert('thread', 2, 'heart'),
        J({ bg: 'oldferry', mood: 'shock', shot: 'close', kind: 'think', text: 'Toma has one of these on his wrist.' }),
      ]); setPlace('ferry')
    }],
  ]
  score.g = from > 7 ? 2 : from > 6 ? 1 : 0; score.i = from > 4 ? 2 : from > 3 ? 1 : 0
  await runParts(parts, from, onPart); G.scale = 1
}
