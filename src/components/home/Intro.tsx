import { PrimaryCta } from './PrimaryCta'

export function Intro() {
  return (
    <div>
      <div className="enter">
        <h1 className="mt-5 max-w-[24ch] text-[1.9rem] leading-[1.5] sm:text-[2.5rem] sm:leading-[1.45]">
          القرآن وتفسيره وأذكاره، في مكان هادئ
        </h1>
        <p className="he-lead-sub">
          اقرأ القرآن الكريم من المصحف كاملًا، وتابع التفسير والأذكار اليومية،
          واستمع إلى الإذاعة والتلاوات.
        </p>
        <PrimaryCta />
      </div>
    </div>
  )
}
