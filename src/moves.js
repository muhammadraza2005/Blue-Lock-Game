// What Jun learns from mission 4 on. Most of it happens without the ball.
import * as THREE from 'three'
import { G, camera, keys, mouse, onPress, onUpdate, wait, damp, scene } from './engine.js'
import { kit, V, bark, toast, impact, echoWord, follow, stats } from './moments.js'
import { sfx } from './audio.js'
import { CAST } from './portraits.js'

const clampN = THREE.MathUtils.clamp
const near = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)

// ---------- running without the ball ----------
/**
 * The player moves Jun freely. tick(dt, t, finish) runs every frame, press(code, finish) on every key.
 * setup: add marks to the screen once it is ready. look: a point the camera keeps in the picture as well as Jun.
 */
export function roam({ task, help = [], look, tick, press, setup, back = 8.5, high = 4.6, slow = () => 1 }) {
  const { A, cam } = kit, J = A.jun; J.show(true); kit.fp.innerHTML = ''; G.scale = 1
  kit.base(task, [['WASD', 'Move'], ['Shift', 'Sprint'], ...help]); setup?.()
  let t = 0, dash = 0, cool = 0, over = false
  const dir = V(0, 0, -1)
  kit.view((_, real) => {
    const l = look?.() || V(J.pos.x, 0, J.pos.z - 9)
    cam.p.lerp(V(J.pos.x * 0.72 + l.x * 0.14, high, J.pos.z + back), 1 - Math.exp(-5 * real))
    cam.l.lerp(V(J.pos.x * 0.6 + l.x * 0.4, 0.6, J.pos.z * 0.62 + l.z * 0.38), 1 - Math.exp(-7 * real)); cam.fov = damp(cam.fov, 56, 5, real)
  })
  return new Promise((res) => {
    const finish = (r) => { if (over) return; over = true; offU(); offK(); kit.lines(null); J.stop(); res(r) }
    const offK = onPress((c) => { if (c === 'Space' && cool <= 0) { dash = 0.3; cool = 0.7; sfx.touch() } press?.(c, finish) })
    const offU = onUpdate((dt) => {
      t += dt; dash -= dt; cool -= dt
      const mv = V((keys.has('KeyD') || keys.has('ArrowRight')) - (keys.has('KeyA') || keys.has('ArrowLeft')), 0, (keys.has('KeyS') || keys.has('ArrowDown')) - (keys.has('KeyW') || keys.has('ArrowUp')))
      const on = mv.lengthSq() > 0; if (on) dir.lerp(mv.normalize(), 1 - Math.exp(-14 * dt)).normalize()
      const sp = (dash > 0 ? 13 : on ? (keys.has('ShiftLeft') ? 7.9 : 5.9) * kit.hill(dir.x) : 0) * slow(J.pos) * kit.wade(J.pos)
      if (sp) J.vel.lerp(dir.clone().multiplyScalar(sp), 1 - Math.exp(-13 * dt)); else J.vel.multiplyScalar(Math.exp(-9 * dt))
      J.pos.x = clampN(J.pos.x, -12.6, 12.6); J.pos.z = clampN(J.pos.z, -20, 20)
      tick?.(dt, t, finish)
    })
  })
}
/** Chase a point without stopping dead on it. */
const hunt = (a, x, z, sp, dt) => { const d = V(x - a.pos.x, 0, z - a.pos.z), L = d.length(); a.vel.lerp(d.multiplyScalar(L > 0.05 ? Math.min(sp, L * 5) / L : 0), 1 - Math.exp(-7 * dt)) }

/** One defender who only wants Jun. Every pass to him is taken, until the scene moves on. */
export async function shadowed({ who, holder, tries = 3, task, says = [] }) {
  const { A, ball } = kit, J = A.jun, R = A[who], H = A[holder]; ball.color('#ffd21f'); ball.give(H)
  let n = 0, busy = false, idle = 0
  const steal = async () => {
    busy = true; H.face(J.pos).act('kick'); sfx.kick()
    const T = 0.6, d = H.pos.clone().sub(J.pos).setY(0).normalize(), to = J.pos.clone().addScaledVector(J.vel, T * 0.6).addScaledVector(d, 1.1); to.x = clampN(to.x, -12.4, 12.4); to.y = 0.115
    R.goal = { x: to.x, z: to.z, speed: near(R.pos, to) / T }; await ball.pass(to, T)
    ball.give(R); sfx.save(); kit.cam.shake = 0.2; R.stop(); n++
    if (says[n - 1]) bark(...says[n - 1]); await toast('Taken', 'r', '', 0.75)
    if (n < tries) { ball.pass(V(H.pos.x, 0.115, H.pos.z + 0.4), 0.5).then(() => { ball.give(H); busy = false; idle = 0 }) }
  }
  return roam({ task, help: [['E', 'Call for the ball']], look: () => H.pos,
    press: (c) => { if (c === 'KeyE' && !busy) steal() },
    tick: (dt, _, finish) => {
      if (n >= tries && !document.querySelector('.toast')) return finish('done')
      if (busy) return
      idle += dt; if (idle > 6) steal()
      const d = H.pos.clone().sub(J.pos).setY(0).normalize(); hunt(R, J.pos.x + d.x * 1.15, J.pos.z + d.z * 1.15, 9, dt)
      H.face(J.pos)
    } })
}

/** A strip of light on the grass that shows an open path. */
function path(color, from, to) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 1, 1), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.5, depthWrite: false, fog: false }))
  const L = Math.hypot(to.x - from.x, to.z - from.z); m.rotation.set(-Math.PI / 2, 0, 0); m.scale.set(1, L, 1)
  const g = new THREE.Group(); g.add(m); g.position.set((from.x + to.x) / 2, 0.035, (from.z + to.z) / 2); g.rotation.y = Math.atan2(to.x - from.x, to.z - from.z); scene.add(g)
  return { wide: (w) => { m.scale.x = Math.max(0.12, w) }, tone: (c, o) => { m.material.color.set(c); m.material.opacity = o }, gone: () => { scene.remove(g); m.geometry.dispose(); m.material.dispose() } }
}

/**
 * Undertow. Jun has no ball. The hunters follow him, so he pulls them away from a path in the middle.
 * Once the path is wide enough, E sends a teammate into it. lane: { x, to } the path runs from the teammate to z = to.
 */
export async function undertow({ hunters, holder, mate, label, lane, need = 6.6, limit = 16, task, slow, talk = [] }) {
  const { A, ball } = kit, J = A.jun, M = A[mate], D = hunters.map((i) => A[i]); ball.color('#ffd21f'); ball.give(A[holder]); A[holder].face(M.pos)
  const P = path('#ffffff', M.pos, V(lane.x, 0, lane.to)), lead = [...talk]
  let open = 0, mk
  // how far the closest hunter is from the path
  const line = V(lane.x - M.pos.x, 0, lane.to - M.pos.z), LL = line.length(); line.normalize()
  const off = (a) => { const r = a.pos.clone().sub(M.pos).setY(0), al = clampN(r.dot(line), 0, LL); return r.addScaledVector(line, -al).length() }
  const r = await roam({ task, help: [['E', `Send ${label}`]], look: () => V(lane.x, 0, lane.to * 0.35 + M.pos.z * 0.65), slow, back: 13, high: 7.6, setup: () => { mk = kit.add('mark') },
    press: (c, finish) => { if (c === 'KeyE') { if (open >= 1) finish('go'); else kit.flash(kit.hud.querySelector('.task'), 'The path is still too narrow. Run further away.') } },
    tick: (dt, t, finish) => {
      D.forEach((d, i) => { const s = D.length > 1 ? (i ? 1 : -1) * 1.1 : 0, a = J.pos.x > d.pos.x ? -1.5 : 1.5; hunt(d, J.pos.x + a + s * 0.3, J.pos.z + s, 6, dt) })
      open = Math.min(open + dt * 0.55, clampN((Math.min(...D.map(off)) - 1) / (need - 1), 0, 1)); P.wide(open * 5); P.tone(open >= 1 ? '#ffd21f' : '#fff6dc', open >= 1 ? 0.75 : 0.5)
      mk.className = 'mark' + (open >= 1 ? ' open' : ''); mk.innerHTML = open >= 1 ? `<kbd>E</kbd> Send ${label}!` : `${label}: path ${Math.round(open * 100)}%`; kit.project(M.pos, mk, 2.2); mk.style.left = clampN(parseFloat(mk.style.left), 14, 86) + '%'
      kit.hud.querySelector('[data-k="E"]')?.classList.toggle('on', open >= 1)
      if (lead.length && t > lead[0][0]) bark(...lead.shift().slice(1))
      if (t > limit) finish('late')
    } })
  P.gone(); mk.remove(); D.forEach((d) => d.stop())
  if (r === 'late') { sfx.fail(); await toast('Too slow', 'r', 'Run away from the yellow path. They will follow you.', 1.7); return { ok: false } }
  sfx.dead(); stats.pulls = (stats.pulls || 0) + 1; await toast('Undertow', 'y', '', 0.6); return { ok: true }
}

/** Two hunters at once. Let both get close, then cut away so that they run into each other. */
export async function collide({ hunters, holder, task, limit = 16 }) {
  const { A, ball } = kit, J = A.jun, D = hunters.map((i) => A[i]); ball.color('#ffd21f'); ball.give(A[holder])
  let w = [], both = 0, r
  r = await roam({ task, help: [['Space', 'Cut away when both show !']], look: () => V(0, 0, -8), setup: () => { w = D.map(() => { const n = kit.add('mark warn', '!'); n.style.visibility = 'hidden'; return n }) },
    press: (c, finish) => { if (c === 'Space' && both > 0.05) finish('crash') },
    tick: (dt, t, finish) => {
      const side = D[0].pos.x < D[1].pos.x ? -1 : 1
      D.forEach((d, i) => hunt(d, J.pos.x + (i ? -side : side) * 1.5, J.pos.z + 0.15, 7, dt))
      const close = D.every((d) => near(d.pos, J.pos) < 2.3); both = close ? both + dt : 0
      D.forEach((d, i) => { w[i].style.visibility = close ? '' : 'hidden'; if (close) kit.project(d.pos, w[i], 2.35) })
      if (close && both < dt * 1.5) sfx.heart()
      if (both > 0.95) finish('held'); if (t > limit) finish('late')
    } })
  w.forEach((n) => n.remove())
  if (r !== 'crash') { D.forEach((d) => d.stop()); sfx.fail(); await toast(r === 'held' ? 'Held' : 'Too slow', 'r', r === 'held' ? 'Press Space as soon as both show !' : 'Slow down and let both of them get close.', 1.7); return { ok: false } }
  const [a, b] = D, m = J.pos.clone(); G.scale = 0.45; J.run(m.x, m.z - 4.5, 11); a.run(m.x - 0.25, m.z, 8); b.run(m.x + 0.25, m.z, 8)
  await wait(0.2); sfx.save(); sfx.crack(); kit.cam.shake = 0.5; a.stop(); b.stop(); a.act('slide'); b.act('slump'); a.run(m.x - 1.6, m.z + 0.6, 4); b.run(m.x + 1.5, m.z + 0.5, 3); await impact()
  await toast('Undertow', 'y', '', 0.6); G.scale = 1; J.stop(); return { ok: true }
}

/** A chain of passes shown live. steps: [[who, x, z, seconds], ...] starting from whoever has the ball. */
export async function relay({ from, text, steps, onStep }) {
  const { A, ball } = kit; let a = A[from]; kit.fp.innerHTML = ''; kit.base(text, []); follow(8.5, 3.6); ball.color('#ffd21f'); ball.give(a)
  for (const [i, [who, x, z, T]] of steps.entries()) {
    const b = A[who]; a.face(V(x, 0, z)).act('kick'); sfx.kick(); b.goal = null; b.go(x, z, near(b.pos, { x, z }) / T)
    await ball.pass(V(x, 0.115, z + 0.3), T); sfx.touch(); ball.give(b); onStep?.(i, b); a = b
  }
}
export { echoWord, CAST, camera, mouse }
