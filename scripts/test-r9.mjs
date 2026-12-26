import { chromium } from 'playwright'
const base = 'http://127.0.0.1:4173/noor-alhidaya/'
const browser = await chromium.launch()
const errors = []

// ---------- Slow 3G ----------
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ar-EG' })
  const page = await ctx.newPage()
  page.on('pageerror', (e) => errors.push('3G: ' + e.message.slice(0, 80)))
  const cdp = await ctx.newCDPSession(page)
  await cdp.send('Network.enable')
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 400, downloadThroughput: 400 * 1024 / 8, uploadThroughput: 400 * 1024 / 8 })
  const t0 = Date.now()
  await page.goto(base + '#/mushaf/12', { waitUntil: 'domcontentloaded' })
  const loadingText = await page.locator('body').innerText()
  const sawLoading = /جارٍ التحميل/.test(loadingText)
  await page.waitForSelector('.mushaf-lines', { timeout: 60000 })
  console.log('SLOW3G first paint', Date.now() - t0, 'ms | saw loading state:', sawLoading)
  await page.screenshot({ path: 'test-output/r9-slow3g.png' })
  await ctx.close()
}

// ---------- Offline ----------
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ar-EG', acceptDownloads: true })
  const page = await ctx.newPage()
  page.on('pageerror', (e) => errors.push('offline: ' + e.message.slice(0, 80)))
  await page.goto(base + '#/quran/2', { waitUntil: 'networkidle' })
  await page.waitForTimeout(800)
  await ctx.setOffline(true)
  // تحميل آية بدون نت
  await page.getByRole('button', { name: 'تحميل', exact: true }).first().click()
  await page.waitForSelector('[role=dialog]')
  await page.locator('[role=dialog] input[inputmode=numeric]').nth(0).fill('٧٧')
  await page.locator('[role=dialog] input[inputmode=numeric]').nth(1).fill('٧٩')
  await page.getByRole('button', { name: 'حمّل صوت واحد' }).click()
  await page.waitForTimeout(6000)
  const dialog = await page.locator('[role=dialog]').innerText()
  console.log('OFFLINE dialog has error:', /تعذّر|فشل|غير صالح/.test(dialog), '| has retry:', dialog.includes('إعادة المحاولة'))
  await page.screenshot({ path: 'test-output/r9-offline.png' })
  await ctx.setOffline(false)
  await ctx.close()
}

// ---------- صور الصفحات ----------
const pages = [
  ['home', '#/'],
  ['mushaf', '#/mushaf/12'],
  ['surah', '#/quran/18'],
  ['search', '#/search?q=الصبر'],
  ['hadith', '#/hadith'],
  ['adhkar', '#/adhkar'],
]
for (const [name, hash] of pages) {
  for (const [tag, size] of [['m', { width: 390, height: 844 }], ['d', { width: 1440, height: 900 }]]) {
    const ctx = await browser.newContext({ viewport: size, locale: 'ar-EG' })
    const page = await ctx.newPage()
    page.on('pageerror', (e) => errors.push(name + tag + ': ' + e.message.slice(0, 60)))
    await page.goto(base + hash, { waitUntil: 'networkidle' })
    await page.waitForTimeout(900)
    await page.screenshot({ path: `test-output/final-${name}-${tag}.png` })
    await ctx.close()
  }
}
// نافذة التحميل (موبايل + ديسكتوب)
for (const [tag, size] of [['m', { width: 390, height: 844 }], ['d', { width: 1440, height: 900 }]]) {
  const ctx = await browser.newContext({ viewport: size, locale: 'ar-EG' })
  const page = await ctx.newPage()
  await page.goto(base + '#/quran/2', { waitUntil: 'networkidle' })
  await page.waitForTimeout(800)
  await page.getByRole('button', { name: 'تحميل', exact: true }).first().click()
  await page.waitForSelector('[role=dialog]')
  await page.locator('[role=dialog] input[inputmode=numeric]').nth(0).fill('٧٧')
  await page.locator('[role=dialog] input[inputmode=numeric]').nth(1).fill('٨١')
  await page.waitForTimeout(600)
  await page.screenshot({ path: `test-output/final-download-${tag}.png` })
  await ctx.close()
}
console.log('ERRORS:', errors.length ? errors.slice(0, 4) : 'none')
await browser.close()
