import { getTafsir, getTafsirBook } from './tafsir'

/**
 * مصادر التفسير:
 * - الميسر: ملفات محلية تعمل دون اتصال (مجمع الملك فهد عبر QuranEnc).
 * - ابن كثير: ملفات محلية من قاعدة بيانات مركز تفسير (CC BY 4.0).
 * - السعدي: يُجلب من واجهة QuranEnc وقت العرض (بلا مفاتيح).
 */
export interface TafsirSource {
  id: string
  name: string
  author: string
  century: string
  book: string
  remote?: { kind: 'quranenc'; key: string }
  /** ملف محلي في public/data/tafsir */
  local?: string
}

export const TAFSIR_SOURCES: TafsirSource[] = [
  {
    id: 'muyassar',
    name: 'تفسير الميسر',
    author: 'مجمع الملك فهد لطباعة المصحف الشريف',
    century: 'القرن الرابع عشر الهجري',
    book: 'المصحف الميسر',
  },
  {
    id: 'saadi',
    name: 'تفسير السعدي',
    author: 'عبد الرحمن بن ناصر السعدي',
    century: 'القرن الرابع عشر الهجري',
    book: 'تيسير الكريم الرحمن في تفسير كلام المنان',
    remote: { kind: 'quranenc', key: 'arabic_saadi' },
  },
  {
    id: 'ibnkathir',
    name: 'تفسير ابن كثير',
    author: 'إسماعيل بن عمر ابن كثير',
    century: 'القرن الثامن الهجري',
    book: 'تفسير القرآن العظيم',
    local: 'ibnkathir',
  },
]

/** نص التفسير لآية واحدة من المصدر المختار. */
export async function getTafsirText(sourceId: string, surah: number, ayah: number): Promise<string> {
  const source = TAFSIR_SOURCES.find((item) => item.id === sourceId) ?? TAFSIR_SOURCES[0]
  if (source.local) {
    const book = await getTafsirBook(source.local, surah)
    return book.ayahs.find((item) => item.n === ayah)?.text ?? 'لا يوجد تفسير لهذه الآية في المصدر.'
  }
  if (!source.remote) {
    const local = await getTafsir(surah)
    return local.ayahs.find((item) => item.n === ayah)?.text ?? 'لا يوجد تفسير لهذه الآية في المصدر.'
  }
  if (source.remote.kind === 'quranenc') {
    const response = await fetch(
      `https://quranenc.com/api/v1/tafsir/aya/${source.remote.key}/${surah}/${ayah}`,
    )
    if (!response.ok) throw new Error(`المصدر غير متاح (${response.status})`)
    // الرد: { result: { "0": {type,text}, "1": {type:"تفسير آية", text} } }
    const payload = (await response.json()) as {
      result?: Record<string, { type?: string; text?: string }>
    }
    const entries = Object.values(payload.result ?? {})
    const entry = entries.find((item) => item.type === 'تفسير آية') ?? entries[entries.length - 1]
    const text = entry?.text?.trim()
    if (!text) throw new Error('لا يوجد نص لهذه الآية في هذا المصدر')
    return text
  }
  throw new Error('مصدر غير معروف')
}


/** خريطة «رقم الآية → نص التفسير» لسورة كاملة من المصدر المختار. */
export async function getTafsirSurahText(sourceId: string, surah: number): Promise<Record<number, string>> {
  const source = TAFSIR_SOURCES.find((item) => item.id === sourceId) ?? TAFSIR_SOURCES[0]
  if (source.local) {
    const book = await getTafsirBook(source.local, surah)
    return Object.fromEntries(book.ayahs.map((item) => [item.n, item.text]))
  }
  if (!source.remote) {
    const local = await getTafsir(surah)
    return Object.fromEntries(local.ayahs.map((item) => [item.n, item.text]))
  }
  const response = await fetch(`https://quranenc.com/api/v1/tafsir/sura/${source.remote.key}/${surah}`)
  if (!response.ok) throw new Error('المصدر غير متاح')
  const payload = (await response.json()) as {
    result?: { from_aya?: number; to_aya?: number; type?: string; text?: string }[]
  }
  const map: Record<number, string> = {}
  for (const entry of payload.result ?? []) {
    if (entry.type !== 'تفسير آية') continue
    const from = entry.from_aya ?? 0
    if (from > 0 && entry.text) map[from] = entry.text
  }
  return map
}
