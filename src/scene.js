// Helpers every mission script uses.
import { G } from './engine.js'
import { say, closeStage } from './stage.js'
import { clearHud } from './moments.js'
import { music } from './audio.js'

/** Play a list of cuts. A line is a say() object or a function. */
export async function scene(track, lines) {
  clearHud(); if (track) music(track); G.skip = false; G.scale = 1
  for (const l of lines) await (typeof l === 'function' ? l() : say(l))
  G.skip = false; closeStage()
}
export const as = (who) => (o) => ({ who, ...o })
export const J = as('jun'), O = as('oda'), T = as('toma'), W = as('wataru'), H = as('hayate'), M = as('minato'), S = as('sumi')
/** Run a mission's parts in order. onPart is told where the player is, so progress can be saved. */
export async function runParts(parts, from, onPart) {
  for (let i = from; i < parts.length; i++) { onPart?.(i); await parts[i][1]() }
  clearHud()
}
