import { dayOfYear } from '@/lib/date'
import { fetchData } from './quran'
import type { AdhkarData, DhikrCategory, DhikrItem } from './types'

let adhkarPromise: Promise<AdhkarData> | null = null

export function getAdhkar(): Promise<AdhkarData> {
  if (!adhkarPromise) {
    adhkarPromise = fetchData<AdhkarData>('adhkar/adhkar.json')
    adhkarPromise.catch(() => {
      adhkarPromise = null
    })
  }
  return adhkarPromise
}

export async function getAdhkarCategory(id: string): Promise<DhikrCategory | undefined> {
  const data = await getAdhkar()
  return data.categories.find((c) => c.id === id)
}

/** ذكر اليوم: اختيار ثابت لليوم من أذكار الصباح والمساء وأدعية السنة. */
export async function getDhikrOfDay(date = new Date()): Promise<{ item: DhikrItem; category: DhikrCategory } | null> {
  const data = await getAdhkar()
  const pool: { item: DhikrItem; category: DhikrCategory }[] = []
  for (const category of data.categories) {
    if (category.id !== 'morning-evening' && category.id !== 'sunnah-duas') continue
    for (const item of category.items) pool.push({ item, category })
  }
  // نفضّل الأذكار القصيرة، ونستبعد نصوص الأحاديث المشروحة (تبدأ بـ«قال» أو «عن»)
  // لأن «ذكر اليوم» يجب أن يكون ذكرًا يُقال لا روايةً عنه.
  const narrations = /^(و?َقَالَ|و?قَالَتْ|و?عَنْ|رَوَى|وَرَوَى)/u
  const short = pool.filter(
    ({ item }) =>
      item.text.length <= 220 &&
      !narrations.test(item.text.trim()) &&
      !item.text.slice(0, 60).includes('صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ:'),
  )
  const chosen = short.length ? short : pool
  if (!chosen.length) return null
  return chosen[(dayOfYear(date) - 1) % chosen.length]
}
