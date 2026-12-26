import { chromium } from 'playwright'
const base = 'http://127.0.0.1:4173/noor-alhidaya/'
const errors = []
const audioRequests = []
const browser = await chromium.launch()
const ctx = await browser.newContext({ acceptDownloads: true, viewport: { width: 390, height: 900 }, locale: 'ar-EG' })
const page = await ctx.newPage()
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 160)) })
page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message.slice(0, 160)))
page.on('request', (r) => { if (/mp3quran|everyayah/.test(r.url())) audioRequests.push(r.url().replace(/^https:\/\//, '')) })

// ---- تخطيط الصفحة سطرًا بسطر ----
for (const p of [1, 12, 604]) {
  await page.goto(base + `#/mushaf/${p}`, { waitUntil: 'networkidle' })
  await page.waitForSelector('.mushaf-lines')
  await page.waitForTimeout(500)
  const count = await page.locator('.mushaf-line').count()
  const text = await page.locator('.mushaf-lines').innerText()
  console.log(`page ${p}: lines=${count} chars=${text.length}`)
  await page.screenshot({ path: `test-output/r3-mushaf-${p}.png` })
}
// تحديد آية على صفحة ١٢
await page.goto(base + '#/mushaf/12', { waitUntil: 'networkidle' })
await page.waitForSelector('.mushaf-lines')
await page.locator('.mushaf-lines span[class*="cursor-pointer"]').first().click()
await page.waitForTimeout(400)
console.log('BAR:', (await page.locator('div.fixed.inset-x-0.bottom-0').innerText()).replace(/\n+/g, ' | '))

// ---- السورة كاملة: ملف واحد من mp3quran ----
audioRequests.length = 0
await page.goto(base + '#/quran/112', { waitUntil: 'networkidle' })
await page.waitForTimeout(700)
await page.getByRole('button', { name: 'تحميل', exact: true }).first().click()
await page.waitForSelector('[role=dialog]')
await page.getByRole('button', { name: 'السورة كاملة' }).click()
await page.locator('[role=dialog] select').selectOption('ar.minshawi')
const t0 = Date.now()
const [dl] = await Promise.all([
  page.waitForEvent('download', { timeout: 120000 }),
  page.getByRole('button', { name: 'حمّل صوت واحد' }).click(),
])
await dl.saveAs('/tmp/dl/' + dl.suggestedFilename())
console.log('FULL SURAH:', dl.suggestedFilename(), 'in', Date.now() - t0, 'ms')
console.log('AUDIO REQUESTS:', audioRequests)
await page.screenshot({ path: 'test-output/r3-fullsurah-done.png' })
await page.keyboard.press('Escape')

// ---- الاستماع من نفس المصدر ----
await page.goto(base + '#/quran/2', { waitUntil: 'networkidle' })
await page.waitForTimeout(700)
await page.getByRole('button', { name: 'تشغيل الآية 1' }).first().click()
await page.waitForTimeout(3500)
const state = await page.evaluate(() => {
  const audio = document.querySelector('audio')
  return audio ? { src: audio.currentSrc.slice(0, 60), time: Math.round(audio.currentTime * 10) / 10, paused: audio.paused } : null
})
console.log('AUDIO STATE:', JSON.stringify(state))
console.log('ERRORS:', errors.length ? errors.slice(0, 4) : 'none')
await browser.close()
