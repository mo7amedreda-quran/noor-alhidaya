import { chromium } from 'playwright'
const base = 'http://127.0.0.1:4173/noor-alhidaya/'
const errors = []
const browser = await chromium.launch()
const ctx = await browser.newContext({ acceptDownloads: true, viewport: { width: 390, height: 900 }, locale: 'ar-EG' })
const page = await ctx.newPage()
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message))

await page.goto(base + '#/quran/2', { waitUntil: 'networkidle' })
await page.waitForTimeout(900)
await page.getByRole('button', { name: 'تحميل', exact: true }).first().click()
await page.waitForSelector('[role=dialog]')
const inputs = page.locator('[role=dialog] input[inputmode=numeric]')
await inputs.nth(0).fill('٧٧')
await inputs.nth(1).fill('٨١')
await page.locator('[role=dialog] select').selectOption('ar.minshawi')
await page.screenshot({ path: 'test-output/audio-dialog2.png' })

// تقدّم الدمج على مدى أطول
await inputs.nth(0).fill('١')
await inputs.nth(1).fill('٢٥')
const dlPromise = page.waitForEvent('download', { timeout: 120000 })
await page.getByRole('button', { name: 'حمّل صوت واحد' }).click()
await page.waitForTimeout(1600)
await page.screenshot({ path: 'test-output/audio-progress.png' })
const dl = await dlPromise
await dl.saveAs('/tmp/dl/' + dl.suggestedFilename())
console.log('LONG DOWNLOAD', dl.suggestedFilename())
await page.waitForTimeout(800)
await page.screenshot({ path: 'test-output/audio-done2.png' })
console.log('DONE TEXT:', (await page.locator('[role=dialog]').innerText()).replace(/\n+/g, ' | ').slice(-120))

// إلغاء
await inputs.nth(0).fill('١')
await inputs.nth(1).fill('٢٠٠')
await page.getByRole('button', { name: 'حمّل صوت واحد' }).click()
await page.waitForTimeout(1500)
await page.getByRole('button', { name: 'إلغاء' }).click()
await page.waitForTimeout(600)
await page.screenshot({ path: 'test-output/audio-cancel.png' })
console.log('CANCEL TEXT:', (await page.locator('[role=dialog]').innerText()).replace(/\n+/g, ' | ').slice(-90))
await page.keyboard.press('Escape')
await page.waitForTimeout(300)

// المصحف: تحديد آية
await page.goto(base + '#/mushaf/12', { waitUntil: 'networkidle' })
await page.waitForSelector('.mushaf-flow')
await page.locator('.mushaf-flow span[class*="cursor-pointer"]').first().click()
await page.waitForTimeout(500)
await page.screenshot({ path: 'test-output/mushaf-selected2.png' })
const bar = await page.locator('div.fixed.inset-x-0.bottom-0').innerText().catch(() => 'NO BAR')
console.log('SELECTION BAR:', bar.replace(/\n+/g, ' | '))

// وضع الحفظ
await page.getByRole('button', { name: 'وضع الحفظ' }).click()
await page.waitForTimeout(400)
await page.screenshot({ path: 'test-output/mushaf-memorize.png' })
await page.getByRole('button', { name: 'وضع الحفظ' }).click()

// صفحة ١ (الفاتحة)
await page.goto(base + '#/mushaf/1', { waitUntil: 'networkidle' })
await page.waitForTimeout(700)
await page.screenshot({ path: 'test-output/mushaf-page1.png' })
console.log('P1:', (await page.locator('.mushaf-flow').innerText()).slice(0, 90).replace(/\n+/g, ' '))

// الرئيسية والتذييل
await page.goto(base + '#/', { waitUntil: 'networkidle' })
await page.waitForTimeout(900)
await page.screenshot({ path: 'test-output/clean-home2.png', fullPage: true })
await page.locator('footer').screenshot({ path: 'test-output/clean-footer2.png' })
await page.goto(base + '#/adhkar', { waitUntil: 'networkidle' })
await page.waitForTimeout(900)
await page.screenshot({ path: 'test-output/clean-adhkar2.png' })
console.log('ERRORS:', errors.length ? errors.slice(0, 4) : 'none')
await browser.close()
