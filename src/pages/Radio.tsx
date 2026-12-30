import { useMemo, useRef, useState } from 'react'
import { Pause, Play, Radio as RadioIcon, Search, Volume2, X } from 'lucide-react'
import { Container } from '@/components/layout/Container'
import { Button } from '@/components/ui/button'
import { getRadioStations } from '@/data/audio'
import { useAsyncData } from '@/hooks/useAsyncData'
import { localizeDigits, normalizeArabic, toArabicDigits } from '@/lib/arabic'
import { cn } from '@/lib/utils'
import { pause, playTrack, resume, setSleep, setVolume, stop, usePlayer } from '@/lib/player'

const SLEEP_OPTIONS = [
  { minutes: 0, label: 'بلا مؤقت' },
  { minutes: 15, label: '١٥ دقيقة' },
  { minutes: 30, label: '٣٠ دقيقة' },
  { minutes: 60, label: 'ساعة' },
]

export default function Radio() {
  const { data, loading, error: loadError } = useAsyncData(() => getRadioStations(), [])
  // بعض المحطات مكررة حرفيًا في المصدر (نفس الاسم ونفس الرابط) — نعرضها مرة واحدة
  const stations = useMemo(() => {
    const seen = new Set<string>()
    return (data ?? []).filter((item) => {
      const key = `${item.url}|${item.name.trim()}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
  }, [data])
  const [query, setQuery] = useState('')
  // المحطات نوعان: القرآن والتلاوات، وصوتيات أخرى (فتاوى/تراجم/أذكار) — ما نخلطهمش تحت اسم واحد
  const [kind, setKind] = useState<'quran' | 'other'>('quran')
  const player = usePlayer()
  const searchRef = useRef<HTMLInputElement | null>(null)

  const byKind = useMemo(
    () => stations.filter((item) => (kind === 'quran' ? item.kind !== 'other' : item.kind === 'other')),
    [stations, kind],
  )

  const filtered = useMemo(() => {
    const q = normalizeArabic(query)
    if (!q) return byKind
    return byKind.filter((item) => normalizeArabic(item.name).includes(q))
  }, [byKind, query])

  const activeId = stations.find((item) => item.url === player.track?.url)?.id ?? null
  const station = stations.find((item) => item.id === activeId) ?? null
  const playing = player.playing && activeId !== null
  const error = player.error
  const volume = player.volume
  const sleepMinutes = player.sleepMinutes
  const remaining = player.sleepRemaining

  const start = (id: string) => {
    const next = stations.find((item) => item.id === id)
    if (!next) return
    // المشغّل مشترك: الصوت يكمّل لو المستخدم ساب الصفحة
    playTrack({
      kind: 'radio',
      title: next.name,
      subtitle: 'بث مباشر',
      url: next.url,
      href: '/radio',
    })
  }

  const toggle = () => {
    if (!station) return
    if (playing) pause()
    else if (player.track?.url === station.url) resume()
    else start(station.id)
  }

  return (
    <Container>
      <header className="enter max-w-[62ch] pt-12 sm:pt-16">
        <p className="eyebrow">الإذاعة والصوتيات</p>
        <h1 className="mt-4 page-title">بث مباشر</h1>
        <p className="mt-3 text-[13px] text-muted-foreground">
          {loading
            ? 'جارٍ تحميل المحطات…'
            : `${toArabicDigits(stations.filter((item) => item.kind !== 'other').length)} محطة قرآن وتلاوة · ${toArabicDigits(
                stations.filter((item) => item.kind === 'other').length,
              )} صوتيات أخرى — من mp3quran.net`}
        </p>
      </header>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-14">
        <div className="min-w-0">
          <h2 className="sr-only">المحطات</h2>
          <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="نوع المحطة">
            {([
              { id: 'quran', label: 'القرآن والتلاوات' },
              { id: 'other', label: 'صوتيات أخرى' },
            ] as const).map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setKind(option.id)}
                aria-pressed={kind === option.id}
                className={cn(
                  'focus-quiet inline-flex min-h-10 items-center rounded-full border px-3.5 text-[12px] transition-colors',
                  kind === option.id
                    ? 'border-gold/60 bg-gold-soft/40 text-foreground'
                    : 'border-border text-muted-foreground hover:text-foreground',
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3 border-b border-gold/25 pb-2 focus-within:border-gold/60 focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background">
            <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="ابحث عن محطة…"
              aria-label="ابحث عن محطة"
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
              جارٍ تحميل المحطات…
            </p>
          ) : loadError ? (
            <p className="mt-6 text-sm text-muted-foreground">تعذّر تحميل المحطات. أعد تحميل الصفحة.</p>
          ) : (
            <ul className="mt-2 flex max-h-[70vh] flex-col overflow-y-auto pe-1">
              {filtered.map((item) => {
                const active = item.id === activeId
                return (
                  <li key={item.id} className="border-b border-border/60">
                    <div className="flex items-center gap-3 py-2.5">
                      <button
                        type="button"
                        onClick={() => start(item.id)}
                        aria-label={`تشغيل ${localizeDigits(item.name)}`}
                        aria-pressed={active}
                        className={cn(
                          'focus-quiet inline-flex size-11 shrink-0 items-center justify-center rounded-full border',
                          active && playing
                            ? 'border-primary/60 text-primary'
                            : 'border-border text-muted-foreground hover:text-foreground',
                        )}
                      >
                        {active && playing ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
                      </button>
                      <p className="min-w-0 flex-1 truncate text-[15px] text-foreground">{localizeDigits(item.name)}</p>
                      {active ? <span className="text-[11px] text-primary">المحطة الحالية</span> : null}
                    </div>
                  </li>
                )
              })}
              {!filtered.length ? <li className="py-6 text-sm text-muted-foreground">لا محطة بهذا الاسم.</li> : null}
            </ul>
          )}
          {error ? (
            <div className="mt-4 flex flex-wrap items-center gap-3" role="alert">
              <p className="text-sm text-destructive">{error}</p>
              {station ? (
                <button
                  type="button"
                  onClick={() => start(station.id)}
                  className="focus-quiet inline-flex min-h-11 items-center rounded-full border border-border px-4 text-xs text-foreground hover:border-gold/50"
                >
                  إعادة المحاولة
                </button>
              ) : null}
            </div>
          ) : null}
        </div>

        <aside className="flex min-w-0 flex-col gap-6 lg:border-s lg:border-gold/20 lg:ps-8">
          <div>
            <p className="eyebrow">الآن</p>
            <p className="mt-2 flex items-center gap-2 text-sm text-foreground">
              <RadioIcon className={cn('size-4', playing ? 'text-primary' : 'text-muted-foreground')} aria-hidden />
              {station ? localizeDigits(station.name) : 'لم تختر محطة'}
            </p>
            <p id="radio-status" role="status" className="mt-1 text-[11px] text-muted-foreground">
              {error ? 'تعذّر الاتصال بالبث' : playing ? 'يُبث الآن' : 'البث متوقف'}
            </p>
            <Button
              className="mt-4 w-full"
              onClick={toggle}
              variant={playing ? 'secondary' : 'default'}
              disabled={!station}
              aria-describedby="radio-status"
            >
              {playing ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
              {playing ? 'إيقاف مؤقت' : 'تشغيل'}
            </Button>
          </div>

          <div>
            <label htmlFor="volume" className="eyebrow flex items-center gap-2">
              <Volume2 className="size-3.5" aria-hidden />
              مستوى الصوت
            </label>
            <input
              id="volume"
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={(event) => {
                setVolume(Number(event.target.value))
              }}
              className="mt-1 h-11 w-full accent-[hsl(var(--primary))]"
            />
          </div>

          <div role="group" aria-labelledby="sleep-title">
            <p className="eyebrow" id="sleep-title">
              مؤقت النوم
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {SLEEP_OPTIONS.map((option) => (
                <button
                  key={option.minutes}
                  type="button"
                  onClick={() => setSleep(option.minutes)}
                  aria-pressed={sleepMinutes === option.minutes}
                  className={cn(
                    'focus-quiet inline-flex min-h-11 items-center rounded-full border px-3.5 text-[11px] transition-colors',
                    sleepMinutes === option.minutes
                      ? 'border-gold/50 text-foreground'
                      : 'border-border text-muted-foreground hover:text-foreground',
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
            {remaining > 0 ? (
              <p className="mt-2 text-[11px] text-muted-foreground">
                يتوقف بعد {Math.floor(remaining / 60)}:{(remaining % 60).toString().padStart(2, '0')}
              </p>
            ) : null}
          </div>
        </aside>
      </div>

    </Container>
  )
}
