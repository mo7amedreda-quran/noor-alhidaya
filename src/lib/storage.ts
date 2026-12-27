import { useCallback, useEffect, useState } from 'react'

export const STORAGE_KEYS = {
  theme: 'noor:theme',
  lastRead: 'noor:last-read',
  favorites: 'noor:favorites',
} as const

/** حدث داخلي: أي تغيير في localStorage يبلّغ المكوّنات المستمعة في نفس الصفحة. */
export const STORAGE_EVENT = 'noor:storage'

export interface LastRead {
  surah: number
  ayah: number
  ts: number
}

export interface Favorite {
  type: 'ayah' | 'dhikr' | 'hadith'
  id: string
  surah?: number
  ayah?: number
  text?: string
  reference?: string
  ts: number
}

/**
 * كل قيمة محفوظة داخل مغلّف بعدّاد إصدار متزايد:
 * `{ __v: ١٢, data: ... }` — العدّاد يزيد واحدًا مع كل كتابة، والأكبر هو الأحدث.
 * لا نستخدم الوقت (timestamp) لأن ساعتين في تابين مختلفين قد تختلفان.
 */
interface Envelope<T> {
  __v: number
  data: T
}

/** آخر عدّاد إصدار شافه هذا التاب لكل مفتاح — به نعرف إن تابًا آخر كتب بعدنا. */
const lastSeen = new Map<string, number>()

function parseEnvelope<T>(raw: string | null): { version: number; data: T } | null {
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as unknown
    if (parsed && typeof parsed === 'object' && '__v' in parsed && 'data' in parsed) {
      const envelope = parsed as Envelope<T>
      const version = Number(envelope.__v)
      return { version: Number.isFinite(version) ? version : 0, data: envelope.data }
    }
    // صيغة قديمة (قبل عدّاد الإصدار): نسخة صفر، وتُرقّى عند أول كتابة
    return { version: 0, data: parsed as T }
  } catch {
    return null
  }
}

/** يقرأ قيمة ومغلفها. */
export function readVersioned<T>(key: string, fallback: T): { version: number; data: T } {
  let raw: string | null = null
  try {
    raw = localStorage.getItem(key)
  } catch {
    return { version: 0, data: fallback }
  }
  const parsed = parseEnvelope<T>(raw)
  if (!parsed) return { version: 0, data: fallback }
  lastSeen.set(key, Math.max(lastSeen.get(key) ?? 0, parsed.version))
  return parsed
}

/**
 * يكتب قيمة بعدّاد إصدار متزايد.
 * لو تاب تاني كتب بعد آخر قراءة عندنا، بنستخدم `merge` (لو موجودة) بدل ما نطمس شغله.
 */
export function writeVersioned<T>(
  key: string,
  value: T,
  merge?: (stored: T, incoming: T) => T,
): number {
  const stored = readVersioned<T>(key, value)
  const seen = lastSeen.get(key) ?? 0
  const data = stored.version > seen && merge ? merge(stored.data, value) : value
  const version = Math.max(stored.version, seen) + 1
  try {
    localStorage.setItem(key, JSON.stringify({ __v: version, data } satisfies Envelope<T>))
  } catch {
    /* التخزين ممتلئ أو محجوب: نتجاهل بهدوء */
  }
  lastSeen.set(key, version)
  window.dispatchEvent(new CustomEvent(STORAGE_EVENT, { detail: { key } }))
  return version
}

function read<T>(key: string, fallback: T): T {
  return readVersioned<T>(key, fallback).data
}

function write<T>(key: string, value: T, merge?: (stored: T, incoming: T) => T) {
  writeVersioned(key, value, merge)
}

/** دمج المفضلة بين تابين: اتحاد بلا تكرار، والنسخة الواردة تكسب عند نفس العنصر. */
export function mergeFavorites(stored: Favorite[], incoming: Favorite[]): Favorite[] {
  const byId = new Map<string, Favorite>()
  for (const item of stored) byId.set(`${item.type}:${item.id}`, item)
  for (const item of incoming) byId.set(`${item.type}:${item.id}`, item)
  return [...byId.values()].sort((a, b) => b.ts - a.ts).slice(0, 300)
}

export function getLastRead(): LastRead | null {
  const value = read<LastRead | null>(STORAGE_KEYS.lastRead, null)
  if (!value || typeof value.surah !== 'number' || typeof value.ayah !== 'number') return null
  return value
}

export function setLastRead(surah: number, ayah: number) {
  write(STORAGE_KEYS.lastRead, { surah, ayah, ts: Date.now() } satisfies LastRead)
}

export function getFavorites(): Favorite[] {
  const value = read<Favorite[]>(STORAGE_KEYS.favorites, [])
  return Array.isArray(value) ? value : []
}

export function isFavorite(type: Favorite['type'], id: string): boolean {
  return getFavorites().some((f) => f.type === type && f.id === id)
}

export function toggleFavorite(item: Omit<Favorite, 'ts'>): boolean {
  const list = getFavorites()
  const exists = list.findIndex((f) => f.type === item.type && f.id === item.id)
  if (exists >= 0) {
    list.splice(exists, 1)
    write(STORAGE_KEYS.favorites, list, mergeFavorites)
    return false
  }
  write(STORAGE_KEYS.favorites, [{ ...item, ts: Date.now() }, ...list].slice(0, 300), mergeFavorites)
  return true
}

export function removeFavorite(type: Favorite['type'], id: string) {
  const next = getFavorites().filter((item) => !(item.type === type && item.id === id))
  write(STORAGE_KEYS.favorites, next, mergeFavorites)
}

/** يعيد قيمة من localStorage ويحدّثها عند أي تغيير من أي مكوّن. */
export function useStoredValue<T>(
  key: string,
  fallback: T,
  merge?: (stored: T, incoming: T) => T,
): [T, (next: T) => void] {
  const [value, setValue] = useState<T>(() => read<T>(key, fallback))
  const set = useCallback(
    (next: T) => {
      write(key, next, merge)
      setValue(read<T>(key, fallback))
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key, merge],
  )
  useEffect(() => {
    const onChange = (event: Event) => {
      const detail = (event as CustomEvent<{ key: string }>).detail
      if (detail?.key === key) setValue(read<T>(key, fallback))
    }
    window.addEventListener(STORAGE_EVENT, onChange)
    window.addEventListener('storage', onChange)
    return () => {
      window.removeEventListener(STORAGE_EVENT, onChange)
      window.removeEventListener('storage', onChange)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return [value, set]
}

export function useLastRead(): LastRead | null {
  const [value, setValue] = useState<LastRead | null>(() => getLastRead())
  useEffect(() => {
    const sync = () => setValue(getLastRead())
    window.addEventListener(STORAGE_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(STORAGE_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])
  return value
}

export function useFavorites(): Favorite[] {
  const [value, setValue] = useState<Favorite[]>(() => getFavorites())
  useEffect(() => {
    const sync = () => setValue(getFavorites())
    window.addEventListener(STORAGE_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(STORAGE_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])
  return value
}
