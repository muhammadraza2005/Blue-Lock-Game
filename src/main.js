import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/inter'
import './style.css'
import { G, camera, mount, start, step, onPress, keys, mouse } from './engine.js'
import { buildWorld } from './world.js'
import { buildCast, Ball } from './actor.js'
import { figure } from './portraits.js'
import { initAudio, music, sfx, toggleMute } from './audio.js'
import { orbit, stats, setActors, setSchool } from './moments.js'
import { setExtras } from './stage.js'
import { buildSchool } from './school.js'
import { playMatch } from './match1.js'

const top = document.getElementById('top')
top.innerHTML = '<div class="load">Boarding the ferry…</div>'
mount(document.getElementById('world'))
await Promise.all([document.fonts.load('800 40px "Bricolage Grotesque Variable"'), document.fonts.load('500 16px "Inter Variable"')])
buildWorld()
const A = await buildCast(), ball = new Ball()
setActors(A, ball); setExtras(A); const S = await buildSchool(); setSchool(S)
start()

let playing = false
function lineup() {
  A.jun.show(true)
  A.jun.place(0, 5, 0); A.oda.place(5, 1, 0); A.minato.place(-6, 9, 0); A.hayate.place(6, 11, 0); A.sora.place(0, 20.5, 0)
  A.toma.place(-4, -3, 0); A.kuroda.place(-3, -10, 0); A.reiji.place(4, -12, 0); A.shun.place(9, -6, 0); A.gou.place(0, -21.3, 0).act('ready')
  ball.give(A.jun)
}
function title() {
  playing = false; lineup(); orbit()
  top.innerHTML = `<div class="title"><div class="fig b">${figure('toma', 'cold', 'stand', { turn: 0.5 })}</div><div class="fig">${figure('jun', 'angry', 'fist', { turn: -0.5 })}</div>
    <div class="copy"><h1>Saltline</h1><p>A goalkeeper with a broken hand has to become a striker.</p>
    <div class="row"><button class="btn">Play mission 1</button><label class="opt"><input type="checkbox" ${G.calm ? 'checked' : ''}> Less flashing and shake</label></div></div></div>`
  const go = top.querySelector('.btn'); go.focus()
  go.onclick = () => begin(0)
  top.querySelector('input').onchange = (e) => { G.calm = e.target.checked }
}
async function begin(from) {
  initAudio(); sfx.horn(); top.innerHTML = ''; playing = true
  document.activeElement?.blur()
  Object.assign(stats, { retries: 0, best: null, dead: 0, shot: 0 })
  await playMatch(A, ball, from)
  end()
}
function end() {
  playing = false; music('title'); lineup(); orbit()
  top.innerHTML = `<div class="end"><div class="fig">${figure('jun', 'smile', 'fist', { turn: -0.4 })}</div><div class="in"><h2>Mission 1 complete</h2>
    <dl><dt>Result</dt><dd>Kamome 1, Tetsuura 3</dd><dt>Learned</dt><dd>Dead Touch</dd><dt>Closest first touch</dt><dd>${stats.best === null ? 'None' : Math.round(stats.best * 1000) + ' ms off perfect'}</dd><dt>Goal speed</dt><dd>${stats.shot} km/h</dd><dt>Retries</dt><dd>${stats.retries}</dd></dl>
    <p class="nx">Next: the fish market roof. The pitch slopes, and Kamome have to win.</p>
    <div class="row"><button class="btn">Play again</button><button class="btn alt">Title screen</button></div></div></div>`
  const [a, b] = top.querySelectorAll('.btn'); a.onclick = () => begin(0); b.onclick = title
}
function pause(on) {
  if (!playing) return
  G.paused = on; keys.clear()
  if (!on) { top.innerHTML = ''; return }
  top.innerHTML = `<div class="pause"><h2>Paused</h2><button class="btn">Resume</button><button class="btn alt">Sound on or off (M)</button><button class="btn alt">Quit to title</button></div>`
  const [r, m, q] = top.querySelectorAll('.btn'); r.onclick = () => pause(false); m.onclick = toggleMute; q.onclick = () => location.reload(); r.focus()
}
onPress((c) => {
  if (c === 'Escape') pause(!G.paused)
  if (c === 'KeyM') toggleMute()
  if (c === 'KeyQ' && playing && !document.getElementById('stage').hidden) G.skip = true
})
addEventListener('blur', () => pause(true))
title()
if (import.meta.env.DEV) window.__game = { S, camera, A, ball, G, step, keys, mouse, begin, stats }
