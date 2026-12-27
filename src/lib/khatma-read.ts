import { SURAH_AYAH_COUNTS } from '@/data/surah-lengths'
import { computeDone, KHATMA_KEY, type KhatmaAyahMark, type KhatmaPlan } from './khatma'
import { readVersioned, writeVersioned } from './storage'

/** رقم الآية في ترقيم المصحف الكامل من (سورة، آية) — من بيانات surahs.json. */
export function globalOf(surah: number, ayah: number): number {
  let base = 1
  for (let i = 1; i < surah; i += 1) base += SURAH_AYAH_COUNTS[i - 1]
  return base + ayah - 1
}

/**
 * يسجّل آيات قُرئت فعليًا (بقاء ٥ ثوانٍ) داخل خطة الختمة الحالية.
 * لا يُسجَّل شيء لو ما فيش خطة، ولا تُحسب الآية مرتين.
 * التقدّم يُعاد حسابه من القراءة فقط في كل مرة.
 */
export function recordKhatmaAyahs(marks: KhatmaAyahMark[]) {
  if (!marks.length) return
  const plan = readVersioned<KhatmaPlan | null>(KHATMA_KEY, null).data
  if (!plan || !plan.unit) return
  const read = Array.isArray(plan.read) ? plan.read : []
  const seen = new Set(read.map((item) => item.g))
  const added = marks.filter((mark) => {
    if (seen.has(mark.g)) return false
    seen.add(mark.g)
    return true
  })
  if (!added.length) return
  const next: KhatmaPlan = { ...plan, read: [...read, ...added], done: 0 }
  next.done = computeDone(next)
  writeVersioned<KhatmaPlan | null>(KHATMA_KEY, next, mergeKhatma)
}

/** دمج خطتين من تابين: اتحاد الآيات المقروءة، والتقدّم يُحسب من الاتحاد. */
function mergeKhatma(stored: KhatmaPlan | null, incoming: KhatmaPlan | null): KhatmaPlan | null {
  if (!stored) return incoming
  if (!incoming) return stored
  const byGlobal = new Map<number, KhatmaAyahMark>()
  for (const item of stored.read ?? []) byGlobal.set(item.g, item)
  for (const item of incoming.read ?? []) byGlobal.set(item.g, item)
  const merged: KhatmaPlan = { ...incoming, read: [...byGlobal.values()], done: 0 }
  merged.done = computeDone(merged)
  return merged
}

export function recordKhatmaAyah(mark: KhatmaAyahMark) {
  recordKhatmaAyahs([mark])
}

/** يسجّل كل آيات صفحة من المصحف (تُستدعى بعد بقاء الصفحة ٥ ثوانٍ). */
export function recordKhatmaPage(page: number, juz: number, ranges: [number, number, number][]) {
  const marks: KhatmaAyahMark[] = []
  for (const [surah, from, to] of ranges) {
    for (let ayah = from; ayah <= to; ayah += 1) {
      marks.push({ g: globalOf(surah, ayah), s: surah, j: juz, p: page })
    }
  }
  recordKhatmaAyahs(marks)
}
