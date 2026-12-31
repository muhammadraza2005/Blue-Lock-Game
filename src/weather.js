// Rain and fog for the later matches. Always warm: cream rain, amber fog.
import * as THREE from 'three'
import { sfx } from './audio.js'
import { scene, camera, onUpdate, view } from './engine.js'

let lines, rings, drops = [], rip = []
const N = 900, M = 70
function build() {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 6), 3))
  lines = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75, fog: false })); lines.frustumCulled = false; scene.add(lines)
  for (let i = 0; i < N; i++) drops.push([Math.random() * 30, Math.random() * 13, Math.random() * 30])
  const r = new THREE.RingGeometry(0.75, 1, 18); r.rotateX(-Math.PI / 2)
  rings = new THREE.InstancedMesh(r, new THREE.MeshBasicMaterial({ color: '#fffaf0', transparent: true, opacity: 0.6, depthWrite: false }), M); rings.frustumCulled = false; scene.add(rings)
  for (let i = 0; i < M; i++) rip.push({ x: 0, z: 0, t: Math.random() * 0.5 })
  const o = new THREE.Matrix4(), q = new THREE.Quaternion(), wrap = (v, c) => ((v - c) % 30 + 45) % 30 - 15 + c
  let hiss = 9
  onUpdate((dt, real) => {
    // the storm in mission 10 is silent, because its hiss never stopped
    if (view.rain === 1 && (hiss += real) > 1.3) { hiss = 0; sfx.rain() }
    lines.visible = rings.visible = !!view.rain; if (!view.rain || view.hidden) return
    const a = g.attributes.position.array, c = camera.position, slant = view.rain > 1 ? 0.22 : 0.05
    drops.forEach((d, i) => {
      d[1] -= dt * 20; d[0] -= dt * 20 * slant; if (d[1] < 0) d[1] += 13
      const x = wrap(d[0], c.x), z = wrap(d[2], c.z); a.set([x, d[1], z, x + 0.45 * slant, d[1] + 0.45, z], i * 6)
    })
    g.attributes.position.needsUpdate = true
    rip.forEach((r, i) => { r.t += dt; if (r.t > 0.5) { r.t = Math.random() * 0.1; r.x = c.x + (Math.random() - 0.5) * 26; r.z = c.z + (Math.random() - 0.5) * 26 } const s = 0.03 + r.t * 0.5; rings.setMatrixAt(i, o.compose(new THREE.Vector3(r.x, 0.03, r.z), q, new THREE.Vector3(s, 1, s))) })
    rings.instanceMatrix.needsUpdate = true
  })
}
/** 0: dry, 1: heavy rain, 2: storm, blown sideways. */
export function setRain(v) { view.rain = v; if (v && !lines) build() }
/** Fog hides the sky, so the place is closed in by one warm colour. null clears it. */
export function setFog(f) { scene.fog = f ? new THREE.Fog(f[0], f[1], f[2]) : null; scene.background.set(f ? f[0] : '#bfeaf7') }
