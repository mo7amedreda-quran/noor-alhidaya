import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, BookOpen, Download, Eye, EyeOff, Play, X } from 'lucide-react'
import { Container } from '@/components/layout/Container'
import { Button } from '@/components/ui/button'
import { DownloadDialog } from '@/components/quran/DownloadAudio'
import { AYAH_SCALE, ReaderSettings, type AyahScale } from '@/components/quran/ReaderSettings'
import { DEFAULT_RECITER } from '@/data/reciters'
import { getBasmala, getPageLayout, getSurahList } from '@/data/quran'
import { getTranslationSurah } from '@/data/translation'
import { useAsyncData } from '@/hooks/useAsyncData'
import { fromArabicDigits, toArabicDigits } from '@/lib/arabic'
import { isStandaloneMark } from '@/lib/quran-text'
import { setLastRead, useStoredValue } from '@/lib/storage'
import { recordKhatmaPage } from '@/lib/khatma-read'
import { cn } from '@/lib/utils'

const TOTAL_PAGES = 604
const LINES_PER_PAGE = 15

interface Token {
  line: number
  text: string
  /** رقم الآية التي تنتهي عند هذا الموضع */
  ayah: number
  /** هل هذا توكن علامة نهاية آية؟ */
  isEnd: boolean
}

type HeaderRow = { kind: 'name' | 'basmala'; surah: number }

export default function Mushaf() {
  const params = useParams()
  const navigate = useNavigate()
  const page = Math.min(TOTAL_PAGES, Math.max(1, Number(params.page) || 1))

  const { data: layout, loading, error } = useAsyncData(() => getPageLayout(page), [page])
  const { data: list } = useAsyncData(() => getSurahList(), [])
  const { data: basmala } = useAsyncData(() => getBasmala(), [])
  const [reciter] = useStoredValue('noor:reciter', DEFAULT_RECITER)
  const [, setLastPage] = useStoredValue<number>('noor:last-page', 1)

  const [memorize, setMemorize] = useState(false)
  const [revealed, setRevealed] = useState<Set<number>>(new Set())
  const [selected, setSelected] = useState<{ surah: number; ayah: number } | null>(null)
  const [downloadOpen, setDownloadOpen] = useState(false)
  const [scale] = useStoredValue<AyahScale>('noor:ayah-scale', 'md')
  const [hint, setHint] = useState(false)
  const [showTranslation, setShowTranslation] = useStoredValue('noor:translation', false)
  const linesRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    setSelected(null)
    setRevealed(new Set())
  }, [page])

  useEffect(() => {
    setLastPage(page)
  }, [page, setLastPage])

  // تلميح السحب أول مرة فقط
  useEffect(() => {
    try {
      if (window.localStorage.getItem('noor:mushaf-hint')) return
      setHint(true)
      window.localStorage.setItem('noor:mushaf-hint', '1')
      const timer = window.setTimeout(() => setHint(false), 5000)
      return () => window.clearTimeout(timer)
    } catch {
      return undefined
    }
  }, [])

  useEffect(() => {
    if (selected) setLastRead(selected.surah, selected.ayah)
  }, [selected])

  // قراءة فعلية: الصفحة تُحتسب في الختمة بعد بقائها ظاهرة ٥ ثوانٍ
  useEffect(() => {
    if (!layout) return
    const timer = window.setTimeout(() => {
      recordKhatmaPage(layout.p, layout.j, layout.r)
    }, 5000)
    return () => window.clearTimeout(timer)
  }, [layout])

  /** كل كلمات الصفحة بترتيبها، ولكل كلمة رقم الآية التي تنتهي عندها. */
  const tokens = useMemo<Token[]>(() => {
    if (!layout) return []
    const flat: Omit<Token, 'ayah'>[] = layout.lines.flatMap(([line, words]) =>
      words.map((text) => ({ line, text, isEnd: text.startsWith('@') })),
    )
    return flat.map((token, index) => {
      if (token.isEnd) return { ...token, ayah: Number(fromArabicDigits(token.text.slice(1))) || 0 }
      for (let next = index + 1; next < flat.length; next += 1) {
        if (flat[next].isEnd) return { ...token, ayah: Number(fromArabicDigits(flat[next].text.slice(1))) || 0 }
      }
      return { ...token, ayah: 0 }
    })
  }, [layout])

  /** رقم السورة لكل آية على الصفحة. */
  const surahOfAyah = useMemo(() => {
    const map = new Map<number, number>()
    for (const [surah, from, to] of layout?.r ?? []) {
      for (let ayah = from; ayah <= to; ayah += 1) map.set(ayah, surah)
    }
    return map
  }, [layout])

  /**
   * مواضع ترويسة السور على الصفحة: الاسم والبسملة في الأسطر الفارغة التي
   * يحجزها المصحف المطبوع (كما ترجعها بيانات الأسطر نفسها). ولو لم يكن هناك
   * سطر فارغ، تُعرض الترويسة كتلة قبل سطر البداية.
   */
  const headers = useMemo(() => {
    const rows = new Map<number, HeaderRow>()
    const inline = new Map<number, number>()
    if (!layout) return { rows, inline }

    const tokenLines = new Set(layout.lines.map(([line]) => line))
    const allLines = Array.from({ length: LINES_PER_PAGE }, (_, index) => index + 1)

    let index = 0
    layout.r.forEach(([, from, to], partIndex) => {
      if (partIndex > 0 && from === 1) {
        const surah = layout.r[partIndex][0]
        const startLine = tokens[index]?.line ?? allLines[allLines.length - 1]
        const previousLine = tokens[index - 1]?.line ?? 0
        const empties = allLines.filter((line) => line > previousLine && line < startLine && !tokenLines.has(line))
        if (empties.length >= 2) {
          rows.set(empties[0], { kind: 'name', surah })
          rows.set(empties[1], { kind: 'basmala', surah })
        } else if (empties.length === 1) {
          rows.set(empties[0], { kind: 'name', surah })
        } else {
          inline.set(startLine, surah)
        }
      } else if (partIndex === 0 && from === 1) {
        const surah = layout.r[0][0]
        const startLine = tokens[0]?.line ?? 1
        const empties = allLines.filter((line) => line < startLine && !tokenLines.has(line))
        if (empties.length >= 2) {
          rows.set(empties[0], { kind: 'name', surah })
          rows.set(empties[1], { kind: 'basmala', surah })
        } else {
          inline.set(startLine, surah)
        }
      }

      let remaining = to - from + 1
      while (index < tokens.length && remaining > 0) {
        if (tokens[index].isEnd) remaining -= 1
        index += 1
      }
    })

    return { rows, inline }
  }, [layout, tokens])

  /**
   * ضبط حجم الخط حتى يدخل كل سطر في عرض الصفحة بلا لفّ: صفحات المصحف أسطرها
   * ثابتة، فلا يصح أن يلتفّ سطر منها. نقيس ونصغّر تدريجيًا قبل الرسم.
   */
  useLayoutEffect(() => {
    const container = linesRef.current
    if (!container) return

    const fit = () => {
      const lines = [...container.querySelectorAll<HTMLElement>('.mushaf-line')]
      if (!lines.length) return
      // أقل حجم مقروء ١٥px؛ وما زاد عن عرض الشاشة يُقرأ بالسحب الأفقي
      const MIN_SIZE = 15
      let size = 27
      container.style.fontSize = `${size}px`
      for (let pass = 0; pass < 18; pass += 1) {
        const overflow = lines.some((line) => line.scrollWidth > line.clientWidth + 1)
        if (!overflow || size <= MIN_SIZE) break
        size = Math.max(MIN_SIZE, size * 0.95)
        container.style.fontSize = `${size}px`
      }
    }

    fit()
    const run = () => fit()

    run()
    // الخط يُحمَّل بعد أول رسم (font-display: swap) فيتغيّر العرض — نعيد الضبط بعده
    let alive = true
    if (document.fonts?.ready) void document.fonts.ready.then(() => { if (alive) run() })
    window.addEventListener('resize', run)
    return () => {
      alive = false
      window.removeEventListener('resize', run)
    }
  }, [layout])

  const firstPart = layout?.r[0]
  const surahName = (number: number) => list?.find((item) => item.number === number)?.nameClean ?? ''
  const showBasmala = (surah: number) => surah !== 1 && surah !== 9 && Boolean(basmala)

  const go = (target: number) => navigate(`/mushaf/${Math.min(TOTAL_PAGES, Math.max(1, target))}`)

  const selectAyah = (ayah: number) => {
    const surah = surahOfAyah.get(ayah) ?? firstPart?.[0] ?? 1
    setSelected({ surah, ayah })
    if (memorize) setRevealed((current) => new Set(current).add(ayah))
  }

  const { data: translation } = useAsyncData(
    () => (showTranslation && selected ? getTranslationSurah(selected.surah) : Promise.resolve(null)),
    [showTranslation, selected?.surah],
  )
  const selectedTranslation = selected
    ? translation?.ayahs.find((item) => item.n === selected.ayah) ?? null
    : null

  const selectedSurahName = selected ? surahName(selected.surah) : ''
  const selectedAyahCount = selected ? (list?.find((item) => item.number === selected.surah)?.numberOfAyahs ?? 1) : 1

  if (loading) {
    return (
      <Container>
        <div className="py-24 text-sm text-muted-foreground">جارٍ تحميل الصفحة…</div>
      </Container>
    )
  }

  if (error || !layout) {
    return (
      <Container>
        <div className="max-w-[52ch] py-24">
          <h1 className="text-2xl font-bold">تعذّر تحميل الصفحة</h1>
          <Link to="/quran" className="mt-6 inline-block text-sm text-primary underline underline-offset-4">
            فهرس السور
          </Link>
        </div>
      </Container>
    )
  }

  let cursor = 0

  return (
    <>
      <div className="sticky top-16 z-30 border-b border-border/70 bg-background/90 backdrop-blur-md md:top-[76px]">
        <Container className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3">
          <button
            type="button"
            onClick={() => go(page - 1)}
            disabled={page <= 1}
            aria-label="الصفحة السابقة"
            className="focus-quiet inline-flex size-9 items-center justify-center rounded-full text-muted-foreground hover:text-foreground disabled:opacity-30"
          >
            <ArrowRight className="size-4" aria-hidden />
          </button>
          <p className="text-[13px] text-foreground">
            صفحة <span className="tabular-nums">{toArabicDigits(page)}</span>
            <span className="text-muted-foreground"> من {toArabicDigits(TOTAL_PAGES)}</span>
          </p>
          <button
            type="button"
            onClick={() => go(page + 1)}
            disabled={page >= TOTAL_PAGES}
            aria-label="الصفحة التالية"
            className="focus-quiet inline-flex size-9 items-center justify-center rounded-full text-muted-foreground hover:text-foreground disabled:opacity-30"
          >
            <ArrowLeft className="size-4" aria-hidden />
          </button>

          <div className="ms-auto flex flex-wrap items-center gap-1.5">
            <Button
              size="sm"
              variant={showTranslation ? 'default' : 'ghost'}
              onClick={() => setShowTranslation(!showTranslation)}
              aria-pressed={showTranslation}
              title="الترجمة الإنجليزية"
            >
              EN
            </Button>
            <Button size="sm" variant={memorize ? 'default' : 'ghost'} onClick={() => setMemorize((value) => !value)} aria-pressed={memorize}>
              {memorize ? <EyeOff className="size-3.5" aria-hidden /> : <Eye className="size-3.5" aria-hidden />}
              الحفظ
            </Button>
          </div>
        </Container>
      </div>

      <Container>
        <article className="mx-auto max-w-[44rem] pb-28">
          <h1 className="sr-only">صفحة {toArabicDigits(page)} من المصحف</h1>

          <div className="mushaf-page mt-8 border border-gold/35 bg-card/25 px-2.5 py-3 sm:px-4 sm:py-4">
            <div className="border border-gold/20 px-3 pb-8 pt-4 sm:px-6 sm:pb-10 sm:pt-6">
              <div className="flex items-center justify-between gap-3 text-[11px] text-muted-foreground">
                <span>جزء {toArabicDigits(layout.j)}</span>
                {firstPart ? (
                  <Link
                    to={`/quran/${firstPart[0]}?ayah=${firstPart[1]}`}
                    className="focus-quiet inline-flex items-center gap-1.5 hover:text-foreground"
                  >
                    <BookOpen className="size-3" aria-hidden />
                    سورة {surahName(firstPart[0])}
                  </Link>
                ) : null}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <ReaderSettings preview={undefined} />
                <span className="text-[11px] text-muted-foreground">حجم الخط: {scale === 'sm' ? 'صغير' : scale === 'lg' ? 'كبير' : 'متوسط'}</span>
              </div>
              <div className="rule-gold my-3" aria-hidden />

            <div
              ref={linesRef}
              className="mushaf-lines font-quran"
              style={{ fontSize: `calc(1rem * ${AYAH_SCALE[scale]})` }}
            >
              {Array.from({ length: LINES_PER_PAGE }, (_, index) => index + 1).map((lineNumber) => {
                const header = headers.rows.get(lineNumber)
                const inlineSurah = headers.inline.get(lineNumber)
                const lineTokens = tokens
                  .filter((token) => token.line === lineNumber)
                  // علامات الوقف المستقلة تظهر مربعات في الخط الحالي، فتُخفى من العرض
                  .filter((token) => !isStandaloneMark(token.text))

                const rendered = lineTokens.map((token) => {
                  const position = cursor
                  cursor += 1
                  if (token.isEnd) {
                    return (
                      <Fragment key={`end-${position}`}>
                        <span
                          className="mushaf-ayah-end"
                          onClick={() => selectAyah(token.ayah)}
                          aria-label={`الآية ${token.ayah}`}
                        >
                          ﴿{toArabicDigits(Number(token.text.slice(1)) || 0)}﴾
                        </span>{' '}
                      </Fragment>
                    )
                  }
                  const hidden = memorize && !revealed.has(token.ayah)
                  return (
                    <Fragment key={`w-${position}`}>
                      <span
                        onClick={() => selectAyah(token.ayah)}
                        className={cn(
                          'cursor-pointer rounded transition-colors duration-300',
                          selected?.ayah === token.ayah && 'bg-primary-soft/70',
                          hidden && 'select-none text-transparent blur-[5px]',
                        )}
                      >
                        {token.text}
                      </span>{' '}
                    </Fragment>
                  )
                })

                return (
                  <Fragment key={lineNumber}>
                    {inlineSurah ? (
                      <div className="my-3 text-center">
                        <p className="font-display text-[13px] font-bold text-foreground">{surahName(inlineSurah)}</p>
                        {showBasmala(inlineSurah) ? (
                          <p className="mt-1 font-quran text-[1.05rem] leading-[2] text-foreground/85">{basmala}</p>
                        ) : null}
                      </div>
                    ) : null}

                    {!header && rendered.length > 0 && lineTokens.length < 6 ? (
                      <p className="mushaf-line is-centered">{rendered}</p>
                    ) : header?.kind === 'name' ? (
                      <p className="mushaf-line is-centered">
                        <span className="inline-flex items-center rounded-full border border-gold/40 px-3 py-0.5 font-display text-[12px] font-bold text-foreground">
                          سورة {surahName(header.surah)}
                        </span>
                      </p>
                    ) : header?.kind === 'basmala' ? (
                      <p className="mushaf-line is-centered">{showBasmala(header.surah) ? basmala : '\u00a0'}</p>
                    ) : (
                      <p className="mushaf-line">{rendered.length ? rendered : '\u00a0'}</p>
                    )}
                  </Fragment>
                )
              })}
            </div>

              {hint ? (
                <p className="mt-2 text-center text-[10px] text-muted-foreground">اسحب أفقيًا للتكبير</p>
              ) : null}
              <div className="rule-gold mb-3 mt-4" aria-hidden />
              <p className="text-center text-[11px] text-muted-foreground">{toArabicDigits(page)}</p>
            </div>
          </div>

          <nav className="mt-8 flex items-center justify-between text-sm" aria-label="التنقل بين الصفحات">
            <button
              type="button"
              onClick={() => go(page - 1)}
              disabled={page <= 1}
              className="focus-quiet inline-flex items-center gap-2 text-muted-foreground hover:text-foreground disabled:opacity-30"
            >
              <ArrowRight className="size-4" aria-hidden />
              السابقة
            </button>
            <label className="flex items-center gap-2 text-[12px] text-muted-foreground">
              انتقل إلى صفحة
              <input
                type="text"
                inputMode="numeric"
                pattern="[٠-٩0-9]*"
                defaultValue={toArabicDigits(page)}
                key={page}
                onKeyDown={(event) => {
                  if (event.key !== 'Enter') return
                  const input = event.target as HTMLInputElement
                  const target = Number(fromArabicDigits(input.value).replace(/[^0-9]/g, ''))
                  if (!target || target < 1 || target > TOTAL_PAGES) {
                    input.setCustomValidity(`النطاق من ١ إلى ${toArabicDigits(TOTAL_PAGES)}`)
                    input.reportValidity()
                    return
                  }
                  input.setCustomValidity('')
                  go(target)
                }}
                onChange={(event) => event.target.setCustomValidity('')}
                aria-label="رقم الصفحة"
                className="focus-quiet w-16 rounded-md border border-border bg-transparent px-2 py-1 text-center text-sm tabular-nums text-foreground"
              />
            </label>
            <button
              type="button"
              onClick={() => go(page + 1)}
              disabled={page >= TOTAL_PAGES}
              className="focus-quiet inline-flex items-center gap-2 text-muted-foreground hover:text-foreground disabled:opacity-30"
            >
              التالية
              <ArrowLeft className="size-4" aria-hidden />
            </button>
          </nav>
        </article>
      </Container>

      {selected ? (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border/70 bg-background/95 backdrop-blur-md">
          <Container className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
            <div className="min-w-0">
              <p className="text-[13px] text-foreground">
                {selectedSurahName} — الآية <span className="tabular-nums">{toArabicDigits(selected.ayah)}</span>
              </p>
              {showTranslation && selectedTranslation ? (
                <p dir="ltr" className="mt-1 line-clamp-3 max-w-[46ch] text-start text-[14px] leading-7 text-foreground/85">
                  {selectedTranslation.text}
                </p>
              ) : null}
            </div>
            <div className="ms-auto flex flex-wrap items-center gap-1.5">
              <Button size="sm" variant="ghost" asChild>
                <Link to={`/quran/${selected.surah}?ayah=${selected.ayah}`}>
                  <Play className="size-3.5" aria-hidden />
                  افتح في السورة
                </Link>
              </Button>
              <Button size="sm" variant="secondary" onClick={() => setDownloadOpen(true)}>
                <Download className="size-3.5" aria-hidden />
                حمّل الآية
              </Button>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="إلغاء التحديد"
                className="focus-quiet inline-flex size-9 items-center justify-center rounded-full text-muted-foreground hover:text-foreground"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>
          </Container>
        </div>
      ) : null}

      <DownloadDialog
        open={downloadOpen && Boolean(selected)}
        onClose={() => setDownloadOpen(false)}
        surah={selected?.surah ?? 1}
        surahName={selectedSurahName}
        ayahCount={selectedAyahCount}
        reciter={reciter}
        initialFrom={selected?.ayah}
        initialTo={selected?.ayah}
      />
    </>
  )
}
