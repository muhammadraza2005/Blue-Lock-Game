import { KokoroTTS } from 'kokoro-js'
import { env } from '@huggingface/transformers'
import path from 'path'
env.allowRemoteModels = false; env.allowLocalModels = true; env.localModelPath = path.resolve('.') + path.sep // the model lives in ./m
export const load = () => KokoroTTS.from_pretrained('m', { dtype: 'fp16', device: 'cpu' })
/** Make a voice younger: play it faster, which raises the pitch and the size of the throat together. */
export function shift(a, k) { const n = Math.floor(a.length / k), o = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i * k, j = x | 0, f = x - j; o[i] = a[j] * (1 - f) + (a[j + 1] || 0) * f } return o }
export function pitch(a, sr = 24000) { // middle pitch of the voiced parts
  const w = 1024, v = []; for (let s = 0; s + w * 2 < a.length; s += 1200) { let e = 0; for (let i = 0; i < w; i++) e += a[s + i] ** 2; if (e / w < 0.0009) continue; let b = 0, bl = 0; for (let l = 55; l < 340; l++) { let c = 0, e2 = 0; for (let i = 0; i < w; i += 2) { c += a[s + i] * a[s + i + l]; e2 += a[s + i + l] ** 2 } const r = c / Math.sqrt((e / 2) * e2 + 1e-9); if (r > b + 0.02) { b = r; bl = l } } if (b > 0.6) v.push(sr / bl) } v.sort((x, y) => x - y); return Math.round(v[v.length >> 1] || 0) }
