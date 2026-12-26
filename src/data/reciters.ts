/**
 * القرّاء ومصادر التلاوة.
 *
 * كل ما هو مذكور هنا جُرِّب فعليًا وأعاد audio/mpeg.
 * - الاستماع والتحميل يستخدمان نفس المقاطع: everyayah.com (ملف mp3 لكل آية، 128kbps).
 *   سبب اختياره للاستماع أيضًا: cdn.islamic.network لا يرسل ترويسات CORS، فلا يمكن
 *   تنزيل بايتاته من المتصفح؛ فلو استمعنا منه وحمّلنا من غيره لصار للقارئ تسجيلان.
 * - cdn.islamic.network يبقى بديلًا للاستماع فقط لو تعذّر الأول.
 * - السورة كاملة تُنزَّل من ملف جاهز واحد على cdn.mp3quran.net (طلب واحد).
 */
export interface Reciter {
  id: string
  name: string
}

export const RECITERS: Reciter[] = [
  { id: 'ar.alafasy', name: 'مشاري راشد العفاسي' },
  { id: 'ar.husary', name: 'محمود خليل الحصري' },
  { id: 'ar.minshawi', name: 'محمد صديق المنشاوي' },
  { id: 'ar.shaatree', name: 'أبو بكر الشاطري' },
  { id: 'ar.mahermuaiqly', name: 'ماهر المعيقلي' },
  { id: 'ar.hudhaify', name: 'علي بن عبدالرحمن الحذيفي' },
  { id: 'ar.ahmedajamy', name: 'أحمد بن علي العجمي' },
  { id: 'ar.muhammadayyoub', name: 'محمد أيوب' },
]

export const DEFAULT_RECITER = 'ar.alafasy'

/** دليل كل قارئ في everyayah (آية بآية) وفي mp3quran (السورة كاملة). */
const SOURCES: Record<string, { everyAyah: string; fullSurah: string }> = {
  'ar.alafasy': { everyAyah: 'Alafasy_128kbps', fullSurah: 'mishary-alafasy/r1' },
  'ar.husary': { everyAyah: 'Husary_128kbps', fullSurah: 'mahmoud-husary/r1' },
  'ar.minshawi': { everyAyah: 'Minshawy_Murattal_128kbps', fullSurah: 'muhammad-minshawi/r1' },
  'ar.shaatree': { everyAyah: 'Abu_Bakr_Ash-Shaatree_128kbps', fullSurah: 'abubakr-shatri/r1' },
  'ar.mahermuaiqly': { everyAyah: 'MaherAlMuaiqly128kbps', fullSurah: 'maher-muaiqly/r1' },
  'ar.hudhaify': { everyAyah: 'Hudhaify_128kbps', fullSurah: 'ali-hudhaifi/r1' },
  'ar.ahmedajamy': { everyAyah: 'ahmed_ibn_ali_al_ajamy_128kbps', fullSurah: 'ahmad-ajmi/r1' },
  'ar.muhammadayyoub': { everyAyah: 'Muhammad_Ayyoub_128kbps', fullSurah: 'muhammad-ayyub/r1' },
}

export function reciterName(id: string): string {
  return RECITERS.find((reciter) => reciter.id === id)?.name ?? id
}

/** هل تتوفر ملفات هذا القارئ للاستماع والتحميل؟ */
export function hasAudio(reciterId: string): boolean {
  return reciterId in SOURCES
}

const pad3 = (value: number) => String(value).padStart(3, '0')

/** رابط ملف الآية الواحدة (سورة ٣ أرقام + آية ٣ أرقام). */
export function ayahAudioUrl(reciterId: string, surah: number, ayah: number): string {
  const source = SOURCES[reciterId]
  if (!source) throw new Error('لا تتوفر ملفات هذا القارئ')
  return `https://everyayah.com/data/${source.everyAyah}/${pad3(surah)}${pad3(ayah)}.mp3`
}

/** بديل الاستماع لو تعذّر المصدر الأول. */
export function ayahAudioFallbackUrl(reciterId: string, globalAyah: number, bitrate = 128): string {
  return `https://cdn.islamic.network/quran/audio/${bitrate}/${reciterId}/${globalAyah}.mp3`
}

/** رابط ملف السورة كاملة (ملف واحد جاهز). */
export function fullSurahAudioUrl(reciterId: string, surah: number): string | null {
  const source = SOURCES[reciterId]
  if (!source) return null
  return `https://cdn.mp3quran.net/audio/${source.fullSurah}/${pad3(surah)}.mp3`
}
