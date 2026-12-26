import { useCallback, useEffect, useState } from 'react'
import { STORAGE_EVENT, useStoredValue } from './storage'
import { todayKey } from './date'

/** الوِرد اليومي: آيات قرأتها اليوم (بلا تكرار) + سلسلة الأيام المتتابعة. */
export interface WirdState {
  days: Record<string, string[]>
  streak: number
  lastDay: string
}

const KEY = 'noor:wird'
const EMPTY: WirdState = { days: {}, streak: 0, lastDay: '' }

function readWird(): WirdState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return EMPTY
    const parsed = JSON.parse(raw) as WirdState
    return { days: parsed.days ?? {}, streak: parsed.streak ?? 0, lastDay: parsed.lastDay ?? '' }
  } catch {
    return EMPTY
  }
}

function yesterdayKey(): string {
  const date = new Date()
  date.setDate(date.getDate() - 1)
  return todayKey(date)
}

export function addAyahRead(surah: number, ayah: number) {
  const state = readWird()
  const today = todayKey()
  const id = `${surah}:${ayah}`
  const list = state.days[today] ?? []
  if (list.includes(id)) return

  state.days[today] = [...list, id].slice(-2000)
  if (state.lastDay !== today) {
    state.streak = state.lastDay === yesterdayKey() ? state.streak + 1 : 1
    state.lastDay = today
  }
  // نحتفظ بآخر ٦٠ يومًا فقط
  const keep = Object.keys(state.days).sort().slice(-60)
  state.days = Object.fromEntries(keep.map((day) => [day, state.days[day]]))
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new CustomEvent(STORAGE_EVENT, { detail: { key: KEY } }))
}

export function useWird() {
  const [state, setState] = useState<WirdState>(() => readWird())
  useEffect(() => {
    const sync = () => setState(readWird())
    window.addEventListener(STORAGE_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(STORAGE_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])
  const today = todayKey()
  const todayCount = state.days[today]?.length ?? 0
  const streak = state.lastDay === today || state.lastDay === yesterdayKey() ? state.streak : 0
  const record = useCallback((surah: number, ayah: number) => addAyahRead(surah, ayah), [])
  const target = 10
  return { todayCount, streak, target, record }
}
