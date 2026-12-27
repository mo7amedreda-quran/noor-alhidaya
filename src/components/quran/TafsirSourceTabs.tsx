import { TAFSIR_SOURCES } from '@/data/tafsir-sources'
import { cn } from '@/lib/utils'

/** مبدّل مفسّر واحد يستخدمه صفحة السورة وصفحة التفسير — نفس المكوّن بالحرف. */
export function TafsirSourceTabs({
  value,
  onChange,
  className,
}: {
  value: string
  onChange: (id: string) => void
  className?: string
}) {
  return (
    <div role="group" aria-label="اختيار المفسّر" className={cn('flex flex-wrap items-center gap-2', className)}>
      {TAFSIR_SOURCES.map((source) => (
        <button
          key={source.id}
          type="button"
          onClick={() => onChange(source.id)}
          aria-pressed={value === source.id}
          className={cn(
            'focus-quiet rounded-full border px-3 py-0.5 text-[11px] transition-colors',
            value === source.id
              ? 'border-gold/50 text-foreground'
              : 'border-border text-muted-foreground hover:text-foreground',
          )}
        >
          {source.name}
        </button>
      ))}
    </div>
  )
}
