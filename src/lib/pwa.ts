/** تسجيل عامل الخدمة (sw.js) في الإنتاج فقط — يعطي عملًا دون اتصال بعد أول زيارة. */
export function registerServiceWorker() {
  if (typeof window === 'undefined') return
  if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return

  window.addEventListener('load', () => {
    const swUrl = new URL(`${import.meta.env.BASE_URL}sw.js`, window.location.href).toString()
    navigator.serviceWorker.register(swUrl, { scope: './' }).catch(() => {
      /* فشل التسجيل لا يعطّل الموقع */
    })
  })
}
