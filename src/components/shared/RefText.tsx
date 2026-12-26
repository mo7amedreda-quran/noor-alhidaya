import { cn } from '@/lib/utils'

/**
 * نص مرجعي (تخريج/مصدر): يحافظ على اتجاه العربية، ويلفّ الأرقام في bdi بـdir=ltr
 * حتى لا تُقرأ معكوسة (3667، 2/698).
 */
export function RefText({ text, className }: { text: string; className?: string }) {
  const parts = text.split(/([0-9][0-9/.:-]*[0-9]|[0-9])/g)
  return (
    <span dir="rtl" className={cn(className)}>
      {parts.map((part, index) =>
        /^[0-9]/.test(part) ? (
          <bdi key={index} dir="ltr" className="tabular-nums">
            {part}
          </bdi>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </span>
  )
}
