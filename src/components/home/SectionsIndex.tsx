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
  /** وصف سطر واحد يُعرض تحت العنوان — نص صريح من بيانات الموقع */
  desc: string
  to?: string
  linkLabel?: string
  planned?: boolean
  preview?: ReactNode
}

function SectionCard({ index, title, desc, to, planned }: CardProps) {
  const inner = (
    <div className="surface items-center">
      <span className="he-num font-display text-[11px] text-muted-foreground">
        {toArabicDigits(String(index).padStart(2, '0'))}
      </span>
      <div className="min-w-0">
        <h3 className="text-[17px] font-bold">{title}</h3>
        <p className="he-desc text-[13px] text-muted-foreground">{desc}</p>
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
          desc={featuredSurahs.length ? `١١٤ سورة · ${toArabicDigits(totalAyahs || 6236)} آية` : '١١٤ سورة كاملة بالرسم العثماني'}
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
          desc={'تفسير الميسر لكل آية، مع السعدي وابن كثير'}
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
          desc={`${toArabicDigits(adhkar.data?.categories.length ?? 0)} أقسام · ${toArabicDigits(adhkar.data?.categories.reduce((sum, item) => sum + item.items.length, 0) ?? 0)} موضعًا`}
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
          desc={`${toArabicDigits(RADIO_STATIONS.length)} محطة بث مباشر قرآن وتلاوة`}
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
          desc={`${toArabicDigits(hadith.data?.categories.reduce((sum, item) => sum + item.items.length, 0) ?? 0)} حديثًا في ${toArabicDigits(hadith.data?.categories.length ?? 0)} بابًا`}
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
          desc={'فهرس أقسام المحتوى ومصادرها'}
          to="/library"
          preview={<span className="text-[12px]">فهرس أقسام المحتوى ومصادرها</span>}
        />
      </div>
    </section>
  )
}
