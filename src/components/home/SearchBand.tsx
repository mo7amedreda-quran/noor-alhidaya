import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { searchAyat } from '@/data/quran'
import type { AyahSearchHit } from '@/data/types'
import { toArabicDigits } from '@/lib/arabic'

export function SearchBand({ className }: { className?: string } = {}) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [hits, setHits] = useState<AyahSearchHit[] | null>(null)
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle')

  useEffect(() => {
    const trimmed = query.trim()
    if (trimmed.length < 2) {
      setHits(null)
      setStatus('idle')
      return
    }
    let alive = true
    setStatus('loading')
    const timer = window.setTimeout(() => {
      searchAyat(trimmed, 6)
        .then((results) => {
          if (!alive) return
          setHits(results)
          setStatus('idle')
        })
        .catch(() => {
          if (alive) setStatus('error')
        })
    }, 260)
    return () => {
      alive = false
      window.clearTimeout(timer)
    }
  }, [query])

  return (
    <section aria-labelledby="search-band-title" className={className}>
      <div className="flex items-center gap-4">
        <h2 id="search-band-title" className="eyebrow">
          ابحث في المصحف
        </h2>
        <div className="rule-gold flex-1" aria-hidden />
      </div>

      <form
        className="he-search-form mt-6 flex min-h-14 items-center gap-3 rounded-lg border border-input bg-card/50 px-4 transition-colors focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background"
        onSubmit={(event) => {
          event.preventDefault()
          if (query.trim().length >= 2) navigate(`/search?q=${encodeURIComponent(query.trim())}`)
        }}
      >
        <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="ابحث…"
          aria-label="بحث في آيات المصحف"
          className="h-full w-full bg-transparent text-[15px] text-foreground outline-none placeholder:text-muted-foreground/70 [&::-webkit-search-cancel-button]:hidden"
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
        <button type="submit" className="focus-quiet focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring inline-flex min-h-11 shrink-0 items-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground">
          ابحث
        </button>
      </form>

      <div aria-live="polite" className="mt-2">
        {status === 'loading' ? <p className="mt-4 text-xs text-muted-foreground">جارٍ البحث…</p> : null}
        {status === 'error' ? (
          <p className="mt-4 text-sm text-muted-foreground">تعذّر البحث الآن. أعد المحاولة بعد لحظات.</p>
        ) : null}
        {hits && hits.length === 0 ? (
          <p className="mt-4 text-sm leading-7 text-muted-foreground">
            لا نتائج.{' '}
            <Link to="/search" className="focus-quiet text-primary underline underline-offset-4">
              عرض الكل
            </Link>
          </p>
        ) : null}
        {hits && hits.length > 0 ? (
          <>
            <ul className="mt-2 divide-y divide-border/60">
              {hits.map((hit) => (
                <li key={`${hit.surah}-${hit.ayah}`}>
                  <Link
                    to={`/quran/${hit.surah}?ayah=${hit.ayah}`}
                    className="he-search-hit focus-quiet group block py-5"
                  >
                    <p className="ayah-text-sm line-clamp-2 text-foreground/90">{hit.text}</p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      سورة {hit.surahName} — الآية {toArabicDigits(hit.ayah)}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              to={`/search?q=${encodeURIComponent(query.trim())}`}
              className="focus-quiet mt-4 inline-block text-sm text-primary underline decoration-primary/25 underline-offset-4"
            >
              كل النتائج
            </Link>
          </>
        ) : null}
      </div>
    </section>
  )
}
