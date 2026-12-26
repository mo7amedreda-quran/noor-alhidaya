import { chromium } from 'playwright'
import fs from 'node:fs'
const base = 'http://127.0.0.1:4173/noor-alhidaya/'
const dir = '/tmp/site/noor-alhidaya/assets'
const chunk = fs.readdirSync(dir).find((f) => f.startsWith('Radio-'))
console.log('C0 chunk:', chunk)
fs.copyFileSync(dir + '/' + chunk, '/tmp/radio-chunk-backup.js')
fs.unlinkSync(dir + '/' + chunk)
const browser = await chromium.launch()
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ar-EG' })
const page = await ctx.newPage()
const errs = []
page.on('pageerror', (e) => errs.push(e.message.slice(0, 120)))
await page.goto(base, { waitUntil: 'networkidle' })
await page.waitForTimeout(600)
await page.locator('footer a[href="#/radio"]').first().click({ force: true })
await page.waitForTimeout(5000)
const body = await page.locator('body').innerText()
console.log('C1 len', body.length, '|', body.replace(/\n+/g, ' | ').slice(0, 260))
await page.screenshot({ path: 'test-output/r12-chunk-fail.png' })
const retry = page.getByRole('button', { name: 'إعادة المحاولة' })
console.log('C2 retry button:', await retry.count())
fs.copyFileSync('/tmp/radio-chunk-backup.js', dir + '/' + chunk)
console.log('C3 restored')
// بعد استرجاع الحزمة: إعادة المحاولة تُحمّل الصفحة فعليًا
await retry.first().click().catch(() => {})
await page.waitForTimeout(3000)
const after = await page.locator('body').innerText()
console.log('C4 after retry len', after.length, '|', after.replace(/\n+/g, ' | ').slice(0, 160))
console.log('ERRS', errs.slice(0, 3))
await browser.close()
