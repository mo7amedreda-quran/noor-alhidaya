/**
 * يبني بيانات الأحاديث المنشورة من نتيجة السحب: فئات + ملف لكل فئة.
 * المصدر: HadeethEnc.com (items.json) — النصوص كما هي بلا تعديل.
 */
import { mkdir, readFile, writeFile, rm } from 'node:fs/promises'
import path from 'node:path'

const DIR = path.resolve('public/data/hadith')
const ids = JSON.parse(await readFile(path.join(DIR, 'ids.json'), 'utf8'))
const items = JSON.parse(await readFile(path.join(DIR, 'items.json'), 'utf8'))

const byId = new Map(Object.entries(items))
const categories = []
const unique = new Set()

await rm(path.join(DIR, 'c'), { recursive: true, force: true })
await rm(path.join(DIR, 'chunks'), { recursive: true, force: true })
await mkdir(path.join(DIR, 'chunks'), { recursive: true })

for (const category of ids.categories) {
  const present = category.hadiths.filter((id) => byId.get(id) && !byId.get(id).missing)
  if (!present.length) continue
  for (const id of present) unique.add(id)
  categories.push({ id: category.id, title: category.title, count: present.length, ids: present })
}

// الأحاديث الفريدة مقسّمة إلى حِزم بحجم صغير، والصفحة تحمّل الحزمة التي تحتاجها فقط
const all = [...unique].sort((a, b) => Number(a) - Number(b))
const CHUNK = 250
const chunks = []
for (let index = 0; index < all.length; index += CHUNK) {
  const slice = all.slice(index, index + CHUNK)
  const payload = slice.map((id) => {
    const item = byId.get(id)
    return {
      id: item.id,
      title: item.title,
      text: item.text,
      attribution: item.attribution,
      grade: item.grade,
      reference: item.reference,
      explanation: item.explanation,
    }
  })
  const name = String(index / CHUNK).padStart(2, '0')
  await writeFile(path.join(DIR, 'chunks', `${name}.json`), JSON.stringify(payload), 'utf8')
  chunks.push({ file: `${name}.json`, ids: slice })
}

// فهرس بحث خفيف: أول ١٦٠ حرفًا من كل حديث + الحزمة التي تحمله
const search = all.map((id) => {
  const item = byId.get(id)
  const index = Math.floor(all.indexOf(id) / CHUNK)
  return { i: id, t: (item.title || item.text || '').slice(0, 160), c: String(index).padStart(2, '0') }
})
await writeFile(path.join(DIR, 'search.json'), JSON.stringify(search), 'utf8')

await writeFile(
  path.join(DIR, 'categories.json'),
  JSON.stringify({ source: 'HadeethEnc.com', language: 'ar', chunks, categories }),
  'utf8',
)

console.log('categories', categories.length, '| unique hadiths', all.length, '| chunks', chunks.length)
