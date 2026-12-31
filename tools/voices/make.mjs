import fs from 'fs'
import { Mp3Encoder } from '@breezystack/lamejs'
import { load, shift, pitch } from './kit.mjs'
import { CAST } from './cast.mjs'
import { id } from './id.mjs'
const R = { Oda:'Ohdah', Toma:'Tohmah', Riku:'Reekoo', Hayate:'Hahyahteh', Minato:'Meenahtoh', Wataru:'Wahtahroo', Sumi:'Soomee', Yui:'Yooee', Renji:'Renjee', Tetsuo:'Tetsoooh', Akerai:'Ahkehrye', Kamome:'Kahmohmeh', Tetsuura:'Tetsoorah', Tatejima:'Tahtehjeemah', Nagihama:'Nahgheehahmah', Iwasaki:'Eewahsahkee', Hoshima:'Hohsheemah', Tomi:'Tohmee' }
const RX = new RegExp('\\b(' + Object.keys(R).join('|') + ')\\b', 'gi'), cap = (s) => s[0].toUpperCase() + s.slice(1).toLowerCase()
const [, , part = '0', of = '1', only] = process.argv, OUT = only ? 'sample/' : 'out/'; fs.mkdirSync(OUT, { recursive: true })
let L = JSON.parse(fs.readFileSync('lines.json')); const ids = new Set(L.map((l) => id(l.who, l.text))); if (ids.size !== L.length) throw Error('two lines share a name')
if (only) { const seen = {}; L = L.filter((l) => l.text.length > 35 && l.text.length < 95 && (seen[l.who] = (seen[l.who] || 0) + 1) <= +only) }
L = L.filter((l, i) => i % of == part && (only || !fs.existsSync(OUT + id(l.who, l.text) + '.json')))
const t = await load()
for (const l of L) {
  const c = CAST[l.who], hush = /^\(whispers\)/.test(l.text), loud = l.kind === 'shout' || /^(shout|angry|joy)$/.test(l.mood) && /!/.test(l.text), low = /^(hurt|sad|cry|tense|shock)$/.test(l.mood)
  let say = l.text.replace(/\(.*?\)\s*/g, '').replace(/\.\.\.\s*$/, '.').replace(RX, (m) => R[cap(m)]).replace(/\b[A-Z]{3,}\b/g, cap)
  const sp = c.sp * (loud ? 1.03 : low ? 0.95 : 1) / c.up
  // the small model sometimes returns broken numbers. A slightly different speed gets past it
  let r, tries = 0; do r = await t.generate(tries > 5 ? say.replace(/[.!?]\s*$/, ',') : say, { voice: c.v, speed: sp * [1, 1.02, 0.98, 1.04, 0.96, 1.06, 1, 0.97, 1.03, 0.93][tries] }); while (r.audio.some(Number.isNaN) && ++tries < 10)
  if (tries === 10) { console.log('FAILED', l.who, l.text); continue }
  let a = shift(r.audio, c.up * (loud ? 1.03 : 1))
  // cut the silence at both ends, then bring every line to the same loudness
  const W = 240, e = []; for (let i = 0; i + W <= a.length; i += W) { let s = 0; for (let j = 0; j < W; j++) s += a[i + j] ** 2; e.push(Math.sqrt(s / W)) }
  const top = Math.max(...e), on = (x) => x > top * 0.035; let s = e.findIndex(on), z = e.length - 1 - [...e].reverse().findIndex(on); s = Math.max(0, s - 3); z = Math.min(e.length, z + 9); a = a.slice(s * W, z * W)
  const v = e.filter((x) => x > top * 0.15), rms = Math.sqrt(v.reduce((p, x) => p + x * x, 0) / v.length), g = Math.min((hush ? 0.055 : loud ? 0.16 : 0.12) / rms, 6), pcm = new Int16Array(a.length)
  for (let i = 0; i < a.length; i++) { const f = Math.min(1, i / 120, (a.length - i) / 1200); pcm[i] = Math.tanh(a[i] * g * f) * 32000 }
  const m = new Mp3Encoder(1, 24000, 48), b = []; for (let i = 0; i < pcm.length; i += 1152) { const x = m.encodeBuffer(pcm.subarray(i, i + 1152)); if (x.length) b.push(Buffer.from(x)) } b.push(Buffer.from(m.flush()))
  const n = id(l.who, l.text); fs.writeFileSync(OUT + n + '.mp3', Buffer.concat(b)); const info = { who: l.who, f: l.f, text: l.text, d: +(a.length / 24000).toFixed(2), hz: pitch(a), cps: +(l.text.length / (a.length / 24000)).toFixed(1) }; fs.writeFileSync(OUT + n + '.json', JSON.stringify(info)); if (only) console.log(info.who.padEnd(8), info.hz + 'Hz', info.d + 's', info.cps, l.text.slice(0, 50))
}
console.log('done', L.length)
