import { chromium } from 'playwright'
const base = 'http://127.0.0.1:4173/noor-alhidaya/'
const browser = await chromium.launch()
const ctx = await browser.newContext({ viewport: { width: 390, height: 1000 }, locale: 'ar-EG' })
const page = await ctx.newPage()
for (const p of [1, 2, 12, 604]) {
  await page.goto(base + `#/mushaf/${p}`, { waitUntil: 'networkidle' })
  await page.waitForSelector('.mushaf-lines')
  await page.waitForTimeout(400)
  const lines = await page.locator('.mushaf-line').count()
  console.log('page', p, 'rows', lines, '| chars', (await page.locator('.mushaf-lines').innerText()).length)
  await page.screenshot({ path: `test-output/r3c-mushaf-${p}.png` })
}
const wide = await browser.newContext({ viewport: { width: 1280, height: 1100 }, locale: 'ar-EG' })
const p2 = await wide.newPage()
await p2.goto(base + '#/mushaf/12', { waitUntil: 'networkidle' })
await p2.waitForSelector('.mushaf-lines')
await p2.waitForTimeout(400)
await p2.screenshot({ path: 'test-output/r3c-mushaf-desktop.png' })
await browser.close()
