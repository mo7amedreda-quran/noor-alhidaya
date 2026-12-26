import { getTafsir } from './tafsir'

/**
 * مصادر التفسير. المحلي (الميسر) يعمل دون اتصال، والبعيدة من مستودع
 * spa5k/tafsir_api برخصة MIT عبر jsDelivr (بلا مفاتيح).
 * الرخصة: https://github.com/spa5k/tafsir_api/blob/main/LICENSE
 */
export interface TafsirSource {
  id: string
  name: string
  author: string
  century: string
  book: string
  remote?: { slug: string }
}

export const TAFSIR_SOURCES: TafsirSource[] = [
  {
    id: 'muyassar',
    name: 'تفسير الميسر',
    author: 'مجمع الملك فهد لطباعة المصحف الشريف',
    century: 'القرن الرابع عشر الهجري',
    book: 'المصحف الميسر',
  },
]

const CDN = 'https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir'
const cache = new Map<string, Promise<Record<number, string>>>()

async function loadRemote(slug: string, surah: number): Promise<Record<number, string>> {
  const key = `${slug}:${surah}`
  const cached = cache.get(key)
  if (cached) return cached
  const request = fetch(`${CDN}/${slug}/${surah}.json`)
    .then((response) => {
      if (!response.ok) throw new Error(`تعذّر تحميل المصدر (${response.status})`)
      return response.json() as Promise<{ ayahs: { ayah: number; text: string }[] }>
    })
    .then((data) => Object.fromEntries(data.ayahs.map((item) => [item.ayah, item.text])))
  cache.set(key, request)
  request.catch(() => cache.delete(key))
  return request
}

/** نص التفسير لآية واحدة من المصدر المختار. */
export async function getTafsirText(sourceId: string, surah: number, ayah: number): Promise<string> {
  const source = TAFSIR_SOURCES.find((item) => item.id === sourceId) ?? TAFSIR_SOURCES[0]
  if (!source.remote) {
    const local = await getTafsir(surah)
    return local.ayahs.find((item) => item.n === ayah)?.text ?? 'لا يوجد تفسير لهذه الآية في المصدر.'
  }
  const map = await loadRemote(source.remote.slug, surah)
  return map[ayah] ?? 'لا يوجد تفسير لهذه الآية في هذا المصدر.'
}
