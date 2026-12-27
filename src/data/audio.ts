import { fetchData } from './quran'

/**
 * القرّاء والإذاعات من mp3quran API v3 — محفوظة محليًا في
 * public/data/audio/{reciters,radios}.json (scripts/fetch-mp3quran.mjs).
 */
export interface ReciterEdition {
  id: string
  name: string
  moshaf: string
  server: string
  surahs: number[]
  bitrate: number | null
}

export interface RadioStationFull {
  id: string
  name: string
  url: string
  /** 'quran' للقرآن والتلاوات، 'other' للفتاوى والتراجم والأذكار — من تنظيف البيانات */
  kind?: 'quran' | 'other'
}

let recitersPromise: Promise<ReciterEdition[]> | null = null
let radiosPromise: Promise<RadioStationFull[]> | null = null

export function getReciterEditions(): Promise<ReciterEdition[]> {
  if (!recitersPromise) {
    recitersPromise = fetchData<{ reciters: ReciterEdition[] }>('audio/reciters.json').then((data) => data.reciters)
    recitersPromise.catch(() => {
      recitersPromise = null
    })
  }
  return recitersPromise
}

export function getRadioStations(): Promise<RadioStationFull[]> {
  if (!radiosPromise) {
    radiosPromise = fetchData<{ radios: RadioStationFull[] }>('audio/radios.json').then((data) => data.radios)
    radiosPromise.catch(() => {
      radiosPromise = null
    })
  }
  return radiosPromise
}

const pad3 = (value: number) => String(value).padStart(3, '0')

/** رابط ملف سورة كاملة من سيرفر القارئ. */
export function surahFileUrl(reciter: ReciterEdition, surah: number): string {
  return `${reciter.server}${pad3(surah)}.mp3`
}
