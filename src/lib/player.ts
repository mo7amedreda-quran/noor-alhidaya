import { useSyncExternalStore } from 'react'
import { readVersioned, writeVersioned } from './storage'

/**
 * مشغّل صوت واحد للموقع كله: عنصر <audio> واحد يعيش خارج الصفحات،
 * فالصوت يكمّل لما المستخدم يتنقّل، وشريط صغير ثابت يعرض اللي شغّال.
 * الحالة المحفوظة: الصوت والسرعة والمؤقّت وآخر مصدر — ترجع بعد إعادة التحميل (متوقفة).
 */

export type TrackKind = 'radio' | 'ayah' | 'surah'

export interface PlayerTrack {
  kind: TrackKind
  /** العنوان الظاهر في المشغّل */
  title: string
  subtitle?: string
  url: string
  /** صفحة المصدر — زر «افتح» في المشغّل الصغير */
  href: string
  /** للسور والآيات */
  surah?: number
  surahName?: string
  ayah?: number
  reciter?: string
}

export interface PlayerSnapshot {
  track: PlayerTrack | null
  playing: boolean
  buffering: boolean
  volume: number
  speed: number
  /** ثوانٍ متبقية من مؤقّت النوم، أو ٠ لو مفيش مؤقّت */
  sleepRemaining: number
  sleepMinutes: number
  error: string | null
}

const KEY = 'noor:player'

interface Persisted {
  volume: number
  speed: number
  sleepMinutes: number
  track: PlayerTrack | null
}

const saved = readVersioned<Persisted | null>(KEY, null).data

let snapshot: PlayerSnapshot = {
  track: saved?.track ?? null,
  playing: false,
  buffering: false,
  volume: typeof saved?.volume === 'number' ? saved.volume : 0.8,
  speed: typeof saved?.speed === 'number' ? saved.speed : 1,
  sleepRemaining: 0,
  sleepMinutes: saved?.sleepMinutes ?? 0,
  error: null,
}

const listeners = new Set<() => void>()
let audio: HTMLAudioElement | null = null
let sleepEndsAt = 0
let sleepTimer: number | null = null
let onEndedHandler: (() => void) | null = null

function emit() {
  for (const listener of listeners) listener()
}

function set(patch: Partial<PlayerSnapshot>) {
  snapshot = { ...snapshot, ...patch }
  emit()
}

function persist() {
  const data: Persisted = {
    volume: snapshot.volume,
    speed: snapshot.speed,
    sleepMinutes: snapshot.sleepMinutes,
    track: snapshot.track,
  }
  writeVersioned(KEY, data)
}

function ensureAudio(): HTMLAudioElement {
  if (audio) return audio
  const element = new Audio()
  element.preload = 'none'
  element.volume = snapshot.volume
  element.addEventListener('playing', () => set({ playing: true, buffering: false, error: null }))
  element.addEventListener('pause', () => set({ playing: false }))
  element.addEventListener('waiting', () => set({ buffering: true }))
  element.addEventListener('error', () => {
    set({
      playing: false,
      buffering: false,
      error: 'تعذّر تشغيل الصوت. تحقّق من الاتصال أو اختر مصدرًا آخر.',
    })
  })
  element.addEventListener('ended', () => {
    if (onEndedHandler) onEndedHandler()
    else set({ playing: false })
  })
  audio = element
  return element
}

function stopSleepTimer() {
  if (sleepTimer !== null) window.clearInterval(sleepTimer)
  sleepTimer = null
  sleepEndsAt = 0
  if (snapshot.sleepRemaining) set({ sleepRemaining: 0 })
}

function startSleepTimer(minutes: number) {
  stopSleepTimer()
  if (!minutes) return
  sleepEndsAt = Date.now() + minutes * 60_000
  set({ sleepRemaining: minutes * 60, sleepMinutes: minutes })
  sleepTimer = window.setInterval(() => {
    const remaining = Math.max(0, Math.round((sleepEndsAt - Date.now()) / 1000))
    set({ sleepRemaining: remaining })
    if (remaining <= 0) {
      pause()
      stopSleepTimer()
    }
  }, 1000)
}

export function playTrack(track: PlayerTrack) {
  const element = ensureAudio()
  set({ track, buffering: true, error: null })
  element.src = track.url
  element.playbackRate = snapshot.speed
  element.volume = snapshot.volume
  persist()
  element.play().catch(() => {
    set({
      playing: false,
      buffering: false,
      error: 'تعذّر تشغيل الصوت. تحقّق من الاتصال أو اختر مصدرًا آخر.',
    })
  })
}

export function resume() {
  const element = ensureAudio()
  if (!snapshot.track) return
  if (!element.src) element.src = snapshot.track.url
  element.playbackRate = snapshot.speed
  element.play().catch(() => {
    set({ playing: false, buffering: false, error: 'تعذّر تشغيل الصوت. جرّب مصدرًا آخر.' })
  })
}

export function pause() {
  audio?.pause()
  set({ playing: false, buffering: false })
}

export function toggle() {
  if (snapshot.playing) pause()
  else resume()
}

export function stop() {
  if (audio) {
    audio.pause()
    audio.removeAttribute('src')
    audio.load()
  }
  set({ track: null, playing: false, buffering: false, error: null })
  stopSleepTimer()
  persist()
}

export function setVolume(volume: number) {
  const next = Math.min(1, Math.max(0, volume))
  if (audio) audio.volume = next
  set({ volume: next })
  persist()
}

export function setSpeed(speed: number) {
  if (audio) audio.playbackRate = speed
  set({ speed })
  persist()
}

export function setSleep(minutes: number) {
  set({ sleepMinutes: minutes })
  persist()
  if (minutes) startSleepTimer(minutes)
  else stopSleepTimer()
}

export function clearError() {
  if (snapshot.error) set({ error: null })
}

/** تسجيل ما يحدث عند نهاية المقطع (تتابع الآيات) — تُرجعه الصفحة عند الخروج. */
export function setOnEnded(handler: (() => void) | null) {
  onEndedHandler = handler
}

export function getSnapshot(): PlayerSnapshot {
  return snapshot
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function usePlayer(): PlayerSnapshot {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

/** هل المقطع الحالي هو نفس الرابط؟ (لمزامنة أزرار الصفحات مع المشغّل) */
export function isCurrentUrl(url: string): boolean {
  return snapshot.track?.url === url
}

export function isPlayingUrl(url: string): boolean {
  return snapshot.track?.url === url && snapshot.playing
}
