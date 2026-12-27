import { fetchData } from './quran'
import type { TafsirSurah } from './types'

const pad = (n: number) => String(n).padStart(3, '0')

/**
 * التفسير الميسر — النسخة الرسمية من QuranEnc (مسار الترجمة arabic_moyassar،
 * الإصدار V1.0.1) وفيها الحواشي إن وُجدت. النص بلا تعديل.
 */
export function getTafsir(surahNumber: number): Promise<TafsirSurah> {
  return fetchData<TafsirSurah & { ayahs: { n: number; text: string; footnotes?: string }[] }>(
    `tafsir/muyassar-${pad(surahNumber)}.json`,
  )
}

/** تفسير محلي لكتاب آخر (ابن كثير) — نفس شكل ملفات الميسر. */
export function getTafsirBook(
  book: string,
  surahNumber: number,
): Promise<TafsirSurah & { ayahs: { n: number; text: string }[] }> {
  return fetchData(`tafsir/${book}-${pad(surahNumber)}.json`)
}

export async function getTafsirForAyah(surahNumber: number, ayahNumber: number): Promise<string | null> {
  const data = await getTafsir(surahNumber)
  return data.ayahs.find((a) => a.n === ayahNumber)?.text ?? null
}
