import { useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'
import { Container } from '@/components/layout/Container'
import { Intro } from '@/components/home/Intro'
import { AyahOfDay } from '@/components/home/AyahOfDay'
import { TodayAside } from '@/components/home/TodayAside'
import { SearchBand } from '@/components/home/SearchBand'
import { CuspedDivider } from '@/components/home/Ornaments'
import { RadioStrip } from '@/components/home/SidePanels'
import { SectionsIndex } from '@/components/home/SectionsIndex'
import { HeartState } from '@/components/home/HeartState'
import { Reveal } from '@/components/home/Reveal'

/**
 * الرئيسية باتجاه «هادئ ومصحفي»: ورقي، خطوط شعرية، فهرس مرقّم، وعمود جانبي واحد.
 * التغيير مقصور على هذه الصفحة — باقي الصفحات على تصميمها الحالي لحد ما يُعتمد الاتجاه.
 * v2: تفاعل وحركة هادئة (ظهور عند التمرير، تغذية بصرية للمس/المرور، زر عودة للأعلى)
 * مع احترام تقليل الحركة، وبلا أي تغيير في المحتوى أو الروابط.
 */
export default function Home() {
  const [showTop, setShowTop] = useState(false)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const root = document.documentElement
    const previous = root.style.scrollBehavior
    if (!reduced) root.style.scrollBehavior = 'smooth'
    const onScroll = () => setShowTop(window.scrollY > 700)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      root.style.scrollBehavior = previous
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  return (
    <div className="home-editorial pb-16">
      <div className="he-hero">
        <span className="he-hero-ornament" aria-hidden="true" />
        {/* v3: قوس محراب كبير ونجمة ثمانية — توقيع بصري للهيرو بلا أي محتوى جديد */}
        <svg className="he-hero-arch" viewBox="0 0 320 420" aria-hidden="true" focusable="false">
          <path d="M24 420 V190 C24 96 84 44 160 12 C236 44 296 96 296 190 V420" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <path d="M48 420 V198 C48 116 98 70 160 42 C222 70 272 116 272 198 V420" fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.6" />
          <path d="M160 108 176 140 210 132 202 166 234 182 202 198 210 232 176 224 160 256 144 224 110 232 118 198 86 182 118 166 110 132 144 140Z" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.85" />
          <circle cx="160" cy="182" r="26" fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.7" />
        </svg>
        <Container>
          {/* سطر تمهيدي + بحث في نفس السطر */}
          <div className="relative grid items-center gap-8 pb-12 pt-12 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-12">
            <div className="he-lead min-w-0">
              <Intro />
            </div>
            <Reveal delay={120}>
              <SearchBand className="w-full" />
            </Reveal>
          </div>
        </Container>
      </div>

      <Container>
        <div className="grid lg:grid-cols-[minmax(0,1fr)_20rem]">
          {/* العمود الرئيسي */}
          <div className="min-w-0 pb-10 pt-10 lg:pe-10">
            <Reveal>
              <AyahOfDay />
            </Reveal>
            <Reveal>
              <div className="he-section-card mt-8">
                <HeartState />
              </div>
            </Reveal>
            <CuspedDivider className="mt-8" />
            <Reveal>
              <div className="pt-6">
                <SectionsIndex />
              </div>
            </Reveal>
            <Reveal>
              <div className="he-section-card mt-8">
                <RadioStrip />
              </div>
            </Reveal>
          </div>

          {/* العمود الجانبي */}
          <div className="he-side pb-10 pt-10 lg:border-s lg:border-[color:var(--he-line)] lg:ps-8">
            <Reveal delay={80}>
              <TodayAside />
            </Reveal>
          </div>
        </div>
      </Container>

      <button
        type="button"
        aria-label="العودة إلى أعلى الصفحة"
        onClick={() =>
          window.scrollTo({
            top: 0,
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
          })
        }
        className={`he-to-top ${showTop ? 'is-shown' : ''}`}
        tabIndex={showTop ? 0 : -1}
        aria-hidden={!showTop}
      >
        <ArrowUp className="size-5" aria-hidden />
      </button>
    </div>
  )
}
