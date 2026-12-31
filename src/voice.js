// Spoken lines. Each one is a small sound file in public/voice, named after the speaker and the words.
// A line without a file falls back to the short beeps, so new dialogue still works before it is recorded.
import { audio, duck } from './audio.js'
import FILES from './voices.json'

/** The same name the recording script gives a line. */
export const voiceId = (who, text) => { let h = 2166136261; for (const c of `${who}|${text}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0).toString(36) }
const clips = new Map()
let current = null
/** Fetch what is said in one mission. Resolves when everything is here, or after a short wait on a slow line. */
export function loadVoices(m) {
  const { ctx } = audio(), ids = FILES[m + 1] || [], todo = ids.filter((i) => !clips.has(i))
  for (const k of clips.keys()) if (!ids.includes(k)) clips.delete(k)
  const next = async () => {
    for (let i; (i = todo.shift());) {
      try { const r = await fetch(`${import.meta.env.BASE_URL}voice/${i}.mp3`); if (r.ok) clips.set(i, await ctx.decodeAudioData(await r.arrayBuffer())) } catch { /* no voice for this line, so it beeps */ }
    }
  }
  return Promise.race([Promise.all(Array.from({ length: 8 }, next)), new Promise((res) => setTimeout(res, 3000))])
}
export function stopVoice() { if (!current) return; const c = current; current = null; c.g.gain.setTargetAtTime(0, audio().ctx.currentTime, 0.02); c.s.stop(audio().ctx.currentTime + 0.1); duck(false) }
/**
 * Say a line. Returns its length in seconds, or 0 when there is no recording.
 * pan: which side it comes from. far: an echo or somebody in the distance, 0 to 1. think: Jun's thoughts, a little softer.
 * over: do not cut off whoever is already talking.
 */
export function speak(who, text, { pan = 0, far = 0, think = false, over = false } = {}) {
  if (!over) stopVoice()
  const { ctx, out } = audio(), buffer = clips.get(voiceId(who, text)); if (!buffer) { if (import.meta.env.DEV && /[a-z]/i.test(text)) (window.__novoice ||= new Set()).add(`${who}|${text}`); return 0 }
  const s = ctx.createBufferSource(), g = ctx.createGain(), P = ctx.createStereoPanner(), f = ctx.createBiquadFilter()
  s.buffer = buffer; g.gain.value = (think ? 1.15 : 1.4) * (1 - far * 0.6); P.pan.value = pan; f.type = 'lowpass'; f.frequency.value = far ? 2600 - far * 1500 : 12000
  if (far) s.playbackRate.value = 1 - far * 0.08
  s.connect(f).connect(g).connect(P).connect(out); s.start()
  if (!over) { const me = (current = { s, g }); duck(true); s.onended = () => { if (current === me) { current = null; duck(false) } } }
  if (import.meta.env.DEV) (window.__said ||= []).push(`${who}|${text}`)
  return buffer.duration
}
