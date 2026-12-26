import { useCallback, useMemo } from 'react'
import { useStoredValue } from './storage'
import { todayKey } from './date'

/**
 * تقدّم عدّ الأذكار — محفوظ في localStorage بتاريخ اليوم.
 * بعد إعادة التحميل يرجع العدد كما كان، وفي يوم جديد يبدأ من صفر،
 * والعدّ يتوقف عند التكرار المطلوب لكل ذكر.
 */
const KEY = 'noor:adhkar-progress'

export interface AdhkarProgress {
  day: string
  counts: Record<string, number>
}

const EMPTY: AdhkarProgress = { day: '', counts: {} }

export function useAdhkarProgress() {
  const [stored, setStored] = useStoredValue<AdhkarProgress>(KEY, EMPTY)
  const day = todayKey()

  const counts = useMemo(() => {
    if (!stored || stored.day !== day) return {}
    const source = stored.counts ?? {}
    const clean: Record<string, number> = {}
    for (const [id, value] of Object.entries(source)) {
      if (typeof value === 'number' && value > 0) clean[id] = value
    }
    return clean
  }, [stored, day])

  /** يزيد واحدًا بحد أقصى `target`، ولا يفعل شيئًا بعد الوصول إليه. */
  const bump = useCallback(
    (id: string, target: number) => {
      const current = counts[id] ?? 0
      const max = Math.max(1, target)
      if (current >= max) return
      setStored({ day, counts: { ...counts, [id]: Math.min(max, current + 1) } })
    },
    [counts, day, setStored],
  )

  const resetOne = useCallback(
    (id: string) => {
      setStored({ day, counts: { ...counts, [id]: 0 } })
    },
    [counts, day, setStored],
  )

  const resetAll = useCallback(() => {
    setStored({ day, counts: {} })
  }, [day, setStored])

  return { counts, bump, resetOne, resetAll, day }
}
