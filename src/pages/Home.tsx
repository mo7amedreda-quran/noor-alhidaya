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
      <Intro />

      <Container className="mt-10 sm:mt-12 lg:mt-8">
        <SearchBand />
      </Container>

      <Container className="mt-14 sm:mt-16 lg:mt-10">
        <div className="grid items-start gap-10 border-t border-border/60 pt-10 lg:grid-cols-2 lg:gap-12 lg:pt-10">
          <AyahOfDay />
          <TodayAside />
        </div>
      </Container>

      <Container className="mt-16 sm:mt-20 lg:mt-12">
        <HeartState />
      </Container>

      <Container className="mt-16 sm:mt-20 lg:mt-12">
        <SectionsIndex />
      </Container>
    </div>
  )
}
