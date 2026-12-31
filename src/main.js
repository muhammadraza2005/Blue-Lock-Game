import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/inter'
import './style.css'
import { G, camera, mount, start, step, onPress, keys, mouse, view, PHONE } from './engine.js'
import { watchTurn, fullScreen, letGo } from './touch.js'
import { buildWorld } from './world.js'
import { buildCast, loadSquad, Ball } from './actor.js'
import { figure } from './portraits.js'
import { inject, pageview } from '@vercel/analytics'
import { initAudio, music, sfx, toggleMute, freeze } from './audio.js'
import { loadVoices } from './voice.js'
import { orbit, stats, setActors, setSchool, setMatch } from './moments.js'
import { setExtras } from './stage.js'
import { buildSchool } from './school.js'
import { TETSUURA } from './match1.js'
import { MISSIONS, DEV, progress, isOpen, reached, finished, startOver, upNext, league } from './missions.js'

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
  setMatch(TETSUURA)
  A.jun.show(true)
  A.jun.place(0, 5, 0); A.oda.place(5, 1, 0); A.minato.place(-6, 9, 0); A.hayate.place(6, 11, 0); A.sora.place(0, 20.5, 0)
  A.toma.place(-4, -3, 0); A.kuroda.place(-3, -10, 0); A.reiji.place(4, -12, 0); A.shun.place(9, -6, 0); A.gou.place(0, -21.3, 0).act('ready')
  ball.give(A.jun)
}
function title() {
  playing = false; lineup(); orbit()
  const next = upNext(), M = MISSIONS
  const label = !next ? '' : next.part ? `Continue mission ${next.m + 1}` : `Play mission ${next.m + 1}`
  // development lists every mission with a part to start from; players only see missions they have reached
  const rows = M.map((m, i) => (DEV || progress.done || progress.at) ? `<div class="pick"><button data-m="${i}" ${isOpen(i) ? '' : 'disabled'}><b>${i + 1}</b><span>${m.name}<small>${!isOpen(i) ? `Finish mission ${i} first` : m.place}</small></span></button>${DEV ? `<select data-p="${i}" aria-label="Start mission ${i + 1} from">${m.parts.map((p, k) => `<option value="${k}">${k + 1}. ${p}</option>`).join('')}</select>` : ''}</div>` : '').join('')
  top.innerHTML = `<div class="title"><div class="fig b">${figure('toma', 'cold', 'stand', { turn: 0.5 })}</div><div class="fig">${figure('jun', 'angry', 'fist', { turn: -0.5 })}</div>
    <div class="copy"><h1>Saltline</h1><p>A goalkeeper with a broken hand has to become a striker.</p>
    ${rows ? `<div class="missions">${DEV ? '<span class="dev">Development: every mission is open</span>' : ''}${rows}</div>` : ''}
    <div class="row">${label ? `<button class="btn" data-go>${label}</button>` : ''}${progress.done || progress.at ? '<button class="btn alt" data-new>Start over</button>' : ''}<label class="opt"><input type="checkbox" ${G.calm ? 'checked' : ''}> Less flashing and shake</label></div></div></div>`
  if (next) top.querySelector(`[data-m="${next.m}"]`)?.scrollIntoView({ block: 'nearest' })
  const $ = (q) => top.querySelector(q), go = $('[data-go]'), again = $('[data-new]')
  if (go) { go.focus(); go.onclick = () => begin(next.m, next.part) }
  top.querySelectorAll('[data-m]').forEach((b) => { b.onclick = () => begin(+b.dataset.m, +($(`[data-p="${b.dataset.m}"]`)?.value || 0)) })
  // starting over needs a second click, because it clears the save
  if (again) again.onclick = () => { if (again.dataset.sure) { startOver(); title() } else { again.dataset.sure = 1; again.textContent = 'Erase progress?' } }
  $('input').onchange = (e) => { G.calm = e.target.checked }
}
async function begin(m, from = 0) {
  fullScreen(); initAudio(); sfx.horn(); top.innerHTML = ''; playing = true
  document.activeElement?.blur()
  const T = MISSIONS[m].team, need = [...T.squad, ...(T.extras || [])]
  top.innerHTML = '<div class="load">Loading the match…</div>'
  await Promise.all([loadVoices(m), need.some((id) => !A[id].mat.map) && loadSquad(A, need)]); top.innerHTML = ''
  // counts which missions people start. Only the owner of the site can see the numbers
  if (import.meta.env.PROD) pageview({ route: '/mission/[number]', path: `/mission/${m + 1}` })
  Object.assign(stats, { retries: 0, best: null, dead: 0, shot: 0, calls: 0, pulls: 0, saves: 0, lines: 0 })
  await MISSIONS[m].play(A, ball, from, (part) => reached(m, part))
  finished(m); end(m)
}
function end(m) {
  playing = false; music('title'); lineup(); orbit()
  const M = MISSIONS[m], more = m + 1 < MISSIONS.length
  const table = league(m + 1).map((t, i) => `<tr${t.name === 'Kamome' ? ' class="us"' : ''}><td>${i + 1}</td><td>${t.name}</td><td>${t.played}</td><td>${t.gd > 0 ? '+' : ''}${t.gd}</td><td>${t.pts}</td></tr>`).join('')
  top.innerHTML = `<div class="end"><div class="fig">${figure('jun', ...(M.end || ['smile', 'fist']), { turn: -0.4 })}</div><div class="in"><h2>Mission ${m + 1} complete</h2>
    <dl><dt>Result</dt><dd>${M.result}</dd><dt>Learned</dt><dd>${M.learned}</dd>${stats.best === null ? '' : `<dt>Closest first touch</dt><dd>${Math.round(stats.best * 1000)} ms off perfect</dd>`}${stats.shot ? `<dt>Shot speed</dt><dd>${stats.shot} km/h</dd>` : ''}${stats.calls ? `<dt>Passes without looking</dt><dd>${stats.calls}</dd>` : ''}${stats.pulls ? `<dt>Paths opened</dt><dd>${stats.pulls}</dd>` : ''}${stats.saves ? `<dt>Saves</dt><dd>${stats.saves}</dd>` : ''}${stats.lines ? `<dt>Passes along the lines</dt><dd>${stats.lines}</dd>` : ''}<dt>Retries</dt><dd>${stats.retries}</dd></dl>
    <table class="league"><tr><th></th><th>Salt League</th><th>Played</th><th>Goal difference</th><th>Points</th></tr>${table}</table>
    <p class="nx">${M.next}</p>
    <div class="row">${more ? `<button class="btn" data-next>Play mission ${m + 2}</button>` : ''}<button class="btn${more ? ' alt' : ''}" data-again>Play again</button><button class="btn alt" data-title>Title screen</button></div></div></div>`
  const on = (k, f) => { const b = top.querySelector(`[data-${k}]`); if (b) b.onclick = f }
  on('next', () => begin(m + 1)); on('again', () => begin(m)); on('title', title); top.querySelector('.btn').focus({ preventScroll: true })
}
function pause(on) {
  if (!playing) return
  G.paused = on; keys.clear(); letGo(); freeze(on)
  if (!on) { top.innerHTML = ''; return }
  top.innerHTML = `<div class="pause"><h2>Paused</h2><button class="btn">Resume</button><button class="btn alt">Sound on or off${PHONE ? '' : ' (M)'}</button><button class="btn alt">Quit to title</button></div>`
  const [r, m, q] = top.querySelectorAll('.btn'); r.onclick = () => pause(false); m.onclick = toggleMute; q.onclick = () => location.reload(); r.focus()
}
onPress((c) => {
  if (c === 'Escape') pause(!G.paused)
  if (c === 'KeyM') toggleMute()
  if (c === 'KeyQ' && playing && !document.getElementById('stage').hidden) G.skip = true
})
addEventListener('blur', () => pause(true))
if (PHONE) {
  // a phone has no Escape key
  const b = document.createElement('button'); b.id = 'hold'; b.setAttribute('aria-label', 'Pause'); b.innerHTML = '<i></i><i></i>'; b.onclick = () => pause(true); document.body.append(b)
  document.addEventListener('visibilitychange', () => document.hidden && pause(true))
}
watchTurn((upright) => upright && pause(true))
title()
if (import.meta.env.PROD) inject({ mode: 'production' })
if (import.meta.env.DEV) window.__game = { S, camera, A, ball, G, step, keys, mouse, begin, stats, view }
