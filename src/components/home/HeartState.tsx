import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BatteryLow,
  BookOpen,
  CloudDrizzle,
  CloudRain,
  Compass,
  Dumbbell,
  Eraser,
  Flame,
  Heart,
  Hourglass,
  MapPin,
  Moon,
  Pause,
  Play,
  Shield,
  Sparkles,
  Sun,
  Sunrise,
  UserRound,
  Wheat,
  type LucideIcon,
} from 'lucide-react'
import { getAdhkar, getDhikrOfDay } from '@/data/adhkar'
import { HEART_STATES } from '@/data/heart'
import { getAyahByRef } from '@/data/quran'
import { DEFAULT_RECITER, ayahAudioUrl } from '@/data/reciters'
import { getTafsirText } from '@/data/tafsir-sources'
import type { Ayah, DhikrItem, SurahMeta } from '@/data/types'
import { useAsyncData } from '@/hooks/useAsyncData'
import { normalizeArabic, toArabicDigits } from '@/lib/arabic'
import { stripStandaloneMarks } from '@/lib/quran-text'
import { cn } from '@/lib/utils'

const ICONS: Record<string, LucideIcon> = {
  BatteryLow,
  CloudDrizzle,
  CloudRain,
  Compass,
  Dumbbell,
  Eraser,
  Flame,
  Heart,
  Hourglass,
  MapPin,
  Moon,
  Shield,
  Sparkles,
  Sun,
  Sunrise,
  UserRound,
  Wheat,
}

interface AyahEntry {
  surah: SurahMeta
  ayah: Ayah
  tafsir: string
}

interface Answer {
  ayat: AyahEntry[]
  dhikr: DhikrItem | null
}

/** عدّاد لكل حال: يزيد كل مرة تُفتح فيها الحال، فتتغيّر الآية عند العودة أو إعادة التحميل. */
function nextTurn(stateId: string): number {
  try {
    const key = `noor:heart-turn:${stateId}`
    const value = Number(sessionStorage.getItem(key) ?? 0) + 1
    sessionStorage.setItem(key, String(value))
    return value
  } catch {
    return Date.now()
  }
}

async function loadAnswer(stateId: string): Promise<Answer | null> {
  const state = HEART_STATES.find((item) => item.id === stateId)
  if (!state) return null

  const [adhkar, todayDhikr] = await Promise.all([getAdhkar(), getDhikrOfDay()])

  const found = await Promise.all(state.ayahRefs.map((ref) => getAyahByRef(ref.surah, ref.ayah)))
  const valid = found.filter((item): item is { surah: SurahMeta; ayah: Ayah } => Boolean(item))
  if (!valid.length) return null

  const ayat: AyahEntry[] = await Promise.all(
    valid.map(async (item) => ({ ...item, tafsir: '' })),
  )

  const pool = adhkar.categories
    .filter((category) => category.id !== 'quran-duas' && category.id !== 'tasbih')
    .flatMap((category) => category.items)
    // ذكر اليوم يظهر في العمود الجانبي؛ لا نكرّره هنا
    .filter((item) => item.id !== todayDhikr?.item.id)
  const keywords = state.dhikrKeywords.map((keyword) => normalizeArabic(keyword))
  const dhikr =
    pool.find((item) => {
      const haystack = normalizeArabic(`${item.text} ${item.reference}`)
      return keywords.some((keyword) => haystack.includes(keyword))
    }) ??
    pool[0] ??
    null

  return { ayat, dhikr }
}

export function HeartState() {
  const [selected, setSelected] = useState<string | null>(null)
  const { data, loading, error } = useAsyncData(
    () => (selected ? loadAnswer(selected) : Promise.resolve(null)),
    [selected],
  )
  const [turn, setTurn] = useState(0)
  const [playing, setPlaying] = useState<string | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  const active = useMemo(() => HEART_STATES.find((item) => item.id === selected) ?? null, [selected])
  const shown = useMemo(() => {
    if (!data?.ayat.length) return null
    return data.ayat[turn % data.ayat.length]
  }, [data, turn])

  // تفسير الآية المعروضة فقط
  const { data: tafsirText } = useAsyncData(
    () =>
      shown
        ? getTafsirText('muyassar', shown.surah.number, shown.ayah.n).catch(() => 'تعذّر تحميل التفسير لهذه الآية.')
        : Promise.resolve(''),
    [shown?.surah.number ?? 0, shown?.ayah.n ?? 0],
  )

  const pick = (stateId: string) => {
    setSelected(stateId)
    setTurn(nextTurn(stateId))
  }

  const togglePlay = (surah: number, ayah: Ayah) => {
    const audio = audioRef.current
    if (!audio) return
    const key = `${surah}:${ayah.n}`
    if (playing === key) {
      audio.pause()
      setPlaying(null)
      return
    }
    audio.src = ayahAudioUrl(DEFAULT_RECITER, surah, ayah.n)
    audio
      .play()
      .then(() => setPlaying(key))
      .catch(() => setPlaying(null))
  }

  return (
    <section aria-labelledby="heart-title" className="max-w-[54rem]">
      <div className="flex items-center gap-4">
        <h2 id="heart-title" className="eyebrow">
          كيف حال قلبك اليوم؟
        </h2>
        <div className="rule-gold flex-1" aria-hidden />
      </div>

      <div role="group" aria-label="اختر حالك" className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {HEART_STATES.map((state) => {
          const Icon = ICONS[state.icon] ?? Heart
          const isActive = state.id === selected
          return (
            <button
              key={state.id}
              type="button"
              onClick={() => pick(state.id)}
              aria-pressed={isActive}
              className={cn(
                'focus-quiet flex min-h-[52px] items-center gap-2.5 rounded-xl border px-3.5 text-start text-[13px] transition-colors',
                isActive
                  ? 'border-gold/60 bg-card/70 text-foreground'
                  : 'border-border text-muted-foreground hover:border-gold/40 hover:text-foreground',
              )}
            >
              <Icon className={cn('size-4 shrink-0', isActive ? 'text-gold' : 'text-muted-foreground/80')} aria-hidden />
              {state.label}
            </button>
          )
        })}
      </div>

      {loading ? (
        <p className="mt-8 text-sm text-muted-foreground" aria-busy="true">
          جارٍ اختيار الآيات…
        </p>
      ) : error ? (
        <p className="mt-8 text-sm text-muted-foreground">تعذّر تحميل الآيات. جرّب حالة أخرى.</p>
      ) : data && active ? (
        <div className="mt-8">
          <p className="text-xs text-muted-foreground">
            آية لحال «{active.label}» من {toArabicDigits(data.ayat.length)} آيات — مع تفسير الميسر.
          </p>
          {shown ? (
            <article className="mt-4">
              <p className="ayah-text-sm text-start text-foreground">{stripStandaloneMarks(shown.ayah.text)}</p>
              <p className="mt-3 text-[13px] leading-[1.9] text-muted-foreground">{tafsirText ?? 'جارٍ تحميل التفسير…'}</p>
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
                <span className="text-muted-foreground">
                  سورة {shown.surah.nameClean} — الآية {toArabicDigits(shown.ayah.n)}
                </span>
                <button
                  type="button"
                  onClick={() => togglePlay(shown.surah.number, shown.ayah)}
                  aria-label={playing === `${shown.surah.number}:${shown.ayah.n}` ? 'إيقاف التلاوة' : `تشغيل الآية ${toArabicDigits(shown.ayah.n)}`}
                  className="focus-quiet inline-flex min-h-11 items-center gap-1.5 text-primary"
                >
                  {playing === `${shown.surah.number}:${shown.ayah.n}` ? (
                    <Pause className="size-3.5" aria-hidden />
                  ) : (
                    <Play className="size-3.5" aria-hidden />
                  )}
                  {playing === `${shown.surah.number}:${shown.ayah.n}` ? 'إيقاف' : 'تشغيل'}
                </button>
                <Link
                  to={`/quran/${shown.surah.number}?ayah=${shown.ayah.n}`}
                  className="focus-quiet inline-flex min-h-11 items-center gap-1.5 text-primary"
                >
                  <BookOpen className="size-3.5" aria-hidden />
                  افتح في المصحف
                </Link>
                {data.ayat.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => setTurn((value) => value + 1)}
                    className="focus-quiet inline-flex min-h-11 items-center text-muted-foreground hover:text-foreground"
                  >
                    آية أخرى
                  </button>
                ) : null}
              </div>
            </article>
          ) : null}

          {data.dhikr ? (
            <div className="mt-7 rounded-xl border border-gold/25 bg-card/40 px-5 py-4">
              <p className="eyebrow">ومعها ذكر</p>
              <p className="mt-2 text-[15px] leading-8 text-foreground/90">{data.dhikr.text}</p>
              <Link to="/adhkar" className="focus-quiet mt-2 inline-flex text-xs text-primary underline underline-offset-4">
                كل الأذكار
              </Link>
            </div>
          ) : null}
          <audio ref={audioRef} preload="none" onEnded={() => setPlaying(null)} />
        </div>
      ) : null}
    </section>
  )
}
