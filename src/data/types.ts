export interface SurahMeta {
  number: number
  /** الاسم بالتشكيل كما في المصدر */
  name: string
  /** الاسم بدون تشكيل للعرض في القوائم */
  nameClean: string
  englishName: string
  englishNameTranslation: string
  revelationType: 'Meccan' | 'Medinan'
  numberOfAyahs: number
  /** رقم أول آية في ترقيم المصحف الكامل (1..6236) */
  startGlobal: number
  /** ترتيب النزول (1..114) كما في Quran.com API v4 — scripts/fetch-revelation-order.mjs */
  revelationOrder?: number
}

export interface Ayah {
  /** رقم الآية داخل السورة */
  n: number
  /** الرقم في المصحف الكامل — به يُبنى رابط الصوت */
  global: number
  text: string
  juz: number
  page: number
  sajda: boolean
}

export interface Surah {
  number: number
  name: string
  nameClean: string
  englishName: string
  revelationType: 'Meccan' | 'Medinan'
  numberOfAyahs: number
  /** هل تُعرض البسملة كترويسة قبل الآيات؟ (كل السور إلا الفاتحة والتوبة) */
  basmala: boolean
  ayahs: Ayah[]
}

export interface MushafPage {
  /** رقم الصفحة 1..604 */
  p: number
  /** الجزء */
  j: number
  /** مقاطع الصفحة بالترتيب: [سورة، من آية، إلى آية] */
  r: [number, number, number][]
}

export interface MushafPageLayout {
  /** رقم الصفحة 1..604 */
  p: number
  /** الجزء */
  j: number
  /** مقاطع الصفحة: [سورة، من آية، إلى آية] */
  r: [number, number, number][]
  /** أسطر الصفحة كما في المصحف المطبوع: [رقم السطر، كلمات السطر] */
  lines: [number, string[]][]
}

export interface TafsirSurah {
  number: number
  source: string
  ayahs: { n: number; text: string
  /** حواشي المصدر إن وُجدت */
  footnotes?: string }[]
}

export interface AyahSearchHit {
  surah: number
  surahName: string
  ayah: number
  text: string
  /** لماذا ظهرت النتيجة: مطابقة نصية أو جذرية */
  reason?: string
}

export interface DhikrItem {
  id: string
  text: string
  count: number
  reference: string
  virtue?: string | null
  part?: 'morning' | 'evening' | 'both'
  surah?: number
  ayah?: number
}

export interface DhikrCategory {
  id: string
  title: string
  items: DhikrItem[]
}

export interface AdhkarData {
  meta: { generatedAt: string; sources: { name: string; note: string }[] }
  categories: DhikrCategory[]
}
