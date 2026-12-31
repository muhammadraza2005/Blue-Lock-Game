// Cutscene palette: blues become cream and yellow, greens become a light warm grass.
// Skin, kits, reds and ink lines are left alone.
const GRASS = [[134, 134, 58], [205, 214, 128], [246, 244, 205]]
const SKY = [[190, 132, 46], [255, 214, 92], [255, 249, 226]]
const mix = (ramp, l) => { const k = Math.min(Math.max((l - 0.15) / 0.75, 0), 1) * 2, i = k < 1 ? 0 : 1, f = k - i; return [0, 1, 2].map((c) => ramp[i][c] + (ramp[i + 1][c] - ramp[i][c]) * f) }
// one entry per brightness step, so recolouring a whole frame is only a lookup
const LUT = [GRASS, SKY].map((r) => Array.from({ length: 256 }, (_, i) => mix(r, i / 255)))

function ramp(r, g, b) {
  const hi = Math.max(r, g, b), lo = Math.min(r, g, b), l = 0.3 * r + 0.59 * g + 0.11 * b
  if (l < 46 || hi - lo < 9 || (hi === r && b <= g)) return null // ink, greys, warm colours
  if (hi === r) return b > g && r - g < 40 ? LUT[1][l | 0] : null
  if (hi === g) { const hue = 120 + 60 * (b - r) / (hi - lo); return hue < 78 ? null : LUT[hue < 174 ? 0 : 1][l | 0] }
  return LUT[1][l | 0]
}
export function warmCanvas(ctx, w, h) {
  const im = ctx.getImageData(0, 0, w, h), d = im.data
  for (let i = 0; i < d.length; i += 4) { const c = ramp(d[i], d[i + 1], d[i + 2]); if (c) { d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2] } }
  ctx.putImageData(im, 0, 0)
}
export const warmSvg = (s) => s.replace(/#[0-9a-f]{6}\b/gi, (x) => { const c = ramp(...[1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16))); return c ? '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('') : x })
