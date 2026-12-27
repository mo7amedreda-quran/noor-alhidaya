import { Container } from '@/components/layout/Container'
import { Intro } from '@/components/home/Intro'
import { AyahOfDay } from '@/components/home/AyahOfDay'
import { TodayAside } from '@/components/home/TodayAside'
import { SearchBand } from '@/components/home/SearchBand'
import { CuspedDivider } from '@/components/home/Ornaments'
import { RadioStrip } from '@/components/home/SidePanels'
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
        <div className="grid items-end gap-6 pb-7 pt-10 sm:pt-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-10">
          <div className="he-lead min-w-0">
            <Intro />
          </div>
          <SearchBand className="w-full" />
        </div>
      </Container>

      <Container>
        <div className="grid border-t border-[color:var(--he-line-2)] lg:grid-cols-[minmax(0,1fr)_20rem]">
          {/* العمود الرئيسي */}
          <div className="min-w-0 pb-10 pt-8 lg:pe-10">
            <AyahOfDay />
            <CuspedDivider className="mt-7" />
            <div className="pt-6">
              <HeartState />
            </div>
            <CuspedDivider className="mt-5" />
            <div className="pt-5">
              <SectionsIndex />
            </div>
            <CuspedDivider className="mt-4" />
            <div className="pt-2">
              <RadioStrip />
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
