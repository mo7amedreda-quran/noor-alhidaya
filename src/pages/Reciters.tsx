import { useMemo, useRef, useState } from 'react'
import { Download, Pause, Play, Search, X } from 'lucide-react'
import { Container } from '@/components/layout/Container'
import { getReciterEditions, surahFileUrl, type ReciterEdition } from '@/data/audio'
import { getSurahList } from '@/data/quran'
import { useAsyncData } from '@/hooks/useAsyncData'
import { localizeDigits, normalizeArabic, toArabicDigits } from '@/lib/arabic'
import { cn } from '@/lib/utils'

/**
 * كل قرّاء mp3quran (٣٠٢ نسخة تلاوة لـ٢٤٦ قارئًا) — بحث فوري، ولكل قارئ
 * شبكة سور يبدأ منها الاستماع أو التحميل (ملف السورة كاملة).
 */
export default function Reciters() {
  const { data: editions, loading, error } = useAsyncData(() => getReciterEditions(), [])
  const { data: surahList } = useAsyncData(() => getSurahList(), [])
  const [query, setQuery] = useState('')
  const [openId, setOpenId] = useState<string | null>(null)
  const [playingKey, setPlayingKey] = useState<string | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const searchRef = useRef<HTMLInputElement | null>(null)

  const list = editions ?? []

  const filtered = useMemo(() => {
    const q = normalizeArabic(query)
    if (!q) return list
    return list.filter((item) => normalizeArabic(`${item.name} ${item.moshaf}`).includes(q))
  }, [list, query])

  const nameOf = (number: number) => surahList?.find((item) => item.number === number)?.nameClean ?? String(number)

  const play = (reciter: ReciterEdition, surah: number) => {
    const audio = audioRef.current
    if (!audio) return
    const key = `${reciter.id}:${surah}`
    if (playingKey === key) {
      audio.pause()
      setPlayingKey(null)
      return
    }
    audio.src = surahFileUrl(reciter, surah)
    audio
      .play()
      .then(() => setPlayingKey(key))
      .catch(() => setPlayingKey(null))
  }

  return (
    <Container>
      <header className="enter max-w-[62ch] pt-12 sm:pt-16">
        <p className="eyebrow">الاستماع والتلاوة</p>
        <h1 className="mt-4 page-title">كل القرّاء</h1>
        <p className="mt-3 text-[13px] text-muted-foreground">
          {loading
            ? 'جارٍ تحميل قائمة القرّاء…'
            : `${toArabicDigits(list.length)} نسخة تلاوة · ${toArabicDigits(new Set(list.map((item) => item.name)).size)} قارئًا`}
        </p>
      </header>

      <div className="mt-8 flex items-center gap-3 border-b border-gold/25 pb-2 focus-within:border-gold/60 focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background">
        <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        <input
          ref={searchRef}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="ابحث باسم القارئ…"
          aria-label="ابحث باسم القارئ"
          className="w-full bg-transparent py-2 text-[15px] outline-none placeholder:text-muted-foreground/70"
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery('')
              searchRef.current?.focus()
            }}
            aria-label="مسح البحث"
            className="focus-quiet inline-flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:text-foreground"
          >
            <X className="size-4" aria-hidden />
          </button>
        ) : null}
      </div>

      {loading ? (
        <p role="status" aria-live="polite" className="mt-6 text-sm text-muted-foreground">
          جارٍ تحميل قائمة القرّاء…
        </p>
      ) : error ? (
        <p className="mt-6 text-sm text-muted-foreground">تعذّر تحميل قائمة القرّاء. أعد تحميل الصفحة.</p>
      ) : (
        <ul className="mt-2 flex flex-col">
          {filtered.map((reciter) => {
            const open = openId === reciter.id
            return (
              <li key={reciter.id} className="border-b border-border/60">
                <button
                  type="button"
                  onClick={() => setOpenId(open ? null : reciter.id)}
                  aria-expanded={open}
                  className="focus-quiet flex min-h-[52px] w-full items-center gap-3 py-2.5 text-start"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] text-foreground">{localizeDigits(reciter.name)}</span>
                    <span className="mt-0.5 block truncate text-[12px] text-muted-foreground">
                      {localizeDigits(reciter.moshaf)} · {toArabicDigits(reciter.surahs.length)} سورة
                    </span>
                  </span>
                  <span className="shrink-0 text-[11px] text-muted-foreground">{open ? 'إغلاق' : 'السور'}</span>
                </button>
                {open ? (
                  <div className="pb-4">
                    <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6 lg:grid-cols-8">
                      {reciter.surahs.map((number) => {
                        const key = `${reciter.id}:${number}`
                        const isPlaying = playingKey === key
                        return (
                          <button
                            key={number}
                            type="button"
                            onClick={() => play(reciter, number)}
                            aria-label={`${isPlaying ? 'إيقاف' : 'تشغيل'} سورة ${nameOf(number)} — ${localizeDigits(reciter.name)}`}
                            className={cn(
                              'focus-quiet flex min-h-11 items-center justify-center gap-1 rounded-lg border px-1.5 text-[12px]',
                              isPlaying
                                ? 'border-primary/60 text-primary'
                                : 'border-border text-muted-foreground hover:text-foreground',
                            )}
                          >
                            {isPlaying ? <Pause className="size-3" aria-hidden /> : <Play className="size-3" aria-hidden />}
                            <span className="truncate">{nameOf(number)}</span>
                          </button>
                        )
                      })}
                    </div>
                    <a
                      href={surahFileUrl(reciter, reciter.surahs[0])}
                      download
                      className="focus-quiet mt-2 inline-flex min-h-11 items-center gap-1.5 text-xs text-primary"
                    >
                      <Download className="size-3.5" aria-hidden />
                      تحميل ملف السورة (mp3)
                    </a>
                  </div>
                ) : null}
              </li>
            )
          })}
          {!filtered.length ? <li className="py-6 text-sm text-muted-foreground">لا قارئ بهذا الاسم.</li> : null}
        </ul>
      )}
      <audio ref={audioRef} preload="none" onEnded={() => setPlayingKey(null)} />
    </Container>
  )
}
