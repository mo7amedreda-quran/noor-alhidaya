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

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* التخزين ممتلئ أو محجوب: نتجاهل بهدوء */
  }
  window.dispatchEvent(new CustomEvent(STORAGE_EVENT, { detail: { key } }))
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
    write(STORAGE_KEYS.favorites, list)
    return false
  }
  write(STORAGE_KEYS.favorites, [{ ...item, ts: Date.now() }, ...list].slice(0, 300))
  return true
}

/** يعيد قيمة من localStorage ويحدّثها عند أي تغيير من أي مكوّن. */
export function useStoredValue<T>(key: string, fallback: T): [T, (next: T) => void] {
  const [value, setValue] = useState<T>(() => read<T>(key, fallback))
  const set = useCallback(
    (next: T) => {
      write(key, next)
      setValue(next)
    },
    [key],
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
  }, [key, fallback])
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
