// أحاديث من HadeethEnc API — النص والراوي والدرجة والمرجع من الرد نفسه، بلا أي تعديل.
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

const API = 'https://hadeethenc.com/api/v1'
const OUT = path.resolve('public/data/hadith')
const PER_CATEGORY = 12

const get = async (url, tries = 3) => {
  for (let attempt = 0; attempt < tries; attempt += 1) {
    try {
      const response = await fetch(url, { headers: { accept: 'application/json' } })
      if (!response.ok) throw new Error(String(response.status))
      return await response.json()
    } catch (error) {
      if (attempt === tries - 1) throw error
      await new Promise((resolve) => setTimeout(resolve, 600))
    }
  }
}

await mkdir(OUT, { recursive: true })
const roots = await get(`${API}/categories/roots/?language=ar`)
const categories = []
let total = 0

for (const root of roots) {
  const list = await get(`${API}/hadeeths/list/?language=ar&category_id=${root.id}&page=1&per_page=${PER_CATEGORY}`)
  const items = []
  for (const entry of list.data ?? []) {
    const one = await get(`${API}/hadeeths/one/?language=ar&id=${entry.id}`)
    if (!one || !one.hadeeth) continue
    items.push({
      id: String(one.id),
      title: one.title ?? '',
      text: one.hadeeth,
      attribution: one.attribution ?? '',
      grade: one.grade ?? '',
      reference: one.reference ?? '',
      explanation: one.explanation ?? '',
    })
  }
  categories.push({ id: String(root.id), title: root.title, items })
  total += items.length
  console.log(root.id, root.title, items.length)
}

await writeFile(
  path.join(OUT, 'hadith.json'),
  JSON.stringify({ source: 'HadeethEnc.com', language: 'ar', fetched: '2026-12-26', categories }),
  'utf8',
)
console.log('categories', categories.length, 'hadiths', total)
