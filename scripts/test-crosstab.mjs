import { chromium } from 'playwright'

const BASE = 'http://127.0.0.1:4318/noor-alhidaya/'
const browser = await chromium.launch()
const context = await browser.newContext({ viewport: { width: 1200, height: 900 }, locale: 'ar-EG', timezoneId: 'Africa/Cairo' })
const results = []
const check = (name, ok, detail = '') => results.push(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`)

const readStore = (page, key) =>
  page.evaluate((k) => {
    const raw = localStorage.getItem(k)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' && '__v' in parsed ? { v: parsed.__v, data: parsed.data } : { v: null, data: parsed }
  }, key)

// تاب أول
const a = await context.newPage()
await a.goto(BASE + '#/quran/1', { waitUntil: 'networkidle' })
await a.waitForTimeout(1600)
// تاب تاني مفتوح قبل أي كتابة (نسخة قديمة في الذاكرة)
const b = await context.newPage()
await b.goto(BASE + '#/quran/1', { waitUntil: 'networkidle' })
await b.waitForTimeout(1600)

const favBtn = (page) => page.locator('button[aria-label*="إضافة الآية"][aria-label*="المفضلة"]').first()

// التاب الأول يحفظ الآية ١
await favBtn(a).click()
await a.waitForTimeout(400)
const afterA = await readStore(a, 'noor:favorites')
check('التخزين بعدّاد إصدار', typeof afterA?.v === 'number', JSON.stringify(afterA?.v))
check('التاب الأول: عنصر واحد', Array.isArray(afterA?.data) && afterA.data.length === 1, `len=${afterA?.data?.length}`)

// التاب التاني (نسخته أقدم) يحفظ آية تانية — لازم الاتنين يفضلوا
const btns = b.locator('button[aria-label*="إضافة الآية"][aria-label*="المفضلة"]')
const count = await btns.count()
await btns.nth(1).click()
check('أزرار المفضلة موجودة', count > 1, `count=${count}`)
await b.waitForTimeout(600)
const afterB = await readStore(b, 'noor:favorites')
check('التاب التاني لا يطمس الأول', Array.isArray(afterB?.data) && afterB.data.length === 2, `len=${afterB?.data?.length}`)
check('العدّاد يزيد', typeof afterB?.v === 'number' && afterB.v > (afterA?.v ?? 0), `${afterA?.v} → ${afterB?.v}`)

// الترحيل: قيمة قديمة بدون عدّاد تبقى وتُرقّى
await a.evaluate(() => localStorage.setItem('noor:favorites', JSON.stringify([{ type: 'ayah', id: '2:255', surah: 2, ayah: 255, ts: 1 }])))
await a.reload({ waitUntil: 'networkidle' })
await a.waitForTimeout(1500)
const legacyBefore = await readStore(a, 'noor:favorites')
await favBtn(a).click()
await a.waitForTimeout(500)
const migrated = await readStore(a, 'noor:favorites')
check('صيغة قديمة بلا عدّاد تُقرأ', legacyBefore?.v === null && legacyBefore?.data?.length === 1)
check('أول كتابة ترقّي العدّاد لـ١', migrated?.v === 1, `v=${migrated?.v}`)
check('الترحيل يحفظ القديم والجديد', Array.isArray(migrated?.data) && migrated.data.length === 2, `len=${migrated?.data?.length}`)
check('عدد المفضلة في الصفحة', await (async () => {
  await a.goto(BASE + '#/favorites', { waitUntil: 'networkidle' })
  await a.waitForTimeout(1200)
  return (await a.locator('main ul li').count()) >= 1
})())

console.log(results.join('\n'))
console.log(`TOTAL ${results.filter((r) => r.startsWith('PASS')).length}/${results.length}`)
await browser.close()
