import { fetchData } from './quran'
import { normalizeArabic, wordMatches } from '@/lib/arabic'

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
  /** الباب الأب في شجرة HadeethEnc — null للجذور السبعة */
  parentId?: string | null
}

export interface HadithTreeNode extends HadithIndexEntry {
  children: HadithTreeNode[]
}

/** يبني شجرة الأبواب من `parentId` القادم من المصدر نفسه (٤ مستويات). */
export function buildHadithTree(categories: HadithIndexEntry[]): HadithTreeNode[] {
  const nodes = new Map<string, HadithTreeNode>()
  for (const category of categories) nodes.set(category.id, { ...category, children: [] })
  const roots: HadithTreeNode[] = []
  for (const node of nodes.values()) {
    const parent = node.parentId ? nodes.get(node.parentId) : null
    if (parent) parent.children.push(node)
    else roots.push(node)
  }
  const order = (list: HadithTreeNode[]) => list.sort((a, b) => Number(a.id) - Number(b.id))
  const walk = (list: HadithTreeNode[]) => {
    order(list)
    for (const item of list) walk(item.children)
  }
  walk(roots)
  return roots
}

/** كل الأبواب الفرعية تحت باب (بما فيها نفسه) — للعدّ الصحيح بلا تكرار. */
export function descendantIds(node: HadithTreeNode): string[] {
  const out = [node.id]
  for (const child of node.children) out.push(...descendantIds(child))
  return out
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
  const load = (attempt: number): Promise<HadithItem[]> =>
    fetchData<HadithItem[]>(`hadith/chunks/${file}`).catch((error) => {
      // محاولة ثانية قبل الاستسلام: طلب واحد فاشل ما يفرّغش الباب كله
      if (attempt < 2) return load(attempt + 1)
      chunkCache.delete(file)
      throw error
    })
  const request = load(1)
  chunkCache.set(file, request)
  request.catch(() => chunkCache.delete(file))
  return request
}

export interface HadithSearchEntry {
  i: string
  t: string
  c: string
}

export interface HadithSearchHit {
  id: string
  text: string
  grade: string
  chunk: string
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

/**
 * بحث في نص الأحاديث بالكلمة كاملة (نفس قاعدة بحث الآيات)، مع تحميل الحزمة
 * اللي فيها الحديث لمعرفة درجته كما وردت في المصدر.
 */
export async function searchHadith(
  query: string,
  limit = 40,
): Promise<HadithSearchHit[]> {
  const tokens = normalizeArabic(query).split(' ').filter(Boolean)
  if (!tokens.length) return []
  const index = await getHadithSearchIndex()
  const matched = index
    .filter((entry) => {
      const words = normalizeArabic(entry.t).split(' ').filter(Boolean)
      return tokens.every((token) => words.some((word) => wordMatches(word, token)))
    })
    .slice(0, limit)

  const files = [...new Set(matched.map((entry) => entry.c))]
  const chunks = await Promise.all(
    files.map((file) => getHadithChunk(file).catch(() => [] as HadithItem[])),
  )
  const byId = new Map<string, HadithItem>()
  for (const chunk of chunks) for (const item of chunk) byId.set(item.id, item)

  return matched.map((entry) => ({
    id: entry.i,
    text: entry.t,
    chunk: entry.c,
    grade: byId.get(entry.i)?.grade ?? '',
  }))
}
