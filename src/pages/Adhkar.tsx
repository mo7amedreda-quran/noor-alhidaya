import { useMemo, useState } from 'react'
import { Bookmark, BookmarkCheck, RotateCcw } from 'lucide-react'
import { Container } from '@/components/layout/Container'
import { getAdhkar } from '@/data/adhkar'
import { useAsyncData } from '@/hooks/useAsyncData'
import { localizeDigits, toArabicDigits } from '@/lib/arabic'
import { tidyReference } from '@/lib/quran-text'
import { toggleFavorite, useFavorites } from '@/lib/storage'
import { useAdhkarProgress } from '@/lib/adhkar-progress'
import { requestNotificationPermission, useReminderSettings } from '@/lib/reminders'
import { cn } from '@/lib/utils'

export default function Adhkar() {
  const { data, loading, error } = useAsyncData(() => getAdhkar(), [])
  const [active, setActive] = useState<string | null>(null)
  const { counts, bump, resetOne, resetAll } = useAdhkarProgress()
  const favorites = useFavorites()
  const [reminders, setReminders] = useReminderSettings()
  const [permissionNote, setPermissionNote] = useState<string | null>(null)
  // قسم الصباح والمساء: التقسيم من تصنيف المصدر نفسه (both/morning/evening) لا من اجتهادنا
  const [timeOfDay, setTimeOfDay] = useState<'morning' | 'evening'>('morning')

  const category = useMemo(() => {
    if (!data) return null
    return data.categories.find((item) => item.id === active) ?? data.categories[0]
  }, [data, active])

  const isMorningEvening = category?.id === 'morning-evening'
  const visibleItems = useMemo(() => {
    const items = category?.items ?? []
    if (!isMorningEvening) return items
    return items.filter((item) => {
      const part = item.part ?? 'both'
      return part === 'both' || part === timeOfDay
    })
  }, [category, isMorningEvening, timeOfDay])

  return (
    <Container>
      <header className="enter max-w-[62ch] pt-10 sm:pt-14">
        <p className="eyebrow">الأذكار والأدعية</p>
        <h1 className="mt-4 page-title">الأذكار والأدعية</h1>
        <p className="mt-3 text-[13px] text-muted-foreground">
          {data
            ? `${toArabicDigits(data.categories.reduce((sum, item) => sum + item.items.length, 0))} موضعًا في ${toArabicDigits(data.categories.length)} أقسام · ${toArabicDigits(new Set(data.categories.flatMap((item) => item.items.map((dhikr) => dhikr.text.trim()))).size)} نصًا فريدًا (بعض الأذكار تتكرر بين قسمين)`
            : 'أذكار الصباح والمساء والصلاة والنوم والأدعية.'}
        </p>
      </header>

      <div className="mt-8 flex flex-wrap gap-2">
        {(data?.categories ?? []).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActive(item.id)}
            aria-pressed={category?.id === item.id}
            className={cn(
              'focus-quiet rounded-full border px-4 py-1.5 text-[13px] transition-colors',
              category?.id === item.id
                ? 'border-gold/50 text-foreground'
                : 'border-border text-muted-foreground hover:text-foreground',
            )}
          >
            {item.title}
            <span className="ms-2 text-[11px] text-muted-foreground">{toArabicDigits(item.items.length)}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <p role="status" aria-live="polite" className="mt-10 text-sm text-muted-foreground">
          جارٍ التحميل…
        </p>
      ) : null}

      {!loading && category ? (
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
          <span>
            العدّ محفوظ على جهازك، ويتصفّر مع يوم جديد.
          </span>
          <button
            type="button"
            onClick={resetAll}
            className="focus-quiet inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="size-3.5" aria-hidden />
            تصفير عدّ اليوم كله
          </button>
        </div>
      ) : null}
      {error ? <p className="mt-10 text-sm text-muted-foreground">تعذّر تحميل الأذكار.</p> : null}

      {isMorningEvening ? (
        <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="وقت الذكر">
          {([
            { id: 'morning', label: 'أذكار الصباح' },
            { id: 'evening', label: 'أذكار المساء' },
          ] as const).map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setTimeOfDay(option.id)}
              aria-pressed={timeOfDay === option.id}
              className={cn(
                'focus-quiet inline-flex min-h-10 items-center rounded-full border px-3.5 text-[12px] transition-colors',
                timeOfDay === option.id
                  ? 'border-gold/60 bg-gold-soft/40 text-foreground'
                  : 'border-border text-muted-foreground hover:text-foreground',
              )}
            >
              {option.label}
            </button>
          ))}
          <span className="text-[11px] text-muted-foreground">
            التقسيم حسب تصنيف المصدر: المشترك يظهر في الوقتين.
          </span>
        </div>
      ) : null}

      <div className="mt-4 flex max-w-[62ch] flex-col">
        {visibleItems.map((item) => {
          // عدّاد مستقل لكل قسم: الصباح لا يشارك المساء
          const countKey = `${category?.id ?? 'all'}:${item.id}`
          const count = counts[countKey] ?? 0
          const complete = count >= item.count
          const favorite = favorites.some((entry) => entry.type === 'dhikr' && entry.id === item.id)
          return (
            <article key={item.id} className="border-b border-border/60 py-6">
              <button
                type="button"
                onClick={() => bump(countKey, item.count)}
                aria-label={`اضغط للعدّ: ${toArabicDigits(Math.min(count, item.count))} من ${toArabicDigits(item.count)}`}
                className="focus-quiet block w-full cursor-pointer text-start"
              >
                <p className="max-w-[62ch] text-[17px] leading-[2.1] text-foreground text-pretty">{item.text}</p>
              </button>

              {item.reference ? (
                <p className="mt-2 max-w-[62ch] text-[11px] leading-6 text-muted-foreground">{localizeDigits(tidyReference(item.reference))}</p>
              ) : null}

              <div className="mt-4 h-px w-full max-w-[62ch] bg-border" aria-hidden>
                <div
                  className="h-px bg-primary/70 transition-all duration-300"
                  style={{ width: `${Math.min(100, (count / item.count) * 100)}%` }}
                />
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs" aria-live="polite">
                <button
                  type="button"
                  onClick={() => bump(countKey, item.count)}
                  disabled={complete}
                  className={cn(
                    'focus-quiet inline-flex items-center gap-2 rounded-full border px-4 py-1.5 transition-colors',
                    complete
                      ? 'border-primary/50 text-primary disabled:opacity-100'
                      : 'border-border text-muted-foreground hover:text-foreground',
                  )}
                  aria-label={`عدّاد الذكر: ${toArabicDigits(count)} من ${toArabicDigits(item.count)}`}
                >
                  <span className="tabular-nums">
                    {toArabicDigits(count)} من {toArabicDigits(item.count)}
                  </span>
                </button>
                {complete ? (
                  <span className="inline-flex items-center gap-1 text-primary">تم ✓</span>
                ) : null}
                <button
                  type="button"
                  onClick={() => resetOne(countKey)}
                  className="focus-quiet inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground"
                >
                  <RotateCcw className="size-3.5" aria-hidden />
                  تصفير
                </button>
                <button
                  type="button"
                  onClick={() =>
                    toggleFavorite({ type: 'dhikr', id: item.id, text: item.text, reference: item.reference })
                  }
                  aria-pressed={favorite}
                  className={cn(
                    'focus-quiet inline-flex items-center gap-1.5',
                    favorite ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {favorite ? <BookmarkCheck className="size-3.5" aria-hidden /> : <Bookmark className="size-3.5" aria-hidden />}
                  {favorite ? 'في المفضلة' : 'أضف للمفضلة'}
                </button>
              </div>
            </article>
          )
        })}
      </div>

      <section aria-labelledby="reminder-title" className="mt-12 max-w-[46rem] border-t border-border/60 pt-6">
        <h2 id="reminder-title" className="eyebrow">
          تذكير الصباح والمساء
        </h2>
        <div className="mt-4 flex flex-col gap-3">
          {(['morning', 'evening'] as const).map((kind) => (
            <div key={kind} className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={async () => {
                  const wantsOn = !reminders[kind].enabled
                  if (wantsOn) {
                    const granted = await requestNotificationPermission()
                    if (!granted) {
                      // رُفض الإذن: الزر يبقى مُطفأً ولا يُحفظ تفعيل وهمي
                      setPermissionNote('لم يُسمح بالإشعارات — التذكير لن يظهر خارج الصفحة.')
                      setReminders({ ...reminders, [kind]: { ...reminders[kind], enabled: false } })
                      return
                    }
                    setPermissionNote(null)
                  }
                  setReminders({ ...reminders, [kind]: { ...reminders[kind], enabled: wantsOn } })
                }}
                aria-pressed={reminders[kind].enabled}
                className={cn(
                  'focus-quiet rounded-full border px-4 py-1.5 text-[13px] transition-colors',
                  reminders[kind].enabled
                    ? 'border-gold/50 text-foreground'
                    : 'border-border text-muted-foreground hover:text-foreground',
                )}
              >
                {kind === 'morning' ? 'أذكار الصباح' : 'أذكار المساء'}
              </button>
              <label className="sr-only" htmlFor={`time-${kind}`}>
                وقت {kind === 'morning' ? 'الصباح' : 'المساء'}
              </label>
              <input
                id={`time-${kind}`}
                type="time"
                value={reminders[kind].time}
                onChange={(event) =>
                  setReminders({ ...reminders, [kind]: { ...reminders[kind], time: event.target.value } })
                }
                className="focus-quiet rounded-md border border-border bg-transparent px-2 py-1 text-sm tabular-nums"
              />
              <span className="text-[11px] text-muted-foreground">
                {reminders[kind].enabled ? 'مُفعّل' : 'متوقف'}
              </span>
            </div>
          ))}
        </div>
        {permissionNote ? <p className="mt-2 text-[11px] text-destructive">{permissionNote}</p> : null}
      </section>
    </Container>
  )
}
