import { chromium } from 'playwright'
import fs from 'node:fs'

const base = 'http://127.0.0.1:4173/noor-alhidaya/'
const browser = await chromium.launch()
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ar-EG' })
const page = await ctx.newPage()
const errors = []
page.on('pageerror', (e) => errors.push(e.message.slice(0, 100)))

// ---------- A) الأذكار: حفظ العدّ + التوقف عند التكرار المطلوب ----------
await page.goto(base + '#/adhkar', { waitUntil: 'networkidle' })
await page.waitForTimeout(900)
const counters = page.locator('button[aria-label^="عدّاد الذكر"]')
const firstLabel = await counters.first().getAttribute('aria-label')
console.log('A1 label before:', firstLabel)

// نختار ذكرًا مطلوبه مرة واحدة إن وُجد، وإلا الأول
const labels = await counters.evaluateAll((nodes) => nodes.map((n) => n.getAttribute('aria-label')))
const single = labels.findIndex((l) => /\/ ١$/.test(l))
const idx = single >= 0 ? single : 0
const counter = counters.nth(idx)
const textBtn = page.locator('article').nth(idx).locator('button').first()
for (let i = 0; i < 3; i += 1) {
  await textBtn.click({ force: true })
  await page.waitForTimeout(120)
}
await page.waitForTimeout(150)
console.log('A2 label after 3 clicks (idx', idx, '):', await counter.getAttribute('aria-label'))

await page.reload({ waitUntil: 'networkidle' })
await page.waitForTimeout(900)
console.log('A3 label after reload:', await page.locator('button[aria-label^="عدّاد الذكر"]').nth(idx).getAttribute('aria-label'))

// يوم جديد: نغيّر التاريخ المخزّن لليوم السابق ثم نعيد التحميل
await page.evaluate(() => {
  const raw = localStorage.getItem('noor:adhkar-progress')
  if (!raw) return
  const parsed = JSON.parse(raw)
  parsed.day = '2020-01-01'
  localStorage.setItem('noor:adhkar-progress', JSON.stringify(parsed))
})
await page.reload({ waitUntil: 'networkidle' })
await page.waitForTimeout(900)
console.log('A4 label after old day:', await page.locator('button[aria-label^="عدّاد الذكر"]').nth(idx).getAttribute('aria-label'))

// ---------- B) الختمة: منع التكرار + تراجع + تأكيد ----------
await page.goto(base + '#/khatma', { waitUntil: 'networkidle' })
await page.waitForTimeout(700)
await page.selectOption('#unit', 'juz')
await page.fill('#perDay', '3')
await page.getByRole('button', { name: 'ابدأ الخطة' }).click()
await page.waitForTimeout(400)
const addBtn = page.getByRole('button', { name: /أضفت ورد اليوم|أُضيف ورد اليوم/ })
await addBtn.click()
await page.waitForTimeout(200)
const afterFirst = await page.locator('body').innerText()
console.log('B1 after 1 click:', /(\d+|[٠-٩]+) من (٣٠|[٠-٩]+)/.exec(afterFirst)?.[0])
console.log('B2 disabled:', await page.getByRole('button', { name: 'أُضيف ورد اليوم' }).isDisabled().catch(() => 'no-btn'))
// محاولة ضغط ثانٍ عبر العنصر المعطّل
await page.evaluate(() => {
  const btn = [...document.querySelectorAll('button')].find((b) => b.textContent?.includes('أُضيف ورد اليوم'))
  btn?.click()
})
await page.waitForTimeout(200)
const afterSecond = await page.locator('body').innerText()
console.log('B3 after forced 2nd click:', /(\d+|[٠-٩]+) من (٣٠|[٠-٩]+)/.exec(afterSecond)?.[0])
await page.getByRole('button', { name: 'تراجع عن آخر إضافة' }).click()
await page.waitForTimeout(250)
const afterUndo = await page.locator('body').innerText()
console.log('B4 after undo:', /(\d+|[٠-٩]+) من (٣٠|[٠-٩]+)/.exec(afterUndo)?.[0])
console.log('B5 add enabled again:', await page.getByRole('button', { name: 'أضفت ورد اليوم' }).isEnabled().catch(() => 'no-btn'))
await page.getByRole('button', { name: 'إعادة ضبط الخطة' }).click()
await page.waitForTimeout(200)
console.log('B6 confirm visible:', (await page.locator('body').innerText()).includes('متأكد'))
await page.screenshot({ path: 'test-output/r12-khatma.png' })
await page.getByRole('button', { name: 'إلغاء' }).click()
await page.waitForTimeout(150)
console.log('B7 still has plan:', (await page.locator('body').innerText()).includes('من ٣٠') || (await page.locator('body').innerText()).includes('يوميًا'))

// ---------- C) فشل تحميل حزمة الصفحة (ما حدث في الإذاعة) ----------
const chunk = fs.readdirSync('/tmp/site/noor-alhidaya/assets').find((f) => f.startsWith('Radio-'))
fs.copyFileSync('/tmp/site/noor-alhidaya/assets/' + chunk, '/tmp/radio-chunk-backup.js')
fs.unlinkSync('/tmp/site/noor-alhidaya/assets/' + chunk)
console.log('C0 removed chunk:', chunk)
await page.goto(base, { waitUntil: 'networkidle' })
await page.waitForTimeout(600)
await page.locator('a[href="#/radio"]').first().click()
await page.waitForTimeout(4000)
const body = await page.locator('body').innerText()
console.log('C1 body after chunk 404 (len ' + body.length + '):', body.replace(/\n+/g, ' | ').slice(0, 220))
await page.screenshot({ path: 'test-output/r12-chunk-fail.png' })
fs.copyFileSync('/tmp/radio-chunk-backup.js', '/tmp/site/noor-alhidaya/assets/' + chunk)
console.log('C2 chunk restored')

console.log('ERRORS:', errors.length ? errors.slice(0, 4) : 'none')
await browser.close()
