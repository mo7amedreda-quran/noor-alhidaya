const DIACRITICS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF]/g
const TATWEEL = /\u0640/g

/** يزيل التشكيل ويوحّد الحروف لتسهيل البحث فقط — لا يُستخدم في العرض أبدًا. */
export function normalizeArabic(input: string): string {
  return input
    // الألف الخنجرية (ٰ) في رسم المصحف تقوم مقام الألف: «ٱلْكِتَٰب» ← «الكتاب»
    .replace(/\u0670/g, '\u0627')
    .replace(/\u06E1/g, '')
    .replace(DIACRITICS, '')
    .replace(TATWEEL, '')
    .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')
    .replace(/\u0649/g, '\u064A')
    .replace(/\u0629/g, '\u0647')
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
}

const AR_DIGITS = ['\u0660', '\u0661', '\u0662', '\u0663', '\u0664', '\u0665', '\u0666', '\u0667', '\u0668', '\u0669']

/** أرقام عربية-هندية للعرض (أرقام الآيات والصفحات). */
export function toArabicDigits(value: number | string): string {
  return String(value).replace(/[0-9]/g, (d) => AR_DIGITS[Number(d)])
}

/** يحوّل الأرقام العربية-الهندية أو الفارسية إلى أرقام لاتينية عند القراءة من حقل إدخال. */
export function fromArabicDigits(value: string): string {
  return value
    .replace(/[\u0660-\u0669]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
}

/** سوابق تُفصل من أول الكلمة عند المقارنة: حروف الجر/العطف ثم «ال». */
const CLITICS = ['وال', 'بال', 'كال', 'فال', 'لل', 'و', 'ف', 'ب', 'ك', 'ل', 'ال']

/**
 * الكلمة وصورها بعد فصل السوابق: «الكتاب» ← «الكتاب» و«كتاب»،
 * و«بالكتاب» ← «بالكتاب» و«كتاب» و«الكتاب». الفصل لا يمسّ الجذر،
 * فـ«كاتب» تبقى «كاتب» ولا تصير «كتاب».
 */
export function wordCores(word: string): string[] {
  const cores = new Set<string>([word])
  for (const prefix of CLITICS) {
    if (word.startsWith(prefix) && word.length - prefix.length >= 2) cores.add(word.slice(prefix.length))
  }
  return [...cores]
}

/**
 * كل صور الكلمة للمطابقة: التشكيل محذوف، والألف الخنجرية (ٰ) تُحسب مرة ألفاً
 * ومرة محذوفة، فتتساوى «الرحمن» و«الرحمان» على رسم المصحف.
 */
export function wordForms(raw: string): string[] {
  const forms = new Set<string>()
  for (const text of [raw, raw.replace(/\u0670/g, '')]) {
    for (const core of wordCores(normalizeArabic(text))) forms.add(core)
  }
  return [...forms]
}

/** هل الكلمتان نفس الكلمة بعد التطبيع وفصل السوابق؟ */
export function wordMatches(word: string, token: string): boolean {
  const tokenForms = new Set(wordForms(token))
  return wordForms(word).some((form) => tokenForms.has(form))
}

/**
 * هيكل الكلمة بدون حروف المد (ا و ي) — يُستخدم في التظليل فقط،
 * وليس في المطابقة، لأنه يخلط «كتاب» بـ«كاتب».
 */
export function wordSkeleton(word: string): string {
  return normalizeArabic(word).replace(/[اويى]/g, '')
}

const PREFIXES = ['وال', 'بال', 'كال', 'فال', 'لل', 'ال', 'و', 'ف', 'ب', 'ك', 'ل', 'ي', 'ت', 'ن', 'أ', 'م']
const SUFFIXES = ['ون', 'ين', 'ات', 'هم', 'كم', 'نا', 'ها', 'ان', 'وا', 'ة', 'ه', 'ي']

/**
 * تجريد بسيط للجذر: يحذف السوابق واللواحق الشائعة ثم حركات المد الداخلية.
 * «الصابرين» و«يصبروا» و«الصبر» كلها تعطي «صبر».
 */
export function stemArabic(word: string): string {
  let stem = normalizeArabic(word)
  for (let pass = 0; pass < 2; pass += 1) {
    const prefix = PREFIXES.find((item) => stem.startsWith(item) && stem.length - item.length >= 3)
    if (prefix) stem = stem.slice(prefix.length)
  }
  for (let pass = 0; pass < 2; pass += 1) {
    const suffix = SUFFIXES.find((item) => stem.endsWith(item) && stem.length - item.length >= 3)
    if (suffix) stem = stem.slice(0, -suffix.length)
  }
  if (stem.length > 3) {
    stem = stem[0] + stem.slice(1).replace(/[اوي]/g, '')
  }
  return stem
}


/** يحوّل أي أرقام لاتينية داخل نص مصدر إلى أرقام عربية-هندية للعرض. */
export function localizeDigits(text: string): string {
  return toArabicDigits(text)
}
