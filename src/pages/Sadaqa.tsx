import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BookOpen, Heart, MoonStar } from 'lucide-react'
import { Container } from '@/components/layout/Container'
import { getHadithChunk, getHadithSearchIndex, type HadithItem } from '@/data/hadith'
import { useAsyncData } from '@/hooks/useAsyncData'
import { stripStandaloneMarks } from '@/lib/quran-text'
import { Button } from '@/components/ui/button'
import { fromArabicDigits, localizeDigits, toArabicDigits } from '@/lib/arabic'
import { useKhatma } from '@/lib/khatma'
import { useStoredValue } from '@/lib/storage'
import { useWird } from '@/lib/wird'

interface SadaqaEntry {
  name: string
  relation?: string
  perDay?: number
  createdAt: number
}

/**
 * صدقة على روح — الاسم يُحفظ على الجهاز، والصفحة تعرض تقدّمًا حقيقيًا
 * من خطة الختمة والوِرد والأذكار (لا أرقام مُختلقة).
 */
export default function Sadaqa() {
  const navigate = useNavigate()
  const [entries, setEntries] = useStoredValue<SadaqaEntry[]>('noor:sadaqa-entries', [])
  const [name, setName] = useState('')
  const [relation, setRelation] = useState('')
  const [perDay, setPerDay] = useState('')
  const [error, setError] = useState<string | null>(null)
  const { plan, progress, remainingUnits } = useKhatma()
  const wird = useWird()

  // حديث موثّق عن الصدقة الجارية — من بيانات HadeethEnc المحلية بدرجته ومرجعه
  const { data: hadith } = useAsyncData<HadithItem | null>(async () => {
    const index = await getHadithSearchIndex()
    const entry = index.find((item) => item.i === '65566')
    if (!entry) return null
    const chunk = await getHadithChunk(`${entry.c}.json`)
    return chunk.find((item) => item.id === '65566') ?? null
  }, [])

  const submit = () => {
    const trimmed = name.trim()
    if (!trimmed) {
      setError('اكتب الاسم أولًا — الاسم إلزامي.')
      return
    }
    setError(null)
    // الحقل يقبل الأرقام العربية-الهندية كمان (٤)، وبيتجاهل أي حروف
    const amount = Number(fromArabicDigits(perDay).replace(/[^0-9.]/g, ''))
    const entry: SadaqaEntry = {
      name: trimmed,
      relation: relation.trim() || undefined,
      perDay: Number.isFinite(amount) && amount > 0 ? amount : undefined,
      createdAt: Date.now(),
    }
    // نفس الاسم يُحدَّث مكانه بدل ما يتكرر ويضيع الإهداء القديم
    const rest = entries.filter((item) => item.name.trim() !== trimmed)
    setEntries([entry, ...rest].slice(0, 12))
    setName('')
    setRelation('')
    setPerDay('')
    navigate('/quran/1')
  }

  const current = entries[0]

  return (
    <Container>
      <header className="enter max-w-[62ch] pt-12 sm:pt-16">
        <p className="eyebrow">إهداء ثواب القراءة</p>
        <h1 className="mt-4 page-title">إهداء ثواب القراءة</h1>
        <p className="mt-3 text-[13px] leading-7 text-muted-foreground">
          خصّص قراءتك اليومية إهداءً لشخص عزيز، واحتفظ باسمه وسجلّ قراءاتك في مكان واحد.
        </p>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <form
          noValidate
          className="flex max-w-[36rem] flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault()
            submit()
          }}
        >
          <div>
            <label htmlFor="sadaqa-name" className="eyebrow">
              الاسم (مطلوب) <span className="text-gold">*</span>
            </label>
            <input
              id="sadaqa-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              aria-required="true"
              aria-invalid={Boolean(error)}
              aria-describedby="sadaqa-help sadaqa-error"
              placeholder="اسم الوالد أو الوالدة"
              className="focus-quiet mt-2 w-full rounded-lg border border-input bg-card/40 px-4 py-2.5 text-[15px]"
            />
          </div>
          <div>
            <label htmlFor="sadaqa-relation" className="eyebrow">
              صلة القرابة (اختياري)
            </label>
            <input
              id="sadaqa-relation"
              value={relation}
              onChange={(event) => setRelation(event.target.value)}
              aria-describedby="sadaqa-help"
              placeholder="مثال: أبي، أمي، جدي"
              className="focus-quiet mt-2 w-full rounded-lg border border-input bg-card/40 px-4 py-2.5 text-[15px]"
            />
          </div>
          <div>
            <label htmlFor="sadaqa-perday" className="eyebrow">
              مقدار القراءة اليومي — عدد الأجزاء (اختياري)
            </label>
            <input
              id="sadaqa-perday"
              value={perDay}
              onChange={(event) => setPerDay(event.target.value)}
              inputMode="numeric"
              aria-describedby="sadaqa-help"
              placeholder="مثال: ٢ (عدد الأجزاء في اليوم)"
              className="focus-quiet mt-2 w-full rounded-lg border border-input bg-card/40 px-4 py-2.5 text-[15px]"
            />
          </div>
          {error ? (
            <p id="sadaqa-error" role="alert" className="text-[12px] leading-6 text-destructive">
              {error}
            </p>
          ) : null}
          <p id="sadaqa-help" className="text-[12px] leading-6 text-muted-foreground">
            الاسم يُحفظ على جهازك فقط، ولا يُرسل إلى أي مكان.
          </p>
          <Button type="submit" className="w-fit">
            احفظ وابدأ القراءة
          </Button>
        </form>

        <aside className="flex flex-col gap-4">
          <div className="surface p-5">
            <p className="eyebrow">الإهداء الحالي</p>
            {current ? (
              <>
                <p className="mt-2 text-[15px] text-foreground">
                  {current.name}
                  {current.relation ? <span className="text-muted-foreground"> ({current.relation})</span> : null}
                  {current.perDay ? (
                    <span className="text-muted-foreground"> · {toArabicDigits(current.perDay)} جزء يوميًا</span>
                  ) : null}
                </p>
                <div className="mt-4 flex flex-col gap-2 text-[13px] text-muted-foreground">
                  <span className="inline-flex items-center gap-2">
                    <BookOpen className="size-4" aria-hidden />
                    الختمة: {plan ? `${toArabicDigits(Math.round(progress))}٪ · باقي ${toArabicDigits(remainingUnits)}` : 'لم تبدأ'}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <MoonStar className="size-4" aria-hidden />
                    وِرد اليوم: {toArabicDigits(wird.todayCount)} آية
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap gap-3 text-xs">
                  <Link to="/khatma" className="focus-quiet text-primary underline underline-offset-4">
                    خطة الختمة
                  </Link>
                  <Link to="/adhkar" className="focus-quiet text-primary underline underline-offset-4">
                    الأذكار
                  </Link>
                </div>
              </>
            ) : (
              <p className="mt-2 text-[13px] leading-6 text-muted-foreground">
                ابدأ بإضافة اسم من النموذج، وهتلاقي هنا الختمة والوِرد المرتبطين بالإهداء.
              </p>
            )}
          </div>

          {/* سجلّ الإهداءات يظهر لما يكون فيه سجل؛ حالة الفراغ واحدة في «الإهداء الحالي» */}
          <div className={entries.length ? 'surface p-5' : 'hidden'} aria-hidden={entries.length ? undefined : true}>
            <p className="eyebrow">سجلّ الإهداءات</p>
            {entries.length ? (
              <ul className="mt-3 flex flex-col gap-2 text-[13px]">
                {entries.map((entry) => (
                  <li key={entry.createdAt} className="flex items-center justify-between gap-2 border-b border-border/50 pb-2 last:border-0">
                    <span className="text-foreground">
                      {entry.name}
                      {entry.relation ? <span className="text-muted-foreground"> ({entry.relation})</span> : null}
                      {entry.perDay ? (
                        <span className="text-muted-foreground"> · {toArabicDigits(entry.perDay)} جزء يوميًا</span>
                      ) : null}
                    </span>
                    <span className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setName(entry.name)
                          setRelation(entry.relation ?? '')
                          setPerDay(entry.perDay ? String(entry.perDay) : '')
                          setEntries(entries.filter((item) => item.createdAt !== entry.createdAt))
                        }}
                        className="focus-quiet text-[11px] text-primary hover:underline"
                      >
                        تعديل
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm('إزالة هذا الإهداء؟')) {
                            setEntries(entries.filter((item) => item.createdAt !== entry.createdAt))
                          }
                        }}
                        className="focus-quiet text-[11px] text-muted-foreground hover:text-destructive"
                      >
                        إزالة
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          {hadith ? (
            <div className="surface p-5">
              <p className="eyebrow">من السنة</p>
              <p className="mt-2 text-[14px] leading-8 text-foreground/90">
                {localizeDigits(stripStandaloneMarks(hadith.text))}
              </p>
              <p className="mt-2 text-[11px] leading-5 text-muted-foreground">
                {hadith.grade ? <span className="text-foreground/80">{hadith.grade}</span> : null}
                {hadith.reference ? (
                  <>
                    {hadith.grade ? <span className="mx-1.5 text-border">·</span> : null}
                    {localizeDigits(hadith.reference.split('\n')[0])}
                  </>
                ) : null}
              </p>
              <Link
                to="/hadith"
                className="focus-quiet mt-2 inline-flex min-h-11 items-center text-[12px] text-primary underline underline-offset-4"
              >
                الحديث في قسم الأحاديث
              </Link>
            </div>
          ) : null}

          <p className="inline-flex items-start gap-2 text-[11px] leading-5 text-muted-foreground">
            <Heart className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            الإهداء نيّة شخصية؛ الأجر عند الله، والموقع يحفظ الاسم والتقدّم على جهازك فقط.
          </p>
        </aside>
      </div>
    </Container>
  )
}
