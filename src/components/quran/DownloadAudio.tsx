import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { Download, Loader2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { DEFAULT_RECITER, RECITERS, hasAudio, reciterName } from '@/data/reciters'
import { fromArabicDigits, toArabicDigits } from '@/lib/arabic'
import {
  canStreamToDisk,
  downloadFileName,
  downloadFullSurah,
  fullSurahSize,
  downloadSingleAyah,
  formatBytes,
  mergeAyahs,
  saveBlob,
  streamAyahsToDisk,
  streamFullSurahToDisk,
  type MergeProgress,
} from '@/lib/audio-download'
import { cn } from '@/lib/utils'

type Phase = 'idle' | 'working' | 'done' | 'error'

/* ------------------------- تنزيل آية واحدة ------------------------- */

interface AyahDownloadProps {
  surah: number
  surahName: string
  ayah: number
  reciter: string
  className?: string
  onMessage?: (message: string) => void
}

/** زر تحميل آية واحدة، يوضع بجوار أيقونات الآية. */
export function DownloadAyahButton({ surah, surahName, ayah, reciter, className, onMessage }: AyahDownloadProps) {
  const [busy, setBusy] = useState(false)
  const available = hasAudio(reciter)

  const start = async () => {
    if (busy || !available) return
    setBusy(true)
    onMessage?.('بدأ تنزيل الآية…')
    try {
      const { blob, fileName } = await downloadSingleAyah({
        reciterId: reciter,
        surah,
        surahName,
        ayah,
        reciterName: reciterName(reciter),
      })
      saveBlob(blob, fileName)
      onMessage?.(`تم تنزيل ${fileName}`)
    } catch {
      onMessage?.('تعذّر تنزيل الآية. تحقّق من الاتصال وحاول مرة أخرى.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <button
      type="button"
      onClick={start}
      disabled={!available || busy}
      aria-label={
        available
          ? `تحميل تلاوة الآية ${toArabicDigits(ayah)}`
          : 'تحميل التلاوة غير متاح لهذا القارئ'
      }
      title={available ? 'تحميل الآية صوتًا' : 'تحميل التلاوة غير متاح لهذا القارئ'}
      className={cn(
        'focus-quiet inline-flex size-11 min-h-11 min-w-11 items-center justify-center rounded-full hover:text-foreground disabled:opacity-40',
        className,
      )}
    >
      {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Download className="size-[18px]" aria-hidden />}
    </button>
  )
}

/* --------------------- نافذة تحميل سورة أو مدى آيات --------------------- */

interface DownloadDialogProps {
  open: boolean
  onClose: () => void
  surah: number
  surahName: string
  ayahCount: number
  reciter: string
  initialFrom?: number
  initialTo?: number
}

export function DownloadDialog({
  open,
  onClose,
  surah,
  surahName,
  ayahCount,
  reciter: defaultReciter,
  initialFrom,
  initialTo,
}: DownloadDialogProps) {
  const titleId = useId()
  const panelRef = useRef<HTMLDivElement | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  const [from, setFrom] = useState(initialFrom ?? 1)
  const [to, setTo] = useState(initialTo ?? ayahCount)
  const [reciter, setReciter] = useState(defaultReciter || DEFAULT_RECITER)
  const [phase, setPhase] = useState<Phase>('idle')
  const [progress, setProgress] = useState<MergeProgress | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [fullSize, setFullSize] = useState<number | null>(null)
  const [needsConfirm, setNeedsConfirm] = useState(false)

  const available = hasAudio(reciter)
  const clamp = (value: string) => Math.min(ayahCount, Math.max(1, Number(value) || 1))

  useEffect(() => {
    if (!open) return
    setFrom(Math.min(Math.max(1, initialFrom ?? 1), ayahCount))
    setTo(Math.min(Math.max(1, initialTo ?? ayahCount), ayahCount))
    setReciter(defaultReciter || DEFAULT_RECITER)
    setPhase('idle')
    setProgress(null)
    setMessage(null)
    setNeedsConfirm(false)
    setFullSize(null)
  }, [open, initialFrom, initialTo, ayahCount, defaultReciter])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        abortRef.current?.abort()
        onClose()
      }
    }
    document.addEventListener('keydown', onKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    panelRef.current?.querySelector<HTMLElement>('select, input, button')?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
    }
  }, [open, onClose])

  const isFullSurah = from === 1 && to === ayahCount
  const largeFile = isFullSurah && (fullSize ?? 0) > 60 * 1024 * 1024

  // أي تغيير في المدى أو القارئ يمسح نتيجة التحميل السابقة
  useEffect(() => {
    setMessage(null)
    setNeedsConfirm(false)
    setPhase((current) => (current === 'working' ? current : 'idle'))
  }, [from, to, reciter])

  useEffect(() => {
    if (!open || !available) return
    let alive = true
    setFullSize(null)
    void fullSurahSize(reciter, surah).then((size) => {
      if (alive) setFullSize(size)
    })
    return () => {
      alive = false
    }
  }, [open, available, reciter, surah])

  const cancel = useCallback(() => {
    abortRef.current?.abort()
    abortRef.current = null
    setPhase('idle')
    setProgress(null)
    setMessage('أُلغي التحميل.')
  }, [])

  const start = async () => {
    if (largeFile && !needsConfirm) {
      setNeedsConfirm(true)
      setMessage(`الملف كامل الحجم ${formatBytes(fullSize ?? 0)} — اضغط تأكيد التحميل.`)
      return
    }
    if (from > to) {
      setMessage('حدّد مدى صحيحًا: من آية أصغر من أو تساوي إلى آية.')
      return
    }
    const controller = new AbortController()
    abortRef.current = controller
    setPhase('working')
    setMessage(null)
    setProgress({ done: 0, total: to - from + 1, percent: 0, bytes: 0 })

    try {
      const isFullSurah = from === 1 && to === ayahCount
      const fileName = downloadFileName({ surahName, from, to, ayahCount, reciterName: reciterName(reciter) })
      setMessage('بدأ التنزيل…')

      // ١) كتابة مباشرة على القرص: المستخدم يختار المكان ويشاهد التقدّم فورًا
      if (canStreamToDisk()) {
        const streamed = isFullSurah
          ? await streamFullSurahToDisk({
              reciterId: reciter,
              surah,
              fileName,
              signal: controller.signal,
              onProgress: ({ percent, bytes }) => setProgress({ done: 0, total: 0, percent, bytes }),
            })
          : await streamAyahsToDisk({
              reciterId: reciter,
              surah,
              from,
              to,
              title: from === to ? `${surahName} — الآية ${from}` : `${surahName} ${from}-${to}`,
              artist: reciterName(reciter),
              album: 'نور الهداية',
              fileName,
              signal: controller.signal,
              onProgress: setProgress,
            })
        if (streamed) {
          setPhase('done')
          setMessage(`تم حفظ ${fileName} على جهازك.`)
          return
        }
      }

      const merge = () =>
        mergeAyahs({
          reciterId: reciter,
          surah,
          from,
          to,
          title: from === to ? `${surahName} — الآية ${from}` : `${surahName} ${from}-${to}`,
          artist: reciterName(reciter),
          album: 'نور الهداية',
          signal: controller.signal,
          onProgress: setProgress,
        })

      // السورة كاملة: ملف جاهز واحد. لو غير متاح لهذا القارئ، ندمج الآيات.
      let blob: Blob | null = isFullSurah
        ? await downloadFullSurah({
            reciterId: reciter,
            surah,
            signal: controller.signal,
            onProgress: ({ percent, bytes }) =>
              setProgress({ done: 0, total: 0, percent, bytes }),
          })
        : null
      if (!blob) blob = await merge()
      saveBlob(blob, fileName)
      setPhase('done')
      setMessage(`${fileName} · ${formatBytes(blob.size)}`)
    } catch (error) {
      const pickerCancelled = error instanceof DOMException && error.name === 'AbortError'
      if (controller.signal.aborted || pickerCancelled) {
        setPhase('idle')
        setProgress(null)
        setMessage('أُلغي التحميل.')
      } else {
        setPhase('error')
        setMessage(
          error instanceof Error && error.message
            ? `تعذّر إتمام الدمج: ${error.message}`
            : 'تعذّر إتمام الدمج. جرّب مدى أقصر أو تحقّق من الاتصال.',
        )
      }
    } finally {
      abortRef.current = null
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-background/80 p-0 backdrop-blur-sm sm:items-center sm:p-6">
      <button type="button" aria-label="إغلاق" onClick={onClose} className="absolute inset-0 cursor-default" tabIndex={-1} />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative w-full max-w-[30rem] border border-border bg-card px-5 py-6 shadow-raised sm:rounded-xl sm:px-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id={titleId} className="font-display text-lg font-bold">
              تحميل
            </h2>
            <p className="mt-1 text-[13px] text-muted-foreground">
              سورة {surahName} · {toArabicDigits(ayahCount)} آية
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="focus-quiet inline-flex size-9 items-center justify-center rounded-full text-muted-foreground hover:text-foreground"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setFrom(1)
              setTo(ayahCount)
            }}
            className="focus-quiet rounded-full border border-border px-3 py-1.5 text-[12px] text-muted-foreground hover:text-foreground"
          >
            السورة كاملة
          </button>
          <button
            type="button"
            onClick={() => setTo(from)}
            className="focus-quiet rounded-full border border-border px-3 py-1.5 text-[12px] text-muted-foreground hover:text-foreground"
          >
            الآية دي بس
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1.5 text-[12px] text-muted-foreground">
            من
            <input
              type="text"
              inputMode="numeric"
              dir="ltr"
              value={toArabicDigits(from)}
              onChange={(event) => setFrom(clamp(fromArabicDigits(event.target.value.replace(/[^0-9\u0660-\u0669]/g, ''))))}
              className="focus-quiet w-full rounded-md border border-border bg-transparent px-3 py-2 text-center text-sm tabular-nums text-foreground"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-[12px] text-muted-foreground">
            إلى
            <input
              type="text"
              inputMode="numeric"
              dir="ltr"
              value={toArabicDigits(to)}
              onChange={(event) => setTo(clamp(fromArabicDigits(event.target.value.replace(/[^0-9\u0660-\u0669]/g, ''))))}
              className="focus-quiet w-full rounded-md border border-border bg-transparent px-3 py-2 text-center text-sm tabular-nums text-foreground"
            />
          </label>
        </div>

        <label className="mt-4 flex flex-col gap-1.5 text-[12px] text-muted-foreground">
          القارئ
          <select
            value={reciter}
            onChange={(event) => setReciter(event.target.value)}
            className="focus-quiet w-full cursor-pointer rounded-md border border-input bg-transparent px-3 py-2 text-sm text-foreground"
          >
            {RECITERS.map((option) => (
              <option key={option.id} value={option.id} className="bg-card">
                {option.name}
              </option>
            ))}
          </select>
        </label>

        {!available ? (
          <p className="mt-3 text-[12px] text-muted-foreground">ملفات هذا القارئ غير متاحة للتحميل — اختر قارئًا آخر.</p>
        ) : null}

        <div className="mt-6 flex items-center gap-3">
          {phase === 'working' ? (
            <Button variant="secondary" onClick={cancel} className="flex-1">
              إلغاء
            </Button>
          ) : (
            <Button onClick={start} disabled={!available} className="flex-1">
              <Download className="size-4" aria-hidden />
              {phase === 'error'
                ? 'إعادة المحاولة'
                : largeFile
                  ? `تأكيد تحميل ${formatBytes(fullSize ?? 0)}`
                  : 'حمّل صوت واحد'}
            </Button>
          )}
        </div>

        <div aria-live="polite" className="mt-4 min-h-[3.5rem]">
          {phase === 'working' && progress ? (
            <div>
              <Progress value={progress.percent} label="تقدّم التحميل والدمج" />
              <p className="mt-2 flex items-center justify-between text-[12px] text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Loader2 className="size-3 animate-spin" aria-hidden />
                  {toArabicDigits(progress.percent)}%
                </span>
                <span dir="ltr" className="inline-flex items-center gap-1 tabular-nums">
                  {progress.total > 0 ? (
                    <>
                      <span dir="ltr">
                        {toArabicDigits(progress.done)} / {toArabicDigits(progress.total)}
                      </span>
                      <span dir="rtl">آية</span>
                    </>
                  ) : (
                    'السورة كاملة'
                  )}
                  {progress.bytes ? ` · ${formatBytes(progress.bytes)}` : ''}
                </span>
              </p>
            </div>
          ) : null}
          {message ? (
            <p className={cn('text-[12px] leading-6', phase === 'error' ? 'text-destructive' : 'text-muted-foreground')}>
              {message}
            </p>
          ) : null}
          {phase === 'idle' && !message ? (
            <p className="text-[12px] leading-6 text-muted-foreground">
              {fullSize
                ? `«السورة كاملة» بتنزّل ملفًا جاهزًا واحدًا (${formatBytes(fullSize)}). المدى المحدد يُدمج آية بآية.`
                : to - from + 1 > 40
                  ? `مدى طويل: ${toArabicDigits(to - from + 1)} آية — قد يأخذ وقتًا على نت بطيء.`
                  : 'يخرج ملف mp3 واحد بلا فراغات بين الآيات.'}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  )
}
