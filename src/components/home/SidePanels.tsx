import { Link } from 'react-router-dom'
import { BookOpen, Heart, Pause, Play, Radio } from 'lucide-react'
import { RADIO_STATIONS } from '@/data/radio'
import { toArabicDigits } from '@/lib/arabic'
import { pause, playTrack, resume, usePlayer } from '@/lib/player'
import { useLastRead, useStoredValue } from '@/lib/storage'
import { getSurahList } from '@/data/quran'
import { useAsyncData } from '@/hooks/useAsyncData'

/** «أكمل من حيث توقفت» — من آخر موضع قراءة فعلي محفوظ على الجهاز. */
export function ResumePanel() {
  const lastRead = useLastRead()
  const { data: surahs } = useAsyncData(() => getSurahList(), [])
  const name = lastRead ? surahs?.find((item) => item.number === lastRead.surah)?.nameClean ?? '' : ''

  return (
    <div>
      <p className="eyebrow">أكمل من حيث توقفت</p>
      {lastRead ? (
        <Link
          to={`/quran/${lastRead.surah}?ayah=${lastRead.ayah}`}
          className="focus-quiet mt-2 flex items-baseline justify-between gap-3 text-[15px] text-foreground hover:text-primary"
        >
          <span className="inline-flex items-center gap-2">
            <BookOpen className="size-4 text-muted-foreground" aria-hidden />
            {name || `سورة ${toArabicDigits(lastRead.surah)}`}
          </span>
          <span className="text-[12px] tabular-nums text-muted-foreground">الآية {toArabicDigits(lastRead.ayah)}</span>
        </Link>
      ) : (
        <p className="mt-2 text-[13px] leading-6 text-muted-foreground">
          لسه ما قرأتش — افتح المصحف وابدأ من الفاتحة.
        </p>
      )}
    </div>
  )
}

/** إذاعة مختارة بمشغّل صغير — نفس المشغّل المشترك بتاع الموقع. */
export function RadioMiniPanel() {
  const player = usePlayer()
  const stations = RADIO_STATIONS.slice(0, 3)

  return (
    <div>
      <p className="eyebrow">إذاعة مختارة</p>
      <ul className="mt-2 flex flex-col">
        {stations.map((station) => {
          const active = player.track?.url === station.url
          const playing = active && player.playing
          return (
            <li key={station.id} className="flex items-center gap-2 border-b border-border/40 py-1.5 last:border-0">
              <button
                type="button"
                onClick={() => {
                  if (active) {
                    if (playing) pause()
                    else resume()
                    return
                  }
                  playTrack({
                    kind: 'radio',
                    title: station.name,
                    subtitle: 'بث مباشر',
                    url: station.url,
                    href: '/radio',
                  })
                }}
                aria-label={`${playing ? 'إيقاف' : 'تشغيل'} ${station.name}`}
                className="focus-quiet inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground hover:text-foreground"
              >
                {playing ? <Pause className="size-3.5" aria-hidden /> : <Play className="size-3.5" aria-hidden />}
              </button>
              <span className="min-w-0 flex-1 truncate text-[13px] text-foreground/90">{station.name}</span>
              {playing ? <Radio className="size-3.5 shrink-0 text-primary" aria-hidden /> : null}
            </li>
          )
        })}
      </ul>
      <Link to="/radio" className="focus-quiet mt-2 inline-flex min-h-11 items-center text-[13px] text-primary underline decoration-primary/25 underline-offset-4">
        كل المحطات
      </Link>
    </div>
  )
}

/** شريط إذاعة أفقي أسفل الفهرس — يوازن العمودين ويحافظ على المشغّل الصغير. */
export function RadioStrip() {
  const player = usePlayer()
  const stations = RADIO_STATIONS.slice(0, 3)

  return (
    <div>
      <ul className="flex flex-wrap items-center gap-x-5 gap-y-1">
        {stations.map((station) => {
          const active = player.track?.url === station.url
          const playing = active && player.playing
          return (
            <li key={station.id} className="flex items-center gap-2 py-1">
              <button
                type="button"
                onClick={() => {
                  if (active) {
                    if (playing) pause()
                    else resume()
                    return
                  }
                  playTrack({
                    kind: 'radio',
                    title: station.name,
                    subtitle: 'بث مباشر',
                    url: station.url,
                    href: '/radio',
                  })
                }}
                aria-label={`${playing ? 'إيقاف' : 'تشغيل'} ${station.name}`}
                className="focus-quiet inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground hover:text-foreground"
              >
                {playing ? <Pause className="size-3.5" aria-hidden /> : <Play className="size-3.5" aria-hidden />}
              </button>
              <span className="min-w-0 flex-1 truncate text-[13px] text-foreground/90">{station.name}</span>
              {playing ? <Radio className="size-3.5 shrink-0 text-primary" aria-hidden /> : null}
            </li>
          )
        })}
        <li className="ms-auto">
          <Link to="/radio" className="focus-quiet inline-flex min-h-11 items-center text-[13px] text-primary underline decoration-primary/25 underline-offset-4">
            كل المحطات
          </Link>
        </li>
      </ul>
    </div>
  )
}

/** المفضلة وحالة القلب — مدخلان سريعان من بيانات المستخدم نفسه. */
export function FavoritesPanel() {
  const [favorites] = useStoredValue<unknown[]>('noor:favorites', [])

  // مفيش مفضلة = مفيش لوحة. ما نعرضش «لسه فاضية» لأول زائر.
  if (favorites.length === 0) return null

  return (
    <div>
      <p className="eyebrow">مفضلتك</p>
      <Link
        to="/favorites"
        className="focus-quiet mt-2 flex items-baseline justify-between gap-3 text-[15px] text-foreground hover:text-primary"
      >
        <span className="inline-flex items-center gap-2">
          <Heart className="size-4 text-muted-foreground" aria-hidden />
          المحفوظات
        </span>
        <span className="text-[12px] tabular-nums text-muted-foreground">
          {toArabicDigits(favorites.length)} عنصر
        </span>
      </Link>
      <div className="mt-2 flex flex-wrap items-center gap-x-4">
        <Link
          to="/khatma"
          className="focus-quiet inline-flex min-h-11 items-center text-[13px] text-primary underline decoration-primary/25 underline-offset-4"
        >
          خطة الختمة
        </Link>
        <Link
          to="/tafsir"
          className="focus-quiet inline-flex min-h-11 items-center text-[13px] text-primary underline decoration-primary/25 underline-offset-4"
        >
          التفسير
        </Link>
        <Link
          to="/reciters"
          className="focus-quiet inline-flex min-h-11 items-center text-[13px] text-primary underline decoration-primary/25 underline-offset-4"
        >
          القرّاء
        </Link>
      </div>
    </div>
  )
}
