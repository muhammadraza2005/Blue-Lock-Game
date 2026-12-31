// International maritime signal flags. Used on the ship and as the game's UI markers.
const Y = '#ffd21f', R = '#e8352b', B = '#1c5fd1', W = '#ffffff'
export const FLAGS = {
  // each entry: list of [colour, x, y, w, h] in unit space, or a function for the odd shapes
  G: [[Y, 0, 0, 1, 1], [B, 1 / 6, 0, 1 / 6, 1], [B, 3 / 6, 0, 1 / 6, 1], [B, 5 / 6, 0, 1 / 6, 1]],
  I: (c, s) => { r(c, s, Y, 0, 0, 1, 1); c.fillStyle = '#10213f'; c.beginPath(); c.arc(s / 2, s / 2, s * 0.25, 0, 7); c.fill() },
  J: [[B, 0, 0, 1, 1], [W, 0, 1 / 3, 1, 1 / 3]],
  T: [[R, 0, 0, 1, 1], [W, 1 / 3, 0, 1 / 3, 1], [B, 2 / 3, 0, 1 / 3, 1]],
  O: (c, s) => { r(c, s, Y, 0, 0, 1, 1); c.fillStyle = R; c.beginPath(); c.moveTo(0, 0); c.lineTo(s, 0); c.lineTo(s, s); c.fill() },
  B: [[R, 0, 0, 1, 1]],
  S: [[W, 0, 0, 1, 1], [B, 0.3, 0.3, 0.4, 0.4]],
  K: [[Y, 0, 0, 0.5, 1], [B, 0.5, 0, 0.5, 1]],
  P: [[B, 0, 0, 1, 1], [W, 0.28, 0.28, 0.44, 0.44]],
  U: [[R, 0, 0, 1, 1], [W, 0.5, 0, 0.5, 0.5], [W, 0, 0.5, 0.5, 0.5]],
  L: (c, s) => { r(c, s, '#2f9e5b', 0, 0, 1, 1); c.fillStyle = '#fff6dc'; c.beginPath(); c.ellipse(s * 0.44, s / 2, s * 0.27, s * 0.17, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(s * 0.62, s / 2); c.lineTo(s * 0.86, s * 0.3); c.lineTo(s * 0.86, s * 0.7); c.fill() },
  E: (c, s) => { r(c, s, '#a5346f', 0, 0, 1, 1); c.strokeStyle = '#ffe9c9'; c.lineWidth = s * 0.09; for (const k of [0.24, 0.48, 0.72]) { c.beginPath(); c.arc(0, s / 2, s * k, -1, 1); c.stroke() } },
  W: (c, s) => { r(c, s, '#5a5552', 0, 0, 1, 1); c.fillStyle = '#ff9b3d'; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, k = i % 2 ? 0.17 : 0.42; c.lineTo(s / 2 + Math.cos(a) * s * k, s / 2 + Math.sin(a) * s * k) } c.fill() },
  H: (c, s) => { r(c, s, '#6a58a8', 0, 0, 1, 1); c.fillStyle = '#ffe7a0'; c.beginPath(); c.arc(s * 0.46, s / 2, s * 0.3, 0, 7); c.fill(); c.fillStyle = '#6a58a8'; c.beginPath(); c.arc(s * 0.6, s * 0.42, s * 0.25, 0, 7); c.fill() },
  M: [['#a39a8a', 0, 0, 1, 1], ['#fff6e2', 0.15, 0.15, 0.7, 0.7]],
  F: (c, s) => { r(c, s, W, 0, 0, 1, 1); c.fillStyle = R; c.beginPath(); c.moveTo(s / 2, 0); c.lineTo(s, s / 2); c.lineTo(s / 2, s); c.lineTo(0, s / 2); c.fill() },
}
const r = (c, s, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x * s, y * s, w * s, h * s) }
export function drawFlag(c, name, s) {
  const f = FLAGS[name]
  typeof f === 'function' ? f(c, s) : f.forEach((a) => r(c, s, ...a))
}
export function flagEl(name, size = 28) {
  const c = document.createElement('canvas')
  c.width = c.height = size * 2
  c.style.width = c.style.height = size + 'px'
  c.className = 'flag'
  drawFlag(c.getContext('2d'), name, size * 2)
  return c
}
