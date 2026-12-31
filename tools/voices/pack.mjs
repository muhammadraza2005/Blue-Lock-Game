// Copy the finished recordings into the game and write the list of lines for each mission.
import fs from 'fs'
import { id } from './id.mjs'
const L = JSON.parse(fs.readFileSync('lines.json')), to = process.argv[2] || '../../', dir = to + 'public/voice/', per = {}, keep = new Set()
fs.mkdirSync(dir, { recursive: true })
for (const l of L) {
  const n = id(l.who, l.text); if (!fs.existsSync(`out/${n}.mp3`)) throw Error('not recorded: ' + l.text)
  fs.copyFileSync(`out/${n}.mp3`, dir + n + '.mp3'); keep.add(n + '.mp3')
  // Oda calls Jun in several missions
  for (const f of new Set(l.all.flatMap((x) => (x === 'call' ? ['3', '5', '6', '10'] : x.match(/\d+/)[0])))) (per[f] ||= []).push(n)
}
for (const f of fs.readdirSync(dir)) if (!keep.has(f)) fs.unlinkSync(dir + f)
fs.writeFileSync(to + 'src/voices.json', '{\n' + Object.entries(per).map(([k, v]) => `  "${k}": ${JSON.stringify(v)}`).join(',\n') + '\n}\n')
console.log(keep.size, 'lines', Object.entries(per).map(([k, v]) => `${k}: ${v.length}`).join(', '))
