// The playable parts: receiving a pass, running with the ball, passing and shooting.
import * as THREE from 'three'
import { pad, words } from './touch.js'
import { speak } from './voice.js'
import { G, PHONE, axis, camera, keys, mouse, onPress, onUpdate, wait, damp, lerp, ease, view, scene } from './engine.js'
import { bust, CAST } from './portraits.js'
import { GLOVE } from './art.js'
import { speedLines } from './stage.js'
import { sfx } from './audio.js'
import { cheer, hitNet, setPlace } from './world.js'

const clampN = (v, a, b) => Math.max(a, Math.min(b, v))
const V = (x, y, z) => new THREE.Vector3(x, y, z)
const $ = (id) => document.getElementById(id)
const hud = $('hud'), fp = $('fp'), world = $('world'), linesCv = $('lines')
let A, ball
export const setActors = (a, b) => {
  A = a; ball = b
  ball.on = { net: (s, x, y) => { hitNet(s, x, y); sfx.net() }, rail: () => { if (ball.speed > 3) sfx.rail() }, bounce: (v) => { if (v > 1.6) sfx.touch() } }
}
/** The parts of this file that the later moves in moves.js build on. */
export const kit = { hud, fp, get A() { return A }, get ball() { return ball }, get cam() { return cam }, base: (...a) => base(...a), add: (...a) => add(...a), project: (...a) => project(...a), lines: (o) => lines(o), fpv: (...a) => fpv(...a), popScore: () => popScore(), flash: (...a) => flash(...a), view: (f) => { mode = f }, hill: (x) => hill(x), wade: (p) => (view.wade ? view.wade(p) : 1) }
export const stats = { retries: 0, best: null, dead: 0, shot: 0, calls: 0 }

// ---------- who is playing, and where ----------
const KAMOME = ['jun', 'oda', 'minato', 'hayate', 'sora']
export const rival = { code: 'TET', color: '#c9202b', keeper: 'gou', squad: ['toma', 'kuroda', 'reiji', 'shun', 'gou'], place: 'ferry', extras: [] }
/** The ferry crossing after a match away from home: nobody from the other team is on board. */
export function goAboard() { setPlace('ferry'); [...rival.squad, ...rival.extras].forEach((i) => A[i].show(false)) }
export function setMatch(o) {
  Object.assign(rival, { extras: [] }, o); setPlace(rival.place)
  for (const [id, a] of Object.entries(A)) { a.show(KAMOME.includes(id) || rival.squad.includes(id) || rival.extras.includes(id)); a.pose = null }
}
/** On a tilted pitch, running uphill (+x) is slower and downhill is faster. */
const hill = (x) => 1 - x * view.slope * 1.5

// ---------- HUD ----------
export const score = { g: 0, i: 0, min: 0 }
function base(task, help) {
  hud.hidden = false
  hud.innerHTML = `<div class="score"><span><i style="background:#ffd21f"></i>KAM</span><span class="n">${score.g} – ${score.i}</span><span>${rival.code}<i style="background:${rival.color}"></i></span><span class="min">${score.min}'</span></div>
  <div class="task">${words(task)}</div><div class="help">${PHONE ? '' : help.map(([k, t]) => `<div data-k="${k}"><kbd>${k}</kbd>${t}</div>`).join('')}</div>`
  pad(help)
}
const add = (cls, html = '') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; hud.append(d); return d }
export const clearHud = () => { hud.hidden = true; hud.innerHTML = ''; fp.innerHTML = ''; lines(null); barks.replaceChildren() }
function project(p, node, oy = 0) {
  const v = p.clone(); v.y += oy; v.project(camera)
  const off = v.z > 1
  node.style.left = `${THREE.MathUtils.clamp((v.x * 0.5 + 0.5) * 100, 5, 95)}%`
  node.style.top = `${THREE.MathUtils.clamp((-v.y * 0.5 + 0.5) * 100, 14, 92)}%`
  node.style.visibility = off ? 'hidden' : ''
}
/** A character calls out during play: small face, short line, never stops the game. */
const barks = document.createElement('div'); barks.id = 'barks'; document.body.append(barks)
export function bark(who, mood, text, d = 2.4) {
  const n = document.createElement('div'); n.className = 'bark talking'; n.style.setProperty('--c', CAST[who].bg)
  n.innerHTML = `<div class="face">${bust(who, mood, 0.4)}</div><p>${text}</p>`; barks.replaceChildren(n); const said = speak(who, text); if (!said) sfx.talk(who === 'oda' ? 1.5 : 1)
  d = Math.max(d, said + 0.3); wait(said || 0.9, true).then(() => n.classList.remove('talking')); wait(d, true).then(() => n.remove())
}
export async function toast(t, cls = '', sub = '', d = 0.9) { const n = add('toast ' + cls, t + (sub ? `<small>${words(sub)}</small>` : '')); await wait(d, true); n.remove() }

let lineOpt = null, lineT = 0
function lines(o) { lineOpt = o; if (!o) { linesCv.width = 1 } }
onUpdate((_, r) => { if (!lineOpt) return; lineT += r; if (lineT > (G.calm ? 0.4 : 0.08)) { lineT = 0; speedLines(linesCv, lineOpt) } })

export async function impact() {
  if (G.calm) return wait(0.12, true)
  world.className = 'impact'; await wait(0.07, true); world.className = 'impact inv'; await wait(0.06, true); world.className = 'impact'; await wait(0.05, true); world.className = ''
}

// ---------- camera ----------
const cam = { p: V(0, 5, 20), l: V(0, 1, 0), fov: 50, shake: 0 }
let mode = null
onUpdate((dt, real) => {
  if (mode) mode(dt, real)
  cam.shake = damp(cam.shake, 0, 7, real)
  const s = G.calm ? 0 : cam.shake
  camera.position.copy(cam.p).add(V((Math.random() - 0.5) * s, (Math.random() - 0.5) * s, 0))
  camera.lookAt(cam.l)
  camera.rotateZ(G.calm || view.slope ? 0 : Math.sin(G.time * 0.7) * 0.007) // the ferry never quite sits still
  if (Math.abs(camera.fov - cam.fov) > 0.01) { camera.fov = cam.fov; camera.updateProjectionMatrix() }
})
export function orbit() {
  mode = () => { const a = Math.sin(G.time * 0.09) * 0.45 - 0.25; cam.p.set(Math.sin(a) * 30, 9, Math.cos(a) * 30 + 2); cam.l.set(3, 3, -8); cam.fov = 42 }
}
const fpv = (look, k = 9, fov = 58) => (dt, real) => {
  const a = A.jun.pos
  cam.p.lerp(V(a.x, 1.62, a.z), 1 - Math.exp(-14 * real))
  cam.l.lerp(look(), 1 - Math.exp(-k * real)); cam.fov = damp(cam.fov, fov, 8, real)
}

// ---------- first-person boot (2D, like everything human in this game) ----------
function boot() {
  fp.innerHTML = `<div class="boot"><svg viewBox="0 0 260 520"><g transform="translate(0 520) scale(1 -1)" stroke="#10213f" stroke-width="9" stroke-linejoin="round"><path d="M70 -20 H190 L176 330 H92Z" fill="#ffd21f"/><path d="M150 -20 H190 L176 330 H144Z" fill="#e6b000"/><path d="M76 40 H187 L186 74 H78Z" fill="#fff"/><path d="M84 312 Q134 292 182 312 Q206 400 196 470 Q134 512 72 470 Q62 400 84 312Z" fill="#1c5fd1"/><path d="M74 458 Q134 500 194 458" fill="none" stroke="#fff"/><path d="M108 352 H160 M104 384 H164 M104 416 H164" stroke="#fff" stroke-linecap="round"/></g></svg></div>`
  const b = fp.firstElementChild
  b.style.transform = 'translate(-50%,52%) rotate(5deg)'
  return { up: () => { b.style.transform = 'translate(-58%,0%) rotate(-4deg)' }, swing: () => { b.style.transform = 'translate(-66%,-24%) rotate(-10deg) scale(1.1)' }, rest: () => { b.style.transform = 'translate(-50%,52%) rotate(5deg)' } }
}

// ---------- 1. first touch ----------
/**
 * Ball flies to Jun. Press Space as the ring meets the circle. need: seconds of allowed error.
 * blind: no ring. The ball taps three times on its way in and the fourth beat is the touch.
 * echoes: [{ dt, x }] false rings that close dt seconds before or after the real one and drift x percent of the screen off the ball.
 */
export async function touch({ from, curl = 0, echoes = [], time = 1.5, need = 0.2, perfect = 0.075, slow = 1, task, awakened = false, blind = false, chasers = [] }) {
  base(task, [['Space', 'First touch']])
  const J = A.jun; J.show(false); J.stop()
  ball.place(from.x, from.y, from.z); ball.color('#ffffff')
  const foot = V(J.pos.x, 0.25, J.pos.z - 1.0)
  cam.p.set(J.pos.x, 1.62, J.pos.z); cam.l.copy(ball.pos)
  mode = fpv(() => V(lerp(ball.pos.x, foot.x, 0.25), blind ? 0.7 : ball.pos.y * 0.7 + 0.1, ball.pos.z), 14)
  const leg = boot()
  const ring = add('ringui', `<svg viewBox="-85 -85 170 170"><circle r="40" fill="none" stroke="#10213f" stroke-width="15"/><circle r="40" fill="none" stroke="${awakened ? '#ffd21f' : '#fff'}" stroke-width="8"/><circle class="o" r="80" fill="none" stroke="#10213f" stroke-width="13"/><circle class="o" r="80" fill="none" stroke="#e8352b" stroke-width="7"/></svg>`)
  const outs = ring.querySelectorAll('.o')
  if (blind) ring.style.opacity = 0
  const beat = time / 4; let beats = 0, dots = null
  if (blind) { dots = add('beats', '<i></i><i></i><i></i><i></i>') }
  const fakes = echoes.map((e) => { const n = add('ringui', ring.innerHTML); return { ...e, n, o: n.querySelectorAll('.o'), T: time + e.dt } })
  if (awakened) lines({ color: 'rgba(255,255,255,.95)', n: 70, inner: 0.36, y: 0.55 })
  await wait(0.45, true)
  sfx.kick(); G.scale = slow; echoes.forEach((_, i) => wait(0.2 + i * 0.2, true).then(() => sfx.kick()))
  if (!blind) ball.kick(foot, time, { curl })
  return new Promise((res) => {
    let t = 0, over = false
    const end = async (grade, err) => {
      if (over) return; over = true
      offU(); offK()
      const heard = grade === 'miss' && err < 0 && fakes.some((f) => Math.abs(t - f.T) < 0.2)
      fakes.forEach((f) => f.n.remove()); dots?.remove()
      const good = grade !== 'miss'
      if (good) {
        ball.place(foot.x, 0.115, foot.z); leg.up()
        stats.best = Math.min(stats.best ?? 9, Math.abs(err))
        ring.remove()
        if (grade === 'dead') { stats.dead++; sfx.dead(); cam.shake = 0.2; await impact(); if (awakened) await toast('Dead Touch', 'y', '', 0.55); else await toast('Perfect', 'y', '', 0.45) }
        else { sfx.touch(); await toast('Clean', '', '', 0.35) }
      } else { sfx.fail(); ball.roll(V(3, 2.4, 6)); ring.remove(); await toast('Lost it', 'r', heard ? 'That ring was an echo. Watch the ball and use the ring that stays on it.' : blind ? 'Three taps, evenly spaced. Press Space where the fourth would be.' : err < 0 ? 'Too early. Wait for the ring to meet the circle.' : 'Too late. Press as the ring meets the circle.', 1.6) }
      leg.rest(); lines(null); G.scale = 1
      res({ ok: good, grade })
    }
    const offU = onUpdate((dt) => {
      t += dt
      const k = t / time
      if (blind && !over) { const q = Math.min(k, 1); ball.pos.set(lerp(from.x, foot.x, q), 0.115 + Math.abs(Math.sin(q * Math.PI * 4)) * 0.8 * (1 - q * 0.6), lerp(from.z, foot.z, q)) }
      outs.forEach((o) => o.setAttribute('r', Math.max(4, 40 + (1 - k) * 78)))
      project(ball.pos, ring)
      if (blind && beats < 3 && t >= beat * (beats + 1)) { dots.children[beats].className = 'on'; beats++; sfx.step((ball.pos.x - J.pos.x) / 8); echoWord('tap', V(ball.pos.x, 0.8, ball.pos.z), { d: 0.5 }) }
      for (const f of fakes) {
        const q = t / f.T; if (q > 1.12) { f.n.style.display = 'none'; continue }
        f.o.forEach((o) => o.setAttribute('r', Math.max(4, 40 + (1 - q) * 78))); project(ball.pos, f.n); f.n.style.left = clampN(parseFloat(f.n.style.left) + f.x * Math.min(1, k * 2.2), 8, 92) + '%'
      }
      for (const c of chasers) c.face(J.pos)
      if (t > time + need) end('miss', 1)
    })
    const offK = onPress((c) => { if (c !== 'Space' || t < time * 0.25) return; const e = t - time; end(Math.abs(e) <= perfect ? 'dead' : Math.abs(e) <= need ? 'clean' : 'miss', e) })
  })
}

// ---------- 2. on the ball ----------
/** Third-person run. Resolves 'shoot' | 'pass' | 'lost', or 'there' once Jun is past `until`. */
export function run({ defenders, task, help, canShoot = true, mate = null, range = -6, until = null }) {
  const J = A.jun; J.show(true); fp.innerHTML = ''
  base(task, help)
  ball.give(J)
  const st = add('stam', '<b></b>').firstElementChild
  const mk = mate && add('mark'), warn = defenders.map(() => { const w = add('mark warn', '!'); w.style.visibility = 'hidden'; return w })
  let stam = 1, dash = 0, cool = 0, dir = V(0, 0, -1), yaw = 0, open = false, t = 0, over = false, lastLunge = -9
  const D = defenders.map((a) => ({ a, s: 'chase', t: 0 }))
  const P = V(J.pos.x, 3.3, J.pos.z + 6.4)
  let intro = 0
  mode = (dt, real) => {
    intro = Math.min(1, intro + real * 1.9)
    yaw = damp(yaw, -mouse.x * 0.35, 5, real)
    P.set(J.pos.x + Math.sin(yaw) * 6.4, 3.1, J.pos.z + Math.cos(yaw) * 6.4)
    cam.p.lerp(P, 1 - Math.exp(-(4 + intro * 6) * real))
    cam.l.lerp(V(J.pos.x - Math.sin(yaw) * 5, 1.15, J.pos.z - Math.cos(yaw) * 5), 1 - Math.exp(-10 * real))
    cam.fov = damp(cam.fov, dash > 0 ? 66 : keys.has('ShiftLeft') && stam > 0.05 ? 60 : 53, 6, real)
  }
  sfx.roar(0.25)
  return new Promise((res) => {
    const finish = (r) => { if (over) return; over = true; offU(); offK(); lines(null); J.stop(); D.forEach((d) => d.a.stop()); res(r) }
    const lose = async () => {
      if (over) return; over = true; offU(); offK(); lines(null); J.stop(); sfx.save(); sfx.fail(); cam.shake = 0.35
      ball.roll(V((Math.random() - 0.5) * 8, 3, 7)); D.forEach((d) => d.a.stop())
      await toast('Tackled', 'r', 'Watch for the ! and press Space to cut past.', 1.6); res('lost')
    }
    const offK = onPress((c) => {
      if (c === 'Space' && cool <= 0) { dash = 0.32; cool = 0.7; sfx.touch() }
      if (c === 'KeyF' && canShoot) { if (J.pos.z < range) finish('shoot'); else flash(hud.querySelector('.task'), 'Too far out. Get closer first.') }
      if (c === 'KeyE' && mate) { if (open) finish('pass'); else flash(hud.querySelector('.task'), `${mate.label} is covered. Draw the defender in.`) }
    })
    const offU = onUpdate((dt) => {
      t += dt; dash -= dt; cool -= dt
      const { x, z } = axis(), mv = V(x, 0, z); const moving = mv.lengthSq() > 0
      if (moving) { mv.normalize().applyAxisAngle(V(0, 1, 0), yaw); dir.lerp(mv, 1 - Math.exp(-14 * dt)).normalize() }
      const spr = keys.has('ShiftLeft') && moving && stam > 0.02
      stam = THREE.MathUtils.clamp(stam + (spr ? -0.4 : 0.2) * dt, 0, 1); st.style.transform = `scaleX(${stam})`
      const sp = dash > 0 ? 13 : moving ? (spr ? 7.9 : 5.9) * hill(dir.x) * kit.wade(J.pos) : 0
      if (sp) J.vel.lerp((dash > 0 ? dir : dir.clone()).clone().multiplyScalar(sp), 1 - Math.exp(-13 * dt)); else J.vel.multiplyScalar(Math.exp(-9 * dt))
      J.pos.x = THREE.MathUtils.clamp(J.pos.x, -12.6, 12.6); J.pos.z = THREE.MathUtils.clamp(J.pos.z, -17.5, 21)
      if (sp > 7 && !lineOpt) lines({ color: 'rgba(255,255,255,.8)', n: 46, inner: 0.46 }); if (sp <= 7 && lineOpt) lines(null)

      D.forEach((d, i) => {
        const a = d.a, to = V(J.pos.x + J.vel.x * 0.32, 0, J.pos.z + J.vel.z * 0.32).sub(a.pos); to.y = 0
        const dist = Math.hypot(J.pos.x - a.pos.x, J.pos.z - a.pos.z); d.t += dt
        warn[i].style.visibility = 'hidden'
        if (d.s === 'chase') {
          const near = dist < 15 || t > 3
          if (near) a.vel.lerp(to.normalize().multiplyScalar(dist > 4 ? 5.7 : 4.7), 1 - Math.exp(-5 * dt)); else a.stop()
          D.forEach((o) => { if (o !== d) { const s = a.pos.clone().sub(o.a.pos); const l = s.length(); if (l < 2.4 && l > 0) a.vel.addScaledVector(s.normalize(), (2.4 - l) * 9 * dt) } })
          if (dist < 2.7 && D.every((o) => o === d || (o.s !== 'wind' && o.s !== 'lunge')) && t - lastLunge > 0.55) { lastLunge = t + 0.7; d.s = 'wind'; d.t = 0 }
        } else if (d.s === 'wind') {
          a.vel.multiplyScalar(Math.exp(-7 * dt)); project(a.pos, warn[i], 2.35)
          if (d.t > 0.34) { d.s = 'lunge'; d.t = 0; d.dir = to.normalize(); a.act('slide'); sfx.slide() }
        } else if (d.s === 'lunge') {
          a.vel.copy(d.dir).multiplyScalar(9.5 * (1 - d.t / 0.45))
          if (dash <= 0 && dist < 0.95) return lose()
          if (d.t > 0.42) { d.s = 'down'; d.t = 0; a.stop() }
        } else if (d.t > 1.25) { d.s = 'chase'; d.t = 0; a.pose = null }
        a.pos.x = THREE.MathUtils.clamp(a.pos.x, -12.6, 12.6)
      })
      if (over) return
      if (until !== null && J.pos.z < until) return finish('there')
      const near = canShoot && J.pos.z < range
      hud.querySelector('[data-k="Hold F"]')?.classList.toggle('on', near)
      const K = A[rival.keeper]; K.pos.x = damp(K.pos.x, J.pos.x * 0.14, 3, dt); K.face(J.pos)
      if (mate) {
        const a = mate.a, line = a.pos.clone().sub(J.pos), L = line.length(); line.normalize()
        open = L < 17 && J.pos.z < mate.after && D.every((d) => { const r = d.a.pos.clone().sub(J.pos), al = r.dot(line); return al < 0 || al > L || r.addScaledVector(line, -al).length() > 1.15 })
        mk.className = 'mark' + (open ? ' open' : ''); mk.innerHTML = open ? `<kbd>E</kbd> ${mate.label} is open!` : mate.label
        project(a.pos, mk, 2.1); hud.querySelector('[data-k="E"]')?.classList.toggle('on', open)
      }
    })
  })
}
function flash(n, t) { const o = n.dataset.o || (n.dataset.o = n.textContent); n.textContent = words(t); clearTimeout(n._t); n._t = setTimeout(() => { n.textContent = o }, 1300); sfx.fail() }

// ---------- 3. the shot ----------
/**
 * First person. scripted 'save': any shot on target counts and the keeper gets to it. Otherwise beat his lean.
 * scripted 'tip': he pushes it over the bar. 'bar': it hits the bar. calls: Oda shouts for the ball, but Jun is not listening and E does nothing.
 * eye: Keeper's Eye. He stands still until he commits. Wait for the yellow foot, then shoot to the other side.
 * flat: he stands with both feet flat and does not lean. Only a low shot to his left goes in.
 * block: a defender who gets her face in the way of any shot on target. feints: how often he pretends first. talk: [seconds, mood, text] lines he says while you wait.
 */
export async function shoot({ scripted = null, limit = 3.4, task, hint, eye = false, feints = 0, talk = [], block = null, calls = false, flat = false }) {
  const J = A.jun, K = A[rival.keeper]; J.show(false); J.stop()
  J.pos.x = THREE.MathUtils.clamp(J.pos.x, -8, 8); if (J.pos.z > -7) J.pos.z = -7
  base(task, [['Mouse', 'Aim'], ['Hold F', eye ? 'Charge and wait' : 'Charge, release to shoot'], ...(eye ? [['Release', 'Shoot when his foot turns yellow']] : []), ...(calls ? [['E', 'Pass to Oda']] : [])])
  if (hint) add('mark', '').remove()
  const foot = V(J.pos.x + 0.18, 0.115, J.pos.z - 1.35)
  ball.place(foot.x, foot.y, foot.z)
  const gz = -22, leg = boot()
  cam.p.set(J.pos.x, 1.7, J.pos.z + 0.6)
  mode = fpv(() => V(mouse.x * 0.7 + J.pos.x * 0.12, 0.75 + mouse.y * 0.25, gz), 9, eye || flat ? 34 : 58) // Keeper's Eye looks closer at the keeper
  const aim = add('aim', `<svg viewBox="-32 -32 64 64"><g fill="none" stroke="#10213f" stroke-width="9"><circle r="20"/><path d="M0 -31 V-12 M0 31 V12 M-31 0 H-12 M31 0 H12"/></g><g fill="none" stroke="#ffd21f" stroke-width="4"><circle r="20"/><path d="M0 -29 V-12 M0 29 V12 M-29 0 H-12 M29 0 H12"/></g></svg>`)
  const pw = add('power', '<b></b>'), pb = pw.firstElementChild
  lines({ color: 'rgba(255,255,255,.9)', n: 60, inner: 0.42 }); G.scale = 0.35; K.act('ready'); sfx.heart()
  const ray = new THREE.Raycaster(), pl = new THREE.Plane(V(0, 0, 1), -gz), hit = V(0, 0, 0)
  let t = 0, pow = 0, charging = false, lean = 0, beat = 0
  const feet = eye || flat ? [-1, 1].map((s) => { const n = add('foot'); n.dataset.s = s; return n }) : []
  const E = { s: 'wait', t: 0, for: 1.7, side: Math.random() < 0.5 ? -1 : 1, feints }
  const lead = [...talk]
  // Oda calls and calls. Nothing the player presses makes Jun hear it
  const shout = calls && add('call plain on', 'Jun!'); let since = 0.5
  if (shout) { shout.style.left = '17%'; shout.style.top = '56%' }
  const deaf = calls && onPress((c) => { if (c !== 'KeyE') return; const h = hud.querySelector('[data-k="E"]'); h.classList.add('dead'); h.lastChild.textContent = 'Jun is not listening'; tapped() })
  const tapped = () => { sfx.touch(); shout.style.opacity = 0.3 }
  const next = (s, dur) => { E.s = s; E.t = 0; E.for = dur; feet.forEach((n) => { n.className = 'foot' + (+n.dataset.s === E.side ? (s === 'plant' ? ' on' : s === 'feint' ? ' feint' : '') : '') }); if (s === 'plant') sfx.plant(); if (s === 'feint') sfx.touch() }
  const readKeeper = (real) => {
    E.t += real
    if (E.t > E.for) {
      if (E.s === 'wait' && E.feints > 0) { E.feints--; next('feint', 0.5) }
      else if (E.s === 'feint') { E.side *= -1; next('gap', 0.28) }
      else if (E.s === 'wait' || E.s === 'gap') next('plant', 1.2)
      else { E.side = Math.random() < 0.5 ? -1 : 1; E.feints = feints; next('wait', 0.9) }
    }
    const to = E.s === 'plant' ? E.side : E.s === 'feint' ? E.side * 0.45 : 0
    lean = damp(lean, to, 16, real); K.pos.x = J.pos.x * 0.14 + lean * 0.5; K.tilt = -lean * 0.3
    feet.forEach((n) => project(V(K.pos.x + +n.dataset.s * 0.42, 0.06, K.pos.z + 0.2), n))
  }
  const r = await new Promise((res) => {
    const off = onUpdate((_, real) => {
      t += real; beat += real; if (beat > 0.8) { beat = 0; sfx.heart() }
      // Gou shifts his weight from side to side: he can only push off the way he is leaning
      if (lead.length && t > lead[0][0]) { const [, m, x] = lead.shift(); bark(rival.keeper, m, x, 1.9) }
      if (shout && (since += real) > 1.05) { since = 0; if (!speak('oda', 'Jun!', { pan: -0.7, over: true })) sfx.call(-0.7); shout.classList.remove('on'); void shout.offsetWidth; shout.classList.add('on'); shout.style.opacity = '' }
      if (flat) { K.pos.x = J.pos.x * 0.14; K.tilt = 0; feet.forEach((n) => { n.className = 'foot feint'; project(V(K.pos.x + +n.dataset.s * 0.42, 0.06, K.pos.z + 0.2), n) }) }
      else if (eye) readKeeper(real)
      else { lean = Math.sin(t * 2.5 + 0.6); K.pos.x = J.pos.x * 0.14 + lean * 0.75; K.tilt = -lean * 0.24 }
      ray.setFromCamera(mouse, camera); ray.ray.intersectPlane(pl, hit)
      aim.style.left = `${(mouse.x * 0.5 + 0.5) * 100}%`; aim.style.top = `${(-mouse.y * 0.5 + 0.5) * 100}%`
      pw.style.left = aim.style.left; pw.style.top = `calc(${aim.style.top} ${eye ? '- 62px' : '+ 48px'})` // above the aim when his feet matter
      const held = keys.has('KeyF')
      if (held) { charging = true; pow = Math.min(eye ? 0.8 : 1, pow + real * 0.95) }
      pb.style.left = `${pow * 100}%`
      if (charging && !held) { off(); res('shot') } else if (t > limit) { off(); res(charging ? 'shot' : 'late') }
    })
  })
  aim.remove(); pw.remove(); if (calls) { deaf(); shout.remove() } lines(null); feet.forEach((n) => n.remove())
  const planted = E.s === 'plant'
  if (r === 'late') { G.scale = 1; sfx.fail(); await toast('Too slow', 'r', eye ? 'Hold F, and let go when his foot turns yellow.' : 'Hold F to charge, then let go.', 1.5); return { ok: false } }
  leg.swing(); sfx.shot(); cam.shake = 0.3; await impact()
  const to = hit.clone(); if (pow > 0.88) to.y += (pow - 0.88) * 16; if (pow < 0.3) to.y = Math.min(to.y, 0.4)
  to.y = Math.max(0.15, to.y)
  const on = Math.abs(to.x) < 2.4 && to.y < 2.2
  const sideOf = Math.sign(to.x - K.pos.x), withLean = eye ? !planted || sideOf === E.side : sideOf === Math.sign(lean)
  const gap = Math.abs(to.x - K.pos.x), reach = (withLean ? 2.7 : 0.95) + (pow < 0.5 ? 0.7 : 0)
  if (flat) return low(to, on, T0(J, to, pow), pow)
  if (block && on) return blocked(block, to, T0(J, to, pow))
  if (scripted === 'bar' && on) { to.y = 2.34; to.x = clampN(to.x, -1.6, 1.6) }
  const saved = on && scripted !== 'bar' && (scripted === 'save' || scripted === 'tip' || gap < reach)
  const speed = lerp(17, 34, pow); stats.shot = Math.round(speed * 3.6)
  const T = J.pos.distanceTo(to) / speed
  G.scale = 0.55
  if (eye) lean = planted ? E.side : sideOf
  K.dive = saved ? sideOf : withLean ? sideOf : Math.sign(lean); K.act('dive')
  if (saved) K.run(to.x - sideOf * 0.8, -21.4, 12); else K.run(K.pos.x + K.dive * 1.3, -21.5, 7)
  const target = saved ? V(to.x, to.y, -21.3) : to
  mode = fpv(() => ball.pos, 12)
  ball.color('#ffd21f'); await ball.kick(target, T, { curl: clampN(to.x - J.pos.x * 0.2, -1, 1) * 7 })
  if (scripted === 'bar' && on) { sfx.post(); cam.shake = 0.5; await impact(); ball.roll(V(-to.x, 4, 9)); sfx.roar(0.6); await wait(0.7, true); G.scale = 1; return { ok: true, bar: true } }
  if (scripted === 'tip' && saved) { sfx.touch(); cam.shake = 0.2; ball.roll(V(sideOf * 2.5, 5.4, -6)); sfx.roar(0.8); cheer(2); await wait(0.9, true); G.scale = 1; return { ok: true, saved: true } }
  if (saved) {
    sfx.save(); cam.shake = 0.2; ball.roll(V(sideOf * 7, 3, 5)); await wait(0.35, true); G.scale = 1
    if (scripted === 'save') return { ok: true, saved: true }
    await toast('Saved', 'r', eye && !planted ? 'You shot before he moved. Wait for the yellow foot.' : pow < 0.5 ? 'More power, and shoot away from his lean.' : 'He was leaning that way. Go the other side.', 1.8); return { ok: false }
  }
  if (!on) { G.scale = 1; ball.roll(V(to.x * 0.3, 4, -12)); sfx.fail(); await toast(to.y >= 2.2 ? 'Over the bar' : 'Wide', 'r', pow > 0.88 ? 'Too much power. Release in the yellow.' : 'Keep the aim inside the posts.', 1.6); return { ok: false } }
  score.g++; popScore(); sfx.roar(1); cheer(3); cam.shake = 0.4; await wait(0.7, true); G.scale = 1
  return { ok: true }
}

const T0 = (J, to, pow) => J.pos.distanceTo(to) / lerp(17, 34, pow)
/** Wataru goes the right way every time. Only his left knee can be beaten. */
async function low(to, on, T, pow) {
  const J = A.jun, K = A[rival.keeper], s = Math.sign(to.x - K.pos.x) || 1, weak = on && to.x > 0.85 && to.y < 0.85
  G.scale = 0.42; K.dive = s; K.act('dive'); K.run(to.x - s * 0.85, -21.4, on ? 11 : 5); ball.color('#ffd21f'); mode = fpv(() => ball.pos, 12, 40)
  await ball.kick(on && !weak ? V(to.x, to.y, -21.3) : to, T, { curl: clampN(to.x, -1, 1) * 4 })
  if (weak) { K.act('slump'); score.g++; popScore(); cam.shake = 0.3; await wait(1.1, true); G.scale = 1; return { ok: true } }
  if (on) { sfx.save(); cam.shake = 0.2; ball.roll(V(s * 7, 3, 5)); await wait(0.35, true) } else { sfx.fail(); ball.roll(V(to.x * 0.3, 4, -12)) }
  G.scale = 1; await toast(on ? 'Saved' : pow > 0.88 ? 'Too much power' : 'Wide', 'r', on ? 'He told you himself. Low, on his left. That is your right.' : 'Release in the yellow, inside the posts.', 2); return { ok: false }
}
/** The keeper is beaten, but somebody is standing on the line. */
async function blocked(id, to, T) {
  const B = A[id], K = A[rival.keeper], s = Math.sign(to.x - K.pos.x) || 1
  G.scale = 0.42; K.dive = -s; K.act('dive'); K.run(K.pos.x - s * 1.4, -21.4, 7)
  B.show(true); B.place(to.x + s * 1.5, -21, 0); B.run(to.x, -21, 9)
  mode = fpv(() => ball.pos, 12, 40); ball.color('#ffd21f')
  await ball.kick(V(to.x, clampN(to.y, 1.25, 1.5), -20.9), T, { curl: clampN(to.x, -1, 1) * 5 })
  fp.innerHTML = ''; clearHud(); base('Sumi blocks it with her face', [])
  mode = (_, real) => { cam.p.lerp(V(B.pos.x + s * 1.2, 1.55, -15.6), 1 - Math.exp(-7 * real)); cam.l.lerp(V(B.pos.x, 1, B.pos.z), 1 - Math.exp(-9 * real)); cam.fov = damp(cam.fov, 46, 6, real) }
  sfx.save(); sfx.crack(); cam.shake = 0.5; B.stop(); B.act('slump'); await impact()
  ball.roll(V(s * 5, 5, 7)); cheer(2); sfx.roar(0.8); await wait(0.9, true); G.scale = 1; await wait(0.7, true)
  return { ok: true, blocked: true }
}

function popScore() { const n = hud.querySelector('.score .n'); if (!n) return; n.textContent = `${score.g} – ${score.i}`; n.classList.remove('pop2'); void n.offsetWidth; n.classList.add('pop2') }

// ---------- watching and chasing ----------
/** Broadcast-style camera that stays with the ball. */
export function follow(dz = 8, h = 3.4) {
  mode = (dt, real) => {
    const b = ball.pos
    cam.p.lerp(V(b.x * 0.75, h, b.z + dz), 1 - Math.exp(-4 * real)); cam.l.lerp(V(b.x, 0.9 + b.y * 0.4, b.z - Math.sign(dz) * 2), 1 - Math.exp(-7 * real)); cam.fov = damp(cam.fov, 48, 4, real)
  }
}
const arrive = (a, x, z, sp) => a.go(x, z, sp)
const dist = (a, x, z) => Math.hypot(a.pos.x - x, a.pos.z - z)

/**
 * The other team has the ball and everything happens live on the pitch. The player keeps control of Jun
 * and can chase, but the run is always just out of reach, so the story stays the same for everyone.
 */
export async function attack({ task, script, gap = 2.1 }) {
  const J = A.jun; J.show(true); fp.innerHTML = ''; clearHud(); G.scale = 1
  base(task, [['WASD', 'Move'], ['Shift', 'Sprint'], ['Space', 'Slide']])
  ball.color('#ff5a4a')
  const edge = add('edgeball', '<svg viewBox="0 0 40 40"><path d="M6 6 L34 20 L6 34Z" fill="#ffd21f" stroke="#141c33" stroke-width="4" stroke-linejoin="round"/></svg>')
  let lure = null, slide = 0, over = false, focus = 0, yaw = Math.atan2(J.pos.x - ball.pos.x, J.pos.z - ball.pos.z)
  mode = (dt, real) => {
    const b = ball.pos, eye = lure || b, dx = eye.x - J.pos.x, dz = eye.z - J.pos.z, D = Math.hypot(dx, dz)
    if (lure && (lure.t -= real) < 0) lure = null
    if (D > 1.2) { const want = Math.atan2(-dx, -dz); yaw += (((want - yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * (1 - Math.exp(-3.2 * real)) }
    focus = damp(focus, over ? 1 : 0, 3.2, real)
    const near = V(J.pos.x + Math.sin(yaw) * 6, 3.3, J.pos.z + Math.cos(yaw) * 6), far = V(b.x * 0.55 + Math.sin(yaw) * 9, 2.9, b.z + Math.cos(yaw) * 9.5)
    cam.p.lerp(near.lerp(far, focus), 1 - Math.exp(-6 * real))
    cam.l.lerp(V(lerp(J.pos.x, eye.x, 0.5 + focus * 0.5), 1.1 + eye.y * 0.3, lerp(J.pos.z, eye.z, 0.5 + focus * 0.5)), 1 - Math.exp(-8 * real))
    cam.fov = damp(cam.fov, clampN(60 - D * 0.55, 44, 60), 3, real)
  }
  const offK = onPress((c) => { if (c === 'Space' && slide <= 0 && !over) { slide = 0.95; J.act('slide'); sfx.slide(); const h = J.heading; J.vel.set(Math.sin(h) * 11, 0, Math.cos(h) * 11) } })
  const offU = onUpdate((dt) => {
    const { x: ix, z: iz } = axis()
    slide -= dt
    if (slide > 0) J.vel.multiplyScalar(Math.exp(-2.6 * dt))
    else {
      if (J.pose === 'slide') J.pose = null
      const mv = V(ix, 0, iz)
      if (mv.lengthSq() && !over) { mv.normalize().applyAxisAngle(V(0, 1, 0), yaw); mv.multiplyScalar((keys.has('ShiftLeft') ? 7.9 : 6) * hill(mv.x) * kit.wade(J.pos)); J.vel.lerp(mv, 1 - Math.exp(-12 * dt)) } else J.vel.multiplyScalar(Math.exp(-7 * dt))
    }
    J.pos.x = clampN(J.pos.x, -12.6, 12.6); J.pos.z = clampN(J.pos.z, -20, 20)
    // whoever has the ball stays one step ahead
    const o = ball.owner, k = o && o !== J ? o.pos : ball.pos, dx = J.pos.x - k.x, dz = J.pos.z - k.z, d = Math.hypot(dx, dz)
    if (d < gap && d > 0.01) { J.pos.x = k.x + dx / d * gap; J.pos.z = k.z + dz / d * gap }
    A.sora.face(ball.pos)
    // pointer at the screen edge if the ball ever leaves the picture
    const v = ball.pos.clone().project(camera), out = v.z > 1 || Math.abs(v.x) > 0.96 || Math.abs(v.y) > 0.94
    edge.style.display = out ? '' : 'none'
    if (out) { if (v.z > 1) { v.x *= -1; v.y = -1 } const a = Math.atan2(-v.y, v.x); edge.style.left = 50 + Math.cos(a) * 44 + '%'; edge.style.top = 50 + Math.sin(a) * 40 + '%'; edge.style.transform = `translate(-50%,-50%) rotate(${a}rad)` }
  })
  const api = {
    /** Jun is on the ground and cannot move */
    down: (t) => { slide = t; J.vel.set(0, 0, 0); J.act('slide') },
    /** Jun turns to a sound that is not the ball. */
    lure: (x, z, t) => { lure = V(x, 0.5, z); lure.t = t; J.face(lure) },
    word: echoWord,
    /** dribble */
    carry: async (a, x, z, sp = 6.4) => { ball.give(a); await arrive(a, x, z, sp) },
    /** pass into the runner's path */
    pass: async (from, to, x, z, T) => { from.act('kick'); sfx.kick(); arrive(to, x, z, dist(to, x, z) / T); await ball.pass(V(x, 0.115, z + 0.3), T); sfx.touch(); ball.give(to) },
    /** long ball through the air */
    lob: async (from, to, x, z, T) => { from.act('kick'); sfx.shot(); arrive(to, x, z, dist(to, x, z) / T); await ball.kick(V(x, 0.2, z), T); ball.give(to) },
    /** off the wall and back to himself */
    rail: async (a, rx, rz, x, z, T) => {
      a.act('kick'); sfx.kick(); arrive(a, x, z, dist(a, x, z) / T)
      await ball.pass(V(rx, 0.115, rz), T * 0.42); sfx.rail(); cam.shake = 0.15; add('spark', '').remove()
      await ball.pass(V(x, 0.115, z), T * 0.58); sfx.touch(); ball.give(a)
    },
    /** a Kamome defender goes to ground and misses */
    beaten: (a, x, z, sp = 7) => { arrive(a, x, z, sp).then(() => { a.act('slide'); sfx.slide(); wait(1.2).then(() => { if (a.pose === 'slide') a.pose = null }) }) },
    shoot: async (a, x, y, T = 0.6, dive = 1) => {
      over = true; a.stop(); a.act('kick'); sfx.shot(); cam.shake = 0.18; G.scale = 0.42
      const S = A.sora; S.dive = dive; if (dive) wait(0.16).then(() => { S.act('dive'); S.run(S.pos.x + dive * 1.25, 21.3, 5) })
      await ball.kick(V(x, y, 22), T, { curl: -Math.sign(x) * 5 })
      await goal(a)
    },
    /** nobody stops him, so he runs it in */
    walkIn: async (a, x) => {
      over = true; ball.give(a); await a.go(x, 20.7, 5.5); a.stop(); a.act('kick'); sfx.touch(); await ball.pass(V(x, 0.115, 22.7), 0.45); sfx.net()
      await goal(a)
    },
  }
  const goal = async (a) => {
      score.i++; popScore(); sfx.roar(0.7); cheer(1.6); cam.shake = 0.35
      await wait(0.6, true); G.scale = 1; a.act('cheer'); hud.querySelector('.task').textContent = `${CAST[a.id].name.split(' ')[0]} scores`
      for (const [i, m] of rival.squad.filter((x) => x !== rival.keeper && x !== a.id).slice(0, 3).entries()) if (A[m] !== a) A[m].run(a.pos.x + (i - 1) * 1.1, a.pos.z - 1.1 - (i % 2) * 0.5, 6)
      await wait(2.1, true)
  }
  api.goal = (a) => { over = true; return goal(a) }
  Object.assign(api, { slow: (v) => { G.scale = v }, wait, bark })
  await script(api)
  offU(); offK(); edge.remove(); J.stop(); G.scale = 1
}

/** A word hanging in the air where the sound came from. */
export function echoWord(text, p, { d = 1.3, faint = false } = {}) {
  const n = add('echoword' + (faint ? ' faint' : ''), text); let t = 0
  const off = onUpdate((_, r) => { t += r; project(p, n); if (t > d || !n.isConnected) { off(); n.remove() } })
}

/** Jun's pass finds a teammate, who scores in front of the player. from: who passes. carry: where he runs first, at speed. falls: he hits it too hard. high: a cross through the air, met with the head. */
export async function mateScores({ who, from = 'jun', to, carry, at, T = 0.75, speed = 7.6, falls = false, high = false, text }) {
  const O = A[who], J = A[from], K = A[rival.keeper]; J.show(true); J.stop(); ball.owner && ball.place(J.pos.x, 0.115, J.pos.z - 0.6)
  ball.color('#ffd21f'); clearHud(); base(text, []); follow(8.5, 3.2); J.face(O.pos); J.act('kick'); sfx.kick()
  O.go(to[0], to[1] - 0.3, Math.hypot(O.pos.x - to[0], O.pos.z - to[1]) / T); await (high ? ball.kick(V(to[0], 2, to[1]), T, { curl: 3 }) : ball.pass(V(to[0], 0.115, to[1]), T))
  if (carry) { ball.give(O); sfx.touch(); K.run(carry[0] * 0.2, -21, 3); await O.go(...carry, speed) }
  O.stop(); O.face(V(0, 0, -22)); O.act(high ? 'cheer' : falls ? 'slide' : 'kick'); sfx.shot(); cam.shake = 0.3; G.scale = 0.42
  K.dive = -Math.sign(at[0]); K.act('dive'); K.run(K.pos.x - Math.sign(at[0]) * 1.2, -21.4, 6)
  await ball.kick(V(at[0], at[1], -22), 0.55, { curl: Math.sign(at[0]) * 5 })
  score.g++; popScore(); sfx.roar(1); cheer(3); cam.shake = 0.4; await wait(0.8, true); G.scale = 1; K.pose = null
}

// ---------- The Call ----------
const SLOTS = [[19, 47], [81, 47], [36, 72], [64, 72]]
/**
 * Jun has his back to goal and cannot see Oda. Her shout comes first; the wall copies it from other sides.
 * Point the mouse at her voice and press E. quiet: she says it once, softly, and there is no wall to copy it. ahead: he looks up the pitch instead, and only one voice, on the right, gets through the storm. hard: the copies look the same, so only the order and the sound help.
 */
export async function theCall({ defenders, task, hard = false, quiet = false, ahead = false, waves = 4, hold = 1.9 }) {
  const J = A.jun, D = ahead ? -1 : 1; J.show(false); J.stop(); G.scale = 0.55
  base(task, [['Mouse', 'Point at her voice'], ['E', 'Pass']]); ball.give(J)
  cam.p.set(J.pos.x, 1.62, J.pos.z); cam.l.set(J.pos.x, 1.2, J.pos.z + 8 * D)
  mode = fpv(() => V(J.pos.x - mouse.x * 2.4 * D, 1.15 + mouse.y * 0.5, J.pos.z + 8 * D), 8)
  defenders.forEach((d, i) => { d.show(true); d.place(J.pos.x + (i - (defenders.length - 1) / 2) * 3.4, J.pos.z + 6.5 * D, ahead ? 0 : Math.PI); d.run(d.pos.x * 0.55 + J.pos.x * 0.45, J.pos.z + 2.3 * D, 0.75) })
  lines({ color: 'rgba(255,250,235,.8)', n: 50, inner: 0.5 })
  let words = [], last = -1, wave = -1, t = 0, sel = null
  const next = () => {
    words.forEach((w) => w.n.remove()); words = []; t = 0; wave++; if (wave >= waves) return
    let real; do real = Math.floor(Math.random() * 4); while (real === last); if (ahead) real = 1; last = real
    const rest = [0, 1, 2, 3].filter((i) => i !== real).sort(() => Math.random() - 0.5).slice(0, wave ? 3 : 2)
    words = (quiet || ahead ? [real] : [real, ...rest]).map((s, i) => { const n = add('call' + (i && !hard ? ' copy' : '') + (quiet ? ' soft' : ''), quiet ? 'Jun.' : ahead ? 'JUN!' : 'Jun!'); n.style.left = SLOTS[s][0] + '%'; n.style.top = SLOTS[s][1] + '%'; n.dataset.real = i ? '' : 1; return { n, s, at: i ? 0.3 + i * (hard ? 0.2 : 0.24) : 0.12, on: false, real: !i } })
  }
  next()
  const r = await new Promise((res) => {
    const done = (v) => { offU(); offK(); res(v) }
    const offU = onUpdate((_, real) => {
      t += real
      for (const w of words) if (!w.on && t > w.at) { w.on = true; w.n.classList.add('on'); const pan = SLOTS[w.s][0] / 50 - 1; if (!speak('oda', w.n.textContent, { pan, far: w.real ? 0 : 0.6, over: true })) sfx.call(pan, !w.real) }
      const mx = mouse.x * 50 + 50, my = 50 - mouse.y * 50; let best = 1e9; sel = null
      for (const w of words) if (w.on) { const d = Math.hypot((SLOTS[w.s][0] - mx) * 1.6, SLOTS[w.s][1] - my); if (d < best) { best = d; sel = w } }
      if (best > 42) sel = null
      words.forEach((w) => w.n.classList.toggle('sel', w === sel))
      if (t > hold) { next(); if (wave >= waves) done('late') }
    })
    const offK = onPress((c) => { if (c !== 'KeyE') return; if (sel) done(sel.real ? 'ok' : 'copy'); else flash(hud.querySelector('.task'), 'Point the mouse at a voice first.') })
  })
  const side = SLOTS[(sel || words[0] || { s: 0 }).s][0] < 50 ? 1 : -1 // facing his own goal, his left is +x
  words.forEach((w) => w.n.remove()); lines(null); defenders.forEach((d) => d.stop())
  if (r !== 'ok') {
    G.scale = 1; sfx.fail(); sfx.save(); ball.roll(V((Math.random() - 0.5) * 6, 3, 6))
    await toast(r === 'late' ? 'Tackled' : 'Wrong voice', 'r', r === 'late' ? 'Press E while the words are on the screen.' : 'That was the wall. Oda shouts first, and the echoes come after her.', 1.9)
    return { ok: false }
  }
  stats.calls++; sfx.dead(); J.show(true); await impact(); await toast('The Call', 'y', '', 0.5); G.scale = 1
  return { ok: true, side }
}

/** A moment nobody controls, watched live. dz: which side of the ball the camera stands on. */
export async function watch({ task, dz = 8, h = 3.4, script }) {
  A.jun.show(true); fp.innerHTML = ''; clearHud(); base(task, []); follow(dz, h); G.scale = 1; ball.color('#ff5a4a')
  await script(); G.scale = 1
}

/** Oda takes over after a good pass: she hits the post, live. */
export async function odaHitsPost() {
  const O = A.oda; ball.color('#ffd21f'); A.jun.stop(); clearHud(); base('Oda is through', []); follow(8.5, 3.2)
  sfx.kick(); A.jun.act('kick')
  const tx = O.pos.x, tz = O.pos.z - 1.6; O.run(tx, tz, 5); await ball.pass(V(tx, 0.115, tz), 0.6); ball.give(O); sfx.touch()
  A.kuroda.run(3.5, -17.5, 5); A.gou.run(1.1, -20.6, 4)
  await O.go(5.2, -15.6, 7.2); O.stop(); O.face(V(0, 0, -22)); O.act('kick'); sfx.shot(); G.scale = 0.4; A.gou.dive = 1; A.gou.act('dive')
  await ball.kick(V(2.44, 1.1, -21.95), 0.5, { curl: 4 })
  sfx.post(); cam.shake = 0.4; await impact(); ball.roll(V(-3.4, 3.4, 8)); await wait(0.45, true); O.act('slump'); await wait(0.5, true); G.scale = 1; A.gou.pose = null
}

/** Live celebration after Jun's goal: the camera comes round to see him. */
/** shout: [who, mood, text] called out over the celebration. */
export async function celebrate(hold = 3.1, who = 'jun', shout) {
  const J = A[who]; clearHud(); base('Kamome score', []); J.show(true); J.place(J.pos.x, J.pos.z, Math.PI); J.act('cheer')
  mode = (dt, real) => { cam.p.lerp(V(J.pos.x + 1.6, 1.5, J.pos.z - 4.6), 1 - Math.exp(-3 * real)); cam.l.lerp(V(J.pos.x, 1.15, J.pos.z), 1 - Math.exp(-6 * real)); cam.fov = damp(cam.fov, 44, 4, real) }
  cam.p.set(J.pos.x + 5, 2.6, J.pos.z - 6)
  for (const [i, m] of ['oda', 'hayate', 'minato', 'jun'].filter((m) => m !== who).slice(0, 3).entries()) { A[m].show(true); A[m].place(J.pos.x + (i - 1) * 3.4, J.pos.z + 8 + i); A[m].go(J.pos.x + [1.1, -1.1, -0.3][i], J.pos.z + [0.5, 0.6, 1.3][i], 7.5).then(() => A[m].stop().act('cheer')) }
  cheer(3); sfx.roar(1); if (shout) bark(...shout, hold); await wait(hold, true)
}

// ---------- flashback: the penalty ----------
let S
/** The same picture twice: the wet school pitch from the first scene, or the deck, seen from the goal. */
export async function cutTo(school, sec, act) {
  clearHud(); fp.innerHTML = ''; view.hidden = false; cam.fov = 34
  if (school) { view.scene = S.scene; S.kicker.place(1.5, -14.6, 0); S.ball.place(0, 0.115, -11); cam.p.set(-0.5, 1.15, -6.4); cam.l.set(0.75, 0.95, -13); if (act) S.kicker.go(0.5, -12, 2.6) }
  else { view.scene = scene; A.jun.show(false); A.toma.place(1.5, 7.1, 0); ball.place(0, 0.115, 10.7); cam.p.set(-0.5, 1.15, 15.3); cam.l.set(0.75, 0.95, 8.7); if (act) A.toma.go(0.5, 9.7, 2.6) }
  mode = () => { cam.fov -= 0.02 }; sfx.heart(); await wait(sec, true); view.scene = scene
}
export const setSchool = (s) => { S = s }
/** First person in goal. Follow the ball with the gloves. */
export async function penalty() {
  view.scene = S.scene; view.hidden = false; clearHud(); G.scale = 1
  hud.hidden = false; hud.innerHTML = '<div class="task">' + words('Move the mouse. Put your gloves behind the ball') + '</div>'; pad([['Mouse', 'Move your gloves']])
  const K = S.kicker, b = S.ball; K.place(1.5, -14.6, 0); b.place(0, 0.115, -11)
  cam.p.set(0, 1.55, 1.5); cam.l.set(0, 1.0, -11); cam.fov = 44
  const pl = new THREE.Plane(V(0, 0, 1), 0), ray = new THREE.Raycaster(), hand = V(0, 1.1, 0), at = V(0, 1.1, 0)
  mode = (dt, real) => { cam.p.lerp(V(hand.x * 0.42, 1.5, 1.5), 1 - Math.exp(-6 * real)); cam.l.lerp(V(hand.x * 0.3 + b.pos.x * 0.2, 1.0, -9), 1 - Math.exp(-6 * real)); cam.fov = 44 }
  fp.innerHTML = `<div class="gloves"><svg viewBox="-420 -300 840 660"><g transform="translate(-175 0) rotate(-7)">${GLOVE(-1)}</g><g transform="translate(175 0) rotate(7)">${GLOVE(1)}</g></svg></div>`
  const g = fp.firstElementChild
  const offU = onUpdate((_, real) => {
    ray.setFromCamera(mouse, camera); if (ray.ray.intersectPlane(pl, at)) { at.x = clampN(at.x, -2.4, 2.4); at.y = clampN(at.y, 0.3, 2.1); hand.lerp(at, 1 - Math.exp(-11 * real)) }
    const v = hand.clone().project(camera); g.style.left = (v.x * 0.5 + 0.5) * 100 + '%'; g.style.top = (-v.y * 0.5 + 0.5) * 100 + '%'
  })
  await wait(1.5, true); sfx.heart(); await wait(0.7, true)
  await K.go(0.35, -11.5, 4.6); K.stop(); K.act('kick'); sfx.shot(); cam.shake = 0.12
  const to = [V(-1.7, 0.6, 0), V(1.7, 1.5, 0), V(1.75, 0.55, 0), V(-1.6, 1.55, 0)][Math.floor(Math.random() * 4)]
  G.scale = 0.55; await b.kick(to, 0.78, { curl: Math.sign(to.x) * -3 }); G.scale = 1; offU()
  const ok = Math.hypot(hand.x - to.x, hand.y - to.y) < 0.82
  if (ok) { sfx.save(); sfx.crack(); cam.shake = 0.6; b.roll(V(-Math.sign(to.x) * 2, 3, -5)); await impact(); await wait(0.7, true) }
  else { sfx.net(); sfx.fail(); await toast('Missed', 'r', 'Follow the ball with the mouse as it leaves his foot.', 1.6) }
  fp.innerHTML = ''; if (ok) { clearHud(); view.scene = scene }
  return ok
}

export async function retry(fn) {
  for (;;) { if (await fn()) return; stats.retries++; G.scale = 1 }
}
export { V, ease }
