import { fetchData } from './quran'

/**
 * الترجمة الإنجليزية: Saheeh International — Noor International Center، عبر QuranEnc.com.
 * الترخيص يسمح بإعادة النشر بشرط عدم تعديل النص وذكر الناشر وQuranEnc.com ورقم النسخة.
 * النص يُنزَّل كما هو (بما فيه علامات الحواشي مثل [7]) — لا تعديل ولا حذف.
 */
export interface TranslationFootnote {
  /** رقم العلامة كما ورد في النص، مثل "7" */
  m: string
  t: string
}

export interface TranslationAyah {
  n: number
  text: string
  /** حواشي الناشر لهذه الآية — جزء من الترجمة المعتمدة */
  notes?: TranslationFootnote[]
}

export interface TranslationSurah {
  number: number
  ayahs: TranslationAyah[]
}

export interface TranslationMeta {
  id: string
  label: string
  publisher: string
  via: string
  license: string
  fetched: string
  version: string | null
  dir: 'ltr' | 'rtl'
}

export const TRANSLATION_ID = 'en-saheeh'

const pad = (n: number) => String(n).padStart(3, '0')

export function getTranslationMeta(id = TRANSLATION_ID): Promise<TranslationMeta> {
  return fetchData<TranslationMeta>(`translation/${id}/meta.json`)
}

export function getTranslationSurah(surah: number, id = TRANSLATION_ID): Promise<TranslationSurah> {
  return fetchData<TranslationSurah>(`translation/${id}/surah-${pad(surah)}.json`)
}
