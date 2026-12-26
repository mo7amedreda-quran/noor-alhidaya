/**
 * عنوان الصفحة ووصفها ووسوم المشاركة — تُحدَّث مع كل تنقل.
 * الأوصاف مكتوبة من وصف الصفحة الفعلي (بلا وعود بمحتوى غير موجود).
 */
interface PageMeta {
  title: string
  description: string
}

const SITE = 'نور الهداية'
const BASE = 'https://mo7amedreda-quran.github.io/noor-alhidaya/'

const META: Record<string, PageMeta> = {
  '/': {
    title: `${SITE} | المصحف والتفسير والأذكار والإذاعة`,
    description:
      'اقرأ القرآن الكريم من المصحف كاملًا، وتابع التفسير والأذكار اليومية، واستمع إلى الإذاعة والتلاوات، وحمّل تلاوة أي سورة أو مدى آيات — من مكان واحد هادئ.',
  },
  '/quran': {
    title: `فهرس سور القرآن الكريم | ${SITE}`,
    description:
      'استعرض فهرس سور القرآن الكريم كاملًا، واعرف اسم كل سورة وعدد آياتها ومكان نزولها، ثم انتقل مباشرة إلى قراءتها أو الاستماع إليها.',
  },
  '/mushaf': {
    title: `المصحف الشريف كاملًا | ${SITE}`,
    description:
      'تصفح المصحف الشريف كاملًا في ٦٠٤ صفحات بالرسم العثماني، صفحة صفحة، مع رقم الجزء والصفحة وخط مريح للقراءة على الجوال والحاسوب.',
  },
  '/tafsir': {
    title: `تفسير القرآن الكريم | ${SITE}`,
    description:
      'اقرأ تفسير آيات القرآن الكريم من تفسير الميسر والسعدي وابن كثير، آية بآية، مع إمكانية تدوين وقفتك مع الآية ومتابعة ما أتممت قراءته.',
  },
  '/adhkar': {
    title: `أذكار الصباح والمساء | ${SITE}`,
    description:
      'أذكار الصباح والمساء والصلاة والنوم وأدعية من القرآن والسنة، مع عدّاد لكل ذكر ووقت تذكير ومفضلة — كل ما تحفظه يبقى على جهازك.',
  },
  '/radio': {
    title: `إذاعة القرآن الكريم | ${SITE}`,
    description: 'استمع إلى إذاعة القرآن الكريم مباشرة على مدار الساعة، مع اختيار المحطة ومستوى الصوت ومؤقت للنوم.',
  },
  '/search': {
    title: `البحث في القرآن الكريم | ${SITE}`,
    description: 'ابحث في القرآن الكريم عن آية أو كلمة، وتجاهل التشكيل وصور الألف، واعرض النتائج مع اسم السورة ورقم الآية.',
  },
  '/hadith': {
    title: `أحاديث نبوية بالدرجة والراوي | ${SITE}`,
    description: 'اقرأ أحاديث نبوية مع درجة الحديث وراويه وشرحه، مرتبة في أبواب: العقيدة والفقه والفضائل والآداب وغيرها.',
  },
  '/favorites': {
    title: `المفضلة | ${SITE}`,
    description: 'الآيات والأذكار التي حفظتها في مكان واحد على جهازك، لترجع إليها بسرعة.',
  },
  '/khatma': {
    title: `خطة الختمة | ${SITE}`,
    description: 'حدّد وردك اليومي من القرآن، ويتابع معك ما تبقّى واليوم المتوقع لختم المصحف.',
  },
  '/reciters': {
    title: `القرّاء والتلاوات | ${SITE}`,
    description: 'استمع إلى تلاوات ٢٤٦ قارئًا وحمّل ملف السورة كاملة — كل القرّاء من مكتبة MP3Quran.',
  },
  '/library': {
    title: `المكتبة | ${SITE}`,
    description: 'فهرس المصادر المتاحة في الموقع: التفسير والحديث والسيرة والفقه والأذكار، كل واحد بمصدره.',
  },
  '/sources': {
    title: `المصادر والتراخيص | ${SITE}`,
    description: 'مصادر كل محتوى الموقع وناشروه وإصداره وترخيصه: المصحف والتفسير والأحاديث والأذكار والتلاوات والإذاعة.',
  },
  '/sadaqa': {
    title: `صدقة على روح من تحب | ${SITE}`,
    description: 'اكتب اسم من تحب، فيظهر في تذييل الصفحات أن ما يُقرأ هنا صدقة على روحه. الاسم يبقى على جهازك فقط.',
  },
}

function setTag(selector: string, attributes: Record<string, string>) {
  let element = document.head.querySelector<HTMLMetaElement>(selector)
  if (!element) {
    element = document.createElement('meta')
    document.head.append(element)
  }
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value)
}

/** عنوان صفحة سورة بعينها (يُستدعى بعد تحميل اسم السورة). */
export function applySurahMeta(surahName: string, surahNumber: number): void {
  const title = `سورة ${surahName} — القراءة والتلاوة | ${SITE}`
  document.title = title
  setTag('meta[property="og:title"]', { property: 'og:title', content: title })
  setTag('meta[name="description"]', {
    name: 'description',
    content: `اقرأ سورة ${surahName} بالرسم العثماني مع التفسير الميسر والاستماع آية بآية وتحميل التلاوة.`,
  })
  setTag('meta[property="og:url"]', {
    property: 'og:url',
    content: `${BASE}#/quran/${surahNumber}`,
  })
}

export function applyPageMeta(pathname: string): void {
  const key = pathname.startsWith('/quran/')
    ? '/quran'
    : pathname.startsWith('/mushaf/')
      ? '/mushaf'
      : pathname.startsWith('/tafsir')
        ? '/tafsir'
        : pathname.replace(/\/$/, '') || '/'

  const meta = META[key] ?? META['/']
  document.title = meta.title

  setTag('meta[name="description"]', { name: 'description', content: meta.description })
  setTag('meta[property="og:title"]', { property: 'og:title', content: meta.title })
  setTag('meta[property="og:description"]', { property: 'og:description', content: meta.description })
  setTag('meta[property="og:type"]', { property: 'og:type', content: 'website' })
  setTag('meta[property="og:site_name"]', { property: 'og:site_name', content: SITE })
  setTag('meta[property="og:locale"]', { property: 'og:locale', content: 'ar_EG' })
  setTag('meta[property="og:url"]', { property: 'og:url', content: BASE })
  setTag('meta[property="og:image"]', { property: 'og:image', content: `${BASE}icons/icon-512.png` })
  setTag('meta[name="twitter:card"]', { name: 'twitter:card', content: 'summary_large_image' })

  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!canonical) {
    canonical = document.createElement('link')
    canonical.rel = 'canonical'
    document.head.append(canonical)
  }
  canonical.href = BASE
}
