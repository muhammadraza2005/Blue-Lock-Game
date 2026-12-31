// Mission 3: the floor of the drained Nagihama dam. High concrete on every side, so every sound comes back.
import * as THREE from 'three'
import { scene } from './engine.js'
import { mesh, toon, canvasTex } from './toon.js'

const box = (x, y, z) => new THREE.BoxGeometry(x, y, z)
const add = (m, x, y, z) => { m.position.set(x, y, z); scene.add(m); return m }
const FACE = '"Bricolage Grotesque Variable", sans-serif'
const STEP = { x: 18, w: 2.5, h: 1.7, n: 6 } // terraces along both sides

export function buildDam() {
  const S = 30, W = 36, L = 66
  const tex = canvasTex(W * S, L * S, (c, w, h) => {
    const X = (x) => (x + W / 2) * S, Z = (z) => (z + L / 2) * S
    c.fillStyle = '#dcbf8c'; c.fillRect(0, 0, w, h)
    // dried mud, cracked into plates
    let q = 7; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647
    c.lineWidth = 2.4; c.strokeStyle = 'rgba(120,78,36,.42)'
    const N = 30, M = 55, P = Array.from({ length: (N + 1) * (M + 1) }, (_, i) => [((i % (N + 1)) + (rnd() - 0.5) * 0.8) * w / N, (Math.floor(i / (N + 1)) + (rnd() - 0.5) * 0.8) * h / M])
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) {
      const a = P[j * (N + 1) + i], b = P[j * (N + 1) + i + 1], d = P[(j + 1) * (N + 1) + i], e = P[(j + 1) * (N + 1) + i + 1]
      c.fillStyle = ['#dcbf8c', '#e4ca9a', '#d5b680', '#e0c493'][Math.floor(rnd() * 4)]
      c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo(...e); c.lineTo(...d); c.closePath(); c.fill(); c.stroke()
    }
    // the pitch is painted straight on top, so the cracks still show
    c.fillStyle = 'rgba(150,178,96,.86)'; c.fillRect(X(-13), Z(-22), 26 * S, 44 * S)
    for (let i = 0; i < 8; i++) if (i % 2) { c.fillStyle = 'rgba(176,200,116,.6)'; c.fillRect(X(-13), Z(-22 + i * 5.5), 26 * S, 5.5 * S) }
    c.strokeStyle = '#fffaf0'; c.lineWidth = 0.13 * S; c.strokeRect(X(-12.9), Z(-21.9), 25.8 * S, 43.8 * S)
    c.beginPath(); c.moveTo(X(-13), Z(0)); c.lineTo(X(13), Z(0)); c.stroke(); c.beginPath(); c.arc(X(0), Z(0), 3.4 * S, 0, 7); c.stroke()
    for (const s of [-1, 1]) { c.beginPath(); c.arc(X(0), Z(22 * s), 7 * S, s < 0 ? 0 : Math.PI, s < 0 ? Math.PI : Math.PI * 2); c.stroke() }
  })
  const top = new THREE.Mesh(new THREE.PlaneGeometry(W, L), toon('#ffffff', { map: tex })); top.rotation.x = -Math.PI / 2; top.receiveShadow = true; scene.add(top)
  // low concrete kerb around the pitch: the ball comes off it like the other pitches
  const kerb = (x, z, w, d) => { add(mesh(box(w, 1.05, d), '#efe2c2', { receive: true }), x, 0.525, z); add(mesh(box(w + 0.12, 0.13, d + 0.12), '#a5346f'), x, 1.11, z) }
  kerb(-13.35, 0, 0.4, 45); kerb(13.35, 0, 0.4, 45)
  for (const s of [-1, 1]) { kerb(-8.1, 22.4 * s, 10.6, 0.4); kerb(8.1, 22.4 * s, 10.6, 0.4) }

  // terraces up both sides, darker where the water used to stand
  for (const s of [-1, 1]) {
    for (let i = 0; i < STEP.n; i++) {
      const h = (i + 1) * STEP.h
      add(mesh(box(STEP.w, h, 92), ['#cdb68c', '#d6c199', '#dfcca6', '#e8d8b5', '#f0e3c6', '#f7eed8'][i], { receive: true, cast: false }), s * (STEP.x + (i + 0.5) * STEP.w), h / 2, 0)
    }
    add(mesh(box(26, 13, 92), '#f3e8cf', { cast: false }), s * (STEP.x + STEP.n * STEP.w + 13), 6.5, 0)
    // stairs and the marks that used to show how deep it was
    for (const z of [-14, 6, 24]) for (let i = 0; i < STEP.n * 2; i++) add(mesh(box(STEP.w / 2, STEP.h / 2, 1.6), '#fbf3df', { outline: 0.008, cast: false }), s * (STEP.x - 0.6 + i * STEP.w / 2), STEP.h / 4 + i * STEP.h / 2 + 0.03, z)
  }
  const depth = canvasTex(256, 1024, (c) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 256, 1024); c.fillStyle = '#a5346f'; c.font = `800 92px ${FACE}`; for (let i = 0; i < 6; i++) { c.fillRect(0, 40 + i * 160, i % 2 ? 70 : 120, 14); c.fillText(`${24 - i * 4}`, 134, 78 + i * 160) } })
  for (const s of [-1, 1]) add(new THREE.Mesh(new THREE.PlaneGeometry(2.6, 16), new THREE.MeshBasicMaterial({ map: depth })), s * 15, 9, -31.9)

  // the dam itself: a curved wall far taller than the players
  const R = 60, n = 26, face = canvasTex(256, 1024, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 1024); g.addColorStop(0, '#f8eed6'); g.addColorStop(0.36, '#efdfba'); g.addColorStop(0.37, '#cfb383'); g.addColorStop(1, '#b8996a')
    c.fillStyle = g; c.fillRect(0, 0, 256, 1024)
    c.strokeStyle = 'rgba(120,84,44,.35)'; c.lineWidth = 5; for (let y = 0; y < 1024; y += 114) { c.beginPath(); c.moveTo(0, y); c.lineTo(256, y); c.stroke() } c.strokeRect(0, 0, 256, 1024)
    c.fillStyle = 'rgba(120,84,44,.22)'; for (let i = 0; i < 7; i++) c.fillRect(18 + i * 36, 380, 8 + (i * 5) % 14, 160 + (i * 97) % 330)
  })
  for (let i = 0; i < n; i++) {
    const a = (i / (n - 1) - 0.5) * 1.36, x = Math.sin(a) * R, z = -92 + Math.cos(a) * R
    const m = add(new THREE.Mesh(new THREE.PlaneGeometry(3.36, 28), toon('#ffffff', { map: face })), x, 14, z); m.rotation.y = a
    if (i % 5 === 0) { const b = add(mesh(box(1.1, 26, 1.8), '#e9d6ab', { cast: false }), x, 13, z + 0.6); b.rotation.y = a }
    const w = add(mesh(box(3.6, 1.4, 3), '#fff6e2', { cast: false }), x, 28.4, z - 0.6); w.rotation.y = a
    if (i % 2) add(mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.6, 6), '#a5346f', { cast: false }), x, 29.8, z + 0.6)
  }
  // sluice gate, shut for good
  add(mesh(box(8.4, 9, 1.4), '#c9ab74', { receive: true }), 0, 4.5, -32); add(mesh(box(6.6, 7.6, 1), '#a5346f'), 0, 3.8, -31.3)
  for (let i = 0; i < 4; i++) add(mesh(box(6.7, 0.35, 0.4), '#74204c', { outline: 0 }), 0, 1.2 + i * 1.8, -30.8)
  const wheel = add(mesh(new THREE.TorusGeometry(1.15, 0.17, 8, 24), '#ffb52e'), 0, 10.6, -31); for (let i = 0; i < 3; i++) { const b = mesh(box(2.2, 0.14, 0.14), '#ffb52e'); b.rotation.z = i * Math.PI / 3; wheel.add(b) }
  const sign = canvasTex(1400, 170, (c) => { c.fillStyle = '#a5346f'; c.fillRect(0, 0, 1400, 170); c.fillStyle = '#ffe9c9'; c.font = `800 112px ${FACE}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('NAGIHAMA DAM', 700, 92) })
  add(new THREE.Mesh(new THREE.PlaneGeometry(17, 2.06), new THREE.MeshBasicMaterial({ map: sign })), 0, 14.4, -31.2)

  // what the water left behind: boats, a jetty with no water under it, puddles
  const boat = (x, z, r, col) => {
    const g = new THREE.Group(), put = (m, a, b, c2) => { m.position.set(a, b, c2); g.add(m) }
    put(mesh(box(1.7, 0.75, 4.4), '#fff6e2'), 0, 0, 0); put(mesh(box(1.8, 0.24, 4.5), col), 0, 0.32, 0); put(mesh(box(1.3, 0.12, 0.5), '#b9824a'), 0, 0.42, -0.8); put(mesh(box(1.3, 0.12, 0.5), '#b9824a'), 0, 0.42, 0.9)
    g.position.set(x, 0.42, z); g.rotation.set(0, r, 0.22); scene.add(g)
  }
  boat(-15.7, -25.5, 0.5, '#e8352b'); boat(15.8, 25.8, -0.4, '#ffb52e'); boat(-10, 29, 1.2, '#2f9e5b'); boat(14, -27.6, 1.1, '#ff8a3c')
  for (let i = 0; i < 7; i++) { add(mesh(new THREE.CylinderGeometry(0.13, 0.13, 3, 6), '#8a6a42'), -4 + i * 2.4, 1.5, 30); add(mesh(box(2.3, 0.16, 2.4), '#c69a5e'), -4 + i * 2.4, 3, 30.6) }
  for (const [x, z, r] of [[7, 27, 2.6], [-14.8, 14, 1], [15.2, -8, 1.1], [-5, -27.4, 1.8]]) { const m = add(new THREE.Mesh(new THREE.CircleGeometry(r, 26), new THREE.MeshBasicMaterial({ color: '#fff0c4' })), x, 0.02, z); m.rotation.x = -Math.PI / 2; m.scale.y = 0.55 }
  add(mesh(box(120, 26, 6), '#e6d3a8', { cast: false }), 0, 5, 50)
  // hills over the rim
  for (const [x, z, s, col] of [[-80, -60, 40, '#a9bf72'], [78, -70, 46, '#b7c97e'], [-84, 40, 42, '#b2c578'], [86, 46, 40, '#a4ba6d'], [0, 100, 50, '#b7c97e']]) { const m = add(new THREE.Mesh(new THREE.IcosahedronGeometry(s, 2), toon(col, {})), x, 4, z); m.scale.y = 0.62 }
}
/** Where people sit on the terraces. */
export const DAM_SEATS = [-1, 1].flatMap((s) => Array.from({ length: 56 }, (_, i) => { const k = i % 4; return [s * (STEP.x + (k + 0.55) * STEP.w), (k + 1) * STEP.h, -21 + Math.floor(i / 4) * 3.1 + (k % 2) * 1.2 + ((i * 7) % 5) * 0.16] })).filter(([, , z]) => ![-14, 6, 24].some((q) => Math.abs(z - q) < 1.3))
