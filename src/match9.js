// Mission 9: The Observatory. Always finishes Hoshima 3, Kamome 2. Script: docs/SCRIPT.md
import { G, wait } from './engine.js'
import { insert, caption, awakenCard } from './stage.js'
import { retry, score, setMatch, attack, mateScores, touch, shoot, celebrate, goAboard, echoWord, V, kit } from './moments.js'
import { highTide } from './tide.js'
import { sfx, music, hush } from './audio.js'
import { cheer, setPlace } from './world.js'
import { setDome } from './observatory.js'
import { scene, runParts, as, J, O, H, M, T } from './scene.js'
import { HOSHIMA } from './match5.js'

const N = Math.PI, Y = as('yui'), R = as('sora')
export const HOSHIMA_HOME = { ...HOSHIMA, extras: [], place: 'observatory' }

export async function playMatch9(A, ball, from = 0, onPart) {
  setMatch(HOSHIMA_HOME); hush(from < 7)
  const formation = () => {
    setPlace('observatory'); ['jun', 'oda', 'minato', 'hayate', 'sora', ...HOSHIMA.squad].forEach((i) => A[i].show(true))
    A.jun.place(0, 7, N); A.oda.place(-6, 3, N); A.minato.place(4, 13, N); A.hayate.place(-5, 14, N); A.sora.place(0, 21, N).act('ready')
    A.yui.place(2, 0.6, 0); A.akio.place(-4, -4, 0); A.ren.place(7, -6, 0); A.kaito.place(-1, -14, 0); A.subaru.place(0, -21.4, 0).act('ready'); ball.place(0, 0.115, 0)
  }
  /** One touch back to Jun, who has already run on. Nobody says a word. */
  const giveBack = async (who, to) => {
    const a = A[who]; A.jun.run(to[0], to[1], 8); a.face(V(...to)).act('kick'); sfx.kick(); await ball.pass(V(to[0], 0.115, to[1] - 0.4), 0.85); A.jun.stop(); sfx.touch()
  }
  const parts = [
    ['The terrace', async () => { formation(); await scene('talk', [
      () => caption('September. The observatory on Hoshima, at night.'),
      Y({ bg: 'centre', mood: 'calm', text: 'The telescope works until ten o\'clock. Until then, no shouting. We use our hands.' }),
      H({ bg: 'left', mood: 'shock', shot: 'close', text: '(whispers) This is the worst place in the world.' }),
      Y({ bg: 'centre', mood: 'cold', text: 'I have studied you, Akerai. You need her voice. Here she cannot call you.' }),
      J({ bg: 'own', mood: 'tense', shot: 'close', kind: 'think', text: 'She had thought of everything. It was so quiet I could hear the lamps.' }),
      () => insert('hood', 2.8, 'heart'),
    ]) }],
    ['Live: three signs', async () => {
      score.min = 8; score.g = score.i = 0; music('hush'); formation()
      A.jun.place(-2, 6, 0); A.yui.place(0, -1, 0); A.akio.place(-6, -2, 0); A.ren.place(7, 0, 0); A.minato.place(3, 13, N); A.hayate.place(-4, 14, N); ball.give(A.yui)
      await attack({ task: 'Yui is making signs with her hand', gap: 2, script: async (P) => {
        for (const [i, w] of ['one', 'two', 'three'].entries()) { A.yui.act(i % 2 ? 'cheer' : 'point'); sfx.touch(); P.word(w, V(0.9, 2.3 + i * 0.1, -1), { d: 0.6 }); await P.wait(0.5) }
        A.akio.run(-6, 7, 6.5); await P.pass(A.yui, A.ren, 7, 6.5, 0.75); P.beaten(A.minato, 5.6, 9.4); A.yui.run(0, 8, 7)
        await P.pass(A.ren, A.yui, 0.4, 10, 0.7); P.beaten(A.hayate, -1, 12); A.akio.run(-3.4, 14, 8)
        await P.pass(A.yui, A.akio, -3.2, 14.4, 0.6); await P.shoot(A.akio, 1.9, 0.9, 0.6, -1); await P.wait(0.8)
      } })
    }],
    ['Listening', async () => { score.i = 1; formation(); await scene('tense', [
      J({ bg: 'own', mood: 'think', kind: 'think', text: 'There was no voice to wait for. So I listened to what was left.' }),
      J({ bg: 'own', mood: 'think', shot: 'close', kind: 'think', text: 'Hayate drags his left foot. Minato takes long steps. Oda runs on her toes and lands twice before she turns.' }),
      J({ bg: 'own', mood: 'shock', shot: 'close', kind: 'think', text: 'I knew all of them. When did I learn that?' }),
      () => awakenCard({ art: 'tide', title: 'High<br>Tide', text: 'Your teammates\' footsteps draw lines on the ground. Pass to where they will be, not to where they are.' }),
    ]) }],
    ['Play: where the lines cross', async () => {
      score.min = 17; score.g = 0; score.i = 1; music('hush')
      await retry(async () => {
        formation(); A.oda.place(-10, 2, N); A.hayate.place(8, 8, N); A.yui.place(1.2, -2.4, 0); A.akio.place(-6.4, -5, 0); A.ren.place(8, -9, 0)
        return (await highTide({ jun: [0, 1], laps: 4, runs: [{ who: 'minato', from: [6.6, 1], to: [3.4, -7.4] }], task: 'Press E when Minato runs over the bright part' })).ok
      })
      A.jun.show(true); await giveBack('minato', [-1, -6])
      await retry(async () => {
        score.g = 0; A.jun.place(-1, -7.5, N); A.minato.place(3.4, -7.4, 0); A.yui.place(-3, -4, 0)
        if (!(await touch({ from: V(3.4, 0.3, -7.6), time: 1.1, need: 0.18, awakened: true, slow: 0.7, task: 'It comes straight back' })).ok) return false
        return (await shoot({ eye: true, feints: 1, limit: 9, task: 'Wait for Subaru to choose a foot' })).ok
      })
      await celebrate(2.2, 'jun')
    }],
    ['Play: three passes', async () => {
      score.min = 26; score.g = 1; score.i = 1; music('hush')
      const step = (o) => retry(async () => { formation(); A.yui.place(-9, 4, 0); A.akio.place(9.5, 4, 0); A.ren.place(-10, -8, 0); A.kaito.place(10, -14, 0); return (await highTide(o)).ok })
      await step({ jun: [-1, 8], laps: 4, runs: [{ who: 'hayate', from: [-7.6, 7], to: [-3.6, -0.6] }], task: 'The first pass. Hayate' })
      await giveBack('hayate', [1, 1])
      await step({ jun: [1, 1], laps: 4, runs: [{ who: 'hayate', from: [-7, 0], to: [-4.4, -7.4], covered: 'yui' }, { who: 'minato', from: [7.4, 1], to: [4.6, -7] }], task: 'The second. One line has a rival at the end' })
      await giveBack('minato', [0.4, -4.4])
      await step({ jun: [0.4, -4.4], laps: 4, runs: [{ who: 'minato', from: [7.6, -5], to: [5, -12.4], covered: 'akio' }, { who: 'oda', from: [-7.4, -4.4], to: [-3.2, -12], speed: 4.8 }], task: 'The third. Before she gets there' })
      A.jun.place(0.4, -4.4, N); A.oda.place(-3.2, -12, N); A.kaito.place(3, -15, 0)
      await mateScores({ who: 'oda', from: 'oda', to: [-2.6, -13], T: 0.2, carry: [-2, -15.4], at: [1.7, 1], text: 'Oda is alone' })
      // she remembers, and nobody makes a sound
      kit.base('Nobody makes a sound', []); const p = A.oda; p.place(-2, -15.4, N); for (const [i, m] of ['jun', 'minato', 'hayate'].entries()) { A[m].place(-2 + (i - 1) * 1.7, -13 + i * 0.3, N); A[m].go(-2 + (i - 1) * 1.2, -14.4 + (i % 2) * 0.4, 6).then(() => A[m].stop().act('cheer')) }
      p.act('cheer'); kit.view((_, real) => { kit.cam.p.lerp(V(-0.6, 1.6, -20), 1 - Math.exp(-4 * real)); kit.cam.l.lerp(V(-2, 1.1, -14.6), 1 - Math.exp(-6 * real)); kit.cam.fov = 44 }); await wait(2.6, true)
      await scene('talk', [
        O({ bg: 'goal', mood: 'joy', shot: 'close', pose: 'gasp', text: '...!' }),
        Y({ bg: 'centre', mood: 'shock', text: '(whispers) That is not possible. You did not signal.' }),
        J({ bg: 'goal', mood: 'smile', text: '(whispers) They did.', vs: { who: 'yui', mood: 'shock', bg: 'centre' } }),
      ])
    }],
    ['Live: Yui alone', async () => {
      score.min = 33; score.g = 2; score.i = 1; music('tense'); formation()
      A.jun.place(1, 3, 0); A.yui.place(-3, -5, 0); A.minato.place(-1, 11, N); A.hayate.place(3, 14, N); A.oda.place(5, 0, 0); ball.give(A.yui)
      await scene('tense', [Y({ bg: 'centre', mood: 'angry', shot: 'close', text: 'Enough signs. Give me the ball.' })])
      await attack({ task: 'Yui is coming on her own', gap: 1.9, script: async (P) => {
        await P.carry(A.yui, -4.6, 3, 7); P.beaten(A.minato, -4.8, 8); await P.carry(A.yui, -1.4, 8.5, 7.4); P.beaten(A.hayate, 0, 12.4); await P.carry(A.yui, 2.6, 13.5, 7.4)
        await P.shoot(A.yui, -1.9, 1.5, 0.6, 1); await P.wait(0.8)
      } })
    }],
    ["Play: ten o'clock", async () => {
      score.min = 40; score.g = 2; score.i = 2; music('hush'); formation(); hush(true); setDome(false, true)
      A.yui.place(-3, -4, 0); A.akio.place(6, -5, 0); A.ren.place(9, 0, 0); A.minato.place(8, 6, N); A.hayate.place(-9, 9, N)
      await highTide({ jun: [0, 2], runs: [{ who: 'oda', from: [-6.4, 1.4], to: [-3, -9], speed: 3.4 }], task: 'The last minute. The lines are clear', vanish: 1.9, onVanish: () => { setDome(true); hush(false); sfx.bell(4); sfx.roar(1); setTimeout(() => sfx.roar(1), 900); cheer(3); music('clash'); kit.cam.shake = 0.3; echoWords() } })
      A.jun.show(true); const y = A.yui; y.place(ball.pos.x + 1, ball.pos.z - 1.2, 0); ball.give(y); A.minato.place(2, 12, N); A.hayate.place(-3, 14, N)
      await attack({ task: 'It is ten o\'clock. Yui has it', gap: 1.9, script: async (P) => {
        P.bark('yui', 'focus', 'Ten o\'clock.', 1.3); await P.carry(y, 0.5, 5.5, 7.6); P.beaten(A.minato, 2, 9.4); await P.carry(y, -1.8, 12, 7.8); await P.shoot(y, 1.9, 0.7, 0.55, -1); await P.wait(0.8)
      } }); sfx.whistle(3)
    }],
    ['The dressing room', async () => { hush(false); score.g = 2; score.i = 3; formation(); await scene('title', [
      O({ bg: 'changing', mood: 'hurt', text: 'That was the best we have ever played.' }),
      M({ bg: 'changing', mood: 'cold', text: 'And we are last again.' }),
      R({ bg: 'changing', mood: 'focus', text: 'Then we have to beat Tetsuura. Nobody has beaten Tetsuura.' }),
      H({ bg: 'changing', mood: 'focus', pose: 'fist', text: 'Good. Then nobody has told us it is hard.' }),
    ]) }],
    ['The telescope', async () => { await scene('title', [
      () => caption('Outside, on the stairs under the telescope.'),
      J({ bg: 'stairs', mood: 'focus', text: 'Toma Hamada.' }),
      T({ bg: 'stairs', mood: 'shock', shot: 'close', text: '...' }),
      T({ bg: 'stairs', mood: 'cold', text: 'Nobody has called me that in twelve years.' }),
      J({ bg: 'stairs', mood: 'angry', text: 'Why are you trying to take the ferry from your own island?', vs: { who: 'toma', mood: 'cold', bg: 'stairs' } }),
      T({ bg: 'stairs', mood: 'shout', pose: 'rage', kind: 'shout', text: 'They stood on the pier and waved! My father was dead and we had nothing, and they waved!' }),
      T({ bg: 'stairs', mood: 'angry', shot: 'close', text: 'Nobody said stay. Not one person.' }),
      T({ bg: 'stairs', mood: 'hurt', text: 'Tetsuura gave my mother a house and a job. So I win for Tetsuura.' }),
      J({ bg: 'stairs', mood: 'calm', text: 'Oda still has her half of the thread.', vs: { who: 'toma', mood: 'shock', bg: 'stairs' } }),
      () => insert('thread', 2.2, 'heart'),
      T({ bg: 'stairs', mood: 'hurt', pose: 'down', text: 'I lied to you. On the ferry.' }),
      J({ bg: 'stairs', mood: 'think', text: 'About what?' }),
      T({ bg: 'stairs', mood: 'hurt', text: 'I have taken sixty-one penalties. One was saved. Of course I remember you.' }),
      T({ bg: 'stairs', mood: 'hurt', shot: 'close', text: 'I heard your hand break. Everybody was running to you, and I turned round and walked away.' }),
      T({ bg: 'stairs', mood: 'hurt', shot: 'close', text: 'I have heard it every night since. That is why I learned to touch the ball so quietly.' }),
      J({ bg: 'stairs', mood: 'hurt', shot: 'close', kind: 'think', text: 'I had wanted him to remember for a year and a half. I thought it would feel better than this.' }),
      J({ bg: 'stairs', mood: 'hurt', text: 'You should have come over.' }),
      T({ bg: 'stairs', mood: 'hurt', text: 'Yes.' }),
      J({ bg: 'stairs', mood: 'focus', text: 'Play properly, next month.' }),
      T({ bg: 'stairs', mood: 'focus', text: 'I do not know any other way.' }),
    ]); goAboard() }],
  ]
  const echoWords = () => { /* the terrace finds its voice again */ for (const [i, t] of ['HOSHIMA!', 'GO!', 'YUI!', 'HOSHIMA!'].entries()) setTimeout(() => echoWord(t, V(i % 2 ? 11 : -11, 3, -8 + i * 2.4), { d: 1.6 }), i * 220) }
  score.g = from > 4 ? 2 : from > 3 ? 1 : 0; score.i = from > 6 ? 3 : from > 5 ? 2 : from > 1 ? 1 : 0
  await runParts(parts, from, onPart); hush(false); G.scale = 1
}
