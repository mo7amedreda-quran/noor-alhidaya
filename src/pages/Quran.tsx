import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, BookOpen, Compass, Search, X } from 'lucide-react'
import { Container } from '@/components/layout/Container'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { getPages, getSurahList } from '@/data/quran'
import { useAsyncData } from '@/hooks/useAsyncData'
import { toArabicDigits } from '@/lib/arabic'
import { normalizeArabic } from '@/lib/arabic'
import { useKhatma } from '@/lib/khatma'
import { ayahsLabel } from '@/lib/plural'
import { useLastRead, useStoredValue } from '@/lib/storage'
import { cn } from '@/lib/utils'

type Filter = 'all' | 'Meccan' | 'Medinan'

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'الكل' },
  { id: 'Meccan', label: 'مكية' },
  { id: 'Medinan', label: 'مدنية' },
]

/** شريحة موحّدة: منطقة لمس ٤٤px وحالة تفعيل واضحة (aria-pressed + لون + حد). */
function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'focus-quiet inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-[13px] transition-colors',
        active
          ? 'border-primary bg-primary text-primary-foreground'
          : 'border-border text-muted-foreground hover:border-gold/50 hover:text-foreground',
      )}
    >
      {children}
    </button>
  )
}

export default function Quran() {
  const { data, loading, error } = useAsyncData(() => getSurahList(), [])
  const { data: pages } = useAsyncData(() => getPages(), [])
  const lastRead = useLastRead()
  const [lastPage] = useStoredValue<number>('noor:last-page', 1)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [byRevelation, setByRevelation] = useState(false)
  const [showKhatma, setShowKhatma] = useState(false)
  const { plan } = useKhatma()

  /** السورة التي تقف عندها الختمة الآن — محسوبة من خطة الختمة وبيانات الصفحات. */
  const khatmaSurah = useMemo(() => {
    if (!plan || !data) return null
    const next = plan.done + 1
    if (plan.unit === 'surah') return Math.min(114, next)
    if (plan.unit === 'ayah') {
      const surah = data.find(
        (item) => next >= item.startGlobal && next < item.startGlobal + item.numberOfAyahs,
      )
      return surah?.number ?? null
    }
    if (!pages?.length) return null
    if (plan.unit === 'page') {
      const page = pages[Math.min(pages.length, Math.max(1, next)) - 1]
      return page?.r?.[0]?.[0] ?? null
    }
    const firstPageOfJuz = pages.find((page) => page.j === Math.min(30, next))
    return firstPageOfJuz?.r?.[0]?.[0] ?? null
  }, [plan, data, pages])

  const surahs = useMemo(() => {
    if (!data) return []
    const q = normalizeArabic(query)
    const list = data.filter((surah) => {
      if (filter !== 'all' && surah.revelationType !== filter) return false
      if (!q) return true
      return (
        normalizeArabic(surah.nameClean).includes(q) ||
        surah.number.toString() === q ||
        normalizeArabic(surah.englishName).includes(q)
      )
    })
    if (!byRevelation) return list
    return [...list].sort((a, b) => (a.revelationOrder ?? 999) - (b.revelationOrder ?? 999))
  }, [data, query, filter, byRevelation])

  const lastReadName = lastRead ? data?.find((surah) => surah.number === lastRead.surah)?.nameClean : null
  const totalAyahs = data?.reduce((sum, surah) => sum + surah.numberOfAyahs, 0) ?? 0

  return (
    <Container>
      <header className="enter max-w-[62ch] pt-12 sm:pt-16">
        <p className="eyebrow">المصحف</p>
        <h1 className="mt-4 text-[1.9rem] sm:text-[2.4rem]">فهرس السور</h1>
        <p className="mt-3 text-[13px] text-muted-foreground">
          {totalAyahs ? `${toArabicDigits(114)} سورة · ${ayahsLabel(totalAyahs)}` : '١١٤ سورة'}
        </p>
        <div className="mt-5">
          <Button asChild variant="outline" size="sm">
            <Link to={`/mushaf/${lastPage || 1}`}>
              <BookOpen className="size-3.5" aria-hidden />
              عرض كصفحات
            </Link>
          </Button>
        </div>
      </header>

      {lastRead && lastReadName ? (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-card/70 px-5 py-4">
          <p className="text-sm text-foreground/85">
            متابعة القراءة: سورة <span className="font-bold">{lastReadName}</span> — الآية{' '}
            {toArabicDigits(lastRead.ayah)}
          </p>
          <Button asChild size="sm">
            <Link to={`/quran/${lastRead.surah}?ayah=${lastRead.ayah}`}>
              أكمل
              <ArrowLeft className="size-3.5" aria-hidden />
            </Link>
          </Button>
        </div>
      ) : null}

      <div className="mt-10 flex flex-col gap-5">
        <div className="flex items-center gap-3 border-b border-gold/25 pb-2 focus-within:border-gold/60 focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background">
          <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="ابحث باسم السورة أو رقمها…"
            aria-label="ابحث باسم السورة أو رقمها"
            className="w-full bg-transparent py-2 text-[15px] outline-none placeholder:text-muted-foreground/70"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="مسح البحث"
              className="focus-quiet inline-flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:text-foreground"
            >
              <X className="size-4" aria-hidden />
            </button>
          ) : null}
        </div>

        <div role="group" aria-label="تصفية السور" className="flex flex-wrap items-center gap-2">
          {FILTERS.map((item) => (
            <Chip key={item.id} active={filter === item.id} onClick={() => setFilter(item.id)}>
              {item.label}
            </Chip>
          ))}
          <Chip active={byRevelation} onClick={() => setByRevelation((value) => !value)}>
            <Compass className="size-3.5" aria-hidden />
            ترتيب النزول
          </Chip>
          {plan ? (
            <Chip active={showKhatma} onClick={() => setShowKhatma((value) => !value)}>
              مواضع ختمتك
            </Chip>
          ) : null}
          <span className="ms-auto self-center text-xs text-muted-foreground">
            {toArabicDigits(surahs.length)} سورة
          </span>
        </div>
        {showKhatma && plan ? (
          <p className="text-xs text-muted-foreground" role="status">
            {khatmaSurah
              ? `ختمتك واقفة عند سورة ${data?.find((item) => item.number === khatmaSurah)?.nameClean ?? ''} — معلّمة أدناه.`
              : 'لا يمكن تحديد موضع الختمة الآن.'}
          </p>
        ) : null}
      </div>

      {loading ? (
        <div className="mt-8 grid gap-2 sm:grid-cols-2 sm:gap-x-10">
          {Array.from({ length: 12 }).map((_, index) => (
            <Skeleton key={index} className="h-14 w-full" />
          ))}
        </div>
      ) : error ? (
        <p className="mt-10 text-sm text-muted-foreground">تعذّر تحميل فهرس السور. أعد تحميل الصفحة.</p>
      ) : (
        <ul className="mt-4 grid sm:grid-cols-2 sm:gap-x-10">
          {surahs.map((surah) => {
            const isKhatma = showKhatma && khatmaSurah === surah.number
            return (
              <li key={surah.number} className="border-b border-border/60">
                <Link
                  to={`/quran/${surah.number}`}
                  className={cn('focus-quiet group flex items-baseline gap-4 py-3.5', isKhatma && 'text-primary')}
                >
                  <span className="w-7 shrink-0 font-display text-xs text-muted-foreground">
                    {toArabicDigits(surah.number)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="font-display text-[17px] text-foreground transition-colors group-hover:text-primary">
                      {surah.nameClean}
                    </span>
                    <span className="mt-1 block text-[13px] text-foreground/70">
                      {surah.revelationType === 'Meccan' ? 'مكية' : 'مدنية'} · {ayahsLabel(surah.numberOfAyahs)}
                      {byRevelation && surah.revelationOrder
                        ? ` · نزلت ${toArabicDigits(surah.revelationOrder)}`
                        : ''}
                    </span>
                    {isKhatma ? (
                      <span className="mt-1 inline-flex items-center rounded-full border border-gold/50 px-2 py-0.5 text-[11px] text-gold">
                        موضع ختمتك
                      </span>
                    ) : null}
                  </span>
                  <ArrowLeft className="size-4 shrink-0 text-muted-foreground/60 transition-colors group-hover:text-primary" aria-hidden />
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </Container>
  )
}
