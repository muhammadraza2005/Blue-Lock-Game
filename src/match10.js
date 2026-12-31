// Mission 10: Second Wind. Always finishes Kamome 3, Tetsuura 2. Script: docs/SCRIPT.md
import { G, wait } from './engine.js'
import { insert, caption } from './stage.js'
import { retry, score, setMatch, attack, mateScores, touch, shoot, celebrate, goAboard, theCall, cutTo, clearHud, bark, V } from './moments.js'
import { undertow } from './moves.js'
import { highTide } from './tide.js'
import { goalie, faceShot } from './keeper.js'
import { sfx, music } from './audio.js'
import { cheer, setPlace, setLight } from './world.js'
import { scene, runParts, as, J, O, T, W, H } from './scene.js'
import { TETSUURA } from './match1.js'

const N = Math.PI, K = as('riku'), R = as('sora'), C = as('shiomi'), Gou = as('gou'), Y = as('yui'), Mum = (o) => ({ who: 'nurse', name: 'Oda\'s mother', ...o })
export const TETSUURA_STORM = { ...TETSUURA, place: 'storm' }

export async function playMatch10(A, ball, from = 0, onPart) {
  setMatch(TETSUURA_STORM)
  const formation = () => {
    setPlace('storm'); ['jun', 'oda', 'minato', 'hayate', 'sora', ...TETSUURA.squad].forEach((i) => A[i].show(true))
    A.jun.place(0, 7, N); A.oda.place(7.5, 3, N); A.minato.place(-6, 13, N); A.hayate.place(5, 14, N); A.sora.place(0, 21, N).act('ready')
    A.toma.place(-3.5, 1.5, 0); A.kuroda.place(-3, -9, 0); A.reiji.place(3.4, -12, 0); A.shun.place(9, -5, 0); A.gou.place(0, -21.4, 0).act('ready')
    ball.place(0, 0.115, 0)
  }
  const parts = [
    ['The harbour', async () => { goAboard(); setLight('sunset'); await scene('tense', [
      () => caption('October. The last day of the Salt League.'),
      () => insert('chalk', 3),
      K({ bg: 'chalk', mood: 'think', side: 'l', lx: 66, text: 'If we lose, we are last. If we draw, we are fifth. That is one boat a month. If we win, we are fourth. That is two.' }),
      O({ bg: 'chalk', mood: 'think', text: 'And if we draw or win, who is last?' }),
      K({ bg: 'chalk', mood: 'cold', side: 'l', lx: 66, text: 'Tatejima.' }),
      J({ bg: 'harbourwall', mood: 'hurt', shot: 'close', kind: 'think', text: 'Wataru told me his father does not sleep.' }),
      Mum({ bg: 'chalk', mood: 'hurt', text: 'One boat a month is not enough for him. I am sorry. You should know that before you go.' }),
      K({ bg: 'chalk', mood: 'focus', side: 'l', lx: 66, text: 'So win. It is not complicated.' }),
    ]) }],
    ['The deck', async () => { formation(); await scene('tense', [
      C({ bg: 'centre', mood: 'focus', pose: 'point', text: 'Five players each. If the ball hits the rail, you keep playing. If a wave comes over, hold on to something.' }),
      T({ bg: 'goal', mood: 'cold', text: 'Which one of you is the striker?', vs: { who: 'jun', mood: 'focus', bg: 'own' } }),
      J({ bg: 'own', mood: 'focus', text: 'You know which one.', vs: { who: 'toma', mood: 'cold', bg: 'goal' } }),
      T({ bg: 'goal', mood: 'focus', shot: 'close', text: 'Yes. I do.' }),
      O({ bg: 'left', mood: 'hurt', shot: 'wide', pose: 'thread', text: '...' }),
      () => insert('thread', 2, 'heart'),
      T({ bg: 'goal', mood: 'shock', shot: 'close', text: '...' }),
      () => { sfx.whistle() },
    ]) }],
    ['Live: the same goal', async () => {
      score.min = 3; score.g = score.i = 0; music('storm'); formation()
      A.jun.place(-3, 6, 0); A.toma.place(-6, 1, 0); A.hayate.place(-6, 9.5, N); A.minato.place(2, 14, N); ball.give(A.toma)
      await attack({ task: 'Toma has it. Stay close to him', gap: 1.05, script: async (P) => {
        await P.carry(A.toma, -9, 6.5, 6.6); P.beaten(A.hayate, -8.6, 9.4, 5); await P.rail(A.toma, -13, 11, -8, 14, 1)
        P.beaten(A.minato, -3.8, 16.2, 8); await P.carry(A.toma, -4.4, 16, 6.4); await P.shoot(A.toma, 1.75, 0.6, 0.62, -1)
        P.bark('hayate', 'angry', 'The same goal! He did the same goal!', 1.7); await P.wait(1.5); P.bark('jun', 'focus', 'Then we know how it goes. Again!', 1.7); await P.wait(1.4)
      } })
    }],
    ['Play: Dead Touch', async () => {
      score.min = 11; score.g = 0; score.i = 1; music('awake')
      await retry(async () => {
        score.g = 0; formation(); A.jun.place(-1.5, -9, N); A.oda.place(9, -2, N); A.kuroda.place(-3.4, -14, 0); A.reiji.place(3.4, -13.4, 0)
        if (!(await touch({ from: V(9, 0.6, -3), curl: 3, time: 1.3, need: 0.12, perfect: 0.12, slow: 0.62, awakened: true, task: 'Dead Touch, on a deck that moves', chasers: [A.kuroda, A.reiji] })).ok) return false
        A.kuroda.act('slide').run(-9, -7, 11); A.reiji.act('slide').run(8, -6, 11); sfx.slide()
        return (await shoot({ eye: true, feints: 2, limit: 12, task: 'Gou will pretend twice. Wait for the third', talk: [[0.7, 'cold', 'Nine months I have waited for this.']] })).ok
      })
      await celebrate(2.2, 'jun', ['gou', 'cold', 'I still did not hear it.'])
    }],
    ['Live: from far out', async () => {
      score.min = 19; score.g = score.i = 1; music('storm'); formation()
      A.jun.place(2, 4, 0); A.toma.place(-2, -2, 0); A.shun.place(6, -1, 0); A.minato.place(-2, 13, N); A.hayate.place(4, 12.5, N); ball.give(A.shun)
      await attack({ task: 'Do not let him turn', gap: 1.4, script: async (P) => {
        await P.pass(A.shun, A.toma, -0.6, 3.2, 0.8); A.toma.stop(); music(null); P.slow(0.3); P.word('. . .', V(-0.6, 1.2, 3.2), { d: 1 }); await P.wait(0.25); ball.place(-0.2, 0.115, 4); ball.give(A.toma); P.word('. . .', V(-0.2, 1.2, 4), { d: 1 }); await P.wait(0.25); P.slow(1); music('storm')
        P.beaten(A.hayate, 1, 7); await P.carry(A.toma, -0.8, 5.6, 6); await P.shoot(A.toma, 2.1, 1.95, 0.95, 1)
        P.bark('sora', 'shock', 'I touched it. Jun, I touched it!', 1.8); await P.wait(1.6); P.bark('jun', 'focus', 'I saw. Next time you will hold it.', 1.8); await P.wait(1.5)
      } })
    }],
    ['Play: Undertow and High Tide', async () => {
      score.min = 30; score.g = 1; score.i = 2; music('storm')
      await retry(async () => {
        formation(); A.jun.place(1, 1, N); A.kuroda.place(-0.4, -1, 0); A.reiji.place(2.2, -1.4, 0); A.oda.place(9.5, 2, N); A.minato.place(-1, 7, N); A.shun.place(-11, 4, 0); A.toma.place(-6, -4, 0); A.hayate.place(6, 14, N)
        return (await undertow({ hunters: ['kuroda', 'reiji'], holder: 'oda', mate: 'minato', label: 'Minato', lane: { x: -1.5, to: -14 }, need: 6, limit: 18, task: 'Kuroda and Reiji follow you. Take them away' })).ok
      })
      A.minato.run(-1.5, -9, 7); await wait(0.5)
      await retry(async () => {
        score.g = 1; formation(); A.kuroda.place(10, 1, 0); A.reiji.place(9, -2, 0); A.minato.place(-3, -13, N); A.shun.place(-6, -15.5, 0); A.oda.place(9.6, 4, N); A.toma.place(-9, -2, 0)
        return (await highTide({ jun: [1, -3], laps: 4, runs: [{ who: 'hayate', from: [6.6, -2], to: [3, -10.6], speed: 4.6 }], task: 'The storm covers every step but one. Pass to Hayate' })).ok
      })
      bark('hayate', 'tense', 'I am late! I am late!', 1.5)
      await mateScores({ who: 'hayate', from: 'hayate', to: [2.8, -11.4], T: 0.25, carry: [2.2, -14.6], at: [-1.8, 0.8], text: 'Hayate gets there late, and late is right' })
      await celebrate(2.5, 'hayate', ['oda', 'joy', 'You were perfect!'])
    }],
    ['Live: the foul', async () => {
      score.min = 40; score.g = score.i = 2; music('clash'); formation()
      A.jun.place(1, 7, 0); A.toma.place(-2, 4, 0); A.hayate.place(2.6, 14.5, N); A.minato.place(-3, 11, N); ball.give(A.toma)
      await attack({ task: 'The last minute. Stay with Toma', gap: 1.3, script: async (P) => {
        await P.carry(A.toma, -3.4, 8, 6.6); P.beaten(A.minato, -3.6, 11); await P.carry(A.toma, 0.4, 13.4, 7); A.hayate.run(0.6, 15.4, 8); wait(0.16).then(() => { A.hayate.act('slide'); sfx.slide() })
        await P.carry(A.toma, 0.3, 15.6, 6.4); A.toma.stop(); A.toma.act('slump'); sfx.save(); ball.owner = null; ball.roll(V(1.5, 1, 2)); sfx.whistle(1); P.slow(0.5); await P.wait(1.1); P.slow(1)
      } })
      music('wind'); await scene('tense', [
        H({ bg: 'own', mood: 'hurt', pose: 'slump', text: 'No. No, no. That was me. I am sorry.' }),
        J({ bg: 'own', mood: 'calm', text: 'It is one kick, Hayate.', vs: { who: 'hayate', mood: 'hurt', bg: 'left' } }),
        R({ bg: 'own', mood: 'focus', text: 'Any player can wear them. That is the old rule.' }),
        J({ bg: 'own', mood: 'shock', text: 'You are a better keeper than I am now.', vs: { who: 'sora', mood: 'focus', bg: 'left' } }),
        R({ bg: 'own', mood: 'focus', shot: 'close', text: 'Yes. But this one is yours.' }),
      ])
    }],
    ['The same penalty', async () => {
      score.g = score.i = 2; formation(); A.sora.place(6, 19, N); music('wind')
      const cut = async (...a) => { if (!G.skip) await cutTo(...a) }
      await cut(true, 1.5); await cut(false, 1.5)
      await scene('wind', [J({ bg: 'own', mood: 'think', shot: 'close', kind: 'think', text: 'The same rain. The same run-up. The same thread.' })])
      await cut(true, 1.3, true); await cut(false, 1.3, true)
      await scene('wind', [
        J({ bg: 'own', mood: 'tense', shot: 'close', kind: 'think', text: 'He will shoot at my bad hand. It is the right place to shoot. I would.' }),
        T({ bg: 'centre', mood: 'focus', text: 'I am going to hit it properly.' }),
        J({ bg: 'own', mood: 'focus', text: 'I know. Thank you.', vs: { who: 'toma', mood: 'focus', bg: 'centre' } }),
      ])
    }],
    ['Play: the save', async () => {
      score.min = 40; score.g = score.i = 2; music('wind')
      await retry(async () => {
        formation(); A.sora.place(7, 17, N); A.hayate.place(5, 6, N); A.minato.place(-5, 6, N); A.oda.place(8, 3, N); A.kuroda.place(-7, 7, 0); A.reiji.place(7, 8, 0); A.shun.place(-3, 4, 0)
        const g = goalie('Hold F to keep your hand there', [['Mouse', 'Move your gloves'], ['Hold F', 'Keep your hand there']]), a = A.toma
        ball.place(0, 0.115, 10.7); a.place(1.5, 7, 0); sfx.heart(); await wait(1.2, true); sfx.heart(); await wait(0.8, true); await a.go(0.4, 10, 4.4)
        const ok = await faceShot(g, { who: 'toma', to: [-1.6, 0.85], T: 0.95, slow: 0.36, hold: true }); g.end(); return ok
      })
    }],
    ['Play: one voice', async () => {
      score.min = 40; score.g = score.i = 2; music(null)
      const drop = () => { formation(); A.jun.place(-0.6, 21.4, N); A.toma.place(0.4, 12, 0); A.kuroda.place(-4, 13, 0); A.reiji.place(4, 13, 0); A.shun.place(0, 9, 0); A.oda.place(9.5, 4, N); A.sora.place(8, 18, N); A.hayate.place(5, 9, N); A.minato.place(-6, 9, N) }
      await retry(async () => { drop(); return (await touch({ from: V(-1.2, 2.6, 17.4), time: 1.15, need: 0.14, perfect: 0.14, slow: 0.6, awakened: true, task: 'It is not over. Stop it dead' })).ok })
      await retry(async () => { drop(); A.toma.show(true); return (await theCall({ defenders: [A.toma, A.shun, A.kuroda], ahead: true, waves: 3, hold: 2.4, task: 'One voice. Point at it and press E' })).ok })
      music('awake'); A.oda.place(9.6, -1, N); A.jun.show(true); for (const i of ['toma', 'kuroda', 'shun', 'reiji']) A[i].stop()
      await mateScores({ who: 'oda', from: 'jun', to: [9, -10], T: 2, carry: [4.6, -16.6], speed: 8, at: [-1.7, 0.7], text: 'Oda is on her own' })
      sfx.whistle(3); clearHud(); music(null); await wait(1.3, true); music('title'); sfx.roar(1); setTimeout(() => sfx.roar(1), 1200); await celebrate(3.6, 'oda', ['oda', 'joy', 'JUN!'])
    }],
    ['The walk', async () => { score.g = 3; score.i = 2; formation(); cheer(2); await scene('title', [
      () => caption('Kamome three, Tetsuura two.'),
      T({ bg: 'own', mood: 'hurt', text: 'How is your hand?', vs: { who: 'jun', mood: 'shock', bg: 'goal' } }),
      J({ bg: 'own', mood: 'calm', pose: 'fist', text: 'It is fine.' }),
      T({ bg: 'own', mood: 'hurt', shot: 'close', text: 'I should have asked last year.' }),
      J({ bg: 'own', mood: 'smile', shot: 'close', text: 'You asked now.' }),
    ]) }],
    ['Twelve crossings', async () => { await scene('talk', [
      () => caption('The captains\' table, below deck.'),
      () => insert('cabin', 2.2),
      C({ bg: 'cabin', mood: 'calm', text: 'Tetsuura, four crossings. Hoshima, three. Iwasaki, two. Kamome, two. Nagihama, one. Tatejima, none.' }),
      W({ bg: 'cabin', mood: 'hurt', pose: 'down', shot: 'close', text: '...' }),
      K({ bg: 'cabin', mood: 'think', side: 'l', text: 'That is twelve.' }),
      C({ bg: 'cabin', mood: 'think', text: 'Yes.' }),
      K({ bg: 'cabin', mood: 'cold', side: 'l', text: 'There are six islands.' }),
      O({ bg: 'cabin', mood: 'focus', text: 'An island can give one away. That is in the rules.', vs: { who: 'jun', mood: 'calm', bg: 'cabin' } }),
      C({ bg: 'cabin', mood: 'shock', text: 'It is. Nobody ever has.' }),
      O({ bg: 'cabin', mood: 'focus', shot: 'close', text: 'Give one of ours to Tatejima.' }),
      W({ bg: 'cabin', mood: 'shout', kind: 'shout', pose: 'yell', text: 'You have two! You need two! Your brother needs two!' }),
      J({ bg: 'cabin', mood: 'calm', text: 'You told me about your knee. We are telling you about the boat.', vs: { who: 'wataru', mood: 'shock', bg: 'cabin' } }),
      T({ bg: 'cabin', mood: 'focus', text: 'Tetsuura gives two. One to Kamome. One to Nagihama.' }),
      Gou({ bg: 'cabin', mood: 'angry', text: 'Toma, you cannot decide that alone.', vs: { who: 'toma', mood: 'focus', bg: 'cabin' } }),
      T({ bg: 'cabin', mood: 'focus', shot: 'close', text: 'Then help me decide it.' }),
      Gou({ bg: 'cabin', mood: 'calm', text: 'Tetsuura gives two.' }),
      Y({ bg: 'cabin', mood: 'think', text: 'Hoshima gives one to Tatejima. That makes two each. It was always going to divide by six. I do not know why I never checked.' }),
      C({ bg: 'cabin', mood: 'smile', shot: 'close', text: 'Two each. I will write it down.' }),
    ]) }],
    ['December', async () => { await scene('title', [
      () => caption('December. The first winter ferry.'),
      () => insert('snow', 3, 'horn'),
      O({ bg: 'snow', mood: 'calm', text: 'You are late, Tomi.' }),
      T({ bg: 'snow', mood: 'hurt', text: 'I did not think anyone would be here.' }),
      () => insert('knot', 3.2, 'heart'),
      O({ bg: 'snow', mood: 'hurt', shot: 'close', text: 'I should have said stay. I was five. I did not know you could say it.' }),
      T({ bg: 'snow', mood: 'cry', shot: 'close', pose: 'down', text: '...' }),
    ]) }],
    ['The last thread', async () => { await scene('title', [
      () => caption('Spring. A mainland team has asked for both of them.'),
      K({ bg: 'harbour', mood: 'cold', side: 'l', text: 'Mistake number fifteen. You packed only one glove.' }),
      J({ bg: 'harbour', mood: 'smile', side: 'r', text: 'I only need one.' }),
      K({ bg: 'harbour', mood: 'think', side: 'l', text: 'When does it break?' }),
      O({ bg: 'harbour', mood: 'smile', text: 'It does not have to. The boat comes back in two weeks.' }),
      () => insert('lastthread', 4, 'horn'),
      J({ bg: 'lastthread', mood: 'calm', shot: 'close', kind: 'think', text: 'I used to listen for the thing that was coming to beat me.' }),
      J({ bg: 'lastthread', mood: 'smile', shot: 'close', kind: 'think', text: 'Now I listen for them.' }),
      () => insert('fin', 5),
    ]); goAboard() }],
  ]
  score.g = from > 9 ? 3 : from > 5 ? 2 : from > 3 ? 1 : 0; score.i = from > 4 ? 2 : from > 2 ? 1 : 0
  await runParts(parts, from, onPart); G.scale = 1
}
