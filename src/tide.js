// High Tide, from mission 9 on. Every teammate's footsteps draw a line on the ground.
import * as THREE from 'three'
import { G, mouse, onPress, onUpdate, wait, damp, scene, keys } from './engine.js'
import { kit, V, bark, toast, echoWord, stats } from './moments.js'
import { sfx } from './audio.js'

const clampN = THREE.MathUtils.clamp
// how each of them walks: length of a step, how far apart the feet are, and Hayate's dragging left foot
const WALK = { oda: { c: '#ff5a3c', step: 0.62, gap: 0.16, long: 0.3 }, minato: { c: '#ffd21f', step: 1.35, gap: 0.24, long: 0.42 }, hayate: { c: '#fff6dc', step: 0.95, gap: 0.24, long: 0.36, drag: 0.85 } }
const flat = (w, l, color, o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, l), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: o, depthWrite: false, fog: false })); m.rotation.x = -Math.PI / 2; return m }

/** The line a teammate will run, with the bright part where the pass has to leave. */
function trail(who, from, to, band, tone) {
  const g = new THREE.Group(), w = WALK[who], d = to.clone().sub(from), L = d.length(); g.position.set(from.x, 0.04, from.z); g.rotation.y = Math.atan2(d.x, d.z); scene.add(g)
  const under = flat(0.62, L, '#5a2c16', 0.42); under.position.set(0, -0.02, L / 2); g.add(under)
  const c = tone || w.c, bar = flat(0.12, L, c, 0.75); bar.position.z = L / 2; g.add(bar)
  for (let s = 0.4, i = 0; s < L; s += w.step, i++) { const m = flat(0.17, i % 2 && w.drag ? w.drag : w.long, c, 0.95); m.position.set((i % 2 ? 1 : -1) * w.gap, 0.012, s); g.add(m) }
  const lit = flat(1.5, band[1] - band[0], '#ffd21f', 0.6); lit.position.set(0, -0.012, (band[0] + band[1]) / 2); g.add(lit)
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.72, 0.98, 32), new THREE.MeshBasicMaterial({ color: '#e8352b', transparent: true, opacity: 0.95, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.set(0, 0.02, L); g.add(ring)
  return { g, lit, ring, fade: (o) => g.traverse((m) => { if (m.material) m.material.opacity *= o }), gone: () => { scene.remove(g); g.traverse((m) => { m.geometry?.dispose(); m.material?.dispose() }) } }
}

/**
 * Jun has the ball. Each run is { who, from: [x, z], to: [x, z], speed, covered }. The runner goes along his line again and again.
 * Press E while he is on the bright part, and he and the ball reach the red ring together. covered: a rival waits at the ring.
 * vanish: seconds until the noise comes back. The lines disappear and the pass arrives half a step late.
 */
export async function highTide({ jun, runs, task, laps = 3, vanish = 0, onVanish, T = 0.85 }) {
  const { A, ball, cam } = kit, J = A.jun, several = runs.length > 1; J.show(true); J.place(jun[0], jun[1], Math.PI); ball.give(J); ball.color('#ffd21f'); G.scale = 0.8; kit.fp.innerHTML = ''
  kit.base(task, [...(several ? [['Mouse', 'Point at a runner']] : []), ['E', 'Pass']]); keys.clear()
  cam.p.set(J.pos.x * 0.8, 7.4, J.pos.z + 6.4); cam.l.set(J.pos.x * 0.5, 0, J.pos.z - 7)
  kit.view((_, real) => {
    // the noise comes back: everybody looks up at the dome
    if (gone && t < vanish + 1.3) { cam.p.lerp(V(J.pos.x * 0.7, 3, J.pos.z + 7), 1 - Math.exp(-6 * real)); cam.l.lerp(V(0, 8.5, -40), 1 - Math.exp(-6 * real)); cam.fov = damp(cam.fov, 46, 5, real); return }
    cam.p.lerp(V(J.pos.x * 0.7, 7, J.pos.z + 6), 1 - Math.exp(-3 * real)); cam.l.lerp(V(J.pos.x * 0.45, 0, J.pos.z - 6.5), 1 - Math.exp(-4 * real)); cam.fov = damp(cam.fov, 56, 5, real) })
  let t = 0, gone = false
  const R = runs.map((r, i) => {
    const a = A[r.who], from = V(r.from[0], 0, r.from[1]), to = V(r.to[0], 0, r.to[1]), L = from.distanceTo(to), sp = r.speed || 4.4, meet = L - sp * T, slack = sp * 0.24
    a.show(true); a.place(from.x, from.z, 0); if (r.covered) { const d = A[r.covered]; d.show(true); d.place(to.x + (to.x > 0 ? 0.7 : -0.7), to.z - 0.6, 0) }
    return { r, a, from, to, L, sp, meet, slack, s: -sp * i * 0.5, lap: 0, foot: 0, tr: trail(r.who, from, to, [meet - slack, meet + slack]), n: several ? kit.add('voice on', `<b>${a.id[0].toUpperCase() + a.id.slice(1)}</b>`) : null }
  })
  const task$ = kit.hud.querySelector('.task'); let sel = R[0], hot = false
  const why = await new Promise((res) => {
    const end = (x) => { offU(); offK(); res(x) }
    const offU = onUpdate((dt, real) => {
      t += dt; let best = 1e9
      for (const o of R) {
        o.s += o.sp * dt; const k = clampN(o.s / o.L, 0, 1); o.a.pos.set(o.from.x + (o.to.x - o.from.x) * k, 0, o.from.z + (o.to.z - o.from.z) * k); o.a.vel.copy(o.to).sub(o.from).setLength(k > 0 && k < 1 ? o.sp : 0)
        o.a.pos.addScaledVector(o.a.vel, -dt) // the actor moves himself by his speed
        if (o.s > (o.foot + 1) * 1.1) { o.foot++; sfx.step(clampN(o.a.pos.x / 9, -1, 1)) }
        if (o.s > o.L + 1.6 && !gone) { o.s = 0; o.foot = 0; o.lap++; o.a.vel.set(0, 0, 0); if (o.lap >= laps) return end('late') }
        if (o.n) { kit.project(o.a.pos, o.n, 2.2); const d = Math.hypot(parseFloat(o.n.style.left) - (mouse.x * 50 + 50), parseFloat(o.n.style.top) - (50 - mouse.y * 50)); if (d < best) { best = d; sel = o } }
      }
      for (const o of R) { o.n?.classList.toggle('sel', o === sel); const on = Math.abs(o.s - o.meet) < o.slack; if (!gone) o.tr.lit.material.opacity = on ? 0.95 : 0.5 }
      hot = Math.abs(sel.s - sel.meet) < sel.slack; const e = kit.hud.querySelector('[data-k="E"]'); e?.classList.toggle('on', hot && !gone); kit.hud.dataset.hot = hot ? '1' : ''
      if (vanish && t > vanish && !gone) { gone = true; onVanish?.(); task$.textContent = 'The lines are gone. Pass!'; R.forEach((o) => o.tr.gone()) }
      if (gone && t > vanish + 3.6) end('gone')
    })
    const offK = onPress((c) => { if (c !== 'KeyE' || (vanish && t < vanish + 1.3)) return; end(gone ? 'gone' : sel.r.covered ? 'covered' : hot ? 'ok' : sel.s < sel.meet ? 'early' : 'after') })
  })
  R.forEach((o) => { o.n?.remove(); if (o !== sel || why !== 'ok') o.a.stop() }); kit.hud.dataset.hot = ''
  const drop = () => R.forEach((o) => { if (!gone) o.tr.gone() })
  if (why === 'gone') { const a = A.oda; J.face(a.pos).act('kick'); sfx.kick(); a.run(a.pos.x, a.pos.z - 5, 5); await ball.pass(V(a.pos.x, 0.115, a.pos.z + 2.6), 0.8); echoWord('half a step late', V(a.pos.x, 1.2, a.pos.z + 2.2), { d: 1.2 }); await wait(0.5); G.scale = 1; return { ok: false, gone: true } }
  if (why === 'late') { sfx.fail(); sfx.save(); drop(); ball.roll(V(3, 2, 5)); await toast('Too slow', 'r', 'Press E when he runs over the bright part.', 1.7); G.scale = 1; return { ok: false } }
  J.face(sel.to).act('kick'); sfx.kick()
  if (why !== 'ok') {
    const o = sel; if (why !== 'covered') { o.a.vel.copy(o.to).sub(o.from).setLength(o.sp); o.a.run(o.to.x, o.to.z, o.sp) }
    await ball.pass(V(o.to.x, 0.115, o.to.z), T); if (why === 'covered') { ball.give(A[o.r.covered]); sfx.save() } else ball.roll(V((o.to.x - J.pos.x) * 0.5, 0.5, -5)); sfx.fail(); drop()
    await toast(why === 'covered' ? 'Taken' : why === 'early' ? 'Too early' : 'Too late', 'r', why === 'covered' ? 'A rival was waiting at the end of that line.' : 'Press E when he runs over the bright part.', 1.7); G.scale = 1; return { ok: false }
  }
  stats.lines++; kit.view((_, real) => { const b = ball.pos; cam.p.lerp(V(b.x * 0.8, 4.6, b.z + 6), 1 - Math.exp(-3 * real)); cam.l.lerp(V(b.x, 0.4, b.z - 2), 1 - Math.exp(-5 * real)) })
  sel.a.go(sel.to.x, sel.to.z, sel.sp); await ball.pass(V(sel.to.x, 0.115, sel.to.z - 0.3), T); ball.give(sel.a); sfx.touch(); sel.a.stop(); drop(); G.scale = 1
  return { ok: true, who: sel.r.who }
}
export { bark }
