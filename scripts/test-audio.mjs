import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'

const base = 'http://127.0.0.1:4173/noor-alhidaya/'
const errors = []
const browser = await chromium.launch()
const context = await browser.newContext({ acceptDownloads: true, viewport: { width: 390, height: 900 }, locale: 'ar-EG' })
const page = await context.newPage()
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message))

// ---------- 1) صفحة السورة: نافذة التحميل ----------
await page.goto(base + '#/quran/2', { waitUntil: 'networkidle' })
await page.getByRole('button', { name: 'تحميل', exact: true }).first().click()
await page.waitForSelector('[role=dialog]')
const inputs = page.locator('[role=dialog] input[type=number]')
await inputs.nth(0).fill('77')
await inputs.nth(1).fill('81')
await page.locator('[role=dialog] select').selectOption('ar.minshawi')
await page.screenshot({ path: 'test-output/audio-dialog.png' })
console.log('dialog open, from/to set')

const [dl] = await Promise.all([
  page.waitForEvent('download', { timeout: 120000 }),
  page.getByRole('button', { name: 'حمّل صوت واحد' }).click(),
])
const name = dl.suggestedFilename()
await dl.saveAs('/tmp/dl/' + name)
console.log('DOWNLOAD', name)

await page.waitForTimeout(1200)
await page.screenshot({ path: 'test-output/audio-done.png' })
const doneText = await page.locator('[role=dialog]').innerText()
console.log('DIALOG TEXT:', doneText.replace(/\n+/g, ' | ').slice(0, 300))
await page.keyboard.press('Escape')
await page.waitForTimeout(300)

// ---------- 2) زر تحميل آية واحدة ----------
const [dl2] = await Promise.all([
  page.waitForEvent('download', { timeout: 60000 }),
  page.getByRole('button', { name: 'تحميل تلاوة الآية 1', exact: true }).click(),
])
await dl2.saveAs('/tmp/dl/' + dl2.suggestedFilename())
console.log('DOWNLOAD SINGLE', dl2.suggestedFilename())

// ---------- 3) صفحة المصحف ----------
await page.goto(base + '#/mushaf/12', { waitUntil: 'networkidle' })
await page.waitForSelector('.mushaf-flow')
const mushafText = await page.locator('.mushaf-flow').innerText()
console.log('MUSHAF page12 chars:', mushafText.length, '| has ayah 77 text:', mushafText.includes('أَوَلَا يَعْلَمُونَ'))
await page.screenshot({ path: 'test-output/mushaf-mobile.png', fullPage: false })
await page.locator('.mushaf-flow span span').nth(3).click()
await page.waitForTimeout(400)
await page.screenshot({ path: 'test-output/mushaf-selected.png' })

// ---------- 4) صفحة 604 ----------
await page.goto(base + '#/mushaf/604', { waitUntil: 'networkidle' })
await page.waitForSelector('.mushaf-flow')
const last = await page.locator('.mushaf-flow').innerText()
console.log('MUSHAF 604 has 114:', last.includes('النَّاس') || last.includes('الناس'), '| chars', last.length)

// ---------- 5) تنظيف الواجهة ----------
await page.goto(base + '#/adhkar', { waitUntil: 'networkidle' })
const adhkar = await page.locator('body').innerText()
console.log('ADHKAR has "المصدر":', adhkar.includes('المصدر'), '| has "بمصادرها":', adhkar.includes('بمصادرها'))
await page.screenshot({ path: 'test-output/clean-adhkar.png' })

await page.goto(base + '#/tafsir', { waitUntil: 'networkidle' })
const tafsir = await page.locator('body').innerText()
console.log('TAFSIR has "مع المصدر":', tafsir.includes('مع المصدر'), '| has "تفسير الميسر" count:', (tafsir.match(/تفسير الميسر/g) || []).length)

await page.goto(base + '#/quran', { waitUntil: 'networkidle' })
const quran = await page.locator('body').innerText()
console.log('QURAN footer has "المصادر":', quran.includes('المصادر'), '| has "عرض كصفحات":', quran.includes('عرض كصفحات'))
await page.screenshot({ path: 'test-output/clean-quran.png' })

await page.goto(base + '#/', { waitUntil: 'networkidle' })
await page.screenshot({ path: 'test-output/clean-home.png', fullPage: true })
const home = await page.locator('body').innerText()
console.log('HOME has "منصة قرآنية":', home.includes('منصة قرآنية'), '| has "بلا إعلانات":', home.includes('بلا إعلانات'), '| len', home.length)
await page.locator('footer').screenshot({ path: 'test-output/clean-footer.png' })

console.log('CONSOLE ERRORS:', errors.length ? errors.slice(0, 5) : 'none')
await browser.close()
