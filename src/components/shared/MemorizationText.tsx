import { useEffect, useMemo, useState } from 'react'
import { cn } from '@/lib/utils'

interface MemorizationTextProps {
  text: string
  className?: string
  /** عند التفعيل يُخفى النص تدريجيًا، والضغط على الكلمة يكشفها وتبقى ظاهرة */
  enabled: boolean
}

/**
 * وضع الحفظ: إخفاء تدريجي من آخر الآية، والضغط على الكلمة المخفية يكشفها
 * وتبقى ظاهرة حتى ينتقل الزائر إلى آية أخرى.
 */
export function MemorizationText({ text, className, enabled }: MemorizationTextProps) {
  const words = useMemo(() => text.split(/\s+/), [text])
  const [hiddenFrom, setHiddenFrom] = useState(words.length)
  const [revealed, setRevealed] = useState<Set<number>>(new Set())

  useEffect(() => {
    setHiddenFrom(words.length)
    setRevealed(new Set())
  }, [words, enabled])

  if (!enabled) return <p className={className}>{text}</p>

  const step = Math.max(1, Math.ceil(words.length * 0.2))
  const hiddenCount = words.length - hiddenFrom
  const revealedCount = revealed.size

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <p className="ayah-text text-start">
        {words.map((word, index) => {
          const hidden = index >= hiddenFrom && !revealed.has(index)
          return (
            <span
              key={`${word}-${index}`}
              onClick={() => {
                if (!hidden) return
                setRevealed((current) => new Set(current).add(index))
                window.setTimeout(() => {
                  setRevealed((current) => {
                    const next = new Set(current)
                    next.delete(index)
                    return next
                  })
                }, 3000)
              }}
              className={cn(
                'transition-[filter,color] duration-300',
                hidden && 'cursor-pointer select-none rounded bg-muted/60 text-transparent blur-[6px]',
                !hidden && index >= hiddenFrom && 'rounded bg-primary-soft px-0.5 text-primary',
              )}
            >
              {word}{' '}
            </span>
          )
        })}
      </p>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
        <button
          type="button"
          onClick={() => setHiddenFrom((current) => Math.max(0, current - step))}
          className="focus-quiet text-primary underline decoration-primary/25 underline-offset-4"
        >
          أخفِ أكثر
        </button>
        <button
          type="button"
          onClick={() => {
            setHiddenFrom(0)
            setRevealed(new Set())
          }}
          className="focus-quiet text-muted-foreground hover:text-foreground"
        >
          إخفاء الكل
        </button>
        <button
          type="button"
          onClick={() => {
            setHiddenFrom(words.length)
            setRevealed(new Set())
          }}
          className="focus-quiet text-muted-foreground hover:text-foreground"
        >
          إظهار الكل
        </button>
        <span className="text-muted-foreground tabular-nums">
          كشفت {revealedCount} من {hiddenCount} كلمة
        </span>
      </div>
    </div>
  )
}
