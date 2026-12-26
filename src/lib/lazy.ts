import { lazy, type ComponentType } from 'react'

/**
 * تحميل صفحة عند الطلب مع معالجة الحالة الواقعية الأشهر على GitHub Pages:
 * بعد كل نشر تتغيّر أسماء حزم JS وتُحذف القديمة، فمن كان فاتحًا الصفحة قبل النشر
 * يطلب حزمة قديمة غير موجودة → الطلب يفشل → الصفحة تبقى سوداء بلا رسالة.
 * الحل: نكتشف فشل تحميل الحزمة ونحدّث الصفحة مرة واحدة تلقائيًا (بحد زمني يمنع
 * حلقة إعادة تحميل لا تنتهي)، وإن فشل بعدها يلتقطه حاجز الأخطاء ويعرض زر محاولة.
 */
const RELOAD_KEY = 'noor:chunk-reload-at'
const RELOAD_COOLDOWN_MS = 30_000

export function isChunkLoadError(error: unknown): boolean {
  const message = error instanceof Error ? `${error.name} ${error.message}` : String(error)
  return /dynamically imported module|Importing a module script failed|Loading chunk|ChunkLoadError|Failed to fetch|error loading dynamically/i.test(
    message,
  )
}

function reloadOnce(): boolean {
  try {
    const last = Number(sessionStorage.getItem(RELOAD_KEY) ?? 0)
    if (Number.isFinite(last) && Date.now() - last < RELOAD_COOLDOWN_MS) return false
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()))
  } catch {
    return false
  }
  window.location.reload()
  return true
}

export function lazyWithRetry<T extends ComponentType<unknown>>(factory: () => Promise<{ default: T }>) {
  return lazy(async () => {
    try {
      return await factory()
    } catch (error) {
      if (isChunkLoadError(error) && reloadOnce()) {
        // ننتظر التحديث بدل عرض خطأ لا معنى له للمستخدم
        return await new Promise<never>(() => {})
      }
      throw error
    }
  })
}
