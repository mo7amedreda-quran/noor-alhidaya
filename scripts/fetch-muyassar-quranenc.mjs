/**
 * سحب التفسير الميسر الرسمي من QuranEnc (مسار الترجمة arabic_moyassar) —
 * ١١٤ سورة، لكل آية نص التفسير + الحواشي (footnotes)، بلا تعديل.
 * نحفظ translation + footnotes فقط؛ نص الآية عندنا من مصحفنا المحلي.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

const OUT = path.resolve('public/data/tafsir')
const API = 'https://quranenc.com/api/v1/translation/sura/arabic_moyassar'
await mkdir(OUT, { recursive: true })

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function get(surah, tries = 3) {
  for (let attempt = 0; attempt < tries; attempt += 1) {
    try {
      const response = await fetch(`${API}/${surah}`)
      if (!response.ok) throw new Error(String(response.status))
      return await response.json()
    } catch (error) {
      if (attempt === tries - 1) throw error
      await sleep(600)
    }
  }
}

let total = 0
let withNotes = 0
for (let surah = 1; surah <= 114; surah += 1) {
  const data = await get(surah)
  const ayahs = (data.result ?? []).map((item) => ({
    n: Number(item.aya),
    text: item.translation ?? '',
    footnotes: item.footnotes ?? '',
  }))
  total += ayahs.length
  withNotes += ayahs.filter((item) => item.footnotes).length
  await writeFile(path.join(OUT, `muyassar-${String(surah).padStart(3, '0')}.json`), JSON.stringify({ surah, ayahs }), 'utf8')
  await sleep(80)
}
console.log('ayahs', total, '| with footnotes', withNotes)
