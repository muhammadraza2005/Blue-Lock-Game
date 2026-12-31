// Mission 1: Ferry Deck. Always finishes Kamome 1, Tetsuura 3. Story plan: docs/STORY.md
import { G, view, scene as ferry } from './engine.js'
import { say, insert, caption, awakenCard, closeStage } from './stage.js'
import { touch, run, shoot, retry, clearHud, score, setActors, attack, odaHitsPost, celebrate, penalty, bark, V } from './moments.js'
import { sfx, music } from './audio.js'
import { cheer, setLight } from './world.js'

async function scene(track, lines) {
  clearHud(); if (track) music(track); G.skip = false; G.scale = 1
  for (const l of lines) await (typeof l === 'function' ? l() : say(l))
  G.skip = false; closeStage()
}
const N = Math.PI // facing Tetsuura's goal

export async function playMatch(A, ball, from = 0) {
  setActors(A, ball)
  const formation = () => {
    A.jun.show(true)
    A.jun.place(0, 7, N); A.oda.place(7.5, 3, N); A.minato.place(-6, 13, N); A.hayate.place(5, 14, N); A.sora.place(0, 21, N).act('ready')
    A.toma.place(-3.5, 1.5, 0); A.kuroda.place(-3, -9, 0); A.reiji.place(3.4, -12, 0); A.shun.place(9, -5, 0); A.gou.place(0, -21.4, 0).act('ready')
    ball.place(0, 0.115, 0)
  }
  const J = (o) => ({ who: 'jun', ...o }), O = (o) => ({ who: 'oda', ...o }), T = (o) => ({ who: 'toma', ...o })

  const steps = [
    // 0 ---------- flashback: the penalty ----------
    async () => {
      score.g = score.i = 0; setLight('day'); formation()
      await scene('tense', [() => caption('Last February. A school match on the mainland.')])
      await retry(penalty)
      view.scene = ferry
      await scene('tense', [
        J({ bg: 'clinic', mood: 'hurt', pose: 'down', kind: 'think', text: 'I saved it. My hand broke in three places.' }),
        J({ bg: 'clinic', mood: 'hurt', pose: 'fist', shot: 'close', kind: 'think', text: 'The doctor said I could play again, but not in goal.' }),
        J({ bg: 'clinic', mood: 'angry', pose: 'down', kind: 'think', text: 'The school gave my place to another keeper the same week.' }),
      ])
    },
    // 1 ---------- home ----------
    async () => { await scene('talk', [
      () => caption('Eleven months later. Kamome Island.'),
      () => insert('harbour', 1.8, 'horn'),
      O({ bg: 'harbour', mood: 'calm', pose: 'wave', text: 'Jun! Over here. I thought you would miss the boat.' }),
      J({ bg: 'harbour', mood: 'think', text: 'Oda, why are all the shops closed?' }),
      O({ bg: 'harbour', mood: 'hurt', pose: 'down', text: 'People are leaving. We came last in the Salt League again.' }),
      O({ bg: 'map', mood: 'think', shot: 'wide', x: 84, lx: 40, ly: 86, text: 'One ferry serves six islands. The league decides who it visits in winter.' }),
      O({ bg: 'map', mood: 'angry', shot: 'wide', x: 84, lx: 40, ly: 86, text: 'If we finish last this year, it stops coming to Kamome.' }),
      J({ bg: 'harbour', mood: 'shock', text: 'What about the clinic? The medicine comes on that boat.' }),
      O({ bg: 'harbour', mood: 'think', pose: 'shirt', shot: 'wide', text: 'That is why we need a striker. Number 12 is free.' }),
      J({ bg: 'harbour', mood: 'hurt', pose: 'fist', text: 'I am a goalkeeper, Oda. I have never scored a goal.' }),
      O({ bg: 'harbour', mood: 'calm', pose: 'shirt', shot: 'close', text: 'You know what keepers hate. Use that.' }),
    ]) },
    // 2 ---------- the ferry deck, and the thread ----------
    async () => { formation(); await scene('talk', [
      { who: 'shiomi', bg: 'centre', mood: 'calm', pose: 'point', text: 'Five players each. If the ball hits the rail, you keep playing.' },
      { who: 'shiomi', bg: 'centre', mood: 'think', pose: 'stand', text: 'The team that loses unloads the ferry. All forty crates.' },
      O({ bg: 'left', mood: 'tense', shot: 'mid', text: 'That is Toma Kagari. Tetsuura have not lost since he joined them.' }),
      T({ bg: 'goal', mood: 'bored', pose: 'stand', text: 'Which one of you is the new striker?' }),
      () => insert('thread', 1.7, 'heart'),
      J({ mood: 'shock', shot: 'close', kind: 'think', bg: 'centre', text: 'A red thread on his wrist. The boy who took that penalty wore one.' }),
      T({ bg: 'goal', mood: 'bored', text: 'Why are you staring? Have we met?', vs: { who: 'jun', mood: 'angry', pose: 'down', bg: 'own' } }),
      J({ mood: 'angry', pose: 'rage', shot: 'mid', bg: 'own', text: 'You will remember me by the end of this.', vs: { who: 'toma', mood: 'cold', bg: 'goal' } }),
    ]) },
    // 3 ---------- play: get a shot away ----------
    async () => { score.min = 4; music('match'); sfx.whistle(); await retry(async () => {
      formation()
      const r = await touch({ from: V(7.5, 0.4, 2), time: 1.4, need: 0.26, task: 'Press Space when the ring meets the circle' })
      if (!r.ok) return false
      A.jun.pos.z = 6; A.oda.run(9.5, -13, 5.4); setTimeout(() => bark('oda', 'tense', 'I am free on the right!'), 1700)
      const o = await run({ defenders: [A.kuroda, A.reiji], task: 'Get past them and shoot', help: [['WASD', 'Move'], ['Shift', 'Sprint'], ['Space', 'Cut past a tackle'], ['Hold F', 'Shoot']] })
      if (o === 'lost') return false
      return (await shoot({ scripted: 'save', limit: 5, task: 'Aim, hold F, release in the yellow' })).ok
    }) },
    // 4 ---------- live: first goal ----------
    async () => {
      A.jun.place(1, -9, 0); A.oda.place(9, -11, 0); A.gou.place(0, -20.5, 0); A.toma.place(-5, -1, 0); A.shun.place(6, 1, 0); A.kuroda.place(-3, -13, 0); A.reiji.place(4, -14, 0)
      A.minato.place(3, 14, N); A.hayate.place(-6, 9, N); A.sora.place(0, 21, N).act('ready'); ball.place(0, 1.2, -20)
      await attack({ task: 'Get back. Tetsuura have the ball', script: async (P) => {
        await P.wait(0.5); P.bark('oda', 'shout', 'Jun! Get back!')
        A.shun.go(5, 12, 5.6)
        await P.lob(A.gou, A.toma, -6, 2.5, 1.25)
        P.beaten(A.hayate, -8.6, 9.6, 5)
        await P.carry(A.toma, -9, 7.5, 6.8)
        await P.rail(A.toma, -13, 11.5, -8, 14.5, 1.0)
        P.beaten(A.minato, -3.8, 16.4, 8)
        await P.carry(A.toma, -4.6, 16.2, 6.4)
        await P.shoot(A.toma, 1.75, 0.6, 0.62, -1)
      } })
    },
    // 5 ---------- the argument ----------
    async () => { await scene('clash', [
      O({ mood: 'shout', pose: 'accuse', kind: 'shout', side: 'l', text: "Why didn't you pass?!", vs: { who: 'jun', mood: 'tense', pose: 'back' } }),
      J({ mood: 'snap', pose: 'yell', side: 'r', text: 'I thought I was through on goal!', vs: { who: 'oda', mood: 'angry', pose: 'rage' } }),
      O({ mood: 'shout', pose: 'yell', kind: 'shout', side: 'l', shot: 'close', bg: 'right', text: 'You never even looked!' }),
      J({ mood: 'shout', pose: 'rage', kind: 'shout', side: 'r', text: 'I had the shot!', vs: { who: 'oda', mood: 'shout', pose: 'accuse' } }),
      O({ mood: 'angry', pose: 'rage', side: 'l', text: 'You came home to feel better about your hand. You did not come to help us.', vs: { who: 'jun', mood: 'shock', pose: 'down' } }),
      J({ mood: 'hurt', pose: 'down', shot: 'close', kind: 'think', bg: 'own', text: 'She is right. I saw her, and I still took the shot.' }),
    ]) },
    // 6 ---------- live: second goal, one step short ----------
    async () => {
      score.min = 17; score.i = 1; music('match'); formation()
      A.jun.place(0.5, 1, 0); A.shun.place(6.5, -1.5, 0); A.toma.place(-3, 3.5, 0); A.minato.place(2.5, 12.5, N); A.hayate.place(-5, 13.5, N); A.oda.place(9, -4, 0); ball.give(A.shun)
      await attack({ task: 'Chase Toma down', gap: 1.5, script: async (P) => {
        await P.carry(A.shun, 6.5, 3.5, 5.6)
        await P.pass(A.shun, A.toma, 0.5, 8, 0.85)
        P.beaten(A.minato, 2.6, 11, 5)
        await P.carry(A.toma, 3.6, 12.2, 6.6)
        P.bark('jun', 'tense', 'His hips are open. He will shoot low to his right.', 3)
        P.beaten(A.hayate, 0.4, 15.4, 6)
        await P.carry(A.toma, 0.8, 16, 6.6)
        await P.shoot(A.toma, -1.95, 0.35, 0.6, 1)
      } })
      await scene('tense', [
        J({ mood: 'tense', pose: 'slump', kind: 'think', bg: 'own', text: 'I knew where it was going. I was one step late.' }),
        T({ mood: 'bored', bg: 'own', text: 'You ran to the right place. You are just slow.', vs: { who: 'jun', mood: 'angry', pose: 'down', bg: 'goal' } }),
      ])
    },
    // 7 ---------- play: trust the pass, then live: post and third goal ----------
    async () => {
      score.min = 26; score.i = 2; music('match')
      await retry(async () => {
        formation(); A.jun.place(-2, 6, N); A.oda.place(8, 1, N); A.shun.place(1, -4, 0); A.kuroda.place(-6, -7, 0); A.reiji.place(4.5, -9, 0); A.toma.place(-9, 6, 0)
        const r = await touch({ from: V(-6, 0.4, -2), time: 1.1, need: 0.2, task: 'This pass is faster. Take it down' })
        if (!r.ok) return false
        A.jun.pos.z = 5; A.oda.run(9.5, -12.5, 4.6)
        return (await run({ defenders: [A.shun, A.kuroda, A.reiji], canShoot: false, mate: { a: A.oda, label: 'Oda', after: 1.5 }, task: 'Draw them in, then pass to Oda', help: [['WASD', 'Move'], ['Shift', 'Sprint'], ['Space', 'Cut past a tackle'], ['E', 'Pass to Oda']] })) !== 'lost'
      })
      await odaHitsPost()
      A.kuroda.pose = null; A.toma.place(3, 1, 0); A.minato.place(-2, 13, N); A.hayate.place(5, 11, N); A.sora.place(0, 21, N).act('ready')
      await attack({ task: 'The rebound is theirs. Get back', script: async (P) => {
        A.kuroda.place(ball.pos.x - 0.4, ball.pos.z - 0.6, 0); P.bark('oda', 'hurt', 'The post! Sorry, sorry!')
        await P.lob(A.kuroda, A.toma, 3.5, 6, 1.5)
        // Toma's first touch: the ball stops and makes no sound. This is what Jun learns from.
        A.toma.stop(); music('off'); P.slow(0.22); await P.wait(0.3); P.bark('jun', 'shock', 'His touch made no sound.', 2.8); await P.wait(0.22); P.slow(1); music('match')
        P.beaten(A.hayate, 4.4, 10, 5)
        await P.carry(A.toma, 1.6, 12.5, 6.9)
        P.beaten(A.minato, 0, 15.2, 6)
        await P.carry(A.toma, 2.2, 16.2, 6.5)
        await P.shoot(A.toma, -1.4, 1.8, 0.62, 1)
      } })
    },
    // 8 ---------- making up, and the idea ----------
    async () => { score.i = 3; await scene('tense', [
      O({ mood: 'hurt', pose: 'slump', bg: 'goal', text: 'You passed, and I hit the post.' }),
      J({ mood: 'calm', bg: 'goal', side: 'l', text: 'It was a good run. Make it again and I will find you.', vs: { who: 'oda', mood: 'shock', pose: 'down' } }),
      O({ mood: 'think', bg: 'goal', shot: 'close', text: 'All right. Again.' }),
      J({ mood: 'think', pose: 'down', bg: 'own', kind: 'think', text: 'In goal, I used to listen for the first touch.' }),
      J({ mood: 'think', shot: 'close', bg: 'own', kind: 'think', text: 'A heavy touch is loud. It gave me time to set my feet.' }),
      J({ mood: 'tense', shot: 'close', bg: 'goal', kind: 'think', text: 'The strikers I was afraid of had a quiet touch, like his.' }),
      J({ mood: 'focus', pose: 'fist', shot: 'close', bg: 'goal', kind: 'think', text: 'I watched them for nine years. I know how they did it.' }),
      () => awakenCard(),
    ]) },
    // 9 ---------- play: Dead Touch ----------
    async () => { score.min = 38; score.i = 3; music('awake'); await retry(async () => {
      score.g = 0
      formation(); A.jun.place(1.5, -9, N); A.oda.place(10, 0, N); A.kuroda.place(-1.4, -13.5, 0); A.reiji.place(4.4, -13, 0); A.toma.place(-7, -2, 0)
      A.kuroda.run(-0.9, -11.2, 0.9); A.reiji.run(4, -11.2, 0.9)
      const r = await touch({ from: V(10, 0.6, -1), time: 1.35, need: 0.115, perfect: 0.115, slow: 0.62, awakened: true, task: 'Dead Touch. Press Space exactly on the circle', chasers: [A.kuroda, A.reiji] })
      if (!r.ok) return false
      A.kuroda.act('slide').run(-8, -7, 11); A.reiji.act('slide').run(10, -6, 11); sfx.slide()
      return (await shoot({ limit: 4.2, task: 'Shoot to the side Gou is not leaning' })).ok
    }); await celebrate() },
    // 10 ---------- after ----------
    async () => { score.g = 1; formation(); cheer(1); await scene('talk', [
      { who: 'gou', mood: 'shock', pose: 'ready', bg: 'goal', text: 'I did not hear him touch the ball.' },
      () => { sfx.whistle(3); setLight('sunset') },
      { who: 'shiomi', mood: 'calm', pose: 'point', bg: 'centre', text: 'Full time. Tetsuura three, Kamome one. Kamome, the crates are yours.' },
      () => { music('tense') },
      J({ mood: 'angry', pose: 'down', bg: 'own', text: 'Last February, in the rain. You took a penalty and I saved it.', vs: { who: 'toma', mood: 'bored', bg: 'goal' } }),
      T({ mood: 'bored', bg: 'goal', text: 'I take a lot of penalties.', vs: { who: 'jun', mood: 'angry', pose: 'rage', bg: 'own' } }),
      J({ mood: 'snap', pose: 'rage', bg: 'own', text: 'It broke my hand! I lost everything because of it!', vs: { who: 'toma', mood: 'cold', bg: 'goal' } }),
      T({ mood: 'cold', shot: 'close', bg: 'goal', text: 'I am sorry about your hand. But I do not remember you.' }),
      J({ mood: 'hurt', pose: 'down', shot: 'close', bg: 'stern', kind: 'think', text: 'That hurt more than the score.' }),
      () => { music('title') },
      O({ mood: 'calm', pose: 'wave', bg: 'stern', text: 'Come on, number 12. We have forty crates to move.' }),
      J({ mood: 'think', bg: 'stern', text: 'Oda, can you stay late tonight? I want to learn your runs.' }),
      O({ mood: 'smile', bg: 'stern', shot: 'close', text: 'One hour. Then I am going home to eat.' }),
      () => { sfx.horn() },
    ]); setLight('day') },
  ]
  for (let i = from; i < steps.length; i++) { if (from) { score.i = i > 7 ? 3 : i > 6 ? 2 : i > 4 ? 1 : 0; score.g = i > 9 ? 1 : 0 } await steps[i]() }
  clearHud()
}
