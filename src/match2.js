// Mission 2: The Fish Market Roof. Always finishes Kamome 2, Tatejima 1. Script: docs/SCRIPT.md
import { G, wait } from './engine.js'
import { insert, caption, awakenCard } from './stage.js'
import { touch, run, shoot, retry, score, setMatch, attack, watch, celebrate, bark, V } from './moments.js'
import { sfx, music } from './audio.js'
import { cheer, setPlace, setLight } from './world.js'
import { scene, runParts, J, O, W, H } from './scene.js'

const N = Math.PI // facing Tatejima's goal
export const TATEJIMA = { code: 'TAT', color: '#2f9e5b', keeper: 'wataru', squad: ['genta', 'masa', 'kei', 'ryo', 'wataru'], place: 'roof' }

export async function playMatch2(A, ball, from = 0, onPart) {
  setMatch(TATEJIMA)
  const formation = () => {
    setPlace('roof'); A.jun.show(true); TATEJIMA.squad.forEach((i) => A[i].show(true))
    A.jun.place(0, 7, N); A.oda.place(-7.5, 3, N); A.minato.place(5, 13, N); A.hayate.place(-5, 14, N); A.sora.place(0, 21, N).act('ready')
    A.genta.place(3, 1.6, 0); A.kei.place(7, -5, 0); A.masa.place(-3, -10, 0); A.ryo.place(3.6, -12, 0); A.wataru.place(0, -21.4, 0).act('ready')
    ball.place(0, 0.115, 0)
  }
  const aboard = () => {
    setPlace('ferry'); TATEJIMA.squad.forEach((i) => A[i].show(false))
    A.jun.place(1, 14, 0); A.oda.place(-2, 15, 0); A.hayate.place(4, 11, 2); A.minato.place(-5, 9, 1); A.sora.place(-7, 12, 0); ball.place(-3, 0.115, 9)
  }
  const parts = [
    ['The ferry', async () => { aboard(); await scene('talk', [
      () => caption('February. The ferry to Tatejima.'),
      O({ bg: 'stern', mood: 'think', text: 'You are holding your hand again.' }),
      J({ bg: 'stern', mood: 'think', pose: 'down', text: 'It is one year today.' }),
      O({ bg: 'stern', mood: 'hurt', shot: 'close', text: 'Does it hurt?' }),
      J({ bg: 'stern', mood: 'calm', text: 'Only when it is cold.' }),
      H({ bg: 'left', mood: 'smile', pose: 'wave', text: 'It is always cold! Eat something, both of you.' }),
      J({ bg: 'stern', mood: 'think', shot: 'close', kind: 'think', text: 'We practised every night for a month. She talks the whole time.' }),
      J({ bg: 'stern', mood: 'calm', shot: 'close', kind: 'think', text: 'I have started to miss it when she stops.' }),
      () => sfx.horn(),
    ]) }],
    ['Meeting Wataru', async () => { formation(); await scene('talk', [
      () => caption('Tatejima. The roof of the fish market.'),
      () => insert('goal', 1.7),
      W({ bg: 'goal', mood: 'smile', pose: 'wave', text: 'Welcome to Tatejima! Watch your feet. My father washed the roof with fish water.' }),
      W({ bg: 'goal', mood: 'smile', text: 'You are the keeper who became a striker. I like that. Which side do you shoot?', vs: { who: 'jun', mood: 'calm', bg: 'own' } }),
      J({ bg: 'own', mood: 'think', text: 'Why would I tell you?', vs: { who: 'wataru', mood: 'smile', bg: 'goal' } }),
      W({ bg: 'goal', mood: 'calm', shot: 'close', text: 'You do not have to. Everybody looks at it first.' }),
      O({ bg: 'left', mood: 'tense', side: 'l', text: 'Do not talk to him. He talks all match, and people miss.' }),
      { who: 'shiomi', bg: 'centre', mood: 'calm', pose: 'point', text: 'If the ball goes off the roof, whoever kicked it goes down to get it. Play!' },
    ]) }],
    ['Live: Tatejima score', async () => {
      score.min = 6; music('match'); sfx.whistle(); formation()
      A.jun.place(-4, 0, 0); A.kei.place(5, -6, 0); A.genta.place(1, 2, 0); A.minato.place(5, 11, N); A.hayate.place(-3, 14.5, N); A.oda.place(-8, -4, 0); ball.give(A.kei)
      await attack({ task: 'The ball rolls downhill. Stop them', gap: 1.9, script: async (P) => {
        await P.carry(A.kei, 6.5, -2.5, 5)
        A.kei.stop().act('kick'); sfx.shot(); A.genta.go(0.5, 8.5, 5); A.minato.go(7.2, 10, 3).then(() => A.minato.stop().face(ball.pos))
        await ball.kick(V(9.2, 0.2, 8.6), 1.25)
        // it lands uphill, Minato waits for it to stop, and the roof carries it past him
        ball.roll(V(-1.2, 1.6, 1.3)); P.bark('minato', 'calm', 'Leave it. It will stop.', 1.7)
        await P.wait(1.15); P.bark('minato', 'shock', 'It is not stopping!', 1.8)
        A.minato.go(3.5, 11.4, 6.5)
        const at = ball.pos; A.genta.go(at.x - 2.6, at.z + 1.6, 8); await ball.pass(V(at.x - 2.6, 0.115, at.z + 1.6), 0.75); ball.give(A.genta); sfx.touch()
        P.beaten(A.hayate, -1.6, 13.4, 7)
        await P.carry(A.genta, -4.4, 15.6, 7)
        await P.shoot(A.genta, -1.9, 0.4, 0.55, -1)
      } })
      await scene('clash', [
        H({ mood: 'shout', pose: 'yell', kind: 'shout', side: 'l', text: 'It rolled! Did you see it roll?!', vs: { who: 'oda', mood: 'angry', pose: 'rage' } }),
        O({ mood: 'snap', pose: 'accuse', kind: 'shout', side: 'r', text: 'It is a roof, Hayate! Everything rolls!', vs: { who: 'hayate', mood: 'shock', pose: 'shrug' } }),
      ])
    }],
    ['Play: he was already there', async () => {
      score.min = 14; score.g = 0; score.i = 1; music('match')
      await retry(async () => {
        formation(); A.jun.place(-1, 5, N); A.genta.place(-6, 8, 0)
        const r = await touch({ from: V(9, 0.5, 0), curl: -3, time: 1.45, need: 0.24, task: 'The ball bends downhill. Press Space on the circle' })
        if (!r.ok) return false
        A.jun.pos.z = 4.6
        const o = await run({ defenders: [A.masa, A.ryo], task: 'Get past them. Downhill is faster', help: [['WASD', 'Move'], ['Shift', 'Sprint'], ['Space', 'Cut past a tackle'], ['Hold F', 'Shoot']] })
        if (o === 'lost') return false
        return (await shoot({ scripted: 'save', limit: 5, task: 'Aim, hold F, release in the yellow', talk: [[0.4, 'smile', 'I know where it is going!']] })).ok
      })
      await scene('tense', [
        W({ bg: 'goal', mood: 'smile', pose: 'ready', text: 'You looked at the corner. I told you, everybody looks.', vs: { who: 'jun', mood: 'angry', pose: 'down', bg: 'own' } }),
        J({ bg: 'own', mood: 'think', side: 'l', text: 'He is not guessing. He waits for me to choose.' }),
        O({ bg: 'left', mood: 'calm', text: 'So choose late.' }),
        J({ bg: 'goal', mood: 'think', shot: 'close', kind: 'think', text: 'I did the same thing for nine years. I waited, and then I put my weight on one foot.' }),
        J({ bg: 'goal', mood: 'think', pose: 'down', kind: 'think', text: 'Once your weight is on that foot, you cannot go back.' }),
        J({ bg: 'goal', mood: 'focus', pose: 'fist', shot: 'close', kind: 'think', text: 'The strikers I hated were the ones who waited longer than me.' }),
        () => awakenCard({ art: 'eye', title: "Keeper's<br>Eye", text: 'Hold F and wait. When the keeper puts his weight down, that foot turns yellow. Shoot to the other side.' }),
      ])
    }],
    ["Play: Keeper's Eye", async () => {
      score.min = 22; score.i = 1; music('awake')
      await retry(async () => {
        score.g = 0; formation(); A.jun.place(0.5, -8, N); A.masa.place(-5, -6, 0); A.ryo.place(6, -7, 0); A.genta.place(4, 3, 0)
        return (await shoot({ eye: true, limit: 11, task: 'Hold F and wait for the yellow foot', talk: [[0.5, 'smile', 'Left? Right? Tell me!'], [3.2, 'think', 'Why are you not shooting?']] })).ok
      })
      bark('wataru', 'shock', 'You waited! Nobody waits!', 2.8); await celebrateWith(bark)
    }],
    ['Live: Sora on the edge', async () => {
      score.min = 31; score.g = 1; score.i = 1; music('match'); formation()
      A.genta.place(-5, 8, 0); A.kei.place(3, 5, 0); A.minato.place(-3, 11, N); A.hayate.place(4, 13, N); A.jun.place(2, 6, 0); A.oda.place(6, 2, 0); A.sora.place(-1, 20.5, N).act('ready'); ball.give(A.genta)
      await watch({ task: 'Tatejima again', dz: -9, h: 3.6, script: async () => {
        A.minato.go(-6.4, 12.4, 6); await A.genta.go(-6.5, 10.5, 6); A.genta.stop().act('kick'); sfx.shot()
        await ball.kick(V(-12.9, 0.5, 14.2), 0.5); sfx.rail(); bark('oda', 'shout', 'Sora! It is going over the side!', 2)
        A.sora.pose = null; A.sora.go(-9.8, 19.2, 7.4)
        await ball.pass(V(-12.7, 0.115, 19.6), 1.15)
        G.scale = 0.45; A.sora.stop(); A.sora.dive = 1; A.sora.act('dive'); A.sora.run(-11.3, 19.7, 8); await wait(0.24)
        sfx.save(); A.sora.stop(); ball.place(-13.1, 1.12, 19.7); G.scale = 1; cheer(2); sfx.roar(0.7)
        bark('sora', 'tense', 'I have it. Please somebody pull me back.', 3); A.hayate.go(-10.4, 18.6, 7).then(() => A.hayate.stop()); await wait(3, true)
        A.sora.pose = null
      } })
    }],
    ['Play: the winner', async () => {
      score.min = 39; score.i = 1; music('awake')
      await retry(async () => {
        score.g = 1; formation(); A.jun.place(4, 2, N); A.masa.place(1, -9, 0); A.ryo.place(-7, -4, 0); A.kei.place(9, 6, 0); A.sora.place(0, 20, N)
        const r = await touch({ from: V(2, 1.6, -9), curl: 4, time: 1.5, need: 0.12, perfect: 0.12, slow: 0.7, awakened: true, task: 'Sora throws long. Press Space exactly on the circle' })
        if (!r.ok) return false
        A.jun.pos.z = 1.5
        if (await run({ defenders: [A.masa], range: -7, task: 'Get past Masa and shoot', help: [['WASD', 'Move'], ['Shift', 'Sprint'], ['Space', 'Cut past a tackle'], ['Hold F', 'Shoot']] }) === 'lost') return false
        return (await shoot({ eye: true, feints: 1, limit: 12, task: 'He will pretend first. Wait for the yellow foot', talk: [[0.4, 'focus', 'This time I will not move first.']] })).ok
      })
      bark('oda', 'shout', 'Jun! Two goals! Two!', 3); await celebrateWith(bark); sfx.whistle(3)
    }],
    ['After the match', async () => {
      score.g = 2; formation(); setLight('sunset'); cheer(2)
      await scene('title', [
        H({ mood: 'shout', pose: 'cheer', kind: 'shout', side: 'l', bg: 'centre', text: 'We won! What do we do now? I do not remember what we do!' }),
        O({ mood: 'smile', bg: 'centre', text: 'We go home and tell them.' }),
        W({ mood: 'calm', pose: 'fishes', bg: 'goal', x: 66, text: 'Good match, number 12. Here. Two fish, one for each goal.' }),
        J({ mood: 'think', bg: 'own', text: 'Why are you being kind? You lost.', vs: { who: 'wataru', mood: 'smile', bg: 'goal' } }),
        W({ mood: 'calm', bg: 'goal', text: 'I have known you for one hour. Should I hate you already?', vs: { who: 'jun', mood: 'calm', bg: 'own' } }),
        () => { music('talk') },
        W({ mood: 'hurt', bg: 'goal', shot: 'close', text: 'Somebody has to finish last, though. I hope it is not us. I hope it is not you either.' }),
        J({ mood: 'hurt', pose: 'down', bg: 'corner', kind: 'think', text: 'I had only thought about who we were saving.' }),
        J({ mood: 'hurt', shot: 'close', bg: 'corner', kind: 'think', text: 'I had not thought about who would be last instead.' }),
        () => { music('tense') },
        O({ mood: 'calm', bg: 'office', text: 'I have to sign the result book. Wait here.' }),
        J({ mood: 'think', bg: 'office', text: 'Oda, what are the red lines in this photo?' }),
        O({ mood: 'think', bg: 'office', text: 'I do not know. That is our pier, though. It looks so full.' }),
        () => insert('photo', 6.2, 'heart'),
        J({ mood: 'shock', shot: 'close', bg: 'office', kind: 'think', text: 'There is something red around that boy\'s wrist.' }),
      ])
      setPlace('ferry')
    }],
  ]
  if (from) { score.i = from > 2 ? 1 : 0; score.g = from > 6 ? 2 : from > 4 ? 1 : 0 } else score.g = score.i = 0
  await runParts(parts, from, onPart)
  /** The celebration clears call-outs, so the shout is repeated over it. */
  async function celebrateWith() { const n = document.querySelector('#barks .bark'); const p = celebrate(2.9); if (n) document.getElementById('barks').append(n); await p }
}
