import { Container } from '@/components/layout/Container'
import { PrimaryCta } from './PrimaryCta'

export function Intro() {
  return (
    <Container>
      <div className="enter pt-12 sm:pt-16 lg:pt-10">
        <h1 className="mt-5 max-w-[24ch] text-[1.9rem] leading-[1.5] sm:text-[2.5rem] sm:leading-[1.45]">
          القرآن وتفسيره وأذكاره، في مكان هادئ
        </h1>
        <PrimaryCta />
      </div>
    </Container>
  )
}
