import { toArabicDigits } from './arabic'

/** «٧ آيات» / «آيتان» / «آية واحدة» — صيغة عربية سليمة لعدد الآيات. */
export function ayahsLabel(count: number): string {
  if (count === 1) return 'آية واحدة'
  if (count === 2) return 'آيتان'
  if (count >= 3 && count <= 10) return `${toArabicDigits(count)} آيات`
  return `${toArabicDigits(count)} آية`
}

/** «سورة واحدة» / «سورتان» / «٦ سور» / «١١٤ سورة». */
export function surahsLabel(count: number): string {
  if (count === 1) return 'سورة واحدة'
  if (count === 2) return 'سورتان'
  if (count >= 3 && count <= 10) return `${toArabicDigits(count)} سور`
  return `${toArabicDigits(count)} سورة`
}

/** «نتيجة واحدة» / «نتيجتان» / «٥ نتائج» / «٥٨ نتيجة». */
export function resultsLabel(count: number): string {
  if (count === 0) return 'لا نتائج'
  if (count === 1) return 'نتيجة واحدة'
  if (count === 2) return 'نتيجتان'
  if (count >= 3 && count <= 10) return `${toArabicDigits(count)} نتائج`
  return `${toArabicDigits(count)} نتيجة`
}

/** «لا عناصر بعد» / «عنصر واحد» / «٣ عناصر» / «١٢ عنصرًا». */
export function itemsLabel(count: number): string {
  if (count === 0) return 'لا عناصر بعد'
  if (count === 1) return 'عنصر واحد'
  if (count === 2) return 'عنصران'
  if (count >= 3 && count <= 10) return `${toArabicDigits(count)} عناصر`
  return `${toArabicDigits(count)} عنصرًا`
}

/**
 * «متبقٍّ ٥ ساعات و٥٤ دقيقة» بأرقام عربية.
 * الحساب بالدقائق الكاملة ثم تفكيكها: الساعات = floor(total/60)، الدقائق = total % 60،
 * فلا تظهر ٦٠ أو ٦١ دقيقة أبدًا.
 */
export function remainingLabel(ms: number): string {
  const totalMinutes = Math.max(0, Math.round(ms / 60_000))
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  const parts: string[] = []
  if (hours === 1) parts.push('ساعة')
  else if (hours === 2) parts.push('ساعتان')
  else if (hours >= 3 && hours <= 10) parts.push(`${toArabicDigits(hours)} ساعات`)
  else if (hours > 10) parts.push(`${toArabicDigits(hours)} ساعة`)
  if (minutes === 1) parts.push('دقيقة')
  else if (minutes === 2) parts.push('دقيقتان')
  else if (minutes >= 3 && minutes <= 10) parts.push(`${toArabicDigits(minutes)} دقائق`)
  else if (minutes > 10) parts.push(`${toArabicDigits(minutes)} دقيقة`)
  if (!parts.length) return 'أقل من دقيقة'
  return parts.join(' و')
}
