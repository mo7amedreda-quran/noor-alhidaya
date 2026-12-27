import { useStoredValue } from './storage'
import { todayKey } from './date'
import { SURAH_AYAH_COUNTS } from '@/data/surah-lengths'

export type KhatmaUnit = 'juz' | 'page' | 'ayah' | 'surah'

export const KHATMA_UNITS: { id: KhatmaUnit; label: string; total: number }[] = [
  { id: 'juz', label: 'جزء', total: 30 },
  { id: 'page', label: 'صفحة', total: 604 },
  { id: 'ayah', label: 'آية', total: 6236 },
  { id: 'surah', label: 'سورة', total: 114 },
]

/** آية قرأها المستخدم فعليًا داخل الختمة الحالية (بقاء ٥ ثوانٍ على الآية). */
export interface KhatmaAyahMark {
  /** الرقم في ترقيم المصحف الكامل 1..6236 */
  g: number
  /** السورة */
  s: number
  /** الجزء */
  j: number
  /** الصفحة */
  p: number
}

export interface KhatmaPlan {
  unit: KhatmaUnit
  perDay: number
  startDate: string
  /** الآيات المقروءة فعليًا منذ بداية الخطة — هي المصدر الوحيد للتقدّم. */
  read: KhatmaAyahMark[]
  /**
   * محسوب من `read` فقط. محفوظ هنا للقراءة السريعة، ويُعاد حسابه في كل قراءة.
   * خطط قديمة (قبل هذا التغيير) قد تحتوي رقمًا يدويًا هنا — لا يُحتسب.
   */
  done: number
}

export const KHATMA_KEY = 'noor:khatma'

export const EMPTY_KHATMA: KhatmaPlan | null = null

export function unitTotal(unit: KhatmaUnit): number {
  return KHATMA_UNITS.find((item) => item.id === unit)?.total ?? 604
}

/** التقدّم من القراءة الفعلية فقط: آيات/أجزاء/صفحات/سور ظهرت فعليًا. */
export function computeDone(plan: Pick<KhatmaPlan, 'unit' | 'read'> | null): number {
  if (!plan) return 0
  const read = Array.isArray(plan.read) ? plan.read : []
  let done = 0
  switch (plan.unit) {
    case 'ayah':
      done = read.length
      break
    case 'juz':
      done = new Set(read.map((item) => item.j)).size
      break
    case 'page':
      done = new Set(read.map((item) => item.p)).size
      break
    case 'surah': {
      // السورة تُحتسب فقط لو قُرئت آياتها كلها
      const perSurah = new Map<number, Set<number>>()
      for (const item of read) {
        const set = perSurah.get(item.s) ?? new Set<number>()
        set.add(item.g)
        perSurah.set(item.s, set)
      }
      for (const [surah, set] of perSurah) {
        if (set.size >= (SURAH_AYAH_COUNTS[surah - 1] ?? Number.MAX_SAFE_INTEGER)) done += 1
      }
      break
    }
  }
  return Math.min(unitTotal(plan.unit), done)
}

export function useKhatma() {
  const [plan, setPlan] = useStoredValue<KhatmaPlan | null>(KHATMA_KEY, null)
  const today = todayKey()

  const start = (unit: KhatmaUnit, perDay: number) => {
    const safePerDay = Math.max(1, Math.floor(perDay))
    setPlan({ unit, perDay: safePerDay, startDate: today, read: [], done: 0 })
  }

  const reset = () => setPlan(null)

  const done = computeDone(plan)
  const total = plan ? unitTotal(plan.unit) : 0
  const remainingUnits = plan ? Math.max(0, total - done) : 0
  const remainingDays = plan ? Math.ceil(remainingUnits / plan.perDay) : 0
  const progress = plan && total ? (done / total) * 100 : 0
  const readAyahs = plan?.read?.length ?? 0
  const finishDate = plan
    ? (() => {
        // آخر يوم = اليوم + (الأيام المتبقية − ١)، مثل معاينة البدء بالحرف
        const date = new Date()
        date.setDate(date.getDate() + Math.max(0, remainingDays - 1))
        return date
      })()
    : null

  return {
    plan,
    start,
    reset,
    done,
    readAyahs,
    remainingUnits,
    remainingDays,
    progress,
    finishDate,
    total,
  }
}
