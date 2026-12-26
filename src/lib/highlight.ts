import { normalizeArabic, stemArabic } from './arabic'

export interface TextPart {
  text: string
  match: boolean
}

/** يقسّم نص الآية إلى كلمات، ويعلّم الكلمات المطابقة للاستعلام (نصيًا أو جذريًا). */
export function highlightMatches(text: string, query: string): TextPart[] {
  const tokens = normalizeArabic(query).split(' ').filter((token) => token.length >= 2)
  if (!tokens.length) return [{ text, match: false }]
  const stems = tokens.map((token) => stemArabic(token)).filter((stem) => stem.length >= 3)
  const words = text.split(/(\s+)/)
  return words.map((word) => {
    if (/^\s+$/.test(word)) return { text: word, match: false }
    const normalized = normalizeArabic(word)
    const stem = stemArabic(word)
    const matched = tokens.some((token) => normalized.includes(token)) || (stems.length > 0 && stems.includes(stem))
    return { text: word, match: matched }
  })
}

/** جذر مقروء للعرض: ص-ب-ر */
export function rootLabel(query: string): string {
  const stem = stemArabic(query.trim().split(/\s+/)[0] ?? '')
  return stem.length >= 2 ? stem.split('').join('-') : ''
}
