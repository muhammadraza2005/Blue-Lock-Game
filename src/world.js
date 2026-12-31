// The car deck of the ferry "Second Wind": pitch, ship, sea, sky and crowd.
import * as THREE from 'three'
import { scene, onUpdate, G, camera, view } from './engine.js'
import { mesh, toon, canvasTex } from './toon.js'
import { drawFlag, FLAGS } from './flags.js'
import { buildRoof, buildTown } from './roof.js'
import { buildDam, DAM_SEATS } from './dam.js'
import { buildShipyard, YARD_SEATS } from './shipyard.js'
import { buildYard, YARD_CROWD } from './yard.js'
import { buildStorm, roll } from './storm.js'
import { sea as seaSound } from './audio.js'
import { buildObservatory, setDome, TERRACE_CROWD } from './observatory.js'
import { buildFestival, SQUARE_CROWD } from './festival.js'
import { buildBreakwater, WALL_CROWD } from './breakwater.js'
import { setRain, setFog } from './weather.js'
import { buildFlat, FLAT_SEATS, setTide, wade } from './flat.js'

export const PITCH = { hw: 13, hl: 22, goalHW: 2.5, goalH: 2.3 }
const box = (x, y, z) => new THREE.BoxGeometry(x, y, z)

const seaVert = `varying vec3 w; void main(){ vec4 p = modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }`

const tint = { sun: { value: 0 }, night: { value: 0 }, storm: { value: 0 } }
let hemi, sun
/** 'day', 'gold' (late afternoon), 'sunset', 'rain', 'storm' (orange) or 'night' (always warm: lamps under an amber sky) */
export function setLight(m) {
  const s = m === 'sunset', g = m === 'gold'
  tint.sun.value = s ? 1 : g ? 0.5 : 0
  sun.color.set(s ? '#ffb070' : '#fff3d6'); sun.position.set(s ? -34 : -18, s ? 13 : 34, 14); sun.intensity = s ? 2.6 : 2.3
  hemi.color.set(s ? '#ffd9c2' : '#ffffff'); hemi.groundColor.set(s ? '#8a7fb0' : '#a9d6e6'); hemi.intensity = s ? 1.35 : 1.7
  const n = m === 'night'; tint.night.value = n ? 1 : 0
  if (n) { sun.color.set('#ffd08a'); sun.position.set(-12, 30, 10); sun.intensity = 1.9; hemi.color.set('#ffe6bd'); hemi.groundColor.set('#c98f55'); hemi.intensity = 1.55 }
  tint.storm.value = m === 'storm' ? 1 : 0; if (m === 'storm') tint.night.value = 1
  if (m === 'storm') { sun.color.set('#ffb765'); sun.position.set(-22, 24, 12); sun.intensity = 1.9; hemi.color.set('#ffe0b0'); hemi.groundColor.set('#c07a45'); hemi.intensity = 1.6 }
  if (m === 'rain') { sun.color.set('#ffe9bd'); sun.intensity = 1.1; hemi.color.set('#fff3d6'); hemi.groundColor.set('#d9c08a'); hemi.intensity = 2.1 }
  if (g) { sun.color.set('#ffdc9a'); hemi.color.set('#fff4d8'); hemi.groundColor.set('#e8c48a') }
}

// ---------- places ----------
const group = {}
/** Collect everything a builder adds to the scene, so a whole place can be shown, hidden or tilted at once. */
function gather(name, fn) {
  const had = new Set(scene.children); fn()
  const g = new THREE.Group(); for (const c of [...scene.children]) if (!had.has(c)) g.add(c)
  scene.add(g); group[name] = g
}
// places from mission 4 on are built the first time they are needed
const LATER = {
  shipyard: { build: () => { buildShipyard(); crowd(YARD_SEATS, ['#ff9b3d', '#5a5552', '#ffe0a8', '#c4573a', '#ffd21f', '#8a5a34']) }, light: 'night' },
  // closed: the open sea and islands are hidden because the place brings its own
  flat: { build: () => { buildFlat(); crowd(FLAT_SEATS, ['#6a58a8', '#ffe7a0', '#fff6e2', '#ffd21f', '#e8352b', '#b9a7e0']) }, light: 'gold', closed: true, enter: () => { setTide(-34); view.wade = wade } },
  // fog: [colour, where it starts, where it hides everything]. It also hides the sky
  yard: { build: () => { buildYard(); crowd(YARD_CROWD, ['#ffd21f', '#fff6dc', '#ff9b3d', '#c4573a', '#e8352b', '#c9b07a']) }, light: 'rain', closed: true, rain: 1, fog: ['#f3dfae', 34, 130] },
  breakwater: { build: () => { buildBreakwater(); crowd(WALL_CROWD, ['#ffd21f', '#e8352b', '#fff6dc', '#c4573a', '#a5346f']) }, light: 'rain', closed: true, fog: ['#f5d791', 3, 16.5] },
  festival: { build: () => { buildFestival(); crowd(SQUARE_CROWD, ['#ffd21f', '#e8352b', '#fff6dc', '#ff9b3d', '#2f9e5b', '#c4573a', '#ffe7a0']) }, light: 'night' },
  observatory: { build: () => { buildObservatory(); crowd(TERRACE_CROWD, ['#6a58a8', '#ffe7a0', '#fff6e2', '#b9a7e0', '#ffd21f', '#c4573a']) }, light: 'night', enter: () => setDome(false, true) },
}
/** Lean the pitch. Everything that should stay level turns the other way. */
function lean(a) { view.slope = a; group.sky.rotation.z = group.env.rotation.z = group.town.rotation.z = -a; camera.up.set(Math.sin(a), Math.cos(a), 0) }
/** 'ferry', 'storm' (the ferry in mission 10), 'roof', 'dam' or one of LATER. On the roof everything that should stay level is tilted against the pitch. */
export function setPlace(name) {
  const late = LATER[name]; if (late && !group[name]) gather(name, late.build)
  for (const k in LATER) if (group[k]) group[k].visible = k === name
  const roof = name === 'roof', storm = name === 'storm', aboard = storm || name === 'ferry'
  seaSound(!storm); view.wade = null; late?.enter?.(); setRain(storm ? 2 : late?.rain || 0); setFog(late?.fog); group.sky.visible = !late?.fog
  view.place = name; sea.ferry.value = aboard ? 1 : 0; group.env.position.y = 0
  group.ferry.visible = aboard; group.roof.visible = group.town.visible = roof; group.dam.visible = name === 'dam'
  group.env.visible = name !== 'dam' && !late?.closed
  lean(roof ? 0.13 : storm ? roll(G.time) : 0)
  setLight(late ? late.light : storm ? 'storm' : name === 'ferry' ? 'day' : 'gold')
}
export function buildWorld() {
  scene.background = new THREE.Color('#bfeaf7')
  hemi = new THREE.HemisphereLight('#ffffff', '#a9d6e6', 1.7); scene.add(hemi)
  sun = new THREE.DirectionalLight('#fff3d6', 2.3)
  sun.position.set(-18, 34, 14)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -32, right: 32, top: 34, bottom: -34, near: 1, far: 90 })
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.03
  scene.add(sun)

  const stand = Array.from({ length: 34 }, (_, i) => [-13 + i * 0.79, 4.65, -28.2 - (i % 2) * 0.7])
  const sides = [-1, 1].flatMap((s) => Array.from({ length: 16 }, (_, i) => [s * (13.95 + (i % 3) * 0.1), 0, -9.8 + (i % 8) * 0.55 + (i > 7 ? 15.4 : 0)]))
  gather('sky', sky); gather('env', () => { sea(); islands() })
  goals(); gulls()
  gather('ferry', () => { deck(); ship(); flagsLine(); crowd([...stand, ...sides.map(([x, y, z], i) => [x, y, i % 16 > 7 ? z + 3.4 : z])], ['#ffd21f', '#e8352b', '#ffffff', '#1c5fd1', '#ff9d5c', '#ffd21f', '#7ed3c0']) })
  gather('roof', () => { buildRoof(); crowd(sides, ['#2f9e5b', '#fff6dc', '#ffd21f', '#e8352b', '#8fd19e']) })
  gather('town', () => { buildTown(); crowd(stand, ['#2f9e5b', '#fff6dc', '#2f9e5b', '#ffd21f', '#8fd19e', '#ff9d5c']) })
  gather('dam', () => { buildDam(); crowd(DAM_SEATS, ['#a5346f', '#ffe9c9', '#ffb52e', '#a5346f', '#e8352b', '#d9809f']) })
  buildStorm(scene); onUpdate(() => { if (view.place === 'storm') { lean(roll(G.time)); group.env.position.y = Math.sin(G.time * 0.8) * 1.3 + 0.8 } })
  setPlace('ferry')
}

function sky() {
  const u = { t: { value: 0 }, s: tint.sun, nt: tint.night, st: tint.storm }
  const m = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: u,
    vertexShader: `varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec3 d; uniform float t; uniform float s; uniform float nt; uniform float st;
      float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); }
      float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      float fb(vec2 p){ return n(p)*.55+n(p*2.1)*.28+n(p*4.3)*.17; }
      void main(){
        vec3 v=normalize(d); float y=max(v.y,0.);
        vec3 c=mix(vec3(.80,.945,.975),vec3(.27,.68,.90),smoothstep(0.,.55,y));
        vec2 q=normalize(v.xz+1e-5); vec2 p=vec2(q.x*4.2+q.y*2.6+t*.006, y*7.+q.y*1.7);
        float base=fb(p)+.12-abs(y-.17)*1.5;
        float lit=fb(p+vec2(.09,-.16))+.12-abs(y-.14)*1.5;
        float cl=smoothstep(.60-st*.2,.615-st*.2,base);
        vec3 cc=mix(vec3(.80,.90,.955),vec3(1.),smoothstep(.60,.61,lit*.5+base*.48));
        vec3 dusk=mix(vec3(1.,.72,.45),vec3(.42,.45,.78),smoothstep(0.,.6,y)); c=mix(c,dusk,s); cc=mix(cc,mix(vec3(.95,.52,.45),vec3(1.,.86,.66),step(.9,cc.r)),s);
        vec3 lampsky=mix(vec3(1.,.80,.47),vec3(.60,.38,.30),smoothstep(0.,.55,y)); c=mix(c,lampsky,nt); cc=mix(cc,mix(vec3(.80,.52,.36),vec3(1.,.83,.56),step(.9,cc.r)),nt);
        vec2 sq=vec2(atan(v.x,v.z)*60.,v.y*90.); float star=step(.985,h(floor(sq)))*(1.-smoothstep(.1,.3,length(fract(sq)-.5))); c+=(1.-st)*nt*star*step(.12,v.y)*vec3(.7,.6,.4);
        c=mix(c,mix(vec3(1.,.66,.30),vec3(.56,.27,.19),smoothstep(0.,.5,y)),st); cc=mix(cc,mix(vec3(.50,.26,.20),vec3(.86,.46,.25),step(.62,cc.r)),st);
        c=mix(c,cc,cl*step(.015,v.y));
        gl_FragColor=vec4(c,1.); }`,
  }))
  scene.add(m)
  onUpdate((dt) => { u.t.value += dt })
}

sea.ferry = { value: 1 }
function sea() {
  const u = { t: { value: 0 }, s: tint.sun, f: sea.ferry, nt: tint.night }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1500, 1500), new THREE.ShaderMaterial({
    uniforms: u, vertexShader: seaVert,
    fragmentShader: `varying vec3 w; uniform float t; uniform float s; uniform float f; uniform float nt;
      float h(vec2 p){ return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5); }
      float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      void main(){
        float d=length(w.xz); vec2 p=w.xz*vec2(.055,.16)+vec2(0.,-t*.7);
        float a=n(p)+.5*n(p*2.3+t*.2);
        vec3 c=vec3(.10,.60,.74);
        c=mix(c,vec3(.17,.70,.80),step(.72,a)); c=mix(c,vec3(.36,.83,.87),step(1.0,a));
        float foam=step(.985,fract(a*2.2))*step(.8,a);
        c=mix(c,vec3(1.),foam*(1.-smoothstep(60.,220.,d)));
        float side=abs(w.x)-18.5; float wake=step(side+n(vec2(w.z*.25-t*3.,w.x*.4))*4.,3.2)*step(0.,side)*step(-60.,w.z);
        float st=step(28.,w.z)*step(abs(w.x),16.+(w.z-28.)*.12)*step(.42,n(vec2(w.x*.35,w.z*.10-t*1.9)));
        c=mix(c,vec3(.93,1.,1.),f*max(wake,st*(1.-smoothstep(60.,260.,w.z))));
        c=mix(c,c*vec3(1.25,.72,.72)+vec3(.12,.05,0.),s); c=mix(c,mix(vec3(.80,.945,.975),vec3(1.,.72,.45),s),smoothstep(140.,620.,d));
        c=mix(c,mix(mix(vec3(.50,.33,.25),vec3(1.,.80,.52),smoothstep(.45,1.,dot(c,vec3(.33)))),vec3(1.,.80,.47),smoothstep(60.,420.,d)),nt);
        gl_FragColor=vec4(c,1.); }`,
  }))
  m.rotation.x = -Math.PI / 2
  m.position.y = -9
  scene.add(m)
  onUpdate((dt) => { u.t.value += dt })
}

function islands() {
  const put = (x, z, s, c, flat = 0.5) => {
    const g = new THREE.IcosahedronGeometry(s, 1)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const k = 1 + 0.22 * Math.sin(p.getX(i) * 0.31 + p.getZ(i) * 0.47 + s)
      p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * flat, p.getZ(i) * k)
    }
    g.computeVertexNormals()
    const m = new THREE.Mesh(g, toon(c, {}))
    m.position.set(x, -11, z)
    scene.add(m)
  }
  put(-190, -210, 60, '#8fcbb9', 0.7); put(-120, -260, 42, '#a6d8cd', 0.9)
  put(170, -250, 75, '#93cfc3', 0.55); put(240, -120, 46, '#7fc3a8', 0.8)
  put(-250, -30, 55, '#86c8b0', 0.6); put(150, 220, 70, '#9ad3c6', 0.6); put(-170, 200, 50, '#8accb6', 0.7)
}

function deck() {
  const S = 34
  const W = 32, L = 62
  const tex = canvasTex(W * S, L * S, (c, w, h) => {
    c.fillStyle = '#e9d3a7'; c.fillRect(0, 0, w, h)
    for (let i = 0; i < W * 2; i++) {
      c.fillStyle = ['#e9d3a7', '#e2c997', '#eedbb4', '#e5ce9e'][(i * 7) % 4]
      c.fillRect(i * S / 2, 0, S / 2, h)
      c.fillStyle = 'rgba(110,80,40,.35)'; c.fillRect(i * S / 2, 0, 1.5, h)
      for (let j = 0; j < 8; j++) c.fillRect(i * S / 2, ((i * 37 + j * 270) % h), S / 2, 1.5)
    }
    const X = (x) => (x + W / 2) * S, Z = (z) => (z + L / 2) * S
    // painted court
    c.fillStyle = '#2fb59a'; c.fillRect(X(-13), Z(-22), 26 * S, 44 * S)
    for (let i = 0; i < 8; i++) if (i % 2) { c.fillStyle = '#3bc2a5'; c.fillRect(X(-13), Z(-22 + i * 5.5), 26 * S, 5.5 * S) }
    // scuffs where the paint has worn through
    c.globalAlpha = 0.16; c.fillStyle = '#fff3d0'
    for (let i = 0; i < 150; i++) { const a = i * 2.399, r = Math.sqrt(i / 150); c.fillRect(X(Math.cos(a) * r * 12.5), Z(Math.sin(a) * r * 21.5), 6 + (i * 13) % 46, 3) }
    c.globalAlpha = 1
    c.strokeStyle = '#fff'; c.lineWidth = 0.13 * S
    c.strokeRect(X(-12.9), Z(-21.9), 25.8 * S, 43.8 * S)
    c.beginPath(); c.moveTo(X(-13), Z(0)); c.lineTo(X(13), Z(0)); c.stroke()
    c.beginPath(); c.arc(X(0), Z(0), 3.4 * S, 0, 7); c.stroke()
    for (const s of [-1, 1]) { c.beginPath(); c.arc(X(0), Z(22 * s), 7 * S, s < 0 ? 0 : Math.PI, s < 0 ? Math.PI : Math.PI * 2); c.stroke()
      c.fillStyle = '#fff'; c.beginPath(); c.arc(X(0), Z(16.4 * s), 0.16 * S, 0, 7); c.fill() }
    // the old loading stencil, half painted over by the pitch
    c.save(); c.translate(X(0), Z(0)); c.fillStyle = 'rgba(255,255,255,.3)'; c.font = `800 ${2.3 * S}px "Bricolage Grotesque Variable", sans-serif`
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CARS', 0, -9 * S); c.fillText('ONLY', 0, -6.6 * S); c.restore()
  })
  const top = new THREE.Mesh(new THREE.PlaneGeometry(W, L), toon('#ffffff', { map: tex }))
  top.rotation.x = -Math.PI / 2
  top.receiveShadow = true
  scene.add(top)
  const hull = mesh(box(W, 8, L + 26), '#f7fbfd', { outline: 0, cast: false }); hull.position.set(0, -4.05, -13); scene.add(hull)
  const band = mesh(box(W + 0.2, 2.2, L + 26.2), '#1c5fd1', { outline: 0, cast: false }); band.position.set(0, -6.6, -13); scene.add(band)

  // bulwarks: the ball rebounds off these, which is the whole trick of the ferry pitch
  const wall = (x, z, w, d) => {
    const a = mesh(box(w, 1.05, d), '#ffffff', { receive: true }); a.position.set(x, 0.525, z); scene.add(a)
    const cap = mesh(box(w + 0.12, 0.13, d + 0.12), '#e8352b'); cap.position.set(x, 1.11, z); scene.add(cap)
  }
  wall(-13.35, 0, 0.4, 45); wall(13.35, 0, 0.4, 45)
  for (const s of [-1, 1]) { wall(-8.1, 22.4 * s, 10.6, 0.4); wall(8.1, 22.4 * s, 10.6, 0.4) }
}

const nets = []
/** Push the net out where the ball hits; it springs back. */
export function hitNet(side, x, y) { for (const n of nets) if (n.s === side && n.main) { n.a = 1; n.t = 0; n.x = side < 0 ? -x : x; n.y = y - 1.15 } }
onUpdate((dt) => {
  for (const n of nets) {
    if (n.a < 0.004) continue
    n.t += dt; n.a *= Math.exp(-2.2 * dt)
    const p = n.m.geometry.attributes.position, k = n.a * Math.cos(n.t * 9) * 0.85
    for (let i = 0; i < p.count; i++) { const bx = n.base[i * 3], by = n.base[i * 3 + 1], d2 = (bx - n.x) ** 2 + (by - n.y) ** 2; p.setZ(i, k * Math.exp(-d2 * 0.9)) }
    p.needsUpdate = true
  }
})
function goals() {
  const net = canvasTex(128, 128, (c) => { c.clearRect(0, 0, 128, 128); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 3; for (let i = 0; i <= 128; i += 16) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 128); c.moveTo(0, i); c.lineTo(128, i); c.stroke() } })
  net.wrapS = net.wrapT = THREE.RepeatWrapping
  const nm = new THREE.MeshBasicMaterial({ map: net, transparent: true, side: THREE.DoubleSide, depthWrite: false })
  for (const s of [-1, 1]) {
    const g = new THREE.Group()
    const post = new THREE.CylinderGeometry(0.075, 0.075, PITCH.goalH, 10)
    for (const x of [-1, 1]) { const p = mesh(post, '#ffffff'); p.position.set(x * PITCH.goalHW, PITCH.goalH / 2, 0); g.add(p) }
    const bar = mesh(new THREE.CylinderGeometry(0.075, 0.075, PITCH.goalHW * 2 + 0.15, 10), '#ffffff'); bar.rotation.z = Math.PI / 2; bar.position.y = PITCH.goalH; g.add(bar)
    const pl = (w, h, x, y, z, ry, rx = 0) => { const ge = new THREE.PlaneGeometry(w, h, Math.round(w * 4), Math.round(h * 4)); const uv = ge.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w * 0.9, uv.getY(i) * h * 0.9); const m = new THREE.Mesh(ge, nm); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); g.add(m); nets.push({ m, s, base: ge.attributes.position.array.slice(), a: 0, x: 0, y: 0, main: z > 1 }) }
    pl(5, 2.3, 0, 1.15, 1.6, 0); pl(1.6, 2.3, -2.5, 1.15, 0.8, Math.PI / 2); pl(1.6, 2.3, 2.5, 1.15, 0.8, Math.PI / 2); pl(5, 1.6, 0, 2.3, 0.8, 0, Math.PI / 2)
    g.position.z = 22 * s
    if (s < 0) g.rotation.y = Math.PI
    scene.add(g)
  }
}

function ship() {
  const add = (m, x, y, z) => { m.position.set(x, y, z); scene.add(m); return m }
  const white = '#ffffff'
  // bridge tower behind the far goal
  add(mesh(box(30, 4.4, 12), white, { receive: true }), 0, 2.2, -33.5)
  add(mesh(box(24, 3.4, 10), white, { receive: true }), 0, 6.1, -34.5)
  add(mesh(box(28, 0.3, 11), '#e8352b'), 0, 4.5, -33)
  add(mesh(box(27, 2.6, 7), white), 0, 9.1, -35)
  add(mesh(box(29, 0.35, 8.2), '#1c5fd1'), 0, 10.55, -35)
  add(mesh(box(24, 1.25, 0.2), '#173a66', { outline: 0 }), 0, 9.3, -31.45)
  for (let i = -5; i <= 5; i++) add(mesh(box(0.22, 1.25, 0.12), white, { outline: 0 }), i * 2.2, 9.3, -31.3)
  const port = new THREE.CylinderGeometry(0.48, 0.48, 0.14, 20)
  for (let i = -5; i <= 5; i++) {
    const r = add(mesh(port, '#ffd21f'), i * 2.1, 6.2, -29.45); r.rotation.x = Math.PI / 2
    const g = add(mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.18, 20), '#2a75a8', { outline: 0 }), i * 2.1, 6.2, -29.43); g.rotation.x = Math.PI / 2
  }
  // funnel
  const f = add(mesh(new THREE.CylinderGeometry(2.1, 2.5, 7, 24), '#ffd21f'), 5.5, 14, -38); f.scale.z = 1.35
  const fb = add(mesh(new THREE.CylinderGeometry(2.24, 2.34, 1.7, 24), '#1c5fd1', { outline: 0 }), 5.5, 14.6, -38); fb.scale.z = 1.35
  add(mesh(new THREE.CylinderGeometry(0.16, 0.22, 13, 8), white), -6, 15, -36)
  // name board
  const name = canvasTex(1024, 128, (c) => { c.fillStyle = '#1c5fd1'; c.fillRect(0, 0, 1024, 128); c.fillStyle = '#fff'; c.font = '800 92px "Bricolage Grotesque Variable", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SECOND WIND', 512, 70) })
  add(new THREE.Mesh(new THREE.PlaneGeometry(9.6, 1.2), new THREE.MeshBasicMaterial({ map: name })), 0, 3.55, -27.45)
  // cargo along both sides: the forty crates the losers will unload
  const cols = ['#ff7a45', '#1c5fd1', '#ffd21f', '#f4f7f9', '#e8352b', '#27a58c']
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) {
    if (i % 4 === 2) continue
    const tall = (i * 5 + (s > 0 ? 2 : 0)) % 3 === 0
    const c = add(mesh(box(1.7, 1.6, 4), cols[(i * 5 + (s > 0 ? 1 : 3)) % 6], { receive: true }), s * 15, 0.8, -19 + i * 4.7)
    for (let k = -2; k <= 2; k++) { const rib = mesh(box(1.76, 1.35, 0.12), cols[(i * 5 + (s > 0 ? 1 : 3)) % 6], { outline: 0.006, cast: false }); rib.position.z = k * 0.8; c.add(rib) }
    if (tall) add(mesh(box(1.7, 1.6, 4), cols[(i * 3 + 2) % 6], { receive: true }), s * 15.05, 2.42, -19 + i * 4.7)
  }
  // stern rail + lifebuoys
  for (let x = -15; x <= 15; x += 2.5) add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 6), white), x, 0.6, 30)
  for (const y of [0.65, 1.2]) { const r = add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 30, 6), white), 0, y, 30); r.rotation.z = Math.PI / 2 }
  for (const x of [-9, 9]) for (const z of [-22.15]) { const t = add(mesh(new THREE.TorusGeometry(0.34, 0.1, 8, 20), '#ff7a45'), x, 0.56, z) ; t.castShadow = false }
}

function flagsLine() {
  const names = Object.keys(FLAGS)
  const items = []
  const line = (a, b, sag, n) => {
    const pts = []
    for (let i = 0; i <= n; i++) { const k = i / n; const p = a.clone().lerp(b, k); p.y -= Math.sin(k * Math.PI) * sag; pts.push(p) }
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#10213f' })))
    for (let i = 1; i < n; i++) {
      const nm = names[(i * 3 + n) % names.length]
      const t = canvasTex(64, 64, (c) => drawFlag(c, nm, 64))
      const g = new THREE.PlaneGeometry(0.95, 0.95); g.translate(0, -0.5, 0)
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide }))
      m.position.copy(pts[i]); m.lookAt(m.position.clone().add(new THREE.Vector3(0, 0, 1)))
      scene.add(m); items.push(m)
    }
  }
  for (const [x, z] of [[-14.2, -23.5], [14.2, -23.5], [-14.2, 25], [14.2, 25]]) { const p = mesh(new THREE.CylinderGeometry(0.1, 0.14, 9, 8), '#ffffff'); p.position.set(x, 4.5, z); scene.add(p) }
  const v = (x, y, z) => new THREE.Vector3(x, y, z)
  line(v(-14.2, 8.9, -23.5), v(14.2, 8.9, -23.5), 1.4, 17)
  line(v(-14.2, 8.9, 25), v(14.2, 8.9, 25), 1.4, 17)
  line(v(-14.2, 8.9, -23.5), v(-14.2, 8.9, 25), 2, 26)
  line(v(14.2, 8.9, -23.5), v(14.2, 8.9, 25), 2, 26)
  onUpdate(() => items.forEach((m, i) => { m.rotation.x = 0.35 * Math.sin(G.time * 3.1 + i * 0.7) + 0.2 }))
}

let bounce = 0
export const cheer = (v = 1) => { bounce = v }
onUpdate((dt) => { bounce = Math.max(0.12, bounce - dt * 0.3) })
function crowd(spots, shirts) {
  const n = spots.length
  const body = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.23, 0.75, 4, 8), toon('#ffffff', {}), n)
  const head = new THREE.InstancedMesh(new THREE.SphereGeometry(0.17, 10, 8), toon('#ffffff', {}), n)
  const hair = new THREE.InstancedMesh(new THREE.SphereGeometry(0.185, 10, 6, 0, 7, 0, 1.6), toon('#ffffff', {}), n)
  const C = new THREE.Color(), M = new THREE.Matrix4()
  const pick = (a, i) => C.set(a[(i * 7 + (i >> 2)) % a.length])
  spots.forEach((_, i) => {
    body.setColorAt(i, pick(shirts, i))
    head.setColorAt(i, pick(['#f0c49b', '#f8d3b0', '#eebb8f', '#f6d5b5'], i))
    hair.setColorAt(i, pick(['#2a2430', '#4a3328', '#1d2333', '#6b4a35', '#e8352b'], i))
  })
  for (const m of [body, head, hair]) { m.frustumCulled = false; scene.add(m) }
  onUpdate(() => {
    if (!body.parent.visible) return
    spots.forEach(([x, y, z], i) => {
      const j = Math.max(0, Math.sin(G.time * (6 + (i % 5) * 0.7) + i * 1.7)) * 0.42 * bounce
      M.makeTranslation(x, y + 0.72 + j, z); body.setMatrixAt(i, M)
      M.makeTranslation(x, y + 1.46 + j, z); head.setMatrixAt(i, M); hair.setMatrixAt(i, M)
    })
    for (const m of [body, head, hair]) m.instanceMatrix.needsUpdate = true
  })
}

function gulls() {
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.3, 0, 0, -0.3, 1.5, 0.35, 0, 0, 0, 0.3, 0, 0, -0.3, -1.5, 0.35, 0], 3))
  const mat = new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide })
  const birds = Array.from({ length: 9 }, () => { const m = new THREE.Mesh(g, mat); scene.add(m); return m })
  onUpdate(() => birds.forEach((b, i) => {
    const a = G.time * (0.12 + i * 0.008) + i * 1.9, r = 32 + i * 6
    b.position.set(Math.cos(a) * r, 15 + i * 1.6 + Math.sin(G.time + i), Math.sin(a) * r - 10)
    b.rotation.y = -a; b.scale.y = Math.sin(G.time * 5 + i * 2) * 1.2
  }))
}
