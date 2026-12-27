import { useEffect, useRef, useState } from 'react'
import { Settings2, X } from 'lucide-react'
import { useStoredValue } from '@/lib/storage'
import { useTheme } from '@/lib/theme'
import { cn } from '@/lib/utils'

export type AyahScale = 'sm' | 'md' | 'lg'

export const AYAH_SCALE: Record<AyahScale, number> = { sm: 0.85, md: 1, lg: 1.18 }

/** درج إعدادات القارئ: حجم خط المصحف + الوضع + معاينة حية. */
export function ReaderSettings({ preview }: { preview?: string }) {
  const [open, setOpen] = useState(false)
  const [scale, setScale] = useStoredValue<AyahScale>('noor:ayah-scale', 'md')
  const { theme, toggle } = useTheme()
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

  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label="إعدادات القارئ"
        className={cn(
          'focus-quiet inline-flex size-9 items-center justify-center rounded-full',
          open ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
        )}
      >
        <Settings2 className="size-4" aria-hidden />
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="إعدادات القارئ"
          className="absolute end-0 top-full z-50 mt-2 w-[18rem] rounded-xl border border-border bg-popover p-4 text-popover-foreground shadow-raised"
        >
          <div className="flex items-center justify-between">
            <span className="eyebrow">إعدادات القارئ</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="إغلاق الإعدادات"
              className="focus-quiet -me-1 inline-flex size-7 items-center justify-center rounded-full text-muted-foreground hover:text-foreground"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>

          <p className="mt-4 text-[11px] text-muted-foreground">حجم خط المصحف</p>
          <div className="mt-2 flex gap-1.5">
            {(['sm', 'md', 'lg'] as AyahScale[]).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setScale(option)}
                aria-pressed={scale === option}
                className={cn(
                  'focus-quiet flex-1 rounded-md border py-1.5 text-xs transition-colors',
                  scale === option ? 'border-gold/50 text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground',
                )}
              >
                {option === 'sm' ? 'صغير' : option === 'md' ? 'متوسط' : 'كبير'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={toggle}
            className="focus-quiet mt-4 flex w-full items-center justify-between rounded-md border border-border px-3 py-2 text-xs text-foreground"
          >
            <span>الوضع</span>
            <span className="text-muted-foreground">{theme === 'dark' ? 'ليلي' : 'نهاري'}</span>
          </button>

          <div className="mt-4 rounded-md border border-border/70 p-3">
            <p className="text-[10px] text-muted-foreground">معاينة</p>
            <p className="ayah-text mt-1 text-start" style={{ fontSize: `${0.9 * AYAH_SCALE[scale]}rem`, lineHeight: 2.2 }}>
              {preview ? `${preview.slice(0, 60)}…` : 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ'}
            </p>
          </div>

          <p className="mt-3 text-[10px] leading-5 text-muted-foreground">
            عرض كلمة بكلمة يحتاج بيانات مرخّصة غير متوفرة بعد. أما الترجمة الإنجليزية فمتاحة من
            Saheeh International — Noor International Center عبر QuranEnc.com، وتظهر بجوار الآية عند تشغيلها.
          </p>
        </div>
      ) : null}
    </div>
  )
}
