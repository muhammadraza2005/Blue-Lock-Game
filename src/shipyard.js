// Mission 4: a pitch on the slipway at Iwasaki, between two half-built ships, under yellow work lamps.
import * as THREE from 'three'
import { scene, onUpdate, G } from './engine.js'
import { mesh, toon, canvasTex } from './toon.js'
import { add, box, ground, kerbs, sign, glow, dice } from './pitch.js'

const lamp = { swing: 0 }
/** The lamp over Kamome's goal swings into the keeper's eyes. */
export const swingLamp = () => { lamp.swing = 1 }

export function buildShipyard() {
  const rnd = dice(11)
  ground({ a: 'rgba(140,124,102,.92)', b: 'rgba(158,141,116,.92)', under: (c, X, Z, S, w, h) => {
    c.fillStyle = '#c9a273'; c.fillRect(0, 0, w, h)
    // steel plates with weld seams
    for (let z = -33; z < 33; z += 3) for (let x = -18; x < 18; x += 4) { c.fillStyle = ['#c39a6a', '#cda878', '#bf9766', '#d2ae80'][Math.floor(rnd() * 4)]; c.fillRect(X(x), Z(z), 4 * S - 2, 3 * S - 2); c.fillStyle = 'rgba(90,56,26,.45)'; for (const [i, j] of [[0.25, 0.25], [3.7, 0.25], [0.25, 2.7], [3.7, 2.7]]) { c.beginPath(); c.arc(X(x + i), Z(z + j), 3, 0, 7); c.fill() } }
  }, over: (c, X, Z, S) => {
    c.strokeStyle = 'rgba(90,56,26,.3)'; c.lineWidth = 3; for (let z = -21; z < 22; z += 3) { c.beginPath(); c.moveTo(X(-13), Z(z)); c.lineTo(X(13), Z(z)); c.stroke() }
    // two rails the ships are launched on
    c.strokeStyle = 'rgba(120,72,30,.5)'; c.lineWidth = 9; for (const x of [-6, 6]) { c.beginPath(); c.moveTo(X(x), Z(-33)); c.lineTo(X(x), Z(33)); c.stroke() }
    c.fillStyle = 'rgba(255,238,190,.22)'; for (const [x, z] of [[-9, -14], [9, -14], [0, 0], [-9, 14], [9, 14]]) { c.beginPath(); c.arc(X(x), Z(z), 4.6 * S, 0, 7); c.fill() }
  } })
  kerbs('#e8cf9f', '#ff9b3d')

  // a ship on each side: bare ribs at one end, plates at the other
  const plate = (base, dark) => canvasTex(1024, 256, (c) => {
    c.fillStyle = base; c.fillRect(0, 0, 1024, 256)
    for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { c.fillStyle = rnd() > 0.62 ? dark : base; c.globalAlpha = 0.35; c.fillRect(i * 64, j * 64, 62, 62); c.globalAlpha = 1 }
    c.strokeStyle = 'rgba(60,30,14,.5)'; c.lineWidth = 3; for (let i = 0; i <= 16; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, 256); c.stroke() } for (let j = 0; j <= 4; j++) { c.beginPath(); c.moveTo(0, j * 64); c.lineTo(1024, j * 64); c.stroke() }
  })
  const hull = (s, col, dark, stripe) => {
    const shape = new THREE.Shape(); shape.moveTo(0, 0); shape.lineTo(6, 0); shape.lineTo(9, 12); shape.lineTo(-2.4, 12); shape.lineTo(0, 0)
    const g = new THREE.Group()
    const body = mesh(new THREE.ExtrudeGeometry(shape, { depth: 44, bevelEnabled: false }), col, { cast: false, outline: 0.03 }); g.add(body)
    const skin = new THREE.Mesh(new THREE.PlaneGeometry(44, 12.3), toon('#ffffff', { map: plate(col, dark) })); skin.rotation.set(0, -Math.PI / 2, 0); skin.position.set(-1.3, 6, 22); skin.geometry.rotateX(-0.197); g.add(skin)
    const band = mesh(box(0.3, 1.1, 44.4), stripe, { cast: false, outline: 0 }); band.position.set(-2.15, 10.6, 22); band.rotation.z = 0.197; g.add(band)
    for (let i = 0; i < 9; i++) { const r = mesh(box(0.35, 12.6, 0.4), '#8a5a34', { cast: false }); r.position.set(-1.35, 6.2, 46 + i * 2.1); r.rotation.z = 0.197; g.add(r); const q = mesh(box(9, 0.35, 0.4), '#8a5a34', { cast: false }); q.position.set(3, 11.6, 46 + i * 2.1); g.add(q) }
    g.scale.x = s; g.position.set(s * 23.5, 0.4, -36); scene.add(g)
    // scaffolding where the workers stand and watch
    for (let k = 0; k < 2; k++) add(mesh(box(2.6, 0.2, 48), '#d9a867', { receive: true, cast: false }), s * 19, 2.6 + k * 3.6, -6)
    for (let i = 0; i < 13; i++) for (const x of [17.7, 20.3]) add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 8.4, 6), '#ffcf7a', { cast: false }), s * x, 4.2, -30 + i * 4)
    for (const y of [3.6, 7.2]) { const r = add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 48, 5), '#ffcf7a', { cast: false, outline: 0 }), s * 17.7, y, -6); r.rotation.x = Math.PI / 2 }
    for (const z of [-20, 4]) { const l = add(mesh(box(0.12, 7, 0.9), '#8a5a34', { cast: false }), s * 17.2, 3.2, z); l.rotation.z = s * -0.12 }
  }
  hull(-1, '#c4573a', '#a2432a', '#fff0cf'); hull(1, '#e3b878', '#c99750', '#c4573a')

  // the shed behind the far goal, with a gantry crane over it
  add(mesh(box(34, 11, 10), '#d9ab6c', { cast: false }), 0, 5.5, -36); add(mesh(box(36, 0.7, 12), '#c4573a', { cast: false }), 0, 11.2, -36)
  add(mesh(box(13, 7.6, 0.4), '#8a5a34', { outline: 0 }), 0, 3.8, -30.9); add(new THREE.Mesh(new THREE.PlaneGeometry(12, 6.8), new THREE.MeshBasicMaterial({ color: '#ffe6a6' })), 0, 3.6, -30.65)
  for (let i = -2; i <= 2; i++) add(mesh(box(0.2, 6.8, 0.16), '#8a5a34', { outline: 0 }), i * 2.4, 3.6, -30.55)
  sign('IWASAKI SHIPYARD', '#5a5552', '#ffb65a', 16, 0, 9.4, -30.85)
  for (const x of [-15, 15]) { add(mesh(box(1.2, 24, 1.2), '#ff9b3d', { cast: false }), x, 12, -26.5); add(mesh(box(1.2, 24, 1.2), '#ff9b3d', { cast: false }), x, 12, -44) }
  add(mesh(box(36, 1.8, 2), '#ff9b3d', { cast: false }), 0, 24, -26.5); add(mesh(box(36, 1.8, 2), '#ff9b3d', { cast: false }), 0, 24, -44); add(mesh(box(3, 1.4, 19), '#5a5552', { cast: false }), 5, 25.2, -35)
  add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 9, 5), '#5a5552', { outline: 0, cast: false }), 5, 19.6, -27); const hook = add(mesh(new THREE.TorusGeometry(0.6, 0.18, 8, 16, 4.6), '#5a5552', { cast: false }), 5, 14.8, -27); hook.rotation.z = -0.7
  // behind Kamome's goal: stacked plates, chain, and the open slipway
  for (let i = 0; i < 5; i++) add(mesh(box(6, 0.35, 3), ['#c4573a', '#b98a52', '#8a5a34'][i % 3]), -8, 0.2 + i * 0.38, 27)
  for (let i = 0; i < 9; i++) { const t = add(mesh(new THREE.TorusGeometry(0.42, 0.13, 6, 12), '#5a5552'), 5 + i * 0.7, 0.42, 26.5 + (i % 2) * 0.2); t.rotation.set(i % 2 ? Math.PI / 2 : 0, 0.3, 0) }
  add(mesh(box(60, 3, 2), '#b98a52', { cast: false }), 0, 0, 36)

  // lamps on poles down both sides
  const poles = []
  for (const s of [-1, 1]) for (const z of [-19, -6.5, 6.5, 19]) {
    add(mesh(new THREE.CylinderGeometry(0.1, 0.15, 8.4, 7), '#5a5552'), s * 15, 4.2, z)
    const h = new THREE.Group(); h.position.set(s * 15, 8.4, z); scene.add(h)
    const shade = mesh(new THREE.ConeGeometry(0.85, 0.75, 12, 1, true), '#ff9b3d', { cast: false }); shade.position.set(-s * 0.9, 0, 0); h.add(shade)
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 10), new THREE.MeshBasicMaterial({ color: '#fff6cf' })); bulb.position.set(-s * 0.9, -0.3, 0); h.add(bulb)
    const g = glow('#ffd98a', 5.4, 0, 0, 0, 0.75); g.position.set(-s * 0.9, -0.3, 0); h.add(g)
    poles.push(h)
  }
  // sparks from the welders
  const N = 60, sp = new THREE.BufferGeometry(), a = new Float32Array(N * 3), at = [[-20.4, 8.6, -12], [20.4, 7.4, 2], [-20.4, 7.2, 12]]
  sp.setAttribute('position', new THREE.BufferAttribute(a, 3))
  const pts = add(new THREE.Points(sp, new THREE.PointsMaterial({ color: '#fff2b0', size: 0.24, fog: false })), 0, 0, 0); pts.frustumCulled = false
  const seeds = Array.from({ length: N }, () => [rnd(), rnd() - 0.5, rnd(), rnd() - 0.5]), arcs = at.map(([x, y, z]) => glow('#fffbe6', 2.6, x, y, z, 1))
  onUpdate((dt) => {
    if (!pts.parent.visible) return
    seeds.forEach(([o, vx, vy, vz], i) => { const t = (G.time * 1.4 + o * 3) % 1, [x, y, z] = at[i % 3]; a[i * 3] = x - Math.sign(x) * (vy * 1.6 + vx) * t; a[i * 3 + 1] = y + vy * 2 * t - 5 * t * t; a[i * 3 + 2] = z + vz * 4 * t })
    sp.attributes.position.needsUpdate = true
    arcs.forEach((g, i) => { g.scale.setScalar(1.6 + Math.random() * 1.6); g.visible = Math.sin(G.time * 2 + i * 2.2) > -0.2 })
    lamp.swing = Math.max(0, lamp.swing - dt * 0.4)
    poles.forEach((h, i) => { h.rotation.x = Math.sin(G.time * 1.1 + i) * 0.03 + (i % 4 === 3 ? Math.sin(G.time * 5) * lamp.swing * 0.8 : 0) })
  })
}
/** Workers on the two scaffold levels. */
export const YARD_SEATS = [-1, 1].flatMap((s) => Array.from({ length: 34 }, (_, i) => [s * (18.6 + (i % 3) * 0.4), 2.7 + (i % 2) * 3.6, -27 + Math.floor(i / 2) * 2.5 + ((i * 5) % 4) * 0.2]))
