/** مدن للمواقيت — إحداثيات ثابتة، والاختيار يُحفظ على الجهاز. */
export interface City {
  id: string
  name: string
  country: string
  lat: number
  lng: number
  /** المنطقة الزمنية للمدينة — الحساب والعرض بها، لا بتوقيت جهاز الزائر */
  timeZone: string
  /** طريقة الحساب الرسمية للبلد (adhan) — لكل بلد زواياه أو قواعده */
  method: 'Egyptian' | 'UmmAlQura' | 'Dubai' | 'MuslimWorldLeague'
  /** إزاحة معلنة بالدقائق تطابق جدول الجهة الرسمية (تُعرض في الواجهة) */
  adjustments?: Partial<Record<'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha', number>>
}

export const CITIES: City[] = [
  { id: 'tanta', name: 'طنطا', country: 'مصر', lat: 30.7885, lng: 31.0019, timeZone: 'Africa/Cairo', method: 'Egyptian', adjustments: { isha: -3 } },
  { id: 'cairo', name: 'القاهرة', country: 'مصر', lat: 30.0444, lng: 31.2357, timeZone: 'Africa/Cairo', method: 'Egyptian', adjustments: { isha: -3 } },
  { id: 'alexandria', name: 'الإسكندرية', country: 'مصر', lat: 31.2001, lng: 29.9187, timeZone: 'Africa/Cairo', method: 'Egyptian', adjustments: { isha: -3 } },
  { id: 'mansoura', name: 'المنصورة', country: 'مصر', lat: 31.0409, lng: 31.3785, timeZone: 'Africa/Cairo', method: 'Egyptian', adjustments: { isha: -3 } },
  { id: 'asyut', name: 'أسيوط', country: 'مصر', lat: 27.1809, lng: 31.1837, timeZone: 'Africa/Cairo', method: 'Egyptian', adjustments: { isha: -3 } },
  { id: 'makkah', name: 'مكة المكرمة', country: 'السعودية', lat: 21.4225, lng: 39.8262, timeZone: 'Asia/Riyadh', method: 'UmmAlQura' },
  { id: 'madinah', name: 'المدينة المنورة', country: 'السعودية', lat: 24.5247, lng: 39.5692, timeZone: 'Asia/Riyadh', method: 'UmmAlQura' },
  { id: 'riyadh', name: 'الرياض', country: 'السعودية', lat: 24.7136, lng: 46.6753, timeZone: 'Asia/Riyadh', method: 'UmmAlQura' },
  { id: 'dubai', name: 'دبي', country: 'الإمارات', lat: 25.2048, lng: 55.2708, timeZone: 'Asia/Dubai', method: 'Dubai' },
  { id: 'amman', name: 'عمّان', country: 'الأردن', lat: 31.9539, lng: 35.9106, timeZone: 'Asia/Amman', method: 'MuslimWorldLeague' },
  { id: 'khartoum', name: 'الخرطوم', country: 'السودان', lat: 15.5007, lng: 32.5599, timeZone: 'Africa/Khartoum', method: 'MuslimWorldLeague' },
  { id: 'algiers', name: 'الجزائر', country: 'الجزائر', lat: 36.7538, lng: 3.0588, timeZone: 'Africa/Algiers', method: 'MuslimWorldLeague' },
]

export const DEFAULT_CITY = 'tanta'

/**
 * المدينة الافتراضية لأول زيارة: أول مدينة بنفس منطقة جهاز الزائر الزمنية،
 * وإن لم توجد فطنطا (المدينة المذكورة في إعداد الحساب). الاختيار بعد ذلك يُحفظ.
 */
export function detectDefaultCity(): string {
  try {
    const zone = new Intl.DateTimeFormat().resolvedOptions().timeZone
    const match = CITIES.find((city) => city.timeZone === zone)
    return match?.id ?? DEFAULT_CITY
  } catch {
    return DEFAULT_CITY
  }
}

export function getCity(id: string): City {
  return CITIES.find((city) => city.id === id) ?? CITIES[0]
}
