// The list of missions, the saved progress and the league table.
import { playMatch } from './match1.js'
import { playMatch2 } from './match2.js'

/** Missions in story order. parts are the names shown in the development picker. next: what comes after, once it is built. */
export const MISSIONS = [
  { name: 'Ferry Deck', place: 'Jun plays his first match as a striker', play: playMatch, result: 'Kamome 1, Tetsuura 3', learned: 'Dead Touch', next: 'Next: the fish market roof. The pitch slopes, and Kamome have to win.',
    parts: ['The penalty', 'Kamome Island', 'On the ferry', 'Play: first chance', 'Live: Tetsuura score', 'The argument', 'Live: one step short', 'Play: the pass, then Toma', 'Making up', 'Play: Dead Touch', 'After the match'] },
  { name: 'Fish Market Roof', place: 'Away to Tatejima, on a pitch that slopes', play: playMatch2, result: 'Kamome 2, Tatejima 1', learned: "Keeper's Eye", next: 'Next: Nagihama, in the fog. Kamome have one win and four teams above them.',
    parts: ['The ferry', 'Meeting Wataru', 'Live: Tatejima score', 'Play: first shot', "Play: Keeper's Eye", 'Live: Sora on the edge', 'Play: the winner', 'After the match'] },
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
