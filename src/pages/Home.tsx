import { Container } from '@/components/layout/Container'
import { Intro } from '@/components/home/Intro'
import { AyahOfDay } from '@/components/home/AyahOfDay'
import { TodayAside } from '@/components/home/TodayAside'
import { SearchBand } from '@/components/home/SearchBand'
import { SectionsIndex } from '@/components/home/SectionsIndex'
import { HeartState } from '@/components/home/HeartState'

/**
 * الرئيسية باتجاه «هادئ ومصحفي»: ورقي، خطوط شعرية، فهرس مرقّم، وعمود جانبي واحد.
 * التغيير مقصور على هذه الصفحة — باقي الصفحات على تصميمها الحالي لحد ما يُعتمد الاتجاه.
 */
export default function Home() {
  return (
    <div className="home-editorial pb-16">
      <Container>
        {/* سطر تمهيدي + بحث في نفس السطر */}
        <div className="flex flex-wrap items-end justify-between gap-8 pb-6 pt-10 sm:pt-12">
          <div className="he-lead flex-1">
            <Intro />
          </div>
          <SearchBand className="min-w-[280px] flex-1 sm:max-w-[24rem]" />
        </div>
      </Container>

      <Container>
        <div className="grid border-t border-[color:var(--he-line-2)] lg:grid-cols-[minmax(0,1fr)_20rem]">
          {/* العمود الرئيسي */}
          <div className="min-w-0 pb-10 pt-8 lg:pe-10">
            <AyahOfDay />
            <div className="mt-10 border-t border-[color:var(--he-line)] pt-8">
              <HeartState />
            </div>
            <div className="mt-10 border-t border-[color:var(--he-line)] pt-8">
              <SectionsIndex />
            </div>
          </div>

          {/* العمود الجانبي */}
          <div className="he-side border-[color:var(--he-line)] pb-10 pt-8 lg:border-s lg:ps-8">
            <TodayAside />
          </div>
        </div>
      </Container>
    </div>
  )
}
