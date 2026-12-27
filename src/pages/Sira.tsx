import { Link } from 'react-router-dom'
import { Container } from '@/components/layout/Container'
import { getHadithIndex } from '@/data/hadith'
import { useAsyncData } from '@/hooks/useAsyncData'
import { toArabicDigits } from '@/lib/arabic'

const KEYS = ['السيرة', 'المغازي', 'الشمائل', 'الهجرة', 'الغزوات', 'الفتوح']

/** السيرة: مدخل إلى أبواب الأحاديث التي تتناول السيرة النبوية، بلا نص مكتوب من عندنا. */
export default function Sira() {
  const { data: index } = useAsyncData(() => getHadithIndex(), [])

  const categories = (index?.categories ?? []).filter((item) =>
    KEYS.some((key) => item.title.includes(key)),
  )

  return (
    <Container>
      <header className="enter max-w-[62ch] pt-12 sm:pt-16">
        <p className="eyebrow">السيرة النبوية</p>
        <h1 className="mt-4 page-title">السيرة</h1>
        <p className="mt-3 text-[15px] leading-8 text-muted-foreground">
          السيرة هنا مدخل إلى أبواب الأحاديث التي تتناول حياته صلى الله عليه وسلم — النص والدرجة
          والمرجع من موسوعة الأحاديث النبوية HadeethEnc.com كما هي، ولسنا نكتب نصًا من عندنا.
        </p>
      </header>

      <section className="mt-10 max-w-[62ch]" aria-labelledby="sira-categories">
        <h2 id="sira-categories" className="eyebrow">
          أبواب السيرة في الأحاديث
        </h2>
        {categories.length ? (
          <ul className="mt-4 flex flex-col">
            {categories.map((item) => (
              <li key={item.id} className="border-b border-border/60">
                <Link
                  to={`/hadith?category=${item.id}`}
                  className="focus-quiet flex min-h-12 items-center justify-between gap-4 py-3 text-[15px] text-foreground hover:text-primary"
                >
                  <span>{item.title}</span>
                  <span className="shrink-0 text-[12px] tabular-nums text-muted-foreground">
                    {toArabicDigits(item.ids.length)} حديثًا
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-muted-foreground">جارٍ التحميل…</p>
        )}
      </section>
    </Container>
  )
}
