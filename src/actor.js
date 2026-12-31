// Players on the pitch: hand-drawn 2D frames standing in the 3D world, always facing the camera.
import * as THREE from 'three'
import { scene, camera, onUpdate, damp, view } from './engine.js'
import { mesh, toon, canvasTex } from './toon.js'
import { figure, runPose, CAST } from './portraits.js'

const U = 1.8 / 1200 // drawing units to metres
const VIEW = { x: -180, y: 20, w: 760, h: 1200 }
const T1 = { turn: 0.9 }
const FRAMES = [
  ['f0', 'tense', runPose(0)], ['f1', 'tense', runPose(1)], ['f2', 'tense', runPose(2)], ['f3', 'tense', runPose(3)], ['idle', 'calm', 'stand'],
  ['b0', 'calm', runPose(0), 1], ['b1', 'calm', runPose(1), 1], ['b2', 'calm', runPose(2), 1], ['b3', 'calm', runPose(3), 1], ['bidle', 'calm', 'stand', 1],
  ['s0', 'tense', 'side0', 0, T1], ['s1', 'tense', 'side1', 0, T1], ['s2', 'tense', 'side2', 0, T1], ['s3', 'tense', 'side1', 0, T1],
  ['kick', 'focus', 'strike', 0, T1], ['bkick', 'focus', 'strike', 1], ['slide', 'tense', 'windup'], ['cheer', 'joy', 'cheer'], ['slump', 'hurt', 'slump'],
]
const KEEPER = [['ready', 'tense', 'ready'], ['dive', 'tense', 'reach']]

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
  constructor(id, height, into = scene) {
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
    into.add(this.root)
    onUpdate((dt) => this.update(dt))
  }
  async load() {
    const keeper = CAST[this.id].gloves || this.id === 'sumi'
    await Promise.all([...FRAMES, ...(keeper ? KEEPER : [])].map(async ([k, mood, pose, back, o]) => { this.tex[k] = await load(figure(this.id, mood, pose, { back: !!back, ...o, attrs: 'width="380" height="600"' })) }))
    this.mat.map = this.tex.idle; this.mat.needsUpdate = true
  }
  /** Free the drawings of a team that is not playing. */
  unload() { for (const t of Object.values(this.tex)) t.dispose(); this.tex = {}; this.mat.map = null; this.mat.needsUpdate = true; this.show(false) }
  place(x, z, heading = this.heading) { this.pos.set(x, 0, z); this.vel.set(0, 0, 0); this.heading = heading; this.goal = null; this.coast = false; this.pose = null; this.dive = 0; this.tilt = 0; return this }
  run(x, z, speed = 6) { this.coast = false; this.goal = { x, z, speed }; return this }
  /** Run and resolve on arrival, without slowing down at the end. */
  go(x, z, speed) { return new Promise((res) => { this.coast = false; this.goal = { x, z, speed, res, stop: false } }) }
  stop() { this.goal = null; this.vel.set(0, 0, 0); return this }
  face(p) { this.heading = Math.atan2(p.x - this.pos.x, p.z - this.pos.z); return this }
  act(pose) { this.pose = pose; this.poseT = 0; return this }
  show(v) { this.root.visible = v }

  update(dt) {
    if (this.goal) {
      const dx = this.goal.x - this.pos.x, dz = this.goal.z - this.pos.z, d = Math.hypot(dx, dz)
      if (d < Math.max(0.12, this.goal.speed * dt)) { const r = this.goal.res; if (this.goal.stop !== false) this.vel.set(0, 0, 0); else this.coast = true; this.goal = null; r?.() } else this.vel.set(dx / d, 0, dz / d).multiplyScalar(this.goal.stop === false ? this.goal.speed : Math.min(this.goal.speed, d * 5 + 0.6))
    }
    else if (this.coast) this.vel.multiplyScalar(Math.exp(-5 * dt)) // slow down after a run instead of drifting off the pitch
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
    const lateral = Math.abs(side) > 0.62 && sp > 0.4
    let key = sp > 0.4 ? (lateral ? 's' : front ? 'f' : 'b') + f : front ? 'idle' : 'bidle', flip = 1
    if (lateral) flip = side > 0 ? 1 : -1
    let tilt = lateral ? 0 : -side * Math.min(sp / 8, 1) * 0.22, y = sp > 0.4 ? (f % 2) * 0.05 : Math.sin(performance.now() / 420 + this.phase) * 0.004
    let sq = 1
    if (this.pose === 'kick') { key = front || Math.abs(side) > 0.62 ? 'kick' : 'bkick'; flip = side >= 0 ? 1 : -1; tilt = 0; if (this.poseT > 0.42) this.pose = null }
    if (this.pose === 'slide') { key = 'slide'; tilt = side > 0 ? -0.95 : 0.95; y = 0.12 }
    if (this.pose === 'cheer') { key = 'cheer'; y = Math.abs(Math.sin(this.poseT * 7)) * 0.3; sq = 1 + Math.sin(this.poseT * 14) * 0.03 }
    if (this.pose === 'slump') key = 'slump'
    if (this.pose === 'ready' && sp < 2.5) { key = 'ready'; y = Math.abs(Math.sin(performance.now() / 160)) * 0.03 }
    if (this.pose === 'dive') { key = 'dive'; tilt = -this.dive * 1.2; y = 0.35 }
    this.tilt = damp(this.tilt, tilt, this.pose === 'dive' || this.pose === 'slide' ? 24 : 12, dt)
    const t = this.tex[key]; if (t && this.mat.map !== t) this.mat.map = t
    this.card.rotation.set(0, yaw, this.tilt - view.slope * Math.cos(yaw), 'YXZ') // people stand upright even when the pitch does not
    this.card.position.y = y; this.card.scale.set(flip, sq, 1)
  }
}

export async function buildCast() {
  const H = { jun: 1.77, oda: 1.6, minato: 1.92, hayate: 1.7, sora: 1.62, toma: 1.88, kuroda: 1.92, reiji: 1.82, shun: 1.76, gou: 2.04, wataru: 1.84, genta: 1.8, masa: 1.9, kei: 1.78, ryo: 1.72, sumi: 1.68, nao: 1.74, daichi: 1.9, haru: 1.8, yuto: 1.84, renji: 1.83, tetsuo: 1.86, goro: 1.94, isamu: 1.76, daiki: 1.88, yui: 1.72, akio: 1.82, kaito: 1.9, ren: 1.76, subaru: 1.86, morita: 1.84 }
  const cast = Object.fromEntries(Object.entries(H).map(([id, h]) => [id, new Actor(id, h)]))
  await loadSquad(cast, [...HOME, ...TITLE])
  return cast
}
const HOME = ['jun', 'oda', 'minato', 'hayate', 'sora'], TITLE = ['toma', 'kuroda', 'reiji', 'shun', 'gou'] // Tetsuura stand on the title screen
/** Draw this team and drop any other rival, so only three teams are ever in memory. */
export async function loadSquad(cast, squad) {
  for (const [id, a] of Object.entries(cast)) if (a.mat.map && ![...HOME, ...TITLE, ...squad].includes(id)) a.unload()
  await Promise.all(squad.filter((id) => !cast[id].mat.map).map((id) => cast[id].load()))
}

// ---------- ball ----------
const G9 = 9.8, R0 = 0.115
const pull = () => view.slope * G9 * 1.7 // sideways pull of a tilted pitch, a little stronger than real so it reads
/** Real ball flight: gravity, spin that bends the path, bounce, rolling friction, rails, posts and nets. */
export class Ball {
  constructor(into = scene) {
    const tex = canvasTex(256, 128, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 256, 128); for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#1c5fd1' : '#10213f'; c.beginPath(); const x = (i * 61 + 14) % 256, y = 26 + (i * 41) % 80; for (let k = 0; k < 5; k++) c.lineTo(x + Math.cos(k * 1.257) * 15, y + Math.sin(k * 1.257) * 13); c.fill() } })
    this.m = mesh(new THREE.SphereGeometry(R0, 18, 14), '#ffffff', { mat: toon('#ffffff', { map: tex }), outline: 0.016 })
    into.add(this.m)
    this.pos = this.m.position; this.vel = new THREE.Vector3(); this.curl = 0
    this.prev = new THREE.Vector3(); this.owner = null; this.flight = null; this.live = false; this.on = {}
    // things that make the ball easy to follow: a ribbon trail, a ground shadow and a landing ring
    this.N = 26; this.hist = []
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.N * 6), 3)); g.setAttribute('a', new THREE.BufferAttribute(new Float32Array(this.N * 2), 1))
    const ix = []; for (let i = 0; i < this.N - 1; i++) { const q = i * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2) } g.setIndex(ix)
    this.trail = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Color('#ffffff') } },
      vertexShader: 'attribute float a; varying float v; void main(){ v=a; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying float v; uniform vec3 c; void main(){ gl_FragColor=vec4(c,v*.85); }' }))
    this.trail.frustumCulled = false; into.add(this.trail)
    const flat = (geo, col, o) => { geo.rotateX(-Math.PI / 2); const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: o, depthWrite: false })); m.position.y = 0.02; into.add(m); return m }
    this.shadow = flat(new THREE.CircleGeometry(0.17, 18), '#0b3f4a', 0.45)
    this.ring = flat(new THREE.RingGeometry(0.34, 0.44, 28), '#ffd21f', 0.95); this.ring.visible = false
    this.arrow = mesh(new THREE.ConeGeometry(0.17, 0.3, 4), '#ffd21f', { outline: 0.016, cast: false }); this.arrow.rotation.x = Math.PI; into.add(this.arrow); this.arrow.visible = false; if (into === scene) view.arrow = this.arrow
    this.mark = true
    onUpdate((dt) => this.update(dt))
  }
  color(c) { this.trail.material.uniforms.c.value.set(c); return this }
  place(x, y, z) { this.owner = null; this.end(); this.live = false; this.vel.set(0, 0, 0); this.curl = 0; this.pos.set(x, y, z); this.prev.copy(this.pos); this.hist.length = 0; return this }
  give(a) { this.owner = a; this.end(); this.live = false; this.curl = 0 }
  end() { const f = this.flight; this.flight = null; f?.res() }
  /** Struck so that it passes exactly through `to` after T seconds. Keeps flying with real physics afterwards. */
  kick(to, T, { curl = 0 } = {}) {
    this.owner = null; this.end(); this.live = true; this.curl = curl
    const d = to.clone().sub(this.pos), flat = Math.hypot(d.x, d.z) || 1
    // spin pushes sideways (perpendicular to the line), so aim off by the same amount
    const sx = -d.z / flat, sz = d.x / flat; this.side = new THREE.Vector3(sx * curl, 0, sz * curl)
    this.vel.set(d.x / T - this.side.x * T / 2 + pull() * T / 2, d.y / T + G9 * T / 2, d.z / T - this.side.z * T / 2)
    const land = (this.vel.y + Math.sqrt(Math.max(0, this.vel.y ** 2 + 2 * G9 * Math.max(0, this.pos.y - R0)))) / G9
    this.ring.position.set(to.x, 0.02, to.z); this.ringOn = T > 0.5 && to.y < 0.8 && land > 0.4
    return new Promise((res) => { this.flight = { t: 0, T, to: to.clone(), res } })
  }
  /** Along the deck, arriving after T seconds. */
  pass(to, T) {
    this.owner = null; this.end(); this.live = false; this.ringOn = false; this.curl = 0
    return new Promise((res) => { this.flight = { t: 0, T, from: this.pos.clone(), to: to.clone(), roll: true, res } })
  }
  roll(v) { this.owner = null; this.end(); this.live = true; this.curl = 0; this.side = null; this.ringOn = false; this.vel.copy(v) }
  update(dt) {
    if (!dt) return
    const P = this.pos, V = this.vel
    if (this.owner) {
      // dribbling: the ball is knocked ahead and caught up with, further when sprinting
      const a = this.owner, sp = Math.hypot(a.vel.x, a.vel.z), h = a.heading, k = Math.abs(Math.sin(a.phase * 0.8)), d = 0.46 + k * Math.min(sp / 8, 1) * 0.62
      P.x = damp(P.x, a.pos.x + Math.sin(h) * d - Math.cos(h) * 0.1, 17, dt); P.z = damp(P.z, a.pos.z + Math.cos(h) * d + Math.sin(h) * 0.1, 17, dt); P.y = damp(P.y, R0, 16, dt)
    } else if (this.flight?.roll) {
      const f = this.flight; f.t += dt; const k = Math.min(f.t / f.T, 1), e = 1 - (1 - k) ** 1.35 // slows with friction
      P.lerpVectors(f.from, f.to, e); P.x += pull() * f.T * f.T * k * (1 - k) * 0.9; P.y = R0 + Math.abs(Math.sin(k * 9)) * 0.05 * (1 - k)
      if (k >= 1) { V.copy(f.to).sub(f.from).multiplyScalar(0.5 / f.T); this.live = true; this.end() }
    } else if (this.live) {
      let left = dt
      const f = this.flight
      if (f && f.t + dt >= f.T) left = f.T - f.t
      const adv = (h) => { V.y -= G9 * h; V.x -= pull() * h; if (this.side && this.curl) V.addScaledVector(this.side, h); P.addScaledVector(V, h); P.y += G9 * h * h / 2; P.x += pull() * h * h / 2 }
      adv(left)
      if (f) { f.t += left; if (f.t >= f.T - 1e-6) { P.copy(f.to); this.end(); this.side = null; this.ringOn = false } }
      this.collide(dt)
    }
    // rolling and spin
    const mx = P.x - this.prev.x, mz = P.z - this.prev.z, my = P.y - this.prev.y, sp = Math.hypot(mx, my, mz) / dt
    this.m.rotation.x += mz / R0 * 0.8; this.m.rotation.z -= mx / R0 * 0.8; this.m.rotation.y += this.curl * dt * 2
    const far = camera.position.distanceTo(P); this.m.scale.setScalar(this.mark ? Math.min(2.1, Math.max(1.15, far / 11)) : 1)
    this.shadow.position.set(P.x, 0.02, P.z); this.shadow.scale.setScalar(this.m.scale.x * (1 + P.y * 0.25)); this.shadow.visible = this.m.visible
    this.ring.visible = !!this.ringOn && this.m.visible; this.ring.scale.setScalar(1 + Math.sin(performance.now() / 90) * 0.12)
    this.arrow.visible = this.mark && far > 7 && this.m.visible; this.arrow.position.set(P.x, P.y + 0.75 * this.m.scale.x + (this.owner ? 1.75 : 0) + Math.sin(performance.now() / 140) * 0.06, P.z); this.arrow.scale.setScalar(Math.min(2, far / 11)); this.arrow.rotation.y += dt * 3
    this.ribbon(sp > 7 && sp < 95 && !this.owner && this.m.visible)
    this.prev.copy(P); this.speed = sp
  }
  collide(dt) {
    const P = this.pos, V = this.vel
    if (P.y < R0) { P.y = R0; if (V.y < -1.1) { this.on.bounce?.(-V.y); V.y *= -0.58; V.x *= 0.86; V.z *= 0.86 } else { V.y = 0; const f = Math.exp(-0.75 * dt); V.x *= f; V.z *= f } }
    if (Math.abs(P.x) > 13.02 && P.y < 1.2) { P.x = Math.sign(P.x) * 13.02; V.x *= -0.72; this.on.rail?.() }
    const s = Math.sign(P.z), mouth = Math.abs(P.x) < 2.42 && P.y < 2.25
    if (Math.abs(P.z) > 22 && !mouth && !this.inNet) { if (P.y < 1.2) { P.z = s * 22; V.z *= -0.66; this.on.rail?.() } }
    if (Math.abs(P.z) > 22.1 && mouth) this.inNet = true
    if (Math.abs(P.z) < 21.9) this.inNet = false
    if (this.inNet) {
      if (Math.abs(P.z) > 23.45) { if (Math.abs(V.z) > 3) this.on.net?.(s, P.x, P.y); P.z = s * 23.45; V.z *= -0.1; V.x *= 0.25; V.y *= 0.3 }
      if (Math.abs(P.x) > 2.35) { P.x = Math.sign(P.x) * 2.35; V.x *= -0.15 }
    }
  }
  ribbon(on) {
    const H = this.hist
    if (on) { H.unshift(this.pos.clone()); if (H.length > this.N) H.pop() } else { H.pop(); H.pop() }
    this.trail.visible = H.length > 2
    if (!this.trail.visible) return
    const p = this.trail.geometry.attributes.position, a = this.trail.geometry.attributes.a, w = new THREE.Vector3(), c = new THREE.Vector3()
    for (let i = 0; i < this.N; i++) {
      const q = H[Math.min(i, H.length - 1)], n = H[Math.min(i + 1, H.length - 1)], b = H[Math.max(0, Math.min(i, H.length - 1) - 1)]
      w.copy(b).sub(n); c.copy(camera.position).sub(q); w.cross(c).normalize().multiplyScalar(0.12 * this.m.scale.x * (1 - i / this.N))
      p.setXYZ(i * 2, q.x + w.x, q.y + w.y, q.z + w.z); p.setXYZ(i * 2 + 1, q.x - w.x, q.y - w.y, q.z - w.z); a.setX(i * 2, i < H.length ? 1 - i / this.N : 0); a.setX(i * 2 + 1, i < H.length ? 1 - i / this.N : 0)
    }
    p.needsUpdate = a.needsUpdate = true
  }
}
