// Flashback: Jun's last match in goal, in the rain, at a mainland school.
import * as THREE from 'three'
import { onUpdate, view } from './engine.js'
import { mesh, toon } from './toon.js'
import { Actor, Ball } from './actor.js'

export async function buildSchool() {
  const s = new THREE.Scene()
  s.background = new THREE.Color('#f6e8bf'); s.fog = new THREE.Fog('#f6e8bf', 22, 95)
  s.add(new THREE.HemisphereLight('#fff6dc', '#c9b878', 2.1))
  const d = new THREE.DirectionalLight('#fff0c8', 0.9); d.position.set(-8, 20, 10); s.add(d)
  const add = (m, x, y, z) => { m.position.set(x, y, z); s.add(m); return m }
  const g = add(new THREE.Mesh(new THREE.PlaneGeometry(160, 160), toon('#b9c578', {})), 0, 0, -40); g.rotation.x = -Math.PI / 2
  for (let i = 0; i < 26; i++) { const p = add(new THREE.Mesh(new THREE.CircleGeometry(0.5 + (i % 5) * 0.45, 9), toon(i % 3 ? '#a98f58' : '#f0dfa4', {})), Math.sin(i * 7.3) * 9, 0.006 + i * 0.0004, -2 - (i * 1.13) % 22); p.rotation.x = -Math.PI / 2; p.scale.y = 0.5 }
  const line = (x, z, w, l) => { const p = add(new THREE.Mesh(new THREE.PlaneGeometry(w, l), new THREE.MeshBasicMaterial({ color: '#eef3ee' })), x, 0.02, z); p.rotation.x = -Math.PI / 2 }
  line(0, -14, 22, 0.14); line(-11, -7, 0.14, 14); line(11, -7, 0.14, 14); line(0, 0, 30, 0.14)
  const dot = add(new THREE.Mesh(new THREE.CircleGeometry(0.16, 16), new THREE.MeshBasicMaterial({ color: '#eef3ee' })), 0, 0.022, -11); dot.rotation.x = -Math.PI / 2
  // school building, fence and trees
  add(mesh(new THREE.BoxGeometry(56, 13, 8), '#c9c3b4', { cast: false }), -6, 6.5, -62)
  add(mesh(new THREE.BoxGeometry(7, 18, 8), '#b8b1a0', { cast: false }), -10, 9, -60)
  for (let f = 0; f < 3; f++) for (let i = 0; i < 12; i++) add(mesh(new THREE.BoxGeometry(2.8, 1.9, 0.2), '#d9a441', { outline: 0, cast: false }), -31 + i * 4.4, 2.6 + f * 3.9, -57.8)
  for (let i = 0; i < 11; i++) { const x = -40 + i * 8.4; add(mesh(new THREE.CylinderGeometry(0.3, 0.45, 4, 6), '#5d4f45', { cast: false }), x, 2, -47); add(mesh(new THREE.IcosahedronGeometry(3 + (i % 3) * 0.6, 1), '#a3b061', { cast: false }), x, 5.8, -47) }
  for (let i = 0; i < 31; i++) add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 3, 5), '#b59f6c', { outline: 0, cast: false }), -45 + i * 3, 1.5, -38)
  // rain
  const N = 700, a = new Float32Array(N * 6), v = []
  for (let i = 0; i < N; i++) v.push([(Math.random() - 0.5) * 26, Math.random() * 12, -Math.random() * 26 + 1])
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(a, 3))
  const rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8 })); rain.frustumCulled = false; s.add(rain)
  onUpdate((dt) => {
    if (view.scene !== s) return
    v.forEach((q, i) => { q[1] -= dt * 19; if (q[1] < 0) q[1] += 12; a.set([q[0], q[1], q[2], q[0] + 0.03, q[1] + 0.42, q[2]], i * 6) })
    rg.attributes.position.needsUpdate = true
  })
  const kicker = new Actor('kicker', 1.84, s), ball = new Ball(s); ball.mark = false
  await kicker.load(); kicker.place(1.6, -14.5, 0); ball.place(0, 0.115, -11)
  return { scene: s, kicker, ball }
}
