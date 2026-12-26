import { fetchData } from './quran'

/**
 * الأحاديث: النص والراوي والدرجة والمرجع كما وردت في HadeethEnc API بلا تعديل.
 * المصدر يُحفظ في البيانات ولا يُعرض في الواجهة.
 */
export interface HadithItem {
  id: string
  title: string
  text: string
  attribution: string
  grade: string
  reference: string
  explanation: string
}

export interface HadithCategory {
  id: string
  title: string
  items: HadithItem[]
}

interface HadithFile {
  source: string
  language: string
  fetched: string
  categories: HadithCategory[]
}

export function getHadith(): Promise<HadithFile> {
  return fetchData<HadithFile>('hadith/hadith.json')
}

/* ---------- النسخة الكاملة: ٤٩٣ بابًا و٣٥٧٤ حديثًا من HadeethEnc ---------- */

export interface HadithIndexEntry {
  id: string
  title: string
  count: number
  ids: string[]
}

export interface HadithChunk {
  file: string
  ids: string[]
}

export interface HadithIndex {
  source: string
  language: string
  chunks: HadithChunk[]
  categories: HadithIndexEntry[]
}

let indexPromise: Promise<HadithIndex> | null = null
const chunkCache = new Map<string, Promise<HadithItem[]>>()

export function getHadithIndex(): Promise<HadithIndex> {
  if (!indexPromise) {
    indexPromise = fetchData<HadithIndex>('hadith/categories.json')
    indexPromise.catch(() => {
      indexPromise = null
    })
  }
  return indexPromise
}

export function getHadithChunk(file: string): Promise<HadithItem[]> {
  const cached = chunkCache.get(file)
  if (cached) return cached
  const request = fetchData<HadithItem[]>(`hadith/chunks/${file}`)
  chunkCache.set(file, request)
  request.catch(() => chunkCache.delete(file))
  return request
}

export interface HadithSearchEntry {
  i: string
  t: string
  c: string
}

let searchPromise: Promise<HadithSearchEntry[]> | null = null

export function getHadithSearchIndex(): Promise<HadithSearchEntry[]> {
  if (!searchPromise) {
    searchPromise = fetchData<HadithSearchEntry[]>('hadith/search.json')
    searchPromise.catch(() => {
      searchPromise = null
    })
  }
  return searchPromise
}
