// Mission 3: The Drained Dam. Always finishes Kamome 2, Nagihama 2. Script: docs/SCRIPT.md
import { G, wait } from './engine.js'
import { insert, echo, caption, awakenCard } from './stage.js'
import { speak } from './voice.js'
import { touch, run, shoot, retry, score, setMatch, attack, mateScores, theCall, celebrate, goAboard, bark, V } from './moments.js'
import { sfx, music } from './audio.js'
import { cheer, setPlace, setLight } from './world.js'
import { scene, runParts, J, O, H, M, S } from './scene.js'

const N = Math.PI // facing Nagihama's goal
export const NAGIHAMA = { code: 'NAG', color: '#a5346f', keeper: 'yuto', squad: ['nao', 'sumi', 'daichi', 'haru', 'yuto'], place: 'dam' }

export async function playMatch3(A, ball, from = 0, onPart) {
  setMatch(NAGIHAMA)
  const formation = () => {
    setPlace('dam'); A.jun.show(true); NAGIHAMA.squad.forEach((i) => A[i].show(true))
    A.jun.place(0, 7, N); A.oda.place(7.5, 3, N); A.minato.place(-5, 13, N); A.hayate.place(5, 14, N); A.sora.place(0, 21, N).act('ready')
    A.nao.place(-3, 1.6, 0); A.sumi.place(2.6, -4, 0); A.daichi.place(-3.4, -11, 0); A.haru.place(4, -12, 0); A.yuto.place(0, -21.4, 0).act('ready')
    ball.place(0, 0.115, 0)
  }
  /** Sumi claps, and the wall claps back from somewhere else. */
  const claps = (at) => {
    const s = A.sumi.pos; A.sumi.act('cheer'); sfx.clap(); word('CLAP CLAP', V(s.x, 2.3, s.z))
    wait(0.38).then(() => { sfx.clap(0.7); word('clap clap', V(...at), { faint: true }) })
  }
  let word = () => {}
  const parts = [
    ['The clinic', async () => { goAboard(); setLight('gold'); await scene('talk', [
      () => caption('March. The clinic on Kamome Island, at night.'),
      () => insert('ward', 2.6),
      J({ bg: 'ward', mood: 'think', text: 'You said you were ill. I brought your boots.' }),
      O({ bg: 'ward', mood: 'calm', text: 'I am not ill. My brother is.' }),
      O({ bg: 'ward', mood: 'hurt', pose: 'down', text: 'He cannot breathe well in winter. One box of this lasts two weeks.' }),
      J({ bg: 'ward', mood: 'shock', text: 'And if the ferry stops?' }),
      O({ bg: 'ward', mood: 'hurt', text: 'Then we leave. Or we stay and hope. My mother will not talk about it.' }),
      J({ bg: 'ward', mood: 'hurt', text: 'You never told me.' }),
      O({ bg: 'ward', mood: 'cold', shot: 'close', text: 'You never asked me anything, Jun.' }),
      J({ bg: 'ward', mood: 'hurt', pose: 'down', shot: 'close', kind: 'think', text: 'She was right. I knew how she ran and where she liked the ball. I did not know she had a brother.' }),
    ]) }],
    ['Meeting Sumi', async () => { formation(); await scene('talk', [
      () => caption('Nagihama. The floor of an empty dam.'),
      () => insert('goal', 1.8),
      S({ bg: 'goal', mood: 'smile', pose: 'cheer', kind: 'shout', text: 'Hello, Kamome! Say hello to the wall!' }),
      () => echo('goal', 'Hello!'),
      S({ bg: 'goal', mood: 'smile', text: 'You hear that? We grew up with it. You did not.' }),
      J({ bg: 'own', mood: 'tense', kind: 'think', text: 'I use sound for everything. The ball, the feet, the keeper.' }),
      J({ bg: 'own', mood: 'tense', shot: 'close', kind: 'think', text: 'This is a bad place for me.' }),
      () => sfx.whistle(),
    ]) }],
    ['Play: false rings', async () => {
      score.min = 5; score.i = 0; music('match')
      await retry(async () => {
        score.g = 0; formation(); A.jun.place(-1, 4, N); A.hayate.place(6.5, -5, N); A.sumi.place(1.5, -6, 0); A.daichi.place(-3, -9, 0)
        const r = await touch({ from: V(-8, 0.5, -3), time: 1.6, need: 0.21, echoes: [{ dt: -0.62, x: 17 }, { dt: 0.42, x: -16 }], task: 'Two rings are echoes. Use the one on the ball' })
        if (!r.ok) return false
        return (await run({ defenders: [A.sumi, A.daichi], canShoot: false, mate: { a: A.hayate, label: 'Hayate', after: 0.5 }, task: 'Pass to Hayate when he is free', help: [['WASD', 'Move'], ['Shift', 'Sprint'], ['Space', 'Cut past a tackle'], ['E', 'Pass to Hayate']] })) !== 'lost'
      })
      await mateScores({ who: 'hayate', to: [6, -9], carry: [4.4, -14.5], at: [-1.9, 1.5], falls: true, text: 'Hayate is through' })
      await celebrate(3.6, 'hayate', ['hayate', 'shock', 'I scored? I scored! Which one of those was the real cheer?'])
    }],
    ['Live: Sumi claps', async () => {
      score.min = 17; score.g = 1; score.i = 0; music('match'); formation()
      A.jun.place(-1, 5, 0); A.sumi.place(1, -2, 0); A.nao.place(-6, 2, 0); A.minato.place(4, 12, N); A.hayate.place(6, 9, N); A.oda.place(7, -3, 0); ball.give(A.sumi)
      await attack({ task: 'Sumi has the ball. Stay in front of her', gap: 2.2, script: async (P) => {
        word = P.word
        await P.carry(A.sumi, 1.5, 1.5, 4.4); A.sumi.stop(); claps([-16, 3, -9])
        await P.wait(0.42); P.lure(-14, -10, 1.15); P.bark('jun', 'shock', 'Behind me?', 1.3)
        await P.wait(0.42); A.sumi.pose = null
        await P.pass(A.sumi, A.nao, -3.4, 11.5, 0.95); P.bark('oda', 'shout', 'Jun! The other way!', 2)
        P.beaten(A.minato, -1.4, 14.6, 7)
        await P.carry(A.nao, -3.2, 16.2, 7); await P.shoot(A.nao, 1.8, 0.7, 0.55, -1)
      } })
    }],
    ['Live: nobody goes', async () => {
      score.min = 28; score.g = 1; score.i = 1; music('clash'); formation()
      A.jun.place(3, 3, 0); A.sumi.place(-3, 0, 0); A.nao.place(4, 7, 0); A.minato.place(-3.4, 14, N); A.hayate.place(3.2, 14.4, N); A.oda.place(8, -2, 0); ball.give(A.sumi)
      await attack({ task: 'Get back and help them', gap: 2.3, script: async (P) => {
        word = P.word
        await P.carry(A.sumi, -2.4, 3.4, 4.6); A.sumi.stop(); claps([16, 3, 6]); await P.wait(0.7); A.sumi.pose = null
        A.sumi.act('kick'); sfx.kick(); await ball.kick(V(0.2, 0.2, 13.6), 1.15); ball.roll(V(0, 1.4, 0.8))
        const mine = (a, d, o) => { const q = a.pos; P.word('Mine!', V(q.x, 2.4, q.z), { d: 1.7, ...o }); if (d && !speak(a.id, 'Mine!', { pan: d, over: true })) sfx.call(d) }
        A.minato.run(-1.9, 14, 4); A.hayate.run(2.2, 14.2, 4); mine(A.minato, -0.5); await P.wait(0.22); mine(A.hayate, 0.5)
        await P.wait(0.3); speak('minato', 'Mine!', { pan: -0.9, far: 0.6, over: true }) || sfx.call(-0.9, true); P.word('mine!', V(-17, 3.4, 12), { faint: true, d: 1.4 }); await P.wait(0.18); speak('hayate', 'Mine!', { pan: 0.9, far: 0.6, over: true }) || sfx.call(0.9, true); P.word('mine!', V(17, 3.4, 15), { faint: true, d: 1.4 })
        A.minato.stop(); A.hayate.stop(); A.nao.go(0.3, 13.2, 7)
        await P.wait(0.95); const b = ball.pos; await A.nao.go(b.x, b.z - 0.5, 7); sfx.touch()
        P.bark('minato', 'shock', 'I thought you had it!', 1.9); A.sora.run(1.2, 19.5, 3); await P.walkIn(A.nao, -1.3)
      } })
    }],
    ['The argument', async () => { score.g = 1; score.i = 2; formation(); await scene('clash', [
      M({ mood: 'snap', pose: 'accuse', kind: 'shout', side: 'l', text: 'I called it!', vs: { who: 'hayate', mood: 'angry', pose: 'rage' } }),
      H({ mood: 'shout', pose: 'yell', kind: 'shout', side: 'r', text: 'I called it! The wall called it too!', vs: { who: 'minato', mood: 'angry', pose: 'rage' } }),
      J({ mood: 'shout', pose: 'rage', kind: 'shout', shot: 'mid', bg: 'own', text: 'Stop shouting, all of you! I cannot hear anything!' }),
      () => { music('tense') },
      O({ mood: 'angry', bg: 'left', text: 'Then stop trying to hear everything. Listen for me.', vs: { who: 'jun', mood: 'angry', pose: 'down', bg: 'own' } }),
      J({ mood: 'snap', bg: 'own', text: 'There are ten people shouting in here.', vs: { who: 'oda', mood: 'cold', bg: 'left' } }),
      O({ mood: 'calm', bg: 'left', shot: 'close', text: 'And you have heard me every night for two months. You know my voice.' }),
      J({ mood: 'think', bg: 'own', kind: 'think', text: 'The wall can only copy her after she has shouted.' }),
      J({ mood: 'focus', bg: 'own', shot: 'close', kind: 'think', text: 'So the first voice is always the real one.' }),
      () => awakenCard({ art: 'call', title: 'The<br>Call', text: 'Oda shouts first and the echoes come after her. Point the mouse at her voice and press E. You do not need to look.' }),
    ]) }],
    ['Play: The Call', async () => {
      score.min = 33; score.i = 2; music('awake'); let r
      await retry(async () => { score.g = 1; formation(); A.jun.place(0, -7, 0); A.nao.place(-8, 6, 0); A.oda.place(4, -14, N); r = await theCall({ defenders: [A.sumi, A.daichi], task: 'Which voice is Oda? She shouts first' }); return r.ok })
      A.jun.place(0, -7, 0); A.oda.place(r.side * 5.4, -7, N); A.haru.place(-r.side * 3, -14, 0); A.haru.run(r.side * 1.5, -14, 5)
      await mateScores({ who: 'oda', to: [r.side * 3.6, -13.6], at: [-r.side * 1.8, 1.2], T: 0.8, text: 'Oda, first time' })
      await celebrate(2.7, 'oda', ['oda', 'shout', 'You did not even look!']); bark('jun', 'calm', 'You told me not to.', 1.9); await wait(2, true)
    }],
    ['Play: the last minute', async () => {
      score.min = 40; score.g = 2; score.i = 2; music('awake'); let r
      await retry(async () => {
        formation(); A.jun.place(-2, 6, N); A.oda.place(7, -13, N); A.sumi.place(0, -14, 0); A.haru.place(-1, -3, 0); A.daichi.place(3, -9, 0)
        if (await run({ defenders: [A.haru], canShoot: false, until: -5, task: 'Last minute. Run at them', help: [['WASD', 'Move'], ['Shift', 'Sprint'], ['Space', 'Cut past a tackle']] }) === 'lost') return false
        r = await theCall({ defenders: [A.haru, A.daichi], hard: true, hold: 1.7, task: 'The echoes are louder now. Oda shouts first' }); return r.ok
      })
      await retry(async () => {
        A.jun.place(0, -8, N); A.oda.place(r.side * 6, -9, N); A.sumi.place(-r.side * 3, -16, 0); A.haru.place(-3, -4, 0); A.daichi.place(3, -5, 0); A.yuto.place(0, -21.4, 0)
        if (!(await touch({ from: V(r.side * 6, 0.3, -10), time: 1.05, need: 0.2, task: 'She passes it back. Take it down' })).ok) return false
        return (await shoot({ block: 'sumi', limit: 6, task: 'Shoot! Aim, hold F, release in the yellow' })).ok
      })
      bark('sumi', 'tense', 'My nose!', 2); sfx.whistle(3); await wait(2, true)
    }],
    ['After the match', async () => { score.g = 2; score.i = 2; formation(); setLight('sunset'); cheer(1); await scene('talk', [
      S({ mood: 'hurt', pose: 'chest', bg: 'goal', text: 'My nose is broken. Is it broken?' }),
      O({ mood: 'calm', bg: 'centre', text: 'No, it is only big.' }),
      S({ mood: 'snap', pose: 'accuse', bg: 'goal', text: 'You two are annoying. Are you brother and sister?' }),
      J({ mood: 'shock', pose: 'back', kind: 'shout', side: 'l', bg: 'own', text: 'No!', vs: { who: 'oda', mood: 'shock', pose: 'back', bg: 'left' } }),
      S({ mood: 'think', pose: 'shrug', bg: 'goal', text: 'One point each, then. We needed three.' }),
      J({ mood: 'hurt', bg: 'own', text: 'So did we.' }),
    ]) }],
    ['The ferry home', async () => {
      goAboard(); setLight('sunset'); A.jun.place(1, 14, 0); A.oda.place(-2, 15, 0); A.hayate.place(4, 11, 2); A.minato.place(-5, 9, 1); A.sora.place(-7, 12, 0); ball.place(-3, 0.115, 9)
      await scene('title', [
        () => caption('The ferry home.'),
        J({ mood: 'think', bg: 'stern', text: 'What is he like? Your brother.' }),
        O({ mood: 'smile', bg: 'stern', text: 'He is eight. He thinks he is my manager.' }),
        J({ mood: 'calm', bg: 'stern', shot: 'close', text: 'Can I meet him?' }),
        O({ mood: 'smile', bg: 'stern', shot: 'close', text: 'He has a list of your mistakes. Bring a pen.' }),
        () => sfx.horn(),
      ]); setLight('day')
    }],
  ]
  if (from) { score.g = from > 6 ? 2 : from > 2 ? 1 : 0; score.i = from > 4 ? 2 : from > 3 ? 1 : 0 } else score.g = score.i = 0
  await runParts(parts, from, onPart)
}
