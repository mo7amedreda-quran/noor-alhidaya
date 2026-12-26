import { useEffect, useMemo, useState } from 'react'
import { Bookmark, BookmarkCheck, ChevronDown, Copy, Search, Share2, X } from 'lucide-react'
import { Container } from '@/components/layout/Container'
import {
  getHadithChunk,
  getHadithIndex,
  getHadithSearchIndex,
  type HadithIndex,
  type HadithItem,
} from '@/data/hadith'
import { useAsyncData } from '@/hooks/useAsyncData'
import { normalizeArabic, toArabicDigits } from '@/lib/arabic'
import { stripStandaloneMarks } from '@/lib/quran-text'
import { toggleFavorite, useFavorites } from '@/lib/storage'
import { cn } from '@/lib/utils'

const VISIBLE_LIMIT = 25

export default function Hadith() {
  const { data: index, loading, error } = useAsyncData(() => getHadithIndex(), [])
  const { data: searchIndex } = useAsyncData(() => getHadithSearchIndex(), [])
  const [active, setActive] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [items, setItems] = useState<HadithItem[]>([])
  const [itemsLoading, setItemsLoading] = useState(false)
  const [visible, setVisible] = useState(VISIBLE_LIMIT)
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

  const category = useMemo(() => {
    if (!index) return null
    return index.categories.find((item) => item.id === active) ?? null
  }, [index, active])

  // تحميل حزمة/حزم الباب المختار فقط
  useEffect(() => {
    if (!category) {
      setItems([])
      return
    }
    let alive = true
    setItemsLoading(true)
    setVisible(VISIBLE_LIMIT)
    const files = [...new Set(category.ids.map((id) => chunkOf.get(id)).filter(Boolean))] as string[]
    Promise.all(files.map((file) => getHadithChunk(file)))
      .then((chunks) => {
        if (!alive) return
        const wanted = new Set(category.ids)
        setItems(chunks.flat().filter((item) => wanted.has(item.id)))
        setItemsLoading(false)
      })
      .catch(() => alive && setItemsLoading(false))
    return () => {
      alive = false
    }
  }, [category, chunkOf])

  // البحث في الفهرس الخفيف ثم تحميل الحِزم المطابقة
  const searchResults = useMemo(() => {
    const q = normalizeArabic(query)
    if (q.length < 2 || !searchIndex) return null
    const matches = searchIndex.filter((entry) => normalizeArabic(entry.t).includes(q)).slice(0, 60)
    return matches
  }, [query, searchIndex])

  useEffect(() => {
    if (!searchResults) {
      if (!category) setItems([])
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

  const shown = items.slice(0, visible)
  // العدد الفريد: مجموع معرّفات الحِزم (الفئات الأم تتقاطع، فلا نجمعها)
  const totalHadiths = index?.chunks.reduce((sum, chunk) => sum + chunk.ids.length, 0) ?? 0

  return (
    <Container>
      <header className="enter max-w-[62ch] pt-10 sm:pt-14">
        <p className="eyebrow">الأحاديث</p>
        <h1 className="mt-4 text-[1.9rem] sm:text-[2.4rem]">الأحاديث</h1>
        <p className="mt-3 text-[13px] text-muted-foreground">
          {loading
            ? 'جارٍ التحميل…'
            : `${toArabicDigits(totalHadiths)} حديثًا في ${toArabicDigits(index?.categories.length ?? 0)} بابًا — من HadeethEnc.com`}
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

      {!searchResults ? (
        <div className="mt-4 flex max-h-[16rem] flex-wrap gap-2 overflow-y-auto">
          {(index?.categories ?? []).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActive(item.id)}
              aria-pressed={active === item.id}
              className={cn(
                'focus-quiet inline-flex min-h-11 items-center rounded-full border px-3.5 text-[13px] transition-colors',
                active === item.id
                  ? 'border-gold/60 text-foreground'
                  : 'border-border text-muted-foreground hover:text-foreground',
              )}
            >
              {item.title}
              <span className="ms-2 text-[11px] text-muted-foreground">{toArabicDigits(item.count)}</span>
            </button>
          ))}
        </div>
      ) : null}

      {error ? <p className="mt-8 text-sm text-muted-foreground">تعذّر تحميل الأحاديث.</p> : null}
      {itemsLoading ? (
        <p role="status" aria-live="polite" className="mt-8 text-sm text-muted-foreground">
          جارٍ التحميل…
        </p>
      ) : null}

      {!active && !searchResults && !loading ? (
        <p className="mt-8 text-sm text-muted-foreground">اختر بابًا من الأعلى أو ابحث في نص الأحاديث.</p>
      ) : null}
      {searchResults && !searchResults.length ? (
        <p className="mt-8 text-sm text-muted-foreground">لا نتائج لهذا البحث.</p>
      ) : null}

      <div className="mt-4 flex max-w-[62ch] flex-col">
        {shown.map((item, index_) => {
          const favorite = favorites.some((f) => f.type === 'hadith' && f.id === item.id)
          return (
            <article key={item.id} className="border-b border-border/60 py-6">
              <h2 className="sr-only">
                حديث {toArabicDigits(index_ + 1)}
                {item.title ? ` — ${item.title}` : ''}
              </h2>
              <p className="text-start text-[17px] leading-[2.5] text-foreground text-pretty">
                {stripStandaloneMarks(item.text)}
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

              <p className="mt-3 text-[12px] text-muted-foreground">
                {item.grade ? <span className="text-foreground/80">{item.grade}</span> : null}
                {item.grade && item.attribution ? <span className="mx-1.5 text-border">·</span> : null}
                {item.attribution}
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

      {items.length > visible ? (
        <button
          type="button"
          onClick={() => setVisible((value) => value + VISIBLE_LIMIT)}
          className="focus-quiet mt-6 inline-flex min-h-11 items-center rounded-lg border border-border px-4 text-sm text-foreground hover:border-gold/50"
        >
          عرض المزيد ({toArabicDigits(items.length - visible)} باقٍ)
        </button>
      ) : null}

      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center">
        {notice ? (
          <span className="rounded-full border border-border bg-card px-4 py-2 text-xs text-foreground shadow-raised">{notice}</span>
        ) : null}
      </div>
    </Container>
  )
}
