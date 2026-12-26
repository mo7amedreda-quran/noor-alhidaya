import { chromium } from 'playwright'
const base = 'http://127.0.0.1:4173/noor-alhidaya/'
const browser = await chromium.launch()
const errors = []
for (const shot of [
  { name: 'r7-home-1920', hash: '#/', size: { width: 1920, height: 1080 }, full: true },
  { name: 'r7-mushaf-360', hash: '#/mushaf/300', size: { width: 360, height: 740 } },
  { name: 'r7-home-768', hash: '#/', size: { width: 768, height: 1024 }, full: true },
]) {
  const ctx = await browser.newContext({ viewport: shot.size, locale: 'ar-EG' })
  const page = await ctx.newPage()
  page.on('pageerror', (e) => errors.push(shot.name + ': ' + e.message.slice(0, 80)))
  page.on('console', (m) => { if (m.type() === 'error') errors.push(shot.name + ': ' + m.text().slice(0, 80)) })
  await page.goto(base + shot.hash, { waitUntil: 'networkidle' })
  await page.waitForTimeout(1000)
  const info = await page.evaluate(() => {
    const el = document.querySelector('.mushaf-lines')
    return el ? { fontSize: getComputedStyle(el).fontSize, scrollW: el.scrollWidth, clientW: el.clientWidth, hscroll: document.documentElement.scrollWidth > window.innerWidth + 1 } : null
  })
  console.log(shot.name, JSON.stringify(info))
  await page.screenshot({ path: `test-output/${shot.name}.png`, fullPage: shot.full })
  await ctx.close()
}
console.log('ERRORS:', errors.length ? errors.slice(0, 3) : 'none')
await browser.close()
