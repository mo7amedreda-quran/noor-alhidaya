/**
 * حساب مواقيت الصلاة فلكيًا على الجهاز (بلا أي API وقت التشغيل).
 * الخوارزمية: زوايا الشمس والانحراف والميل على طريقة PrayTimes (MWL):
 * الفجر ١٨°، العشاء ١٧°، العصر (الشافعي) معامل ١، المغرب غروب الشمس.
 * الدقة في حدود دقيقة أو دقيقتين — والواجهة تنبّه للتحقق من المسجد.
 */
const DEG = Math.PI / 180
const fixHour = (h: number) => ((h % 24) + 24) % 24

export type PrayerKey = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha'

export interface PrayerTime {
  key: PrayerKey
  label: string
  date: Date
}

const LABELS: Record<PrayerKey, string> = {
  fajr: 'الفجر',
  sunrise: 'الشروق',
  dhuhr: 'الظهر',
  asr: 'العصر',
  maghrib: 'المغرب',
  isha: 'العشاء',
}

function julian(year: number, month: number, day: number): number {
  let y = year
  let m = month
  const d = day
  if (m <= 2) {
    y -= 1
    m += 12
  }
  const a = Math.floor(y / 100)
  const b = 2 - a + Math.floor(a / 4)
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + b - 1524.5
}

function sunPosition(jd: number) {
  const d = jd - 2451545.0
  const g = ((357.529 + 0.98560028 * d) % 360) * DEG
  const q = (280.459 + 0.98564736 * d) % 360
  const l = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) % 360
  const e = (23.439 - 0.00000036 * d) * DEG
  const ra = Math.atan2(Math.cos(e) * Math.sin(l * DEG), Math.cos(l * DEG)) / DEG / 15
  const decl = Math.asin(Math.sin(e) * Math.sin(l * DEG)) / DEG
  const eqt = q / 15 - fixHour(ra)
  return { decl, eqt }
}

function sunAngleTime(angle: number, lat: number, decl: number, midDay: number, direction: 'before' | 'after') {
  const numerator = -Math.sin(angle * DEG) - Math.sin(lat * DEG) * Math.sin(decl * DEG)
  const denominator = Math.cos(lat * DEG) * Math.cos(decl * DEG)
  const ratio = numerator / denominator
  if (ratio > 1 || ratio < -1) return NaN
  const t = Math.acos(ratio) / DEG / 15
  return direction === 'before' ? midDay - t : midDay + t
}

function asrTime(lat: number, decl: number, midDay: number) {
  const angle = -Math.atan(1 / (1 + Math.tan(Math.abs(lat - decl) * DEG))) / DEG
  return sunAngleTime(angle, lat, decl, midDay, 'after')
}

/** تاريخ اليوم (YYYY-MM-DD) في منطقة زمنية معيّنة — لا في توقيت جهاز الزائر. */
export function dayKeyIn(timeZone: string, at = new Date()): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(at)
  } catch {
    return at.toISOString().slice(0, 10)
  }
}

/**
 * مواقيت اليوم لتاريخ (YYYY-MM-DD) وإحداثيات ومنطقة زمنية للمدينة.
 * كل المواقيت تُحسب كَلَحَظات UTC ثم تُعرض بتوقيت المدينة، فالناتج واحد
 * مهما كان توقيت جهاز الزائر.
 */
export function prayerTimes(dayKey: string, lat: number, lng: number, timeZone = 'UTC'): PrayerTime[] {
  const [year, month, day] = dayKey.split('-').map(Number)
  const jd = julian(year, month, day) - lng / (15 * 24)
  const { decl, eqt } = sunPosition(jd)
  const midDay = fixHour(12 - eqt)

  const raw: Record<PrayerKey, number> = {
    fajr: sunAngleTime(18, lat, decl, midDay, 'before'),
    sunrise: sunAngleTime(0.833, lat, decl, midDay, 'before'),
    dhuhr: midDay,
    asr: asrTime(lat, decl, midDay),
    maghrib: sunAngleTime(0.833, lat, decl, midDay, 'after'),
    isha: sunAngleTime(17, lat, decl, midDay, 'after'),
  }

  // منتصف ليل اليوم المطلوب بتوقيت UTC، ثم نضيف الساعات الشمسية بعد تحويلها إلى UTC
  const base = Date.UTC(year, month - 1, day)
  return (Object.keys(raw) as PrayerKey[]).map((key) => {
    const utcHours = raw[key] - lng / 15
    return {
      key,
      label: LABELS[key],
      date: new Date(base + Math.round(utcHours * 3_600_000)),
    }
  })
}

export interface NextPrayer {
  prayer: PrayerTime
  remainingMs: number
  tomorrow: boolean
}

/** الصلاة القادمة (مع الانتقال إلى فجر الغد بعد العشاء). */
export function nextPrayer(
  times: PrayerTime[],
  now = new Date(),
  coords?: { lat: number; lng: number; timeZone: string },
): NextPrayer | null {
  const candidates = times.filter((item) => item.key !== 'sunrise')
  for (const prayer of candidates) {
    if (prayer.date.getTime() > now.getTime()) {
      return { prayer, remainingMs: prayer.date.getTime() - now.getTime(), tomorrow: false }
    }
  }
  if (!coords) return null
  const today = dayKeyIn(coords.timeZone, now)
  const nextDay = new Date(`${today}T12:00:00Z`)
  nextDay.setUTCDate(nextDay.getUTCDate() + 1)
  const fajr = prayerTimes(nextDay.toISOString().slice(0, 10), coords.lat, coords.lng, coords.timeZone)[0]
  return { prayer: fajr, remainingMs: fajr.date.getTime() - now.getTime(), tomorrow: true }
}

export function formatTime(date: Date, timeZone?: string): string {
  try {
    return new Intl.DateTimeFormat('ar-EG', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      ...(timeZone ? { timeZone } : {}),
    }).format(date)
  } catch {
    return new Intl.DateTimeFormat('ar-EG', { hour: '2-digit', minute: '2-digit', hour12: true }).format(date)
  }
}

export function formatCountdown(ms: number, compact = false): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  if (compact) return h > 0 ? `${h}:${pad(m)}` : `${m}:${pad(s)}`
  return `${pad(h)}:${pad(m)}:${pad(s)}`
}
