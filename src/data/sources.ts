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
    detail:
      'الميسر: مجمع الملك فهد لطباعة المصحف الشريف عبر QuranEnc.com (V1.0.1) · السعدي: QuranEnc.com · ابن كثير: مركز تفسير للدراسات القرآنية، رخصة CC BY 4.0.',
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

export const ATTRIBUTIONS: {
  name: string
  source: string
  publisher: string
  version: string
  license: string
  credit: string
  url: string
  /** رابط الرخصة نفسها — شرط CC BY */
  licenseUrl?: string
}[] = [
  {
    name: 'المصحف',
    source: 'نص المصحف بالرسم العثماني',
    publisher: 'مشروع تنزيل Tanzil.net، عبر alquran.cloud',
    version: 'نص عثماني كامل (١١٤ سورة / ٦٢٣٦ آية)',
    license: 'رخصة المشاع الإبداعي CC BY 3.0 مع نسبة المصدر',
    credit: 'نص المصحف بالرسم العثماني من مشروع تنزيل Tanzil.net، ويُعرض دون أي تعديل.',
    url: 'https://tanzil.net',
    licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
  },
  {
    name: 'التفسير الميسر',
    source: 'التفسير الميسر',
    publisher: 'مجمع الملك فهد لطباعة المصحف الشريف بالمدينة المنورة، عبر QuranEnc.com',
    version: 'V1.0.1',
    license:
      'شروط إعادة النشر لدى QuranEnc.com (ليست Creative Commons): النشر دون تعديل، مع ذكر الناشر والمصدر ورقم الإصدار',
    credit: MUYASSAR_CREDIT,
    url: 'https://quranenc.com',
    licenseUrl: 'https://quranenc.com/ar/browse/terms',
  },
  {
    name: 'تفسير السعدي',
    source: 'تفسير السعدي (تيسير الكريم الرحمن)',
    publisher: 'عبد الرحمن بن ناصر السعدي، عبر QuranEnc.com',
    version: 'يُجلب من واجهة QuranEnc وقت العرض، ورقم إصداره ما ينشره المصدر',
    license:
      'شروط إعادة النشر لدى QuranEnc.com: النشر دون تعديل، مع ذكر الناشر والمصدر ورقم الإصدار',
    credit: 'تفسير السعدي — عبر QuranEnc.com، بلا تعديل.',
    url: 'https://quranenc.com',
    licenseUrl: 'https://quranenc.com/ar/browse/terms',
  },
  {
    name: 'تفسير ابن كثير',
    source: 'تفسير القرآن العظيم — ٦٢٣٦ آية كاملة',
    publisher: 'إسماعيل بن عمر ابن كثير، عن قاعدة بيانات مركز تفسير للدراسات القرآنية (tafsir.net)',
    version: 'نسخة قاعدة بيانات المركز (٦٢٣٦ آية)',
    license: 'Creative Commons Attribution 4.0 (CC BY 4.0) — نسبة المركز مع رابط الرخصة',
    credit:
      'تفسير ابن كثير — قاعدة بيانات مركز تفسير للدراسات القرآنية (tafsir.net)، رخصة CC BY 4.0، بلا تعديل.',
    url: 'https://tafsir.net',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
  },
  {
    name: 'الأحاديث',
    source: 'موسوعة الأحاديث النبوية — ٣٥٧٤ حديثًا في ٤٩٣ بابًا',
    publisher: 'HadeethEnc.com',
    version: 'لا يُنشر رقم إصدار للموسوعة؛ البيانات مسحوبة من واجهة المصدر',
    license: 'الاستخدام مع سلامة النص ونسبة واضحة إلى HadeethEnc.com، وبلا إعلانات غير مناسبة بجواره',
    credit: 'الحديث وشرحه ودرجته من موسوعة الأحاديث النبوية HadeethEnc.com.',
    url: 'https://hadeethenc.com',
  },
  {
    name: 'الأذكار',
    source: 'حصن المسلم — سعيد بن علي بن وهف القحطاني',
    publisher: 'حصن المسلم، والأسانيد من كتب السنة',
    version: 'نص الكتاب كما هو منشور، بلا رقم إصدار على الموقع',
    license: 'نصوص الأذكار بأسانيدها، تُعرض بلا تعديل',
    credit: 'الأذكار من «حصن المسلم» بأسانيدها، وتُعرض بنصها دون تعديل.',
    url: 'https://hadeethenc.com',
  },
  {
    name: 'القرّاء والتلاوات',
    source: '٣٠٢ نسخة تلاوة لـ٢٤٦ قارئًا',
    publisher: 'MP3Quran.net، والتلاوات حقٌّ لقرّائها',
    version: 'بيانات حية من المصدر، لا رقم إصدار منشور',
    license: 'بيان MP3Quran يجيز نسخ موادها واستعمالها',
    credit: 'التلاوات من مكتبة MP3Quran.net الصوتية، وهي حقٌّ لقرّائها.',
    url: 'https://mp3quran.net',
  },
  {
    name: 'الإذاعة',
    source: '١٧٨ محطة بث مباشر',
    publisher: 'MP3Quran.net، وكل محطة باسم جهتها أو قارئها',
    version: 'بث مباشر، لا رقم إصدار',
    license: 'بيان MP3Quran',
    credit: 'البث الإذاعي من محطات MP3Quran.net المباشرة.',
    url: 'https://mp3quran.net',
  },
]

export type SourceKey = keyof typeof SOURCES


/** نسبة تفسير ابن كثير — مركز تفسير، رخصة CC BY 4.0. */
export const IBNKATHEER_CREDIT =
  'تفسير ابن كثير — قاعدة بيانات مركز تفسير للدراسات القرآنية (tafsir.net)، رخصة CC BY 4.0، بلا تعديل.'
