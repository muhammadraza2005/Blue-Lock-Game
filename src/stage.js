// The 2D cutscene stage: full-body characters, hard cuts, split-panel arguments, action panels.
import { G, wait, onPress, onUpdate } from './engine.js'
import { figure, CAST } from './portraits.js'
import { flagEl } from './flags.js'
import { ART } from './art.js'
import { sfx } from './audio.js'

const el = document.getElementById('stage')
const VOICE = { jun: 1, oda: 1.5, toma: 0.82, gou: 0.55, shiomi: 1.25 }
const FULL = '-180 20 760 1200'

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

// framing per shot: height of the full figure and its top offset, in vh
const SHOT = { close: [330, -38], mid: [205, 2], wide: [112, 1] }
const HOT = ['shout', 'snap', 'fire', 'shock']

function who(o, x, talk) {
  const [h, t] = SHOT[o.shot || 'mid']
  const d = document.createElement('div')
  d.className = `who ${x < 50 ? 'l' : 'r'} ${o.act ? 'act' : HOT.includes(o.mood) ? 'hot' : 'quiet'} ${talk ? 'talking' : ''}`
  d.style.cssText = `--h:${h}vh;--t:${t}vh;--x:${x}%`
  d.innerHTML = `<div>${figure(o.who, o.mood, o.pose || 'stand', { talk, view: FULL })}</div>`
  return d
}
let fxOff
function cut(bg, dot, lines) {
  fxOff?.()
  el.hidden = false
  const c = document.createElement('div'); c.className = 'cut'; c.style.background = bg
  if (ART[bg]) c.innerHTML = ART[bg]
  else c.innerHTML = `<div class="dots" style="--dot:${dot}"></div>`
  if (lines) {
    const cv = document.createElement('canvas'); cv.className = 'fx'; c.append(cv)
    let t = 1
    fxOff = onUpdate((_, r) => { t += r; if (t > (G.calm ? 0.4 : 0.085)) { t = 0; speedLines(cv, lines) } })
  }
  el.replaceChildren(c)
  return c
}
export function closeStage() { fxOff?.(); fxOff = null; el.hidden = true; el.replaceChildren() }

function advance(cutEl, text, id) {
  const tx = cutEl.querySelector('.tx')
  return new Promise((res) => {
    let n = 0, t = 0, beep = 0
    const words = tx ? text : ''
    if (tx) { tx.innerHTML = `<span></span><span style="visibility:hidden"></span>` }
    const paint = () => { if (tx) { tx.children[0].textContent = words.slice(0, n); tx.children[1].textContent = words.slice(n) } }
    const done = () => { offU(); offK(); el.removeEventListener('click', go); res() }
    const go = () => { if (n < words.length) { n = words.length; paint(); stopTalk() } else { sfx.ui(); done() } }
    const stopTalk = () => cutEl.querySelectorAll('.talking').forEach((e) => e.classList.remove('talking'))
    const offU = onUpdate((_, r) => {
      if (G.skip) return done()
      t += r
      const want = Math.min(words.length, Math.floor(t * 46))
      if (want > n) { n = want; paint(); if (n - beep > 3) { beep = n; sfx.talk(VOICE[id] * (0.94 + Math.random() * 0.12)) } if (n >= words.length) stopTalk() }
    })
    const offK = onPress((k) => { if (['Space', 'Enter', 'KeyE'].includes(k)) go() })
    el.addEventListener('click', go)
    paint()
  })
}

/**
 * One line of dialogue = one drawn cut.
 * { who, mood, pose, shot, text, kind: 'say'|'think'|'shout', vs: {who, mood, pose}, bg, side }
 */
export async function say(o) {
  if (G.skip) return
  const c = CAST[o.who], kind = o.kind || 'say', right = o.side ? o.side === 'r' : o.who !== 'jun'
  const hot = kind === 'shout' || o.lines
  const dark = kind === 'think'
  const C = cut(o.bg || (dark ? '#dff4fb' : c.bg), dark ? '#b5e2f1' : c.dot, hot ? { x: right ? 0.68 : 0.32, y: 0.4, inner: 0.27, color: '#fff', n: 110, w: 1.4 } : null)
  sfx.cut(); if (kind === 'shout') sfx.slam()
  if (o.vs) {
    // split panel: whoever speaks owns more of the frame
    const v = CAST[o.vs.who], a = right ? 40 : 66, b = right ? 28 : 54
    const P = (poly, bg, dot) => { const p = document.createElement('div'); p.className = 'panel'; p.style.cssText = `clip-path:polygon(${poly});background:${bg}`; p.innerHTML = `<div class="dots" style="--dot:${dot}"></div>`; return p }
    const L = `0 0,${a}% 0,${b}% 100%,0 100%`, R = `${a}% 0,100% 0,100% 100%,${b}% 100%`
    const me = P(right ? R : L, c.bg, c.dot), it = P(right ? L : R, v.bg, v.dot)
    if (hot) me.append(C.querySelector('.fx'))
    me.append(who(o, right ? 72 : 27, true)); it.append(who({ ...o.vs, shot: o.vs.shot || o.shot }, right ? 16 : 83, false))
    C.append(it, me)
    C.insertAdjacentHTML('beforeend', `<svg class="edge" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M${a} -1 L${b} 101" stroke="#10213f" stroke-width="1.3"/></svg>`)
  } else C.append(who(o, right ? 72 : 27, true))
  const ln = document.createElement('div'); ln.className = 'line ' + kind
  ln.style.cssText = `--lx:${o.vs ? (right ? 45 : 57) : right ? 28 : 70}%;--ly:${o.vs ? 80 : 52}%`
  const nm = document.createElement('div'); nm.className = 'nm'; nm.append(flagEl(c.flag, 24), c.name.split(' ').slice(0, c.name.startsWith('Capt') ? 2 : 1).join(' '))
  const tx = document.createElement('div'); tx.className = 'tx'; tx.setAttribute('aria-label', o.text)
  ln.append(nm, tx); C.append(ln)
  C.insertAdjacentHTML('beforeend', `<div class="nextkey"><kbd>Space</kbd> Next</div><button class="skip">Skip scene (Q)</button>`)
  C.querySelector('.skip').onclick = (e) => { e.stopPropagation(); G.skip = true }
  await advance(C, o.text, o.who)
}

/** A wordless action panel that plays itself: a character pose or a piece of art, with a sound word. */
export async function shot({ who: id, mood = 'fire', pose = 'kick', art, word, dur = 0.85, sound, x = 55, shot: sh = 'mid', side }) {
  if (G.skip) return
  const c = id && CAST[id]
  const C = cut(art || c.bg, c?.dot, art ? null : { x: x / 100, y: 0.45, inner: 0.2, n: 150, w: 1.8, color: '#fff' })
  if (id) { const w = who({ who: id, mood, pose, act: true, shot: sh }, x, false); if (side) w.style.setProperty('--t', side); C.append(w) }
  if (word) C.insertAdjacentHTML('beforeend', `<div class="sfx">${word}</div>`)
  sfx.cut(); sound && sfx[sound]()
  await wait(dur, true)
}
export async function scoreCard(gul, irq, sub, mine) {
  if (G.skip) return
  fxOff?.(); fxOff = null; el.hidden = false
  el.innerHTML = `<div class="card ${mine ? 'g' : ''}"><div class="big">${gul}–${irq}</div><div class="sub">${sub}</div></div>`
  sfx.slam(); sfx.roar(mine ? 1 : 0.6)
  await wait(1.35, true)
}
export async function awakenCard() {
  if (G.skip) return
  fxOff?.(); fxOff = null; el.hidden = false
  el.innerHTML = `<div class="wake">${ART.dead}</div>`
  sfx.dead()
  await wait(1.5, true)
  if (G.skip) return
  el.innerHTML = `<div class="wake"><div class="who hot r" style="--h:300vh;--t:-26vh;--x:80%"><div>${figure('jun', 'fire', 'stand', { view: FULL })}</div></div><div class="t"><h2>Dead<br>Touch</h2><p>Time it perfectly and the ball stops dead. No bounce, no second touch, and no time for the keeper to set.</p></div><div class="nextkey"><kbd>Space</kbd> Use it</div></div>`
  sfx.slam()
  await advance(el, '', 'jun')
}
