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
