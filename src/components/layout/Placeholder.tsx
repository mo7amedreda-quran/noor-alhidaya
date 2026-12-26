import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Container } from './Container'

interface PlaceholderProps {
  title: string
  description: string
  eyebrow?: string
  items?: string[]
  note?: string
  action?: ReactNode
}

/**
 * غلاف الصفحات التي لم تُبنَ بعد. البوتات تستبدل محتواه دون تغيير المسار.
 * data-placeholder موجود ليتعرّف عليه الاختبار الآلي.
 */
export function Placeholder({ title, description, eyebrow, items, note, action }: PlaceholderProps) {
  return (
    <Container>
      <div data-placeholder className="max-w-[62ch] py-16 sm:py-24">
        {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
        <h1 className="mt-4 text-2xl font-bold sm:text-[2rem]">{title}</h1>
        <p className="mt-4 text-[15px] leading-8 text-muted-foreground text-pretty">{description}</p>
        <div className="rule-gold my-10 w-24" aria-hidden />
        {items?.length ? (
          <ul className="flex flex-col gap-3">
            {items.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm leading-7 text-muted-foreground">
                <span className="mt-3 size-1 shrink-0 rounded-full bg-gold/70" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        ) : null}
        {note ? (
          <p className="mt-10 border-s-2 border-gold/40 ps-4 text-xs leading-6 text-muted-foreground">{note}</p>
        ) : null}
        <div className="mt-12 flex flex-wrap items-center gap-6">
          <Link to="/" className="focus-quiet text-sm text-primary underline decoration-primary/30 underline-offset-4">
            العودة إلى الرئيسية
          </Link>
          {action}
        </div>
      </div>
    </Container>
  )
}
