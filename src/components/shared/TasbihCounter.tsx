import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { CircleDot, RotateCcw, X } from 'lucide-react'
import { toArabicDigits } from '@/lib/arabic'
import { useStoredValue } from '@/lib/storage'
import { cn } from '@/lib/utils'

const PRESETS = [
  { id: '33', target: 33, label: '٣٣' },
  { id: '34', target: 34, label: '٣٤' },
  { id: '100', target: 100, label: '١٠٠' },
  { id: 'free', target: 0, label: 'بلا حد' },
] as const

interface TasbihState {
  count: number
  target: number
}

/**
 * المسبحة: متاحة من الهيدر في كل صفحة، وتحفظ العدّ على الجهاز.
 * لا نص ديني مكتوب هنا — العدّاد فقط، والمحتوى في صفحة الأذكار.
 */
export function TasbihCounter() {
  const [open, setOpen] = useState(false)
  const [state, setState] = useStoredValue<TasbihState>('noor:tasbih', { count: 0, target: 33 })
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const increment = () => {
    // لا يتجاوز الهدف: عند الوصول يتوقف العدّ بدل «٣٥ من ٣٣»
    if (state.target > 0 && state.count >= state.target) return
    setState({ ...state, count: state.count + 1 })
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate?.(8)
  }

  const progress = state.target > 0 ? Math.min(100, (state.count / state.target) * 100) : 0

  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label="المسبحة"
        title="المسبحة"
        className={cn(
          'focus-quiet inline-flex size-10 items-center justify-center rounded-full transition-colors',
          open ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
        )}
      >
        <CircleDot className="size-[18px]" aria-hidden />
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="المسبحة"
          className="absolute end-0 top-full z-50 mt-3 w-[17.5rem] rounded-xl border border-border bg-popover p-5 text-popover-foreground shadow-raised"
        >
          <div className="flex items-center justify-between">
            <span className="eyebrow">المسبحة</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="إغلاق المسبحة"
              className="focus-quiet -me-1 inline-flex size-7 items-center justify-center rounded-full text-muted-foreground hover:text-foreground"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>

          <button
            type="button"
            onClick={increment}
            className="focus-quiet mt-4 flex w-full flex-col items-center rounded-lg border border-border/80 py-4 transition-colors hover:border-gold/40"
          >
            <span className="font-display text-4xl font-bold tabular-nums" aria-live="polite">
              {toArabicDigits(state.count)}
            </span>
            <span className="mt-1 text-[11px] text-muted-foreground">
              {state.target > 0 ? `من ${toArabicDigits(state.target)}` : 'بلا حد'}
            </span>
          </button>

          {state.target > 0 ? (
            <div className="mt-3 h-px w-full bg-border" aria-hidden>
              <div className="h-px bg-gold/70 transition-all duration-300" style={{ width: `${progress}%` }} />
            </div>
          ) : null}

          <div className="mt-4 flex items-center gap-1.5">
            {PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setState({ count: Math.min(state.count, preset.target || state.count), target: preset.target })}
                className={cn(
                  'focus-quiet flex-1 rounded-md border px-1 py-1.5 text-xs transition-colors',
                  state.target === preset.target
                    ? 'border-gold/50 text-foreground'
                    : 'border-transparent text-muted-foreground hover:text-foreground',
                )}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3">
            <button
              type="button"
              onClick={() => setState({ ...state, count: 0 })}
              className="focus-quiet inline-flex items-center gap-1.5 text-[11px] text-muted-foreground hover:text-foreground"
            >
              <RotateCcw className="size-3.5" aria-hidden />
              تصفير
            </button>
            <Link to="/adhkar" className="focus-quiet text-[11px] text-primary hover:underline">
              الأذكار
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  )
}
