/** مفتاح اليوم المحلي بصيغة YYYY-MM-DD — أساس اختيار «آية اليوم» و«ذكر اليوم». */
export function todayKey(date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** رقم اليوم في السنة (1..366) — يستخدم للاختيار اليومي الثابت. */
export function dayOfYear(date = new Date()): number {
  const start = new Date(date.getFullYear(), 0, 1)
  const diff = date.getTime() - start.getTime()
  return Math.floor(diff / 86_400_000) + 1
}

export function formatGregorian(date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('ar-EG', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date)
  } catch {
    return todayKey(date)
  }
}

/** التقويم الهجري (أم القرى) من Intl — حساب ICU وليس نصًا مؤلَّفًا. */
export function formatHijri(date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date)
  } catch {
    return ''
  }
}

export function relativeArabic(ts: number): string {
  const diff = Date.now() - ts
  const minutes = Math.round(diff / 60_000)
  if (minutes < 1) return 'الآن'
  if (minutes < 60) return `قبل ${minutes} دقيقة`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `قبل ${hours} ساعة`
  const days = Math.round(hours / 24)
  if (days < 30) return `قبل ${days} يوم`
  return formatGregorian(new Date(ts))
}
