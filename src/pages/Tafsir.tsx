import { useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Bookmark, BookmarkCheck, Check } from 'lucide-react'
import { Container } from '@/components/layout/Container'
import { Progress } from '@/components/ui/progress'
import { getSurah, getSurahList } from '@/data/quran'
import { TAFSIR_SOURCES, getTafsirSurahText } from '@/data/tafsir-sources'
import { TafsirSourceTabs } from '@/components/quran/TafsirSourceTabs'
import { MUYASSAR_CREDIT } from '@/data/sources'
import { useAsyncData } from '@/hooks/useAsyncData'
import { localizeDigits, toArabicDigits } from '@/lib/arabic'
import { hideEditorialMarks, stripStandaloneMarks } from '@/lib/quran-text'
import { useStoredValue } from '@/lib/storage'
import { cn } from '@/lib/utils'

export default function Tafsir() {
  const { surah: surahParam } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  // اللينك المباشر /tafsir/18 يقرأ رقم السورة من المسار، والروابط القديمة ?surah=18 لسه تعمل
  const surahNumber = Math.min(114, Math.max(1, Number(surahParam ?? searchParams.get('surah')) || 1))
  const [done, setDone] = useStoredValue<number[]>('noor:tafsir-done', [])
  const [reflection, setReflection] = useStoredValue<Record<string, string>>('noor:tafsir-notes', {})
  const [openNote, setOpenNote] = useState<number | null>(null)

  const { data: list } = useAsyncData(() => getSurahList(), [])
  const { data: surah } = useAsyncData(() => getSurah(surahNumber), [surahNumber])
  const [source, setSource] = useStoredValue<string>('noor:tafsir-source', 'muyassar')
  const { data: tafsir, loading } = useAsyncData(() => getTafsirSurahText(source, surahNumber), [source, surahNumber])

  const meta = list?.find((item) => item.number === surahNumber)
  const doneForSurah = useMemo(
    () => done.filter((id) => Math.floor(id / 1000) === surahNumber).map((id) => id % 1000),
    [done, surahNumber],
  )
  const progress = surah ? (doneForSurah.length / surah.ayahs.length) * 100 : 0

  const toggleDone = (ayah: number) => {
    const id = surahNumber * 1000 + ayah
    setDone(done.includes(id) ? done.filter((item) => item !== id) : [...done, id])
  }

  return (
    <Container>
      <header className="enter max-w-[62ch] pt-12 sm:pt-16">
        <p className="eyebrow">التفسير</p>
        <h1 className="mt-4 page-title">
          {TAFSIR_SOURCES.find((item) => item.id === source)?.name ?? 'التفسير'}
        </h1>
        <p className="mt-3 text-[15px] text-muted-foreground">سورة {meta?.nameClean ?? '…'}</p>
      </header>

      <TafsirSourceTabs value={source} onChange={setSource} className="mt-6" />

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <label className="sr-only" htmlFor="surah-select">
          السورة
        </label>
        <select
          id="surah-select"
          value={surahNumber}
          onChange={(event) => navigate(`/tafsir/${event.target.value}`)}
          className="focus-quiet rounded-md border border-input bg-transparent px-3 py-2 text-sm"
        >
          {(list ?? []).map((item) => (
            <option key={item.number} value={item.number} className="bg-card">
              {toArabicDigits(item.number)}. {item.nameClean}
            </option>
          ))}
        </select>
        <div className="ms-auto flex min-w-[10rem] flex-1 items-center gap-3">
          <Progress value={progress} label="تقدّم السورة" className="flex-1" />
          <span className="text-xs text-muted-foreground">
            {surah ? `${toArabicDigits(doneForSurah.length)} من ${toArabicDigits(surah.ayahs.length)}` : '—'}
          </span>
        </div>
      </div>

      {loading ? (
        <p role="status" aria-live="polite" className="mt-10 text-sm text-muted-foreground">
          جارٍ تحميل التفسير…
        </p>
      ) : (
        <ol className="mt-8 flex flex-col">
          {surah?.ayahs.map((ayah) => {
            const entry = tafsir ? { text: tafsir[ayah.n] ?? '' } : undefined
            const text = entry?.text ?? 'لا يوجد تفسير لهذه الآية في المصدر.'
            const footnotes = ''
            const isDone = doneForSurah.includes(ayah.n)
            const noteKey = `${surahNumber}:${ayah.n}`
            return (
              <li key={ayah.n} className={cn('border-b border-border/60 py-7', isDone && 'opacity-70')}>
                <div className="flex items-baseline justify-between gap-4">
                  <p className="ayah-text-sm text-start text-foreground">{stripStandaloneMarks(ayah.text)}</p>
                  <span className="shrink-0 font-display text-xs text-muted-foreground">
                    {toArabicDigits(ayah.n)}
                  </span>
                </div>
                <p className="mt-3 max-w-[62ch] text-[15px] leading-8 text-foreground/80 text-pretty">{hideEditorialMarks(text)}</p>
                {footnotes ? (
                  <p className="mt-2 border-s-2 border-gold/40 ps-3 text-[12px] leading-6 text-muted-foreground">
                    {localizeDigits(footnotes)}
                  </p>
                ) : null}
                <p className="mt-1 text-[11px] leading-5 text-muted-foreground">{MUYASSAR_CREDIT}</p>

                <div className="mt-4 flex flex-wrap items-center gap-4 text-xs">
                  <button
                    type="button"
                    onClick={() => toggleDone(ayah.n)}
                    aria-pressed={isDone}
                    className={cn(
                      'focus-quiet inline-flex items-center gap-1.5',
                      isDone ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    <Check className="size-3.5" aria-hidden />
                    {isDone ? 'تمّت' : 'تمّت قراءتها'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpenNote(openNote === ayah.n ? null : ayah.n)}
                    aria-expanded={openNote === ayah.n}
                    className="focus-quiet inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground"
                  >
                    {reflection[noteKey] ? <BookmarkCheck className="size-3.5" aria-hidden /> : <Bookmark className="size-3.5" aria-hidden />}
                    وقفة تدبّر
                  </button>
                </div>

                {openNote === ayah.n ? (
                  <div className="mt-3">
                    <textarea
                      value={reflection[noteKey] ?? ''}
                      onChange={(event) => setReflection({ ...reflection, [noteKey]: event.target.value })}
                      rows={3}
                      aria-label={`وقفة تدبّر مع الآية ${ayah.n}`}
                      className="focus-quiet mt-2 w-full resize-y rounded-lg border border-border bg-card/60 p-3 text-sm leading-7"
                    />
                  </div>
                ) : null}
              </li>
            )
          })}
        </ol>
      )}
    </Container>
  )
}
