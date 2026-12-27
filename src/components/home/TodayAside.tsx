import { Link } from 'react-router-dom'
import { getDhikrOfDay } from '@/data/adhkar'
import { useAsyncData } from '@/hooks/useAsyncData'
import { localizeDigits } from '@/lib/arabic'
import { formatGregorian, formatHijri } from '@/lib/date'
import { PrayerTimes } from './PrayerTimes'
import { WirdStrip } from './WirdStrip'
import { ResumePanel } from './SidePanels'

export function TodayAside() {
  const dhikr = useAsyncData(() => getDhikrOfDay(), [])

  return (
    <aside className="flex flex-col gap-5" aria-label="اليوم">
      <div>
        <p className="text-sm text-foreground">{formatHijri()}</p>
        <p className="mt-1 text-xs text-muted-foreground">{formatGregorian()}</p>
      </div>

      <div className="border-t border-border/70 pt-4">
        <p className="eyebrow">ذكر اليوم</p>
        {dhikr.loading ? (
          <p role="status" aria-live="polite" className="mt-3 text-xs text-muted-foreground">جارٍ التحميل…</p>
        ) : dhikr.data ? (
          <>
            <p className="mt-2 text-[15px] leading-8 text-foreground/90">{dhikr.data.item.text}</p>
            {dhikr.data.item.reference ? (
              <p className="mt-2 text-[11px] leading-6 text-muted-foreground">
                {localizeDigits(dhikr.data.item.reference)}
              </p>
            ) : null}
          </>
        ) : (
          <p className="mt-3 text-xs text-muted-foreground">تعذّر تحميل الذكر.</p>
        )}
        <Link
          to="/adhkar"
          className="focus-quiet mt-2 inline-flex min-h-11 items-center text-xs text-primary underline decoration-primary/25 underline-offset-4"
        >
          الأذكار كلها
        </Link>
      </div>

      <div className="border-t border-border/70 pt-4">
        <PrayerTimes />
      </div>

      <div className="border-t border-border/70 pt-4">
        <WirdStrip />
      </div>

      <div className="border-t border-border/70 pt-4">
        <ResumePanel />
      </div>

      <div className="border-t border-border/70 pt-4">
        <p className="eyebrow">المصادر</p>
        <ul className="mt-2 space-y-1 text-[12px] leading-5 text-muted-foreground">
          <li>القرآن — تنزيل</li>
          <li>التفسير — الميسر · السعدي · ابن كثير</li>
          <li>الأحاديث — hadeethenc</li>
        </ul>
        <Link
          to="/sources"
          className="focus-quiet mt-1 inline-flex min-h-9 items-center text-[12px] text-primary underline decoration-primary/25 underline-offset-4"
        >
          صفحة المصادر
        </Link>
      </div>
    </aside>
  )
}
