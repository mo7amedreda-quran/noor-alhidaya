import { chromium } from 'playwright'
const base = 'http://127.0.0.1:4173/noor-alhidaya/'
const errors = []
const browser = await chromium.launch()
const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, locale: 'ar-EG' })
const page = await ctx.newPage()
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 100)) })
page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message.slice(0, 100)))
await page.goto(base + '#/', { waitUntil: 'networkidle' })
await page.waitForTimeout(1000)
await page.screenshot({ path: 'test-output/r5-home-360.png', fullPage: true })
const hscroll = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)
console.log('home 360 horizontal scroll:', hscroll)
for (const hash of ['#/mushaf/300', '#/quran/18', '#/adhkar', '#/search?q=الصبر', '#/tafsir']) {
  await page.goto(base + hash, { waitUntil: 'networkidle' })
  await page.waitForTimeout(700)
  const hs = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)
  const bad = await page.evaluate(() => /undefined|NaN/.test(document.body.innerText))
  console.log(hash, 'hscroll:', hs, '| undefined/NaN:', bad)
}
await page.goto(base + '#/mushaf/300', { waitUntil: 'networkidle' })
await page.waitForTimeout(600)
await page.screenshot({ path: 'test-output/r5-mushaf-360.png' })
console.log('ERRORS:', errors.length ? errors.slice(0, 3) : 'none')
await browser.close()
