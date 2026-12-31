// Collect every (speaker, words) pair from the match scripts.
import fs from 'fs'
const D = new URL('../../src/', import.meta.url), out = new Map(), odd = []
const Q = `(['"\`])((?:\\\\.|(?!\\QN).)*)\\QN`, q = (n) => Q.replaceAll('QN', n)
const un = (s) => s.replace(/\\(.)/g, '$1')
const put = (who, text, mood, kind, f) => { text = un(text); if (/\$\{/.test(text)) return odd.push([f, who, text]); if (!/[a-z]/i.test(text) || (/^[a-z]+$/.test(text) && kind !== 'call')) return; const k = who + '|' + text; const o = out.get(k); if (o) { if (!o.all.includes(f)) o.all.push(f) } else out.set(k, { who, text, mood, kind, f, all: [f] }) }
const base = { J: 'jun', O: 'oda', T: 'toma', W: 'wataru', H: 'hayate', M: 'minato', S: 'sumi' }
const keepers = { 2: 'wataru', 8: 'wataru', 10: 'gou' }
for (const f of fs.readdirSync(D).filter((f) => /^match\d+\.js$/.test(f))) {
  const t = fs.readFileSync(new URL(f, D), 'utf8'), al = { ...base }, no = f.match(/\d+/)[0]
  for (const l of t.split('\n').filter((l) => /as\('/.test(l))) { const m = l.match(/const (.*)/); if (m) for (const p of m[1].matchAll(/(\w+) = as\('(\w+)'\)/g)) al[p[1]] = p[2] }
  for (const l of t.split('\n').filter((l) => /import .*scene\.js/.test(l))) for (const p of l.matchAll(/(\w) as (\w+)/g)) al[p[2]] = base[p[1]]
  // every text: belongs to the nearest call before it
  for (const m of t.matchAll(new RegExp('text: ' + q('1'), 'g'))) {
    const before = t.slice(0, m.index), who = [...before.slice(-330).matchAll(/who: '(\w+)'|\b([A-Z]\w*)\(\{/g)]; let w
    const line = before.slice(before.lastIndexOf('\n') + 1); if (/awakenCard|attack\(|watch\(|relay\(|mateScores\(/.test(line)) { odd.push([f, 'not speech', m[2]]); continue }
    const seg = line.slice(Math.max(line.lastIndexOf('({'), line.lastIndexOf('{ who'))), call = line.match(/.*\b([A-Z]\w*)\(\{/)?.[1]
    w = /^\{ who: '(\w+)'/.test(seg) && /at: \[/.test(seg) ? seg.match(/who: '(\w+)'/)[1] : al[call]
    if (!w) w = line.match(/.*\{ who: '(\w+)'/)?.[1] || (call === 'Mum' && 'nurse')
    if (!w) { odd.push([f, '?', m[2], line.slice(0, 90)]); continue }
    const s = call ? line.slice(line.lastIndexOf(call + '({')) : line.slice(line.lastIndexOf('{ who:')); put(w, m[2], s.match(/mood: '(\w+)'/)?.[1], s.match(/kind: '(\w+)'/)?.[1], f)
  }
  for (const m of t.matchAll(new RegExp(`'(\\w+)', '(\\w+)', ` + q('3'), 'g'))) if (al.J && /^[a-z]+$/.test(m[1]) && m[1] !== 'one') put(m[1], m[4], m[2], 'bark', f)
  for (const m of t.matchAll(new RegExp(`giveBack\\('(\\w+)', \\[[^\\]]*\\], ` + q('2'), 'g'))) put(m[1], m[3], 'focus', 'bark', f)
  for (const m of t.matchAll(new RegExp(`\\[[\\d.]+, '(\\w+)', ` + q('2') + `\\]`, 'g'))) keepers[no] ? put(keepers[no], m[3], m[1], 'bark', f) : odd.push([f, 'keeper?', m[3]])
}
for (const x of ['Jun!', 'JUN!', 'Jun.']) put('oda', x, 'shout', 'call', 'call'); { for (const x of ['minato', 'hayate']) put(x, 'Mine!', 'shout', 'call', 'match3.js'); put('sumi', 'Hello!', 'shout', 'call', 'match3.js') }
const L = [...out.values()]; fs.writeFileSync(new URL('./lines.json', import.meta.url), JSON.stringify(L))
const c = {}; for (const l of L) c[l.who] = (c[l.who] || 0) + 1
console.log(L.length, c); console.log(odd.map((o) => o.join(' :: ')).join('\n'))
