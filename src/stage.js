// 2D cutscenes. Characters are drawn; the football pitch behind them is the real 3D one,
// photographed from a fresh angle for every cut.
import * as THREE from 'three'
import { words } from './touch.js'
import { speak, stopVoice } from './voice.js'
import { G, PHONE, wait, onPress, onUpdate, view, renderer, camera, scene } from './engine.js'
import { figure, CAST } from './portraits.js'
import { flagEl } from './flags.js'
import { ART } from './art.js'
import { sfx } from './audio.js'
import { warmCanvas } from './warm.js'

const el = document.getElementById('stage')
const VOICE = { jun: 1, oda: 1.5, toma: 0.82, gou: 0.55, shiomi: 1.2, wataru: 0.9, hayate: 0.8, sora: 1.35, minato: 0.75, sumi: 1.3, riku: 1.85, renji: 0.7, nurse: 1.35, yui: 1.25, morita: 0.65 }
const FULL = '-180 20 760 1200'
let actors = {}
export const setExtras = (a) => { actors = a }

/** Hand-inked radial speed lines, redrawn at 12fps like limited animation. */
export function speedLines(cv, { x = 0.5, y = 0.5, color = '#fff', n = 90, inner = 0.3, w = 1 } = {}) {
  const c = cv.getContext('2d'), W = (cv.width = innerWidth), H = (cv.height = innerHeight), R = Math.hypot(W, H)
  c.fillStyle = color; c.beginPath()
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283, r = R * (inner + Math.random() * 0.22), t = (0.002 + Math.random() * 0.011) * w
    c.moveTo(x * W + Math.cos(a) * r, y * H + Math.sin(a) * r)
    c.lineTo(x * W + Math.cos(a - t) * R * 1.2, y * H + Math.sin(a - t) * R * 1.2)
    c.lineTo(x * W + Math.cos(a + t) * R * 1.2, y * H + Math.sin(a + t) * R * 1.2)
  }
  c.fill()
}

// camera positions on the ferry: [position, look at]
const SPOT = {
  goal: [[2, 1.7, -7], [-0.5, 1.9, -22]], centre: [[1, 1.8, 8], [0, 2.1, -22]], own: [[-1, 1.8, 2], [0.5, 1.6, 22]],
  left: [[5, 1.7, -3], [-13, 1.5, 4]], right: [[-5, 1.7, -2], [13, 1.6, -8]], corner: [[-9, 1.8, -8], [6, 1.8, -23]], stern: [[3, 1.9, 9], [-5, 1.6, 26]],
}
function plate(name, hide = []) {
  if (ART[name]) { const d = document.createElement('div'); d.className = 'plate'; d.innerHTML = ART[name]; return d }
  const [p, l] = SPOT[name] || SPOT.centre, keep = [camera.position.clone(), camera.quaternion.clone(), camera.fov]
  const gone = hide.filter((i) => actors[i]?.root.visible); gone.forEach((i) => actors[i].show(false))
  camera.position.set(...p); camera.lookAt(new THREE.Vector3(...l)); camera.fov = 46; camera.updateProjectionMatrix(); camera.updateMatrixWorld()
  const near = Object.values(actors).filter((a) => a.root.visible && a.pos.distanceTo(camera.position) < 5); near.forEach((a) => a.show(false))
  Object.values(actors).forEach((a) => a.update(0))
  const mark = view.arrow?.visible; if (mark) view.arrow.visible = false // the marker over the ball belongs to the game, not the picture
  renderer.render(scene, camera); if (mark) view.arrow.visible = true
  const c = document.createElement('canvas'); c.className = 'plate'; c.width = 960; c.height = Math.round(960 * innerHeight / innerWidth)
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(renderer.domElement, 0, 0, c.width, c.height); warmCanvas(x, c.width, c.height)
  gone.forEach((i) => actors[i].show(true)); near.forEach((a) => a.show(true))
  camera.position.copy(keep[0]); camera.quaternion.copy(keep[1]); camera.fov = keep[2]; camera.updateProjectionMatrix()
  return c
}

const SHOT = { close: [300, -26], mid: [190, 6], wide: [120, 6] }
const HOT = ['shout', 'snap']
function who(o, x, talk, turn) {
  const [h, t] = SHOT[o.shot || 'mid'], d = document.createElement('div')
  d.className = `who ${x < 50 ? 'l' : 'r'} ${HOT.includes(o.mood) ? 'hot' : 'quiet'} ${talk ? 'talking' : ''}`
  // shorter people really are shorter on screen
  const drop = { oda: 11, sora: 10, gou: -7, toma: -4, wataru: -3, minato: -6, sumi: 6, riku: 34, renji: -3, nurse: 6, yui: 4, morita: -4 }[o.who] || 0
  d.style.cssText = `--h:${h}vh;--t:${t + drop * (h / 190)}vh;--x:${x}%`
  d.innerHTML = `<div>${figure(o.who, o.mood, o.pose || 'stand', { talk, turn: o.turn ?? turn, view: FULL })}</div>`
  return d
}
let fxOff
function cut(lines) {
  fxOff?.(); fxOff = null
  el.hidden = false; view.hidden = true
  const c = document.createElement('div'); c.className = 'cut'
  if (lines) {
    const cv = document.createElement('canvas'); cv.className = 'fx'; c.append(cv); let t = 1
    fxOff = onUpdate((_, r) => { t += r; if (t > (G.calm ? 0.4 : 0.085)) { t = 0; speedLines(cv, lines) } })
  }
  return c
}
export function closeStage() { fxOff?.(); fxOff = null; el.hidden = true; view.hidden = false; el.replaceChildren() }

/** A phone is short, so keep the whole speech box on the screen and clear of the buttons. */
function keepIn(ln) {
  const w = ln.offsetWidth / 2, h = ln.offsetHeight / 2 + 6, x = Math.max(w + 12, Math.min(innerWidth - w - 12, ln.offsetLeft)), side = x + w > innerWidth - 130
  ln.style.left = `${x}px`; ln.style.top = `${Math.max(h + (side ? 54 : 10), Math.min(innerHeight - h - (side ? 48 : 10), ln.offsetTop))}px`
}
function advance(cutEl, text, id, kind) {
  const tx = cutEl.querySelector('.tx')
  return new Promise((res) => {
    let n = 0, t = 0, beep = 0
    // the words appear as fast as they are said
    const said = text ? speak(id, text, { think: kind === 'think' }) : 0, pace = said ? Math.max(18, text.length / (said * 0.9)) : 46
    if (tx) tx.innerHTML = '<span></span><span style="visibility:hidden"></span>'
    const paint = () => { if (tx) { tx.children[0].textContent = text.slice(0, n); tx.children[1].textContent = text.slice(n) } }
    const done = () => { offU(); offK(); el.removeEventListener('click', go); stopVoice(); res() }
    const quiet = () => cutEl.querySelectorAll('.talking').forEach((e) => e.classList.remove('talking'))
    const go = () => { if (n < text.length) { n = text.length; paint(); if (!said) quiet() } else { sfx.ui(); done() } }
    const offU = onUpdate((_, r) => {
      if (G.skip) return done()
      t += r
      const want = Math.min(text.length, Math.floor(t * pace))
      if (want > n) { n = want; paint(); if (n - beep > 3) { beep = n; if (!said) sfx.talk((VOICE[id] || 1) * (0.94 + Math.random() * 0.12)) } if (n >= text.length && !said) quiet() }
      if (said && t > said) quiet()
    })
    const offK = onPress((k) => { if (['Space', 'Enter', 'KeyE'].includes(k)) go() })
    el.addEventListener('click', go); paint()
    const ln = cutEl.querySelector('.line'); if (PHONE && ln) keepIn(ln)
  })
}

/**
 * One line of dialogue = one drawn cut.
 * { who, mood, pose, shot, text, kind: 'say'|'think'|'shout', side: 'l'|'r', bg, vs: { who, mood, pose, bg } }
 */
export async function say(o) {
  if (G.skip) return
  const c = CAST[o.who], kind = o.kind || 'say', right = o.side ? o.side === 'r' : o.who !== 'jun'
  const hot = kind === 'shout', hide = [o.who, o.vs?.who]
  const C = cut(hot ? { x: right ? 0.7 : 0.3, y: 0.36, inner: 0.3, color: 'rgba(255,255,255,.92)', n: 100, w: 1.3 } : null)
  sfx.cut(); if (hot) sfx.slam()
  if (o.vs) {
    // split panel, two camera angles, the two of them facing each other. The speaker gets more of the frame.
    const a = right ? 42 : 66, b = right ? 30 : 54, L = `0 0,${a}% 0,${b}% 100%,0 100%`, R = `${a}% 0,100% 0,100% 100%,${b}% 100%`
    const P = (poly, bg) => { const p = document.createElement('div'); p.className = 'panel'; p.style.clipPath = `polygon(${poly})`; p.append(plate(bg, hide)); return p }
    const me = P(right ? R : L, o.bg || (right ? 'right' : 'left')), it = P(right ? L : R, o.vs.bg || (right ? 'left' : 'right'))
    if (hot) me.append(C.querySelector('.fx'))
    me.append(who(o, right ? 73 : 27, true, right ? -0.85 : 0.85)); it.append(who({ shot: o.shot, ...o.vs }, right ? 16 : 85, false, right ? 0.85 : -0.85))
    C.append(it, me)
    C.insertAdjacentHTML('beforeend', `<svg class="edge" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M${a} -1 L${b} 101" stroke="#fff" stroke-width="1"/></svg>`)
  } else {
    C.prepend(plate(o.bg || 'centre', hide))
    if (kind === 'think') C.insertAdjacentHTML('beforeend', '<div class="veil"></div>')
    if (!o.empty) C.append(who(o, o.x || (right ? 72 : 28), true, (right ? -1 : 1) * (kind === 'think' ? 0.3 : 0.5)))
  }
  if (view.rain && !ART[o.bg]) C.insertAdjacentHTML('beforeend', '<div class="rainfall"></div>')
  const ln = document.createElement('div'); ln.className = 'line ' + kind
  ln.style.cssText = `--lx:${o.lx || (o.vs ? (right ? 46 : 55) : right ? 29 : 70)}%;--ly:${o.ly || (o.vs ? 82 : 60)}%`
  const nm = document.createElement('div'); nm.className = 'nm'; nm.append(flagEl(c.flag, 22), o.name || /^(Capt|Coach)/.test(c.name) ? o.name || c.name : c.name.split(' ')[0])
  const tx = document.createElement('div'); tx.className = 'tx'; tx.setAttribute('aria-label', o.text)
  ln.append(nm, tx); C.append(ln)
  C.insertAdjacentHTML('beforeend', '<div class="nextkey">' + (PHONE ? 'Tap to go on' : '<kbd>Space</kbd> Next') + '</div><button class="skip">Skip scene' + (PHONE ? '' : ' (Q)') + '</button>')
  C.querySelector('.skip').onclick = (e) => { e.stopPropagation(); G.skip = true }
  el.replaceChildren(C)
  await advance(C, o.text, o.who, kind)
}

/** A picture with no words, held for a moment. */
export async function insert(bg, dur = 1.3, sound) {
  if (G.skip) return
  const C = cut(null); C.append(plate(bg)); el.replaceChildren(C); sfx.cut(); sound && sfx[sound](); await wait(dur, true)
}
/** The same word three times, each one further away. */
export async function echo(bg, text) {
  if (G.skip) return
  const C = cut(null); C.append(plate(bg)); el.replaceChildren(C); sfx.cut()
  for (const [i, x, y] of [[0, 34, 62], [1, 62, 40], [2, 80, 24]]) {
    const s = document.createElement('div'); s.className = 'echo'; s.textContent = text; s.style.cssText = `left:${x}%;top:${y}%;--k:${1 - i * 0.28};opacity:${1 - i * 0.22}`
    C.append(s); if (!speak('sumi', text, { pan: [-0.4, 0.4, 0.8][i], far: i * 0.45, over: true })) sfx.call([-0.4, 0.4, 0.8][i], i > 0); await wait(0.6, true)
  }
  await wait(0.7, true)
}
export async function caption(text, dur = 1.9) {
  if (G.skip) return
  const C = cut(null); C.classList.add('cap'); C.innerHTML = `<p>${text}</p>`; el.replaceChildren(C); await wait(dur, true)
}
/** art: the picture before the card. title, text: what Jun has just learned. */
export async function awakenCard({ art = 'dead', title = 'Dead<br>Touch', text = 'Press Space at the exact moment. The ball stops with no bounce, and the keeper gets no time to prepare.' } = {}) {
  if (G.skip) return
  fxOff?.(); fxOff = null; el.hidden = false; view.hidden = true
  el.innerHTML = `<div class="wake">${ART[art]}</div>`
  sfx.dead(); await wait(1.5, true)
  if (G.skip) return
  el.innerHTML = `<div class="wake"><div class="who quiet r" style="--h:290vh;--t:-26vh;--x:78%"><div>${figure('jun', 'focus', 'stand', { view: FULL, turn: -0.25 })}</div></div><div class="t"><h2>${title}</h2><p>${words(text)}</p></div><div class="nextkey">${PHONE ? 'Tap to go on' : '<kbd>Space</kbd> Continue'}</div></div>`
  sfx.slam(); await advance(el, '', 'jun')
}
