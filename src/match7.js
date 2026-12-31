// Mission 7: The Breakwater. Always finishes Kamome 1, Nagihama 1. Script: docs/SCRIPT.md
import { G, wait } from './engine.js'
import { insert, caption } from './stage.js'
import { retry, score, setMatch, attack, celebrate, goAboard, bark, touch, shoot, V } from './moments.js'
import { voices, lineBlock } from './fogplay.js'
import { sfx, music } from './audio.js'
import { cheer, setPlace, setLight } from './world.js'
import { setFog } from './weather.js'
import { scene, runParts, as, J, O, H, S } from './scene.js'
import { NAGIHAMA } from './match3.js'

const N = Math.PI, K = as('riku'), R = as('sora'), C = as('shiomi')
export const NAGIHAMA_AWAY = { ...NAGIHAMA, place: 'breakwater' }

export async function playMatch7(A, ball, from = 0, onPart) {
  setMatch(NAGIHAMA_AWAY)
  const formation = () => {
    setPlace('breakwater'); ['jun', 'oda', 'minato', 'hayate', 'sora', ...NAGIHAMA.squad].forEach((i) => A[i].show(true))
    A.jun.place(0, 7, N); A.oda.place(6, 3, N); A.minato.place(-5, 13, N); A.hayate.place(5, 14, N); A.sora.place(0, 21, N).act('ready')
    A.nao.place(-3, 1.6, 0); A.sumi.place(2.6, -4, 0); A.daichi.place(-3.4, -11, 0); A.haru.place(4, -12, 0); A.yuto.place(0, -21.4, 0).act('ready')
    ball.place(0, 0.115, 0)
  }
  /** The teammate runs on with the ball and gives it back further up the pitch. */
  const giveBack = async (who, to, text) => {
    const a = A[who]; bark(who, 'focus', text, 1.5); a.go(a.pos.x * 0.8, a.pos.z - 2.6, 5.5).then(() => a.stop()); await wait(0.55)
    A.jun.place(to[0] - 2.2, to[1] + 2.6, N); A.jun.run(to[0], to[1], 6); a.face(V(...to)).act('kick'); sfx.kick(); await ball.pass(V(to[0], 0.115, to[1] - 0.4), 0.8); sfx.touch()
  }
  const parts = [
    ['The biscuit tin', async () => { goAboard(); await scene('talk', [
      () => caption("July. Oda's kitchen."),
      J({ bg: 'kitchen', mood: 'think', text: 'I saw Toma Kagari here. At the empty house by the pier.' }),
      O({ bg: 'kitchen', mood: 'calm', text: 'That is the Hamada house. They left when I was small.' }),
      J({ bg: 'kitchen', mood: 'think', text: 'He has a red thread on his wrist. The captain says it is from Kamome.' }),
      O({ bg: 'kitchen', mood: 'shock', shot: 'close', text: '...' }),
      () => insert('tin', 2.6, 'heart'),
      O({ bg: 'kitchen', mood: 'hurt', text: 'There was a boy. I was five. My mother told me to hold on tight.' }),
      O({ bg: 'kitchen', mood: 'hurt', shot: 'close', text: 'I held on until it broke. I remember that he did not wave.' }),
      J({ bg: 'kitchen', mood: 'shock', text: 'Toma Hamada.' }),
      O({ bg: 'kitchen', mood: 'hurt', pose: 'down', text: 'I called him Tomi. I cried for a week, and then I forgot his face.' }),
      K({ bg: 'kitchen', mood: 'think', side: 'l', text: 'So the best player in the league is from here?' }),
      O({ bg: 'kitchen', mood: 'calm', text: 'Yes.' }),
      K({ bg: 'kitchen', mood: 'cold', side: 'l', text: 'And he is beating us?' }),
      O({ bg: 'kitchen', mood: 'cold', text: 'Yes, Riku.' }),
    ]) }],
    ['Into the fog', async () => { formation(); await scene('talk', [
      () => caption('The end of the breakwater. Nobody can see past ten metres.'),
      S({ bg: 'goal', mood: 'shock', text: 'I cannot see the wall. Where is my wall?' }),
      H({ bg: 'left', mood: 'joy', pose: 'shrug', text: 'There is no wall! It is the sea!' }),
      S({ bg: 'goal', mood: 'hurt', shot: 'close', text: 'I do not like this.' }),
      J({ bg: 'own', mood: 'focus', pose: 'point', text: 'We play here every week. Everybody talk. If you have the ball, say so. If you are free, say so.' }),
      O({ bg: 'left', mood: 'smile', text: 'Listen to you. Telling people to talk.', vs: { who: 'jun', mood: 'calm', bg: 'own' } }),
      () => sfx.whistle(),
    ]) }],
    ['Live: out of the fog', async () => {
      score.min = 9; score.g = score.i = 0; music('tense'); formation()
      A.jun.place(-1, 4, 0); A.nao.place(3, 3, 0); A.sumi.place(-5, 2, 0); A.minato.place(-2, 13, N); A.hayate.place(4, 14, N); A.oda.place(6, -1, 0); ball.give(A.nao)
      await attack({ task: 'They are coming. Where is the ball?', gap: 2, script: async (P) => {
        await P.carry(A.nao, 5.5, 7, 5); P.bark('hayate', 'tense', 'Who has it? I cannot see!', 1.7); A.sumi.run(-4, 10, 6)
        await P.pass(A.nao, A.sumi, -4.2, 10.8, 1); P.beaten(A.minato, -1, 12.4, 5); await P.wait(0.25)
        await P.shoot(A.sumi, 1.8, 1.3, 0.75, 1); P.bark('sumi', 'joy', 'Did it go in? Somebody tell me!', 2); await P.wait(1.6)
      } })
    }],
    ['Play: voices', async () => {
      score.min = 21; score.g = 0; score.i = 1; music('match')
      const step = async (o) => { let who; await retry(async () => { formation(); const r = await voices(o); who = r.who; return r.ok }); return who }
      await step({ jun: [0, 11], task: 'Point at a teammate who is really free', list: [{ who: 'minato', at: [-4.6, 3.5], text: 'Here. I am here.' }, { who: 'hayate', at: [4.8, 3], text: 'Give it to me! I am very free!', covered: 'nao' }] })
      await giveBack('minato', [-1.5, 3], 'Back to you.')
      await step({ jun: [-1.5, 3], task: 'Who has only one pair of feet?', list: [{ who: 'minato', at: [-8.4, -4.5], text: 'Here again.', covered: 'sumi' }, { who: 'oda', at: [-2.4, -7], text: 'Jun! Behind them!', covered: 'daichi' }, { who: 'hayate', at: [4.8, -4], text: 'Now I am really free!' }] })
      await giveBack('hayate', [2, -5], 'You see? Free!')
      await step({ jun: [2, -5], task: 'Listen once more', list: [{ who: 'hayate', at: [6.6, -11.5], text: 'Me again! Me!', covered: 'haru' }, { who: 'oda', at: [-2.6, -12], text: 'Jun. Go.' }] })
    }],
    ['Play: only sound', async () => {
      score.min = 24; score.g = 0; score.i = 1; music('awake')
      await retry(async () => {
        score.g = 0; formation(); A.oda.place(-6, -11, N); A.jun.place(1.5, -7.5, N); ball.place(-6, 0.115, -11); A.daichi.place(-8, -8, 0); A.haru.place(8, -10, 0)
        if (!(await touch({ from: V(-6.5, 0.5, -14), time: 2.1, need: 0.24, perfect: 0.16, blind: true, task: 'No ring. Tap, tap, tap, then press Space' })).ok) return false
        setFog(['#f5d791', 6, 30]) // the fog thins by the red light, so his feet can be seen
        return (await shoot({ limit: 6.5, task: 'Shoot to the side Yuto is not leaning' })).ok
      })
      await celebrate(2.8, 'jun', ['oda', 'joy', 'You did not even look for it!'])
    }],
    ['Play: on the line', async () => {
      score.min = 40; score.g = 1; score.i = 1; music('clash')
      await retry(async () => {
        formation(); A.sora.place(2.6, 18.6, 0); A.sora.act('slump'); A.minato.place(-5, 14, N); A.hayate.place(6, 13, N); A.nao.place(3, 9, 0)
        return (await lineBlock({ who: 'nao', from: [2.5, 9.5], to: [-1.5], task: 'Sora is beaten. Put your body in the way' })).ok
      })
      sfx.whistle(3)
      await scene('tense', [
        S({ bg: 'goal', mood: 'snap', pose: 'point', text: 'Hand! That was his hand!' }),
        C({ bg: 'centre', mood: 'calm', pose: 'point', text: 'It came off his chest first. Play on!' }),
        J({ bg: 'own', mood: 'shock', shot: 'close', kind: 'think', text: 'It hit my hand. It did not hurt. I had not checked for a year.' }),
      ])
    }],
    ['After the match', async () => { score.g = score.i = 1; formation(); cheer(1); await scene('title', [
      R({ bg: 'own', mood: 'calm', text: 'Can you teach me? Properly. Not from the videos.' }),
      J({ bg: 'own', mood: 'think', text: 'I am not a good example.', vs: { who: 'sora', mood: 'calm', bg: 'left' } }),
      R({ bg: 'own', mood: 'focus', shot: 'close', text: 'You were frightened and you did it anyway. I want to learn that part.' }),
      J({ bg: 'own', mood: 'smile', text: 'Tomorrow. Six o\'clock. Bring tape.' }),
    ]) }],
    ['The captain knows', async () => { goAboard(); setLight('gold'); await scene('title', [
      () => caption('The ferry, after everyone has gone home.'),
      J({ bg: 'stern', mood: 'cold', text: 'You knew Toma was from here.' }),
      C({ bg: 'stern', mood: 'hurt', text: 'I carried him. He sat on a box of oranges and did not say one word.' }),
      () => insert('oranges', 2.4),
      C({ bg: 'stern', mood: 'hurt', text: 'His father had died. His mother had no work. Tetsuura gave them a house.' }),
      O({ bg: 'left', mood: 'angry', text: 'Why did you not tell us?', vs: { who: 'shiomi', mood: 'hurt', bg: 'stern' } }),
      C({ bg: 'stern', mood: 'hurt', shot: 'close', text: 'He asked me not to. He was six. I gave him my word.' }),
    ]) }],
  ]
  score.g = from > 4 ? 1 : 0; score.i = from > 2 ? 1 : 0
  await runParts(parts, from, onPart); G.scale = 1
}
