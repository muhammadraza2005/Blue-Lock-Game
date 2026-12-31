// Original 2D cast, drawn as one hand-built SVG rig (face, hair, body, hands, boots, poses).
// The same drawings are used in the cutscenes and as the players on the pitch.
const INK = '#141c33'
const LW = 3.8
let uid = 0

const GUL = { kit: '#ffd21f', kitD: '#e2a800', trim: INK, shorts: '#ffffff', shortsD: '#c9d7e4', sock: '#ffd21f', sockD: '#e2a800', boot: '#1c5fd1', bootD: '#143f94' }
const IRQ = { kit: '#e8352b', kitD: '#ab1c1e', trim: '#ffffff', shorts: '#1a2647', shortsD: '#0d1530', sock: '#e8352b', sockD: '#ab1c1e', boot: '#ffffff', bootD: '#b7c6d6' }
const S1 = { skin: '#f8d3b0', shade: '#e0a27c' }, S2 = { skin: '#f3c39a', shade: '#d9956b' }, S3 = { skin: '#eebb8f', shade: '#cf8d62' }

export const CAST = {
  jun: { ...GUL, ...S2, name: 'Jun Akerai', bg: '#ffd21f', dot: '#ffb800', flag: 'G', hair: '#8a4f2d', hairD: '#62331c', eye: '#e8a42c', eyeD: '#85480a', num: 12, oneGlove: true },
  oda: { ...GUL, ...S1, name: 'Oda Natsuki', bg: '#7ed3c0', dot: '#5cc0aa', flag: 'K', hair: '#2f3b63', hairD: '#1c2442', hl: '#5d74ab', eye: '#3fbf8f', eyeD: '#12604a', num: 7, wide: 0.92, slim: 0.92 },
  toma: { ...IRQ, ...S1, name: 'Toma Kagari', bg: '#e8352b', dot: '#c9241b', flag: 'U', hair: '#2a2430', hairD: '#17131c', hl: '#5b4c66', eye: '#d8543f', eyeD: '#6b1517', num: 9 },
  gou: { ...S3, name: 'Gou Iwase', kit: '#ff8a3c', kitD: '#d65f14', trim: '#ffffff', shorts: '#1a2647', shortsD: '#0d1530', sock: '#ff8a3c', sockD: '#d65f14', boot: '#1a2647', bootD: '#0b1228', bg: '#ff8a3c', dot: '#ee7220', flag: 'O', hair: '#4a3328', hairD: '#2c1c15', hl: '#7c5a47', eye: '#8a6a4a', eyeD: '#3a2413', num: 1, gloves: true, wide: 1.2, slim: 1.2 },
  shiomi: { ...S2, name: 'Captain Shiomi', kit: '#ffffff', kitD: '#c6d5e3', trim: INK, shorts: INK, shortsD: '#090e1d', sock: INK, sockD: '#090e1d', boot: '#20294a', bootD: '#090e1d', bg: '#1c5fd1', dot: '#164eb0', flag: 'P', hair: '#e4eaf0', hairD: '#a9b8c7', eye: '#4a90cf', eyeD: '#1a4775', slim: 0.94 },
}
const mate = (o) => ({ name: '', bg: '#bfeaf7', dot: '#9fd9ea', flag: 'G', eye: '#8a6a4a', eyeD: '#3a2413', ...o })
Object.assign(CAST, {
  gulA: mate({ ...GUL, ...S1, num: 4, style: 'part', hair: '#262c3f', hairD: '#151a29', hl: '#4c5878' }),
  gulB: mate({ ...GUL, ...S3, num: 5, style: 'spike', hair: '#a06a3a', hairD: '#6f4521', hl: '#cf9a62' }),
  gulK: mate({ ...GUL, ...S2, kit: '#7ed3c0', kitD: '#49a893', shorts: '#1a2647', shortsD: '#0d1530', sock: '#7ed3c0', sockD: '#49a893', num: 1, gloves: true, style: 'bowl', hair: '#33272a', hairD: '#1c1416', hl: '#61494b' }),
  irqA: mate({ ...IRQ, ...S3, num: 3, wide: 1.1, slim: 1.1, style: 'spike', hair: '#23232e', hairD: '#12121a', hl: '#4b4b60' }),
  irqB: mate({ ...IRQ, ...S2, num: 6, wide: 1.05, slim: 1.05, style: 'part', hair: '#54392c', hairD: '#33211a', hl: '#80604f' }),
  irqC: mate({ ...IRQ, ...S1, num: 8, style: 'bowl', hair: '#8c5c38', hairD: '#5f3b20', hl: '#b98a5f' }),
})

const MOOD = {
  calm: { open: 1, iris: 1, brow: [0, 0], mouth: 'flat' },
  think: { open: 0.72, iris: 1, brow: [3, 4], mouth: 'flat' },
  shock: { open: 1.28, iris: 0.62, brow: [-13, -8], mouth: 'open' },
  fire: { open: 0.82, iris: 0.92, brow: [11, -5], mouth: 'grit', glow: true },
  grin: { open: 0.86, iris: 1, brow: [-3, -7], mouth: 'grin' },
  smirk: { open: 0.62, iris: 1, brow: [0, -5], mouth: 'smirk' },
  shout: { open: 1.02, iris: 0.78, brow: [16, -9], mouth: 'shout', glow: true },
  snap: { open: 0.92, iris: 0.86, brow: [13, -4], mouth: 'snap' },
  low: { open: 0.6, iris: 1, brow: [-8, 7], mouth: 'low' },
}

const MOUTH = {
  shout: `<path d="M166 272 Q200 262 236 268 Q238 316 204 322 Q170 318 166 272Z" fill="#7a2230" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/><path d="M171 273 Q200 265 231 270 L228 281 Q200 275 174 284Z" fill="#fff"/><path d="M182 312 Q202 294 224 308 Q214 318 204 318 Q191 317 182 312Z" fill="#ee7d78"/>`,
  snap: `<path d="M172 278 Q196 268 230 274 Q226 306 200 306 Q178 304 172 278Z" fill="#7a2230" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M177 279 Q198 272 225 276 L222 284 Q198 280 180 287Z" fill="#fff"/>`,
  flat: `<path d="M184 288 Q200 292 217 287" class="ln" stroke-width="4"/>`,
  low: `<path d="M185 292 Q200 284 216 292" class="ln" stroke-width="4"/>`,
  smirk: `<path d="M182 289 Q204 296 226 277" class="ln" stroke-width="4.5"/><path d="M225 270 Q231 276 228 283" class="ln" stroke-width="3"/>`,
  open: `<path d="M188 281 Q202 274 214 281 Q218 303 201 305 Q185 303 188 281Z" fill="#7a2230" stroke="${INK}" stroke-width="3.5"/><path d="M191 296 Q201 289 211 296 Q206 303 201 303 Q195 303 191 296Z" fill="#ee7d78"/>`,
  grit: `<path d="M178 281 Q200 289 224 278 Q223 298 203 300 Q183 300 178 281Z" fill="#fff" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/><path d="M181 290 Q202 296 221 288" class="ln" stroke-width="2.4"/>`,
  grin: `<path d="M173 276 Q200 287 230 273 Q226 306 201 307 Q178 305 173 276Z" fill="#7a2230" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/><path d="M177 279 Q200 289 226 276 L223 285 Q201 296 180 288Z" fill="#fff"/><path d="M187 299 Q201 290 216 298 Q209 305 201 305 Q193 304 187 299Z" fill="#ee7d78"/>`,
}


const p = (d, f, w = LW) => `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`
const flat = (d, f, o = 1) => `<path d="${d}" fill="${f}" opacity="${o}"/>`
const ln = (d, w = 3, o = 1) => `<path d="${d}" class="ln" stroke-width="${w}" opacity="${o}"/>`

// ---------- hair, drawn lock by lock ----------
/** One tapering lock: root edge a-b, tip t, sideways bend. The root is left open so it melts into the hair mass. */
const lock = ([ax, ay, bx, by, tx, ty, k = 0], f) => {
  const d = `M${ax} ${ay} Q${(ax + tx) / 2 + k} ${(ay + ty) / 2} ${tx} ${ty} Q${(bx + tx) / 2 + k * 0.6} ${(by + ty) / 2} ${bx} ${by}`
  return `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>`
}
const locks = (a, f) => a.map((l) => lock(l, f)).join('')
const cap = (c) => p('M114 196 Q100 122 146 86 Q200 56 256 86 Q302 122 286 196 L272 146 Q200 112 128 146Z', c.hair, 3.6)
const shine = (c) => flat('M134 128 L146 106 L152 116 L168 94 L174 106 L192 86 L198 98 L216 87 L220 100 L238 96 L240 110 L258 110 L264 128 Q240 112 200 110 Q160 112 134 128Z', c.hl || '#b87345', 0.75)
const strands = (d, c) => `<path d="${d}" fill="none" stroke="${c.hairD}" stroke-width="3" stroke-linecap="round"/>`

const STYLE = {
  spike: {
    back: (c) => locks([[120, 200, 118, 150, 84, 176, -4], [118, 160, 126, 110, 82, 120, -4], [128, 124, 158, 84, 112, 68, -6], [150, 96, 190, 72, 160, 34, -6], [186, 80, 222, 76, 218, 28, 4], [216, 80, 254, 96, 266, 44, 6], [248, 96, 276, 128, 306, 84, 4], [272, 122, 284, 164, 322, 138, 2], [280, 160, 280, 206, 314, 192, 0]], c.hairD),
    front: (c) => cap(c) + locks([[122, 170, 142, 126, 128, 214, -6], [138, 136, 168, 122, 150, 190, -6], [164, 128, 198, 120, 186, 184, -6], [196, 122, 228, 124, 226, 186, 6], [226, 126, 258, 136, 252, 192, 6], [254, 134, 280, 170, 274, 216, 4]], c.hair) + shine(c),
    shade: 'M112 150 H288 V204 L252 204 L240 178 L226 200 L206 172 L186 198 L170 176 L150 204 H112Z',
  },
  part: {
    back: (c) => p('M116 236 Q90 160 118 108 Q154 58 206 60 Q264 60 288 112 Q308 166 284 236Z', c.hairD, 3.6),
    front: (c) => cap(c) + locks([[172, 92, 210, 120, 118, 226, -26], [168, 100, 206, 122, 146, 192, -18], [176, 104, 210, 118, 178, 178, -8], [196, 100, 226, 112, 262, 194, 22], [204, 92, 250, 100, 284, 224, 26]], c.hair) + shine(c),
    shade: 'M112 150 H288 V218 Q262 170 214 140 Q176 176 146 208 L112 230Z',
  },
  bowl: {
    back: (c) => p('M112 250 Q86 160 118 106 Q154 56 204 58 Q262 58 290 108 Q312 164 288 250Z', c.hairD, 3.6),
    front: (c) => cap(c) + locks([[116, 160, 136, 128, 118, 248, -8], [130, 136, 160, 124, 144, 198, -4], [154, 128, 186, 120, 172, 200, -2], [180, 122, 214, 120, 200, 202, 0], [208, 120, 242, 124, 228, 200, 2], [236, 124, 268, 136, 256, 198, 4], [264, 128, 284, 160, 282, 248, 8]], c.hair) + shine(c),
    shade: 'M112 150 H288 V216 Q200 200 112 216Z',
  },
}

const HAIR = {
  jun: {
    back: (c) => p('M122 250 Q98 244 84 222 Q100 224 106 216 Q80 198 70 164 Q88 178 102 172 Q84 138 96 100 Q106 122 122 122 Q124 78 164 48 Q162 72 176 80 Q206 40 262 44 Q240 56 240 72 Q288 72 322 112 Q300 108 292 116 Q322 142 326 186 Q310 170 298 176 Q312 212 296 246 Q290 232 278 236 L276 256Z', c.hairD),
    front: (c) => p('M118 218 L112 176 L122 134 Q148 92 204 90 Q262 94 280 138 L288 178 L281 220 L270 196 L268 172 L256 200 L246 166 L230 204 L214 164 L206 178 L186 214 L180 168 L160 208 L152 172 L138 200 L132 184 Z', c.hair)
      + p('M206 92 Q230 104 236 138 Q238 170 226 204 Q222 172 207 152 Q196 128 206 92Z', '#ffe9b0', 4)
      + flat('M134 146 Q152 112 190 106 Q162 126 152 154 L146 146 L142 160Z', '#b87345') + flat('M250 118 Q268 132 272 160 L262 146 L258 158Z', '#b87345'),
    shade: 'M118 160 H282 V208 L270 212 L256 216 L246 182 L230 222 L214 182 L186 230 L180 186 L160 224 L152 188 L138 214 L118 210Z',
  },
  oda: {
    // choppy bob, short spiky tail tied up high, deck goggles
    back: (c) => locks([[180, 78, 214, 92, 118, 18, -22], [196, 72, 232, 88, 168, -8, -16], [206, 74, 246, 92, 226, -6, 4], [218, 80, 258, 104, 282, 20, 14]], c.hairD) + locks([[118, 140, 138, 230, 88, 258, -10], [120, 200, 150, 250, 112, 288, -6], [262, 230, 284, 140, 314, 256, 10], [250, 250, 282, 200, 290, 288, 6]], c.hairD) + p('M116 226 Q92 160 118 110 Q152 62 204 62 Q262 62 286 112 Q306 162 284 226Z', c.hairD, 3.6),
    front: (c) => cap(c) + locks([[118, 160, 136, 132, 112, 268, -10], [128, 142, 156, 126, 136, 206, -8], [150, 132, 186, 120, 158, 200, -10], [178, 124, 214, 120, 196, 186, -8], [206, 120, 244, 126, 246, 204, 12], [236, 126, 266, 138, 262, 198, 4], [264, 132, 284, 160, 292, 264, 10]], c.hair) + shine(c)
      + p('M112 132 Q200 76 288 130 L289 144 Q200 92 112 147Z', '#1c5fd1', 3.4)
      + p('M140 114 Q164 88 194 98 Q200 122 184 136 Q152 144 140 114Z', '#a6ecf5', 5) + p('M206 98 Q236 88 260 112 Q250 142 218 136 Q200 122 206 98Z', '#a6ecf5', 5)
      + flat('M152 112 Q164 100 178 101 L162 129Z M216 103 Q230 99 242 106 L226 130Z', '#fff', 0.85),
    shade: 'M112 150 H288 V214 L262 212 L246 218 L220 182 L196 200 L176 180 L158 214 L136 220 L112 230Z',
  },
  toma: {
    // long black hair with red underneath, loosely tied over one shoulder
    back: (c) => p('M120 268 Q88 178 118 110 Q152 56 206 58 Q264 58 288 112 Q312 184 282 268 L262 312 L140 312Z', c.hairD, 3.6)
      + locks([[262, 262, 292, 226, 322, 410, 26], [254, 280, 290, 250, 300, 450, 24]], '#c22a2c') + locks([[258, 250, 296, 210, 338, 366, 26], [252, 270, 286, 236, 318, 470, 34]], c.hairD) + p('M262 292 Q282 300 300 286 L304 302 Q284 316 264 308Z', '#ffd21f', 3.2),
    front: (c) => cap(c) + locks([[126, 130, 160, 108, 128, 300, -30]], '#c22a2c') + locks([[168, 84, 218, 110, 112, 276, -46], [176, 96, 216, 114, 146, 224, -26], [198, 90, 226, 108, 240, 216, 34], [206, 82, 258, 104, 290, 288, 34]], c.hair) + locks([[210, 104, 226, 112, 212, 212, 16]], c.hair) + shine(c),
    shade: 'M116 140 H284 V262 L266 262 Q262 188 224 150 L218 200 L206 138 Q168 176 146 236 L122 290Z',
  },
  gou: {
    // short upswept crop held by a headband
    back: (c) => locks([[116, 176, 118, 126, 88, 128, 0], [116, 138, 136, 98, 96, 78, -2], [132, 106, 166, 82, 132, 40, -4], [160, 90, 200, 76, 178, 22, -4], [196, 80, 236, 82, 228, 22, 4], [230, 84, 266, 104, 274, 42, 4], [260, 102, 284, 138, 308, 82, 2], [280, 130, 286, 178, 314, 134, 0]], c.hairD),
    front: (c) => p('M112 178 Q104 108 150 84 Q200 64 252 84 Q296 108 288 178 L276 150 Q200 130 124 150Z', c.hair, 3.6) + locks([[126, 150, 146, 112, 118, 84, -2], [146, 126, 174, 104, 150, 62, -2], [176, 118, 206, 104, 194, 52, 0], [208, 112, 238, 110, 240, 58, 2], [240, 114, 268, 136, 280, 84, 2]], c.hair)
      + p('M110 158 Q200 126 290 158 L289 184 Q200 150 111 184Z', '#ffffff', 3.6) + flat('M113 174 Q200 142 287 174 L286 181 Q200 149 114 181Z', '#c3d2df'),
    shade: 'M108 160 H292 V198 Q200 166 108 198Z',
  },
  shiomi: {
    back: (c) => p('M120 290 Q92 240 104 170 Q116 110 200 100 Q284 110 296 170 Q308 240 282 290 Q268 304 254 296 L146 296 Q132 304 120 290Z', c.hairD),
    front: (c) => p('M124 160 Q112 220 124 278 Q142 262 142 224 Q152 196 176 178 Q220 200 254 196 Q258 246 276 278 Q290 220 276 160Z', c.hair)
      + flat('M130 190 Q126 230 131 254 Q138 220 150 192Z', '#fff') + p('M104 156 Q100 88 200 74 Q300 88 296 156 Q250 134 200 134 Q150 134 104 156Z', '#ffffff')
      + p('M112 154 Q150 130 200 130 Q250 130 288 154 L286 176 Q246 152 200 152 Q154 152 114 176Z', INK, 4)
      + p('M116 172 Q200 134 284 172 Q262 196 200 184 Q138 196 116 172Z', INK, 4) + flat('M136 170 Q200 146 256 166 Q200 156 136 170Z', '#48618f')
      + `<circle cx="200" cy="112" r="16" fill="#ffd21f" stroke="${INK}" stroke-width="4"/><path d="M200 102 v20 M192 116 q8 10 16 0 M194 107 h12" class="ln" stroke-width="3"/>`,
    shade: 'M124 170 H276 V214 Q240 200 200 200 Q160 200 124 214Z',
  },
}

const FACE = {
  jun: 'M126 180 C123 232 128 262 150 292 Q182 328 201 333 Q222 328 250 292 C271 264 277 232 274 180 C270 112 130 112 126 180Z',
  oda: 'M124 182 C120 234 127 264 152 290 Q184 318 201 321 Q220 318 248 290 C273 264 280 234 276 182 C270 112 130 112 124 182Z',
  toma: 'M129 178 C126 236 131 268 153 300 Q184 336 201 341 Q220 336 247 300 C268 268 273 236 271 178 C266 108 134 108 129 178Z',
  gou: 'M118 176 C114 238 119 276 140 304 Q174 336 201 339 Q228 336 260 304 C281 276 286 238 282 176 C276 104 124 104 118 176Z',
}
const EYES = { jun: {}, oda: { h: 1.32, w: 1.06, lash: 1 }, toma: { h: 0.98, w: 1.14, slant: 5, under: 1 }, gou: { h: 0.92, w: 0.94, brow: 1.7 }, shiomi: { h: 1.12, slant: 3, lash: 1 } }

function eye(c, m, s, id, char) {
  const e = { h: 1.2, w: 1.1, slant: 0, brow: 1, ...EYES[char] }
  const x = s > 0 ? 240 : 163, w = (s > 0 ? 0.92 : 1.02) * e.w, o = m.open, sl = e.slant
  const white = `M-23 4 Q-14 ${-19 * o} 7 ${-18 * o} Q21 ${-14 * o} 25 ${-4 * o - sl} Q21 ${11 * o} 5 ${14 * o} Q-14 ${13 * o} -23 4Z`
  const ry = 17.5 * m.iris, rx = 13 * m.iris, X = 1 + s * 2, b = m.brow, T = 6 * e.brow
  return `<g transform="translate(${x} 228) scale(${s * w} ${e.h})">
    <clipPath id="e${id}${s}"><path d="${white}"/></clipPath>
    <linearGradient id="g${id}${s}" x1="0" y1="0" x2="0" y2="1"><stop offset=".12" stop-color="${c.eyeD}"/><stop offset=".62" stop-color="${c.eye}"/><stop offset="1" stop-color="${m.glow ? '#fff6c2' : c.eye}"/></linearGradient>
    <path d="${white}" fill="#fff"/>
    <g clip-path="url(#e${id}${s})">
      <ellipse cx="${X}" cy="-1" rx="${rx}" ry="${ry}" fill="url(#g${id}${s})" stroke="${c.eyeD}" stroke-width="2.4"/>
      <ellipse cx="${X}" cy="-2" rx="${rx * 0.4}" ry="${ry * 0.46}" fill="${INK}"/>
      <path d="M${X - rx * 0.6} ${ry * 0.5} Q${X} ${ry * 0.95} ${X + rx * 0.6} ${ry * 0.5} Q${X} ${ry * 0.62} ${X - rx * 0.6} ${ry * 0.5}Z" fill="#fff" opacity=".55"/>
      <path d="M-26 ${-26 * o} H28 V${-9 * o} Q0 ${-15 * o} -26 0Z" fill="#43507a" opacity=".32"/>
      <ellipse cx="${X - s * 4.5}" cy="-8" rx="${4.6 * m.iris}" ry="${5.4 * m.iris}" fill="#fff"/><circle cx="${X + s * 5}" cy="6" r="2.1" fill="#fff"/>
    </g>
    <path d="M-26 7 Q-17 ${-21 * o} 7 ${-21.5 * o} Q23 ${-18 * o} 33 ${-10 * o - sl} Q27 ${-8 * o - sl} 25 ${-3 * o - sl} Q17 ${-14 * o} 6 ${-15.5 * o} Q-13 ${-15 * o} -26 7Z" fill="${INK}"/>
    <path d="M-15 ${-24 * o} Q4 ${-29 * o} 21 ${-22 * o}" class="ln" stroke-width="1.8" opacity=".6"/>
    <path d="M-6 ${15 * o} Q8 ${16.5 * o} 19 ${8 * o}" class="ln" stroke-width="2"/>
    ${e.lash ? `<path d="M29 ${-9 * o - sl} L40 ${-15 * o - sl} L30 ${-5 * o - sl}Z M23 ${-15 * o} L33 ${-23 * o} L27 ${-12 * o}Z" fill="${INK}"/>` : ''}${e.under ? ln('M-8 21 Q6 25 18 18', 1.6, 0.5) : ''}
    <path d="M-20 ${-31 + b[0]} Q4 ${-40 + (b[0] + b[1]) / 2} 34 ${-32 + b[1]} Q6 ${-40 + T + (b[0] + b[1]) / 2 + 3} -19 ${-31 + T + b[0]}Z" fill="${char === 'shiomi' ? '#8797a8' : c.hairD}"/>
  </g>`
}

const styleOf = (id) => HAIR[id] || STYLE[CAST[id].style]

function head(id, mood, n, talk) {
  const c = CAST[id], m = MOOD[mood], h = styleOf(id), face = FACE[id] || FACE.jun
  const extra = {
    jun: `<path d="M145 270 l12 -5 M143 279 l15 -6" stroke="${c.shade}" stroke-width="3.2" stroke-linecap="round"/>`,
    oda: p('M184 247 L222 243 L224 259 L186 263Z', '#fff4dc', 2.6) + ln('M197 251 v6 M205 250 v6 M213 249 v6', 1.6, 0.5),
    toma: `<path d="M126 288 v20" stroke="#ffd21f" stroke-width="4"/><circle cx="126" cy="312" r="6" fill="#ffd21f" stroke="${INK}" stroke-width="2.6"/>`,
    gou: `<path d="M184 316 l3 6 M194 318 l2 6 M204 318 l0 6 M214 317 l-2 6 M176 312 l4 5 M224 312 l-4 5" stroke="${c.hairD}" stroke-width="2.6" stroke-linecap="round"/><path d="M258 262 L248 286" stroke="${c.shade}" stroke-width="4" stroke-linecap="round"/>`,
    shiomi: `<path d="M170 276 Q165 286 168 297 M232 276 Q238 286 234 297" stroke="${c.shade}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  }[id] || ''
  const wide = id === 'gou' ? 82 : 74
  const ears = id === 'shiomi' ? '' : [-1, 1].map((s) => `<g transform="translate(${200 + s * wide} 236) scale(${s} 1)">${p('M-4 -20 Q15 -30 18 -8 Q17 16 -2 26Z', c.skin, 3.6)}<path d="M1 -12 Q11 -14 10 0 Q9 8 3 11" class="ln" stroke-width="2"/></g>`).join('')
  const angry = ['shout', 'snap', 'fire'].includes(mood)
  return `<defs><clipPath id="f${n}"><path d="${face}"/></clipPath></defs>
  ${ears}${p(face, c.skin)}
  <g clip-path="url(#f${n})">${flat('M264 190 Q262 262 226 306 L196 336 V350 H320 V180Z', c.shade, 0.85)}${flat(h.shade, c.shade, 0.95)}
    ${mood === 'shock' || mood === 'low' ? flat('M100 100 H300 V200 Q200 216 100 200Z', '#4569a8', 0.24) : ''}
    <path d="M140 270 l9 -10 M149 273 l9 -10 M241 270 l9 -10 M250 267 l9 -10" stroke="#e8705a" stroke-width="${angry ? 3.4 : 2.2}" stroke-linecap="round" opacity="${angry ? 0.8 : 0.35}"/>
    ${angry ? ln('M193 210 L199 224 M209 209 L205 222', 2.6) : ''}</g>
  ${id === 'gou' ? h.front(c) : ''}
  <g class="eyes">${eye(c, m, -1, n, id)}${eye(c, m, 1, n, id)}</g>
  ${id === 'oda' ? '' : ln('M206 250 L211 264 L202 267', 2.8)}${extra}
  <g transform="translate(0 6)"><g class="${talk ? 'mouth-a' : ''}">${MOUTH[m.mouth]}</g>${talk ? `<g class="mouth-b">${angry ? MOUTH.grit : MOUTH.flat}</g>` : ''}</g>
  ${id === 'gou' ? '' : h.front(c)}
  ${mood === 'shock' ? p('M290 150 Q304 172 294 182 Q282 184 282 170 Q284 160 290 150Z', '#d6f4ff', 3) : ''}
  ${mood === 'shout' ? `<g transform="translate(300 84)" fill="none" stroke="#e8352b" stroke-width="7" stroke-linecap="round"><path d="M-6 -22 Q-4 -6 -22 -6 M8 -22 Q6 -6 24 -6 M-6 24 Q-4 8 -22 8 M8 24 Q6 8 24 8"/></g>` : ''}`
}

function headBack(id) {
  const c = CAST[id], b = { ...c, hairD: c.hair }
  const mass = 'M118 226 Q92 150 122 104 Q156 58 204 60 Q258 60 284 106 Q308 152 282 226 L272 258 L258 240 L246 278 L230 250 L214 292 L200 256 L184 290 L170 250 L154 276 L142 240 L128 256Z'
  let s = p('M150 230 V330 H250 V230Z', c.shade)
  s += styleOf(id).back(b) + p(mass, c.hair, 3.6) + strands('M160 96 Q138 150 146 226 M188 84 Q172 160 182 250 M218 84 Q234 160 222 246 M246 98 Q268 150 256 226', c) + flat('M136 134 L148 112 L156 124 L172 100 L180 112 L198 94 L206 106 L226 96 L232 110 L250 108 L262 130 Q240 116 200 114 Q160 116 136 134Z', c.hl || '#b87345', 0.7)
  if (id === 'oda') s += p('M112 142 Q200 118 288 142 L288 157 Q200 134 112 157Z', '#1c5fd1', 3.4)
  if (id === 'gou') s += p('M112 160 Q200 186 288 160 L287 184 Q200 210 113 184Z', '#fff', 3.6)
  if (id === 'toma') s += p('M178 250 Q200 262 222 250 L240 330 Q236 400 200 452 Q172 396 162 330Z', c.hair, 3.6) + strands('M192 290 Q186 350 198 420 M212 290 Q216 340 206 400', c) + p('M172 250 Q200 266 228 250 L230 268 Q200 284 170 268Z', '#ffd21f', 3)
  return s
}

// ---------- body ----------
/** A limb with a real contour: a smooth outline through [x, y, radius] points, cel-shaded on its far side. */
function tube(pts, fill, dark, { cap: end = true, w = LW, lit = 0.12 } = {}) {
  const P = []
  const at = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))]
  for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < 7; j++) {
    const t = j / 7, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    P.push([0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)))
  }
  P.push(at(9))
  const N = P.map((q, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L] })
  // shade the side that faces right and down
  const m = N[N.length >> 1], sg = m[0] + m[1] * 0.45 > 0 ? 1 : -1
  const off = (k) => P.map((q, i) => `${(q[0] + N[i][0] * q[2] * k).toFixed(1)} ${(q[1] + N[i][1] * q[2] * k).toFixed(1)}`)
  const A = off(-sg), B = off(sg), C = off(sg * lit), e = P[P.length - 1], f = P[P.length - 2], L = Math.hypot(e[0] - f[0], e[1] - f[1]) || 1
  const tip = `${(e[0] + ((e[0] - f[0]) / L) * e[2] * 1.1).toFixed(1)} ${(e[1] + ((e[1] - f[1]) / L) * e[2] * 1.1).toFixed(1)}`
  const outline = `M${A.join('L')} ${end ? `Q${tip} ` : 'L'}${B[B.length - 1]} L${[...B].reverse().join('L')}`
  return `<path d="${outline}Z" fill="${fill}"/><path d="M${C.join('L')} L${[...B].reverse().join('L')}Z" fill="${dark}"/><path d="${outline}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`
}
const mid = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]

function hand(type, e, h, c, glove) {
  const a = Math.atan2(h[1] - e[1], h[0] - e[0]) * 57.3, col = glove ? '#8ff0c8' : c.skin, dk = glove ? '#4dbd92' : c.shade
  const g = glove ? 2.2 : 0
  const finger = (pts) => tube(pts.map(([x, y, r]) => [x, y, r + g]), col, dk, { w: 3.2, lit: 0.35 })
  let s
  const back = 'M-8 -13 Q8 -17 22 -24 Q38 -30 50 -23 L58 -10 L58 12 L50 22 Q34 27 18 21 Q4 15 -8 13Z'
  if (type === 'open') {
    s = finger([[30, 15, 8], [50, 25, 7], [66, 33, 5]]) + finger([[36, 6, 8.4], [60, 12, 7.4], [80, 16, 5.2]]) + finger([[37, -5, 8.6], [63, -6, 7.6], [86, -6, 5.4]]) + finger([[33, -15, 8.4], [57, -23, 7.4], [77, -28, 5.2]])
      + `<path d="M-8 -13 Q10 -18 24 -24 L40 -20 L44 6 L36 22 Q16 24 -8 13Z" fill="${col}"/>` + ln('M-8 -13 Q6 -16 14 -20 M36 23 Q16 25 -8 13', 3.2)
      + finger([[8, -13, 9], [24, -32, 8], [40, -46, 5.4]]) + `<path d="M-6 -8 L14 -12 L20 6 L-6 8Z" fill="${col}"/>` + ln('M16 -8 Q26 4 18 16', 2.2, 0.55)
  } else {
    s = type === 'point' ? finger([[44, -15, 8.6], [70, -17, 7.8], [94, -18, 5.4]]) : ''
    s += p(back, col, 3.4) + flat('M20 20 Q36 26 50 21 L57 11 L57 2 Q40 12 -6 5 L-6 12 Q6 15 20 20Z', dk)
      + ln(`M57 ${type === 'point' ? -8 : -11} Q48 -13 42 -9 M59 1 Q49 -1 43 2 M57 12 Q48 10 43 13`, 2.6)
      + ln('M38 -21 Q41 -16 39 -11', 1.8, 0.5)
      + finger([[12, -15, 8.5], [30, -20, 8], [44, -10, 6.2]])
  }
  if (glove) s += p('M-26 -19 L-4 -16 Q-1 0 -4 16 L-26 19 Q-22 0 -26 -19Z', '#fff', 3.2) + ln('M-15 -17 Q-12 0 -15 17', 2.4)
  return `<g transform="translate(${h[0]} ${h[1]}) rotate(${a}) scale(1.08 ${h[0] < e[0] ? -1.08 : 1.08})">${s}</g>`
}

/** Football boot in profile: collar, tongue, laces, sole and studs. sx squeezes it for a three-quarter view. */
function bootArt(x, y, rot, dir, sx, c) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${dir * sx} 1)">
    <path d="M-20 58 l3 13 h9 l3 -13Z M2 60 l3 12 h9 l3 -12Z M46 60 l3 12 h9 l3 -12Z M72 58 l3 11 h8 l3 -11Z" fill="${INK}"/>
    ${p('M-23 -14 Q-26 12 -34 28 Q-38 50 -26 58 Q24 64 88 60 Q106 56 100 42 Q92 30 66 22 Q38 12 26 -16 Q2 -8 -23 -14Z', c.boot)}
    ${flat('M-36 40 Q20 50 101 44 Q104 55 88 59 Q24 63 -26 57 Q-36 52 -36 40Z', c.bootD)}
    ${flat('M-20 6 Q-4 26 8 46 L22 47 Q6 24 -8 2Z', c.boot === '#ffffff' ? '#e8352b' : '#fff')}
    <path d="M26 6 l-12 9 M35 14 l-11 10 M46 20 l-10 11 M58 25 l-9 11" stroke="${c.boot === '#ffffff' ? INK : '#fff'}" stroke-width="3.4" stroke-linecap="round"/>
    ${ln('M-32 56 Q24 63 90 59', 3)}</g>`
}

const STAND = { hd: [0, 0, 0], up: 0, eL: [66, 545], hL: [84, 690], eR: [334, 545], hR: [316, 690], tL: 'fist', tR: 'fist', kL: [140, 930], fL: [126, 1168], kR: [260, 930], fR: [274, 1168], front: '' }
export const POSES = {
  stand: {},
  point: { up: 5, hd: [16, 8, 5], eR: [432, 452], hR: [560, 420], tR: 'point', eL: [18, 530], hL: [118, 632], kR: [280, 925], fR: [310, 1165] },
  yell: { up: 7, hd: [22, 16, 7], eL: [-22, 480], hL: [-78, 620], tL: 'fist', eR: [420, 494], hR: [500, 610], tR: 'fist', kL: [120, 925], fL: [80, 1165], kR: [290, 925], fR: [320, 1165] },
  shrug: { up: -3, hd: [-6, 4, -7], eL: [20, 520], hL: [-72, 430], tL: 'open', eR: [380, 520], hR: [472, 430], tR: 'open' },
  chest: { up: -5, hd: [-12, 8, -5], eR: [392, 540], hR: [262, 500], tR: 'open', front: 'R', eL: [44, 550], hL: [20, 690] },
  fist: { up: 2, hd: [4, 10, 3], eR: [376, 566], hR: [290, 474], tR: 'fist', front: 'R' },
  cross: { hd: [0, 4, -3], eL: [48, 560], hL: [226, 548], eR: [352, 560], hR: [170, 572], front: 'LR' },
  token: { up: -3, hd: [6, 2, 5], eR: [388, 550], hR: [430, 416], tR: 'open', coin: [448, 300], eL: [16, 545], hL: [116, 640] },
  wave: { up: 3, hd: [4, 0, 5], eR: [410, 380], hR: [470, 230], tR: 'open', eL: [16, 530], hL: [116, 632] },
  slump: { up: 9, hd: [14, 36, 12], eL: [78, 570], hL: [120, 730], eR: [342, 565], hR: [360, 725], tL: 'open', tR: 'open' },
  kick: { up: -14, hd: [-6, 8, 10], eL: [-20, 440], hL: [-130, 540], tL: 'open', eR: [420, 390], hR: [520, 300], tR: 'open', kL: [150, 930], fL: [110, 1165], kR: [420, 800], fR: [630, 740], ball: [740, 700] },
  windup: { up: 12, hd: [16, 10, -4], eL: [10, 450], hL: [-90, 380], tL: 'open', eR: [410, 520], hR: [500, 600], tR: 'open', kL: [120, 920], fL: [90, 1160], kR: [330, 910], fR: [500, 1010] },
  sprint: { up: 15, hd: [20, 14, -6], eL: [30, 560], hL: [140, 470], eR: [400, 500], hR: [430, 650], kL: [90, 850], fL: [40, 1060], kR: [330, 900], fR: [520, 960] },
  ready: { up: 4, hd: [4, 22, 0], eL: [20, 560], hL: [-50, 660], tL: 'open', eR: [380, 560], hR: [450, 660], tR: 'open', kL: [70, 920], fL: [84, 1168], kR: [330, 920], fR: [316, 1168] },
  reach: { eL: [80, 250], hL: [104, 70], tL: 'open', eR: [320, 250], hR: [296, 70], tR: 'open', kL: [140, 930], fL: [90, 1140], kR: [270, 900], fR: [320, 1080] },
  cheer: { up: -4, hd: [-4, -4, -6], eL: [20, 300], hL: [-10, 140], eR: [390, 300], hR: [430, 140], kL: [120, 920], fL: [84, 1160], kR: [280, 920], fR: [310, 1160] },
}
/** Four-frame run cycle seen head-on (or from behind). */
export function runPose(i) {
  const q = { up: 0, hd: [0, 10 + (i % 2) * 12, 0] }
  const s = [1, 0.25, -1, -0.25][i]
  for (const [k, sg, x] of [['L', 1, 1], ['R', -1, -1]]) {
    const v = s * sg, lift = Math.max(0, v), back = Math.max(0, -v), X = (d) => 200 - x * d
    q['k' + k] = [X(62 + lift * 14), 930 - lift * 130]; q['f' + k] = [X(48 + back * 26), 1165 - lift * 210 - back * 40]
    q['e' + k] = [X(150 + lift * 18), 545 - lift * 20]; q['h' + k] = v > 0 ? [X(176), 660 - lift * 10] : [X(92 - back * 10), 500 - back * 40]
  }
  q.front = s > 0 ? 'R' : 'L'
  return q
}

export function figure(id, mood = 'calm', pose = 'stand', { back = false, talk = false, attrs = '', view = '-180 20 760 1200' } = {}) {
  const c = CAST[id], q = { ...STAND, ...(typeof pose === 'string' ? POSES[pose] : pose) }, n = ++uid
  const w = c.wide || 1, m = c.slim || 1, cap = id === 'shiomi'
  const cx = (x) => 200 + (x - 200) * w
  const arm = (k) => {
    const S = [cx(k === 'L' ? 116 : 284), 412], e = q['e' + k], h = q['h' + k], gl = c.gloves || (c.oneGlove && k === 'R')
    const folded = h[1] < e[1] + 20
    const skin = cap ? c.kit : c.skin, dark = cap ? c.kitD : c.shade
    const upper = tube([[...S, 29 * m], [...mid(S, e, 0.45), 29 * m], [...mid(S, e, 0.8), 23 * m], [...e, 22 * m]], skin, dark)
    const fore = tube([[...e, 21 * m], [...mid(e, h, 0.28), 24.5 * m], [...mid(e, h, 0.7), 17 * m], [...h, 13.5 * m]], skin, dark, { cap: false }) + hand(q['t' + k], e, h, c, gl)
    const E = mid(S, e, 0.72), dirx = (e[0] - S[0]) / 60, diry = (e[1] - S[1]) / 60
    const sleeve = cap ? '' : tube([[S[0] - dirx * 6, S[1] - diry * 6, 27 * m], [...S, 35 * m], [...mid(S, e, 0.4), 38 * m], [...E, 41 * m]], c.kit, c.kitD, { cap: false }) + tube([[...mid(S, e, 0.6), 40.5 * m], [...E, 42 * m]], c.trim, c.trim === INK ? '#080d1b' : '#c3d2df', { cap: false, w: 3 })
      + ln(`M${S[0] + dirx * 14 - 12} ${S[1] + diry * 14} q10 9 22 8`, 2.4, 0.45)
    return folded ? upper + sleeve + fore : fore + upper + sleeve
  }
  const leg = (k) => {
    const H = [cx(k === 'L' ? 158 : 242), 726], K = q['k' + k], F = q['f' + k], o = k === 'L' ? -1 : 1, dx = F[0] - K[0]
    const side = Math.abs(dx) > 110, ang = Math.atan2(F[1] - K[1], dx) * 57.3 - 90
    const lift = F[1] - K[1] < 160 && !side // shin folded away from us
    const thigh = tube([[...H, 54 * m], [...mid(H, K, 0.45), 49 * m], [...mid(H, K, 0.85), 33 * m], [...K, 32 * m]], c.skin, c.shade)
    const shin = tube([[...K, 31 * m], [...mid(K, F, 0.3), 36 * m], [...mid(K, F, 0.68), 26 * m], [...F, 18 * m]], c.skin, c.shade)
    const sock = tube([[...mid(K, F, 0.14), 34 * m], [...mid(K, F, 0.34), 38 * m], [...mid(K, F, 0.7), 28 * m], [...F, 21 * m]], c.sock, c.sockD) + tube([[...mid(K, F, 0.13), 35.5 * m], [...mid(K, F, 0.21), 37.5 * m]], c.trim, c.trim === INK ? '#080d1b' : '#c3d2df', { cap: false, w: 3 })
    const knee = lift ? '' : ln(`M${K[0] - 12} ${K[1] + 4} q10 9 22 2`, 2.4, 0.5)
    const foot = bootArt(F[0], F[1], side ? ang * (pose === 'kick' ? 0.75 : 0.4) : ang * 0.4, side ? Math.sign(dx) : o, side ? 1 : 0.7, c)
    const hem = mid(H, K, 0.62)
    const shorts = tube([[H[0] - o * 4, H[1] - 26, 50 * m], [...H, 60 * m], [...mid(H, K, 0.35), 65 * m], [...hem, 68 * m]], c.shorts, c.shortsD, { cap: false })
      + ln(`M${hem[0] - 30} ${hem[1] - 14} q-2 -26 8 -46 M${hem[0] + 26} ${hem[1] - 8} q6 -22 2 -40`, 2.4, 0.4)
    if (cap) return foot + tube([[...H, 58], [...mid(H, K, 0.6), 48], [...K, 42], [...mid(K, F, 0.6), 38], [F[0], F[1] + 6, 38]], c.shorts, c.shortsD, { cap: false }) + `<path d="M${H[0]} ${H[1] + 40} L${K[0]} ${K[1]} L${F[0]} ${F[1]}" fill="none" stroke="#3a4a78" stroke-width="3"/>`
    return foot + shin + sock + thigh + knee + shorts
  }
  const torso = `M164 366 Q${cx(136)} 380 ${cx(98)} 392 Q${cx(88)} 420 ${cx(106)} 470 Q${cx(126)} 560 ${cx(122)} 640 Q${cx(116)} 700 ${cx(112)} 762 Q150 782 200 780 Q250 782 ${cx(288)} 762 Q${cx(284)} 700 ${cx(278)} 640 Q${cx(274)} 560 ${cx(294)} 470 Q${cx(312)} 420 ${cx(302)} 392 Q${cx(264)} 380 236 366 Q200 396 164 366Z`
  const nw = id === 'gou' ? 12 : 0
  const neck = `M${170 - nw} 290 Q${172 - nw} 350 ${158 - nw} 374 Q200 420 ${242 + nw} 374 Q${228 + nw} 350 ${230 + nw} 290Z`
  const collar = cap ? p('M164 362 L200 424 L150 436 L128 384Z', '#fff') + p('M236 362 L200 424 L250 436 L272 384Z', '#fff') + p('M191 418 L209 418 L218 600 L200 622 L182 600Z', INK, 2)
    : back ? p('M160 362 Q200 384 240 362 L250 376 Q200 402 150 376Z', c.trim, 3)
    : p('M160 364 L200 432 L240 364 L254 374 L200 458 L146 374Z', c.trim, 3.2) + p('M163 368 Q200 392 237 368 L200 430Z', c.skin, 2.4) + flat('M168 372 Q200 392 234 372 L214 408 Q196 404 168 372Z', c.shade)
  const num = c.num ? `<text x="200" y="${back ? 590 : 556}" text-anchor="middle" font-family="'Bricolage Grotesque Variable',Arial Black,sans-serif" font-weight="800" font-size="${back ? 164 : 92}" fill="${c.trim}">${c.num}</text>` : ''
  // cloth: hard-edged fold shadows, the way cel animation paints them
  const folds = flat(`M${cx(112)} 452 Q${cx(140)} 500 ${cx(172)} 512 Q${cx(136)} 512 ${cx(118)} 494Z M${cx(122)} 640 Q${cx(150)} 676 ${cx(196)} 684 Q${cx(150)} 696 ${cx(120)} 676Z M${cx(118)} 712 Q${cx(150)} 730 ${cx(176)} 728 Q${cx(144)} 744 ${cx(115)} 734Z M${cx(268)} 600 Q${cx(236)} 640 ${cx(206)} 648 Q${cx(248)} 652 ${cx(276)} 628Z`, c.kitD, 0.9)
    + ln(`M${cx(118)} 474 Q${cx(134)} 500 ${cx(152)} 506 M${cx(124)} 652 Q${cx(146)} 676 ${cx(176)} 682 M${cx(274)} 612 Q${cx(248)} 640 ${cx(222)} 646`, 2.4, 0.5)
  const HD = `<g transform="translate(${q.hd[0]} ${q.hd[1]}) rotate(${q.hd[2]} 200 345) translate(24 42) scale(.88)">`
  const lf = q.front.includes('L'), rf = q.front.includes('R')
  return `<svg viewBox="${view}" xmlns="http://www.w3.org/2000/svg" ${attrs}>
  <style>.ln{fill:none;stroke:${INK};stroke-linecap:round;stroke-linejoin:round}</style>
  <defs><clipPath id="t${n}"><path d="${torso}"/></clipPath><clipPath id="n${n}"><path d="${neck}"/></clipPath></defs>
  ${leg('L')}${leg('R')}
  <g transform="rotate(${q.up} 200 740)">
    ${back ? '' : HD + styleOf(id).back(c) + '</g>'}
    ${lf ? '' : arm('L')}${rf ? '' : arm('R')}
    ${p(neck, c.skin)}<g clip-path="url(#n${n})">${flat('M130 280 H270 V352 Q216 392 130 336Z', c.shade)}</g>${back ? '' : ln('M182 372 Q190 388 198 392 M222 368 Q214 384 206 390', 2.4, 0.5)}
    ${p(torso, c.kit)}
    <g clip-path="url(#t${n})">${flat('M262 380 H440 V800 H250 Q286 700 268 600 Q246 500 262 380Z', c.kitD)}${flat('M150 372 Q200 470 250 372 L262 380 Q206 500 140 384Z', c.kitD, 0.8)}${folds}${cap ? '' : `<path d="M${cx(108)} 384 Q${cx(140)} 560 ${cx(130)} 790 M${cx(292)} 384 Q${cx(260)} 560 ${cx(270)} 790" stroke="${c.trim}" stroke-width="8" fill="none"/>`}</g>
    ${num}${collar}
    ${cap ? p('M88 404 L130 388 L140 410 L94 428Z', '#ffd21f', 3) + p('M312 404 L270 388 L260 410 L306 428Z', '#ffd21f', 3) : ''}
    ${HD}${back ? headBack(id) : head(id, mood, n, talk)}</g>
    ${lf ? arm('L') : ''}${rf ? arm('R') : ''}
    ${q.coin ? `<g class="coin" transform="translate(${q.coin[0]} ${q.coin[1]})"><g><circle r="26" fill="#ffd21f" stroke="${INK}" stroke-width="4"/><circle r="17" fill="none" stroke="#b98a00" stroke-width="3"/><path d="M0 -10 V10 M-8 3 q8 11 16 0" stroke="#b98a00" stroke-width="3" fill="none"/></g></g>` : ''}</g>
  ${q.ball ? ballArt(...q.ball, 50) : ''}
  </svg>`
}

export function ballArt(x, y, r) {
  return `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#fff" stroke="${INK}" stroke-width="6"/><path d="M${-r * 0.3} ${-r * 0.35} L${r * 0.2} ${-r * 0.45} L${r * 0.42} 0 L${r * 0.05} ${r * 0.32} L${-r * 0.38} ${r * 0.1}Z" fill="#1c5fd1"/><path d="M${r * 0.42} 0 L${r * 0.95} ${r * 0.1} M${r * 0.05} ${r * 0.32} L${r * 0.1} ${r * 0.95} M${-r * 0.38} ${r * 0.1} L${-r * 0.9} ${r * 0.35} M${-r * 0.3} ${-r * 0.35} L${-r * 0.55} ${-r * 0.8} M${r * 0.2} ${-r * 0.45} L${r * 0.4} ${-r * 0.88}" stroke="${INK}" stroke-width="4"/><path d="M${r * 0.75} ${-r * 0.6} A${r} ${r} 0 0 1 ${-r * 0.1} ${r * 0.95} A${r * 1.3} ${r * 1.3} 0 0 0 ${r * 0.75} ${-r * 0.6}Z" fill="#9fb7c9" opacity=".6"/></g>`
}
