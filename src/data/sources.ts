/**
 * نصوص الإسناد والمصادر — تُعرض بجوار المحتوى في الواجهة.
 * أي محتوى جديد يضيفه أي مكوّن يجب أن يُسند إلى مصدر منزّل، لا إلى الذاكرة.
 */
export interface SourceInfo {
  label: string
  host?: string
  detail: string
}

export const SOURCES: Record<'quran' | 'tafsir' | 'adhkar' | 'audio' | 'radio', SourceInfo> = {
  quran: {
    label: 'نص المصحف',
    host: 'alquran.cloud',
    detail: 'النص العثماني كاملًا بالتشكيل، وأصل النص من مشروع تنزيل.',
  },
  tafsir: {
    label: 'التفسير',
    detail: 'تفسير الميسر — مجمع الملك فهد لطباعة المصحف الشريف.',
  },
  adhkar: {
    label: 'الأذكار',
    detail: 'حصن المسلم — سعيد بن علي بن وهف القحطاني، بحواشي المصادر.',
  },
  audio: {
    label: 'التلاوات',
    host: 'cdn.islamic.network',
    detail: 'تلاوة آية بآية عبر alquran.cloud.',
  },
  radio: {
    label: 'الإذاعة',
    host: 'qurango.net',
    detail: 'بث مباشر عام لمحطات القرآن.',
  },
}

/** سطر النسبة الرسمي للميسر — يظهر مع كل تفسير وفي صفحة المصادر. */
export const MUYASSAR_CREDIT =
  'التفسير الميسر — صادر عن مجمع الملك فهد لطباعة المصحف الشريف بالمدينة المنورة، عبر QuranEnc.com، الإصدار V1.0.1'

export const ATTRIBUTIONS: { name: string; publisher: string; version: string; license: string; url: string }[] = [
  {
    name: 'نص المصحف (الرسم العثماني)',
    publisher: 'alquran.cloud / مشروع تنزيل',
    version: '—',
    license: 'ملكية عامة للنص القرآني',
    url: 'https://alquran.cloud',
  },
  {
    name: 'التفسير الميسر',
    publisher: 'مجمع الملك فهد لطباعة المصحف الشريف بالمدينة المنورة — عبر QuranEnc.com',
    version: 'V1.0.1',
    license: 'إعادة نشر بلا تعديل مع نسبة الناشر ورقم الإصدار',
    url: 'https://quranenc.com',
  },
  {
    name: 'الترجمة الإنجليزية (صحيح إنترناشونال)',
    publisher: 'Noor International Center — عبر QuranEnc.com',
    version: 'v1.1.2 (آخر تحديث 2025-06-24)',
    license: 'QuranEnc.com — بلا تعديل مع نسبة الناشر',
    url: 'https://quranenc.com',
  },
  {
    name: 'الأحاديث',
    publisher: 'HadeethEnc.com — الموسوعة الحديثية',
    version: '٣٥٧٤ حديثًا في ٤٩٣ بابًا',
    license: 'محتوى HadeethEnc مع نسبة المصدر',
    url: 'https://hadeethenc.com',
  },
  {
    name: 'التلاوات والإذاعات',
    publisher: 'mp3quran.net',
    version: '٣٠٢ نسخة تلاوة · ١٧٨ محطة',
    license: 'بث واستماع مع نسبة المصدر',
    url: 'https://mp3quran.net',
  },
  {
    name: 'الأذكار',
    publisher: 'حصن المسلم — سعيد بن علي بن وهف القحطاني',
    version: '—',
    license: 'نصوص الأذكار بأسانيدها',
    url: 'https://hadeethenc.com',
  },
]

export type SourceKey = keyof typeof SOURCES
