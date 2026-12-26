import { Container } from '@/components/layout/Container'
import { Intro } from '@/components/home/Intro'
import { AyahOfDay } from '@/components/home/AyahOfDay'
import { TodayAside } from '@/components/home/TodayAside'
import { SearchBand } from '@/components/home/SearchBand'
import { SectionsIndex } from '@/components/home/SectionsIndex'
import { HeartState } from '@/components/home/HeartState'

export default function Home() {
  return (
    <div className="pb-6">
      <Container>
        <div className="grid gap-10 pt-12 sm:pt-16 lg:grid-cols-2 lg:items-center lg:gap-16 lg:pt-12">
          <Intro />
          <AyahOfDay />
        </div>
      </Container>

      <Container className="mt-10 sm:mt-12 lg:mt-10">
        <SearchBand />
      </Container>

      <Container className="mt-12 sm:mt-14 lg:mt-10">
        <div className="grid items-start gap-10 border-t border-border/60 pt-10 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] lg:gap-14">
          <TodayAside />
          <HeartState />
        </div>
      </Container>

      <Container className="mt-16 sm:mt-20 lg:mt-12">
        <SectionsIndex />
      </Container>
    </div>
  )
}
