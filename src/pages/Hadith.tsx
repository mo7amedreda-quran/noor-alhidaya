import { useEffect, useMemo, useState } from 'react'
import { Bookmark, BookmarkCheck, ChevronDown, Copy, Search, Share2, X } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { Container } from '@/components/layout/Container'
import {
  buildHadithTree,
  getHadithChunk,
  getHadithIndex,
  getHadithSearchIndex,
  type HadithIndex,
  type HadithItem,
} from '@/data/hadith'
import { useAsyncData } from '@/hooks/useAsyncData'
import { localizeDigits, normalizeArabic, toArabicDigits } from '@/lib/arabic'
import { stripStandaloneMarks } from '@/lib/quran-text'
import { toggleFavorite, useFavorites } from '@/lib/storage'
import { cn } from '@/lib/utils'
import { ChapterTree } from '@/components/hadith/ChapterTree'

const VISIBLE_LIMIT = 25

/** تصنيف الدرجة من نص HadeethEnc إلى ثلاث فئات للفلترة. */
function gradeClass(grade: string): 'sahih' | 'hasan' | 'daif' | 'other' {
  if (/ضعيف/.test(grade)) return 'daif'
  if (/حسن/.test(grade)) return 'hasan'
  if (/صحيح/.test(grade)) return 'sahih'
  return 'other'
}

const GRADE_FILTERS = [
  { id: 'all', label: 'كل الدرجات' },
  { id: 'sahih', label: 'صحيح' },
  { id: 'hasan', label: 'حسن' },
  { id: 'daif', label: 'ضعيف' },
] as const

export default function Hadith() {
  const { data: index, loading, error } = useAsyncData(() => getHadithIndex(), [])
  const { data: searchIndex } = useAsyncData(() => getHadithSearchIndex(), [])
  const [searchParams, setSearchParams] = useSearchParams()
  // ?category=ID يفتح الباب المطلوب مباشرة (روابط من صفحة السيرة وغيرها)
  const [active, setActive] = useState<string | null>(() => searchParams.get('category'))
  const [query, setQuery] = useState('')
  const [items, setItems] = useState<HadithItem[]>([])
  const [itemsLoading, setItemsLoading] = useState(false)
  const [loadFailed, setLoadFailed] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  const [visible, setVisible] = useState(VISIBLE_LIMIT)
  const [grade, setGrade] = useState<'all' | 'sahih' | 'hasan' | 'daif'>('all')
  const [open, setOpen] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const favorites = useFavorites()

  const flash = (message: string) => {
    setNotice(message)
    window.setTimeout(() => setNotice(null), 2000)
  }

  const chunkOf = useMemo(() => {
    const map = new Map<string, string>()
    for (const chunk of index?.chunks ?? []) for (const id of chunk.ids) map.set(id, chunk.file)
    return map
  }, [index])

  const tree = useMemo(() => buildHadithTree(index?.categories ?? []), [index])

  const category = useMemo(() => {
    if (!index) return null
    return index.categories.find((item) => item.id === active) ?? null
  }, [index, active])

  /** اختيار باب: يحدّث الحالة والرابط معًا، فرجوع المتصفح يرجّع الباب السابق. */
  const selectCategory = (id: string) => {
    setActive(id)
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current)
        next.set('category', id)
        return next
      },
      { replace: false },
    )
  }

  // ?category=ID يتغيّر والموقع شغّال (روابط من المكتبة/السيرة) — نتبع الرابط
  useEffect(() => {
    const fromUrl = searchParams.get('category')
    if (fromUrl) setActive(fromUrl)
  }, [searchParams])

  // الصفحة تفتح على محتوى: باب افتراضي بدل شاشة فاضية — وكذلك لو الباب في الرابط غير موجود
  useEffect(() => {
    if (!index?.categories.length) return
    if (active && index.categories.some((item) => item.id === active)) return
    const preferred =
      index.categories.find((item) => item.title === 'الإيمان') ??
      index.categories.find((item) => item.title.includes('الإيمان')) ??
      index.categories[0]
    setActive(preferred.id)
  }, [index, active])

  // تحميل حزمة/حزم الباب المختار فقط
  useEffect(() => {
    if (!category) {
      setItems([])
      return
    }
    let alive = true
    setItemsLoading(true)
    setLoadFailed(false)
    setVisible(VISIBLE_LIMIT)
    const files = [...new Set(category.ids.map((id) => chunkOf.get(id)).filter(Boolean))] as string[]
    Promise.allSettled(files.map((file) => getHadithChunk(file)))
      .then((results) => {
        if (!alive) return
        const wanted = new Set(category.ids)
        const loaded = results.flatMap((result) => (result.status === 'fulfilled' ? result.value : []))
        const items_ = loaded.filter((item) => wanted.has(item.id))
        setItems(items_)
        setItemsLoading(false)
        // لو كل الحزم فشلت: رسالة واضحة بدل عمود فاضي
        setLoadFailed(
          results.length > 0 &&
            (results.every((result) => result.status === 'rejected') || (loaded.length > 0 && items_.length === 0)),
        )
      })
      .catch(() => {
        if (!alive) return
        setItemsLoading(false)
        setLoadFailed(true)
      })
    return () => {
      alive = false
    }
  }, [category, chunkOf, reloadKey])

  // البحث في الفهرس الخفيف ثم تحميل الحِزم المطابقة
  const searchResults = useMemo(() => {
    const q = normalizeArabic(query)
    if (q.length < 2 || !searchIndex) return null
    const matches = searchIndex.filter((entry) => normalizeArabic(entry.t).includes(q)).slice(0, 60)
    return matches
  }, [query, searchIndex])

  useEffect(() => {
    if (!searchResults) {
      // مسح البحث يرجّع محتوى الباب الافتراضي، لا نتائج البحث القديمة
      if (category) setReloadKey((key) => key + 1)
      else setItems([])
      return
    }
    let alive = true
    setItemsLoading(true)
    const files = [...new Set(searchResults.map((entry) => `${entry.c}.json`))]
    Promise.all(files.map((file) => getHadithChunk(file)))
      .then((chunks) => {
        if (!alive) return
        const wanted = new Set(searchResults.map((entry) => entry.i))
        setItems(chunks.flat().filter((item) => wanted.has(item.id)))
        setVisible(VISIBLE_LIMIT)
        setItemsLoading(false)
      })
      .catch(() => alive && setItemsLoading(false))
    return () => {
      alive = false
    }
  }, [searchResults, category])

  const copyHadith = async (text: string, grade: string, attribution: string) => {
    try {
      await navigator.clipboard.writeText(
        `${text}\n\n${grade}${grade && attribution ? ' — ' : ''}${attribution}\nنور الهداية`,
      )
      flash('تم نسخ الحديث')
    } catch {
      flash('تعذّر النسخ')
    }
  }

  const shareHadith = async (text: string) => {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'حديث نبوي', text })
        return
      } catch {
        return
      }
    }
    await copyHadith(text, '', '')
  }

  const filteredItems = useMemo(() => {
    const seen = new Set<string>()
    const unique = items.filter((item) => (seen.has(item.id) ? false : (seen.add(item.id), true)))
    return grade === 'all' ? unique : unique.filter((item) => gradeClass(item.grade) === grade)
  }, [items, grade])

  const shown = filteredItems.slice(0, visible)
  // العدد الفريد: مجموع معرّفات الحِزم (الفئات الأم تتقاطع، فلا نجمعها)
  const totalHadiths = index?.chunks.reduce((sum, chunk) => sum + chunk.ids.length, 0) ?? 0

  return (
    <Container>
      <header className="enter max-w-[62ch] pt-10 sm:pt-14">
        <p className="eyebrow">السنة النبوية</p>
        <h1 className="mt-4 page-title">الأحاديث</h1>
        <p className="mt-3 text-[13px] text-muted-foreground">
          {loading
            ? 'جارٍ التحميل…'
            : `${toArabicDigits(totalHadiths)} حديثًا فريدًا · ${toArabicDigits(index?.categories.length ?? 0)} بابًا (الحديث قد يظهر في أكثر من باب) — من HadeethEnc.com`}
        </p>
      </header>

      <div className="mt-8 flex items-center gap-3 border-b border-gold/25 pb-2 focus-within:border-gold/60 focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background">
        <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="ابحث في نص الأحاديث…"
          aria-label="ابحث في نص الأحاديث"
          className="w-full bg-transparent py-2 text-[15px] outline-none placeholder:text-muted-foreground/70 [&::-webkit-search-cancel-button]:hidden"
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

      <div className="mt-4 grid gap-8 lg:grid-cols-[18rem_minmax(0,1fr)] lg:items-start">
      <div className="flex flex-col gap-4 lg:sticky lg:top-24">
      {!searchResults ? (
        <div className="flex flex-col gap-3">
          <p className="text-[12px] text-muted-foreground">
            الأبواب — {toArabicDigits(index?.categories.length ?? 0)} بابًا في {toArabicDigits(tree.length)} أقسام
          </p>
          <div className="flex flex-wrap gap-1.5">
            {tree.map((root) => (
              <button
                key={root.id}
                type="button"
                onClick={() => selectCategory(root.id)}
                aria-pressed={active === root.id}
                className={cn(
                  'focus-quiet inline-flex min-h-9 items-center rounded-full border px-3 text-[12px] transition-colors',
                  active === root.id
                    ? 'border-gold/60 bg-gold-soft/40 text-foreground'
                    : 'border-border text-muted-foreground hover:text-foreground',
                )}
              >
                {root.title}
                <span className="ms-1.5 tabular-nums text-[10px] opacity-70">{toArabicDigits(root.count)}</span>
              </button>
            ))}
          </div>
          <ChapterTree roots={tree} active={active} onSelect={selectCategory} />
        </div>
      ) : null}

      <div role="group" aria-label="تصفية بالدرجة" className="flex flex-wrap gap-2">
        {GRADE_FILTERS.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => setGrade(option.id)}
            aria-pressed={grade === option.id}
            className={cn(
              'focus-quiet inline-flex min-h-11 items-center rounded-full border px-3.5 text-[12px] transition-colors',
              grade === option.id
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border text-muted-foreground hover:text-foreground',
            )}
          >
            {option.label}
          </button>
        ))}
      </div>

      </div>

      <div className="min-w-0">
      {error ? <p className="mt-8 text-sm text-muted-foreground">تعذّر تحميل الأحاديث.</p> : null}
      {itemsLoading ? (
        <p role="status" aria-live="polite" className="mt-8 text-sm text-muted-foreground">
          جارٍ التحميل…
        </p>
      ) : null}

      {loadFailed && !itemsLoading ? (
        <p className="mt-8 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          تعذّر تحميل أحاديث هذا الباب.
          <button
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
            className="focus-quiet min-h-11 rounded-md border border-input px-3 text-[13px] text-foreground"
          >
            إعادة المحاولة
          </button>
        </p>
      ) : null}
      {!active && !searchResults && !loading ? (
        <p className="mt-8 text-sm text-muted-foreground">اختر بابًا من الأعلى أو ابحث في نص الأحاديث.</p>
      ) : null}
      {searchResults && !searchResults.length ? (
        <p className="mt-8 text-sm text-muted-foreground">لا نتائج لهذا البحث.</p>
      ) : null}

      {/* عنوان الباب المفتوح ظاهر فوق أحاديثه، مش جوه القائمة بس */}
      {category && !searchResults ? (
        <header className="mt-2 max-w-[46rem] border-b border-border/60 pb-3">
          <h2 className="font-display text-[19px] font-bold text-foreground">{category.title}</h2>
          <p className="mt-1 text-[12px] text-muted-foreground">
            {loading ? 'جارٍ التحميل…' : `${toArabicDigits(filteredItems.length)} حديثًا في هذا الباب`}
            {grade !== 'all' ? ' بعد تصفية الدرجة' : ''}
          </p>
        </header>
      ) : null}

      <div className="mt-4 flex max-w-[46rem] flex-col">
        {shown.map((item, index_) => {
          const favorite = favorites.some((f) => f.type === 'hadith' && f.id === item.id)
          return (
            <article key={item.id} className="border-b border-border/60 py-6">
              <h2 className="sr-only">
                حديث {toArabicDigits(index_ + 1)}
                {item.title ? ` — ${item.title}` : ''}
              </h2>
              <p className="text-start text-[17px] leading-[2.5] text-foreground text-pretty">
                {localizeDigits(stripStandaloneMarks(item.text))}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() => toggleFavorite({ type: 'hadith', id: item.id, text: item.text, reference: `${item.grade}${item.grade && item.attribution ? ' — ' : ''}${item.attribution}` })}
                  aria-pressed={favorite}
                  aria-label={
                    favorite
                      ? `إزالة الحديث ${toArabicDigits(index_ + 1)} من المفضلة`
                      : `إضافة الحديث ${toArabicDigits(index_ + 1)} إلى المفضلة`
                  }
                  className={cn(
                    'focus-quiet inline-flex size-11 items-center justify-center rounded-full hover:text-foreground',
                    favorite && 'text-primary',
                  )}
                >
                  {favorite ? <BookmarkCheck className="size-[18px]" aria-hidden /> : <Bookmark className="size-[18px]" aria-hidden />}
                </button>
                <button
                  type="button"
                  onClick={() => copyHadith(item.text, item.grade, item.attribution)}
                  aria-label={`نسخ الحديث ${toArabicDigits(index_ + 1)}`}
                  className="focus-quiet inline-flex size-11 items-center justify-center rounded-full text-muted-foreground hover:text-foreground"
                >
                  <Copy className="size-[18px]" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => shareHadith(item.text)}
                  aria-label={`مشاركة الحديث ${toArabicDigits(index_ + 1)}`}
                  className="focus-quiet inline-flex size-11 items-center justify-center rounded-full text-muted-foreground hover:text-foreground"
                >
                  <Share2 className="size-[18px]" aria-hidden />
                </button>
              </div>

              <p className="mt-3 text-[12px] leading-6 text-muted-foreground">
                {item.grade ? <span className="text-foreground/80">{item.grade}</span> : null}
                {item.reference ? (
                  <>
                    {item.grade ? <span className="mx-1.5 text-border">—</span> : null}
                    <span>{localizeDigits(item.reference.split('\n')[0])}</span>
                  </>
                ) : item.attribution ? (
                  <span>{localizeDigits(item.attribution)}</span>
                ) : null}
                <a
                  href={`https://hadeethenc.com/ar/browse/hadith/${item.id}`}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="focus-quiet ms-2 text-primary underline underline-offset-4"
                >
                  المصدر
                </a>
              </p>
              {item.explanation ? (
                <>
                  <button
                    type="button"
                    onClick={() => setOpen(open === item.id ? null : item.id)}
                    aria-expanded={open === item.id}
                    aria-label={`${open === item.id ? 'إخفاء' : 'إظهار'} شرح الحديث ${toArabicDigits(index_ + 1)}`}
                    className="focus-quiet mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border px-3.5 text-[12px] text-muted-foreground hover:text-foreground"
                  >
                    <ChevronDown className={cn('size-3.5 transition-transform', open === item.id && 'rotate-180')} aria-hidden />
                    الشرح
                  </button>
                  {open === item.id ? (
                    <p className="mt-2 text-[14px] leading-8 text-foreground/80 text-pretty">{item.explanation}</p>
                  ) : null}
                </>
              ) : null}
            </article>
          )
        })}
      </div>

      {filteredItems.length > visible ? (
        <button
          type="button"
          onClick={() => setVisible((value) => value + VISIBLE_LIMIT)}
          className="focus-quiet mt-6 inline-flex min-h-11 items-center rounded-lg border border-border px-4 text-sm text-foreground hover:border-gold/50"
        >
          عرض المزيد ({toArabicDigits(filteredItems.length - visible)} باقٍ)
        </button>
      ) : null}

      </div>
      </div>

      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center">
        {notice ? (
          <span className="rounded-full border border-border bg-card px-4 py-2 text-xs text-foreground shadow-raised">{notice}</span>
        ) : null}
      </div>
    </Container>
  )
}
