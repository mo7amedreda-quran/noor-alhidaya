import { useEffect, useMemo, useState } from 'react'
import { CITIES, detectDefaultCity, getCity } from '@/data/cities'
import { toArabicDigits } from '@/lib/arabic'
import { PrayerDots } from './Ornaments'
import { METHOD_LABELS, type CalcMethod, dayKeyIn, formatTime, nextPrayer, prayerTimes, supportsTimeZones } from '@/lib/prayer-times'
import { remainingLabel } from '@/lib/plural'
import { todayKey } from '@/lib/date'
import { useStoredValue } from '@/lib/storage'

export function PrayerTimes() {
  const [cityId, setCityId] = useStoredValue<string>('noor:city', detectDefaultCity())
  const city = getCity(cityId)
  const [now, setNow] = useState(() => new Date())
  // يوم المدينة نفسها، لا يوم جهاز الزائر
  const dayKey = dayKeyIn(city.timeZone, now)

  useEffect(() => {
    // العدّاد يتحدّث كل دقيقة؛ الدقائق كافية للعرض و""أخف للجهاز""
    const timer = window.setInterval(() => setNow(new Date()), 60_000)
    return () => window.clearInterval(timer)
  }, [])

  // طريقة الحساب: من الإعدادات لو اختار المستخدم طريقة، وإلا طريقة البلد
  const [methodOverride] = useStoredValue<string>('noor:prayer-method', 'auto')
  const method: CalcMethod = (methodOverride === 'auto' ? city.method : methodOverride) as CalcMethod
  const times = useMemo(
    () => prayerTimes(dayKey, city.lat, city.lng, city.timeZone, method, city.adjustments),
    [dayKey, city.lat, city.lng, city.timeZone, method, city.adjustments],
  )
  const next = useMemo(
    () => nextPrayer(times, now, { lat: city.lat, lng: city.lng, timeZone: city.timeZone }),
    [times, now, city.lat, city.lng, city.timeZone],
  )

  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <p className="eyebrow">الصلاة</p>
        <label className="sr-only" htmlFor="city-select">
          المدينة
        </label>
        <select
          id="city-select"
          value={cityId}
          onChange={(event) => setCityId(event.target.value)}
          className="focus-quiet max-w-[7.5rem] cursor-pointer rounded-md bg-transparent py-0.5 text-[11px] text-muted-foreground hover:text-foreground"
        >
          {CITIES.map((option) => (
            <option key={option.id} value={option.id} className="bg-card text-foreground">
              {option.name}
            </option>
          ))}
        </select>
      </div>

      {!supportsTimeZones() ? (
        <p className="mt-3 text-[12px] leading-6 text-muted-foreground">
          مواقيت الصلاة تُعرض على متصفح يدعم المناطق الزمنية — متصفحك الحالي لا يدعمها، فلا نعرض أرقامًا
          قد تكون خاطئة.
        </p>
      ) : null}
      <ul className={`mt-2 flex flex-col ${supportsTimeZones() ? '' : 'hidden'}`}>
        {times.map((time) => {
          const isNext = next?.prayer.key === time.key && !next.tomorrow
          return (
            <li
              key={time.key}
              className={`-mx-2 flex items-baseline justify-between gap-3 rounded-md px-2 py-0.5 text-[13px] ${
                isNext
                  ? 'border-s-2 border-gold/60 bg-primary-soft ps-1.5 font-semibold text-foreground'
                  : 'text-muted-foreground'
              }`}
            >
              <span>{time.label}</span>
              <span className="tabular-nums">{formatTime(time.date, city.timeZone)}</span>
            </li>
          )
        })}
      </ul>

      {next && supportsTimeZones() ? (
        <div className="mt-3 border-t border-border/70 pt-2">
          <p className="font-display text-lg leading-snug tabular-nums">
            <span className="text-foreground">
              {next.prayer.label} {formatTime(next.prayer.date, city.timeZone)}
            </span>
            <span className="mx-1.5 text-border">—</span>
            <span className={next.remainingMs < 15 * 60_000 ? 'text-primary' : 'text-foreground/80'}>
              متبقٍّ {remainingLabel(next.remainingMs)}
            </span>
          </p>
          <PrayerDots index={Math.max(0, times.findIndex((time) => time.key === next.prayer.key))} />
          <p className="mt-1 text-[10px] leading-4 text-muted-foreground">
            طريقة الحساب: {METHOD_LABELS[method]}
            {city.adjustments?.isha
              ? ` — إزاحة معلنة: العشاء ${city.adjustments.isha > 0 ? '+' : '−'}${toArabicDigits(Math.abs(city.adjustments.isha))} دقائق حسب جدول الجهة`
              : ' — دقة تقريبية (±٢ دقيقة)'}
          </p>
        </div>
      ) : null}
    </div>
  )
}
