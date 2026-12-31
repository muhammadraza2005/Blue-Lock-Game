// Core loop, clock, tweens and input. Everything in the game runs off this clock,
// so slow motion, pausing and skipping cutscenes all work in one place.
import * as THREE from 'three'

/** True on a phone or tablet, where a finger is the main pointer. A laptop with a touch screen still counts as a laptop. */
export const PHONE = matchMedia('(pointer: coarse)').matches || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)

export const G = { time: 0, scale: 1, skip: false, paused: false, updaters: new Set(), calm: matchMedia('(prefers-reduced-motion: reduce)').matches }

export const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
renderer.setPixelRatio(Math.min(devicePixelRatio, PHONE ? 1.5 : 1.75))
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFShadowMap
export const scene = new THREE.Scene()
// slope: how far the current pitch is tilted, in radians. Its high side is +x
// wade: how fast people can run at a point, 1 is normal. Only the tidal flat uses it
export const view = { scene, hidden: false, slope: 0, wade: null, rain: 0 }
export const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 900)
scene.add(camera)

export function mount(el) {
  el.appendChild(renderer.domElement)
  const fit = () => {
    renderer.setSize(innerWidth, innerHeight)
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
  }
  addEventListener('resize', fit)
  fit()
}

export function step(real) {
  if (!G.paused) {
    const dt = real * G.scale
    G.time += dt
    for (const u of [...G.updaters]) u(dt, real)
  }
  if (!view.hidden) renderer.render(view.scene, camera)
}
let last = 0
export function start() {
  renderer.setAnimationLoop((t) => {
    const real = Math.min((t - last) / 1000, 0.05)
    last = t
    step(real)
  })
}
export const onUpdate = (fn) => { G.updaters.add(fn); return () => G.updaters.delete(fn) }

/** Resolve after `sec` seconds. realTime ignores slow motion. */
export const wait = (sec, realTime = false) => tween(sec, () => {}, realTime)

export function tween(dur, fn, realTime = false) {
  return new Promise((res) => {
    let t = 0
    const off = onUpdate((dt, real) => {
      t += realTime ? real : dt
      const k = G.skip ? 1 : Math.min(t / dur, 1)
      fn(k)
      if (k >= 1) { off(); res() }
    })
  })
}
export const ease = (k) => k * k * (3 - 2 * k)
export const lerp = (a, b, k) => a + (b - a) * k
export const damp = (a, b, l, dt) => lerp(a, b, 1 - Math.exp(-l * dt))

// ---------- input ----------
export const keys = new Set()
export const mouse = { x: 0, y: 0 } // normalised -1..1
export const stick = { x: 0, y: 0 } // the thumb stick on a phone, -1..1, y is down
/** Which way the player wants to run: x is right, z is back. */
export const axis = () => ({
  x: (keys.has('KeyD') || keys.has('ArrowRight')) - (keys.has('KeyA') || keys.has('ArrowLeft')) || stick.x,
  z: (keys.has('KeyS') || keys.has('ArrowDown')) - (keys.has('KeyW') || keys.has('ArrowUp')) || stick.y,
})
const presses = new Set()
export const onPress = (fn) => { presses.add(fn); return () => presses.delete(fn) }
export const press = (code) => { keys.add(code); for (const p of [...presses]) p(code) }
export const release = (code) => keys.delete(code)
addEventListener('keydown', (e) => {
  if (['Space', 'Tab', 'ArrowUp', 'ArrowDown'].includes(e.code) && e.target === document.body) e.preventDefault()
  if (!e.repeat) press(e.code)
})
addEventListener('keyup', (e) => release(e.code))
addEventListener('blur', () => keys.clear())
addEventListener('mousemove', (e) => {
  if (PHONE) return // touch.js moves the pointer there
  mouse.x = (e.clientX / innerWidth) * 2 - 1
  mouse.y = -((e.clientY / innerHeight) * 2 - 1)
})
