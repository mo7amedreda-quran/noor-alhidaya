/** تسجيل عامل الخدمة (sw.js) في الإنتاج فقط — يعطي عملًا دون اتصال بعد أول زيارة. */
export function registerServiceWorker() {
  if (typeof window === 'undefined') return
  if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return

  window.addEventListener('load', () => {
    // معرّف البناء من اسم حزمة الدخول المُجزَّأة (index-<hash>.js)
    const entry = document.querySelector<HTMLScriptElement>('script[type="module"][src]')?.src ?? ''
    const buildId = entry.match(/-(\w{8})\.js/)?.[1] ?? String(Date.now())
    const swUrl = new URL(`${import.meta.env.BASE_URL}sw.js?v=${buildId}`, window.location.href).toString()
    navigator.serviceWorker
      .register(swUrl, { scope: './', updateViaCache: 'none' })
      .then((registration) => registration.update().catch(() => undefined))
      .catch(() => {
        /* فشل التسجيل لا يعطّل الموقع */
      })
  })
}
