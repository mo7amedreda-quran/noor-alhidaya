import { chromium } from 'playwright'
const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:4173/noor-alhidayah/'
const browser = await chromium.launch()
const shots = [
  ['final-home-desktop', '/', { width: 1280, height: 1000 }, 1],
  ['final-surah-desktop', '/quran/18', { width: 1280, height: 1000 }, 1],
  ['final-tafsir-desktop', '/tafsir?surah=1', { width: 1280, height: 1000 }, 1],
  ['final-adhkar-mobile', '/adhkar', { width: 390, height: 844 }, 2],
  ['final-khatma-desktop', '/khatma', { width: 1280, height: 900 }, 1],
]
for (const [name, route, vp, dsf] of shots) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: dsf, locale: 'ar-EG', timezoneId: 'Africa/Cairo' })
  const page = await ctx.newPage()
  await page.goto(`${BASE}#${route}`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(700)
  if (route === '/quran/18') {
    // افتح درج الإعدادات + تفسير آية عشان تظهر في الصورة
    await page.getByRole('button', { name: 'إعدادات القارئ' }).click()
    await page.waitForTimeout(400)
  }
  await page.screenshot({ path: `test-output/${name}.png` })
  await ctx.close()
}
await browser.close()
console.log('final shots ok')
