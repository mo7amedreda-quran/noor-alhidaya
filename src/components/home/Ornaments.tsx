/** زخارف CSS/SVG خفيفة — خطوط رفيعة بلا تعبئة ولا حركة. الرئيسية فقط. */

/** فاصل مقوّس بين الأقسام — قوس رفيع متكرر بلون الزيتي. */
export function CuspedDivider({ className = '' }: { className?: string }) {
  return (
    <svg className={`he-cusped ${className}`} aria-hidden="true" focusable="false">
      <defs>
        <pattern id="he-cusp" width="28" height="10" patternUnits="userSpaceOnUse">
          <path d="M0 10 A7 8 0 0 1 14 10 A7 8 0 0 1 28 10" fill="none" stroke="currentColor" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="100%" height="10" fill="url(#he-cusp)" />
    </svg>
  )
}

/** نجمة ثمانية رفيعة تحمل رقم الآية. */
export function StarBadge({ value, label }: { value: string; label?: string }) {
  return (
    <span className="he-star8" title={label} aria-label={label}>
      <svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">
        <path
          d="M20 2 25 9 33 7 32 15 39 20 32 25 33 33 25 31 20 38 15 31 7 33 8 25 1 20 8 15 7 7 15 9Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
      </svg>
      <span>{value}</span>
    </span>
  )
}

/** قوس مواقيت: نصف قوس رفيع وعلامة على الصلاة الجاية. */
export function PrayerArc({ index }: { index: number }) {
  const angle = Math.PI - (index + 1) * ((Math.PI - 0.0) / 6)
  const cx = 50 + 46 * Math.cos(angle)
  const cy = 26 - 22 * Math.sin(angle)
  return (
    <svg className="he-prayer-arc" viewBox="0 0 100 28" aria-hidden="true" focusable="false">
      <path d="M4 26 A46 22 0 0 1 96 26" fill="none" stroke="currentColor" strokeWidth="0.7" />
      <circle cx={cx} cy={cy} r="1.7" fill="currentColor" />
      <circle cx={cx} cy={cy} r="3.4" fill="none" stroke="currentColor" strokeWidth="0.5" opacity="0.55" />
    </svg>
  )
}
