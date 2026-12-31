// Cel shading: three hard light bands plus an ink outline made from a pushed-out back face.
import * as THREE from 'three'

const ramp = new THREE.DataTexture(new Uint8Array([150, 205, 255]), 3, 1, THREE.RedFormat)
ramp.minFilter = ramp.magFilter = THREE.NearestFilter
ramp.needsUpdate = true

const cache = new Map()
export function toon(color, extra) {
  if (extra) return new THREE.MeshToonMaterial({ color, gradientMap: ramp, ...extra })
  if (!cache.has(color)) cache.set(color, new THREE.MeshToonMaterial({ color, gradientMap: ramp }))
  return cache.get(color)
}

const inks = new Map()
function ink(w) {
  if (!inks.has(w)) inks.set(w, new THREE.ShaderMaterial({
    side: THREE.BackSide,
    fog: true, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), w: { value: w } },
    vertexShader: `uniform float w; varying float fd; void main(){ vec4 p = modelViewMatrix*vec4(position,1.);
      vec3 n = normalize(normalMatrix*normal); float d = clamp(-p.z*.11,.35,3.2); p.xyz += n*w*d; fd = -p.z; gl_Position = projectionMatrix*p; }`,
    fragmentShader: `varying float fd; uniform vec3 fogColor; uniform float fogNear; uniform float fogFar;
      void main(){ gl_FragColor = vec4(.062,.13,.25,1.);
        #ifdef USE_FOG
        gl_FragColor.rgb = mix(gl_FragColor.rgb, pow(fogColor, vec3(.4545)), smoothstep(fogNear, fogFar, fd));
        #endif
      }`,
  }))
  return inks.get(w)
}

export function mesh(geo, color, { outline = 0.012, cast = true, receive = false, mat } = {}) {
  const m = new THREE.Mesh(geo, mat || toon(color))
  m.castShadow = cast
  m.receiveShadow = receive
  if (outline) m.add(new THREE.Mesh(geo, ink(outline)))
  return m
}

export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}
