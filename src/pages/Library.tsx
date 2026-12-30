import { Container } from '@/components/layout/Container'
import { Link } from 'react-router-dom'
import { getHadithIndex } from '@/data/hadith'
import { useAsyncData } from '@/hooks/useAsyncData'
import { toArabicDigits } from '@/lib/arabic'
import { cn } from '@/lib/utils'

/**
 * المكتبة — فهرس لما هو موجود فعلًا في الموقع ومُسند إلى مصدره، لا وعودًا بكتب.
 * كل بطاقة تفتح القسم الحقيقي الذي يحوي المحتوى.
 */
const SECTIONS = [
  {
    id: 'mushaf',
    title: 'المصحف',
    to: '/quran',
    source: 'نص المصحف بالرسم العثماني — مشروع تنزيل Tanzil.net',
    detail: '١١٤ سورة، مع الفهرس والمصحف بالصفحات.',
  },
  {
    id: 'tafsir',
    title: 'التفسير',
    to: '/tafsir',
    source: 'تفسير الميسر — مجمع الملك فهد لطباعة المصحف الشريف عبر QuranEnc.com (V1.0.1)',
    detail: 'تفسير كل آية من سور المصحف الـ١١٤.',
  },
  {
    id: 'hadith',
    title: 'الأحاديث',
    to: '/hadith?category=2',
    source: 'HadeethEnc.com — الموسوعة الحديثية',
    detail: 'أحاديث علوم الحديث ومصطلحه، بأبوابها ودرجاتها وشروحها.',
  },
  {
    id: 'sira',
    title: 'السيرة',
    to: '/hadith?category=7',
    source: 'قسم «السيرة والتاريخ» في HadeethEnc',
    detail: 'أحاديث السيرة والشمائل والتاريخ من المصدر نفسه.',
  },
  {
    id: 'fiqh',
    title: 'الفقه والعبادات',
    to: '/hadith?category=4',
    source: 'قسم «الفقه وأصوله» في HadeethEnc',
    detail: 'أحاديث الأحكام والعبادات.',
  },
  {
    id: 'adhkar',
    title: 'الأذكار',
    to: '/adhkar',
    source: 'حصن المسلم — سعيد بن علي بن وهف القحطاني',
    detail: 'أذكار الصباح والمساء والصلاة والنوم والأدعية.',
  },
]

export default function Library() {
  const { data: index } = useAsyncData(() => getHadithIndex(), [])
  const hadithTotal = index?.chunks.reduce((sum, chunk) => sum + chunk.ids.length, 0) ?? 0

  // العدّ من قسم المصدر نفسه، لا من بحث في العناوين
  const SECTION_CATEGORY: Record<string, string> = { hadith: '2', sira: '7', fiqh: '4' }

  const count = (id: string) => {
    if (id === 'mushaf') return '١١٤ سورة'
    if (id === 'tafsir') return '١١٤ سورة'
    if (id === 'adhkar') return '١٥٣ موضعًا'
    if (id === 'hadith') return `${toArabicDigits(hadithTotal)} حديثًا`
    if (!index) return ''
    const categoryId = SECTION_CATEGORY[id]
    const category = categoryId ? index.categories.find((item) => item.id === categoryId) : undefined
    return category ? `${toArabicDigits(category.count)} حديثًا` : `${toArabicDigits(hadithTotal)} حديثًا`
  }

  return (
    <Container>
      <header className="enter max-w-[62ch] pt-12 sm:pt-16">
        <p className="eyebrow">قائمة القراءة</p>
        <h1 className="mt-4 page-title">المكتبة</h1>
        <p className="mt-3 text-[13px] leading-7 text-muted-foreground">
          أقسام المحتوى المتاح على الموقع الآن، وكل قسم مفتوح ومُسند إلى مصدره.
          {index ? ` الأحاديث وحدها: ${toArabicDigits(hadithTotal)} حديثًا فريدًا في ${toArabicDigits(index.categories.length)} بابًا، وأعداد البطاقات منها.` : ''}
        </p>
      </header>

      <ul className="mt-8 grid gap-3 sm:grid-cols-2">
        {SECTIONS.map((section) => (
          <li key={section.id}>
            <Link to={section.to} className={cn('surface focus-quiet block h-full p-5')}>
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-display text-[17px] font-bold">{section.title}</h2>
                <span className="text-[11px] text-muted-foreground">
          {section.id !== 'hadith' && SECTION_CATEGORY[section.id] ? `منها ${count(section.id)}` : count(section.id)}
        </span>
              </div>
              <p className="mt-2 text-[13px] leading-6 text-muted-foreground">{section.detail}</p>
              <p className="mt-3 text-[11px] leading-5 text-gold">{section.source}</p>
            </Link>
          </li>
        ))}
      </ul>

      <p className="mt-8 max-w-[62ch] text-[12px] leading-6 text-muted-foreground">
        لا نضيف كتابًا أو نبذة بلا مصدر معتمد وترخيص يسمح بإعادة النشر. كل ما هنا موجود فعلًا في الموقع
        ويمكنك فتحه الآن.
      </p>
    </Container>
  )
}
