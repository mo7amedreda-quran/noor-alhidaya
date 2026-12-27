import { chromium } from 'playwright'
const BASE = process.env.BASE ?? 'https://mo7amedreda-quran.github.io/noor-alhidaya/'
const b = await chromium.launch()
const c = await b.newContext({ viewport: { width: 1280, height: 1000 }, locale: 'ar-EG' })
const p = await c.newPage()
const errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 80)))
const measure = () => p.evaluate(() => {
  const text = document.querySelector('main')?.innerText ?? ''
  const paras = [...document.querySelectorAll('main p')].map((el) => el.innerText.trim().length)
  return { total: text.length, biggest: paras.length ? Math.max(...paras) : 0, error: /تعذّر|غير متاح|لا يوجد تفسير/.test(text) }
})
await p.goto(BASE + '#/tafsir/2', { waitUntil: 'domcontentloaded' })
await p.waitForTimeout(4000)
const tabs = p.locator('main button[aria-pressed]')
const n = await tabs.count()
const labels = []
for (let i = 0; i < n; i += 1) labels.push((await tabs.nth(i).innerText()).trim())
console.log('tabs count:', n, labels.join(' | '))
for (let i = 0; i < n; i += 1) {
  await p.locator('main button[aria-pressed]').nth(i).click()
  await p.waitForTimeout(2500)
  const m = await measure()
  console.log(`  ${labels[i]}: chars=${m.total} biggestP=${m.biggest} error=${m.error}`)
}
console.log('ERRORS:', errs.length ? errs.join(' | ') : 'none')
await b.close()
