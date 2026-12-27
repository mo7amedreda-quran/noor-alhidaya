import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getAdhkar } from '@/data/adhkar'
import { getHadith } from '@/data/hadith'
import { getAyahOfDay, getSurahList } from '@/data/quran'
import { getTafsirForAyah } from '@/data/tafsir'
import { RADIO_STATIONS } from '@/data/radio'
import { RECITERS } from '@/data/reciters'
import { useAsyncData } from '@/hooks/useAsyncData'
import { toArabicDigits } from '@/lib/arabic'

interface CardProps {
  index: number
  title: string
  to?: string
  linkLabel?: string
  planned?: boolean
  preview: ReactNode
}

function SectionCard({ index, title, to, planned, preview }: CardProps) {
  const inner = (
    <div className="surface flex items-center justify-between gap-3 p-5">
      <div className="flex items-baseline gap-2.5">
        <span className="he-num font-display text-[11px] text-muted-foreground">
          {toArabicDigits(String(index).padStart(2, '0'))}
        </span>
        <span>
          <h3 className="text-[17px] font-bold">{title}</h3>
          <span className="he-desc block text-[13px] text-muted-foreground">{preview}</span>
        </span>
      </div>
      {planned ? (
        <span className="text-[11px] text-muted-foreground">قريبًا</span>
      ) : (
        <ArrowLeft className="size-4 text-muted-foreground/60" aria-hidden />
      )}
    </div>
  )
  return to && !planned ? (
    <Link to={to} className="focus-quiet block hover:border-gold/40">
      {inner}
    </Link>
  ) : (
    inner
  )
}

function Dot() {
  return <span className="mx-2 inline-block size-1 rounded-full bg-gold/50 align-middle" aria-hidden />
}

export function SectionsIndex() {
  const surahs = useAsyncData(() => getSurahList(), [])
  const adhkar = useAsyncData(() => getAdhkar(), [])
  const hadith = useAsyncData(() => getHadith(), [])
  const tafsir = useAsyncData(async () => {
    const today = await getAyahOfDay()
    if (!today) return null
    const text = await getTafsirForAyah(today.surah.number, today.ayah.n)
    if (!text) return null
    return { surah: today.surah.nameClean, ayah: today.ayah.n, text }
  }, [])

  const totalAyahs = surahs.data?.reduce((sum, surah) => sum + surah.numberOfAyahs, 0) ?? 0
  const featuredSurahs = surahs.data?.filter((surah) => [1, 2, 18, 36].includes(surah.number)) ?? []

  return (
    <section aria-labelledby="sections-title">
      <div className="flex items-center gap-4">
        <h2 id="sections-title" className="eyebrow">
          أقسام المنصة
        </h2>
        <div className="rule-gold flex-1" aria-hidden />
      </div>

      <div className="he-index mt-6">
        <SectionCard
          index={1}
          title="المصحف"
          to="/quran"
          linkLabel="افتح المصحف"
          preview={
            <div>
              <p className="text-sm leading-8 text-muted-foreground">
                {featuredSurahs.length
                  ? featuredSurahs.map((surah, position) => (
                      <span key={surah.number}>
                        {position > 0 ? <Dot /> : null}
                        <span className="text-foreground/90">{surah.nameClean}</span>{' '}
                        {toArabicDigits(surah.numberOfAyahs)}
                      </span>
                    ))
                  : '...'}
              </p>
              <p className="mt-3 text-xs leading-6 text-muted-foreground">
                {totalAyahs ? `${toArabicDigits(totalAyahs)} آية في ${toArabicDigits(surahs.data?.length ?? 0)} سورة` : ''}
                {totalAyahs ? <Dot /> : null}
                {toArabicDigits(RECITERS.length)} قرّاء
              </p>
            </div>
          }
        />

        <SectionCard
          index={2}
          title="التفسير"
          to="/tafsir"
          linkLabel="التفسير"
          preview={
            tafsir.data ? (
              <figure className="border-s border-gold/25 ps-5">
                <blockquote className="line-clamp-3 text-sm leading-8 text-foreground/85 text-pretty">
                  {tafsir.data.text}
                </blockquote>
                <figcaption className="mt-3 text-[11px] text-muted-foreground">
                  تفسير الميسر — سورة {tafsir.data.surah}، الآية {toArabicDigits(tafsir.data.ayah)}
                </figcaption>
              </figure>
            ) : (
              <p role="status" aria-live="polite" className="text-xs text-muted-foreground">{tafsir.error ? 'تعذّر تحميل التفسير.' : 'جارٍ التحميل…'}</p>
            )
          }
        />

        <SectionCard
          index={3}
          title="الأذكار والأدعية"
          to="/adhkar"
          linkLabel="الأذكار"
          preview={
            <div>
              <p className="text-sm leading-8 text-muted-foreground">
                {(adhkar.data?.categories ?? []).map((category, position) => (
                  <span key={category.id}>
                    {position > 0 ? <Dot /> : null}
                    <span className="text-foreground/90">{category.title}</span>{' '}
                    {toArabicDigits(category.items.length)}
                  </span>
                ))}
                {adhkar.loading ? <span role="status" aria-live="polite">جارٍ التحميل…</span> : null}
              </p>
            </div>
          }
        />

        <SectionCard
          index={4}
          title="إذاعة القرآن"
          to="/radio"
          linkLabel="الإذاعة"
          preview={
            <div>
              <p className="text-sm leading-8 text-muted-foreground">
                {RADIO_STATIONS.map((station, position) => (
                  <span key={station.id}>
                    {position > 0 ? <Dot /> : null}
                    {station.name}
                  </span>
                ))}
              </p>
            </div>
          }
        />

        <SectionCard
          index={5}
          title="الأحاديث"
          to="/hadith"
          linkLabel="الأحاديث"
          preview={
            <p>
              <span className="text-foreground/90">{toArabicDigits(hadith.data?.categories.reduce((sum, item) => sum + item.items.length, 0) ?? 0)}</span>{' '}
              حديثًا في {toArabicDigits(hadith.data?.categories.length ?? 0)} أبواب
            </p>
          }
        />

        <SectionCard
          index={6}
          title="المكتبة"
          to="/library"
          preview={<span className="text-[12px]">فهرس أقسام المحتوى ومصادرها</span>}
        />
      </div>
    </section>
  )
}
