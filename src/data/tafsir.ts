import { fetchData } from './quran'
import type { TafsirSurah } from './types'

const pad = (n: number) => String(n).padStart(3, '0')

export function getTafsir(surahNumber: number): Promise<TafsirSurah> {
  return fetchData<TafsirSurah>(`tafsir/tafsir-${pad(surahNumber)}.json`)
}

export async function getTafsirForAyah(surahNumber: number, ayahNumber: number): Promise<string | null> {
  const data = await getTafsir(surahNumber)
  return data.ayahs.find((a) => a.n === ayahNumber)?.text ?? null
}
