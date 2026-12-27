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

/** مؤشر الصلوات الخمس: خمس نقط على سطر واحد، المليانة هي الصلاة الجاية. */
export function PrayerDots({ index }: { index: number }) {
  return (
    <span className="he-prayer-dots" role="img" aria-label={`الصلاة القادمة هي رقم ${index + 1} من 5`}>
      {[0, 1, 2, 3, 4].map((position) => (
        <span key={position} className={position === index ? 'is-next' : undefined} />
      ))}
    </span>
  )
}
