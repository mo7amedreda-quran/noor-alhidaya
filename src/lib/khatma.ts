import { useStoredValue } from './storage'
import { todayKey } from './date'

export type KhatmaUnit = 'juz' | 'page' | 'ayah' | 'surah'

export const KHATMA_UNITS: { id: KhatmaUnit; label: string; total: number }[] = [
  { id: 'juz', label: 'جزء', total: 30 },
  { id: 'page', label: 'صفحة', total: 604 },
  { id: 'ayah', label: 'آية', total: 6236 },
  { id: 'surah', label: 'سورة', total: 114 },
]

export interface KhatmaPlan {
  unit: KhatmaUnit
  perDay: number
  startDate: string
  done: number
  /** آخر يوم أُضيف فيه ورد — يمنع إضافة الورد مرتين في نفس اليوم. */
  lastDay: string
  /** قيم `done` قبل كل إضافة، لزر التراجع. */
  history?: number[]
}

export const EMPTY_KHATMA: KhatmaPlan | null = null

export function unitTotal(unit: KhatmaUnit): number {
  return KHATMA_UNITS.find((item) => item.id === unit)?.total ?? 604
}

export function useKhatma() {
  const [plan, setPlan] = useStoredValue<KhatmaPlan | null>('noor:khatma', null)
  const today = todayKey()
  const addedToday = Boolean(plan && plan.lastDay === today)

  const start = (unit: KhatmaUnit, perDay: number) => {
    const safePerDay = Math.max(1, Math.floor(perDay))
    setPlan({ unit, perDay: safePerDay, startDate: today, done: 0, lastDay: '', history: [] })
  }

  /** يضيف ورد اليوم مرة واحدة فقط؛ يعيد false إن كان قد أُضيف اليوم بالفعل. */
  const addToday = (amount: number): boolean => {
    if (!plan) return false
    if (plan.lastDay === today) return false
    const step = Math.max(1, Math.floor(amount))
    const done = Math.min(unitTotal(plan.unit), plan.done + step)
    if (done === plan.done) {
      setPlan({ ...plan, lastDay: today })
      return true
    }
    setPlan({
      ...plan,
      done,
      lastDay: today,
      history: [...(plan.history ?? []), plan.done].slice(-60),
    })
    return true
  }

  /** يتراجع عن آخر إضافة (أو يخصم وحدة واحدة إن لم يوجد سجل). */
  const undo = () => {
    if (!plan || plan.done <= 0) return
    const history = plan.history ?? []
    const previous = history.length ? history[history.length - 1] : Math.max(0, plan.done - 1)
    setPlan({
      ...plan,
      done: Math.max(0, Math.min(previous, plan.done)),
      lastDay: plan.lastDay === today ? '' : plan.lastDay,
      history: history.slice(0, -1),
    })
  }

  const reset = () => setPlan(null)

  const total = plan ? unitTotal(plan.unit) : 0
  const remainingUnits = plan ? Math.max(0, total - plan.done) : 0
  const remainingDays = plan ? Math.ceil(remainingUnits / plan.perDay) : 0
  const progress = plan && total ? (plan.done / total) * 100 : 0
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
    addToday,
    undo,
    reset,
    addedToday,
    remainingUnits,
    remainingDays,
    progress,
    finishDate,
    total,
  }
}
