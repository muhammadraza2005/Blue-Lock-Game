// Mission 7: playing by sound. Choosing a voice in the fog, and blocking a shot on the line.
import * as THREE from 'three'
import { speak } from './voice.js'
import { G, axis, camera, keys, mouse, onPress, onUpdate, wait, damp } from './engine.js'
import { kit, V, bark, toast, impact, echoWord, stats } from './moments.js'
import { sfx } from './audio.js'

const clampN = THREE.MathUtils.clamp

/**
 * Jun has the ball and teammates shout out of the fog. Point at a voice and press E.
 * voices: [{ who, at: [x, z], text, covered }]. Around a covered one the player hears a second pair of feet.
 */
export async function voices({ jun, list, task, limit = 9 }) {
  const { A, ball, cam } = kit, J = A.jun; J.show(true); J.place(jun[0], jun[1], Math.PI); ball.give(J); ball.color('#ffd21f'); G.scale = 1; kit.fp.innerHTML = ''
  kit.base(task, [['Mouse', 'Point at a voice'], ['E', 'Pass']])
  cam.p.set(J.pos.x, 2.5, J.pos.z + 4.6)
  kit.view((_, real) => { cam.p.lerp(V(J.pos.x, 2.4, J.pos.z + 4.4), 1 - Math.exp(-6 * real)); cam.l.lerp(V(J.pos.x + mouse.x * 1.6, 1.3, J.pos.z - 7), 1 - Math.exp(-6 * real)); cam.fov = damp(cam.fov, 62, 5, real) })
  const inPlay = new Set(['jun', ...list.flatMap((v) => [v.who, v.covered])]); for (const [id, a] of Object.entries(A)) if (a.root.visible && !inPlay.has(id)) a.show(false)
  const W = list.map((v, i) => { if (v.covered) { const d = A[v.covered]; d.show(true); d.place(v.at[0] + (v.at[0] > 0 ? 1.1 : -1.1), v.at[1] + 0.8, 0); d.face(V(...v.at)) } const a = A[v.who]; a.show(true); a.place(v.at[0], v.at[1], 0); a.face(J.pos); const n = kit.add('voice', `<b>${a.id[0].toUpperCase() + a.id.slice(1)}</b>${v.text}`); return { v, a, n, at: 0.35 + i * 0.75, on: false, step: 0.6 + i * 0.3 } })
  let t = 0, sel = null
  const r = await new Promise((res) => {
    const done = (x) => { offU(); offK(); res(x) }
    const offU = onUpdate((_, real) => {
      t += real; let best = 34; sel = null
      for (const w of W) {
        kit.project(w.a.pos, w.n, 2.2)
        if (!w.on && t > w.at) { w.on = true; w.n.classList.add('on'); const pan = clampN(w.a.pos.x / 8, -1, 1); if (!speak(w.v.who, w.v.text, { pan, over: true })) sfx.call(pan) }
        if (!w.on) continue
        // somebody is standing next to him: too many footsteps
        if (w.v.covered && (w.step -= real) < 0) { w.step = 0.85; const s = clampN(w.a.pos.x / 8, -1, 1); for (const k of [0, 0.13, 0.26]) wait(k, true).then(() => sfx.step(s)); echoWord('tap tap tap', V(w.a.pos.x + 0.6, 0.5, w.a.pos.z + 0.4), { d: 0.7, faint: true }) }
        const d = Math.hypot(parseFloat(w.n.style.left) - (mouse.x * 50 + 50), (parseFloat(w.n.style.top) - (50 - mouse.y * 50)) * 0.6); if (d < best) { best = d; sel = w }
      }
      W.forEach((w) => w.n.classList.toggle('sel', w === sel))
      if (t > limit) done('late')
    })
    const offK = onPress((c) => { if (c !== 'KeyE') return; if (sel) done(sel.v.covered ? 'covered' : 'ok'); else kit.flash(kit.hud.querySelector('.task'), 'Point the mouse at a name first.') })
  })
  const w = sel || W[0]; W.forEach((x) => x.n.remove())
  if (r === 'late') { sfx.fail(); sfx.save(); ball.roll(V(3, 2, 5)); await toast('Tackled', 'r', 'Choose a voice before they find you.', 1.7); return { ok: false } }
  J.face(w.a.pos).act('kick'); sfx.kick()
  if (r === 'covered') {
    const to = w.a.pos.clone().lerp(J.pos, 0.18); to.y = 0.115; const D = A[w.v.covered]; D.run(to.x, to.z, 6)
    await ball.pass(to, 0.6); ball.give(D); D.stop(); sfx.save(); sfx.fail(); await toast('Cut out', 'r', 'Someone was next to him. Listen for a second pair of feet.', 1.9); return { ok: false }
  }
  kit.view((_, real) => { const b = ball.pos; cam.p.lerp(V(b.x * 0.9, 2.3, b.z + 4.8), 1 - Math.exp(-5 * real)); cam.l.lerp(V(b.x, 1, b.z - 2), 1 - Math.exp(-8 * real)) })
  await ball.pass(V(w.a.pos.x, 0.115, w.a.pos.z + 0.4), 0.7); ball.give(w.a); sfx.touch(); stats.calls++
  return { ok: true, who: w.v.who }
}

/** Jun stands on the goal line, seen from behind the net. Move him into the way of the ball. */
export async function lineBlock({ who, from, to, task, T = 1.5, slow = 0.7 }) {
  const { A, ball, cam } = kit, J = A.jun, a = A[who]; J.show(true); J.place(to[0] > 0 ? -1.4 : 1.4, 20.4, Math.PI); kit.fp.innerHTML = ''; G.scale = 1
  kit.base(task, [['Mouse', 'Move Jun'], ['A D', 'Move Jun']]); ball.place(from[0], 0.115, from[1]); a.show(true); a.place(from[0], from[1] - 1.4, 0)
  cam.p.set(0, 2, 23.3); cam.l.set(0, 1.1, 14)
  kit.view((_, real) => { cam.p.lerp(V(J.pos.x * 0.3, 1.95, 23.3), 1 - Math.exp(-5 * real)); cam.l.lerp(V(J.pos.x * 0.3 + ball.pos.x * 0.25, 1.05, 14), 1 - Math.exp(-5 * real)); cam.fov = damp(cam.fov, 60, 5, real) })
  let key = false
  const off = onUpdate((_, real) => {
    const k = axis().x; if (k) key = true
    const want = key ? J.pos.x + k * 2.5 : clampN(mouse.x * 3.2, -2.2, 2.2), v = clampN((want - J.pos.x) * 9, -6.5, 6.5)
    J.pos.x = clampN(J.pos.x + v * real, -2.2, 2.2); J.heading = Math.PI
  })
  await wait(0.8, true); sfx.shot(); a.act('kick'); echoWord('thump', V(from[0], 1.6, from[1]), { d: 1 }); ball.color('#ff5a4a'); G.scale = slow; sfx.heart()
  const end = V(to[0], 1.12, 20.4); await ball.kick(end, T, { curl: to[0] * 1.5 }); off()
  if (Math.abs(J.pos.x - to[0]) > 0.6) { await ball.kick(V(to[0], 1.1, 23.3), 0.14); sfx.net(); sfx.fail(); G.scale = 1; await toast('Missed', 'r', 'Get your chest in front of the ball.', 1.6); return { ok: false } }
  // chest first, then down onto the bad hand
  J.pos.x = to[0]; sfx.save(); cam.shake = 0.5; await impact(); G.scale = 0.4; kit.hud.querySelector('.task').textContent = 'Off his chest'; kit.hud.querySelector('.help').innerHTML = ''
  cam.p.set(J.pos.x + 1.6, 1.5, 17); kit.view((_, real) => { cam.p.lerp(V(J.pos.x + 1.2, 1.4, 17.3), 1 - Math.exp(-4 * real)); cam.l.lerp(V(J.pos.x, 1.05, 20.4), 1 - Math.exp(-9 * real)); cam.fov = damp(cam.fov, 46, 5, real) })
  await ball.kick(V(J.pos.x - 0.42, 0.95, 20.1), 0.55); sfx.touch(); echoWord('his hand', V(J.pos.x - 0.85, 1.3, 20.1), { d: 1.1 }); await wait(0.3, true)
  const S = A.sora; S.show(true); S.place(J.pos.x + 2.6, 18.9, 0); ball.roll(V(1, 1, -1)); S.run(J.pos.x + 0.9, 19.2, 6); S.dive = 1; S.act('dive'); await wait(0.5); ball.place(S.pos.x - 0.3, 0.115, 19); S.act('slump'); G.scale = 1
  stats.saves = (stats.saves || 0) + 1; sfx.roar(0.9); await wait(0.9, true); return { ok: true }
}
export { bark, camera }
