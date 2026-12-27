import { normalizeArabic, wordMatches, wordSkeleton } from './arabic'

export interface TextPart {
  text: string
  match: boolean
}

/** يقسّم نص الآية إلى كلمات، ويعلّم الكلمات المطابقة للاستعلام (نصيًا أو جذريًا). */
export function highlightMatches(text: string, query: string): TextPart[] {
  const tokens = normalizeArabic(query).split(' ').filter((token) => token.length >= 2)
  if (!tokens.length) return [{ text, match: false }]
  const words = text.split(/(\s+)/)
  return words.map((word) => {
    if (/^\s+$/.test(word)) return { text: word, match: false }
    const normalized = normalizeArabic(word)
    // الكلمة كاملة فقط: «تاب» لا تظلّل «فتاب»
    return { text: word, match: tokens.some((token) => wordMatches(normalized, token)) }
  })
}

/** جذر مقروء للعرض: ص-ب-ر */
export function rootLabel(query: string): string {
  const first = normalizeArabic(query.trim().split(/\s+/)[0] ?? '').replace(/^ال/, '')
  const skeleton = wordSkeleton(first)
  return skeleton.length >= 2 ? skeleton.split('').join('-') : ''
}
