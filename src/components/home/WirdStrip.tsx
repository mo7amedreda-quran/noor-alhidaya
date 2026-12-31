import { Link } from 'react-router-dom'
import { useWird } from '@/lib/wird'
import { toArabicDigits } from '@/lib/arabic'

export function WirdStrip() {
  const { todayCount, streak, target } = useWird()
  return (
    <div className="border-t border-border/70 pt-5">
      <p className="eyebrow">وِردك اليوم</p>
      <p className="mt-2 text-sm text-foreground/90">
        <span dir="ltr" className="tabular-nums">
          {toArabicDigits(Math.min(todayCount, target))} / {toArabicDigits(target)}
        </span>{' '}
        آية
        {streak > 0 ? <span className="text-muted-foreground"> · سلسلة {toArabicDigits(streak)} يوم</span> : null}
      </p>
      {todayCount === 0 ? (
        <Link to="/quran" className="focus-quiet mt-1 inline-flex min-h-11 items-center text-[13px] text-primary underline decoration-primary/25 underline-offset-4">
          ابدأ الآن
        </Link>
      ) : null}
    </div>
  )
}
