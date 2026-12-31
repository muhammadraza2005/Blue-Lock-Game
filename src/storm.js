// Mission 10: the storm around the ferry. A deck that rolls, and waves that break over the rail.
import * as THREE from 'three'
import { onUpdate, G, view } from './engine.js'
import { canvasTex } from './toon.js'
import { sfx } from './audio.js'

/** How far the deck leans at this moment, in radians: two slow swells on top of each other. */
export const roll = (t) => (Math.sin(t * 0.62) * 0.07 + Math.sin(t * 0.37 + 1.4) * 0.035) * (G.calm ? 0.4 : 1)

export function buildStorm(scene) {
  const N = 260, g = new THREE.BufferGeometry(), a = new Float32Array(N * 3), P = []
  g.setAttribute('position', new THREE.BufferAttribute(a, 3))
  const m = new THREE.Points(g, new THREE.PointsMaterial({ color: '#fff3d6', size: 0.5, map: canvasTex(64, 64, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(32, 32, 26, 0, 7); c.fill() }), alphaTest: 0.3, transparent: true, opacity: 0.9, depthWrite: false })); m.frustumCulled = false; scene.add(m)
  for (let i = 0; i < N; i++) P.push({ x: 0, y: -20, z: 0, vx: 0, vy: 0, vz: 0 })
  let next = 2, k = 0
  onUpdate((dt) => {
    m.visible = view.place === 'storm'; if (!m.visible || view.hidden) return
    // the lower side takes the wave
    if ((next -= dt) < 0) {
      next = 2.6 + Math.random() * 2.4; const s = view.slope > 0 ? -1 : 1, z = -18 + Math.random() * 34; sfx.wave(s * 0.7)
      for (let i = 0; i < 90; i++) { const p = P[k++ % N]; p.x = s * (15 + Math.random()); p.y = 0; p.z = z + (Math.random() - 0.5) * 9; p.vx = -s * (0.6 + Math.random() * 4); p.vy = 5 + Math.random() * 7; p.vz = (Math.random() - 0.5) * 2 }
    }
    P.forEach((p, i) => { p.vy -= 15 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < -1) p.y = -20; a.set([p.x, p.y, p.z], i * 3) })
    g.attributes.position.needsUpdate = true
  })
}
