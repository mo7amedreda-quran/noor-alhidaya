import { chromium } from 'playwright'
const BASE = 'http://127.0.0.1:4173/'
const browser = await chromium.launch()
const shots = [
  ['new-quran-desktop', '/quran', { width: 1280, height: 1000 }, 1],
  ['new-tafsir-desktop', '/tafsir', { width: 1280, height: 1000 }, 1],
  ['new-adhkar-desktop', '/adhkar', { width: 1280, height: 1000 }, 1],
  ['new-radio-desktop', '/radio', { width: 1280, height: 1000 }, 1],
  ['new-search-desktop', '/search?q=الصبر', { width: 1280, height: 1000 }, 1],
  ['new-khatma-desktop', '/khatma', { width: 1280, height: 1000 }, 1],
  ['new-adhkar-mobile', '/adhkar', { width: 390, height: 844 }, 2],
]
for (const [name, route, vp, dsf] of shots) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: dsf, locale: 'ar-EG', timezoneId: 'Africa/Cairo' })
  const page = await ctx.newPage()
  await page.goto(`${BASE}#${route}`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(700)
  await page.screenshot({ path: `test-output/${name}.png` })
  await ctx.close()
}
await browser.close()
console.log('shots ok')
