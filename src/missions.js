// The list of missions, the saved progress and the league table.
import { playMatch, TETSUURA } from './match1.js'
import { playMatch2, TATEJIMA } from './match2.js'
import { playMatch3, NAGIHAMA } from './match3.js'
import { playMatch4, IWASAKI } from './match4.js'
import { playMatch5, HOSHIMA } from './match5.js'
import { playMatch6, IWASAKI_AWAY } from './match6.js'
import { playMatch7, NAGIHAMA_AWAY } from './match7.js'
import { playMatch8, TATEJIMA_AWAY } from './match8.js'
import { playMatch9, HOSHIMA_HOME } from './match9.js'
import { playMatch10, TETSUURA_STORM } from './match10.js'

/** Missions in story order. parts are the names shown in the development picker. next: what comes after, once it is built. */
export const MISSIONS = [
  { name: 'Ferry Deck', place: 'Jun plays his first match as a striker', team: TETSUURA, play: playMatch, result: 'Kamome 1, Tetsuura 3', learned: 'Dead Touch', next: 'Next: the fish market roof. The pitch slopes, and Kamome have to win.',
    parts: ['The penalty', 'Kamome Island', 'On the ferry', 'Play: first chance', 'Live: Tetsuura score', 'The argument', 'Live: one step short', 'Play: the pass, then Toma', 'Making up', 'Play: Dead Touch', 'After the match'] },
  { name: 'Fish Market Roof', place: 'Away to Tatejima, on a pitch that slopes', team: TATEJIMA, play: playMatch2, result: 'Kamome 2, Tatejima 1', learned: "Keeper's Eye", next: 'Next: Nagihama, on the floor of a drained dam. Every sound there comes back three times.',
    parts: ['The ferry', 'Meeting Wataru', 'Live: Tatejima score', 'Play: first shot', "Play: Keeper's Eye", 'Live: Sora on the edge', 'Play: the winner', 'After the match'] },
  { name: 'The Drained Dam', place: 'Away to Nagihama, where every sound comes back', team: NAGIHAMA, play: playMatch3, result: 'Kamome 2, Nagihama 2', learned: 'The Call, with Oda', next: 'Next: Iwasaki, in a shipyard at night. One of them follows Jun everywhere and never looks at the ball.',
    parts: ['The clinic', 'Meeting Sumi', 'Play: false rings', 'Live: Sumi claps', 'Live: nobody goes', 'The argument', 'Play: The Call', 'Play: the last minute', 'After the match', 'The ferry home'] },
  { name: 'The Shipyard at Night', place: 'Away to Iwasaki, between two half-built ships', team: IWASAKI, play: playMatch4, result: 'Kamome 2, Iwasaki 2', learned: 'Undertow', next: 'Next: Hoshima, on the sand between two islands. The sea comes in while you play.',
    parts: ["Riku's list", 'Meeting Renji', 'Play: nowhere to go', 'Live: Iwasaki score', 'Live: the lamp', 'Half time', 'Play: Undertow', 'Play: two at once', 'The old ship'] },
  { name: 'The Tidal Flat', place: 'Against Hoshima, on sand that the sea is taking back', team: HOSHIMA, play: playMatch5, result: 'Kamome 0, Hoshima 1', learned: 'Nothing. Jun did not listen', end: ['hurt', 'down'], next: 'Next: Iwasaki again, in the rain on Kamome. Sora gets hurt and somebody has to go in goal.',
    parts: ['The letter', 'Meeting Yui', 'Play: the good shot', 'Play: the second shot', 'Live: Hoshima score', 'The argument', 'The man in the grey coat'] },
  { name: 'The School Yard', place: 'Home to Iwasaki, in heavy rain', team: IWASAKI_AWAY, play: playMatch6, result: 'Kamome 2, Iwasaki 3', learned: 'The hand is not fixed', end: ['hurt', 'down'], next: 'Next: Nagihama, on a breakwater in thick fog. You cannot see the ball, only hear it.',
    parts: ['The classroom', 'Play: the space he left', 'Live: the puddle', 'Play: a quiet call', 'The hand', 'Play: in goal', 'Live: Renji shoots', 'After the match', 'The empty house'] },
  { name: 'The Breakwater', place: 'Home to Nagihama, in fog so thick you play by ear', team: NAGIHAMA_AWAY, play: playMatch7, result: 'Kamome 1, Nagihama 1', learned: 'It did not hurt', next: 'Next: Tatejima, on the night of the lantern festival. Wataru brings fish, and tells Jun a secret.',
    parts: ['The biscuit tin', 'Into the fog', 'Live: out of the fog', 'Play: voices', 'Play: only sound', 'Play: on the line', 'After the match', 'The captain knows'] },
  { name: 'The Lantern Festival', place: 'Home to Tatejima, on the biggest night of the year', team: TATEJIMA_AWAY, play: playMatch8, result: 'Kamome 2, Tatejima 1', learned: 'What a goal can cost', end: ['think', 'down'], next: 'Next: Hoshima, at their observatory at night. Nobody is allowed to shout, so Oda cannot call.',
    parts: ['Fish on the wall', 'Play: two away, one in', 'Live: the keeper scores', 'The drums stop', 'Play: low left', 'After the match', 'Late that night'] },
  { name: 'The Observatory', place: 'Away to Hoshima, at night, where nobody may shout', team: HOSHIMA_HOME, play: playMatch9, result: 'Kamome 2, Hoshima 3', learned: 'High Tide', end: ['think', 'down'], next: 'Next: the last match. Tetsuura again, on the ferry, in a storm. Kamome have to win.',
    parts: ['The terrace', 'Live: three signs', 'Listening', 'Play: where the lines cross', 'Play: three passes', 'Live: Yui alone', "Play: ten o'clock", 'The dressing room', 'The telescope'] },
  { name: 'Second Wind', place: 'Tetsuura again, on the ferry, at sea in a storm', team: TETSUURA_STORM, play: playMatch10, result: 'Kamome 3, Tetsuura 2', learned: 'Who to listen for', next: 'Every island keeps its ferry. That was the last mission. Thank you for playing.',
    parts: ['The harbour', 'The deck', 'Live: the same goal', 'Play: Dead Touch', 'Live: from far out', 'Play: Undertow and High Tide', 'Live: the foul', 'The same penalty', 'Play: the save', 'Play: one voice', 'The walk', 'Twelve crossings', 'December', 'The last thread'] },
]

/** In development every mission is open. Add ?story to the address to see what players get. */
export const DEV = import.meta.env.DEV && !new URLSearchParams(location.search).has('story')

// ---------- saved progress ----------
// done: how many missions are finished, in order. at: the mission and part to continue from.
const KEY = DEV ? 'saltline-dev' : 'saltline'
const fresh = () => ({ done: 0, at: null })
function read() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY)), n = (v) => Number.isInteger(v) && v >= 0
    if (!s || !n(s.done)) return fresh()
    s.done = Math.min(s.done, MISSIONS.length)
    if (!s.at || !n(s.at.m) || !n(s.at.part) || s.at.m !== s.done || !MISSIONS[s.at.m]?.parts[s.at.part]) s.at = null
    return { done: s.done, at: s.at }
  } catch { return fresh() }
}
export const progress = read()
const write = () => { try { localStorage.setItem(KEY, JSON.stringify(progress)) } catch { /* private window: play on without saving */ } }
export const isOpen = (m) => DEV || m <= progress.done
// Replaying an old mission, or jumping ahead in development, leaves the story save alone.
export function reached(m, part) { if (m === progress.done) { progress.at = { m, part }; write() } }
export function finished(m) {
  if (m === progress.done) { progress.done++; progress.at = null; write() }
}
export function startOver() { Object.assign(progress, fresh()); write() }
/** Where the big button should go: the saved place, else the next mission, else nothing left to play. */
export const upNext = () => progress.at || (progress.done < MISSIONS.length ? { m: progress.done, part: 0 } : null)

// ---------- league ----------
const ROUNDS = [
  [['Kamome', 1, 3, 'Tetsuura'], ['Tatejima', 2, 1, 'Hoshima'], ['Nagihama', 2, 4, 'Iwasaki']],
  [['Kamome', 2, 1, 'Tatejima'], ['Tetsuura', 2, 1, 'Nagihama'], ['Iwasaki', 0, 1, 'Hoshima']],
  [['Kamome', 2, 2, 'Nagihama'], ['Tatejima', 2, 1, 'Iwasaki'], ['Tetsuura', 1, 0, 'Hoshima']],
  [['Kamome', 2, 2, 'Iwasaki'], ['Nagihama', 3, 2, 'Hoshima'], ['Tetsuura', 2, 0, 'Tatejima']],
  [['Kamome', 0, 1, 'Hoshima'], ['Tetsuura', 2, 1, 'Iwasaki'], ['Tatejima', 0, 1, 'Nagihama']],
  [['Kamome', 2, 3, 'Iwasaki'], ['Nagihama', 2, 1, 'Hoshima'], ['Tetsuura', 1, 0, 'Tatejima']],
  [['Kamome', 1, 1, 'Nagihama'], ['Tatejima', 1, 1, 'Iwasaki'], ['Tetsuura', 3, 1, 'Hoshima']],
  [['Kamome', 2, 1, 'Tatejima'], ['Tetsuura', 3, 2, 'Nagihama'], ['Iwasaki', 2, 3, 'Hoshima']],
  [['Kamome', 2, 3, 'Hoshima'], ['Tetsuura', 2, 2, 'Iwasaki'], ['Tatejima', 1, 0, 'Nagihama']],
  [['Kamome', 3, 2, 'Tetsuura'], ['Tatejima', 1, 2, 'Hoshima'], ['Nagihama', 0, 2, 'Iwasaki']],
]
/** The table after so many rounds: points, then goal difference, then goals scored. */
export function league(rounds) {
  const T = {}
  for (const [a, x, y, b] of ROUNDS.slice(0, rounds).flat()) for (const [n, f, g] of [[a, x, y], [b, y, x]]) {
    const t = T[n] ||= { name: n, played: 0, gd: 0, gf: 0, pts: 0 }
    t.played++; t.gd += f - g; t.gf += f; t.pts += f > g ? 3 : f === g ? 1 : 0
  }
  return Object.values(T).sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf)
}
