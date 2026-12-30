import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, BookOpen, Bookmark, BookmarkCheck, Copy, Download, Eye, EyeOff, Image as ImageIcon, Loader2, MoreHorizontal, Pause, Play, Square } from 'lucide-react'
import { Container } from '@/components/layout/Container'
import NotFound from './NotFound'
import { Button } from '@/components/ui/button'
import { MemorizationText } from '@/components/shared/MemorizationText'
import { AYAH_SCALE, ReaderSettings, type AyahScale } from '@/components/quran/ReaderSettings'
import { DownloadAyahButton, DownloadDialog } from '@/components/quran/DownloadAudio'
import { getBasmala, getSurah, getSurahList } from '@/data/quran'
import { getTafsirText } from '@/data/tafsir-sources'
import { TafsirSourceTabs } from '@/components/quran/TafsirSourceTabs'
import { getTranslationSurah } from '@/data/translation'
import { DEFAULT_RECITER, RECITERS, ayahAudioFallbackUrl, ayahAudioUrl, reciterName } from '@/data/reciters'
import type { Ayah } from '@/data/types'
import { useAsyncData } from '@/hooks/useAsyncData'
import { toArabicDigits } from '@/lib/arabic'
import { applySurahMeta } from '@/lib/meta'
import { ayahsLabel } from '@/lib/plural'
import { hideEditorialMarks, stripStandaloneMarks } from '@/lib/quran-text'
import { highlightMatches } from '@/lib/highlight'
import { shareAyahImage } from '@/lib/share-image'
import { setLastRead, toggleFavorite, useFavorites, useStoredValue } from '@/lib/storage'
import { addAyahRead } from '@/lib/wird'
import { recordKhatmaAyah } from '@/lib/khatma-read'
import { cn } from '@/lib/utils'
import { playTrack, setOnEnded, setSpeed as setPlayerSpeed, stop as stopPlayer, usePlayer } from '@/lib/player'

export default function Surah() {
  const params = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const rawSurah = params.surah ?? ''
  const parsedSurah = Number(rawSurah)
  const validSurah = /^\d+$/.test(rawSurah) && parsedSurah >= 1 && parsedSurah <= 114
  const surahNumber = validSurah ? parsedSurah : 1
  const startAyah = Number(searchParams.get('ayah')) || 0

  const { data: surah, loading, error } = useAsyncData(() => getSurah(surahNumber), [surahNumber])
  const { data: list } = useAsyncData(() => getSurahList(), [])
  const { data: basmala } = useAsyncData(() => getBasmala(), [])
  const [reciter, setReciter] = useStoredValue('noor:reciter', DEFAULT_RECITER)
  const [openTafsir, setOpenTafsir] = useState<number | null>(null)
  const [tafsirText, setTafsirText] = useState<string | null>(null)
  const [tafsirLoading, setTafsirLoading] = useState(false)
  const [tafsirSource, setTafsirSource] = useStoredValue('noor:tafsir-source', 'muyassar')
  const [tafsirAyah, setTafsirAyah] = useState<number | null>(null)
  const [memorize, setMemorize] = useState(false)
  const [scale] = useStoredValue<AyahScale>('noor:ayah-scale', 'md')
  const [speed, setSpeed] = useStoredValue<number>('noor:audio-speed', 1)
  const [repeat, setRepeat] = useStoredValue<boolean>('noor:audio-repeat', false)
  const [lastListened, setLastListened] = useStoredValue<{ surah: number; ayah: number } | null>('noor:last-listened', null)
  const [notice, setNotice] = useState<string | null>(null)
  const [downloadOpen, setDownloadOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const [showTranslation, setShowTranslation] = useStoredValue('noor:translation', false)
  const [highlight, setHighlight] = useState<number | null>(null)
  const fallbackTried = useRef(false)
  const favorites = useFavorites()

  const { data: translation } = useAsyncData(
    () => (showTranslation ? getTranslationSurah(surahNumber) : Promise.resolve(null)),
    [surahNumber, showTranslation],
  )

  const ayahs = surah?.ayahs ?? []
  const meta = useMemo(() => list?.find((item) => item.number === surahNumber), [list, surahNumber])
  useEffect(() => {
    if (surah?.nameClean) applySurahMeta(surah.nameClean, surahNumber)
  }, [surah?.nameClean, surahNumber])

  const previous = surahNumber > 1 ? surahNumber - 1 : null
  const next = surahNumber < 114 ? surahNumber + 1 : null
  const dwell = useRef(new Map<number, number>())

  // حفظ آخر موضع + تسجيل الوِرد عند ظهور الآية
  useEffect(() => {
    if (!ayahs.length) return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const n = Number((entry.target as HTMLElement).dataset.ayah)
          // لا يُحتسب وِردًا إلا بعد بقاء الآية ظاهرة ٥ ثوانٍ (قراءة فعلية)
          if (n && !dwell.current.has(n)) {
            dwell.current.set(
              n,
              window.setTimeout(() => {
                addAyahRead(surahNumber, n)
                setLastRead(surahNumber, n)
                const ayah = ayahs.find((item) => item.n === n)
                // الختمة كذلك تُحسب من القراءة الفعلية بس
                if (ayah) recordKhatmaAyah({ g: ayah.global, s: surahNumber, j: ayah.juz, p: ayah.page })
                dwell.current.delete(n)
              }, 5000),
            )
          }
        }
      },
      { threshold: 0.6 },
    )
    document.querySelectorAll('[data-ayah]').forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [ayahs.length, surahNumber, startAyah])

  // الانتقال إلى الآية المطلوبة من الرابط مع تظليلها لحظات
  useEffect(() => {
    if (!startAyah || !ayahs.length) return
    setHighlight(startAyah)
    const scrollTimer = window.setTimeout(() => {
      document.getElementById(`ayah-${startAyah}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    }, 200)
    const clearTimer = window.setTimeout(() => setHighlight(null), 2800)
    return () => {
      window.clearTimeout(scrollTimer)
      window.clearTimeout(clearTimer)
    }
  }, [startAyah, ayahs.length])

  const player = usePlayer()
  // الآية الشغّالة حاليًا في هذه السورة (المشغّل مشترك بين الصفحات)
  const current =
    player.track?.kind === 'ayah' && player.track.surah === surahNumber && player.track.reciter === reciter
      ? (player.track.ayah ?? null)
      : null
  const buffering = player.buffering && current !== null
  const audioError = player.error

  const play = useCallback(
    (ayah: Ayah) => {
      fallbackTried.current = false
      setLastListened({ surah: surahNumber, ayah: ayah.n })
      playTrack({
        kind: 'ayah',
        title: `${surah?.nameClean ?? ''} — ${ayah.n}`.trim(),
        subtitle: reciterName(reciter),
        url: ayahAudioUrl(reciter, surahNumber, ayah.n),
        href: `/quran/${surahNumber}`,
        surah: surahNumber,
        surahName: surah?.nameClean,
        ayah: ayah.n,
        reciter,
      })
    },
    [reciter, surahNumber, surah?.nameClean, setLastListened],
  )

  const playSurah = () => {
    if (ayahs.length) play(ayahs[0])
  }

  const stop = () => stopPlayer()

  // تتابع الآيات: عند نهاية المقطع ننتقل للآية اللي بعدها
  useEffect(() => {
    setOnEnded(() => {
      if (repeat) return
      const index = ayahs.findIndex((ayah) => ayah.n === current)
      const following = ayahs[index + 1]
      if (following) play(following)
      else stopPlayer()
    })
    return () => setOnEnded(null)
  }, [ayahs, current, repeat, play])

  // إعادة تشغيل الآية الحالية عند تغيير القارئ
  useEffect(() => {
    if (current == null) return
    const ayah = ayahs.find((item) => item.n === current)
    if (ayah) play(ayah)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reciter])

  // سرعة التلاوة تتحكم في المشغّل المشترك
  useEffect(() => {
    setPlayerSpeed(speed)
  }, [speed])

  // لو الرابط الأساسي فشل، نجرّب رابطًا بديلًا مرة واحدة
  useEffect(() => {
    if (!player.error || current == null || fallbackTried.current) return
    const ayah = ayahs.find((item) => item.n === current)
    if (!ayah) return
    fallbackTried.current = true
    playTrack({
      kind: 'ayah',
      title: `${surah?.nameClean ?? ''} — ${ayah.n}`.trim(),
      subtitle: reciterName(reciter),
      url: ayahAudioFallbackUrl(reciter, ayah.global),
      href: `/quran/${surahNumber}`,
      surah: surahNumber,
      surahName: surah?.nameClean,
      ayah: ayah.n,
      reciter,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player.error])

  // تمرير الصفحة إلى الآية التي تُتلى
  useEffect(() => {
    if (current == null) return
    document.getElementById(`ayah-${current}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [current])

  // تغيير السورة يقفل لوحة التفسير: نص الآية القديمة ما يفضلش معروضًا تحت سورة تانية
  useEffect(() => {
    setOpenTafsir(null)
    setTafsirAyah(null)
    setTafsirText(null)
    setTafsirLoading(false)
  }, [surahNumber])

  const loadTafsir = async (ayahNumber: number, sourceId: string) => {
    setTafsirAyah(ayahNumber)
    setTafsirLoading(true)
    try {
      setTafsirText(await getTafsirText(sourceId, surahNumber, ayahNumber))
    } catch {
      setTafsirText('هذا المصدر غير متاح الآن — اختر «تفسير الميسر» من التبويبات أعلاه، أو أعد المحاولة بعد قليل.')
    } finally {
      setTafsirLoading(false)
    }
  }

  const openTafsirFor = async (ayahNumber: number) => {
    if (openTafsir === ayahNumber) {
      setOpenTafsir(null)
      return
    }
    setOpenTafsir(ayahNumber)
    await loadTafsir(ayahNumber, tafsirSource)
  }

  const flash = (message: string) => {
    setNotice(message)
    window.setTimeout(() => setNotice(null), 2200)
  }

  const copyAyah = async (ayah: Ayah) => {
    const payload = `${ayah.text}\n\nسورة ${surah?.nameClean} — الآية ${ayah.n}\nنور الهداية`
    try {
      await navigator.clipboard.writeText(payload)
      flash('تم نسخ الآية')
    } catch {
      flash('تعذّر النسخ')
    }
  }

  const shareImage = async (ayah: Ayah) => {
    try {
      await shareAyahImage({ text: ayah.text, surahName: surah?.nameClean ?? '', ayah: ayah.n })
      flash('تم تجهيز صورة الآية')
    } catch {
      flash('تعذّر إنشاء الصورة')
    }
  }

  const isFavorite = (ayahNumber: number) =>
    favorites.some((item) => item.type === 'ayah' && item.id === `${surahNumber}:${ayahNumber}`)

  if (!validSurah) return <NotFound />

  if (loading) {
    return (
      <Container>
        <div className="py-24 text-sm text-muted-foreground">جارٍ تحميل السورة…</div>
      </Container>
    )
  }

  if (error || !surah) {
    return (
      <Container>
        <div className="max-w-[52ch] py-24">
          <h1 className="text-2xl font-bold">تعذّر تحميل السورة</h1>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            تأكد من وجود ملفات البيانات، أو ارجع إلى فهرس السور.
          </p>
          <Link to="/quran" className="mt-6 inline-block text-sm text-primary underline underline-offset-4">
            فهرس السور
          </Link>
        </div>
      </Container>
    )
  }

  return (
    <>
      <div className="sticky top-16 z-30 border-b border-border/70 bg-background/90 backdrop-blur-md md:top-[76px]">
        <Container className="relative flex flex-wrap items-center gap-x-3 gap-y-2 py-2.5 sm:py-3">
          <div className="flex items-baseline gap-2">
            <h1 className="font-display text-base font-bold">{surah.nameClean}</h1>
            <span className="hidden text-[11px] text-muted-foreground sm:inline">
              {surah.revelationType === 'Meccan' ? 'مكية' : 'مدنية'} · {ayahsLabel(surah.numberOfAyahs)}
            </span>
          </div>

          <div className="ms-auto flex flex-wrap items-center gap-1.5">
            <Button size="sm" variant="secondary" onClick={current ? stop : playSurah} aria-label={current ? 'إيقاف التلاوة' : 'تشغيل السورة'}>
              {current ? <Square className="size-3.5" aria-hidden /> : <Play className="size-3.5" aria-hidden />}
              <span className="sm:hidden">{current ? 'إيقاف' : 'تشغيل'}</span>
              <span className="max-sm:hidden">{current ? 'إيقاف' : 'تشغيل السورة'}</span>
            </Button>

            <button
              type="button"
              onClick={() => setMoreOpen((value) => !value)}
              aria-expanded={moreOpen}
              aria-controls="surah-more"
              className="focus-quiet inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border px-3 text-xs text-muted-foreground hover:text-foreground sm:hidden"
            >
              <MoreHorizontal className="size-4" aria-hidden />
              المزيد
            </button>

            <div
              id="surah-more"
              className={cn(
                'flex flex-wrap items-center gap-1.5 sm:contents',
                // على الموبايل: لوحة عائمة تحت الشريط، مش صفوف إضافية تحجز مساحة من القراءة
                'max-sm:absolute max-sm:inset-x-3 max-sm:top-full max-sm:z-40 max-sm:flex-col max-sm:items-stretch max-sm:gap-2 max-sm:rounded-xl max-sm:border max-sm:border-border max-sm:bg-card max-sm:p-3 max-sm:shadow-raised',
                !moreOpen && 'max-sm:hidden',
              )}
            >
            <label className="sr-only" htmlFor="reciter">
              القارئ
            </label>
            <select
              id="reciter"
              value={reciter}
              onChange={(event) => setReciter(event.target.value)}
              className="focus-quiet max-w-[9.5rem] cursor-pointer rounded-md border border-input bg-transparent px-2 py-1.5 text-xs text-foreground"
            >
              {RECITERS.map((option) => (
                <option key={option.id} value={option.id} className="bg-card">
                  {option.name}
                </option>
              ))}
            </select>

            <Button size="sm" variant="secondary" onClick={() => setDownloadOpen(true)}>
              <Download className="size-3.5" aria-hidden />
              تحميل
            </Button>

            <label className="sr-only" htmlFor="speed">
              سرعة التلاوة
            </label>
            <select
              id="speed"
              dir="ltr"
              value={speed}
              onChange={(event) => setSpeed(Number(event.target.value))}
              className="focus-quiet cursor-pointer rounded-md border border-input bg-transparent px-2 py-1.5 text-xs text-foreground"
            >
              {[0.75, 1, 1.25, 1.5].map((value) => (
                <option key={value} value={value} className="bg-card">
                  {value}×
                </option>
              ))}
            </select>

            <Button
              size="sm"
              variant={repeat ? 'default' : 'ghost'}
              onClick={() => setRepeat(!repeat)}
              aria-pressed={repeat}
              title="تكرار الآية الحالية"
            >
              تكرار
            </Button>

            <Button
              size="sm"
              variant={showTranslation ? 'default' : 'ghost'}
              onClick={() => setShowTranslation(!showTranslation)}
              aria-pressed={showTranslation}
              title="الترجمة الإنجليزية"
            >
              EN
            </Button>

            <ReaderSettings preview={ayahs[0]?.text} />

            <Button
              size="sm"
              variant={memorize ? 'default' : 'ghost'}
              onClick={() => setMemorize((value) => !value)}
              aria-pressed={memorize}
              aria-label={memorize ? 'إظهار نص الآيات' : 'وضع الحفظ: إخفاء أجزاء من الآيات'}
            >
              {memorize ? <EyeOff className="size-3.5" aria-hidden /> : <Eye className="size-3.5" aria-hidden />}
              الحفظ
            </Button>
            </div>
          </div>
        </Container>
        {audioError ? (
          <Container className="pb-2 text-[11px] text-destructive">{audioError}</Container>
        ) : null}
      </div>

      <Container>
        <article className="mx-auto max-w-[46rem] pb-16">
          {lastListened && lastListened.surah === surahNumber ? (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border/70 px-4 py-3">
              <p className="text-xs text-muted-foreground">
                آخر استماع: الآية {toArabicDigits(lastListened.ayah)}
              </p>
              <button
                type="button"
                onClick={() => {
                  const target = ayahs.find((item) => item.n === lastListened.ayah)
                  if (target) play(target)
                }}
                className="focus-quiet inline-flex items-center gap-1.5 text-xs text-primary underline decoration-primary/25 underline-offset-4"
              >
                <Play className="size-3.5" aria-hidden />
                استكمال الاستماع
              </button>
            </div>
          ) : null}

          {surah.basmala && basmala ? (
            <p className="ayah-text mt-10 text-center text-foreground/90">{basmala}</p>
          ) : null}

          {searchParams.get('q') ? (
            <div className="pb-4">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="focus-quiet inline-flex min-h-11 items-center gap-1.5 text-[12px] text-primary underline underline-offset-4"
              >
                ← رجوع إلى نتائج البحث
              </button>
            </div>
          ) : null}
          {ayahs.map((ayah) => {
            const active = current === ayah.global
            const favorite = isFavorite(ayah.n)
            return (
              <div
                key={ayah.n}
                id={`ayah-${ayah.n}`}
                data-ayah={ayah.n}
                className={cn(
                  'scroll-mt-32 border-b border-border/50 py-7 transition-colors duration-500',
                  active && 'bg-primary-soft/50',
                  highlight === ayah.n && 'bg-gold-soft/50 shadow-[inset_3px_0_0_0_hsl(var(--gold)/0.6)]',
                )}
              >
                {memorize ? (
                  <MemorizationText text={stripStandaloneMarks(ayah.text)} className="text-foreground" enabled />
                ) : (
                  <p className="ayah-text text-start text-foreground" style={{ fontSize: `calc(clamp(1.8rem, 1.15rem + 2.3vw, 3.35rem) * ${AYAH_SCALE[scale]})` }}>
                    {(() => {
                      const clean = stripStandaloneMarks(ayah.text)
                      const q = searchParams.get('q')
                      if (!q) return clean
                      const parts = highlightMatches(clean, q)
                      if (!parts.some((part) => part.match)) return clean
                      return parts.map((part, index) =>
                        part.match ? (
                          <mark key={index} className="rounded bg-primary-soft px-0.5 text-primary">
                            {part.text}
                          </mark>
                        ) : (
                          <span key={index}>{part.text}</span>
                        ),
                      )
                    })()}{' '}
                    <span className="mx-1 inline-flex size-9 translate-y-1 items-center justify-center rounded-full border border-gold/60 bg-background/60 align-middle font-sans text-[14px] text-foreground">
                      {toArabicDigits(ayah.n)}
                    </span>
                  </p>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-1 text-muted-foreground">
                  <button
                    type="button"
                    onClick={() => (active ? stop() : play(ayah))}
                    aria-label={active ? 'إيقاف التلاوة' : `تشغيل الآية ${toArabicDigits(ayah.n)}`}
                    title={active ? 'إيقاف' : 'تشغيل'}
                    className="focus-quiet inline-flex size-11 items-center justify-center rounded-full hover:text-foreground"
                  >
                    {active ? (
                      buffering ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Pause className="size-4" aria-hidden />
                    ) : (
                      <Play className="size-[18px]" aria-hidden />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => openTafsirFor(ayah.n)}
                    aria-label={`تفسير الآية ${toArabicDigits(ayah.n)}`}
                    title="التفسير"
                    aria-expanded={openTafsir === ayah.n}
                    className="focus-quiet inline-flex size-11 items-center justify-center rounded-full hover:text-foreground"
                  >
                    <BookOpen className="size-[18px]" aria-hidden />
                  </button>
                  <button
                    type="button"
                    onClick={() => copyAyah(ayah)}
                    aria-label={`نسخ الآية ${toArabicDigits(ayah.n)}`}
                    title="نسخ"
                    className="focus-quiet inline-flex size-11 items-center justify-center rounded-full hover:text-foreground"
                  >
                    <Copy className="size-[18px]" aria-hidden />
                  </button>
                  <button
                    type="button"
                    onClick={() => shareImage(ayah)}
                    aria-label={`مشاركة الآية ${toArabicDigits(ayah.n)} كصورة`}
                    title="مشاركة كصورة"
                    className="focus-quiet inline-flex size-11 items-center justify-center rounded-full hover:text-foreground"
                  >
                    <ImageIcon className="size-[18px]" aria-hidden />
                  </button>
                  <DownloadAyahButton
                    surah={surahNumber}
                    surahName={surah.nameClean}
                    ayah={ayah.n}
                    reciter={reciter}
                    onMessage={flash}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      toggleFavorite({
                        type: 'ayah',
                        id: `${surahNumber}:${ayah.n}`,
                        surah: surahNumber,
                        ayah: ayah.n,
                        text: ayah.text,
                        reference: `سورة ${surah.nameClean} — الآية ${ayah.n}`,
                      })
                    }
                    aria-label={
                      favorite
                        ? `إزالة الآية ${toArabicDigits(ayah.n)} من المفضلة`
                        : `إضافة الآية ${toArabicDigits(ayah.n)} إلى المفضلة`
                    }
                    title={favorite ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
                    aria-pressed={favorite}
                    className={cn(
                      'focus-quiet inline-flex size-9 items-center justify-center rounded-full hover:text-foreground',
                      favorite && 'text-primary',
                    )}
                  >
                    {favorite ? <BookmarkCheck className="size-[18px]" aria-hidden /> : <Bookmark className="size-[18px]" aria-hidden />}
                  </button>
                  {(() => {
                    const index = ayahs.findIndex((item) => item.n === ayah.n)
                    const previous = index > 0 ? ayahs[index - 1] : null
                    const changed = !previous || previous.juz !== ayah.juz || previous.page !== ayah.page
                    if (!changed) return null
                    return (
                      <span className="ms-auto flex items-center gap-2 text-[11px] text-muted-foreground">
                        <span>جزء {toArabicDigits(ayah.juz)}</span>
                        <Link
                          to={`/mushaf/${ayah.page}`}
                          className="focus-quiet underline decoration-border underline-offset-4 hover:text-foreground"
                        >
                          صفحة {toArabicDigits(ayah.page)}
                        </Link>
                      </span>
                    )
                  })()}
                </div>

                {showTranslation && translation
                  ? (() => {
                      const entry = translation.ayahs.find((item) => item.n === ayah.n)
                      if (!entry) return null
                      return (
                        <div dir="ltr" className="mt-3 max-w-[62ch] text-start">
                          <p className="text-[15px] leading-8 text-foreground/90">{entry.text}</p>
                          {entry.notes?.length ? (
                            <ul className="mt-2 flex flex-col gap-1.5">
                              {entry.notes.map((note) => (
                                <li key={note.m} className="text-[13px] leading-6 text-foreground/65">
                                  <span className="text-foreground/80">[{note.m}]</span> {note.t}
                                </li>
                              ))}
                            </ul>
                          ) : null}
                        </div>
                      )
                    })()
                  : null}

                {openTafsir === ayah.n ? (
                  <div className="mt-4 border-s-2 border-gold/40 ps-4">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <TafsirSourceTabs
                        value={tafsirSource}
                        onChange={(id) => {
                          setTafsirSource(id)
                          void loadTafsir(ayah.n, id)
                        }}
                      />
                    </div>
                    {tafsirLoading ? (
                      <p role="status" aria-live="polite" className="mt-2 text-sm text-muted-foreground">جارٍ التحميل…</p>
                    ) : (
                      <p className="mt-2 text-[15px] leading-8 text-foreground/85 text-pretty">{hideEditorialMarks(tafsirText ?? '')}</p>
                    )}
                  </div>
                ) : null}
              </div>
            )
          })}

          {showTranslation ? (
            <p className="mt-8 text-[11px] leading-5 text-muted-foreground">
              الترجمة: English Translation - Noor International Center (Saheeh International) — النسخة 1.1.2، عبر QuranEnc.com، بلا تعديل.
            </p>
          ) : null}

          <nav className="mt-10 flex items-center justify-between text-sm" aria-label="التنقل بين السور">
            {previous ? (
              <Link to={`/quran/${previous}`} className="focus-quiet inline-flex items-center gap-2 text-muted-foreground hover:text-foreground">
                <ArrowRight className="size-4" aria-hidden />
                {list?.find((item) => item.number === previous)?.nameClean ?? 'السابقة'}
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link to={`/quran/${next}`} className="focus-quiet inline-flex items-center gap-2 text-muted-foreground hover:text-foreground">
                {list?.find((item) => item.number === next)?.nameClean ?? 'التالية'}
                <ArrowLeft className="size-4" aria-hidden />
              </Link>
            ) : (
              <span />
            )}
          </nav>
        </article>
      </Container>

      <DownloadDialog
        open={downloadOpen}
        onClose={() => setDownloadOpen(false)}
        surah={surahNumber}
        surahName={surah.nameClean}
        ayahCount={surah.numberOfAyahs}
        reciter={reciter}
      />

      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center">
        {notice ? (
          <span className="rounded-full border border-border bg-card px-4 py-2 text-xs text-foreground shadow-raised">
            {notice}
          </span>
        ) : null}
      </div>
    </>
  )
}
