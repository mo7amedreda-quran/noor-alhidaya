/**
 * عرض النص القرآني: علامات الوقف المستقلة (ۖ ۗ ۘ ۙ ۚ …) تظهر في بعض الأجهزة
 * مربعًا فارغًا (□) لأن خط المصحف لا يغطيها. نحذف الرموز المستقلة فقط:
 * لا حرف واحد من النص ولا حركة داخل كلمة (مثل ۟ في «ءَامَنُوا۟») ولا تشكيل.
 * نفس القاعدة مطبَّقة في صفحة المصحف، وهذه هي المرجع الموحّد لكل الصفحات.
 */
const STANDALONE_MARK = /^[\u0610-\u061A\u06D6-\u06ED\u08D3-\u08FF]+$/

export function isStandaloneMark(token: string): boolean {
  return Boolean(token) && STANDALONE_MARK.test(token)
}

export function stripStandaloneMarks(text: string): string {
  if (!text) return text
  if (!/[\u0610-\u061A\u06D6-\u06ED\u08D3-\u08FF]/.test(text)) return text
  let removed = false
  const kept: string[] = []
  for (const token of text.split(' ')) {
    if (isStandaloneMark(token)) {
      removed = true
      continue
    }
    kept.push(token)
  }
  return removed ? kept.join(' ') : text
}


/**
 * علامات التحقيق في بعض التفاسير المحقّقة (¬ … ¥) تخفي في العرض فقط.
 * النص المخزَّن لا يُعدَّل إطلاقًا؛ هذه دالة عرض.
 */
export function hideEditorialMarks(text: string): string {
  return (
    text
      // ملاحظات التحقيق بين العلامتين ¬ … ¥
      .replace(/¬[^¥]*¥/g, ' ')
      // ملاحظة لم تُغلق في المصدر: تُحذف لآخر السطر
      .replace(/¬[^\n]*/g, ' ')
      // رموز النسخ المفردة: (ك) (ن) (ز) (هـ)…
      .replace(/\(([كجزلعيهدتسصقم]|هـ|هـ\.)\)/g, ' ')
      // عبارات إسناد النسخ التي بقت بلا معنى بعد حذف الرموز
      .replace(/\[?\s*(?:و?قال|و)?\s*(?:ساقط|سقط)[^\].]*[\].]?/g, ' ')
      .replace(/\b(?:ساقط|سقط)\s+من\s*[.:؛]?/g, ' ')
      .replace(/\bكذا\s+في\s+سائر\s+"?الأصول"?/g, ' ')
      .replace(/\bوقع\s+في\s*[.:؛]?/g, ' ')
      .replace(/\bفي\s*:\s*/g, ' ')
      // أقواس فاضية ومسافات زائدة قبل الترقيم
      .replace(/\(\s*\)|\[\s*\]/g, ' ')
      .replace(/\s+([،.:؛!؟])/g, '$1')
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim()
  )
}

/** تنسيق عرض لسطور المراجع: إزالة المسافة قبل علامة الترقيم وبعدها بشكل صحيح. */
export function tidyReference(text: string): string {
  return text
    .replace(/\s+([،.:؛])/g, '$1')
    .replace(/([،.:؛])(?=[^\s])/g, '$1 ')
    .replace(/\s{2,}/g, ' ')
    .trim()
}
