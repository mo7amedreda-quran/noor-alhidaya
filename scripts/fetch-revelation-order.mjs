/**
 * ترتيب النزول لكل سورة — من Quran.com API v4 (/chapters، حقل revelation_order).
 * يُدمج في public/data/quran/surahs.json كحقل revelationOrder، ولا يُخترع يدويًا.
 */
import fs from 'node:fs'

const response = await fetch('https://api.quran.com/api/v4/chapters?language=ar')
if (!response.ok) throw new Error('chapters request failed: ' + response.status)
const { chapters } = await response.json()

const file = 'public/data/quran/surahs.json'
const surahs = JSON.parse(fs.readFileSync(file, 'utf8'))
const order = new Map(chapters.map((chapter) => [chapter.id, chapter.revelation_order]))

let missing = 0
for (const surah of surahs) {
  const value = order.get(surah.number)
  if (typeof value === 'number') surah.revelationOrder = value
  else missing += 1
}

fs.writeFileSync(file, JSON.stringify(surahs, null, 2) + '\n')
console.log('surahs:', surahs.length, '| missing revelationOrder:', missing)
console.log('sample:', surahs.slice(0, 3).map((s) => `${s.number}:${s.revelationOrder}`).join(' '))
