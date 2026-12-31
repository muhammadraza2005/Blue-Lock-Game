// Mission 9: the terrace of the Hoshima observatory, at night, under an open dome and warm lamps.
import * as THREE from 'three'
import { mesh } from './toon.js'
import { onUpdate, scene, view, damp } from './engine.js'
import { add, box, ground, kerbs, dice, glow, sign } from './pitch.js'

let shut = 0, want = 0
/** The dome stands open while the telescope works, and closes at ten o'clock. */
export function setDome(closed, now) { want = closed ? 1 : 0; if (now) shut = want }

export function buildObservatory() {
  const rnd = dice(83)
  ground({ W: 46, L: 74, S: 26, a: 'rgba(216,170,104,.75)', b: 'rgba(228,184,118,.75)', line: '#fff6da', under: (c, X, Z, S, w, h) => {
    c.fillStyle = '#cfa56c'; c.fillRect(0, 0, w, h)
    // the terrace is one big star chart: rings and constellations cut into the stone
    c.strokeStyle = 'rgba(110,66,30,.3)'; c.lineWidth = 4; for (let r = 4; r < 44; r += 5) { c.beginPath(); c.arc(w / 2, h / 2, r * S, 0, 7); c.stroke() } for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; c.beginPath(); c.moveTo(w / 2 + Math.cos(a) * 4 * S, h / 2 + Math.sin(a) * 4 * S); c.lineTo(w / 2 + Math.cos(a) * 44 * S, h / 2 + Math.sin(a) * 44 * S); c.stroke() }
  }, over: (c, X, Z, S) => {
    c.strokeStyle = 'rgba(255,244,206,.16)'; c.fillStyle = 'rgba(255,244,206,.3)'; c.lineWidth = 3
    for (const [ox, oz] of [[-8, -13], [6, -8], [-7, 7], [7, 14], [1, 2]]) { c.beginPath(); for (let i = 0; i < 5; i++) { const x = X(ox + (rnd() - 0.5) * 8), z = Z(oz + (rnd() - 0.5) * 7); i ? c.lineTo(x, z) : c.moveTo(x, z); c.fillRect(x - 3, z - 3, 6, 6) } c.stroke() }
  } })
  add(mesh(box(46, 9, 74), '#a97c4c', { cast: false, outline: 0.02 }), 0, -4.55, 0)
  kerbs('#e9cf9c', '#6a58a8')
  // the main building with its dome, behind the far goal
  add(mesh(new THREE.CylinderGeometry(12.5, 13, 8, 40), '#f0d9a8', { receive: true }), 0, 4, -40); add(mesh(new THREE.CylinderGeometry(13, 13, 0.7, 40), '#6a58a8'), 0, 8.2, -40)
  for (let i = -3; i <= 3; i++) { const a = i * 0.34; add(mesh(box(1.5, 3, 0.3), '#ffe9a0', { cast: false }), Math.sin(a) * 12.7, 3.9, -40 + Math.cos(a) * 12.7).rotation.y = a }
  const dome = new THREE.Group(); dome.position.set(0, 8.4, -40); scene.add(dome)
  const half = (from, len) => { const m = mesh(new THREE.SphereGeometry(12, 28, 16, from, len, 0, Math.PI / 2), '#f7e8c4'); m.traverse((o) => { if (o.material && o === m) o.material.side = THREE.DoubleSide }); dome.add(m); return m }
  // the opening faces the pitch (+z); two shutters slide in from the sides
  half(Math.PI / 2 + 0.42, Math.PI * 2 - 0.84)
  const doors = [-1, 1].map((s) => { const g = new THREE.Group(), m = mesh(new THREE.SphereGeometry(12.25, 10, 16, Math.PI / 2 - 0.24, 0.48, 0, Math.PI / 2), '#c4a7e0'); g.add(m); dome.add(g); g.userData.s = s; return g })
  const tube = add(mesh(new THREE.CylinderGeometry(1.7, 2, 13, 20), '#6a58a8'), 0, 14.5, -34.5); tube.rotation.x = 0.85; const lens = add(mesh(new THREE.CylinderGeometry(1.95, 1.95, 0.8, 20), '#ffd21f'), 0, 18.6, -29.8); lens.rotation.x = 0.85
  glow('#ffd77a', 15, 0, 12.5, -31, 0.6)
  // two small domes at the sides
  for (const s of [-1, 1]) { const x = s * 27; add(mesh(new THREE.CylinderGeometry(4, 4.3, 5, 24), '#ead09a'), x, 2.5, -20); add(mesh(new THREE.SphereGeometry(4.1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), '#f7e8c4'), x, 5, -20); glow('#ffe39a', 5, x - s * 4.2, 2.6, -18, 0.6) }
  // railings, lamps and little telescopes for visitors
  for (const s of [-1, 1]) { add(mesh(box(0.4, 0.3, 72), '#f0d9a8'), s * 22, 1.5, 0); for (let i = 0; i < 24; i++) add(mesh(new THREE.CylinderGeometry(0.16, 0.24, 1.4, 8), '#f0d9a8', { cast: false }), s * 22, 0.7, -34 + i * 3)
    for (let i = 0; i < 6; i++) { const z = -26 + i * 10.5; add(mesh(new THREE.CylinderGeometry(0.09, 0.14, 3.6, 8), '#7a4a2a'), s * 14.9, 1.8, z); add(mesh(new THREE.SphereGeometry(0.42, 14, 10), '#fff0b0'), s * 14.9, 3.9, z); glow('#ffd77a', 5.5, s * 14.9, 3.9, z, 0.8) }
    for (let i = 0; i < 3; i++) { const z = -10 + i * 14, t = add(mesh(new THREE.CylinderGeometry(0.17, 0.24, 1.7, 10), '#ffd21f'), s * 20.6, 2, z); t.rotation.z = -s * 1.1; add(mesh(new THREE.CylinderGeometry(0.1, 0.25, 1.8, 8), '#7a4a2a'), s * 20.5, 0.9, z) } }
  sign('QUIET UNTIL TEN', '#fff0c4', '#46387a', 9, 0, 1.95, -26.6)
  sign('HOSHIMA OBSERVATORY', '#6a58a8', '#fff0c4', 12, 0, 6.9, -26.9)
  add(mesh(box(9, 9, 0.4), '#8a4a2a', { cast: false, outline: 0 }), 0, 12.5, -43)
  onUpdate((_, real) => { if (view.place !== 'observatory') return; shut = damp(shut, want, 2.6, real); for (const [m, y, z] of [[tube, 14.5, -34.5], [lens, 18.6, -29.8]]) m.position.set(0, y - shut * 7, z - shut * 7)
    doors.forEach((g) => { g.rotation.y = g.userData.s * (0.24 + (1 - shut) * 0.62) }) })
}
export const TERRACE_CROWD = [-1, 1].flatMap((s) => Array.from({ length: 30 }, (_, i) => [s * (16.4 + (i % 3) * 0.95), 0, -19 + Math.floor(i / 3) * 4 + (i % 3) * 0.7]))
