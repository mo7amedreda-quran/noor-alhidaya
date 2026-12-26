import { chromium } from 'playwright'
const browser = await chromium.launch()
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'ar-EG' })
const page = await ctx.newPage()
await page.goto('http://127.0.0.1:4173/noor-alhidayah/#/adhkar', { waitUntil: 'networkidle' })
await page.waitForTimeout(800)
const info = await page.evaluate(() => {
  const el = document.querySelector('[aria-label^="عدّاد الذكر"] span')
  if (!el) return null
  return { text: el.textContent, dir: getComputedStyle(el).direction, order: [...el.textContent].map((c) => c.codePointAt(0).toString(16)) }
})
console.log(JSON.stringify(info))
await browser.close()
