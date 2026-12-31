// The playable parts: receiving a pass, running with the ball, passing and shooting.
import * as THREE from 'three'
import { G, camera, keys, mouse, onPress, onUpdate, wait, damp, lerp, ease } from './engine.js'
import { speedLines } from './stage.js'
import { sfx } from './audio.js'
import { cheer } from './world.js'

const V = (x, y, z) => new THREE.Vector3(x, y, z)
const $ = (id) => document.getElementById(id)
const hud = $('hud'), fp = $('fp'), world = $('world'), linesCv = $('lines')
let A, ball
export const setActors = (a, b) => { A = a; ball = b }
export const stats = { retries: 0, best: null, dead: 0, shot: 0 }

// ---------- HUD ----------
export const score = { g: 0, i: 0, min: 0 }
function base(task, help) {
  hud.hidden = false
  hud.innerHTML = `<div class="score"><span><i style="background:#ffd21f"></i>GUL</span><span class="n">${score.g} – ${score.i}</span><span>IRQ<i style="background:#e8352b"></i></span><span class="min">${score.min}'</span></div>
  <div class="task">${task}</div><div class="help">${help.map(([k, t]) => `<div data-k="${k}"><kbd>${k}</kbd>${t}</div>`).join('')}</div>`
}
const add = (cls, html = '') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; hud.append(d); return d }
export const clearHud = () => { hud.hidden = true; hud.innerHTML = ''; fp.innerHTML = ''; lines(null) }
function project(p, node, oy = 0) {
  const v = p.clone(); v.y += oy; v.project(camera)
  const off = v.z > 1
  node.style.left = `${THREE.MathUtils.clamp((v.x * 0.5 + 0.5) * 100, 5, 95)}%`
  node.style.top = `${THREE.MathUtils.clamp((-v.y * 0.5 + 0.5) * 100, 14, 92)}%`
  node.style.visibility = off ? 'hidden' : ''
}
export async function toast(t, cls = '', sub = '', d = 0.9) { const n = add('toast ' + cls, t + (sub ? `<small>${sub}</small>` : '')); await wait(d, true); n.remove() }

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
  camera.rotateZ(G.calm ? 0 : Math.sin(G.time * 0.7) * 0.007) // the ferry never quite sits still
  if (Math.abs(camera.fov - cam.fov) > 0.01) { camera.fov = cam.fov; camera.updateProjectionMatrix() }
})
export function orbit() {
  mode = () => { const a = Math.sin(G.time * 0.09) * 0.45 - 0.25; cam.p.set(Math.sin(a) * 30, 9, Math.cos(a) * 30 + 2); cam.l.set(3, 3, -8); cam.fov = 42 }
}
const fpv = (look, k = 9) => (dt, real) => {
  const a = A.jun.pos
  cam.p.lerp(V(a.x, 1.62, a.z), 1 - Math.exp(-14 * real))
  cam.l.lerp(look(), 1 - Math.exp(-k * real)); cam.fov = damp(cam.fov, 58, 8, real)
}

// ---------- first-person boot (2D, like everything human in this game) ----------
function boot() {
  fp.innerHTML = `<div class="boot"><svg viewBox="0 0 260 520"><g transform="translate(0 520) scale(1 -1)" stroke="#10213f" stroke-width="9" stroke-linejoin="round"><path d="M70 -20 H190 L176 330 H92Z" fill="#ffd21f"/><path d="M150 -20 H190 L176 330 H144Z" fill="#e6b000"/><path d="M76 40 H187 L186 74 H78Z" fill="#fff"/><path d="M84 312 Q134 292 182 312 Q206 400 196 470 Q134 512 72 470 Q62 400 84 312Z" fill="#1c5fd1"/><path d="M74 458 Q134 500 194 458" fill="none" stroke="#fff"/><path d="M108 352 H160 M104 384 H164 M104 416 H164" stroke="#fff" stroke-linecap="round"/></g></svg></div>`
  const b = fp.firstElementChild
  b.style.transform = 'translate(-50%,52%) rotate(5deg)'
  return { up: () => { b.style.transform = 'translate(-58%,0%) rotate(-4deg)' }, swing: () => { b.style.transform = 'translate(-66%,-24%) rotate(-10deg) scale(1.1)' }, rest: () => { b.style.transform = 'translate(-50%,52%) rotate(5deg)' } }
}

// ---------- 1. first touch ----------
/** Ball flies to Jun. Press Space as the ring meets the circle. need: seconds of allowed error. */
export async function touch({ from, time = 1.5, arc = 1.5, need = 0.2, perfect = 0.075, slow = 1, task, awakened = false, chasers = [] }) {
  base(task, [['Space', 'First touch']])
  const J = A.jun; J.show(false); J.stop()
  ball.place(from.x, from.y, from.z)
  const foot = V(J.pos.x, 0.25, J.pos.z - 1.0)
  cam.p.set(J.pos.x, 1.62, J.pos.z); cam.l.copy(ball.pos)
  mode = fpv(() => V(lerp(ball.pos.x, foot.x, 0.25), ball.pos.y * 0.7 + 0.1, ball.pos.z), 14)
  const leg = boot()
  const ring = add('ringui', `<svg viewBox="-85 -85 170 170"><circle r="40" fill="none" stroke="#10213f" stroke-width="15"/><circle r="40" fill="none" stroke="${awakened ? '#ffd21f' : '#fff'}" stroke-width="8"/><circle class="o" r="80" fill="none" stroke="#10213f" stroke-width="13"/><circle class="o" r="80" fill="none" stroke="#e8352b" stroke-width="7"/></svg>`)
  const outs = ring.querySelectorAll('.o')
  if (awakened) lines({ color: 'rgba(255,255,255,.95)', n: 70, inner: 0.36, y: 0.55 })
  await wait(0.45, true)
  sfx.kick(); G.scale = slow
  ball.fly(foot, time, arc)
  return new Promise((res) => {
    let t = 0, over = false
    const end = async (grade, err) => {
      if (over) return; over = true
      offU(); offK()
      const good = grade !== 'miss'
      if (good) {
        ball.place(foot.x, 0.115, foot.z); leg.up()
        stats.best = Math.min(stats.best ?? 9, Math.abs(err))
        ring.remove()
        if (grade === 'dead') { stats.dead++; sfx.dead(); cam.shake = 0.2; await impact(); if (awakened) await toast('Dead Touch', 'y', '', 0.55); else await toast('Perfect', 'y', '', 0.45) }
        else { sfx.touch(); await toast('Clean', '', '', 0.35) }
      } else { sfx.fail(); ball.roll(V(3, 2.4, 6)); ring.remove(); await toast('Lost it', 'r', err < 0 ? 'Too early. Wait for the ring to meet the circle.' : 'Too late. Press as the ring meets the circle.', 1.6) }
      leg.rest(); lines(null); G.scale = 1
      res({ ok: good, grade })
    }
    const offU = onUpdate((dt) => {
      t += dt
      const k = t / time
      outs.forEach((o) => o.setAttribute('r', Math.max(4, 40 + (1 - k) * 78)))
      project(ball.pos, ring)
      for (const c of chasers) c.face(J.pos)
      if (t > time + need) end('miss', 1)
    })
    const offK = onPress((c) => { if (c !== 'Space' || t < time * 0.25) return; const e = t - time; end(Math.abs(e) <= perfect ? 'dead' : Math.abs(e) <= need ? 'clean' : 'miss', e) })
  })
}

// ---------- 2. on the ball ----------
/** Third-person run. Resolves 'shoot' | 'pass' | 'lost'. */
export function run({ defenders, task, help, canShoot = true, mate = null, range = -6 }) {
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
      const ix = (keys.has('KeyD') || keys.has('ArrowRight')) - (keys.has('KeyA') || keys.has('ArrowLeft'))
      const iz = (keys.has('KeyS') || keys.has('ArrowDown')) - (keys.has('KeyW') || keys.has('ArrowUp'))
      const mv = V(ix, 0, iz); const moving = mv.lengthSq() > 0
      if (moving) { mv.normalize().applyAxisAngle(V(0, 1, 0), yaw); dir.lerp(mv, 1 - Math.exp(-14 * dt)).normalize() }
      const spr = keys.has('ShiftLeft') && moving && stam > 0.02
      stam = THREE.MathUtils.clamp(stam + (spr ? -0.4 : 0.2) * dt, 0, 1); st.style.transform = `scaleX(${stam})`
      const sp = dash > 0 ? 13 : moving ? (spr ? 7.9 : 5.9) : 0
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
      const near = canShoot && J.pos.z < range
      hud.querySelector('[data-k="Hold F"]')?.classList.toggle('on', near)
      A.gou.pos.x = damp(A.gou.pos.x, J.pos.x * 0.14, 3, dt); A.gou.face(J.pos)
      if (mate) {
        const a = mate.a, line = a.pos.clone().sub(J.pos), L = line.length(); line.normalize()
        open = L < 17 && J.pos.z < mate.after && D.every((d) => { const r = d.a.pos.clone().sub(J.pos), al = r.dot(line); return al < 0 || al > L || r.addScaledVector(line, -al).length() > 1.15 })
        mk.className = 'mark' + (open ? ' open' : ''); mk.innerHTML = open ? `<kbd>E</kbd> ${mate.label} is open!` : mate.label
        project(a.pos, mk, 2.1); hud.querySelector('[data-k="E"]')?.classList.toggle('on', open)
      }
    })
  })
}
function flash(n, t) { const o = n.dataset.o || (n.dataset.o = n.textContent); n.textContent = t; clearTimeout(n._t); n._t = setTimeout(() => { n.textContent = o }, 1300); sfx.fail() }

// ---------- 3. the shot ----------
/** First person. scripted 'save': any shot on target counts and Gou keeps it out. Otherwise beat his lean. */
export async function shoot({ scripted = null, limit = 3.4, task, hint }) {
  const J = A.jun, K = A.gou; J.show(false); J.stop()
  J.pos.x = THREE.MathUtils.clamp(J.pos.x, -8, 8); if (J.pos.z > -7) J.pos.z = -7
  base(task, [['Mouse', 'Aim'], ['Hold F', 'Charge, release to shoot']])
  if (hint) add('mark', '').remove()
  const foot = V(J.pos.x + 0.18, 0.115, J.pos.z - 1.35)
  ball.place(foot.x, foot.y, foot.z)
  const gz = -22, leg = boot()
  cam.p.set(J.pos.x, 1.7, J.pos.z + 0.6)
  mode = fpv(() => V(mouse.x * 0.7 + J.pos.x * 0.12, 0.75 + mouse.y * 0.25, gz), 9)
  const aim = add('aim', `<svg viewBox="-32 -32 64 64"><g fill="none" stroke="#10213f" stroke-width="9"><circle r="20"/><path d="M0 -31 V-12 M0 31 V12 M-31 0 H-12 M31 0 H12"/></g><g fill="none" stroke="#ffd21f" stroke-width="4"><circle r="20"/><path d="M0 -29 V-12 M0 29 V12 M-29 0 H-12 M29 0 H12"/></g></svg>`)
  const pw = add('power', '<b></b>'), pb = pw.firstElementChild
  lines({ color: 'rgba(255,255,255,.9)', n: 60, inner: 0.42 }); G.scale = 0.35; K.act('ready'); sfx.heart()
  const ray = new THREE.Raycaster(), pl = new THREE.Plane(V(0, 0, 1), -gz), hit = V(0, 0, 0)
  let t = 0, pow = 0, charging = false, lean = 0, beat = 0
  const r = await new Promise((res) => {
    const off = onUpdate((_, real) => {
      t += real; beat += real; if (beat > 0.8) { beat = 0; sfx.heart() }
      // Gou shifts his weight from side to side: he can only push off the way he is leaning
      lean = Math.sin(t * 2.5 + 0.6); K.pos.x = J.pos.x * 0.14 + lean * 0.75; K.tilt = -lean * 0.24
      ray.setFromCamera(mouse, camera); ray.ray.intersectPlane(pl, hit)
      aim.style.left = `${(mouse.x * 0.5 + 0.5) * 100}%`; aim.style.top = `${(-mouse.y * 0.5 + 0.5) * 100}%`
      pw.style.left = aim.style.left; pw.style.top = `calc(${aim.style.top} + 48px)`
      const held = keys.has('KeyF')
      if (held) { charging = true; pow = Math.min(1, pow + real * 0.95) }
      pb.style.left = `${pow * 100}%`
      if (charging && !held) { off(); res('shot') } else if (t > limit) { off(); res(charging ? 'shot' : 'late') }
    })
  })
  aim.remove(); pw.remove(); lines(null)
  if (r === 'late') { G.scale = 1; sfx.fail(); await toast('Too slow', 'r', 'Hold F to charge, then let go.', 1.5); return { ok: false } }
  leg.swing(); sfx.shot(); cam.shake = 0.3; await impact()
  const to = hit.clone(); if (pow > 0.88) to.y += (pow - 0.88) * 16; if (pow < 0.3) to.y = Math.min(to.y, 0.4)
  to.y = Math.max(0.15, to.y)
  const on = Math.abs(to.x) < 2.4 && to.y < 2.2
  const sideOf = Math.sign(to.x - K.pos.x), withLean = sideOf === Math.sign(lean)
  const gap = Math.abs(to.x - K.pos.x), reach = (withLean ? 2.7 : 0.95) + (pow < 0.5 ? 0.7 : 0)
  const saved = on && (scripted === 'save' || gap < reach)
  const speed = lerp(17, 34, pow); stats.shot = Math.round(speed * 3.6)
  const T = J.pos.distanceTo(to) / speed
  G.scale = 0.55
  K.dive = saved ? sideOf : withLean ? sideOf : Math.sign(lean); K.act('dive')
  if (saved) K.run(to.x - sideOf * 0.8, -21.5, 12); else K.run(K.pos.x + K.dive * 1.3, -21.5, 7)
  const target = saved ? V(to.x, to.y, -21.3) : to
  mode = fpv(() => ball.pos, 12)
  await ball.fly(target, T, 0.15)
  if (saved) {
    sfx.save(); cam.shake = 0.2; ball.roll(V(sideOf * 7, 3, 5)); await wait(0.35, true); G.scale = 1
    if (scripted === 'save') return { ok: true, saved: true }
    await toast('Saved', 'r', pow < 0.5 ? 'More power, and shoot away from his lean.' : 'He was leaning that way. Go the other side.', 1.8); return { ok: false }
  }
  if (!on) { G.scale = 1; ball.roll(V(to.x * 0.3, 4, -12)); sfx.fail(); await toast(to.y >= 2.2 ? 'Over the bar' : 'Wide', 'r', pow > 0.88 ? 'Too much power. Release in the yellow.' : 'Keep the aim inside the posts.', 1.6); return { ok: false } }
  sfx.net(); sfx.roar(1); cheer(3); cam.shake = 0.4; ball.roll(V(0, 1, -7)); await wait(0.5, true); G.scale = 1
  return { ok: true }
}

export async function retry(fn) {
  for (;;) { if (await fn()) return; stats.retries++; G.scale = 1 }
}
export { V, ease }
