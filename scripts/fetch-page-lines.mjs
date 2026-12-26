// يجلب تخطيط صفحات المصحف سطرًا بسطر من Quran.com API v4 (كل كلمة معها line_number)،
// ويكتب ملفًا لكل صفحة في public/data/quran/pages/ عشان العرض يشتغل أوفلاين.
// التوكن: نص الكلمة كما هو، أو "@٧٧" لعلامة نهاية الآية ٧٧.
import { mkdir, writeFile, readFile } from 'node:fs/promises'
import path from 'node:path'

const OUT = path.resolve('public/data/quran/pages')
const API = 'https://api.quran.com/api/v4/verses/by_page'
const CONCURRENCY = 5

await mkdir(OUT, { recursive: true })
const parts = JSON.parse(await readFile(path.resolve('public/data/quran/pages.json'), 'utf8'))
const byPage = new Map(parts.map((entry) => [entry.p, entry]))

const stats = { pages: 0, lines: 0, words: 0, empty: [], maxLine: 0, failed: [] }

async function fetchPage(page) {
  const url = `${API}/${page}?words=true&word_fields=text_uthmani,line_number&per_page=50`
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await fetch(url, { headers: { accept: 'application/json' } })
      if (!response.ok) throw new Error(String(response.status))
      const data = await response.json()
      const map = new Map()
      for (const verse of data.verses ?? []) {
        for (const word of verse.words ?? []) {
          const line = Number(word.line_number) || 1
          const tokens = map.get(line) ?? []
          if (word.char_type_name === 'end') tokens.push(`@${word.text_uthmani}`)
          else tokens.push(word.text_uthmani)
          map.set(line, tokens)
          stats.words += 1
        }
      }
      const lines = [...map.entries()].sort((a, b) => a[0] - b[0])
      // علامة نهاية الآية التي تأتي في أول سطر تُنقل إلى آخر السطر السابق،
      // كما في المصحف المطبوع: الرقم يغلق الآية لا يفتح سطرًا.
      for (let index = 1; index < lines.length; index += 1) {
        const tokens = lines[index][1]
        if (tokens[0] && tokens[0].startsWith('@')) {
          lines[index - 1][1].push(tokens.shift())
          if (tokens.length === 0) {
            lines.splice(index, 1)
            index -= 1
          }
        }
      }
      for (const [line, tokens] of lines) {
        stats.lines += 1
        stats.maxLine = Math.max(stats.maxLine, line)
        if (tokens.length === 0) stats.empty.push(`${page}:${line}`)
      }
      const meta = byPage.get(page) ?? { j: 1, r: [] }
      const payload = { p: page, j: meta.j, r: meta.r, lines }
      await writeFile(path.join(OUT, `${String(page).padStart(3, '0')}.json`), JSON.stringify(payload), 'utf8')
      stats.pages += 1
      return
    } catch (error) {
      if (attempt === 2) {
        stats.failed.push(`${page}:${error.message}`)
        return
      }
      await new Promise((resolve) => setTimeout(resolve, 800))
    }
  }
}

let cursor = 1
const workers = Array.from({ length: CONCURRENCY }, async () => {
  while (cursor <= 604) {
    const page = cursor
    cursor += 1
    await fetchPage(page)
    if (page % 50 === 0) console.log('...', page, 'lines', stats.lines)
  }
})
await Promise.all(workers)
console.log(JSON.stringify({ ...stats, empty: stats.empty.slice(0, 10) }, null, 1))
