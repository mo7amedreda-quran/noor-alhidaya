import { cn } from '@/lib/utils'

type LogoVariant = 'full' | 'mark' | 'compact' | 'badge'

interface LogoProps {
  size?: number
  /**
   * full: نجمة + أشعة (≥48px) · mark: نجمة بلا أشعة · compact: كتاب وهلال (≤24px)
   * badge: الشعار داخل مربع زمردي عميق — للهيدر والفوتر لأنه أوضح في الأحجام الصغيرة
   */
  variant?: LogoVariant
  className?: string
}

const stroke = (width: number) => ({
  strokeWidth: width,
  vectorEffect: 'non-scaling-stroke' as const,
})

/**
 * شعار نور الهداية: نجمة ثمانية ذهبية، بداخلها كتاب مفتوح زمردي يخرج منه هلال ذهبي وأشعة نور.
 * الألوان من متغيرات الثيم (الزمردي والذهبي) فتعمل على الفاتح والغامق.
 * الخطوط ثابتة السماكة (non-scaling) حتى تبقى واضحة في ٣٢×٣٢ كما في الهيدر الكبير.
 */
export function Logo({ size = 30, variant = 'mark', className }: LogoProps) {
  const badge = variant === 'badge'
  const showStar = variant !== 'compact'
  const showRays = variant === 'full'
  const gold = badge ? '#C8A96A' : 'hsl(var(--gold))'
  const book = badge ? '#1E8F72' : 'hsl(var(--primary))'

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden
      className={cn('shrink-0', className)}
    >
      {badge ? <rect width="64" height="64" rx="15" fill="#0A1F1A" /> : null}
      {showStar ? (
        <>
          <g stroke={gold} opacity="0.85" fill="none" {...stroke(1)}>
            <rect x="12.5" y="12.5" width="39" height="39" rx="1.6" />
            <rect x="12.5" y="12.5" width="39" height="39" rx="1.6" transform="rotate(45 32 32)" />
          </g>
          {showRays ? (
            <g stroke={gold} strokeLinecap="round" fill="none" {...stroke(1.2)}>
              <path d="M32 11.2v3.6" />
              <path d="M24.6 13.1l1.5 3" />
              <path d="M39.4 13.1l-1.5 3" />
            </g>
          ) : null}
        </>
      ) : null}

      <path
        d="M35.2 17.2a7.8 7.8 0 1 0 0 14.4 6 6 0 1 1 0-14.4Z"
        fill={gold}
      />
      <path
        d="M32 35.8c-5.7-3.2-13.4-3.6-18.5-1.1v12.4c5.1-2.5 12.8-2.1 18.5 1.1Z"
        fill={book}
        stroke={gold}
        strokeLinejoin="round"
        {...stroke(1)}
      />
      <path
        d="M32 35.8c5.7-3.2 13.4-3.6 18.5-1.1v12.4c-5.1-2.5-12.8-2.1-18.5 1.1Z"
        fill={book}
        stroke={gold}
        strokeLinejoin="round"
        {...stroke(1)}
      />
      <path d="M32 35.8v12.4" stroke={gold} strokeLinecap="round" {...stroke(1)} />
    </svg>
  )
}
