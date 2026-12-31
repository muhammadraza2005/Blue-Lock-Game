// Players on the pitch: hand-drawn 2D frames standing in the 3D world, always facing the camera.
import * as THREE from 'three'
import { scene, camera, onUpdate, damp, lerp } from './engine.js'
import { mesh, toon, canvasTex } from './toon.js'
import { figure, runPose } from './portraits.js'

const U = 1.8 / 1200 // drawing units to metres
const VIEW = { x: -180, y: 20, w: 760, h: 1200 }
const FRAMES = [
  ['f0', 'fire', runPose(0)], ['f1', 'fire', runPose(1)], ['f2', 'fire', runPose(2)], ['f3', 'fire', runPose(3)], ['idle', 'calm', 'stand'],
  ['b0', 'calm', runPose(0), 1], ['b1', 'calm', runPose(1), 1], ['b2', 'calm', runPose(2), 1], ['b3', 'calm', runPose(3), 1], ['bidle', 'calm', 'stand', 1],
  ['slide', 'snap', 'windup'], ['cheer', 'grin', 'cheer'], ['slump', 'low', 'slump'],
]
const KEEPER = [['ready', 'fire', 'ready'], ['dive', 'shock', 'reach']]

const load = (svg) => new Promise((res, rej) => {
  const i = new Image()
  i.onload = () => {
    const t = canvasTex(380, 600, (c) => c.drawImage(i, 0, 0, 380, 600))
    t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter
    res(t)
  }
  i.onerror = rej
  i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
})

const plane = new THREE.PlaneGeometry(VIEW.w * U, VIEW.h * U)
plane.translate(0, 0.86, 0) // feet on the deck
const blob = new THREE.CircleGeometry(0.42, 20); blob.rotateX(-Math.PI / 2)
const blobMat = new THREE.MeshBasicMaterial({ color: '#0b3f4a', transparent: true, opacity: 0.32, depthWrite: false })

export class Actor {
  constructor(id, height) {
    this.id = id
    this.root = new THREE.Group(); this.root.scale.setScalar(height / 1.8)
    this.mat = new THREE.MeshBasicMaterial({ alphaTest: 0.45, alphaToCoverage: true, side: THREE.DoubleSide })
    this.card = new THREE.Mesh(plane, this.mat); this.card.castShadow = true
    this.sh = new THREE.Mesh(blob, blobMat); this.sh.position.y = 0.015
    this.root.add(this.card, this.sh)
    this.pos = this.root.position; this.vel = new THREE.Vector3()
    this.heading = 0; this.phase = Math.random() * 4; this.pose = null; this.poseT = 0; this.goal = null
    this.tilt = 0; this.dive = 0
    this.tex = {}
    scene.add(this.root)
    onUpdate((dt) => this.update(dt))
  }
  async load() {
    const keeper = this.id === 'gou' || this.id === 'gulK'
    await Promise.all([...FRAMES, ...(keeper ? KEEPER : [])].map(async ([k, mood, pose, back]) => { this.tex[k] = await load(figure(this.id, mood, pose, { back: !!back, attrs: 'width="380" height="600"' })) }))
    this.mat.map = this.tex.idle; this.mat.needsUpdate = true
  }
  place(x, z, heading = this.heading) { this.pos.set(x, 0, z); this.vel.set(0, 0, 0); this.heading = heading; this.goal = null; this.pose = null; this.dive = 0; this.tilt = 0; return this }
  run(x, z, speed = 6) { this.goal = { x, z, speed }; return this }
  stop() { this.goal = null; this.vel.set(0, 0, 0); return this }
  face(p) { this.heading = Math.atan2(p.x - this.pos.x, p.z - this.pos.z); return this }
  act(pose) { this.pose = pose; this.poseT = 0; return this }
  show(v) { this.root.visible = v }

  update(dt) {
    if (this.goal) {
      const dx = this.goal.x - this.pos.x, dz = this.goal.z - this.pos.z, d = Math.hypot(dx, dz)
      if (d < 0.12) { this.goal = null; this.vel.set(0, 0, 0) } else this.vel.set(dx / d, 0, dz / d).multiplyScalar(Math.min(this.goal.speed, d * 5 + 0.6))
    }
    this.pos.addScaledVector(this.vel, dt)
    const sp = Math.hypot(this.vel.x, this.vel.z)
    if (sp > 0.4) this.heading = Math.atan2(this.vel.x, this.vel.z)
    this.poseT += dt
    this.phase += dt * (sp > 0.4 ? 5 + sp * 1.1 : 0)
    // turn the card to the camera, then pick a front or back frame from the heading
    const cx = camera.position.x - this.pos.x, cz = camera.position.z - this.pos.z
    const yaw = Math.atan2(cx, cz), rel = this.heading - yaw
    const front = Math.cos(rel) > -0.05, side = Math.sin(rel)
    const f = Math.floor(this.phase) % 4
    let key = sp > 0.4 ? (front ? 'f' : 'b') + f : front ? 'idle' : 'bidle'
    let tilt = -side * Math.min(sp / 8, 1) * 0.26, y = sp > 0.4 ? (f % 2) * 0.05 : Math.sin(performance.now() / 420 + this.phase) * 0.004
    let sq = 1
    if (this.pose === 'slide') { key = 'slide'; tilt = side > 0 ? -0.95 : 0.95; y = 0.12 }
    if (this.pose === 'cheer') { key = 'cheer'; y = Math.abs(Math.sin(this.poseT * 7)) * 0.3; sq = 1 + Math.sin(this.poseT * 14) * 0.03 }
    if (this.pose === 'slump') key = 'slump'
    if (this.pose === 'ready' && sp < 2.5) { key = 'ready'; y = Math.abs(Math.sin(performance.now() / 160)) * 0.03 }
    if (this.pose === 'dive') { key = 'dive'; tilt = -this.dive * 1.2; y = 0.35 }
    this.tilt = damp(this.tilt, tilt, this.pose === 'dive' || this.pose === 'slide' ? 24 : 12, dt)
    const t = this.tex[key]; if (t && this.mat.map !== t) this.mat.map = t
    this.card.rotation.set(0, yaw, this.tilt, 'YXZ'); this.card.position.y = y; this.card.scale.y = sq
  }
}

export async function buildCast() {
  const H = { jun: 1.78, oda: 1.68, gulA: 1.82, gulB: 1.76, gulK: 1.82, toma: 1.88, irqA: 1.88, irqB: 1.82, irqC: 1.78, gou: 2.0 }
  const cast = Object.fromEntries(Object.entries(H).map(([id, h]) => [id, new Actor(id, h)]))
  await Promise.all(Object.values(cast).map((a) => a.load()))
  return cast
}

// ---------- ball ----------
export class Ball {
  constructor() {
    const tex = canvasTex(256, 128, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 256, 128); for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#1c5fd1' : '#e8352b'; c.beginPath(); const x = (i * 61 + 14) % 256, y = 26 + (i * 41) % 80; for (let k = 0; k < 5; k++) c.lineTo(x + Math.cos(k * 1.257) * 15, y + Math.sin(k * 1.257) * 13); c.fill() } })
    this.m = mesh(new THREE.SphereGeometry(0.115, 18, 14), '#ffffff', { mat: toon('#ffffff', { map: tex }), outline: 0.012 })
    scene.add(this.m)
    this.pos = this.m.position
    this.prev = new THREE.Vector3(); this.owner = null; this.free = null
    const tg = new THREE.ConeGeometry(0.11, 1, 10, 1, true); tg.rotateX(-Math.PI / 2); tg.translate(0, 0, -0.5)
    this.trail = new THREE.Mesh(tg, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, depthWrite: false }))
    scene.add(this.trail)
    onUpdate((dt) => this.update(dt))
  }
  place(x, y, z) { this.owner = null; this.free = null; this.pos.set(x, y, z); this.prev.copy(this.pos); return this }
  give(a) { this.owner = a; this.free = null }
  /** Straight flight with an arc. Resolves on arrival. */
  fly(to, dur, arc = 0) {
    this.owner = null
    const from = this.pos.clone()
    return new Promise((res) => { this.free = { from, to: to.clone(), dur, arc, t: 0, res } })
  }
  roll(vel) { this.owner = null; this.free = { vel: vel.clone() } }
  update(dt) {
    if (this.owner) {
      const a = this.owner, h = a.heading, sp = a.vel.length(), d = 0.5 + Math.abs(Math.sin(a.phase)) * 0.06 * sp
      const tx = a.pos.x + Math.sin(h) * d - Math.cos(h) * 0.09, tz = a.pos.z + Math.cos(h) * d + Math.sin(h) * 0.09
      this.pos.set(damp(this.pos.x, tx, 20, dt), damp(this.pos.y, 0.115, 16, dt), damp(this.pos.z, tz, 20, dt))
    } else if (this.free?.dur) {
      const f = this.free; f.t += dt
      const k = Math.min(f.t / f.dur, 1)
      this.pos.lerpVectors(f.from, f.to, k); this.pos.y += Math.sin(k * Math.PI) * f.arc
      if (k >= 1) { if (this.free === f) this.free = null; f.res() }
    } else if (this.free?.vel) {
      const v = this.free.vel
      v.y -= 9.8 * dt; this.pos.addScaledVector(v, dt)
      if (this.pos.y < 0.115) { this.pos.y = 0.115; v.y *= -0.45; v.x *= 0.97; v.z *= 0.97 }
      if (Math.abs(this.pos.x) > 13) { this.pos.x = Math.sign(this.pos.x) * 13; v.x *= -0.6 }
      const inGoal = Math.abs(this.pos.x) < 2.5, lim = inGoal ? 23.4 : 22
      if (Math.abs(this.pos.z) > lim) { this.pos.z = Math.sign(this.pos.z) * lim; v.z *= inGoal ? -0.08 : -0.5; if (inGoal) v.x *= 0.3 }
    }
    const d = this.pos.clone().sub(this.prev), sp = dt > 0 ? d.length() / dt : 0
    this.m.rotation.x += d.z / 0.115; this.m.rotation.z -= d.x / 0.115
    const on = sp > 13 && sp < 90 && !this.owner
    this.trail.visible = on
    if (on) { this.trail.position.copy(this.pos); this.trail.lookAt(this.pos.clone().add(d)); this.trail.scale.set(1, 1, lerp(1, 4.5, Math.min(sp / 34, 1))) }
    this.prev.copy(this.pos)
  }
}
