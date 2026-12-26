import { Link } from 'react-router-dom'
import { getDhikrOfDay } from '@/data/adhkar'
import { useAsyncData } from '@/hooks/useAsyncData'
import { formatGregorian, formatHijri } from '@/lib/date'
import { PrayerTimes } from './PrayerTimes'
import { WirdStrip } from './WirdStrip'

export function TodayAside() {
  const dhikr = useAsyncData(() => getDhikrOfDay(), [])

  return (
    <aside className="flex min-h-[26rem] flex-col gap-6 lg:border-s lg:border-gold/20 lg:ps-8" aria-label="اليوم">
      <div>
        <p className="text-sm text-foreground">{formatHijri()}</p>
        <p className="mt-1 text-xs text-muted-foreground">{formatGregorian()}</p>
      </div>

      <PrayerTimes />

      <WirdStrip />

      <div className="border-t border-border/70 pt-5">
        <p className="eyebrow">ذكر اليوم</p>
        {dhikr.loading ? (
          <p role="status" aria-live="polite" className="mt-3 text-xs text-muted-foreground">جارٍ التحميل…</p>
        ) : dhikr.data ? (
          <>
            <p className="mt-2 line-clamp-3 text-[15px] leading-8 text-foreground/90">{dhikr.data.item.text}</p>
          </>
        ) : (
          <p className="mt-3 text-xs text-muted-foreground">تعذّر تحميل الذكر.</p>
        )}
        <Link
          to="/adhkar"
          className="focus-quiet mt-2 inline-block text-xs text-primary underline decoration-primary/25 underline-offset-4"
        >
          الأذكار كلها
        </Link>
      </div>
    </aside>
  )
}
