// Original 2D cast, drawn as one hand-built SVG rig (face, hair, body, hands, boots, poses).
// Every person has their own skull, eyes, nose and jaw. Kamome faces are round and open,
// Tetsuura faces are long and angular. The same drawings are used in cutscenes and on the pitch.
const INK = '#141c33'
const LW = 3.8
let uid = 0

const KAM = { team: 'KAM', kit: '#ffd21f', kitD: '#e2a800', trim: INK, shorts: '#ffffff', shortsD: '#c9d7e4', sock: '#ffd21f', sockD: '#e2a800', boot: '#1c5fd1', bootD: '#143f94', flag: 'G', bg: '#ffd21f' }
const TET = { team: 'TET', kit: '#c9202b', kitD: '#8d1220', trim: '#ffffff', shorts: '#1a2647', shortsD: '#0d1530', sock: '#c9202b', sockD: '#8d1220', boot: '#ffffff', bootD: '#b7c6d6', flag: 'U', bg: '#c9202b' }
const TAT = { team: 'TAT', kit: '#2f9e5b', kitD: '#1d7040', trim: '#fff6dc', shorts: '#fff6dc', shortsD: '#dfcd9f', sock: '#2f9e5b', sockD: '#1d7040', boot: '#ff8a3c', bootD: '#c75f17', flag: 'L', bg: '#5fbf7f' }
const NAG = { team: 'NAG', kit: '#a5346f', kitD: '#74204c', trim: '#ffe9c9', shorts: '#4a1f3a', shortsD: '#301226', sock: '#ffe9c9', sockD: '#dcbf93', boot: '#ffb52e', bootD: '#c98212', flag: 'E', bg: '#d0709f' }
const IWA = { team: 'IWA', kit: '#5a5552', kitD: '#3b3735', trim: '#ff9b3d', shorts: '#ff9b3d', shortsD: '#c96a16', sock: '#5a5552', sockD: '#3b3735', boot: '#ffe0a8', bootD: '#cfa766', flag: 'W', bg: '#e0a565' }
const HOS = { team: 'HOS', kit: '#6a58a8', kitD: '#46387a', trim: '#ffe7a0', shorts: '#ffe7a0', shortsD: '#d9bd6a', sock: '#6a58a8', sockD: '#46387a', boot: '#fff6e2', bootD: '#cfc0a0', flag: 'H', bg: '#a797d6' }
const TAN = { skin: '#efb988', shade: '#cf8a5c' }, TAN2 = { skin: '#f4c396', shade: '#d8956a' }, PALE = { skin: '#fbe0c8', shade: '#d9a98d' }, PALE2 = { skin: '#f6d3b6', shade: '#cf9c7c' }

// f: skull. t temple, c cheek, j jaw half-width, jy jaw height, h chin half-width, cy chin height, r roundness (0 angular, 1 round)
// e: eyes. x spacing, y height, w/h scale, slant, flat upper lid, ir iris size, bt brow thickness, by brow offset
// n: nose [type, y], m: mouth [y, width]
export const CAST = {
  jun: { ...KAM, ...TAN2, name: 'Jun Akerai', num: 12, oneGlove: true, hair: '#8a4f2d', hairD: '#62331c', eye: '#e8a42c', eyeD: '#7a3f08',
    f: { t: 74, c: 75, j: 55, jy: 288, h: 13, cy: 333, r: 0.55 }, e: { x: 38, y: 228, w: 1.08, h: 1.14, slant: 0, flat: 0, ir: 1, bt: 6, by: 0 }, n: ['straight', 262], m: [293, 1] },
  oda: { ...KAM, ...TAN, name: 'Oda Natsuki', num: 7, wide: 0.88, slim: 0.86, hair: '#2f3b63', hairD: '#1c2442', hl: '#5d74ab', eye: '#3fbf8f', eyeD: '#0f5a44',
    f: { t: 77, c: 83, j: 64, jy: 280, h: 17, cy: 315, r: 1 }, e: { x: 43, y: 232, w: 1.2, h: 1.42, slant: -2, flat: 0, ir: 1.12, bt: 8, by: -3, lash: 1 }, n: ['button', 257], m: [284, 1.12] },
  toma: { ...TET, ...PALE, name: 'Toma Kagari', num: 9, thread: true, hair: '#1f1b26', hairD: '#100d15', hl: '#4b4258', eye: '#b03a34', eyeD: '#4d0d12',
    f: { t: 68, c: 67, j: 52, jy: 298, h: 11, cy: 354, r: 0.06 }, e: { x: 34, y: 230, w: 1.1, h: 0.74, slant: 7, flat: 1, ir: 0.86, bt: 4.4, by: 5, under: 1 }, n: ['long', 276], m: [313, 0.9] },
  gou: { ...TET, ...PALE2, name: 'Gou Iwase', num: 1, gloves: true, wide: 1.26, slim: 1.28, kit: '#ff8a3c', kitD: '#cf5a12', sock: '#ff8a3c', sockD: '#cf5a12', boot: '#1a2647', bootD: '#0b1228', hair: '#3f2c22', hairD: '#271913', hl: '#6d5040', eye: '#7a5a3c', eyeD: '#2c1a0d', flag: 'O', bg: '#ff8a3c',
    f: { t: 83, c: 86, j: 79, jy: 308, h: 36, cy: 346, r: 0.12 }, e: { x: 37, y: 234, w: 0.8, h: 0.74, slant: 2, flat: 0.7, ir: 0.82, bt: 12, by: 9 }, n: ['broad', 276], m: [310, 1.15], ear: 88 },
  shiomi: { ...TAN, team: '', name: 'Captain Shiomi', cap: true, slim: 0.94, kit: '#ffffff', kitD: '#c6d5e3', trim: INK, shorts: INK, shortsD: '#090e1d', sock: INK, sockD: '#090e1d', boot: '#20294a', bootD: '#090e1d', hair: '#dfe6ec', hairD: '#9fb0c0', eye: '#4a90cf', eyeD: '#1a4775', flag: 'P', bg: '#1c5fd1',
    f: { t: 72, c: 74, j: 62, jy: 292, h: 21, cy: 326, r: 0.4 }, e: { x: 37, y: 232, w: 0.98, h: 0.84, slant: 1, flat: 0.4, ir: 0.86, bt: 5, by: 2 }, n: ['hook', 270], m: [296, 1.05] },
  // Kamome squad
  minato: { ...KAM, ...TAN2, name: 'Minato', num: 4, slim: 0.84, wide: 0.92, style: 'curly', hair: '#a9713f', hairD: '#754a25', hl: '#d6a068', eye: '#7c8a4a', eyeD: '#36401a',
    f: { t: 69, c: 69, j: 54, jy: 302, h: 22, cy: 350, r: 0.8 }, e: { x: 37, y: 234, w: 1.04, h: 0.92, slant: -8, flat: 0.5, ir: 0.98, bt: 5, by: -6 }, n: ['long', 276], m: [309, 0.95], freckles: 1 },
  hayate: { ...KAM, ...TAN, name: 'Hayate', num: 5, slim: 1.1, wide: 1.08, style: 'crop', hair: '#c4975a', hairD: '#8c6532', hl: '#e6c48e', eye: '#7a4a26', eyeD: '#33190a',
    f: { t: 81, c: 92, j: 76, jy: 284, h: 28, cy: 318, r: 1 }, e: { x: 42, y: 232, w: 0.94, h: 1.1, slant: 1, flat: 0, ir: 1.05, bt: 11, by: 1 }, n: ['broad', 262], m: [288, 1.25], gap: 1 },
  sora: { ...KAM, ...TAN2, name: 'Sora', num: 1, gloves: true, slim: 0.86, wide: 0.88, kit: '#55c4b0', kitD: '#2f9583', shorts: '#1a2647', shortsD: '#0d1530', sock: '#55c4b0', sockD: '#2f9583', style: 'bowl', hair: '#4a3227', hairD: '#2c1b14', hl: '#7d5a49', eye: '#5a7fae', eyeD: '#21395c',
    f: { t: 76, c: 81, j: 58, jy: 278, h: 12, cy: 312, r: 1 }, e: { x: 41, y: 236, w: 1.14, h: 1.5, slant: -5, flat: 0, ir: 1.16, bt: 4.5, by: -8 }, n: ['button', 262], m: [286, 0.8] },
  // Tetsuura squad
  kuroda: { ...TET, ...PALE2, name: 'Kuroda', num: 3, slim: 1.22, wide: 1.2, style: 'buzz', hair: '#1c1c24', hairD: '#101016', hl: '#3b3b48', eye: '#4a4a55', eyeD: '#17171d',
    f: { t: 76, c: 79, j: 74, jy: 316, h: 32, cy: 358, r: 0.05 }, e: { x: 34, y: 232, w: 0.78, h: 0.66, slant: 3, flat: 1, ir: 0.78, bt: 10, by: 9 }, n: ['broken', 278], m: [316, 1.1], ear: 80 },
  reiji: { ...TET, ...PALE, name: 'Reiji', num: 6, slim: 0.92, wide: 0.98, style: 'slick', hair: '#23283a', hairD: '#121624', hl: '#4d5674', eye: '#5f6f96', eyeD: '#222c47', glasses: 1,
    f: { t: 70, c: 73, j: 50, jy: 292, h: 14, cy: 342, r: 0 }, e: { x: 36, y: 230, w: 0.98, h: 0.8, slant: 5, flat: 0.8, ir: 0.88, bt: 4, by: 3 }, n: ['long', 270], m: [304, 0.85] },
  shun: { ...TET, ...PALE, name: 'Shun', num: 8, slim: 0.96, style: 'fringe', hair: '#8f9bab', hairD: '#5f6b7c', hl: '#c3ccd6', eye: '#a5803a', eyeD: '#4b3510',
    f: { t: 74, c: 72, j: 42, jy: 284, h: 7, cy: 336, r: 0.1 }, e: { x: 37, y: 230, w: 1.16, h: 0.66, slant: 11, flat: 0.8, ir: 0.8, bt: 3.6, by: 3 }, n: ['straight', 264], m: [297, 0.72] },
  // Tatejima squad
  wataru: { ...TAT, ...TAN, name: 'Wataru', num: 1, gloves: true, slim: 1.08, wide: 1.06, kit: '#fff3d6', kitD: '#e0c793', trim: '#e8352b', shorts: '#e8352b', shortsD: '#a81e1a', sock: '#fff3d6', sockD: '#e0c793', style: 'tuft', hair: '#2b2026', hairD: '#150e13', hl: '#5b4650', eye: '#c4742c', eyeD: '#4d2408',
    f: { t: 78, c: 84, j: 66, jy: 296, h: 24, cy: 330, r: 0.85 }, e: { x: 41, y: 234, w: 1.02, h: 0.98, slant: -4, flat: 0.1, ir: 0.95, bt: 9, by: -5 }, n: ['broad', 268], m: [297, 1.4] },
  genta: { ...TAT, ...TAN2, name: 'Genta', num: 9, slim: 1.02, style: 'knot', hair: '#5a2f1e', hairD: '#371a0f', hl: '#8f5539', eye: '#4f7f4a', eyeD: '#1c3a1a',
    f: { t: 71, c: 72, j: 60, jy: 300, h: 19, cy: 346, r: 0.3 }, e: { x: 36, y: 232, w: 1.04, h: 0.8, slant: 6, flat: 0.5, ir: 0.86, bt: 8, by: 4 }, n: ['hook', 274], m: [307, 1.1], beard: 1 },
  masa: { ...TAT, ...PALE2, name: 'Masa', num: 3, slim: 1.2, wide: 1.16, style: 'flattop', hair: '#33302c', hairD: '#1b1916', hl: '#5e5850', eye: '#6b5136', eyeD: '#2b1c0e',
    f: { t: 82, c: 88, j: 80, jy: 302, h: 38, cy: 336, r: 0.6 }, e: { x: 39, y: 236, w: 0.76, h: 0.8, slant: -2, flat: 0.6, ir: 0.86, bt: 13, by: 4 }, n: ['broad', 274], m: [304, 1] },
  kei: { ...TAT, ...PALE, name: 'Kei', num: 6, slim: 0.84, wide: 0.9, style: 'curtain', hair: '#b08a5a', hairD: '#7d5c35', hl: '#dcbd8c', eye: '#8b6fae', eyeD: '#3d2856',
    f: { t: 69, c: 70, j: 47, jy: 292, h: 12, cy: 340, r: 0.45 }, e: { x: 38, y: 232, w: 1.12, h: 1.08, slant: -6, flat: 0.3, ir: 1, bt: 3.8, by: -4 }, n: ['straight', 266], m: [299, 0.8] },
  ryo: { ...TAT, ...TAN, name: 'Ryo', num: 8, slim: 0.96, style: 'swoop', hair: '#7a2f2a', hairD: '#4c1815', hl: '#b75a4c', eye: '#3f8f86', eyeD: '#123f3a',
    f: { t: 75, c: 79, j: 58, jy: 284, h: 15, cy: 324, r: 0.7 }, e: { x: 40, y: 230, w: 1.1, h: 1.02, slant: 3, flat: 0.1, ir: 1, bt: 7, by: 0 }, n: ['button', 260], m: [289, 1.05], freckles: 1 },
  // Nagihama squad
  sumi: { ...NAG, ...TAN2, name: 'Sumi', num: 8, slim: 0.96, wide: 0.94, style: 'braids', hair: '#6b3a24', hairD: '#442213', hl: '#a4623f', eye: '#b8562f', eyeD: '#4f1d0c',
    f: { t: 80, c: 86, j: 66, jy: 288, h: 22, cy: 324, r: 0.8 }, e: { x: 43, y: 230, w: 1.06, h: 1.12, slant: 4, flat: 0.1, ir: 1, bt: 10, by: -2, lash: 1 }, n: ['broad', 268, 1.45], m: [302, 1.35] },
  nao: { ...NAG, ...TAN, name: 'Nao', num: 10, slim: 0.9, style: 'bandana', hair: '#d08a3a', hairD: '#96591c', hl: '#efb768', eye: '#5d8a4c', eyeD: '#21401c',
    f: { t: 72, c: 74, j: 48, jy: 286, h: 9, cy: 330, r: 0.4 }, e: { x: 38, y: 234, w: 1.14, h: 0.84, slant: 9, flat: 0.4, ir: 0.92, bt: 5.5, by: 1 }, n: ['straight', 264], m: [295, 1.2], gap: 1 },
  daichi: { ...NAG, ...PALE2, name: 'Daichi', num: 5, slim: 1.18, wide: 1.18, style: 'mohawk', hair: '#2a2622', hairD: '#141210', hl: '#59514a', eye: '#7d6034', eyeD: '#33230f',
    f: { t: 80, c: 90, j: 84, jy: 306, h: 30, cy: 344, r: 0.3 }, e: { x: 40, y: 236, w: 0.84, h: 0.72, slant: 5, flat: 0.8, ir: 0.8, bt: 11, by: 7 }, n: ['broken', 276], m: [312, 1.25], ear: 90 },
  haru: { ...NAG, ...PALE, name: 'Haru', num: 6, slim: 0.86, wide: 0.92, style: 'topknot', hair: '#8d8478', hairD: '#5f574d', hl: '#beb5a7', eye: '#8a5a7a', eyeD: '#3b2033',
    f: { t: 74, c: 78, j: 52, jy: 296, h: 18, cy: 342, r: 0.75 }, e: { x: 39, y: 234, w: 1, h: 0.9, slant: -7, flat: 0.6, ir: 0.95, bt: 4, by: -5 }, n: ['long', 272], m: [303, 0.8], glasses: 1 },
  yuto: { ...NAG, ...TAN, name: 'Yuto', num: 1, gloves: true, slim: 1.02, wide: 1.04, kit: '#4c4048', kitD: '#2e252c', trim: '#ffb52e', shorts: '#4c4048', shortsD: '#2e252c', sock: '#ffb52e', sockD: '#c98212', boot: '#a5346f', bootD: '#74204c', style: 'visor', hair: '#3c2a22', hairD: '#221611', hl: '#6b4d3f', eye: '#6d7a3a', eyeD: '#2b3112',
    f: { t: 76, c: 80, j: 62, jy: 304, h: 26, cy: 350, r: 0.45 }, e: { x: 38, y: 236, w: 0.94, h: 0.92, slant: 0, flat: 0.3, ir: 0.9, bt: 8, by: 3 }, n: ['hook', 274], m: [308, 1] },
  // Iwasaki squad
  renji: { ...IWA, ...PALE2, name: 'Renji', num: 4, slim: 1.04, wide: 1.06, style: 'weld', hair: '#4d4038', hairD: '#2e2520', hl: '#7d6a5d', eye: '#a08a58', eyeD: '#40341a', burn: 1,
    f: { t: 75, c: 77, j: 65, jy: 300, h: 20, cy: 348, r: 0.15 }, e: { x: 37, y: 236, w: 1, h: 0.62, slant: 0, flat: 1, ir: 0.74, bt: 7, by: 7, under: 1 }, n: ['long', 276], m: [311, 1] },
  tetsuo: { ...IWA, ...TAN, name: 'Tetsuo', num: 9, slim: 1.1, wide: 1.08, style: 'spikes', hair: '#b0532a', hairD: '#76300f', hl: '#e58a53', eye: '#6b7f3a', eyeD: '#2a3410', beard: 1,
    f: { t: 78, c: 82, j: 70, jy: 306, h: 26, cy: 350, r: 0.25 }, e: { x: 39, y: 234, w: 0.96, h: 0.86, slant: 6, flat: 0.4, ir: 0.85, bt: 11, by: 3 }, n: ['broad', 272], m: [306, 1.35] },
  goro: { ...IWA, ...TAN2, name: 'Goro', num: 3, slim: 1.24, wide: 1.24, style: 'hardhat', hair: '#2d2826', hairD: '#181513', hl: '#5b524e', eye: '#5b4a38', eyeD: '#231a10',
    f: { t: 84, c: 95, j: 88, jy: 300, h: 40, cy: 336, r: 0.8 }, e: { x: 41, y: 240, w: 0.72, h: 0.86, slant: -4, flat: 0.2, ir: 0.9, bt: 12, by: 2 }, n: ['broad', 276, 1.15], m: [305, 0.9], ear: 96 },
  isamu: { ...IWA, ...PALE, name: 'Isamu', num: 6, slim: 0.9, style: 'undercut', hair: '#7b6f8a', hairD: '#524860', hl: '#ab9fba', eye: '#c06a4a', eyeD: '#521f10',
    f: { t: 71, c: 71, j: 48, jy: 292, h: 11, cy: 344, r: 0.2 }, e: { x: 37, y: 232, w: 1.12, h: 0.78, slant: 8, flat: 0.7, ir: 0.86, bt: 4.5, by: 2 }, n: ['straight', 268], m: [301, 0.95] },
  daiki: { ...IWA, ...TAN, name: 'Daiki', num: 1, gloves: true, slim: 1.12, wide: 1.12, kit: '#8fae4a', kitD: '#637c2c', trim: '#fff3d0', shorts: '#3b3735', shortsD: '#262321', sock: '#8fae4a', sockD: '#637c2c', style: 'towel', hair: '#33241d', hairD: '#1d130e', hl: '#5f483d', eye: '#8a4f2a', eyeD: '#381a08', freckles: 1,
    f: { t: 80, c: 86, j: 74, jy: 296, h: 28, cy: 338, r: 0.65 }, e: { x: 40, y: 236, w: 0.9, h: 1, slant: -3, flat: 0.2, ir: 0.94, bt: 10, by: -1 }, n: ['hook', 270], m: [303, 1.2] },
  // Hoshima squad
  yui: { ...HOS, ...PALE, name: 'Yui Shirase', num: 10, slim: 0.88, wide: 0.9, watch: true, style: 'hime', hair: '#3a2c44', hairD: '#221829', hl: '#6e5a7d', eye: '#9a7fd6', eyeD: '#3a2467',
    f: { t: 74, c: 75, j: 52, jy: 290, h: 12, cy: 334, r: 0.5 }, e: { x: 39, y: 232, w: 1.16, h: 0.98, slant: 5, flat: 0.5, ir: 0.96, bt: 4.6, by: 0, lash: 1 }, n: ['straight', 264], m: [296, 0.82] },
  akio: { ...HOS, ...TAN2, name: 'Akio', num: 9, slim: 0.98, style: 'waves', hair: '#c79a4e', hairD: '#91692a', hl: '#ecca86', eye: '#4f8a6a', eyeD: '#1a3c2a',
    f: { t: 73, c: 74, j: 55, jy: 298, h: 16, cy: 350, r: 0.5 }, e: { x: 37, y: 232, w: 1, h: 0.86, slant: -5, flat: 0.6, ir: 0.92, bt: 6, by: 0 }, n: ['hook', 270], m: [306, 1.1] },
  kaito: { ...HOS, ...TAN, name: 'Kaito', num: 3, slim: 1.14, wide: 1.12, style: 'quiff', hair: '#23201f', hairD: '#110f0f', hl: '#5a534f', eye: '#8f6b3c', eyeD: '#3a280f',
    f: { t: 77, c: 80, j: 72, jy: 308, h: 30, cy: 352, r: 0.2 }, e: { x: 36, y: 234, w: 0.86, h: 0.76, slant: 2, flat: 0.7, ir: 0.84, bt: 10, by: 5 }, n: ['long', 278], m: [312, 1.05], ear: 82 },
  ren: { ...HOS, ...PALE2, name: 'Ren', num: 7, slim: 0.86, wide: 0.92, style: 'sidetail', hair: '#a04a3c', hairD: '#6d2a20', hl: '#d47b6a', eye: '#5a6f9e', eyeD: '#202f50', freckles: 1,
    f: { t: 77, c: 84, j: 58, jy: 284, h: 14, cy: 320, r: 0.95 }, e: { x: 42, y: 236, w: 1.06, h: 1.18, slant: 2, flat: 0, ir: 1.05, bt: 5.5, by: -5, lash: 1 }, n: ['button', 262], m: [288, 0.95] },
  subaru: { ...HOS, ...TAN2, name: 'Subaru', num: 1, gloves: true, slim: 1.06, wide: 1.04, kit: '#e58a7a', kitD: '#b25a4c', trim: '#fff6e2', shorts: '#46387a', shortsD: '#2c2252', sock: '#e58a7a', sockD: '#b25a4c', style: 'beanie', hair: '#5b4433', hairD: '#38281c', hl: '#8a6b54', eye: '#5f7f8f', eyeD: '#1f343e', round: 1,
    f: { t: 79, c: 88, j: 68, jy: 300, h: 22, cy: 334, r: 0.9 }, e: { x: 41, y: 238, w: 0.92, h: 1.02, slant: -5, flat: 0.1, ir: 0.96, bt: 7, by: -5 }, n: ['broad', 272], m: [303, 0.85] },
  mama: { ...KAM, ...TAN, noTie: true, name: '', num: 0, cap: true, plain: true, slim: 0.92, wide: 0.92, kit: '#c4573a', kitD: '#8f3b25', trim: '#fff0c4', shorts: '#7f4a2c', shortsD: '#56301b', style: 'bun', hair: '#5a3a26', hairD: '#3a2417', hl: '#8a6244', eye: '#a8743a', eyeD: '#3f260e',
    f: { t: 74, c: 78, j: 60, jy: 296, h: 18, cy: 336, r: 0.7 }, e: { x: 38, y: 234, w: 0.98, h: 0.98, slant: -4, flat: 0.1, ir: 1, bt: 5.4, by: -4, lash: 1 }, n: ['soft', 266], m: [299, 0.9] },
  // the mainland coach who gave Jun's place away
  morita: { ...PALE2, team: '', name: 'Coach Morita', cap: true, plain: true, num: 0, slim: 1.02, wide: 1.04, kit: '#a39a8a', kitD: '#756c5d', trim: '#5e5548', shorts: '#5e5548', shortsD: '#403930', boot: '#4a3a2c', bootD: '#2b2119', style: 'parted', hair: '#8d877c', hairD: '#5f5a51', hl: '#c5bfb2', eye: '#6b6152', eyeD: '#2a251d', flag: 'M', bg: '#c9bfa8', moustache: 1,
    f: { t: 74, c: 76, j: 66, jy: 306, h: 26, cy: 352, r: 0.25 }, e: { x: 36, y: 234, w: 0.88, h: 0.66, slant: -2, flat: 0.9, ir: 0.8, bt: 7, by: 5, under: 1 }, n: ['hook', 276], m: [316, 0.95], ear: 80 },
  // Kamome Island: Oda's little brother and her mother
  riku: { ...KAM, ...TAN, name: 'Riku', num: 0, slim: 0.74, wide: 0.78, kit: '#fff3d6', kitD: '#e2cc9a', trim: '#e8352b', style: 'cowlick', hair: '#2f3b63', hairD: '#1c2442', hl: '#5d74ab', eye: '#3fbf8f', eyeD: '#0f5a44',
    f: { t: 80, c: 90, j: 64, jy: 274, h: 14, cy: 306, r: 1 }, e: { x: 44, y: 238, w: 1.16, h: 1.44, slant: -3, flat: 0, ir: 1.14, bt: 6, by: -6 }, n: ['button', 262], m: [286, 0.8] },
  nurse: { ...KAM, ...TAN, noTie: true, name: '', num: 0, cap: true, plain: true, slim: 0.9, wide: 0.9, kit: '#fff6e2', kitD: '#dfcba0', trim: '#c98f55', shorts: '#c98f55', shortsD: '#94622f', style: 'bun', hair: '#2f3b63', hairD: '#1c2442', hl: '#5d74ab', eye: '#3fbf8f', eyeD: '#0f5a44',
    f: { t: 76, c: 79, j: 60, jy: 288, h: 16, cy: 326, r: 0.9 }, e: { x: 40, y: 232, w: 1.08, h: 1, slant: -4, flat: 0.3, ir: 1, bt: 6, by: -2, under: 1 }, n: ['button', 260], m: [290, 1] },
}

CAST.rikuAsleep = { ...CAST.riku, mask: true }
CAST.kicker = { ...CAST.toma, name: '', num: 0, hood: true, kit: '#6d7a8c', kitD: '#4a5566', trim: '#8c99aa', shorts: '#2b3547', shortsD: '#1a2230', sock: '#2b3547', sockD: '#1a2230' }

// o eye opening, iris size, bi/bo inner and outer brow, press: how hard the brow crushes the inner lid, m: [resting mouth, moving mouth]
const MOOD = {
  calm: { o: 1, iris: 1, bi: 0, bo: 0, press: 0, m: ['flat', 'talk'] },
  think: { o: 0.8, iris: 1, bi: 5, bo: 3, press: 0.1, m: ['flat', 'talk'] },
  hurt: { o: 0.74, iris: 1, bi: -11, bo: 9, press: 0, m: ['low', 'talk'], shade: 0.16, wet: 1 },
  cry: { o: 0.5, iris: 1, bi: -16, bo: 9, press: 0, m: ['low', 'low'], wet: 1, tears: 1, flush: 1 },
  shock: { o: 1.3, iris: 0.6, bi: -14, bo: -9, press: 0, m: ['oh', 'talk'], shade: 0.2, sweat: 1 },
  angry: { o: 0.8, iris: 0.84, bi: 16, bo: -4, press: 0.6, m: ['tight', 'snarl'], shade: 0.26, furrow: 1 },
  snap: { o: 0.9, iris: 0.78, bi: 17, bo: -7, press: 0.55, m: ['snarl', 'grit'], furrow: 1, flush: 1, jaw: 5 },
  shout: { o: 1.06, iris: 0.66, bi: 19, bo: -11, press: 0.52, m: ['shout', 'snarl'], furrow: 1, flush: 1, strain: 1, jaw: 18 },
  tense: { o: 0.92, iris: 0.9, bi: 10, bo: 0, press: 0.3, m: ['grit', 'talk'], furrow: 1, sweat: 1 },
  focus: { o: 0.96, iris: 1.04, bi: 9, bo: -4, press: 0.28, m: ['flat', 'talk'], glow: 1, sweat: 1 },
  joy: { o: 0.5, iris: 1, bi: -9, bo: -6, press: 0, m: ['laugh', 'talk'] },
  smile: { o: 0.84, iris: 1, bi: -3, bo: -1, press: 0, m: ['smile', 'talk'] },
  bored: { o: 0.62, iris: 1, bi: 0, bo: 1, press: 0, m: ['flat', 'talk'] },
  sleep: { o: 0.02, iris: 1, bi: -4, bo: 2, press: 0, m: ['flat', 'flat'] },
  cold: { o: 0.7, iris: 0.8, bi: 8, bo: -3, press: 0.3, m: ['flat', 'talk'], shade: 0.24 },
}
// mouths are drawn around (0, 0). None of the angry ones turn up at the corners.
const DARK = '#5e1622', TOOTH = '#fffdf6'
const MOUTH = {
  flat: () => ln('M-17 1 Q0 3 18 0', 3.2) + ln('M-6 11 Q1 13 8 11', 2, 0.4),
  low: () => ln('M-17 5 Q0 -6 17 5', 3.2) + ln('M-6 13 Q0 11 7 13', 2, 0.45),
  tight: () => ln('M-21 5 Q-10 -4 0 -3 Q11 -4 22 5', 3.8) + ln('M-26 -1 Q-29 6 -25 13 M27 -1 Q30 6 26 13', 2.4, 0.6) + ln('M-9 12 Q0 8 9 12', 2.4, 0.5),
  talk: () => p('M-12 -1 Q0 -7 13 -1 Q12 12 0 13 Q-11 12 -12 -1Z', DARK, 3) + flat('M-9 0 Q0 -4 10 0 L9 3 Q0 0 -8 3Z', TOOTH),
  oh: () => p('M-10 -3 Q0 -12 11 -3 Q14 14 1 17 Q-12 14 -10 -3Z', DARK, 3.2),
  smile: () => ln('M-17 -2 Q0 9 18 -3', 3.2) + ln('M-20 -5 Q-17 -4 -16 0 M20 -6 Q18 -4 17 -1', 2, 0.6),
  laugh: () => p('M-27 -7 Q0 0 28 -8 Q27 27 2 31 Q-23 29 -27 -7Z', DARK, 3.6) + flat('M-23 -4 Q0 3 24 -5 L22 5 Q0 11 -21 5Z', TOOTH) + flat('M-13 22 Q1 11 15 21 Q8 28 1 28 Q-7 28 -13 22Z', '#d8635f') + ln('M-33 -12 Q-31 -6 -27 -5 M34 -13 Q32 -7 28 -6', 2.4, 0.6),
  grit: () => p('M-25 7 Q-22 -8 0 -9 Q22 -8 26 7 Q22 15 0 13 Q-20 15 -25 7Z', TOOTH, 3.4) + ln('M-23 5 Q0 -1 24 5 M-13 -6 V11 M-4 -8 V12 M6 -8 V12 M15 -6 V11', 1.8, 0.7) + ln('M-31 -4 Q-35 6 -29 16 M32 -4 Q36 6 30 16', 2.6, 0.65),
  snarl: () => p('M-27 10 Q-28 -9 -6 -11 Q16 -16 28 -2 Q30 8 25 17 Q4 26 -20 21 Q-27 17 -27 10Z', DARK, 3.6) + flat('M-24 6 Q-23 -6 -5 -8 Q15 -12 25 -1 L23 6 Q2 -3 -21 9Z', TOOTH) + flat('M-19 18 Q3 23 23 14 L22 9 Q2 16 -20 12Z', TOOTH) + ln('M-14 -7 L-12 3 M-3 -9 L-2 0 M8 -11 L8 0 M17 -8 L16 2', 1.6, 0.55) + ln('M-36 -10 Q-41 4 -33 20 M36 -16 Q43 0 35 18', 2.8, 0.7),
  shout: () => p('M-31 10 Q-31 -17 -2 -20 Q28 -20 32 8 Q37 36 21 44 Q0 50 -20 45 Q-36 38 -31 10Z', DARK, 3.8) + flat('M-27 4 Q-25 -14 -2 -16 Q24 -15 28 3 L25 10 Q0 -4 -24 11Z', TOOTH) + flat('M-19 42 Q0 47 20 41 L20 33 Q0 40 -20 34Z', TOOTH) + flat('M-14 32 Q0 14 15 31 Q0 40 -14 32Z', '#d8635f') + ln('M-15 -11 L-13 4 M-5 -14 L-4 0 M6 -14 L5 0 M16 -12 L14 3', 1.6, 0.5) + ln('M-41 -14 Q-49 8 -40 32 M41 -15 Q50 8 41 31', 3, 0.75),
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
  bowl: {
    back: (c) => p('M112 250 Q86 160 118 106 Q154 56 204 58 Q262 58 290 108 Q312 164 288 250Z', c.hairD, 3.6),
    front: (c) => cap(c) + locks([[116, 160, 136, 128, 118, 248, -8], [130, 136, 160, 124, 144, 198, -4], [154, 128, 186, 120, 172, 200, -2], [180, 122, 214, 120, 200, 202, 0], [208, 120, 242, 124, 228, 200, 2], [236, 124, 268, 136, 256, 198, 4], [264, 128, 284, 160, 282, 248, 8]], c.hair) + shine(c),
    shade: 'M112 150 H288 V216 Q200 200 112 216Z',
  },
  curly: {
    back: (c) => p('M118 236 Q98 214 108 192 Q88 172 104 148 Q92 120 118 108 Q118 78 148 78 Q164 48 194 62 Q220 42 242 66 Q274 62 280 94 Q308 106 298 136 Q316 158 298 180 Q310 208 284 236Z', c.hairD, 3.6),
    front: (c) => p('M112 188 Q100 168 116 152 Q104 126 130 116 Q134 88 162 94 Q180 68 206 84 Q232 70 246 94 Q276 94 276 122 Q300 136 286 158 Q300 176 286 190 Q276 184 272 168 Q258 178 246 162 Q234 178 218 160 Q204 178 188 160 Q172 178 158 162 Q144 178 130 166 Q126 184 112 188Z', c.hair, 3.6) + strands('M138 130 q12 -16 26 -4 q-4 14 -14 10 M184 108 q14 -14 26 0 q-6 14 -16 8 M232 112 q14 -10 22 4 q-6 12 -14 6 M160 146 q10 -8 18 2 M210 142 q12 -10 20 2 M252 146 q10 -6 14 4', c) + `<path d="M130 122 q10 -14 24 -14 M176 92 q14 -12 28 -4" fill="none" stroke="${c.hl}" stroke-width="6" stroke-linecap="round"/>`,
    shade: 'M112 150 H288 V182 L272 176 L246 176 L218 176 L188 176 L158 178 L130 182 L112 196Z',
  },
  crop: {
    back: (c) => p('M112 214 Q104 150 124 112 Q156 72 204 74 Q254 74 280 112 Q298 152 288 214Z', c.hairD, 3.6),
    front: (c) => p('M124 154 Q120 104 158 80 L166 62 L178 76 L190 54 L202 72 L218 54 L226 74 L244 64 L248 84 Q282 106 276 154 Q262 134 246 140 L232 132 L216 142 L200 131 L184 142 L168 132 L154 141 Q138 134 124 154Z', c.hair, 3.6) + flat('M146 112 L160 94 L168 106 L186 88 L194 102 L212 90 L222 104 L240 96 L252 114 Q200 98 146 112Z', c.hl, 0.7),
    shade: 'M108 140 H292 V160 Q200 146 108 164Z',
  },
  buzz: {
    back: (c) => p('M120 206 Q108 142 132 104 Q160 76 202 76 Q246 76 270 104 Q292 142 280 206Z', c.hair, 3.6),
    front: (c) => p('M122 176 Q118 118 148 96 Q200 74 254 96 Q282 118 278 176 L270 152 L254 138 Q200 126 148 138 L130 152Z', c.hair, 3.4) + strands('M150 110 l4 8 M170 100 l3 9 M192 96 l1 9 M214 96 l-1 9 M234 101 l-3 9 M252 111 l-4 8 M160 122 l3 7 M184 114 l1 8 M206 113 l0 8 M228 116 l-2 8', { hairD: c.hl }),
    shade: 'M112 140 H288 V154 Q200 142 112 158Z',
  },
  slick: {
    back: (c) => p('M116 232 Q100 146 128 104 Q160 66 206 66 Q252 66 276 106 Q302 150 284 232Z', c.hairD, 3.6),
    front: (c) => p('M122 184 Q112 118 148 82 Q204 48 256 84 Q290 122 278 184 Q276 150 258 128 Q236 112 212 122 L200 114 L186 122 Q158 116 140 134 Q124 154 122 184Z', c.hair, 3.6) + strands('M150 126 Q150 92 182 72 M172 120 Q172 90 198 68 M200 112 Q204 86 216 70 M226 116 Q230 92 236 78 M250 124 Q256 104 254 90', c) + flat('M150 104 Q200 70 254 104 Q240 92 200 90 Q164 92 150 104Z', c.hl, 0.8),
    shade: 'M116 130 H284 V152 Q236 122 212 134 L200 126 L186 134 Q150 130 116 164Z',
  },
  fringe: {
    back: (c) => p('M112 262 Q90 168 120 108 Q154 56 206 58 Q262 58 288 110 Q308 168 280 252Z', c.hairD, 3.6),
    front: (c) => p('M116 262 Q96 146 142 88 Q200 52 258 88 Q300 132 280 236 L272 176 Q262 140 238 118 Q226 170 186 206 Q150 226 128 214 Q128 240 116 262Z', c.hair, 3.6) + strands('M216 84 Q212 150 160 208 M194 80 Q180 144 138 202 M170 86 Q150 130 126 180 M240 96 Q266 130 270 170', c) + flat('M134 132 L148 106 L158 118 L178 90 L190 104 L214 88 L226 102 L250 104 L264 126 Q240 108 200 110 Q160 112 134 132Z', c.hl, 0.8),
    shade: 'M112 140 H288 V190 Q266 150 244 132 Q230 184 190 216 Q150 236 112 224Z',
  },
}

Object.assign(STYLE, {
  // short and messy, pushed up by a twisted white headband
  tuft: {
    back: (c) => p('M116 226 Q104 156 124 114 Q156 74 204 74 Q254 74 280 114 Q298 156 284 226Z', c.hairD, 3.6) + locks([[122, 120, 156, 92, 104, 60, -6], [146, 98, 186, 78, 142, 26, -8], [176, 84, 218, 76, 190, 10, -4], [208, 78, 248, 90, 240, 16, 6], [238, 90, 276, 118, 288, 46, 8]], c.hairD),
    front: (c) => p('M118 172 Q114 118 150 92 Q200 70 252 92 Q288 118 282 172Z', c.hair, 3.4) + locks([[128, 126, 160, 104, 132, 58, -6], [154, 106, 192, 92, 168, 34, -6], [186, 94, 224, 94, 212, 26, 2], [218, 96, 254, 108, 258, 42, 6], [246, 108, 276, 134, 290, 78, 6]], c.hair)
      + p('M110 158 Q200 128 290 158 L291 184 Q200 154 109 184Z', '#fffdf4', 3.6) + ln('M132 150 l10 22 M158 143 l10 23 M186 139 l9 23 M214 139 l8 23 M242 143 l7 23 M266 150 l6 22', 2.6, 0.7)
      + p('M282 160 L322 138 L314 168 L330 188 L286 180Z', '#fffdf4', 3.2),
    shade: 'M108 176 H292 V196 Q200 170 108 198Z',
  },
  // sides shaved short, the rest tied on top
  knot: {
    back: (c) => p('M170 78 Q160 30 200 26 Q242 30 232 78Z', c.hair, 3.6) + p('M116 204 Q106 140 130 104 Q160 74 202 74 Q246 74 272 104 Q296 140 284 204Z', c.hl, 3.6),
    front: (c) => p('M128 170 Q126 112 158 86 Q200 66 244 86 Q276 112 272 170 Q262 136 236 124 Q200 112 164 124 Q138 136 128 170Z', c.hair, 3.4) + strands('M150 124 Q160 96 194 78 M178 114 Q184 92 200 78 M222 114 Q216 92 204 78 M252 124 Q240 96 210 78', c) + p('M172 74 Q200 86 230 74 L228 62 Q200 72 174 62Z', '#e8352b', 3),
    shade: 'M112 140 H288 V160 Q240 128 200 126 Q160 128 112 166Z',
  },
  flattop: {
    back: (c) => p('M112 210 Q104 140 118 82 Q200 56 284 82 Q298 140 288 210Z', c.hairD, 3.6),
    front: (c) => p('M116 168 L118 66 L136 72 L150 60 L168 68 L186 57 L204 66 L222 56 L238 67 L256 60 L268 70 L284 66 L284 168 L270 144 Q200 128 130 144Z', c.hair, 3.6) + strands('M140 84 v26 M164 80 v24 M190 78 v22 M216 78 v22 M240 80 v24 M262 84 v26', { hairD: c.hl }),
    shade: 'M108 142 H292 V162 Q200 146 108 166Z',
  },
  curtain: {
    back: (c) => p('M106 300 Q88 170 120 106 Q154 58 204 60 Q258 58 286 108 Q312 172 294 300 L262 312 L140 312Z', c.hairD, 3.6),
    front: (c) => p('M200 98 Q196 78 176 78 Q132 86 114 140 Q100 200 112 296 Q128 292 134 268 Q128 196 158 160 Q188 132 200 98Z', c.hair, 3.6) + p('M200 98 Q206 76 228 78 Q270 88 288 140 Q302 200 290 296 Q274 292 268 268 Q274 196 246 160 Q214 132 200 98Z', c.hair, 3.6) + strands('M186 96 Q146 128 126 220 M168 90 Q128 130 118 200 M214 96 Q256 128 276 220 M234 90 Q274 130 284 200', c),
    shade: 'M112 140 H288 V230 L268 232 Q268 190 244 168 Q214 144 200 118 Q186 144 158 168 Q134 190 134 232 L112 230Z',
  },
  swoop: {
    back: (c) => p('M114 232 Q98 156 122 108 Q156 58 206 60 Q260 60 284 108 Q306 156 286 232Z', c.hairD, 3.6),
    front: (c) => p('M118 192 Q112 140 134 120 Q128 70 186 50 Q256 32 300 74 Q284 76 280 88 Q300 112 284 192 Q280 160 258 142 Q220 152 176 144 Q140 144 118 192Z', c.hair, 3.6) + strands('M142 126 Q152 82 214 62 M168 132 Q180 94 246 70 M206 138 Q222 106 270 84', c) + flat('M150 106 Q176 70 236 60 Q196 80 178 112Z', c.hl, 0.75),
    shade: 'M112 150 H288 V170 Q250 152 214 162 Q160 156 112 206Z',
  },
})

Object.assign(STYLE, {
  // straight cut fringe and two thick braids
  braids: {
    back: (c) => p('M110 236 Q92 156 120 106 Q154 60 204 60 Q258 60 286 108 Q310 158 290 236Z', c.hairD, 3.6) + [-1, 1].map((s) => {
      const X = (v) => 200 + s * v
      return [0, 1, 2, 3].map((i) => p(`M${X(72 + i * 5)} ${250 + i * 34} Q${X(118 + i * 3)} ${246 + i * 34} ${X(112 + i * 3)} ${284 + i * 34} Q${X(94)} ${304 + i * 34} ${X(76 + i * 4)} ${288 + i * 34}Z`, c.hair, 3.4)).join('') + p(`M${X(84)} 384 H${X(116)} L${X(114)} 398 H${X(86)}Z`, '#ffb52e', 3) + p(`M${X(88)} 398 H${X(112)} Q${X(118)} 428 ${X(98)} 444 Q${X(82)} 424 ${X(88)} 398Z`, c.hair, 3.4)
    }).join(''),
    front: (c) => p('M112 250 Q98 128 148 86 Q200 56 254 86 Q302 128 288 250 L272 236 Q276 196 270 178 L246 184 L238 174 L218 186 L202 174 L184 186 L166 174 L152 184 L130 178 Q124 196 128 236Z', c.hair, 3.6) + strands('M200 72 V160 M176 80 Q166 120 168 168 M226 80 Q236 120 234 168 M150 96 Q138 130 140 172 M252 96 Q264 130 260 172', c) + flat('M136 134 Q164 98 200 96 Q240 98 266 134 Q236 116 200 114 Q164 116 136 134Z', c.hl, 0.8),
    shade: 'M112 170 H288 V206 Q200 194 112 206Z',
  },
  // a knotted cloth with hair escaping under it
  bandana: {
    back: (c) => p('M116 250 Q100 156 126 110 Q160 70 204 70 Q250 70 276 110 Q300 156 284 250 L266 262 L262 240 L136 240 L132 264Z', c.hairD, 3.6) + p('M280 140 L334 124 L318 152 L342 178 L282 168Z', '#74204c', 3.4),
    front: (c) => locks([[126, 150, 156, 144, 132, 214, -8], [150, 146, 182, 140, 160, 196, -4], [178, 142, 212, 140, 202, 188, 2], [208, 140, 244, 146, 236, 198, 4], [240, 146, 276, 152, 272, 216, 8]], c.hair) + p('M112 164 Q108 96 152 74 Q200 54 250 74 Q292 96 288 164 Q200 122 112 164Z', '#a5346f', 3.6) + flat('M228 74 Q286 96 284 156 Q262 144 240 138 Q250 100 228 74Z', '#74204c') + ln('M116 150 Q200 108 284 150', 2.6, 0.55) + [[150, 104], [190, 86], [230, 100], [170, 124], [212, 118]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.5" fill="#ffe9c9"/>`).join(''),
    shade: 'M112 156 H288 V188 Q200 160 112 192Z',
  },
  mohawk: {
    back: (c) => p('M118 212 Q106 146 130 108 Q160 80 202 80 Q246 80 272 108 Q294 146 282 212Z', c.hl, 3.4) + locks([[172, 90, 206, 78, 154, 16, -6], [186, 82, 222, 80, 190, -4, -2], [200, 80, 236, 90, 236, 10, 4]], c.hairD),
    front: (c) => p('M166 142 Q158 96 176 70 Q200 58 226 70 Q242 96 236 142 L222 126 L212 146 L200 126 L188 146 L180 126Z', c.hair, 3.4) + locks([[164, 104, 190, 84, 146, 36, -6], [176, 88, 208, 76, 176, 4, -4], [194, 78, 228, 82, 216, 0, 3], [212, 82, 240, 106, 254, 34, 6]], c.hair) + strands('M136 118 l6 9 M148 106 l5 9 M252 106 l-5 9 M264 118 l-6 9 M130 136 l7 8 M270 136 l-7 8', { hairD: c.hairD }),
    shade: 'M160 140 H240 V158 Q200 148 160 158Z',
  },
  // long hair pulled up high, strands loose at the sides
  topknot: {
    back: (c) => p('M206 70 Q214 12 262 10 Q318 14 322 78 Q330 150 302 214 Q300 140 276 96 Q250 62 232 82Z', c.hairD, 3.6) + p('M114 226 Q100 148 126 106 Q158 68 204 68 Q252 68 278 106 Q300 148 286 226Z', c.hairD, 3.6),
    front: (c) => p('M116 190 Q110 116 150 88 Q200 60 252 88 Q290 116 284 190 Q276 152 252 136 Q214 116 200 116 Q168 118 144 138 Q124 156 116 190Z', c.hair, 3.6) + locks([[116, 170, 134, 148, 112, 288, -10], [268, 148, 286, 172, 288, 280, 10]], c.hair) + strands('M136 146 Q160 100 212 78 M166 124 Q188 94 220 78 M212 116 Q222 94 228 80 M252 134 Q246 104 234 82', c) + p('M206 74 L242 64 L246 82 L212 90Z', '#ffb52e', 3),
    shade: 'M112 150 H288 V170 Q240 130 200 130 Q158 132 112 178Z',
  },
  // a cap pulled low
  visor: {
    back: (c) => p('M114 246 Q102 160 126 112 Q160 72 204 72 Q250 72 276 112 Q300 160 288 246 L264 236 L136 236Z', c.hairD, 3.6),
    front: (c) => locks([[116, 166, 138, 158, 114, 240, -6], [262, 158, 286, 166, 288, 238, 6]], c.hair) + p('M112 158 Q106 84 154 64 Q200 46 250 64 Q294 84 288 158 Q200 130 112 158Z', '#a5346f', 3.6) + flat('M232 60 Q292 84 286 154 Q264 146 244 142 Q252 98 232 60Z', '#74204c') + p('M112 158 Q200 124 288 158 Q306 178 290 188 Q200 150 108 188 Q94 176 112 158Z', '#ffb52e', 3.6) + `<text x="200" y="118" text-anchor="middle" font-family="'Bricolage Grotesque Variable',sans-serif" font-weight="800" font-size="44" fill="#ffe9c9">N</text>`,
    shade: 'M108 176 H292 V214 Q200 186 108 214Z',
  },
  cowlick: {
    back: (c) => p('M112 226 Q98 150 124 108 Q158 66 204 66 Q254 66 280 108 Q304 150 288 226Z', c.hairD, 3.6) + locks([[186, 74, 212, 72, 214, 18, 14], [204, 72, 226, 78, 248, 34, 10]], c.hairD),
    front: (c) => cap(c) + locks([[116, 156, 144, 128, 112, 214, -8], [138, 132, 170, 122, 146, 190, -8], [164, 124, 200, 118, 176, 196, -4], [196, 118, 232, 122, 222, 192, 6], [226, 122, 260, 134, 254, 188, 6], [254, 130, 284, 158, 288, 212, 8]], c.hair) + shine(c),
    shade: 'M112 150 H288 V208 Q200 192 112 208Z',
  },
  bun: {
    back: (c) => p('M116 236 Q102 150 128 106 Q160 70 204 70 Q250 70 276 106 Q300 150 284 236Z', c.hairD, 3.6) + p('M160 84 Q156 34 200 32 Q246 34 240 84Z', c.hair, 3.6),
    front: (c) => p('M116 206 Q108 116 152 86 Q200 62 252 86 Q292 116 284 206 Q276 156 244 132 Q206 152 160 156 Q128 168 116 206Z', c.hair, 3.6) + strands('M240 128 Q216 96 176 84 M226 138 Q190 112 146 112', c),
    shade: 'M112 160 H288 V180 Q240 146 200 166 Q150 170 112 206Z',
  },
})

Object.assign(STYLE, {
  // a straight cut fringe, cheek-length side locks and long straight hair behind
  hime: {
    back: (c) => p('M106 420 Q90 170 122 104 Q156 58 204 58 Q258 58 284 104 Q312 170 296 420 L262 404 L140 404Z', c.hairD, 3.6),
    front: (c) => p('M116 190 Q104 116 150 86 Q200 60 252 86 Q296 116 284 190 L268 184 L252 192 L236 184 L218 192 L200 184 L182 192 L164 184 L148 192 L132 184Z', c.hair, 3.6) + p('M110 150 L136 158 L140 300 L112 306 Q100 230 110 150Z', c.hair, 3.4) + p('M290 150 L264 158 L260 300 L288 306 Q300 230 290 150Z', c.hair, 3.4) + strands('M200 76 V170 M176 82 Q166 124 168 174 M226 82 Q236 124 234 174 M150 98 Q140 134 142 176 M252 98 Q262 134 260 176 M124 176 V286 M276 176 V286', c) + p('M258 96 L278 84 L284 104 L266 114Z', '#ffe7a0', 3),
    shade: 'M112 178 H288 V212 Q200 202 112 212Z',
  },
  waves: {
    back: (c) => p('M112 286 Q88 260 104 226 Q86 190 108 160 Q100 110 144 82 Q200 52 256 82 Q300 110 294 160 Q314 192 296 226 Q312 262 288 286 Q272 304 256 288 L144 288 Q126 304 112 286Z', c.hairD, 3.6),
    front: (c) => p('M204 92 Q176 70 142 94 Q108 124 118 162 Q104 188 120 214 Q112 238 126 254 Q142 236 134 212 Q150 190 144 168 Q172 150 204 92Z', c.hair, 3.6) + p('M204 92 Q238 66 268 96 Q296 126 284 164 Q298 190 282 216 Q290 240 276 254 Q260 236 268 212 Q252 190 258 170 Q224 150 204 92Z', c.hair, 3.6) + strands('M190 92 Q150 118 134 170 Q124 196 132 230 M218 92 Q254 118 268 170 Q278 196 270 230', c) + flat('M150 112 Q168 88 194 92 Q168 108 156 132Z M254 116 Q240 92 220 94 Q238 108 246 132Z', c.hl, 0.8),
    shade: 'M112 150 H288 V196 L262 184 Q222 162 204 116 Q176 162 140 184 L112 200Z',
  },
  quiff: {
    back: (c) => p('M116 214 Q106 146 130 106 Q160 76 202 76 Q246 76 272 106 Q296 146 284 214Z', c.hl, 3.6),
    front: (c) => p('M126 164 Q120 112 146 96 Q132 44 194 30 Q262 16 296 58 Q278 62 276 76 Q294 98 276 164 Q264 128 238 120 Q196 132 160 122 Q138 132 126 164Z', c.hair, 3.6) + strands('M156 110 Q160 62 224 46 M184 118 Q190 74 254 56 M216 120 Q226 86 268 74', c) + flat('M164 92 Q184 54 240 42 Q204 62 188 98Z', c.hl, 0.8),
    shade: 'M112 142 H288 V158 Q240 130 200 138 Q150 132 112 168Z',
  },
  sidetail: {
    back: (c) => p('M112 230 Q96 156 122 108 Q156 64 204 64 Q254 64 280 108 Q306 156 288 230Z', c.hairD, 3.6) + p('M276 210 Q330 214 336 282 Q340 350 308 392 Q300 340 284 304 Q264 256 276 210Z', c.hair, 3.6) + p('M270 214 L296 202 L304 222 L278 234Z', '#ffe7a0', 3),
    front: (c) => cap(c) + locks([[114, 154, 140, 128, 112, 224, -8], [132, 134, 176, 116, 132, 204, -14], [160, 120, 214, 106, 162, 192, -20], [196, 108, 250, 112, 220, 178, -22], [240, 112, 284, 150, 286, 214, 12]], c.hair) + shine(c),
    shade: 'M112 150 H288 V206 L262 190 L226 192 L170 204 L134 216 L112 224Z',
  },
  beanie: {
    back: (c) => p('M112 240 Q102 160 126 116 H276 Q300 160 288 240 L264 232 L136 232Z', c.hairD, 3.6),
    front: (c) => locks([[116, 172, 142, 162, 114, 232, -6], [138, 164, 168, 160, 144, 208, -4], [234, 160, 262, 164, 258, 208, 4], [260, 162, 286, 172, 288, 230, 6]], c.hair) + `<circle cx="204" cy="40" r="20" fill="#ffe7a0" stroke="${INK}" stroke-width="3.6"/>` + p('M110 156 Q104 60 200 52 Q296 60 292 156Z', '#6a58a8', 3.6) + ln('M144 74 Q132 110 134 148 M172 60 Q164 104 166 146 M230 60 Q238 104 236 146 M260 74 Q270 110 268 148 M200 56 V146', 2.4, 0.5) + p('M104 148 Q200 122 296 148 L294 184 Q200 158 106 184Z', '#ffe7a0', 3.6),
    shade: 'M108 180 H292 V204 Q200 180 108 204Z',
  },
  parted: {
    back: (c) => p('M116 226 Q104 150 130 108 Q160 74 204 74 Q250 74 274 108 Q298 150 284 226Z', c.hairD, 3.6),
    front: (c) => p('M122 192 Q112 116 158 88 Q176 80 170 100 Q204 66 252 90 Q290 116 280 192 L272 156 Q244 124 172 116 Q142 128 132 160Z', c.hair, 3.6) + strands('M182 104 Q226 92 264 130 M186 112 Q230 108 270 148 M158 104 Q136 122 130 156', c),
    shade: 'M112 142 H288 V160 Q240 130 174 128 Q140 140 112 176Z',
  },
  // welding goggles pushed up into rough hair
  weld: {
    back: (c) => p('M114 224 Q102 150 126 108 Q158 70 204 70 Q252 70 278 108 Q300 150 286 224Z', c.hairD, 3.6) + locks([[118, 190, 134, 226, 104, 252, -4], [266, 226, 284, 190, 298, 250, 4]], c.hairD),
    front: (c) => p('M116 176 Q108 112 152 84 Q200 60 250 84 Q292 112 284 176 Q266 138 200 134 Q134 138 116 176Z', c.hair, 3.6) + locks([[140, 92, 176, 78, 146, 48, -4], [172, 80, 208, 74, 186, 34, -2], [204, 74, 240, 82, 230, 40, 4], [236, 82, 268, 102, 276, 58, 4], [118, 150, 138, 128, 112, 214, -4], [262, 128, 282, 150, 288, 212, 4]], c.hair)
      + p('M110 142 Q200 112 290 142 L290 160 Q200 130 110 160Z', '#8a5a34', 3.4) + [-1, 1].map((s) => `<circle cx="${200 + s * 32}" cy="128" r="27" fill="#d9a441" stroke="${INK}" stroke-width="4"/><circle cx="${200 + s * 32}" cy="128" r="18" fill="#3a3230" stroke="${INK}" stroke-width="3"/>` + flat(`M${188 + s * 32} 126 Q${192 + s * 32} 114 ${206 + s * 32} 115 L${194 + s * 32} 134Z`, '#ffcf7a')).join(''),
    shade: 'M108 156 H292 V178 Q200 156 108 182Z',
  },
  spikes: {
    back: (c) => locks([[116, 170, 126, 118, 70, 132, 0], [120, 130, 146, 94, 82, 72, -4], [142, 100, 180, 78, 120, 22, -6], [176, 84, 220, 76, 186, -6, -2], [214, 78, 256, 92, 254, 4, 4], [250, 92, 280, 126, 314, 50, 6], [274, 122, 286, 172, 332, 118, 2]], c.hairD) + p('M116 220 Q104 150 128 110 Q160 76 204 76 Q250 76 274 110 Q298 150 284 220Z', c.hairD, 3.6),
    front: (c) => p('M118 172 Q110 116 150 90 Q200 68 252 90 Q290 116 282 172 L266 144 L250 152 L238 134 L220 148 L202 130 L184 148 L166 134 L150 152 L134 144Z', c.hair, 3.4) + locks([[124, 128, 154, 98, 104, 64, -6], [150, 102, 188, 86, 150, 24, -6], [184, 90, 222, 88, 208, 14, 2], [218, 90, 254, 106, 266, 32, 6], [248, 106, 278, 136, 306, 82, 4]], c.hair) + flat('M146 122 L162 100 L170 112 L190 94 L198 108 L218 94 L226 110 L246 104 L254 124 Q200 106 146 122Z', c.hl, 0.7),
    shade: 'M112 148 H288 V170 Q200 154 112 176Z',
  },
  hardhat: {
    back: (c) => p('M112 226 Q104 160 124 124 H278 Q298 160 288 226Z', c.hairD, 3.6),
    front: () => p('M106 160 Q100 78 154 56 Q200 42 250 56 Q300 78 294 160 Q200 132 106 160Z', '#ffd21f', 3.8) + flat('M236 54 Q296 78 290 154 Q264 146 246 142 Q256 96 236 54Z', '#e2a800') + p('M182 48 Q200 42 220 48 L226 138 Q200 132 176 138Z', '#ffe27a', 3.2) + p('M94 164 Q200 120 306 164 L302 184 Q200 146 98 184Z', '#ffd21f', 3.8) + `<text x="140" y="126" text-anchor="middle" font-family="'Bricolage Grotesque Variable',sans-serif" font-weight="800" font-size="30" fill="${INK}">3</text>`,
    shade: 'M100 178 H300 V212 Q200 182 100 212Z',
  },
  // one side shaved, the other falling over the cheek
  undercut: {
    back: (c) => p('M116 214 Q104 148 128 108 Q160 74 202 74 Q248 74 274 108 Q296 148 284 214Z', c.hairD, 3.6),
    front: (c) => p('M266 108 Q288 134 282 190 L272 160 Q262 136 246 124Z', c.hl, 3.2) + p('M252 116 Q240 78 196 68 Q138 66 116 112 Q98 158 104 288 Q122 282 130 252 Q136 286 124 308 Q152 288 156 242 Q166 176 252 116Z', c.hair, 3.6) + strands('M236 104 Q160 134 142 240 M220 88 Q142 118 126 236 M196 78 Q130 104 114 220', c) + flat('M136 128 Q156 88 204 86 Q168 104 152 146Z', c.hl, 0.8),
    shade: 'M112 150 H262 Q190 170 172 246 L150 292 L112 280Z',
  },
  // a work towel tied round the head
  towel: {
    back: (c) => p('M114 228 Q102 160 124 122 H278 Q300 160 286 228Z', c.hairD, 3.6) + p('M112 150 L70 126 L82 158 L64 186 L114 176Z', '#fffaf0', 3.4),
    front: (c) => locks([[120, 160, 146, 152, 122, 206, -4], [146, 154, 172, 150, 152, 190, -2], [254, 152, 280, 160, 282, 206, 4]], c.hair) + p('M110 162 Q102 92 150 70 Q200 52 252 70 Q300 92 290 162 Q200 130 110 162Z', '#fffaf0', 3.8) + flat('M236 66 Q294 90 286 156 Q264 146 244 142 Q256 100 236 66Z', '#e3d3ae') + ln('M118 144 Q200 104 284 144 M128 112 Q200 78 272 112', 2.6, 0.5) + p('M110 162 Q200 128 290 162 L290 178 Q200 144 110 178Z', '#e8352b', 3.2),
    shade: 'M108 174 H292 V198 Q200 170 108 198Z',
  },
})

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

const styleOf = (id) => HAIR[id === 'kicker' ? 'toma' : id] || STYLE[CAST[id].style]

// ---------- face ----------
/** Skull outline. t is the head turn: -1 looks left, 1 looks right. The far side narrows, features slide across. */
function skull(f, t, drop) {
  const k = (s) => (s === Math.sign(t) ? 1 - 0.2 * Math.abs(t) : 1 + 0.03 * Math.abs(t))
  const X = (s, v, sh = 0) => (200 + s * v * k(s) + t * (4 + sh)).toFixed(1)
  const cy = f.cy + drop, jy = f.jy + drop * 0.7
  const side = (s) => ({ T: X(s, f.t), T2: X(s, f.t + 2), C: X(s, f.c), J: X(s, f.j, 5), J2: X(s, f.j + 5, 4), H: X(s, f.h, 12),
    q: [X(s, f.h + (f.j - f.h) * (0.5 + 0.32 * f.r), 8), (jy + (cy - jy) * (0.5 + 0.42 * f.r)).toFixed(1)] })
  const L = side(-1), R = side(1)
  return `M${L.T} 165 C${L.T2} 192 ${L.C} 205 ${L.C} 236 C${L.C} ${jy - 26} ${L.J2} ${jy - 12} ${L.J} ${jy} Q${L.q[0]} ${L.q[1]} ${L.H} ${cy} Q${X(0, 0, 12)} ${cy + 4} ${R.H} ${cy} Q${R.q[0]} ${R.q[1]} ${R.J} ${jy} C${R.J2} ${jy - 12} ${R.C} ${jy - 26} ${R.C} 236 C${R.C} 205 ${R.T2} 192 ${R.T} 165 C${R.T} 100 ${L.T} 100 ${L.T} 165Z`
}

function eye(c, m, s, id, t) {
  const e = c.e, far = s === Math.sign(t) ? 1 - 0.26 * Math.abs(t) : 1
  const x = 200 + s * e.x * (far < 1 ? 1 - 0.12 * Math.abs(t) : 1) + t * 21, o = m.o, sl = e.slant, pr = m.press, fl = 1 - e.flat * 0.3
  const up = (d) => `C-19 ${(-23 * o * (1 - pr) * fl - d).toFixed(1)} 1 ${(-27 * o * (1 - pr * 0.45) * fl - d).toFixed(1)}`
  const oy = -4 * o - sl, lo = Math.min(o, 1.1)
  const white = `M-23 ${4 + pr * 2} ${up(0)} 25 ${oy} Q20 ${11 * lo} 4 ${13 * lo} Q-14 ${13 * lo} -23 ${4 + pr * 2}Z`
  const rx = 13 * m.iris * e.ir, ry = 17 * m.iris * e.ir / Math.max(0.8, Math.min(e.h, 1.2)), X = 1 + t * s * 5, g = `${id}${s < 0 ? 'l' : 'r'}`, T = e.bt / e.h
  const by = -29 + e.by / e.h, bi = m.bi / e.h, bo = (m.bo - sl) / e.h
  return `<g transform="translate(${x.toFixed(1)} ${e.y}) scale(${(s * e.w * far).toFixed(3)} ${e.h})">
    <clipPath id="e${g}"><path d="${white}"/></clipPath>
    <linearGradient id="g${g}" x1="0" y1="0" x2="0" y2="1"><stop offset=".1" stop-color="${c.eyeD}"/><stop offset=".62" stop-color="${c.eye}"/><stop offset="1" stop-color="${m.glow ? '#fff6c2' : c.eye}"/></linearGradient>
    <path d="${white}" fill="#fff"/>
    <g clip-path="url(#e${g})"><ellipse cx="${X}" cy="-2" rx="${rx}" ry="${ry}" fill="url(#g${g})" stroke="${c.eyeD}" stroke-width="2.4"/>
      <ellipse cx="${X}" cy="-3" rx="${rx * 0.42}" ry="${ry * 0.48}" fill="${INK}"/>
      <path d="M-26 -30 H30 V${-8 * o - sl * 0.5} Q0 ${-16 * o * (1 - pr * 0.5)} -26 0Z" fill="#3c4870" opacity=".34"/>
      <ellipse cx="${X - s * 4}" cy="-8" rx="${4.2 * m.iris * e.ir}" ry="${5 * m.iris * e.ir}" fill="#fff"/><circle cx="${X + s * 5}" cy="5" r="1.9" fill="#fff"/>
      ${m.wet ? `<path d="M-20 9 Q2 18 22 6 L20 14 H-20Z" fill="#cfeeff"/>` : ''}</g>
    <path d="M-26 ${7 + pr * 2} ${up(3.5)} 33 ${oy - 5} L25 ${oy + 2} ${`C1 ${(-22 * o * (1 - pr * 0.45) * fl).toFixed(1)} -16 ${(-18 * o * (1 - pr) * fl).toFixed(1)}`} -26 ${7 + pr * 2}Z" fill="${INK}"/>
    <path d="M-9 ${14 * lo} Q7 ${15.5 * lo} 19 ${7 * lo}" class="ln" stroke-width="2"/>
    ${pr < 0.2 ? `<path d="M-14 ${-25 * o * fl} Q4 ${-29 * o * fl} 22 ${-20 * o - sl}" class="ln" stroke-width="1.7" opacity=".55"/>` : ''}
    ${e.lash ? `<path d="M28 ${oy - 5} L40 ${oy - 11} L29 ${oy}Z M22 ${oy - 9} L32 ${oy - 18} L26 ${oy - 6}Z" fill="${INK}"/>` : ''}${e.under ? ln('M-10 20 Q5 25 18 17', 1.7, 0.55) : ''}
    ${m.furrow ? ln(`M-16 19 Q0 25 15 18`, 1.8, 0.5) : ''}
    <path d="M-23 ${by + bi} Q4 ${by - 8 + (bi + bo) / 2} 35 ${by - 1 + bo} Q8 ${by - 6 + T + (bi + bo) / 2} -21 ${by + T + bi}Z" fill="${id.startsWith('shiomi') ? '#8797a8' : c.hairD}" stroke="${id.startsWith('shiomi') ? '#8797a8' : c.hairD}" stroke-width="1.4" stroke-linejoin="round"/>
    ${id.startsWith('gou') && s > 0 ? `<path d="M14 ${by - 12 + bo} l5 18" stroke="${c.skin}" stroke-width="4"/>` : ''}</g>`
}

function nose([type, y, k = 1], t, c) {
  const d = t < -0.05 ? -1 : 1, x = 200 + t * 27, a = Math.abs(t)
  const g = (s) => `<g transform="translate(${x} ${y}) scale(${d * k} ${k})">${s}</g>`
  if (type === 'button') return g(ln('M-5 0 Q1 5 6 -1', 2.8) + flat('M-6 2 Q1 8 8 1 L6 6 Q1 10 -5 6Z', c.shade))
  if (type === 'straight') return g(ln('M3 -14 L8 1 L-1 4', 2.8) + (a > 0.4 ? ln('M-2 -34 Q-1 -22 3 -14', 2.2, 0.5) : ''))
  if (type === 'long') return g(ln(`M-2 -38 Q3 -18 9 -2 L-2 3`, 2.7) + flat('M-6 -30 L6 -4 L-4 0Z', c.shade, 0.75))
  if (type === 'hook') return g(ln('M-3 -34 Q8 -22 9 -8 Q11 2 0 3', 2.8) + ln('M-11 -1 Q-13 5 -8 6', 2.2, 0.7))
  if (type === 'broken') return g(ln('M-4 -36 L6 -24 L0 -12 L10 0', 3) + ln('M-14 -2 Q-18 7 -9 6 Q0 9 9 6 Q17 6 13 -3', 2.8) + ln('M-9 -20 L11 -26', 2.4, 0.5))
  return g(ln('M-15 -3 Q-20 7 -9 6 Q0 11 10 6 Q20 6 15 -4', 3) + ln('M-9 -18 Q-11 -8 -8 -4', 2.2, 0.5))
}

function head(id, mood, n, talk, t = 0) {
  const c = CAST[id], m = MOOD[mood] || MOOD.calm, h = styleOf(id), face = skull(c.f, t, m.jaw || 0)
  const mx = 200 + t * 18, my = c.m[0] + (m.jaw ? 2 : 0), mw = c.m[1] * (1 - 0.1 * Math.abs(t))
  const mouth = (k) => `<g transform="translate(${mx} ${my}) scale(${(t < 0 ? -1 : 1) * mw} ${0.92 + 0.08 * mw})">${MOUTH[k]()}${c.gap && (k === 'talk' || k === 'smile') ? '<rect x="-2" y="-3" width="3" height="5" fill="#5e1622"/>' : ''}</g>`
  const ex = c.ear || c.f.c + 1
  const ears = id === 'shiomi' ? '' : [-1, 1].filter((s) => Math.abs(t) < 0.45 || s !== Math.sign(t)).map((s) => `<g transform="translate(${200 + s * ex - t * 5} 238) scale(${s} 1)">${p('M-6 -20 Q15 -30 18 -8 Q17 16 -4 26Z', c.skin, 3.6)}<path d="M1 -12 Q11 -14 10 0 Q9 8 3 11" class="ln" stroke-width="2"/></g>`).join('')
  const F = (dx) => 200 + t * 20 + dx
  const extra = {
    jun: `<path d="M${F(-56)} 268 l13 -5 M${F(-58)} 278 l17 -7" stroke="${c.shade}" stroke-width="3.4" stroke-linecap="round"/>`,
    oda: `<g transform="translate(${t * 24} 0)">${p('M182 246 L220 242 L222 257 L184 261Z', '#fff4dc', 2.6)}${ln('M195 250 v6 M203 249 v6 M211 248 v6', 1.6, 0.5)}</g>`,
    toma: t > 0.45 ? '' : `<path d="M${127 - t * 4} 290 v16" stroke="#ffd21f" stroke-width="4"/><circle cx="${127 - t * 4}" cy="310" r="5.5" fill="#ffd21f" stroke="${INK}" stroke-width="2.6"/>`,
    gou: ln(`M${F(-12)} 330 q12 5 24 0`, 2.4, 0.5),
    shiomi: ln(`M${F(-36)} 272 Q${F(-43)} 286 ${F(-37)} 300 M${F(34)} 272 Q${F(42)} 286 ${F(36)} 300 M${F(-58)} 246 q-8 3 -11 8 M${F(-58)} 250 q-6 5 -7 10 M${F(54)} 246 q8 3 11 8 M${F(54)} 250 q6 5 7 10 M${F(-24)} 200 Q${F(0)} 195 ${F(24)} 200 M${F(-9)} 312 q9 3 18 0`, 2.3, 0.5),
    kuroda: ln(`M${F(-13)} 338 q13 5 26 0 M${F(0)} 338 v8`, 2.4, 0.5),
  }[id] || ''
  const beard = c.beard ? ln(`M${F(-16)} 330 l6 9 M${F(-6)} 333 l4 9 M${F(6)} 333 l0 9 M${F(16)} 330 l-3 9`, 3, 0.75) : ''
  const burn = c.burn ? `<path d="M${F(34)} 276 l22 -6 l-4 11 l16 -3 l-18 14 l-14 -4Z" fill="#c9785a" opacity=".85"/>` : ''
  const stache = c.moustache ? p(`M${F(-30)} ${c.m[0] - 8} Q${F(-16)} ${c.m[0] - 24} ${F(0)} ${c.m[0] - 16} Q${F(16)} ${c.m[0] - 24} ${F(30)} ${c.m[0] - 8} Q${F(0)} ${c.m[0] - 6} ${F(-30)} ${c.m[0] - 8}Z`, c.hair, 2.6) + ln(`M${F(-58)} 256 q-6 6 -6 14 M${F(56)} 256 q6 6 6 14 M${F(-26)} 196 Q${F(0)} 190 ${F(26)} 196`, 2.2, 0.5) : ''
  const freck = c.freckles ? [[-52, 262], [-43, 268], [-34, 262], [-46, 276], [34, 262], [43, 268], [51, 262], [44, 276]].map(([a, b]) => `<circle cx="${F(a)}" cy="${b}" r="2.4" fill="${c.shade}"/>`).join('') : ''
  const glasses = c.glasses ? `<g fill="#dff1ff" fill-opacity=".34" stroke="${INK}" stroke-width="4.2" stroke-linejoin="round"><path d="M${F(-66)} 212 H${F(-12)} L${F(-16)} 246 Q${F(-38)} 254 ${F(-60)} 244Z"/><path d="M${F(12)} 212 H${F(64 - t * 8)} L${F(58 - t * 8)} 244 Q${F(36)} 254 ${F(16)} 246Z"/></g>${ln(`M${F(-12)} 220 Q${F(0)} 214 ${F(12)} 220`, 4)}<path d="M${F(-54)} 218 l12 0 l-10 18 M${F(24)} 218 l10 0 l-9 16" fill="#fff" opacity=".7"/>` : ''
  return `<defs><clipPath id="f${n}"><path d="${face}"/></clipPath></defs>
  ${ears}${p(face, c.skin)}
  <g clip-path="url(#f${n})">${flat(t < -0.2 ? `M${136 + t * 6} 190 Q138 262 176 312 L204 366 H80 V180Z` : `M${264 + t * 4} 190 Q262 262 ${226 + t * 10} 312 L${196 + t * 14} 366 H340 V180Z`, c.shade, 0.85)}
    <g transform="translate(${t * 9} 0)">${flat(h.shade, c.shade, 0.95)}</g>
    ${c.f.r < 0.2 ? flat(`M${F(-68)} 262 L${F(-44)} 282 L${F(-52)} 306 L${F(-80)} 300Z M${F(68)} 262 L${F(44)} 282 L${F(52)} 306 L${F(80)} 300Z`, c.shade, 0.6) : ''}
    ${m.shade ? `<path d="M90 90 H310 V${mood === 'angry' || mood === 'cold' ? 238 : 206} Q200 ${mood === 'angry' || mood === 'cold' ? 252 : 222} 90 ${mood === 'angry' || mood === 'cold' ? 238 : 206}Z" fill="#33457f" opacity="${m.shade}"/>` : ''}
    ${m.flush ? `<path d="M${F(-62)} 256 Q${F(0)} 240 ${F(62)} 256 L${F(56)} 274 Q${F(0)} 262 ${F(-56)} 274Z" fill="#e4553f" opacity=".3"/>` : ''}
    ${m.furrow ? ln(`M${F(-7)} 200 L${F(-3)} 218 M${F(7)} 199 L${F(3)} 218 M${F(-10)} 236 L${F(-3)} 243 M${F(10)} 236 L${F(3)} 243`, 2.8) : ''}</g>
  ${id === 'gou' ? `<g transform="translate(${t * 8} 0)">${h.front(c)}</g>` : ''}
  <g class="eyes" style="transform-origin:200px ${c.e.y}px">${eye(c, m, -1, `${id}${n}`, t)}${eye(c, m, 1, `${id}${n}`, t)}</g>
  ${nose(c.n, t, c)}${extra}${beard}${burn}${stache}${c.mask ? p(`M${F(-46)} 262 Q${F(0)} 246 ${F(46)} 262 L${F(38)} 300 Q${F(0)} 320 ${F(-38)} 300Z`, '#fffdf4', 3.2) + ln(`M${F(-46)} 266 L${F(-82)} 246 M${F(46)} 266 L${F(82)} 246 M${F(-34)} 280 Q${F(0)} 270 ${F(34)} 280`, 2.4, 0.7) : ''}${freck}${glasses}
  <g class="${talk ? 'mouth-a' : ''}">${mouth(m.m[0])}</g>${talk ? `<g class="mouth-b">${mouth(m.m[1])}</g>` : ''}
  ${id === 'gou' ? '' : `<g transform="translate(${t * 9} 0)">${h.front(c)}</g>`}
  ${m.strain ? ln(`M${200 - Math.sign(t || 1) * 60} 178 l-8 9 l9 5 l-7 10`, 3.2, 0.85) : ''}
  ${m.tears ? [-1, 1].map((s) => { const x = F(s * c.e.x + s * 6), y = c.e.y + 17; return `<path d="M${x} ${y} Q${x + s * 5} ${y + 24} ${x + s * 3} ${y + 46}" fill="none" stroke="#fffaf0" stroke-width="5" stroke-linecap="round" opacity=".85"/>` + p(`M${x + s * 3} ${y + 40} q7 12 0 17 q-8 -4 0 -17Z`, '#fffaf0', 2) }).join('') : ''}
  ${m.sweat ? p(`M${200 + (t < 0 ? -1 : 1) * 62} 196 q12 18 3 27 q-12 2 -12 -11 q2 -9 9 -16Z`, '#d6f4ff', 2.8) : ''}`
}

function headBack(id) {
  const c = CAST[id], b = { ...c, hairD: c.hair }, short = ['buzz', 'crop', 'tuft', 'knot', 'flattop', 'mohawk', 'weld', 'spikes', 'hardhat', 'towel', 'undercut', 'quiff', 'parted'].includes(c.style) || id === 'gou'
  const mass = short ? 'M118 216 Q100 136 134 98 Q160 74 202 74 Q246 74 270 98 Q302 136 284 216 Q270 262 246 268 Q200 280 156 268 Q130 260 118 216Z'
    : 'M118 226 Q92 150 122 104 Q156 58 204 60 Q258 60 284 106 Q308 152 282 226 L272 258 L258 240 L246 278 L230 250 L214 292 L200 256 L184 290 L170 250 L154 276 L142 240 L128 256Z'
  let s = `<path d="M158 240 V350 H242 V240Z" fill="${c.shade}"/>` + (short ? [-1, 1].map((q) => p(`M${200 + q * 80} 218 q${q * 20} -8 ${q * 18} 14 q${-q * 2} 20 ${-q * 18} 22Z`, c.skin, 3.4)).join('') : '')
  s += styleOf(id).back(b) + p(mass, c.hair, 3.6) + (c.style === 'buzz' ? '' : strands('M160 96 Q138 150 146 226 M188 84 Q172 160 182 250 M218 84 Q234 160 222 246 M246 98 Q268 150 256 226', c)) + flat('M136 134 L148 112 L156 124 L172 100 L180 112 L198 94 L206 106 L226 96 L232 110 L250 108 L262 130 Q240 116 200 114 Q160 116 136 134Z', c.hl || '#b87345', 0.7)
  if (id === 'oda') s += p('M112 142 Q200 118 288 142 L288 157 Q200 134 112 157Z', '#1c5fd1', 3.4)
  if (id === 'wataru') s += p('M110 160 Q200 186 290 160 L289 184 Q200 210 111 184Z', '#fffdf4', 3.6)
  if (id === 'reiji') s += p('M112 208 Q200 190 288 208 L288 218 Q200 200 112 218Z', INK, 2)
  if (id === 'subaru') s += p('M108 184 Q100 60 200 52 Q300 60 292 184Z', '#6a58a8', 3.6) + p('M104 160 Q200 186 296 160 L294 190 Q200 216 106 190Z', '#ffe7a0', 3.6) + `<circle cx="200" cy="42" r="20" fill="#ffe7a0" stroke="${INK}" stroke-width="3.6"/>`
  if (id === 'renji') s += p('M110 150 Q200 176 290 150 L290 168 Q200 194 110 168Z', '#8a5a34', 3.4)
  if (id === 'goro') s += p('M104 176 Q100 78 154 56 Q200 42 250 56 Q300 78 296 176 Q200 196 104 176Z', '#ffd21f', 3.8)
  if (id === 'daiki') s += p('M108 178 Q102 92 150 70 Q200 52 252 70 Q300 92 292 178 Q200 200 108 178Z', '#fffaf0', 3.8) + p('M108 162 Q200 186 292 162 L291 180 Q200 204 109 180Z', '#e8352b', 3.2)
  if (id === 'gou') s += p('M110 160 Q200 186 290 160 L289 184 Q200 210 111 184Z', '#fff', 3.6)
  if (id === 'toma') s += p('M178 250 Q200 262 222 250 L240 330 Q236 400 200 452 Q172 396 162 330Z', c.hair, 3.6) + strands('M192 290 Q186 350 198 420 M212 290 Q216 340 206 400', { hairD: '#a5262c' }) + p('M172 250 Q200 266 228 250 L230 268 Q200 284 170 268Z', '#ffd21f', 3)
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

/** The red thread on Toma's right wrist. The story turns on it. */
function thread(e, h) {
  const a = Math.atan2(h[1] - e[1], h[0] - e[0]) * 57.3
  return `<g transform="translate(${h[0]} ${h[1]}) rotate(${a})"><path d="M-12 -17 Q-7 0 -12 17 M-20 -18 Q-15 0 -20 18" stroke="${INK}" stroke-width="10" fill="none"/><path d="M-12 -17 Q-7 0 -12 17 M-20 -18 Q-15 0 -20 18" stroke="#ff2b3a" stroke-width="5.5" fill="none"/><path d="M-16 16 q-10 18 -2 34 M-14 16 q8 16 2 30" stroke="#ff2b3a" stroke-width="4.5" fill="none" stroke-linecap="round"/></g>`
}

/** Yui's watch. She plans everything by it. */
function watch(e, h) {
  const a = Math.atan2(h[1] - e[1], h[0] - e[0]) * 57.3
  return `<g transform="translate(${h[0]} ${h[1]}) rotate(${a})"><path d="M-18 -17 Q-13 0 -18 17" stroke="${INK}" stroke-width="15" fill="none"/><path d="M-18 -17 Q-13 0 -18 17" stroke="#8a5a34" stroke-width="9" fill="none"/><circle cx="-15" cy="0" r="12" fill="#ffe7a0" stroke="${INK}" stroke-width="3.6"/><path d="M-15 -6 V0 L-10 3" class="ln" stroke-width="2.6"/></g>`
}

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
  gasp: { up: 2, hd: [2, 6, 3], eL: [66, 566], hL: [174, 366], eR: [334, 566], hR: [230, 366], tL: 'open', tR: 'open', front: 'LR' },
  thread: { up: 2, hd: [6, 2, 5], eR: [388, 550], hR: [430, 416], tR: 'fist', strand: [430, 400], eL: [16, 545], hL: [116, 640] },
  token: { up: -3, hd: [6, 2, 5], eR: [388, 550], hR: [430, 416], tR: 'open', coin: [448, 300], eL: [16, 545], hL: [116, 640] },
  wave: { up: 3, hd: [4, 0, 5], eR: [410, 380], hR: [470, 230], tR: 'open', eL: [16, 530], hL: [116, 632] },
  rage: { up: 6, su: -16, hd: [22, 22, 5], eL: [2, 500], hL: [-24, 640], tL: 'fist', eR: [398, 500], hR: [424, 640], tR: 'fist', kL: [118, 925], fL: [80, 1165], kR: [286, 925], fR: [322, 1165] },
  accuse: { up: 9, su: -12, hd: [30, 20, 7], eR: [426, 440], hR: [566, 396], tR: 'point', eL: [-6, 510], hL: [-46, 650], tL: 'fist', kL: [120, 925], fL: [70, 1165], kR: [300, 920], fR: [340, 1165] },
  back: { up: -7, hd: [-14, 6, -4], eL: [30, 530], hL: [-20, 660], tL: 'open', eR: [370, 530], hR: [410, 650], tR: 'open', kL: [120, 930], fL: [70, 1165] },
  down: { up: 4, hd: [8, 26, 8], eL: [80, 566], hL: [94, 716], eR: [322, 566], hR: [310, 716], tL: 'fist', tR: 'fist' },
  shirt: { hd: [6, 6, 4], eL: [66, 560], hL: [158, 640], eR: [360, 548], hR: [306, 600], front: 'LR', tR: 'fist', tL: 'fist', shirt: 1 },
  fishes: { up: 3, hd: [4, 2, 4], eR: [404, 520], hR: [452, 404], tR: 'fist', eL: [30, 545], hL: [112, 648], fish: 1 },
  side0: { up: 13, hd: [18, 10, -5], eL: [40, 540], hL: [150, 480], eR: [300, 560], hR: [236, 660], kL: [90, 890], fL: [-40, 1010], kR: [330, 860], fR: [380, 1080], front: 'R' },
  side1: { up: 11, hd: [16, 4, -4], eL: [90, 560], hL: [160, 640], eR: [280, 560], hR: [330, 660], kL: [190, 930], fL: [90, 1120], kR: [250, 920], fR: [240, 1160], front: 'R' },
  side2: { up: 13, hd: [18, 10, -5], eL: [70, 560], hL: [10, 670], eR: [330, 550], hR: [430, 470], kL: [320, 850], fL: [370, 1075], kR: [120, 890], fR: [-20, 1000], front: 'R' },
  strike: { up: -10, hd: [-4, 8, 8], eL: [10, 440], hL: [-80, 520], tL: 'open', eR: [400, 420], hR: [480, 330], tR: 'open', kL: [150, 930], fL: [110, 1165], kR: [370, 830], fR: [500, 900] },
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

export function figure(id, mood = 'calm', pose = 'stand', { back = false, talk = false, turn = 0, attrs = '', view = '-180 20 760 1200' } = {}) {
  const c = CAST[id], q = { ...STAND, ...(typeof pose === 'string' ? POSES[pose] : pose) }, n = ++uid
  const w = c.wide || 1, m = c.slim || 1, cap = !!c.cap
  const cx = (x) => 200 + (x - 200) * w
  const arm = (k) => {
    const S = [cx(k === 'L' ? 116 : 284), 412 + (q.su || 0)], e = q['e' + k], h = q['h' + k], gl = c.gloves || (c.oneGlove && k === 'R')
    const folded = h[1] < e[1] + 20
    const skin = cap ? c.kit : c.skin, dark = cap ? c.kitD : c.shade
    const upper = tube([[...S, 29 * m], [...mid(S, e, 0.45), 29 * m], [...mid(S, e, 0.8), 23 * m], [...e, 22 * m]], skin, dark)
    const fore = tube([[...e, 21 * m], [...mid(e, h, 0.28), 24.5 * m], [...mid(e, h, 0.7), 17 * m], [...h, 13.5 * m]], skin, dark, { cap: false }) + hand(q['t' + k], e, h, c, gl) + (c.thread && k === 'L' ? thread(e, h) : '') + (c.watch && k === 'R' ? watch(e, h) : '')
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
  const nw = id === 'gou' || id === 'kuroda' ? 13 : id === 'oda' || id === 'sora' ? -6 : c.team === 'TET' ? 4 : 0
  const neck = `M${170 - nw} 290 Q${172 - nw} 350 ${158 - nw} 374 Q200 420 ${242 + nw} 374 Q${228 + nw} 350 ${230 + nw} 290Z`
  const collar = cap && back ? '' : cap ? p('M164 362 L200 424 L150 436 L128 384Z', '#fff') + p('M236 362 L200 424 L250 436 L272 384Z', '#fff') + (c.noTie ? '' : p('M191 418 L209 418 L218 600 L200 622 L182 600Z', INK, 2))
    : back ? p('M160 362 Q200 384 240 362 L250 376 Q200 402 150 376Z', c.trim, 3)
    : p('M160 364 L200 432 L240 364 L254 374 L200 458 L146 374Z', c.trim, 3.2) + p('M163 368 Q200 392 237 368 L200 430Z', c.skin, 2.4) + flat('M168 372 Q200 392 234 372 L214 408 Q196 404 168 372Z', c.shade)
  const num = c.num ? `<text x="${200 + turn * 14}" y="${back ? 590 : 556}" text-anchor="middle" font-family="'Bricolage Grotesque Variable',Arial Black,sans-serif" font-weight="800" font-size="${back ? 164 : 92}" fill="${c.trim}">${c.num}</text>` : ''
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
    ${back ? '' : HD + `<g transform="translate(${-turn * 8} 0)">` + styleOf(id).back(c) + '</g></g>'}
    ${lf ? '' : arm('L')}${rf ? '' : arm('R')}
    ${p(neck, c.skin)}<g clip-path="url(#n${n})">${flat('M130 280 H270 V352 Q216 392 130 336Z', c.shade)}</g>${back ? '' : ln('M182 372 Q190 388 198 392 M222 368 Q214 384 206 390', 2.4, 0.5) + (MOOD[mood]?.strain ? ln('M176 334 Q184 360 194 384 M226 334 Q218 360 208 384 M200 344 V372', 3.2, 0.8) : '')}
    ${p(torso, c.kit)}
    <g clip-path="url(#t${n})">${flat('M262 380 H440 V800 H250 Q286 700 268 600 Q246 500 262 380Z', c.kitD)}${flat('M150 372 Q200 470 250 372 L262 380 Q206 500 140 384Z', c.kitD, 0.8)}${folds}${cap ? '' : `<path d="M${cx(108)} 384 Q${cx(140)} 560 ${cx(130)} 790 M${cx(292)} 384 Q${cx(260)} 560 ${cx(270)} 790" stroke="${c.trim}" stroke-width="8" fill="none"/>`}</g>
    ${num}${collar}
    ${cap && !c.plain ? p('M88 404 L130 388 L140 410 L94 428Z', '#ffd21f', 3) + p('M312 404 L270 388 L260 410 L306 428Z', '#ffd21f', 3) : ''}
    ${HD}${back ? headBack(id) : head(id, mood, n, talk, turn)}</g>
    ${c.hood && !back ? `<g transform="translate(${q.hd[0]} ${q.hd[1]}) rotate(${q.hd[2]} 200 345) translate(24 42) scale(.88)">${p('M200 40 Q92 44 92 190 Q92 300 128 372 L272 372 Q308 300 308 190 Q308 44 200 40Z', '#6d7a8c')}${p('M200 92 Q132 96 132 206 Q134 300 168 346 L232 346 Q266 300 268 206 Q268 96 200 92Z', '#1a2233')}${flat('M176 318 Q200 330 224 318 L214 346 Q200 354 186 346Z', '#7d7480')}</g>` : ''}
    ${lf ? arm('L') : ''}${rf ? arm('R') : ''}
    ${q.strand ? ['stroke="' + INK + '" stroke-width="15"', 'stroke="#ff2b3a" stroke-width="8"'].map((s) => `<path d="M${q.strand[0]} ${q.strand[1]} q-34 -70 6 -96 q40 -20 34 22 M${q.strand[0] + 6} ${q.strand[1] + 40} q40 30 26 84 q-10 34 12 62" fill="none" stroke-linecap="round" ${s}/>`).join('') : ''}
    ${q.coin ? `<g class="coin" transform="translate(${q.coin[0]} ${q.coin[1]})"><g><circle r="26" fill="#ffd21f" stroke="${INK}" stroke-width="4"/><circle r="17" fill="none" stroke="#b98a00" stroke-width="3"/><path d="M0 -10 V10 M-8 3 q8 11 16 0" stroke="#b98a00" stroke-width="3" fill="none"/></g></g>` : ''}</g>
  ${q.shirt ? shirtArt() : ''}${q.fish ? fishArt(462, 404) : ''}
  ${q.ball ? ballArt(...q.ball, 50) : ''}
  </svg>`
}

export function ballArt(x, y, r) {
  return `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#fff" stroke="${INK}" stroke-width="6"/><path d="M${-r * 0.3} ${-r * 0.35} L${r * 0.2} ${-r * 0.45} L${r * 0.42} 0 L${r * 0.05} ${r * 0.32} L${-r * 0.38} ${r * 0.1}Z" fill="#1c5fd1"/><path d="M${r * 0.42} 0 L${r * 0.95} ${r * 0.1} M${r * 0.05} ${r * 0.32} L${r * 0.1} ${r * 0.95} M${-r * 0.38} ${r * 0.1} L${-r * 0.9} ${r * 0.35} M${-r * 0.3} ${-r * 0.35} L${-r * 0.55} ${-r * 0.8} M${r * 0.2} ${-r * 0.45} L${r * 0.4} ${-r * 0.88}" stroke="${INK}" stroke-width="4"/><path d="M${r * 0.75} ${-r * 0.6} A${r} ${r} 0 0 1 ${-r * 0.1} ${r * 0.95} A${r * 1.3} ${r * 1.3} 0 0 0 ${r * 0.75} ${-r * 0.6}Z" fill="#9fb7c9" opacity=".6"/></g>`
}

/** Two sea bream on a string: Wataru's idea of a present. */
export function fishArt(x, y) {
  const f = (dx, r, k) => `<g transform="translate(${dx} ${66 + k}) rotate(${r})">${p('M0 -58 Q46 -10 34 62 Q26 104 4 126 L34 168 L0 156 L-34 168 L-8 126 Q-40 92 -36 40 Q-34 -14 0 -58Z', '#ff9a86', 3.8)}${flat('M-4 -40 Q-30 0 -28 48 Q-24 92 0 118 Q-10 70 -6 20Z', '#fff1de')}${ln('M14 -14 Q24 4 16 22 M8 44 q10 6 18 0 M4 66 q10 6 18 0 M2 88 q8 5 14 0', 2.6, 0.6)}<circle cx="8" cy="-24" r="8" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="9" cy="-24" r="3.4" fill="${INK}"/></g>`
  return `<g transform="translate(${x} ${y})"><path d="M0 0 L-28 20 M0 0 L30 26" stroke="${INK}" stroke-width="4" fill="none"/>${f(-34, 8, 14)}${f(36, -7, 22)}</g>`
}
/** The spare number 12 shirt Oda hands over at the harbour. */
function shirtArt() {
  return `<g transform="translate(232 640) rotate(-4)">${p('M-92 -60 L-40 -84 Q0 -58 40 -84 L92 -60 L118 0 L82 18 L72 -8 L74 150 L-74 150 L-72 -8 L-82 18 L-118 0Z', '#ffd21f')}${flat('M20 -70 L92 -60 L116 0 L82 16 L72 -8 L74 148 L30 148 Q52 40 20 -70Z', '#e2a800')}<text x="0" y="74" text-anchor="middle" font-family="'Bricolage Grotesque Variable',sans-serif" font-weight="800" font-size="92" fill="${INK}">12</text>${ln('M-60 120 l18 6 M-58 128 l18 6 M46 -20 l12 14 M58 -20 l-12 14', 3, 0.6)}</g>`
}
/** Head and shoulders only, for the small in-match call-outs. */
export const bust = (id, mood, turn = 0) => figure(id, mood, 'stand', { turn, talk: true, view: '40 40 320 330' })
