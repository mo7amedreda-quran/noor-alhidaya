import { chromium } from 'playwright'
const base = 'http://127.0.0.1:4173/noor-alhidaya/'
const errors = []
const browser = await chromium.launch()
const ctx = await browser.newContext({ viewport: { width: 390, height: 900 }, locale: 'ar-EG' })
const page = await ctx.newPage()
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 120)) })
page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message.slice(0, 120)))

await page.goto(base + '#/mushaf/12', { waitUntil: 'networkidle' })
await page.waitForSelector('.mushaf-lines')
await page.waitForTimeout(500)
const lines = await page.locator('.mushaf-line').count()
const first = await page.locator('.mushaf-line').first().innerText()
console.log('MUSHAF rows', lines, '| first line starts:', first.slice(0, 40))
await page.screenshot({ path: 'test-output/r4-mushaf.png' })

await page.goto(base + '#/quran/2', { waitUntil: 'networkidle' })
await page.waitForTimeout(800)
await page.getByRole('button', { name: 'EN', exact: true }).click()
await page.waitForTimeout(1500)
const hasTranslation = (await page.locator('body').innerText()).includes('Alif')
console.log('TRANSLATION shown:', hasTranslation)
await page.screenshot({ path: 'test-output/r4-translation.png' })
const credit = (await page.locator('body').innerText()).includes('QuranEnc')
console.log('CREDIT line:', credit)

// حجم النافذة عند تحميل سورة كاملة
await page.goto(base + '#/quran/112', { waitUntil: 'networkidle' })
await page.waitForTimeout(700)
await page.getByRole('button', { name: 'تحميل', exact: true }).first().click()
await page.waitForSelector('[role=dialog]')
await page.getByRole('button', { name: 'السورة كاملة' }).click()
await page.waitForTimeout(1200)
console.log('DIALOG:', (await page.locator('[role=dialog]').innerText()).replace(/\n+/g, ' | ').slice(-160))
await page.screenshot({ path: 'test-output/r4-dialog.png' })
console.log('ERRORS:', errors.length ? errors.slice(0, 3) : 'none')
await browser.close()
