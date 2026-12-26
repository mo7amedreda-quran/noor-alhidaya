import { chromium } from 'playwright'
const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:4173/'
const routes = (process.env.ROUTES ?? '/quran,/quran/18').split(',')
const theme = process.env.THEME ?? 'dark'
const tag = process.env.TAG ?? 'page'
const browser = await chromium.launch()
const problems = []
for (const [name, vp, dsf] of [['desktop', { width: 1280, height: 900 }, 1], ['mobile', { width: 390, height: 844 }, 2]]) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: dsf, locale: 'ar-EG', timezoneId: 'Africa/Cairo', colorScheme: theme })
  const page = await ctx.newPage()
  page.on('console', (m) => { if (m.type() === 'error') problems.push(`${name} ${m.text().slice(0, 140)}`) })
  page.on('pageerror', (e) => problems.push(`${name} pageerror ${e.message.slice(0, 140)}`))
  await page.addInitScript((v) => localStorage.setItem('noor:theme', v), theme)
  for (const route of routes) {
    const slug = route.replace(/\//g, '_').replace(/^_/, '') || 'home'
    await page.goto(`${BASE}#${route}`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(700)
    await page.screenshot({ path: `test-output/${tag}-${slug}-${name}.png`, fullPage: true })
    const h = await page.evaluate(() => ({
      title: document.querySelector('h1')?.textContent?.trim().slice(0, 60),
      placeholder: !!document.querySelector('[data-placeholder]'),
      overflow: document.body.scrollWidth > window.innerWidth + 1,
    }))
    console.log(`${name} ${route}`, JSON.stringify(h))
  }
  await ctx.close()
}
await browser.close()
console.log('PROBLEMS', JSON.stringify(problems))
