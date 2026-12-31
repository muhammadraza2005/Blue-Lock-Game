/** A simple fish for banners and signs. */
export function flat(c, x, y, k, col, eye) {
  c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = col
  c.beginPath(); c.ellipse(-6, 0, 38, 22, 0, 0, 7); c.fill()
  c.beginPath(); c.moveTo(24, 0); c.lineTo(52, -24); c.lineTo(46, 0); c.lineTo(52, 24); c.fill()
  c.beginPath(); c.moveTo(-14, -18); c.lineTo(8, -36); c.lineTo(14, -16); c.fill()
  c.fillStyle = eye; c.beginPath(); c.arc(-28, -4, 4.4, 0, 7); c.fill(); c.restore()
}
