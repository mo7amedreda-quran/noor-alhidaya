import { useEffect } from 'react'
import { useStoredValue } from './storage'
import { todayKey } from './date'

/** تذكير أذكار الصباح والمساء — يعمل والمتصفح مفتوح على الموقع (بلا خادم ولا push). */
export interface ReminderSettings {
  morning: { enabled: boolean; time: string }
  evening: { enabled: boolean; time: string }
}

export const DEFAULT_REMINDERS: ReminderSettings = {
  morning: { enabled: false, time: '07:00' },
  evening: { enabled: false, time: '18:00' },
}

const FIRED_KEY = 'noor:reminders-fired'

function readFired(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(FIRED_KEY) ?? '{}') as Record<string, string>
  } catch {
    return {}
  }
}

function markFired(kind: string) {
  const fired = readFired()
  fired[kind] = todayKey()
  try {
    localStorage.setItem(FIRED_KEY, JSON.stringify(fired))
  } catch {
    /* ignore */
  }
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (typeof Notification === 'undefined') return false
  if (Notification.permission === 'granted') return true
  if (Notification.permission === 'denied') return false
  const result = await Notification.requestPermission()
  return result === 'granted'
}

export function useReminderSettings() {
  return useStoredValue<ReminderSettings>('noor:reminders', DEFAULT_REMINDERS)
}

/** يُشغّل التذكير مرة واحدة يوميًا في الوقت المحدد، إن كان المتصفح مفتوحًا. */
export function useAdhkarReminders() {
  const [settings] = useReminderSettings()

  useEffect(() => {
    const check = () => {
      const now = new Date()
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
      const fired = readFired()
      const today = todayKey()
      for (const kind of ['morning', 'evening'] as const) {
        const reminder = settings[kind]
        if (!reminder.enabled) continue
        if (fired[kind] === today) continue
        if (hhmm !== reminder.time) continue
        markFired(kind)
        const title = kind === 'morning' ? 'أذكار الصباح' : 'أذكار المساء'
        const body = kind === 'morning' ? 'وقت أذكار الصباح — افتح الأذكار واقرأها.' : 'وقت أذكار المساء — افتح الأذكار واقرأها.'
        if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
          new Notification(title, { body, icon: './icons/icon-192.png', dir: 'rtl', lang: 'ar' })
        }
      }
    }
    check()
    const timer = window.setInterval(check, 60_000)
    return () => window.clearInterval(timer)
  }, [settings])
}
