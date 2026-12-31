// Mission 7: the wide end of Kamome's breakwater, inside a warm fog.
import * as THREE from 'three'
import { mesh, toon } from './toon.js'
import { onUpdate, G, view } from './engine.js'
import { add, box, ground, kerbs, dice, glow, sign } from './pitch.js'

export function buildBreakwater() {
  const rnd = dice(17)
  ground({ W: 38, L: 72, a: 'rgba(222,186,116,.55)', b: 'rgba(234,202,136,.6)', line: '#ffffff', under: (c, X, Z, S, w, h) => {
    c.fillStyle = '#d9c298'; c.fillRect(0, 0, w, h)
    // concrete slabs, stained by the sea
    c.strokeStyle = 'rgba(110,80,42,.4)'; c.lineWidth = 4; for (let x = 0; x < w; x += w / 7) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke() } for (let y = 0; y < h; y += h / 12) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke() }
    for (let i = 0; i < 260; i++) { c.fillStyle = i % 3 ? 'rgba(140,104,58,.14)' : 'rgba(255,248,222,.35)'; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, 10 + rnd() * 70, 6 + rnd() * 20, rnd() * 3, 0, 7); c.fill() }
  } })
  kerbs('#ecdcb6', '#ffd21f')
  // the sea, close on both sides, and the slab it breaks against
  const sea = add(new THREE.Mesh(new THREE.PlaneGeometry(300, 300, 40, 40), toon('#c9c48e', {})), 0, -2.2, 0); sea.rotation.x = -Math.PI / 2
  const p = sea.geometry.attributes.position, base = p.array.slice()
  onUpdate(() => { if (view.place !== 'breakwater') return; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(base[i * 3] * 0.4 + G.time * 1.3) * 0.25 + Math.sin(base[i * 3 + 1] * 0.3 + G.time) * 0.25); p.needsUpdate = true })
  add(mesh(box(38, 5, 72), '#cdb283', { cast: false, outline: 0.02 }), 0, -2.55, 0)
  // concrete blocks with four feet, piled along the edges
  const leg = new THREE.CylinderGeometry(0.34, 0.62, 1.9, 8); leg.translate(0, 0.95, 0)
  const V = [[0, 0, 0], [Math.PI * 0.61, 0, 0], [Math.PI * 0.61, Math.PI * 0.667, 0], [Math.PI * 0.61, -Math.PI * 0.667, 0]]
  for (let i = 0; i < 44; i++) { const s = i % 2 ? 1 : -1, g = new THREE.Group(); V.forEach(([a, b]) => { const m = mesh(leg, i % 3 ? '#d8c49a' : '#c8b184', { outline: 0.014 }); m.rotation.set(a, b, 0, 'YXZ'); g.add(m) }); g.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); add(g, s * (19.6 + rnd() * 2.6), 0.1 + rnd() * 1.1, -34 + Math.floor(i / 2) * 3.3) }
  // lamps that are on in the daytime, because nobody can see
  for (const s of [-1, 1]) for (const z of [-20, -4, 12]) { add(mesh(new THREE.CylinderGeometry(0.1, 0.15, 5, 8), '#8a5a34'), s * 15.6, 2.5, z); add(mesh(box(0.7, 0.5, 0.7), '#fff6dc'), s * 15.6, 5.1, z); glow('#ffe39a', 7, s * 15.4, 5, z, 0.75) }
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { add(mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.7, 10), '#8f6a42'), s * 17.4, 0.35, -26 + i * 8.6); add(mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.16, 10), '#8f6a42'), s * 17.4, 0.75, -26 + i * 8.6) }
  // the little red light at the end
  add(mesh(new THREE.CylinderGeometry(1.3, 1.7, 7, 16), '#e8352b'), 0, 3.5, -29); add(mesh(new THREE.CylinderGeometry(1.34, 1.42, 1.5, 16), '#fff6dc', { outline: 0 }), 0, 4.2, -29); add(mesh(new THREE.CylinderGeometry(0.9, 0.9, 1.6, 12), '#fff0a8'), 0, 7.8, -29); glow('#ffd77a', 13, 0, 7.8, -28, 0.9)
  sign('KAMOME', '#fff6dc', '#c4573a', 8, 0, 1.9, 24.6, Math.PI)
}
export const WALL_CROWD = [-1, 1].flatMap((s) => Array.from({ length: 14 }, (_, i) => [s * (14.6 + (i % 2) * 0.8), 0, -15 + i * 2.3]))
