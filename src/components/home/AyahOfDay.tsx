import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Copy, Share2 } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { getAyahOfDay, getSurahList } from '@/data/quran'
import { useAsyncData } from '@/hooks/useAsyncData'
import { toArabicDigits } from '@/lib/arabic'
import { relativeArabic } from '@/lib/date'
import { useLastRead } from '@/lib/storage'
import { stripStandaloneMarks } from '@/lib/quran-text'
import { StarBadge } from './Ornaments'

export function AyahOfDay() {
  const { data, error, loading } = useAsyncData(() => getAyahOfDay(), [])
  const [copied, setCopied] = useState(false)
  const lastRead = useLastRead()
  const { data: surahList } = useAsyncData(() => getSurahList(), [])
  const lastReadSurah = lastRead ? surahList?.find((item) => item.number === lastRead.surah)?.nameClean ?? '' : ''

  const copy = async () => {
    if (!data) return
    const payload = `${data.ayah.text}\n\nسورة ${data.surah.nameClean} — الآية ${data.ayah.n}\nنور الهداية`
    try {
      await navigator.clipboard.writeText(payload)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  const share = async () => {
    if (!data) return
    const text = `${data.ayah.text}\n\nسورة ${data.surah.nameClean} — الآية ${data.ayah.n}`
    if (navigator.share) {
      try {
        await navigator.share({ title: 'آية اليوم', text })
        return
      } catch {
        /* المستخدم أغلق نافذة المشاركة */
      }
    }
    await copy()
  }

  return (
    <section aria-labelledby="ayah-of-day-title" className="flex flex-col justify-start">
      <div className="flex items-center gap-4">
        <h2 id="ayah-of-day-title" className="eyebrow">
          آية اليوم
        </h2>
        <div className="rule-gold w-16" aria-hidden />
      </div>

      {loading ? (
        <div className="mt-8 flex flex-col gap-4" aria-busy="true" aria-live="polite">
          <Skeleton className="h-8 w-full max-w-[34rem]" />
          <Skeleton className="h-8 w-11/12 max-w-[30rem]" />
          <Skeleton className="h-4 w-40" />
        </div>
      ) : error ? (
        <p className="mt-8 text-sm leading-7 text-muted-foreground">تعذّر تحميل آية اليوم. أعد تحميل الصفحة.</p>
      ) : data ? (
        <>
          <div className="he-mihrab he-ayah-card mt-6 max-w-[38rem]">
            <p
              className="ayah-text enter-late text-center"
              style={{ fontSize: 'clamp(1.45rem, 1.05rem + 1.15vw, 2.5rem)' }}
            >
              {stripStandaloneMarks(data.ayah.text)}
            </p>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              {data.surah.nameClean}
              <StarBadge value={toArabicDigits(data.ayah.n)} label={`الآية ${toArabicDigits(data.ayah.n)}`} />
            </p>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={copy}
                aria-label="نسخ الآية"
                title="نسخ الآية"
                className="focus-quiet inline-flex size-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
              >
                {copied ? <Check className="size-4 text-primary" aria-hidden /> : <Copy className="size-4" aria-hidden />}
              </button>
              <button
                type="button"
                onClick={share}
                aria-label="مشاركة الآية"
                title="مشاركة الآية"
                className="focus-quiet inline-flex size-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
              >
                <Share2 className="size-4" aria-hidden />
              </button>
              <Link
                to={`/tafsir?surah=${data.surah.number}&ayah=${data.ayah.n}`}
                className="focus-quiet ms-2 inline-flex min-h-11 items-center text-sm text-primary underline decoration-primary/25 underline-offset-4"
              >
                اقرأ تفسيرها
              </Link>
            </div>
          </div>
          {lastRead ? (
            <p className="mt-8 border-t border-border/60 pt-4 text-[13px] text-muted-foreground">
              أكمل: {lastReadSurah} {toArabicDigits(lastRead.ayah)}
              <span className="mx-2 text-border">·</span>
              <span className="text-[12px]">{relativeArabic(lastRead.ts)}</span>
            </p>
          ) : null}
          <p className="sr-only" aria-live="polite">
            {copied ? 'تم نسخ الآية' : ''}
          </p>
        </>
      ) : null}
    </section>
  )
}
