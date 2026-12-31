// Small helpers shared by the places from mission 4 on: the painted pitch, its kerbs and signs.
import * as THREE from 'three'
import { scene } from './engine.js'
import { mesh, toon, canvasTex } from './toon.js'

export const FACE = '"Bricolage Grotesque Variable", sans-serif'
export const box = (x, y, z) => new THREE.BoxGeometry(x, y, z)
export const add = (m, x, y, z) => { m.position.set(x, y, z); scene.add(m); return m }
/** Repeatable random numbers, so a place looks the same every time. */
export const dice = (q = 7) => () => (q = (q * 16807) % 2147483647) / 2147483647

/** A flat ground with the pitch painted on it. under(c, X, Z, S) paints the ground first. a, b: the two stripe colours. */
export function ground({ W = 36, L = 66, S = 28, under, a, b, line = '#fffaf0', over }) {
  const tex = canvasTex(W * S, L * S, (c, w, h) => {
    const X = (x) => (x + W / 2) * S, Z = (z) => (z + L / 2) * S
    under(c, X, Z, S, w, h)
    c.fillStyle = a; c.fillRect(X(-13), Z(-22), 26 * S, 44 * S)
    for (let i = 1; i < 8; i += 2) { c.fillStyle = b; c.fillRect(X(-13), Z(-22 + i * 5.5), 26 * S, 5.5 * S) }
    c.strokeStyle = line; c.lineWidth = 0.13 * S; c.strokeRect(X(-12.9), Z(-21.9), 25.8 * S, 43.8 * S)
    c.beginPath(); c.moveTo(X(-13), Z(0)); c.lineTo(X(13), Z(0)); c.stroke(); c.beginPath(); c.arc(X(0), Z(0), 3.4 * S, 0, 7); c.stroke()
    for (const s of [-1, 1]) { c.beginPath(); c.arc(X(0), Z(22 * s), 7 * S, s < 0 ? 0 : Math.PI, s < 0 ? Math.PI : Math.PI * 2); c.stroke(); c.fillStyle = line; c.beginPath(); c.arc(X(0), Z(16.4 * s), 0.16 * S, 0, 7); c.fill() }
    over?.(c, X, Z, S)
  })
  const m = new THREE.Mesh(new THREE.PlaneGeometry(W, L), toon('#ffffff', { map: tex })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; scene.add(m)
  return m
}
/** The low wall the ball bounces off. */
export function kerbs(side, top) {
  const k = (x, z, w, d) => { add(mesh(box(w, 1.05, d), side, { receive: true }), x, 0.525, z); add(mesh(box(w + 0.12, 0.13, d + 0.12), top), x, 1.11, z) }
  k(-13.35, 0, 0.4, 45); k(13.35, 0, 0.4, 45)
  for (const s of [-1, 1]) { k(-8.1, 22.4 * s, 10.6, 0.4); k(8.1, 22.4 * s, 10.6, 0.4) }
}
export function sign(text, bg, ink, w, x, y, z, ry = 0) {
  const t = canvasTex(1400, 170, (c) => { c.fillStyle = bg; c.fillRect(0, 0, 1400, 170); c.fillStyle = ink; c.font = `800 108px ${FACE}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 700, 92) })
  const m = add(new THREE.Mesh(new THREE.PlaneGeometry(w, w * 170 / 1400), new THREE.MeshBasicMaterial({ map: t })), x, y, z); m.rotation.y = ry; return m
}
/** A soft round glow that always faces the camera. */
let glowTex
export function glow(color, size, x, y, z, o = 0.8) {
  glowTex ||= canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128) })
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity: o, depthWrite: false, fog: false })); s.scale.setScalar(size)
  return add(s, x, y, z)
}
