// Controls on the screen for phones. A laptop never loads any of this: PHONE is false and every function returns early.
import { G, PHONE, stick, mouse, keys, press, release, onUpdate } from './engine.js'

const hud = document.getElementById('hud')
const CODE = { Space: 'Space', 'Hold F': 'KeyF', E: 'KeyE' }
const NAME = { 'Cut past a tackle': 'Cut', 'Cut away when both show !': 'Cut away', 'First touch': 'Touch', 'Keep your hand there': 'Hold' }
const HINT = { Aim: 'Drag to aim', 'Move your gloves': 'Drag to move your gloves', 'Point at a voice': 'Tap a name to pass', 'Point at her voice': 'Tap her voice to pass', 'Point at a runner': 'Tap a runner to choose' }
// The hints are written for a keyboard. These are the same hints for a thumb, most exact first.
const WORDS = [
  [/Tap, tap, tap, then press Space/, 'Listen for three bounces, then tap'], [/Three taps, evenly spaced\. Press Space/, 'Three bounces, evenly spaced. Tap'],
  [/press Space to cut past/, 'tap Cut to get past'], [/Press Space as soon as/, 'Tap Cut away as soon as'],
  [/Point the mouse at her voice and press E/, 'Tap her voice'], [/Point at it and press E/, 'Tap it'],
  [/Press E while the words/, 'Tap her voice while the words'], [/press E to send/, 'tap Send to send'],
  [/Press E/, 'Tap Pass'], [/Press Space/, 'Tap'], [/press Space/, 'tap'],
  [/Hold F to keep/, 'Hold the button to keep'], [/Hold F/, 'Hold Shoot'], [/hold F/, 'hold Shoot'],
  [/Move the mouse\. Put/, 'Drag your thumb. Put'], [/with the mouse/, 'with your thumb'], [/Point at a teammate/, 'Tap a teammate'],
]
export const words = (t) => PHONE && t ? WORDS.reduce((s, [a, b]) => s.replace(a, b), t) : t

let ui = {}, chosen = null
/** Draw the controls one moment needs. help is the same list the laptop shows as keys. */
export function pad(help) {
  if (!PHONE) return
  const has = (k) => help.some((h) => h[0] === k), mouseTo = help.find((h) => h[0] === 'Mouse')?.[1]
  ui = { stick: has('WASD') || has('A D'), sprint: has('Shift'), taps: /^Point/.test(mouseTo || ''), pass: mouseTo !== 'Point at a runner', drag: !!mouseTo && !/^Point|^Move Jun/.test(mouseTo) }
  const keysOn = help.filter(([k]) => CODE[k] && !(k === 'E' && ui.taps && ui.pass))
  // with a single button there is nothing to miss, so the whole screen works as that button
  ui.any = keysOn.length === 1 && keysOn[0][0] === 'Space' && !ui.stick ? 'Space' : null
  chosen = null; mouse.x = mouse.y = 0
  if (!ui.stick) { stick.x = stick.y = 0; keys.delete('ShiftLeft') }
  const hint = ui.sprint ? 'Push to the edge to sprint' : has('A D') ? 'Move Jun' : HINT[mouseTo]
  const p = document.createElement('div'); p.className = 'pad'
  p.innerHTML = `${ui.stick ? '<div class="stick"><i></i></div>' : ''}${hint ? `<span class="tip">${hint}</span>` : ''}<div class="keys">${keysOn.map(([k, t]) => `<b class="key" data-k="${k}" data-c="${CODE[k]}">${NAME[t] || (k === 'Hold F' ? 'Shoot' : t)}</b>`).join('')}</div>`
  hud.append(p)
}

// ---------- fingers ----------
const fingers = new Map(), R = 46 // how far the stick travels before it counts as a sprint
const nub = (f) => {
  const s = hud.querySelector('.stick'); if (!s) return
  s.classList.toggle('live', !!f); s.classList.toggle('fast', keys.has('ShiftLeft') && !!f)
  s.style.cssText = f ? `left:${f.x}px;top:${f.y}px;bottom:auto` : ''
  s.firstChild.style.transform = f ? `translate(${f.dx}px,${f.dy}px)` : ''
}
/** The name or word closest to a finger, if one is close enough to be meant. */
function nameAt(x, y) {
  let best = 56, hit = null
  for (const n of hud.querySelectorAll('.call.on, .voice')) {
    if (getComputedStyle(n).visibility === 'hidden') continue
    const r = n.getBoundingClientRect(), d = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom))
    if (d < best) { best = d; hit = n }
  }
  return hit
}
function down(e) {
  const pad = e.target.closest?.('.pad'); if (!pad || G.paused) return
  e.preventDefault()
  const key = e.target.closest('.key')
  if (key) { fingers.set(e.pointerId, { code: key.dataset.c }); key.classList.add('down'); press(key.dataset.c); return }
  if (ui.any) { press(ui.any); release(ui.any); return }
  if (ui.taps) { const n = nameAt(e.clientX, e.clientY); if (n) chosen = { n, wait: ui.pass ? 2 : 0 }; return }
  if (ui.stick) {
    if (e.clientX > innerWidth * 0.55 || [...fingers.values()].some((f) => f.stick)) return
    const f = { stick: true, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; fingers.set(e.pointerId, f); nub(f)
  } else if (ui.drag) fingers.set(e.pointerId, { drag: true, x: e.clientX, y: e.clientY })
}
function move(e) {
  const f = fingers.get(e.pointerId); if (!f) return
  if (f.stick) {
    let x = e.clientX - f.x, y = e.clientY - f.y; const l = Math.hypot(x, y), far = R + 14
    if (l > far) { x *= far / l; y *= far / l }
    f.dx = x; f.dy = y
    stick.x = l > 9 ? x / far : 0; stick.y = l > 9 ? y / far : 0
    if (ui.sprint && l > R) keys.add('ShiftLeft'); else keys.delete('ShiftLeft')
    nub(f)
  } else if (f.drag) {
    // a short thumb movement has to cover the whole goal
    const k = 4.4 / innerWidth
    mouse.x = Math.max(-1, Math.min(1, mouse.x + (e.clientX - f.x) * k)); mouse.y = Math.max(-1, Math.min(1, mouse.y - (e.clientY - f.y) * k * 1.6))
    f.x = e.clientX; f.y = e.clientY
  }
}
function up(e) {
  const f = fingers.get(e.pointerId); if (!f) return
  fingers.delete(e.pointerId)
  if (f.stick) { stick.x = stick.y = 0; keys.delete('ShiftLeft'); nub(null) }
  if (f.code) { release(f.code); hud.querySelectorAll(`.key[data-c="${f.code}"]`).forEach((n) => n.classList.remove('down')) }
}
export function letGo() { fingers.clear(); stick.x = stick.y = 0; nub(null); hud.querySelectorAll('.key.down').forEach((n) => n.classList.remove('down')) }

/** Ask for a full screen on its side. iPhones refuse, and the game works without it. */
export async function fullScreen() {
  if (!PHONE) return
  try { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape') } catch { /* not allowed here */ }
}
/** Cover the game while the phone is upright. changed(true) runs when it turns upright. */
export function watchTurn(changed) {
  if (!PHONE) return
  const d = document.createElement('div'); d.id = 'turn'
  d.innerHTML = '<svg viewBox="0 0 120 120" width="120" height="120"><g class="ph"><rect x="36" y="14" width="48" height="92" rx="9" fill="#fff" stroke="#10213f" stroke-width="6"/><rect x="45" y="26" width="30" height="62" fill="#1fa463" stroke="#10213f" stroke-width="4"/><path d="M45 57h30" stroke="#fff" stroke-width="3"/><circle cx="60" cy="97" r="3.5" fill="#10213f"/></g></svg><h2>Turn your phone sideways</h2><p>Saltline is played in landscape. If the screen does not turn, switch off rotation lock.</p>'
  document.body.append(d)
  let was = null
  const look = () => { const now = innerHeight > innerWidth; if (now === was) return; was = now; d.hidden = !now; changed(now) }
  addEventListener('resize', look); look()
}

if (PHONE) {
  document.body.classList.add('phone')
  addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up)
  addEventListener('contextmenu', (e) => e.preventDefault())
  // a chosen name moves with its player, so the choice has to follow it
  onUpdate(() => {
    if (!chosen) return
    if (!chosen.n.isConnected) { chosen = null; return }
    mouse.x = parseFloat(chosen.n.style.left) / 50 - 1; mouse.y = 1 - parseFloat(chosen.n.style.top) / 50
    if (chosen.wait && --chosen.wait === 0) { chosen = null; press('KeyE'); release('KeyE') }
  })
}
