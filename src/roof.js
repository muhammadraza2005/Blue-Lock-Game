// Mission 2: the sloped roof of the Tatejima fish market.
// Play stays flat in the code. The town, sea and horizon are tilted around it, and so is gravity.
import * as THREE from 'three'
import { scene, onUpdate, G } from './engine.js'
import { mesh, toon, canvasTex } from './toon.js'
import { flat } from './shapes.js'

const box = (x, y, z) => new THREE.BoxGeometry(x, y, z)
const add = (m, x, y, z) => { m.position.set(x, y, z); scene.add(m); return m }
const INK = '#10213f'

/** Things fixed to the roof itself: the pitch, its rails, the crates and the banners. */
export function buildRoof() {
  const S = 34, W = 33, L = 54
  const tex = canvasTex(W * S, L * S, (c, w, h) => {
    const X = (x) => (x + W / 2) * S, Z = (z) => (z + L / 2) * S
    c.fillStyle = '#c9b48b'; c.fillRect(0, 0, w, h)
    // corrugated sheets run downhill, so the ridges show which way the ball wants to go
    for (let i = 0; i < L * 2; i++) { c.fillStyle = i % 2 ? 'rgba(120,80,30,.16)' : 'rgba(255,255,255,.2)'; c.fillRect(0, i * S / 2, w, S * 0.09) }
    c.fillStyle = '#e07a4e'; c.fillRect(X(-13), Z(-22), 26 * S, 44 * S)
    for (let i = 0; i < 8; i++) if (i % 2) { c.fillStyle = '#e98a5c'; c.fillRect(X(-13), Z(-22 + i * 5.5), 26 * S, 5.5 * S) }
    for (let i = 0; i < 88; i++) { c.fillStyle = i % 2 ? 'rgba(110,40,10,.13)' : 'rgba(255,240,210,.13)'; c.fillRect(X(-13), Z(-22 + i * 0.5), 26 * S, S * 0.08) }
    // wet patches where the roof was washed
    for (let i = 0; i < 16; i++) { c.fillStyle = 'rgba(255,236,200,.28)'; c.beginPath(); c.ellipse(X(Math.sin(i * 5.1) * 11), Z(-20 + (i * 2.61) % 40), S * (0.7 + (i % 4) * 0.4), S * 0.3, 0, 0, 7); c.fill() }
    // arrows painted for the market carts, all pointing downhill
    c.fillStyle = 'rgba(255,246,220,.42)'
    for (const z of [-13, 0, 13]) for (const x of [-9.4, 9.4]) { c.beginPath(); c.moveTo(X(x - 1.5), Z(z)); c.lineTo(X(x + 0.2), Z(z - 1.3)); c.lineTo(X(x + 0.2), Z(z - 0.45)); c.lineTo(X(x + 1.7), Z(z - 0.45)); c.lineTo(X(x + 1.7), Z(z + 0.45)); c.lineTo(X(x + 0.2), Z(z + 0.45)); c.lineTo(X(x + 0.2), Z(z + 1.3)); c.fill() }
    c.strokeStyle = '#fffaf0'; c.lineWidth = 0.13 * S; c.strokeRect(X(-12.9), Z(-21.9), 25.8 * S, 43.8 * S)
    c.beginPath(); c.moveTo(X(-13), Z(0)); c.lineTo(X(13), Z(0)); c.stroke(); c.beginPath(); c.arc(X(0), Z(0), 3.4 * S, 0, 7); c.stroke()
    for (const s of [-1, 1]) { c.beginPath(); c.arc(X(0), Z(22 * s), 7 * S, s < 0 ? 0 : Math.PI, s < 0 ? Math.PI : Math.PI * 2); c.stroke() }
  })
  const top = new THREE.Mesh(new THREE.PlaneGeometry(W, L), toon('#ffffff', { map: tex })); top.rotation.x = -Math.PI / 2; top.receiveShadow = true; scene.add(top)
  add(mesh(box(W, 0.5, L), '#a98f62', { cast: false }), 0, -0.27, 0)
  add(mesh(box(W - 1.5, 5, L - 1.5), '#f3e6c4', { outline: 0, cast: false }), 0, -3, 0)
  const wall = (x, z, w, d) => { add(mesh(box(w, 1.05, d), '#fff6dc', { receive: true }), x, 0.525, z); add(mesh(box(w + 0.12, 0.13, d + 0.12), '#2f9e5b'), x, 1.11, z) }
  wall(-13.35, 0, 0.4, 45); wall(13.35, 0, 0.4, 45)
  for (const s of [-1, 1]) { wall(-8.1, 22.4 * s, 10.6, 0.4); wall(8.1, 22.4 * s, 10.6, 0.4) }
  // fish boxes packed with ice along both sides
  for (const s of [-1, 1]) for (let i = 0; i < 13; i++) {
    const z = -20.5 + i * 3.4; if (Math.abs(z) < 9.6 && Math.abs(z) > 5) continue
    const tall = 1 + (i * 3 + (s > 0)) % 3
    for (let k = 0; k < tall; k++) add(mesh(box(1.5, 0.5, 2.3), ['#ffffff', '#ffd21f', '#fff3d6', '#ff9d5c'][(i + k * 2) % 4]), s * 15.1 + ((i + k) % 2) * 0.08, 0.27 + k * 0.52, z)
    add(mesh(box(1.3, 0.12, 2.1), '#f4fbf8', { outline: 0, cast: false }), s * 15.1, 0.54 + (tall - 1) * 0.52, z)
    for (let f = 0; f < 3; f++) { const m = add(mesh(new THREE.SphereGeometry(0.2, 10, 6), ['#ff8f7c', '#d9e2dc', '#f0b04a'][(i + f) % 3], { outline: 0.008 }), s * 15.1, 0.66 + (tall - 1) * 0.52, z - 0.65 + f * 0.62); m.scale.set(2.6, 0.6, 0.9) }
  }
  // tall fishing banners
  const cloth = []
  const art = [['#e8352b', '#fff6dc', '#ffd21f'], ['#ffd21f', '#e8352b', '#fff6dc'], ['#2f9e5b', '#fff6dc', '#ffd21f'], ['#ff8a3c', '#fff6dc', '#e8352b']]
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) {
    const [a, b, d] = art[(i + (s > 0)) % 4], z = -21 + i * 7
    const t = canvasTex(160, 480, (c, w, h) => {
      c.fillStyle = a; c.fillRect(0, 0, w, h); c.fillStyle = d; c.beginPath(); c.arc(w / 2, 86, 56, 0, 7); c.fill()
      c.fillStyle = b; for (let k = 0; k < 3; k++) { c.beginPath(); for (let x = 0; x <= w; x += 8) c.lineTo(x, h - 96 + k * 30 + Math.sin(x / 13 + k) * 8); c.lineTo(w, h - 82 + k * 30); c.lineTo(0, h - 82 + k * 30); c.fill() }
      flat(c, w / 2, 250, 1.35, b, INK)
    })
    add(mesh(new THREE.CylinderGeometry(0.06, 0.08, 6.4, 6), '#8a6a42'), s * 16, 3.2, z)
    const m = add(new THREE.Mesh(new THREE.PlaneGeometry(1.4, 4.2, 6, 1), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide })), s * 16, 4.1, z + 0.75); m.geometry.translate(0, 0, 0); m.rotation.y = Math.PI / 2; cloth.push(m)
  }
  onUpdate(() => { if (cloth[0].parent.visible) cloth.forEach((m, i) => { const p = m.geometry.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, Math.sin(G.time * 4 + i + p.getX(k) * 3) * 0.13 * (p.getX(k) + 0.7)); p.needsUpdate = true }) })
}

/** The town around it, which stands level. */
export function buildTown() {
  // cold store behind the far goal
  add(mesh(box(29, 13.4, 11), '#fff3d6', { receive: true }), 0, -2.3, -34)
  add(mesh(box(30.4, 0.5, 12.4), '#2f9e5b'), 0, 4.4, -34)
  add(mesh(box(22, 5.4, 8), '#ffe7b0', { receive: true }), 0, 7.2, -36)
  add(mesh(box(23, 0.5, 9), '#e8352b'), 0, 10, -36)
  for (let i = -4; i <= 4; i++) add(mesh(box(1.5, 1.6, 0.2), '#b9743a'), i * 2.4, 7.3, -31.95)
  const sign = canvasTex(1400, 170, (c) => { c.fillStyle = '#e8352b'; c.fillRect(0, 0, 1400, 170); c.fillStyle = '#fff6dc'; c.font = '800 104px "Bricolage Grotesque Variable", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TATEJIMA FISH MARKET', 700, 92) })
  add(new THREE.Mesh(new THREE.PlaneGeometry(14.8, 1.8), new THREE.MeshBasicMaterial({ map: sign })), 0, 3, -28.45)
  // the market's pride: a tuna the size of a bus
  const T = new THREE.Group(), part = (m, x, y, z, rz = 0) => { m.position.set(x, y, z); m.rotation.z = rz; T.add(m); return m }
  const body = part(mesh(new THREE.SphereGeometry(2.3, 24, 14), '#4a5a52', { outline: 0.03 }), 0, 0, 0); body.scale.set(2.5, 1, 0.72)
  const belly = part(mesh(new THREE.SphereGeometry(2.26, 24, 14), '#f6ecd2', { outline: 0 }), 0, -0.24, 0.12); belly.scale.set(2.42, 0.86, 0.72)
  part(mesh(new THREE.ConeGeometry(0.9, 2.6, 4), '#ffd21f'), 0.6, 2.5, 0, 0.5); part(mesh(new THREE.ConeGeometry(0.8, 2.2, 4), '#ffd21f'), 0.8, -2.4, 0, 2.6)
  part(mesh(new THREE.ConeGeometry(0.8, 3, 4), '#4a5a52'), 6.3, 1.4, 0, -0.55); part(mesh(new THREE.ConeGeometry(0.8, 3, 4), '#4a5a52'), 6.3, -1.4, 0, Math.PI + 0.55)
  part(mesh(new THREE.SphereGeometry(0.42, 14, 10), '#ffffff'), -4.1, 0.45, 1.05); part(mesh(new THREE.SphereGeometry(0.2, 10, 8), INK, { outline: 0 }), -4.16, 0.45, 1.42)
  T.position.set(0, 12.9, -34.5); scene.add(T)
  // quay, houses and boats below
  add(mesh(box(92, 2, 120), '#d8c8a2', { outline: 0, cast: false }), 0, -10, -22)
  const roofs = ['#b5573a', '#cf8a45', '#8d7a5c', '#d9a441', '#a2583f']
  for (let i = 0; i < 34; i++) {
    const s = i % 2 ? 1 : -1, row = Math.floor(i / 2), x = s * (25 + (row % 3) * 7.5), z = -66 + row * 5.6, h = 3 + (i * 7) % 4, w = 4.6
    add(mesh(box(w, h, 4.4), ['#fff3d6', '#f0dfb8', '#ffe9bd', '#e9d6ae'][i % 4], { cast: false }), x, -9 + h / 2, z)
    const r = add(mesh(new THREE.ConeGeometry(3.9, 1.7, 4), roofs[i % 5], { cast: false }), x, -9 + h + 0.8, z); r.rotation.y = Math.PI / 4
    add(mesh(box(0.1, 0.9, 0.9), '#ffcf5a', { outline: 0, cast: false }), x - s * 2.33, -9 + h * 0.55, z)
  }
  for (let i = 0; i < 9; i++) {
    const g = new THREE.Group(), c = ['#e8352b', '#2f9e5b', '#ffd21f', '#ff8a3c'][i % 4], put = (m, x, y, z) => { m.position.set(x, y, z); g.add(m) }
    put(mesh(box(2.6, 1.2, 7), '#ffffff', { cast: false }), 0, 0, 0); put(mesh(box(2.7, 0.5, 7.1), c, { cast: false }), 0, -0.4, 0); put(mesh(box(1.8, 1.5, 2), '#fff3d6', { cast: false }), 0, 1.2, 0.8); put(mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.5, 5), '#6b4a30', { cast: false }), 0, 2.4, -1.4)
    g.position.set(-34 + i * 8.6, -8.3, 45 + (i % 3) * 8); g.rotation.y = 0.4 * Math.sin(i * 2.1); scene.add(g)
    onUpdate(() => { if (g.parent.visible) { g.position.y = -8.3 + Math.sin(G.time * 1.3 + i) * 0.18; g.rotation.z = Math.sin(G.time * 1.1 + i * 2) * 0.05 } })
  }
  // hills behind the town
  for (const [x, z, s, c] of [[-70, -105, 42, '#8fb873'], [10, -130, 54, '#a3c47e'], [85, -110, 46, '#86ae6b']]) { const m = add(new THREE.Mesh(new THREE.IcosahedronGeometry(s, 2), toon(c, {})), x, -12, z); m.scale.y = 0.55 }
}
