import { chromium } from 'playwright'
const base = 'http://127.0.0.1:4173/noor-alhidaya/'
const browser = await chromium.launch()
const errors = []
const shots = [
  { name: 'r6-surah-translation', hash: '#/quran/1', size: { width: 390, height: 900 }, action: 'en' },
  { name: 'r6-mushaf-360', hash: '#/mushaf/300', size: { width: 360, height: 740 } },
  { name: 'r6-mushaf-768', hash: '#/mushaf/300', size: { width: 768, height: 1024 } },
  { name: 'r6-home-1920', hash: '#/', size: { width: 1920, height: 1080 } },
]
for (const shot of shots) {
  const ctx = await browser.newContext({ viewport: shot.size, locale: 'ar-EG' })
  const page = await ctx.newPage()
  page.on('console', (m) => { if (m.type() === 'error') errors.push(shot.name + ': ' + m.text().slice(0, 90)) })
  page.on('pageerror', (e) => errors.push(shot.name + ': PAGEERROR ' + e.message.slice(0, 90)))
  await page.goto(base + shot.hash, { waitUntil: 'networkidle' })
  await page.waitForTimeout(900)
  if (shot.action === 'en') {
    await page.getByRole('button', { name: 'EN', exact: true }).click()
    await page.waitForTimeout(1400)
    const txt = await page.locator('body').innerText()
    console.log('footnotes visible:', txt.includes('Allāh is a proper name'))
  }
  const hs = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)
  console.log(shot.name, 'hscroll:', hs)
  await page.screenshot({ path: `test-output/${shot.name}.png`, fullPage: shot.name.includes('home') })
  await ctx.close()
}
console.log('ERRORS:', errors.length ? errors.slice(0, 4) : 'none')
await browser.close()
