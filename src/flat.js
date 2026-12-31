// Mission 5: the sand between Kamome and Hoshima. The sea comes back in while they play.
import * as THREE from 'three'
import { scene, onUpdate, G, view, tween, lerp } from './engine.js'
import { mesh, toon } from './toon.js'
import { add, box, ground, kerbs, dice } from './pitch.js'

const sea = { t: { value: 0 }, front: { value: -34 } }
/** How far the water has come, as a line across the pitch. -34 is dry, -14 covers Hoshima's corners, 0 is half the pitch. */
let turn = 0 // only the newest tide moves the water
export const setTide = (z) => { turn++; sea.front.value = z }
export const riseTide = (z, sec) => { const a = sea.front.value, me = ++turn; return tween(sec, (k) => { if (me === turn) sea.front.value = lerp(a, z, k) }) }
/** The water comes in at the corners first. */
const edge = (x) => sea.front.value + (x / 13) ** 2 * 5
/** Running through water is slow. */
export const wade = (p) => (p.z < edge(p.x) ? 0.62 : 1)

const LIB = `varying vec3 w; uniform float t; uniform float front;
  float h(vec2 p){ return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5); }
  float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
  float shore(){ float c=min(w.x*w.x/169.,2.4)*5.; float far=max(abs(w.x)-70.,w.z-90.); return max(front+c-w.z,far)+(n(vec2(w.x*.35,t*.5))-.5)*2.4+sin(t*.8)*.5; }
  vec3 water(float d){ float a=n(w.xz*vec2(.16,.5)+vec2(t*.2,-t*.5))+.5*n(w.xz*vec2(.4,1.1)-vec2(0.,t*.6)); vec3 c=mix(vec3(.30,.70,.72),vec3(.42,.79,.78),step(.72,a)); c=mix(c,vec3(.72,.92,.88),step(1.08,a)); return mix(c,vec3(.98,1.,.96),1.-step(.34,d)); }`
const VERT = 'varying vec3 w; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }'

export function buildFlat() {
  const rnd = dice(23)
  ground({ a: 'rgba(222,190,124,.75)', b: 'rgba(233,205,143,.75)', line: '#fffdf4', under: (c, X, Z, S, w, h) => {
    c.fillStyle = '#efd8a3'; c.fillRect(0, 0, w, h)
    // ripples the last tide left
    c.lineCap = 'round'
    for (let i = 0; i < 520; i++) { const x = rnd() * w, y = rnd() * h, l = 30 + rnd() * 90; c.strokeStyle = i % 2 ? 'rgba(176,132,70,.28)' : 'rgba(255,248,220,.5)'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y + (rnd() - 0.5) * 26, x + l, y); c.stroke() }
    for (let i = 0; i < 70; i++) { c.fillStyle = ['#fff6dc', '#e59a72', '#c98f55'][i % 3]; c.beginPath(); c.arc(rnd() * w, rnd() * h, 3 + rnd() * 5, 0, 7); c.fill() }
  } })
  kerbs('#f3e2b8', '#6a58a8')
  const sheet = (w, l, y, frag, o) => { const m = add(new THREE.Mesh(new THREE.PlaneGeometry(w, l), new THREE.ShaderMaterial({ uniforms: sea, vertexShader: VERT, fragmentShader: LIB + frag, ...o })), 0, y, 0); m.rotation.x = -Math.PI / 2; return m }
  sheet(1400, 1400, -0.06, `void main(){ float d=shore(); vec3 s=mix(vec3(.93,.84,.63),vec3(.88,.77,.54),step(.55,n(w.xz*vec2(.12,.6)))); s=mix(s,s*.86,smoothstep(-3.,0.,d)); vec3 c=d>0.?water(d):s; c=mix(c,vec3(1.,.93,.74),smoothstep(120.,520.,length(w.xz))); gl_FragColor=vec4(c,1.); }`)
  sheet(35.8, 65.8, 0.045, `void main(){ float d=shore(); if(d<0.) discard; gl_FragColor=vec4(water(d),d<.34?.95:.7); }`, { transparent: true, depthWrite: false })
  const u = sea
  onUpdate((dt) => { if (view.place === 'flat') u.t.value += dt })

  // Hoshima with its observatory, and Kamome behind the other goal
  const hill = (x, z, s, col, k = 0.5) => { const g = new THREE.IcosahedronGeometry(s, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const q = 1 + 0.16 * Math.sin(p.getX(i) * 0.3 + p.getZ(i) * 0.4 + s); p.setXYZ(i, p.getX(i) * q, p.getY(i) * q, p.getZ(i) * q) } g.computeVertexNormals(); const m = add(new THREE.Mesh(g, toon(col, {})), x, -4, z); m.scale.y = k }
  hill(-34, -128, 46, '#a3bd74', 0.62); hill(28, -138, 40, '#b3ca82', 0.5); hill(92, -120, 34, '#9ab66d', 0.45)
  add(mesh(new THREE.CylinderGeometry(6, 6.6, 6, 24), '#fff6e2', { cast: false, outline: 0.02 }), -34, 26, -120); add(mesh(new THREE.SphereGeometry(6.2, 24, 12, 0, 7, 0, 1.57), '#6a58a8', { cast: false, outline: 0.02 }), -34, 29, -120); add(mesh(box(1.6, 6.6, 2), '#ffe9a8', { cast: false, outline: 0 }), -33, 31.6, -114.4)
  hill(10, 150, 60, '#9ec073', 0.5); hill(-70, 130, 40, '#afca80', 0.5)
  for (let i = 0; i < 12; i++) add(mesh(box(3.4, 2.6, 3), ['#fff3d6', '#f0dfb8', '#ffe9bd'][i % 3], { cast: false }), -20 + i * 5, 3 + (i % 3) * 1.4, 112 + (i % 2) * 4)
  // boats sitting on the sand, waiting for the water
  const boat = (x, z, r, col) => { const g = new THREE.Group(), put = (m, a, b, c2) => { m.position.set(a, b, c2); g.add(m) }; put(mesh(box(2.2, 1, 6), '#fff6e2'), 0, 0.5, 0); put(mesh(box(2.3, 0.35, 6.1), col), 0, 0.9, 0); put(mesh(box(1.5, 1.3, 1.6), '#ffe9bd'), 0, 1.6, 1); put(mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.4, 5), '#8a5a34'), 0, 3, -1); g.position.set(x, 0, z); g.rotation.set(0, r, 0.16); scene.add(g); onUpdate(() => { if (g.parent.visible) { const wet = z < edge(Math.min(20, Math.abs(x))); g.rotation.z = wet ? Math.sin(G.time * 1.2 + x) * 0.05 : 0.16; g.position.y = wet ? 0.15 + Math.sin(G.time * 1.5 + z) * 0.08 : 0 } }) }
  boat(-22, -22, 0.4, '#e8352b'); boat(24, -30, -0.5, '#6a58a8'); boat(-27, 12, 1.2, '#ffd21f'); boat(26, 20, 0.2, '#e8352b'); boat(-6, -44, 1.4, '#ff9b3d')
  // tide poles, painted so people can read the depth
  for (const [x, z] of [[-15.5, -20], [15.5, -20], [-15.5, 0], [15.5, 0], [-15.5, 20], [15.5, 20]]) for (let i = 0; i < 6; i++) add(mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.7, 8), i % 2 ? '#fffaf0' : '#e8352b', { outline: 0.01 }), x, 0.35 + i * 0.7, z)
  // the rope people stand behind
  for (const s of [-1, 1]) { for (let i = 0; i < 9; i++) add(mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.2, 6), '#8a5a34'), s * 16.6, 0.6, -20 + i * 5); const r = add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 40, 5), '#fff6dc', { outline: 0.008 }), s * 16.6, 1.05, 0); r.rotation.x = Math.PI / 2 }
  // rocks and pools
  for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 24 + (i * 5) % 22; const m = add(mesh(new THREE.DodecahedronGeometry(0.6 + (i % 4) * 0.4), i % 2 ? '#c9a878' : '#b89566'), Math.cos(a) * r, 0.1, Math.sin(a) * r); m.rotation.set(i, i * 2, 0) }
}
export const FLAT_SEATS = [-1, 1].flatMap((s) => Array.from({ length: 30 }, (_, i) => [s * (17.4 + (i % 3) * 0.8), 0, -17 + Math.floor(i / 2) * 2.4 + ((i * 7) % 5) * 0.2])).filter(([x, , z]) => !(x > 0 && Math.abs(z - 2) < 2.4))
