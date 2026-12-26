const DIACRITICS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF]/g
const TATWEEL = /\u0640/g

/** يزيل التشكيل ويوحّد الحروف لتسهيل البحث فقط — لا يُستخدم في العرض أبدًا. */
export function normalizeArabic(input: string): string {
  return input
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
