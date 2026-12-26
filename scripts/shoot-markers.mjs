import { chromium } from 'playwright'
const b = await chromium.launch()
for (const p of [2, 604]) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 1200 }, locale: 'ar-EG', deviceScaleFactor: 2 })
  const page = await ctx.newPage()
  await page.goto(`http://127.0.0.1:4173/noor-alhidaya/#/mushaf/${p}`, { waitUntil: 'networkidle' })
  await page.waitForSelector('.mushaf-lines')
  await page.waitForTimeout(800)
  const box = await page.locator('.mushaf-lines').boundingBox()
  await page.screenshot({ path: `test-output/markers-${p}.png`, clip: { x: box.x, y: box.y, width: box.width, height: Math.min(box.height, 420) } })
  const txt = await page.locator('.mushaf-lines').innerText()
  console.log('page', p, '| boxes(□):', (txt.match(/□/g) || []).length, '| western digits in markers:', /﴿\d/.test(txt), '| sample:', txt.slice(0, 80).replace(/\n/g, ' '))
  await ctx.close()
}
await b.close()
