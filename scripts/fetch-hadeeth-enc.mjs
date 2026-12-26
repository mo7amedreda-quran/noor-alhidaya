/**
 * كل أحاديث HadeethEnc (عربي) — مرحلة أولى: الفئات ومراجع الأحاديث،
 * ثم مرحلة ثانية: نص كل حديث. قابل للاستئناف (state.json) حتى لا يضيع العمل
 * لو انقطع الاتصال أو أُعيد التشغيل.
 *
 *   node scripts/fetch-hadeeth-enc.mjs ids
 *   node scripts/fetch-hadeeth-enc.mjs items [عدد]
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const API = 'https://hadeethenc.com/api/v1'
const OUT = path.resolve('public/data/hadith')
const STATE = path.join(OUT, 'state.json')
const IDS = path.join(OUT, 'ids.json')
const PER_PAGE = 50

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function get(url, tries = 4) {
  for (let attempt = 0; attempt < tries; attempt += 1) {
    try {
      const response = await fetch(url, { headers: { accept: 'application/json' } })
      if (response.status === 429) {
        await sleep(1500 * (attempt + 1))
        continue
      }
      if (!response.ok) throw new Error(String(response.status))
      return await response.json()
    } catch (error) {
      if (attempt === tries - 1) throw error
      await sleep(700 * (attempt + 1))
    }
  }
}

async function readJson(file, fallback) {
  try {
    return JSON.parse(await readFile(file, 'utf8'))
  } catch {
    return fallback
  }
}

async function stageIds(limit) {
  await mkdir(OUT, { recursive: true })
  const IDS_STATE = path.join(OUT, 'ids-state.json')
  let progress = await readJson(IDS_STATE, null)
  if (!progress) {
    const categories = await get(`${API}/categories/list/?language=ar`)
    progress = { cursor: 0, categories, collected: [] }
    await writeFile(IDS_STATE, JSON.stringify(progress), 'utf8')
    console.log('categories listed', categories.length)
  }

  let processed = 0
  while (progress.cursor < progress.categories.length && processed < limit) {
    const category = progress.categories[progress.cursor]
    const ids = []
    for (let page = 1; ; page += 1) {
      const list = await get(
        `${API}/hadeeths/list/?language=ar&category_id=${category.id}&page=${page}&per_page=${PER_PAGE}`,
      )
      const data = list?.data ?? []
      if (!data.length) break
      ids.push(...data.map((entry) => String(entry.id)))
      if (data.length < PER_PAGE) break
      await sleep(80)
    }
    progress.collected.push({ id: String(category.id), title: category.title, hadiths: ids })
    progress.cursor += 1
    processed += 1
    await sleep(40)
    if (processed % 40 === 0) {
      await writeFile(IDS_STATE, JSON.stringify(progress), 'utf8')
      console.log('categories done', progress.cursor, '/', progress.categories.length)
    }
  }

  await writeFile(IDS_STATE, JSON.stringify(progress), 'utf8')
  if (progress.cursor >= progress.categories.length) {
    const unique = [...new Set(progress.collected.flatMap((item) => item.hadiths))]
    await writeFile(
      IDS,
      JSON.stringify({ categories: progress.collected, ids: unique, done: true }),
      'utf8',
    )
    await writeFile(STATE, JSON.stringify({ stage: 'items', cursor: 0, fetched: 0 }), 'utf8')
    console.log('DONE categories', progress.collected.length, 'unique hadiths', unique.length)
  } else {
    console.log('partial', progress.cursor, '/', progress.categories.length)
  }
}

async function stageItems(limit) {
  const ids = await readJson(IDS, null)
  if (!ids) throw new Error('شغّل المرحلة الأولى أولًا: ids')
  const state = await readJson(STATE, { stage: 'items', cursor: 0, fetched: 0 })
  const items = await readJson(path.join(OUT, 'items.json'), {})

  const batch = ids.ids.slice(state.cursor, state.cursor + limit)
  let index = 0
  const CONCURRENCY = 5
  const worker = async () => {
    while (index < batch.length) {
      const id = batch[index]
      index += 1
      if (items[id]) continue
      try {
        const one = await get(`${API}/hadeeths/one/?language=ar&id=${id}`)
        items[id] = one?.hadeeth
          ? {
              id,
              title: one.title ?? '',
              text: one.hadeeth,
              attribution: one.attribution ?? '',
              grade: one.grade ?? '',
              reference: one.reference ?? '',
              explanation: one.explanation ?? '',
            }
          : { id, missing: true }
      } catch {
        items[id] = { id, missing: true }
      }
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker))

  state.cursor += batch.length
  await writeFile(path.join(OUT, 'items.json'), JSON.stringify(items), 'utf8')
  await writeFile(STATE, JSON.stringify(state), 'utf8')
  const ready = Object.values(items).filter((item) => !item.missing).length
  console.log('cursor', state.cursor, '/', ids.ids.length, '| ready', ready)
}

const [stage, arg] = process.argv.slice(2)
if (stage === 'ids') await stageIds(Number(arg) || 60)
else if (stage === 'items') await stageItems(Number(arg) || 400)
else console.log('استخدم: ids أو items [عدد]')
