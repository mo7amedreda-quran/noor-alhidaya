import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Search as SearchIcon, X } from 'lucide-react'
import { Container } from '@/components/layout/Container'
import { getSurahList, searchAyat } from '@/data/quran'
import type { AyahSearchHit } from '@/data/types'
import { toArabicDigits } from '@/lib/arabic'
import { resultsLabel } from '@/lib/plural'
import type { SearchSort } from '@/data/quran'
import { searchHadith, type HadithSearchHit } from '@/data/hadith'
import { highlightMatches, rootLabel } from '@/lib/highlight'
import { stripStandaloneMarks } from '@/lib/quran-text'

const SUGGESTIONS = ['الصبر', 'الرحمة', 'التقوى', 'الشكر', 'التوكل']

const POPULAR_SURAHS = [
  { number: 1, name: 'الفاتحة' },
  { number: 2, name: 'البقرة' },
  { number: 18, name: 'الكهف' },
  { number: 36, name: 'يس' },
  { number: 55, name: 'الرحمن' },
  { number: 67, name: 'الملك' },
  { number: 112, name: 'الإخلاص' },
]

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') ?? ''
  const [draft, setDraft] = useState(query)
  const [hits, setHits] = useState<AyahSearchHit[] | null>(null)
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle')
  const [surahFilter, setSurahFilter] = useState('')
  const [sort, setSort] = useState<SearchSort>('mushaf')
  // نوع النتيجة: آيات أو أحاديث، ودرجة الحديث لما النوع أحاديث
  const [kind, setKind] = useState<'quran' | 'hadith'>('quran')
  const [degree, setDegree] = useState<'all' | 'sahih' | 'hasan' | 'daif'>('all')
  const [hadithHits, setHadithHits] = useState<HadithSearchHit[] | null>(null)
  const [counts, setCounts] = useState<Record<string, number>>({})
  // عدد المعروض محفوظ للجلسة، فالبقاء والرجوع من نتيجة لا يعيده إلى ٢٠
  const VIEW_KEY = 'noor:search-view'
  const [visible, setVisible] = useState(() => {
    try {
      const raw = sessionStorage.getItem(VIEW_KEY)
      const parsed = raw ? (JSON.parse(raw) as { q: string; visible: number }) : null
      return parsed && parsed.visible > 0 ? parsed.visible : 20
    } catch {
      return 20
    }
  })
  const { data: surahs } = useAsyncDataSafe()
  const inputRef = useRef<HTMLInputElement | null>(null)

  // لينك مباشر (#/search?q=...) أو رجوع: المربع يعرض نفس الكلمة اللي النتائج عنها
  useEffect(() => {
    setDraft(query)
  }, [query])

  const previousQuery = useRef(query)

  useEffect(() => {
    const queryChanged = previousQuery.current !== query
    previousQuery.current = query
    const trimmed = query.trim()
    if (trimmed.length < 2) {
      setHits(null)
      return
    }
    let alive = true
    setStatus('loading')
    // بحث جديد = فلاتر جديدة؛ ما نرثش فلتر سورة ولا فرز من بحث قديم بصمت
    if (queryChanged) {
      setSurahFilter('')
      if (sort !== 'mushaf') {
        setSort('mushaf')
        return
      }
    }
    const stored = (() => {
      try {
        const raw = sessionStorage.getItem('noor:search-view')
        return raw ? (JSON.parse(raw) as { q: string; visible: number }) : null
      } catch {
        return null
      }
    })()
    setVisible(stored && stored.q === trimmed ? Math.max(20, stored.visible) : 20)
    searchAyat(trimmed, 5000, { sort })
      .then((results) => {
        if (!alive) return
        setHits(results)
        setStatus('idle')
      })
      .catch(() => alive && setStatus('error'))
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, sort])

  // بحث الأحاديث: نفس قاعدة الكلمة كاملة، والدرجة من المصدر
  useEffect(() => {
    if (kind !== 'hadith') {
      setHadithHits(null)
      return
    }
    const trimmed = query.trim()
    if (trimmed.length < 2) {
      setHadithHits(null)
      return
    }
    let alive = true
    setStatus('loading')
    searchHadith(trimmed, 60)
      .then((hits) => {
        if (!alive) return
        setHadithHits(hits)
        setStatus('idle')
      })
      .catch(() => alive && setStatus('error'))
    return () => {
      alive = false
    }
  }, [query, kind])

  const degreeClass = (grade: string) => (/ضعيف/.test(grade) ? 'daif' : /حسن/.test(grade) ? 'hasan' : /صحيح/.test(grade) ? 'sahih' : 'other')
  const filteredHadith = hadithHits ? (degree === 'all' ? hadithHits : hadithHits.filter((hit) => degreeClass(hit.grade) === degree)) : null

  // عدّ النتائج لكل كلمة مقترحة (يُحسب مرة واحدة)
  useEffect(() => {
    let alive = true
    Promise.all(SUGGESTIONS.map((word) => searchAyat(word, 5000).then((list) => [word, list.length] as const)))
      .then((pairs) => {
        if (alive) setCounts(Object.fromEntries(pairs))
      })
      .catch(() => undefined)
    return () => {
      alive = false
    }
  }, [])

  // نحفظ عدد المعروض مع نص البحث، فيرجعه زر الرجوع كما كان
  useEffect(() => {
    if (!query.trim()) return
    try {
      sessionStorage.setItem('noor:search-view', JSON.stringify({ q: query.trim(), visible }))
    } catch {
      /* ignore */
    }
  }, [query, visible])

  const filtered = useMemo(() => {
    if (!hits) return null
    return surahFilter ? hits.filter((hit) => String(hit.surah) === surahFilter) : hits
  }, [hits, surahFilter])

  const submit = (value: string) => setSearchParams(value ? { q: value } : {})
  const root = rootLabel(query)

  return (
    <Container>
      <header className="enter max-w-[62ch] pt-12 sm:pt-16">
        <p className="eyebrow">البحث</p>
        <h1 className="mt-4 page-title">ابحث في المصحف</h1>
      </header>

      <form
        className="mt-8 flex items-center gap-3 border-b border-gold/25 pb-3 focus-within:border-gold/60 focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background"
        onSubmit={(event) => {
          event.preventDefault()
          submit(draft.trim())
        }}
      >
        <SearchIcon className="size-5 shrink-0 text-muted-foreground" aria-hidden />
        <input
          ref={inputRef}
          type="search"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="اكتب كلمة أو جزءًا من آية…"
          aria-label="بحث في آيات المصحف"
          className="w-full bg-transparent py-2 text-lg outline-none placeholder:text-muted-foreground/70 focus-visible:outline-none"
        />
        {draft ? (
          <button
            type="button"
            onClick={() => {
              setDraft('')
              inputRef.current?.focus()
            }}
            aria-label="مسح كلمة البحث"
            className="focus-quiet inline-flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:text-foreground"
          >
            <X className="size-4" aria-hidden />
          </button>
        ) : null}
        <button type="submit" className="focus-quiet focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring inline-flex min-h-11 shrink-0 items-center rounded-md bg-primary px-4 text-sm text-primary-foreground">
          ابحث
        </button>
      </form>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
        <span className="text-muted-foreground">جرّب:</span>
        {SUGGESTIONS.map((word) => (
          <button
            key={word}
            type="button"
            onClick={() => {
              setDraft(word)
              submit(word)
            }}
            className="focus-quiet inline-flex min-h-11 items-center rounded-full border border-border px-3.5 text-muted-foreground hover:text-foreground"
          >
            {word}
            {counts[word] !== undefined ? (
              <span className="ms-1.5 tabular-nums text-[10px] opacity-70">{toArabicDigits(counts[word])}</span>
            ) : null}
          </button>
        ))}
      </div>

      {!query ? (
        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          <section aria-labelledby="popular-surahs">
            <h2 id="popular-surahs" className="eyebrow">
              سور يكثر البحث عنها
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {POPULAR_SURAHS.map((item) => (
                <Link
                  key={item.number}
                  to={`/quran/${item.number}`}
                  className="focus-quiet inline-flex min-h-11 items-center rounded-full border border-border px-3.5 text-[13px] text-muted-foreground hover:border-gold/50 hover:text-foreground"
                >
                  {item.name}
                </Link>
              ))}
            </div>
          </section>

          <section aria-labelledby="juz-list">
            <h2 id="juz-list" className="eyebrow">
              أو ابدأ من جزء
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {Array.from({ length: 30 }, (_, index) => index + 1).map((juz) => (
                <Link
                  key={juz}
                  to="/mushaf/1"
                  className="focus-quiet inline-flex size-11 items-center justify-center rounded-full border border-border text-[12px] tabular-nums text-muted-foreground hover:border-gold/50 hover:text-foreground"
                  aria-label={`الجزء ${toArabicDigits(juz)}`}
                >
                  {toArabicDigits(juz)}
                </Link>
              ))}
            </div>
          </section>
        </div>
      ) : null}

      <div className="mt-8" aria-live="polite">
        {status === 'loading' ? <p className="text-sm text-muted-foreground">جارٍ البحث…</p> : null}
        {status === 'error' ? <p className="text-sm text-muted-foreground">تعذّر البحث الآن.</p> : null}

        {query.trim().length >= 2 ? (
          <div className="mb-4 flex flex-wrap items-center gap-2" role="group" aria-label="نوع النتيجة">
            {([
              { id: 'quran', label: 'آيات' },
              { id: 'hadith', label: 'أحاديث' },
            ] as const).map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setKind(option.id)}
                aria-pressed={kind === option.id}
                className={`focus-quiet inline-flex min-h-10 items-center rounded-full border px-3.5 text-[12px] transition-colors ${
                  kind === option.id
                    ? 'border-gold/60 bg-gold-soft/40 text-foreground'
                    : 'border-border text-muted-foreground hover:text-foreground'
                }`}
              >
                {option.label}
              </button>
            ))}
            {kind === 'hadith'
              ? ([
                  { id: 'all', label: 'كل الدرجات' },
                  { id: 'sahih', label: 'صحيح' },
                  { id: 'hasan', label: 'حسن' },
                  { id: 'daif', label: 'ضعيف' },
                ] as const).map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setDegree(option.id)}
                    aria-pressed={degree === option.id}
                    className={`focus-quiet inline-flex min-h-10 items-center rounded-full border px-3 text-[12px] transition-colors ${
                      degree === option.id
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {option.label}
                  </button>
                ))
              : null}
          </div>
        ) : null}

        {kind === 'hadith' ? (
          <div>
            {filteredHadith ? (
              <p role="status" aria-live="polite" className="text-sm text-foreground/85">
                {resultsLabel(filteredHadith.length)}
                <span className="text-muted-foreground"> — من نصوص الأحاديث</span>
              </p>
            ) : null}
            {filteredHadith && filteredHadith.length ? (
              <ul className="mt-4 flex flex-col">
                {filteredHadith.map((hit) => (
                  <li key={hit.id} className="border-b border-border/60 py-4">
                    <Link to={`/hadith?q=${encodeURIComponent(query.trim())}`} className="focus-quiet block">
                      <p className="line-clamp-3 text-[15px] leading-8 text-foreground">{hit.text}</p>
                      <p className="mt-2 flex flex-wrap items-center gap-x-3 text-xs text-muted-foreground">
                        {hit.grade ? <span className="text-foreground/80">{hit.grade}</span> : null}
                        <span className="text-primary underline decoration-primary/25 underline-offset-4">افتح في الأحاديث</span>
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : filteredHadith ? (
              <p className="mt-4 text-sm text-muted-foreground">لا أحاديث مطابقة بهذه الدرجة.</p>
            ) : null}
          </div>
        ) : null}

        {kind === 'quran' && filtered ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p role="status" aria-live="polite" className="text-sm text-foreground/85">
              {resultsLabel(filtered.length)}
            </p>
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              الترتيب
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as SearchSort)}
                className="focus-quiet rounded-md border border-input bg-transparent px-2 py-1 text-xs text-foreground"
              >
                <option value="mushaf" className="bg-card">
                  ترتيب المصحف
                </option>
                <option value="relevance" className="bg-card">
                  الأكثر تكرارًا للكلمة
                </option>
              </select>
            </label>
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              السورة
              <select
                value={surahFilter}
                onChange={(event) => setSurahFilter(event.target.value)}
                className="focus-quiet rounded-md border border-input bg-transparent px-2 py-1 text-xs text-foreground"
              >
                <option value="" className="bg-card">
                  كل السور
                </option>
                {(surahs ?? []).map((surah) => (
                  <option key={surah.number} value={surah.number} className="bg-card">
                    {surah.nameClean}
                  </option>
                ))}
              </select>
            </label>
          </div>
        ) : null}

        {filtered && filtered.length ? (
          <ul className="mt-4 flex flex-col">
            {filtered.slice(0, visible).map((hit) => {
              const displayText = stripStandaloneMarks(hit.text)
              return (
              <li key={`${hit.surah}-${hit.ayah}`} className="border-b border-border/60 py-5">
                <Link to={`/quran/${hit.surah}?ayah=${hit.ayah}&q=${encodeURIComponent(query.trim())}`} className="focus-quiet block">
                  <p className="ayah-text-sm line-clamp-3 text-foreground">
                    {highlightMatches(displayText, query).findIndex((part) => part.match) > 0 ? '… ' : ''}
                    {highlightMatches(displayText, query).map((part, index) =>
                      part.match ? (
                        <mark key={index} className="rounded bg-primary-soft px-0.5 text-primary">
                          {part.text}
                        </mark>
                      ) : (
                        <span key={index}>{part.text}</span>
                      ),
                    )}
                  </p>
                  <p className="mt-2 flex flex-wrap items-center gap-x-3 text-xs text-muted-foreground">
                    <span>
                      سورة {hit.surahName} — الآية {toArabicDigits(hit.ayah)}
                    </span>
                    <span className="text-primary underline decoration-primary/25 underline-offset-4">
                      افتح في المصحف
                    </span>
                  </p>
                </Link>
              </li>
              )
            })}
            {filtered.length > visible ? (
              <li className="border-b border-border/60 py-4">
                <button
                  type="button"
                  onClick={() => setVisible((count) => count + 20)}
                  className="focus-quiet inline-flex min-h-11 items-center rounded-md border border-input px-4 text-[13px] text-foreground"
                >
                  عرض المزيد — بقي {toArabicDigits(filtered.length - visible)} من {toArabicDigits(filtered.length)}
                </button>
              </li>
            ) : null}
          </ul>
        ) : null}
      </div>
    </Container>
  )
}

function useAsyncDataSafe() {
  const [data, setData] = useState<Awaited<ReturnType<typeof getSurahList>> | null>(null)
  useEffect(() => {
    let alive = true
    getSurahList()
      .then((list) => alive && setData(list))
      .catch(() => undefined)
    return () => {
      alive = false
    }
  }, [])
  return { data }
}
