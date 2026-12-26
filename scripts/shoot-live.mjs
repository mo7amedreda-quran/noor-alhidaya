import { chromium } from 'playwright'
const URL = 'https://mo7amedreda-quran.github.io/noor-alhidaya/'
const browser = await chromium.launch()
const errors = []
for (const [name, vp, dsf] of [['live-desktop', { width: 1280, height: 1000 }, 1], ['live-mobile', { width: 390, height: 844 }, 2]]) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: dsf, locale: 'ar-EG', timezoneId: 'Africa/Cairo' })
  const page = await ctx.newPage()
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${name}: ${m.text().slice(0, 120)}`) })
  page.on('pageerror', (e) => errors.push(`${name} pageerror: ${e.message.slice(0, 120)}`))
  await page.goto(URL, { waitUntil: 'networkidle', timeout: 45000 })
  await page.waitForTimeout(1500)
  const facts = await page.evaluate(() => ({
    title: document.title,
    h1: document.querySelector('h1')?.textContent?.trim().slice(0, 40),
    ayah: !!document.querySelector('.ayah-text'),
    sw: !!navigator.serviceWorker,
    theme: document.documentElement.classList.contains('dark') ? 'dark' : 'light',
  }))
  console.log(name, JSON.stringify(facts))
  await page.screenshot({ path: `test-output/${name}.png` })
  await ctx.close()
}
await browser.close()
console.log('ERRORS', JSON.stringify(errors))
