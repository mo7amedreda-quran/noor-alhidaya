// يبني فهرس صفحات المصحف (٦٠٤ صفحة) من ملفات السور نفسها:
// لكل صفحة: رقم الجزء + مقاطع (سورة، من آية، إلى آية) بالترتيب.
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const dir = path.resolve('public/data/quran')
const pages = new Map()

for (let s = 1; s <= 114; s += 1) {
  const file = path.join(dir, `surah-${String(s).padStart(3, '0')}.json`)
  const surah = JSON.parse(await readFile(file, 'utf8'))
  for (const ayah of surah.ayahs) {
    if (!pages.has(ayah.page)) pages.set(ayah.page, { p: ayah.page, j: ayah.juz, r: [] })
    const entry = pages.get(ayah.page)
    const last = entry.r[entry.r.length - 1]
    if (last && last[0] === s && last[2] === ayah.n - 1) last[2] = ayah.n
    else entry.r.push([s, ayah.n, ayah.n])
  }
}

const list = [...pages.values()].sort((a, b) => a.p - b.p)
const missing = []
for (let p = 1; p <= 604; p += 1) if (!pages.has(p)) missing.push(p)
if (missing.length) throw new Error(`صفحات ناقصة: ${missing.join(',')}`)

const out = path.join(dir, 'pages.json')
await writeFile(out, JSON.stringify(list), 'utf8')
const total = list.reduce((sum, page) => sum + page.r.reduce((n, [, from, to]) => n + (to - from + 1), 0), 0)
console.log('pages:', list.length, 'ayahs:', total, 'first:', JSON.stringify(list[0]), 'last:', JSON.stringify(list.at(-1)))
