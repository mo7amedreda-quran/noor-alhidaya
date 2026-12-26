import { chromium } from 'playwright'
const BASE = 'http://127.0.0.1:4173/noor-alhidayah/'
const browser = await chromium.launch()
for (const [name, route, h] of [['r2-search', '/search?q=الصبر', 1000], ['r2-adhkar', '/adhkar', 1150]]) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: h }, locale: 'ar-EG' })
  const page = await ctx.newPage()
  await page.goto(`${BASE}#${route}`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(900)
  await page.screenshot({ path: `test-output/${name}.png` })
  await ctx.close()
}
await browser.close()
console.log('shots ok')
