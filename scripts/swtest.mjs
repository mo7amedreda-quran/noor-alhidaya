import { chromium } from 'playwright'
const phase = process.argv[2]
const ctx = await chromium.launchPersistentContext('/tmp/pwprof', { viewport: { width: 900, height: 800 } })
const p = ctx.pages()[0] ?? (await ctx.newPage())
await p.goto('http://127.0.0.1:4418/noor-alhidaya/', { waitUntil: 'networkidle' })
await p.waitForTimeout(3500)
if (phase === '2') { await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(3500) }
const info = await p.evaluate(async () => {
  const reg = await navigator.serviceWorker.getRegistration()
  const keys = await caches.keys()
  return {
    entry: document.querySelector('script[type="module"][src]')?.src.split('/').pop(),
    controller: !!navigator.serviceWorker.controller,
    swUrl: reg?.active?.scriptURL ?? null,
    caches: keys,
    title: document.title,
  }
})
console.log(phase, JSON.stringify(info))
await ctx.close()
