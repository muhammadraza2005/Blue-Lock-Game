// Mission 8: Kamome's harbour square on the night of the lanterns.
import * as THREE from 'three'
import { mesh, toon, canvasTex } from './toon.js'
import { scene, camera, onUpdate, G, view } from './engine.js'
import { add, box, ground, kerbs, dice, glow, sign, FACE } from './pitch.js'

export function buildFestival() {
  const rnd = dice(61)
  ground({ W: 44, L: 74, S: 26, a: 'rgba(196,120,70,.8)', b: 'rgba(210,134,80,.8)', line: '#fff3d0', under: (c, X, Z, S, w, h) => {
    c.fillStyle = '#b08458'; c.fillRect(0, 0, w, h)
    // old paving stones, warm under the lanterns
    const q = S * 1.2; for (let y = 0, r = 0; y < h; y += q, r++) for (let x = r % 2 ? -q / 2 : 0; x < w; x += q) { c.fillStyle = ['#b98c5e', '#c39768', '#ad8052', '#bd9062'][Math.floor(rnd() * 4)]; c.beginPath(); c.roundRect(x + 2, y + 2, q - 4, q - 4, 7); c.fill() }
  }, over: (c, X, Z, S) => { for (let i = 0; i < 22; i++) { const x = X(-12 + (i % 4) * 8), z = Z(-20 + Math.floor(i / 4) * 8), g = c.createRadialGradient(x, z, 0, x, z, 4 * S); g.addColorStop(0, 'rgba(255,226,140,.38)'); g.addColorStop(1, 'rgba(255,226,140,0)'); c.fillStyle = g; c.fillRect(x - 4 * S, z - 4 * S, 8 * S, 8 * S) } } })
  add(mesh(box(44, 9, 74), '#8a6240', { cast: false, outline: 0.02 }), 0, -4.55, 0)
  kerbs('#e9c892', '#e8352b')
  // houses along the back and one side; the harbour is open on the other
  const house = (x, z, w, h, wall, roof, ry) => {
    const g = new THREE.Group(), p = (m, a, b, c) => { m.position.set(a, b, c); g.add(m); return m }
    p(mesh(box(w, h, 6), wall, { receive: true }), 0, h / 2, 0); const r = p(mesh(new THREE.CylinderGeometry(0.01, w * 0.6, 2.6, 4, 1), roof), 0, h + 1.2, 0); r.rotation.y = Math.PI / 4; r.scale.set(1.15, 1, 0.8)
    for (let f = 0; f < Math.floor(h / 3); f++) for (let i = 0; i < Math.floor(w / 2.6); i++) p(mesh(box(1.4, 1.5, 0.2), (i + f + x | 0) % 3 ? '#ffe9a0' : '#a9713a', { outline: 0.007, cast: false }), -w / 2 + 1.5 + i * 2.5, 1.7 + f * 3, 3.05)
    p(mesh(box(w * 0.94, 0.25, 1.7), roof, { cast: false }), 0, 2.95, 3.7); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g)
  }
  const W = ['#f3d9a4', '#e9c48a', '#f7e6bd', '#e0b478'], R = ['#a9472f', '#7f4a2c', '#c4573a']
  for (let i = 0; i < 6; i++) house(-26 + i * 10.4, -37 - (i % 2) * 2, 9, 6 + (i * 5 % 3) * 2.4, W[i % 4], R[i % 3], 0)
  for (let i = 0; i < 6; i++) house(-27 - (i % 2), -27 + i * 10.2, 9, 6 + (i * 7 % 3) * 2.2, W[(i + 1) % 4], R[(i + 1) % 3], Math.PI / 2)
  // the drum tower
  for (const [x, z] of [[-2, -28.5], [2, -28.5], [-2, -32], [2, -32]]) add(mesh(box(0.35, 7, 0.35), '#8a4a2a'), x, 3.5, z)
  add(mesh(box(5.4, 0.4, 5), '#c4573a'), 0, 5.2, -30.2); add(mesh(box(5.6, 0.8, 5.2), '#fff3d0'), 0, 5.7, -30.2); const top = add(mesh(new THREE.ConeGeometry(4.4, 2.2, 4), '#c4573a'), 0, 10.2, -30.2); top.rotation.y = Math.PI / 4
  for (const [x, z] of [[-2, -28.5], [2, -28.5], [-2, -32], [2, -32]]) add(mesh(box(0.25, 3.6, 0.25), '#8a4a2a'), x, 7.7, z)
  const drum = add(mesh(new THREE.CylinderGeometry(1.1, 1.1, 1.6, 20), '#a9472f'), 0, 7.2, -30); drum.rotation.x = Math.PI / 2; const skin = add(mesh(new THREE.CylinderGeometry(1, 1, 0.1, 20), '#fff6dc', { outline: 0 }), 0, 7.2, -29.15); skin.rotation.x = Math.PI / 2
  // market stalls
  const cloth = canvasTex(256, 64, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#fff6dc' : '#e8352b'; c.fillRect(i * 32, 0, 32, 64) } })
  for (let i = 0; i < 4; i++) { const z = -18 + i * 11.5; add(mesh(box(2, 1.2, 4), '#c99a5a'), -19.8, 0.6, z); const t = add(new THREE.Mesh(box(2.8, 0.2, 5), toon('#ffffff', { map: cloth })), -19.6, 3, z); t.rotation.z = -0.2; for (const s of [-1, 1]) add(mesh(box(0.14, 3, 0.14), '#8a5a34'), -18.6, 1.5, z + s * 2.2); glow('#ffd77a', 4, -19.4, 2.3, z, 0.6) }
  // the harbour side: low wall, bollards, boats with lamps
  add(mesh(box(0.9, 0.8, 70), '#d9b07a'), 21, 0.4, 0)
  for (let i = 0; i < 6; i++) { const g = new THREE.Group(), z = -28 + i * 11, p = (m, a, b, c) => { m.position.set(a, b, c); g.add(m) }; p(mesh(box(3, 1.4, 8), '#fff3d6'), 0, 0, 0); p(mesh(box(3.1, 0.4, 8.1), ['#e8352b', '#ffd21f', '#c4573a'][i % 3]), 0, 0.6, 0); p(mesh(box(2, 1.9, 2.4), '#f0d29a'), 0, 1.6, 1.4); p(mesh(new THREE.CylinderGeometry(0.07, 0.07, 5, 5), '#8a5a34'), 0, 3.2, -1.4); g.position.set(26.5, -2, z); scene.add(g); onUpdate(() => { if (g.parent.visible) { g.position.y = -2 + Math.sin(G.time * 1.1 + i) * 0.16; g.rotation.z = Math.sin(G.time * 0.9 + i * 2) * 0.05 } }); glow('#ffd77a', 4.5, 26.5, 2.6, z - 1.4, 0.7) }
  // strings of paper lanterns over the whole square
  const cols = ['#ff7a45', '#ffd21f', '#fff0b8', '#e8352b'], body = new THREE.SphereGeometry(0.42, 12, 10); body.scale(1, 1.2, 1)
  const mats = cols.map((c) => new THREE.MeshBasicMaterial({ color: c })), lamps = []
  for (let r = 0; r < 7; r++) { const z = -24 + r * 8; const pts = []
    for (let i = 0; i <= 16; i++) { const k = i / 16, x = -17 + k * 35, y = 8.4 - Math.sin(k * Math.PI) * 2; pts.push(new THREE.Vector3(x, y, z)); if (i % 2 && i < 16) { const m = add(mesh(body, '', { mat: mats[(i + r) >> 1 & 3], outline: 0.014, cast: false }), x, y - 0.65, z); lamps.push(m); glow(cols[(i + r) >> 1 & 3], 2.6, x, y - 0.65, z, 0.45) } }
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#4a2c1a' })))
    for (const x of [-17, 18]) add(mesh(new THREE.CylinderGeometry(0.1, 0.14, 8.6, 7), '#8a4a2a'), x, 4.3, z) }
  onUpdate(() => { if (view.place === 'festival') lamps.forEach((m, i) => { m.visible = m.position.distanceTo(camera.position) > 13; m.rotation.z = Math.sin(G.time * 1.3 + i * 0.7) * 0.12 }) })
  sign('LANTERN NIGHT', '#e8352b', '#fff3d0', 9, 0, 4.3, -27.4)
}
export const SQUARE_CROWD = [...[-1, 1].flatMap((s) => Array.from({ length: 34 }, (_, i) => [s * (14.6 + (i % 3) * 0.75), 0, -19 + Math.floor(i / 2) * 2.35 + (i % 2) * 0.6])), ...Array.from({ length: 22 }, (_, i) => [(i < 11 ? -1 : 1) * (3.6 + (i % 11) * 0.9), 0, -24.2 - (i % 2) * 0.8])]
