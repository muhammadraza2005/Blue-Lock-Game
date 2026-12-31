// Mission 6: the yard of Kamome's school, in the rain. Four pupils are left.
import * as THREE from 'three'
import { mesh, toon } from './toon.js'
import { add, box, ground, kerbs, dice, sign } from './pitch.js'

export function buildYard() {
  const rnd = dice(41)
  ground({ W: 40, L: 70, a: 'rgba(196,170,112,.82)', b: 'rgba(208,183,126,.82)', line: '#fffaf0', under: (c, X, Z, S, w, h) => {
    c.fillStyle = '#c9b07a'; c.fillRect(0, 0, w, h)
    for (let i = 0; i < 420; i++) { c.fillStyle = i % 2 ? 'rgba(150,116,66,.22)' : 'rgba(236,216,164,.3)'; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, 14 + rnd() * 60, 6 + rnd() * 16, 0, 0, 7); c.fill() }
  }, over: (c, X, Z, S) => {
    // puddles and mud, worst in front of the goals
    const blob = (x, z, r, col) => { c.fillStyle = col; c.beginPath(); for (let k = 0; k <= 40; k++) { const a = k / 40 * 6.283, q = r * (0.82 + 0.12 * Math.sin(a * 3 + x) + 0.06 * Math.sin(a * 5 + z)); c.lineTo(X(x + Math.cos(a) * q), Z(z + Math.sin(a) * q * 0.7)) } c.fill() }
    for (const [x, z, r] of [[0, 20, 3.4], [0, -20, 3.4], [-5, 11, 2.3], [6, 3, 1.8], [-8, -6, 2], [4, -12, 1.7], [9, 15, 1.6], [-1, 1, 1.5], [-11, 5, 1.3], [11, -8, 1.4]]) { blob(x, z, r * 1.25, 'rgba(140,104,60,.75)'); blob(x, z, r, '#b7cbb6'); blob(x - r * 0.15, z - r * 0.12, r * 0.7, '#cfdcc4'); blob(x + r * 0.25, z + r * 0.2, r * 0.25, '#f3f6e2') }
  } })
  kerbs('#e9d8ac', '#8a9a4e')
  const g = add(new THREE.Mesh(new THREE.PlaneGeometry(260, 260), toon('#aebb68', {})), 0, -0.05, 0); g.rotation.x = -Math.PI / 2; g.receiveShadow = true
  // the school: two floors, a clock that is stopped, one lit classroom
  const wall = '#fff3d6', trim = '#c98f55'
  add(mesh(box(54, 10, 9), wall, { receive: true }), 0, 5, -40); add(mesh(box(56, 0.7, 10.4), '#c4573a'), 0, 10.3, -40)
  add(mesh(box(8, 15, 9.6), wall), 0, 7.5, -39.6); const roof = add(mesh(new THREE.ConeGeometry(6.8, 4, 4), '#c4573a'), 0, 17, -39.6); roof.rotation.y = Math.PI / 4
  const clock = add(mesh(new THREE.CylinderGeometry(1.7, 1.7, 0.3, 28), '#fffdf4'), 0, 12.4, -34.7); clock.rotation.x = Math.PI / 2
  add(mesh(box(0.16, 1.2, 0.1), '#141c33', { outline: 0 }), 0, 12.9, -34.5); const hand = add(mesh(box(0.16, 0.9, 0.1), '#141c33', { outline: 0 }), 0.35, 12.25, -34.5); hand.rotation.z = -1.9
  for (let f = 0; f < 2; f++) for (let i = 0; i < 12; i++) { const x = -24.6 + i * 4.4 + (i > 5 ? 0.8 : 0); if (Math.abs(x) < 4.4) continue; const lit = f === 1 && i === 8; add(mesh(box(3.2, 2.4, 0.3), trim, { outline: 0.008 }), x, 2.7 + f * 4.4, -35.5); add(mesh(box(2.8, 2, 0.35), lit ? '#fff0a8' : '#8f8468', { outline: 0 }), x, 2.7 + f * 4.4, -35.45); add(mesh(box(0.14, 2, 0.4), trim, { outline: 0 }), x, 2.7 + f * 4.4, -35.4) }
  add(mesh(box(4, 4.2, 0.4), '#8a5a34'), 0, 2.1, -34.7); add(mesh(box(6.4, 0.5, 2.4), '#c4573a'), 0, 4.7, -34)
  sign('KAMOME SCHOOL', '#fff6dc', '#8a5a34', 9, 0, 8.4, -34.72)
  // cherry trees, leaning over the fence
  for (const [x, z, s] of [[-22, -26, 1.2], [23, -24, 1], [-24, -6, 1], [25, 2, 1.25], [-23, 16, 1.1], [24, 22, 1], [-12, 34, 1.3], [12, 36, 1.1]]) {
    add(mesh(new THREE.CylinderGeometry(0.35 * s, 0.55 * s, 5 * s, 7), '#8a6244'), x, 2.5 * s, z)
    for (const [a, b, c, r] of [[0, 6.6, 0, 2.9], [1.9, 5.6, 0.6, 2], [-1.8, 5.9, -0.5, 2.1]]) add(mesh(new THREE.IcosahedronGeometry(r * s, 1), a ? '#98ab56' : '#a8ba62'), x + a * s, b * s, z + c * s)
  }
  // a wire fence, with the people behind it under umbrellas
  for (const s of [-1, 1]) { for (let i = 0; i < 16; i++) add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 6), '#b59f6c', { outline: 0.008 }), s * 18.6, 1.3, -26 + i * 3.6); for (const y of [0.5, 1.4, 2.5]) { const r = add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 54, 5), '#b59f6c', { outline: 0, cast: false }), s * 18.6, y, 1); r.rotation.x = Math.PI / 2 } }
  const cols = ['#ffd21f', '#e8352b', '#fff6dc', '#ff9b3d', '#c4573a', '#ffe7a0']
  YARD_CROWD.forEach(([x, , z], i) => { if (i % 2) return; const u = add(mesh(new THREE.ConeGeometry(1.05, 0.6, 9), cols[(i * 5 + 1) % 6]), x + 0.2, 2.25, z); u.rotation.z = Math.sign(x) * 0.1; add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 5), '#8a5a34', { outline: 0 }), x + 0.2, 1.7, z) })
  // swings nobody uses
  for (const x of [-3, 3]) { const p = add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 4, 6), '#e8352b'), 20 + x, 2, 32); p.rotation.z = x * 0.03 } const b = add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 6.2, 6), '#e8352b'), 20, 4, 32); b.rotation.z = Math.PI / 2
  for (const x of [-1.4, 1.4]) add(mesh(box(0.9, 0.1, 0.35), '#8a5a34'), 20 + x, 0.9, 32)
}
export const YARD_CROWD = [-1, 1].flatMap((s) => Array.from({ length: 16 }, (_, i) => [s * (19.6 + (i % 3) * 0.7), 0, -18 + i * 2.35 + ((i * 7) % 5) * 0.2])).filter(([x, , z]) => !(x > 0 && Math.abs(z - 13) < 2.6))
