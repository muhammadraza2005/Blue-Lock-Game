// All effects and music are synthesised here: no samples, no licensed audio. Spoken lines are in voice.js.
let ctx, out, noiseBuf, musicBus, amb, gate, seaOn = true
let mode = 'off', stepN = 0, nextT = 0
export let muted = false
export function initAudio() {
  if (ctx) return ctx.resume()
  ctx = new AudioContext()
  const comp = ctx.createDynamicsCompressor(); comp.connect(ctx.destination)
  out = ctx.createGain(); out.gain.value = 0.8; out.connect(comp)
  musicBus = ctx.createGain(); musicBus.gain.value = 0.34; musicBus.connect(out)
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  // sea and crowd bed
  const n = ctx.createBufferSource(); n.buffer = noiseBuf; n.loop = true
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 520
  gate = ctx.createGain(); gate.gain.value = seaOn ? 1 : 0
  amb = ctx.createGain(); amb.gain.value = 0.05
  const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 0.13; lg.gain.value = 0.025; l.connect(lg).connect(amb.gain); l.start()
  n.connect(f).connect(amb).connect(gate).connect(out); n.start()
  nextT = ctx.currentTime + 0.1
  setInterval(tick, 40)
}
/** For the spoken lines. */
export const audio = () => ({ ctx, out })
/** Lower the music while somebody talks. */
export function duck(on) { musicBus.gain.setTargetAtTime(on ? 0.14 : 0.34, ctx.currentTime, on ? 0.06 : 0.35) }
/** Stop every sound while the game is paused. */
export function freeze(on) { if (ctx) on ? ctx.suspend() : ctx.resume() }
export function toggleMute() { muted = !muted; if (out) out.gain.value = muted ? 0 : 0.8; return muted }

function tone(f, { t = 0, d = 0.2, type = 'sine', v = 0.3, to, bus = out, a = 0.004 } = {}) {
  if (!ctx) return
  const T = ctx.currentTime + t, o = ctx.createOscillator(), g = ctx.createGain()
  o.type = type; o.frequency.setValueAtTime(f, T); if (to) o.frequency.exponentialRampToValueAtTime(to, T + d)
  g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(v, T + a); g.gain.exponentialRampToValueAtTime(0.0008, T + d)
  o.connect(g).connect(bus); o.start(T); o.stop(T + d + 0.02)
}
function noise({ t = 0, d = 0.2, f = 1200, q = 0.8, v = 0.3, type = 'bandpass', to, bus = out, a = 0.003 } = {}) {
  if (!ctx) return
  const T = ctx.currentTime + t, s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain()
  s.buffer = noiseBuf; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, T); if (to) b.frequency.exponentialRampToValueAtTime(to, T + d)
  g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(v, T + a); g.gain.exponentialRampToValueAtTime(0.0008, T + d)
  s.connect(b).connect(g).connect(bus); s.start(T, Math.random()); s.stop(T + d + 0.02)
}
/** The low rumble of the sea under every match. Mission 10 plays without it. */
export function sea(on) { seaOn = on; if (gate) gate.gain.value = on ? 1 : 0 }
let hushed = false
/** Hoshima plays in silence. Nobody shouts until ten o'clock. */
export function hush(v) { hushed = v; if (amb) amb.gain.value = v ? 0.012 : 0.05 }
export const sfx = {
  kick() { tone(170, { d: 0.16, to: 48, v: 0.8 }); noise({ d: 0.07, f: 2400, v: 0.4 }) },
  shot() { tone(210, { d: 0.32, to: 34, v: 1 }); noise({ d: 0.13, f: 1700, v: 0.7 }); noise({ t: 0.04, d: 0.5, f: 3200, to: 400, v: 0.25 }) },
  touch() { tone(120, { d: 0.12, to: 60, v: 0.5 }); noise({ d: 0.05, f: 900, v: 0.25 }) },
  dead() { tone(64, { d: 1.3, to: 30, v: 1 }); tone(1320, { t: 0.05, d: 1.7, v: 0.11 }); tone(1980, { t: 0.05, d: 1.3, v: 0.06 }); noise({ d: 0.05, f: 500, v: 0.4 }) },
  rail() { tone(520, { d: 0.5, type: 'triangle', v: 0.4 }); tone(787, { d: 0.35, type: 'square', v: 0.08 }); noise({ d: 0.05, f: 3400, v: 0.35 }) },
  post() { tone(880, { d: 0.9, type: 'triangle', v: 0.45 }); tone(1327, { d: 0.7, v: 0.25 }); tone(2213, { d: 0.4, v: 0.12 }) },
  net() { noise({ d: 0.4, f: 2600, to: 700, v: 0.45 }) },
  save() { tone(140, { d: 0.18, to: 60, v: 0.8 }); noise({ d: 0.1, f: 700, v: 0.6 }) },
  plant() { tone(98, { d: 0.16, to: 52, v: 0.9 }); tone(1568, { d: 0.22, v: 0.12 }) },
  /** Two claps from the pitch, or the same claps coming back off the wall. */
  clap(v = 1) { for (const t of [0, 0.17]) { noise({ t, d: 0.07, f: 1500, q: 0.6, v: 0.9 * v }); noise({ t, d: 0.18, f: 900, v: 0.25 * v }) } },
  /** A voice from one side. Oda's is short and sharp; an echo is lower, longer and softer. */
  call(pan = 0, echo = false) {
    if (!ctx) return
    const P = ctx.createStereoPanner(); P.pan.value = pan; P.connect(out)
    if (echo) { tone(430, { d: 0.42, type: 'sawtooth', v: 0.07, to: 330, bus: P, a: 0.05 }); tone(860, { d: 0.36, v: 0.05, to: 650, bus: P, a: 0.05 }) } else { tone(660, { d: 0.11, type: 'sawtooth', v: 0.24, to: 880, bus: P }); tone(990, { t: 0.02, d: 0.1, type: 'triangle', v: 0.2, bus: P }) }
  },
  crack() { noise({ d: 0.05, f: 2600, v: 0.9 }); noise({ t: 0.05, d: 0.04, f: 1500, v: 0.7 }); tone(75, { d: 0.6, to: 30, v: 0.9 }) },
  slide() { noise({ d: 0.45, f: 1400, to: 500, v: 0.32 }) },
  whistle(n = 1) { for (let i = 0; i < n; i++) { const d = i === n - 1 ? 0.7 : 0.22; tone(2350, { t: i * 0.32, d, type: 'square', v: 0.07 }); tone(2480, { t: i * 0.32, d, type: 'square', v: 0.07 }) } },
  cut() { noise({ d: 0.16, f: 700, to: 4200, v: 0.24 }) },
  slam() { tone(95, { d: 0.3, to: 36, v: 0.9 }); noise({ d: 0.12, f: 380, v: 0.6 }) },
  talk(p = 1) { tone(250 * p, { d: 0.045, type: 'triangle', v: 0.07 }) },
  coin() { tone(1760, { d: 0.5, v: 0.13 }); tone(2637, { t: 0.03, d: 0.6, v: 0.1 }) },
  ui() { tone(620, { d: 0.07, type: 'triangle', v: 0.2, to: 830 }) },
  fail() { tone(260, { d: 0.5, type: 'sawtooth', v: 0.14, to: 85 }) },
  heart() { tone(62, { d: 0.16, to: 42, v: 0.8 }); tone(56, { t: 0.19, d: 0.18, to: 38, v: 0.6 }) },
  bell(n = 3) { for (let i = 0; i < n; i++) for (const [f, v] of [[392, 0.4], [784, 0.16], [1046, 0.1], [1567, 0.05]]) tone(f, { t: i * 0.8, d: 2.4, v }) },
  roar(v = 1) { if (hushed) return; noise({ d: 2.4, f: 850, q: 0.5, v: 0.55 * v, a: 0.18 }); noise({ d: 2, f: 1700, q: 0.7, v: 0.26 * v, a: 0.28 }) },
  /** One footstep on concrete, from one side. */
  step(pan = 0) { if (!ctx) return; const P = ctx.createStereoPanner(); P.pan.value = pan; P.connect(out); tone(150, { d: 0.07, to: 80, v: 0.5, bus: P }); tone(900, { d: 0.03, type: 'square', v: 0.04, bus: P }) },
  rain(v = 1) { noise({ d: 2.6, f: 1900, q: 0.3, v: 0.09 * v, a: 0.7 }) },
  horn() { for (const f of [110, 138.6, 165]) tone(f, { d: 1.9, type: 'sawtooth', v: 0.13, a: 0.09 }) },
}

// ---------- music: a small step sequencer ----------
export function music(m) { if (m !== mode) { mode = m; stepN = 0 } }
const hz = (n) => 440 * 2 ** ((n - 69) / 12)
const SONG = {
  title: { bpm: 96, bass: [45, 0, 0, 45, 0, 0, 41, 0, 41, 0, 0, 0, 43, 0, 43, 0], lead: [69, 0, 0, 72, 0, 76, 0, 0, 74, 0, 72, 0, 67, 0, 0, 0], hat: 2, kick: [0, 8], snare: [], pad: 1 },
  talk: { bpm: 104, bass: [45, 0, 0, 0, 0, 0, 45, 0, 43, 0, 0, 0, 0, 0, 40, 0], lead: [], hat: 4, kick: [0, 10], snare: [], pad: 1 },
  match: { bpm: 158, bass: [45, 45, 57, 45, 45, 57, 45, 48, 41, 41, 53, 41, 43, 43, 55, 47], lead: [76, 0, 0, 74, 0, 0, 72, 0, 69, 0, 72, 0, 74, 0, 71, 0], hat: 1, kick: [0, 3, 6, 8, 11], snare: [4, 12] },
  clash: { bpm: 158, bass: [45, 0, 45, 45, 0, 45, 0, 46, 45, 0, 45, 45, 0, 46, 0, 44], lead: [], hat: 2, kick: [0, 6, 8, 14], snare: [4, 12] },
  drums: { bpm: 126, bass: [], lead: [81, 0, 0, 79, 0, 76, 0, 0, 74, 0, 76, 0, 79, 0, 0, 0], hat: 0, kick: [0, 3, 4, 8, 11, 12, 14], snare: [6, 15] },
  hush: { bpm: 66, bass: [], lead: [81, 0, 0, 0, 0, 0, 0, 0, 76, 0, 0, 0, 0, 0, 0, 0], hat: 0, kick: [], snare: [], pad: 1 },
  storm: { bpm: 164, bass: [45, 45, 57, 45, 48, 48, 60, 48, 43, 43, 55, 43, 41, 41, 53, 52], lead: [81, 0, 0, 79, 0, 76, 0, 0, 84, 0, 83, 0, 79, 0, 76, 0], hat: 1, kick: [0, 3, 6, 8, 11, 14], snare: [4, 12, 15] },
  wind: { bpm: 58, bass: [33, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], lead: [], hat: 0, kick: [], snare: [], pad: 0 },
  tense: { bpm: 80, bass: [33, 0, 0, 0, 0, 0, 0, 0, 34, 0, 0, 0, 0, 0, 0, 0], lead: [], hat: 0, kick: [], snare: [], pad: 1 },
  awake: { bpm: 172, bass: [45, 57, 45, 57, 48, 60, 48, 60, 50, 62, 50, 62, 52, 64, 55, 67], lead: [81, 0, 79, 81, 0, 84, 0, 0, 86, 0, 84, 81, 0, 79, 0, 76], hat: 1, kick: [0, 2, 4, 6, 8, 10, 12, 14], snare: [4, 12] },
}
function tick() {
  if (!ctx) return
  const s = SONG[mode]
  if (!s) { nextT = ctx.currentTime + 0.05; return }
  if (nextT < ctx.currentTime) nextT = ctx.currentTime + 0.02
  while (nextT < ctx.currentTime + 0.12) {
    const i = stepN % 16, t = nextT - ctx.currentTime, b = musicBus, L = 60 / s.bpm / 4
    if (s.bass[i]) { tone(hz(s.bass[i]), { t, d: L * 1.8, type: 'sawtooth', v: 0.17, bus: b }); tone(hz(s.bass[i] - 12), { t, d: L * 1.8, v: 0.4, bus: b }) }
    if (s.lead[i] && (stepN % 64) >= (mode === 'title' ? 0 : 32)) { tone(hz(s.lead[i]), { t, d: L * 3, type: 'square', v: 0.1, bus: b }); tone(hz(s.lead[i]) * 1.005, { t, d: L * 3, type: 'triangle', v: 0.2, bus: b }) }
    if (s.pad && i === 0) for (const n of stepN % 32 ? [53, 57, 60] : [57, 60, 64]) tone(hz(n), { t, d: L * 17, type: 'triangle', v: 0.12, bus: b, a: L * 3 })
    if (s.kick.includes(i)) tone(145, { t, d: 0.17, to: 42, v: 0.9, bus: b })
    if (s.snare.includes(i)) { noise({ t, d: 0.15, f: 1900, v: 0.55, bus: b }); tone(210, { t, d: 0.08, v: 0.3, bus: b }) }
    if (s.hat && i % s.hat === 0) noise({ t, d: 0.035, f: 8500, v: i % 4 === 2 ? 0.24 : 0.11, type: 'highpass', bus: b })
    nextT += L; stepN++
  }
}
