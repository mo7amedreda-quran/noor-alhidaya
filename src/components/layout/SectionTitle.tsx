import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface SectionTitleProps {
  title: string
  eyebrow?: string
  description?: string
  action?: ReactNode
  className?: string
  id?: string
}

export function SectionTitle({ title, eyebrow, description, action, className, id }: SectionTitleProps) {
  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
          <h2 id={id} className="text-xl font-bold sm:text-2xl">
            {title}
          </h2>
        </div>
        {action}
      </div>
      {description ? (
        <p className="max-w-[62ch] text-[15px] leading-8 text-muted-foreground text-pretty">{description}</p>
      ) : null}
    </div>
  )
}
