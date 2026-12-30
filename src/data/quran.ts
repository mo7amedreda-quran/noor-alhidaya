import { normalizeArabic, wordForms } from '@/lib/arabic'
import { dayOfYear } from '@/lib/date'
import type { Ayah, AyahSearchHit, MushafPage, MushafPageLayout, Surah, SurahMeta } from './types'

const BASE = `${import.meta.env.BASE_URL}data`

const cache = new Map<string, Promise<unknown>>()

/**
 * تحميل ملف JSON محلي من public/data — لا يوجد أي طلب إلى API خارجي وقت التشغيل.
 * كل نداء يُخزَّن في الذاكرة، وخدمة العمل دون اتصال (sw.js) تُخزّنه على الجهاز.
 */
export function fetchData<T>(path: string): Promise<T> {
  const cached = cache.get(path)
  if (cached) return cached as Promise<T>
  const request = fetch(`${BASE}/${path}`).then((response) => {
    if (!response.ok) throw new Error(`تعذر تحميل ${path} (${response.status})`)
    return response.json() as Promise<T>
  })
  request.catch(() => cache.delete(path))
  cache.set(path, request)
  return request
}

const pad = (n: number) => String(n).padStart(3, '0')

let surahListPromise: Promise<SurahMeta[]> | null = null

export function getSurahList(): Promise<SurahMeta[]> {
  if (!surahListPromise) {
    surahListPromise = fetchData<SurahMeta[]>('quran/surahs.json')
    surahListPromise.catch(() => {
      surahListPromise = null
    })
  }
  return surahListPromise
}

export async function getSurahMeta(number: number): Promise<SurahMeta | undefined> {
  const list = await getSurahList()
  return list.find((s) => s.number === number)
}

/** فهرس صفحات المصحف (٦٠٤ صفحة) — مولّد من ملفات السور بـ scripts/make-pages.mjs. */
export function getPages(): Promise<MushafPage[]> {
  return fetchData<MushafPage[]>('quran/pages.json')
}

/** تخطيط صفحة واحدة سطرًا بسطر (من Quran.com API v4، محفوظ وقت البناء). */
export function getPageLayout(page: number): Promise<MushafPageLayout> {
  return fetchData<MushafPageLayout>(`quran/pages/${pad(page)}.json`)
}

export function getSurah(number: number): Promise<Surah> {
  return fetchData<Surah>(`quran/surah-${pad(number)}.json`)
}

/** نص البسملة من بيانات المصحف نفسها (أول آية في الفاتحة). */
export async function getBasmala(): Promise<string> {
  const fatiha = await getSurah(1)
  return fatiha.ayahs[0]?.text ?? ''
}

/* ------------------------- البحث في الآيات ------------------------- */

interface RawIndexEntry {
  s: number
  a: number
  t: string
}

let indexPromise: Promise<{ items: RawIndexEntry[]; words: string[][][] }> | null = null

function loadIndex() {
  if (!indexPromise) {
    indexPromise = fetchData<RawIndexEntry[]>('quran/search-index.json').then((items) => ({
      items,
      // صور كل كلمة (تطبيع + فصل السوابق + الألف الخنجرية) — تُحسب مرة واحدة عند التحميل
      words: items.map((item) => item.t.split(' ').filter(Boolean).map((word) => wordForms(word))),
    }))
    indexPromise.catch(() => {
      indexPromise = null
    })
  }
  return indexPromise!
}

export type SearchSort = 'relevance' | 'mushaf'

export interface SearchOptions {
  sort?: SearchSort
}

/**
 * بحث في نص المصحف: يطابق **الكلمة كاملة** بعد تطبيع التشكيل وصور الهمزة والألف،
 * ولا يطابق كلمة مدسوسة داخل كلمة أخرى («تاب» لا تطابق «فتاب»).
 * الرسم المختلف لنفس الكلمة (الرحمن/الرحمان) يُطابق عبر هيكل الكلمة.
 */
export async function searchAyat(query: string, limit = 20, options: SearchOptions = {}): Promise<AyahSearchHit[]> {
  const normalizedQuery = normalizeArabic(query)
  if (normalizedQuery.length < 2) return []
  const tokens = normalizedQuery.split(' ').filter(Boolean)
  const tokenForms = tokens.map((token) => new Set(wordForms(token)))
  const [{ items, words }, surahs] = await Promise.all([loadIndex(), getSurahList()])
  const scored: { index: number; score: number; phrase: boolean }[] = []

  const wordHit = (forms: string[], token: Set<string>) => forms.some((form) => token.has(form))

  for (let i = 0; i < words.length; i += 1) {
    const ayahWords = words[i]
    if (!ayahWords.length) continue

    if (tokenForms.length === 1) {
      let hits = 0
      for (const forms of ayahWords) if (wordHit(forms, tokenForms[0])) hits += 1
      if (hits) scored.push({ index: i, score: hits * 10, phrase: false })
      continue
    }

    // أكثر من كلمة: تُطابق كعبارة متصلة بالترتيب، لا ككلمات متفرقة
    let hits = 0
    for (let start = 0; start + tokenForms.length <= ayahWords.length; start += 1) {
      let ok = true
      for (let step = 0; step < tokenForms.length; step += 1) {
        if (!wordHit(ayahWords[start + step], tokenForms[step])) {
          ok = false
          break
        }
      }
      if (ok) hits += 1
    }
    if (hits) scored.push({ index: i, score: 1000 + hits * 10, phrase: true })
  }

  if (options.sort === 'mushaf') scored.sort((a, b) => a.index - b.index)
  else scored.sort((a, b) => b.score - a.score || a.index - b.index)

  const byNumber = new Map(surahs.map((s) => [s.number, s]))
  return scored.slice(0, limit).map(({ index, phrase }) => {
    const entry = items[index]
    return {
      surah: entry.s,
      surahName: byNumber.get(entry.s)?.nameClean ?? String(entry.s),
      ayah: entry.a,
      text: entry.t,
      reason: phrase ? 'مطابقة العبارة' : 'مطابقة الكلمة',
    }
  })
}

/** يجلب آية بعينها بمرجعها (سورة/آية) من البيانات المحلية. */
export async function getAyahByRef(surahNumber: number, ayahNumber: number): Promise<{ surah: SurahMeta; ayah: Ayah } | null> {
  const [surahMeta, full] = await Promise.all([getSurahMeta(surahNumber), getSurah(surahNumber)])
  const ayah = full.ayahs.find((item) => item.n === ayahNumber)
  if (!surahMeta || !ayah) return null
  return { surah: surahMeta, ayah }
}

/* ------------------------- آية اليوم ------------------------- */

interface AyahRef {
  surah: number
  ayah: number
}

let ayahOfDayRefs: Promise<AyahRef[]> | null = null

function getAyahOfDayRefs(): Promise<AyahRef[]> {
  if (!ayahOfDayRefs) {
    ayahOfDayRefs = fetchData<AyahRef[]>('quran/ayah-of-day.json')
    ayahOfDayRefs.catch(() => {
      ayahOfDayRefs = null
    })
  }
  return ayahOfDayRefs
}

export interface AyahOfDay {
  surah: SurahMeta
  ayah: Ayah
}

/** اختيار ثابت لليوم (نفس الآية لكل من يفتح الموقع في نفس اليوم). */
export async function getAyahOfDay(date = new Date()): Promise<AyahOfDay | null> {
  const [refs, surahs] = await Promise.all([getAyahOfDayRefs(), getSurahList()])
  if (!refs.length) return null
  const ref = refs[(dayOfYear(date) - 1) % refs.length]
  const surah = surahs.find((s) => s.number === ref.surah)
  if (!surah) return null
  const full = await getSurah(ref.surah)
  const ayah = full.ayahs.find((a) => a.n === ref.ayah)
  if (!ayah) return null
  return { surah, ayah }
}
