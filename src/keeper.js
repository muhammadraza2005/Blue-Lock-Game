// Jun in goal, first person. The left hand (left on the screen) is the one that was broken.
import * as THREE from 'three'
import { G, camera, keys, mouse, onUpdate, wait } from './engine.js'
import { kit, V, toast, impact, bark, score, stats } from './moments.js'
import { GLOVE } from './art.js'
import { sfx } from './audio.js'
import { cheer } from './world.js'

const clampN = THREE.MathUtils.clamp, Z = 21.7

/** Put the player between the posts. Move the mouse to move both gloves. */
export function goalie(task, help = [['Mouse', 'Move your gloves']]) {
  const { A, ball, cam, fp } = kit; A.jun.show(false); A.jun.place(0, 22, Math.PI); G.scale = 1; kit.lines(null)
  kit.base(task, help); fp.innerHTML = [-1, 1].map((s) => `<div class="mitt"><svg viewBox="-230 -300 460 660"><g transform="rotate(${s * 7})">${GLOVE(s)}</g></svg></div>`).join('')
  const mitt = [...fp.querySelectorAll('.mitt')], ray = new THREE.Raycaster(), pl = new THREE.Plane(V(0, 0, 1), -Z), at = V(0, 1.1, Z)
  const S = { hand: V(0, 1.1, Z), help: 0, target: null, pull: 0, shake: 0 }
  cam.p.set(0, 1.6, 23.2); cam.l.set(0, 1, 8); cam.fov = 54
  kit.view((_, real) => { cam.p.lerp(V(S.hand.x * 0.4, 1.55, 23.2), 1 - Math.exp(-6 * real)); cam.l.lerp(V(S.hand.x * 0.25 + ball.pos.x * 0.3, 1.0, 9), 1 - Math.exp(-6 * real)); cam.fov = 54 })
  const off = onUpdate((_, real) => {
    ray.setFromCamera(mouse, camera); if (ray.ray.intersectPlane(pl, at)) { at.x = clampN(at.x, -2.4, 2.4); at.y = clampN(at.y, 0.3, 2.1) }
    if (S.target) at.lerp(S.target, S.help)
    S.hand.lerp(at, 1 - Math.exp(-(11 + S.help * 14) * real))
    mitt.forEach((n, i) => {
      const s = i ? 1 : -1, p = S.hand.clone(); p.x += s * 0.27; if (!i) { p.x += S.pull * 0.08; p.y -= S.pull * 0.36 }
      const v = p.project(camera), j = i ? 0 : S.shake * Math.sin(performance.now() / 14) * 5
      n.style.left = (v.x * 0.5 + 0.5) * 100 + '%'; n.style.top = (-v.y * 0.5 + 0.5) * 100 + '%'; n.style.transform = `translate(-50%,-42%) translateX(${j}px) rotate(${i ? 0 : -S.pull * 38}deg) scale(${i ? 1 : 1 - S.pull * 0.2})`
    })
  })
  S.end = () => { off(); fp.innerHTML = '' }
  return S
}

/**
 * One shot at Jun's goal. to: [x, y] in the goal, -x is the bad hand. T: flight time.
 * flinch: the glove pulls back by itself and the ball goes in. hold: the player keeps it there by holding F.
 */
export async function faceShot(S, { who, to, T = 0.85, curl = 0, slow = 0.55, flinch = false, hold = false }) {
  const { A, ball, cam } = kit, a = A[who], end = V(to[0], to[1], Z)
  a.stop(); a.face(end); a.act('kick'); sfx.shot(); cam.shake = 0.15; ball.color('#ff5a4a')
  let t = 0, held = 0; G.scale = slow; S.target = end
  const watch = onUpdate((dt, real) => {
    t += dt; const k = t / T
    // close to the ball the gloves are drawn the last bit of the way, so the player always sees what the hand does
    S.help = flinch || hold ? clampN((k - 0.45) * 2, 0, 0.92) : 0
    if (hold) { S.shake = clampN((k - 0.3) * 2, 0, 1); if (keys.has('KeyF')) held += real; S.pull = keys.has('KeyF') ? S.pull * Math.exp(-14 * real) : clampN((k - 0.7) * 3.4, 0, 1) }
    else if (flinch && k > 0.8) { if (!S.pull) { sfx.crack(); cam.shake = 0.35 } S.pull = Math.min(1, S.pull + real * 7) }
  })
  await ball.kick(end, T, { curl }); watch(); S.shake = 0
  const near = Math.hypot(S.hand.x - to[0], S.hand.y - to[1]) < 0.85, ok = !flinch && near && (!hold || keys.has('KeyF'))
  if (ok) {
    stats.saves = (stats.saves || 0) + 1; sfx.save(); if (hold) sfx.crack(); cam.shake = hold ? 0.7 : 0.45; ball.roll(V(-Math.sign(to[0] || 1) * 2.5, 3.4, -7)); await impact(); S.pull = 0; S.help = 0; S.target = null
    cheer(2.5); sfx.roar(0.9); await wait(0.45, true); G.scale = 1; return true
  }
  // past the hands and into the net
  ball.kick(V(to[0] * 1.02, to[1] * 0.95, 23.3), 0.16); await wait(0.1); sfx.net(); G.scale = 1
  if (flinch) { score.i++; kit.popScore(); sfx.roar(0.6); await wait(1.3, true); S.help = 0; S.target = null; return true }
  sfx.fail(); await toast(hold && near ? 'It pulled away' : 'Missed', 'r', hold && near ? 'Hold F to keep your hand there.' : 'Follow the ball with the mouse as it leaves the foot.', 1.7)
  S.help = 0; S.target = null; S.pull = 0; return false
}
export { bark }
