import { chromium } from 'playwright'
const BASE = process.env.BASE ?? 'http://127.0.0.1:4318/noor-alhidaya/'
const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 1280, height: 950 }, locale: 'ar-EG' })
const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 80)))
const res = []; const check = (n, ok, d = '') => res.push(`${ok ? 'PASS' : 'FAIL'} ${n}${d ? ' — ' + d : ''}`)

// المكتبة: كل بطاقة تفتح بابها الحقيقي
await p.goto(BASE + '#/library', { waitUntil: 'networkidle' })
await p.waitForTimeout(1500)
for (const [label, cat] of [['السيرة', '7'], ['الحديث', '2'], ['الفقه والعبادات', '4']]) {
  const href = await p.locator(`main a:has(h2:text-is("${label}"))`).first().getAttribute('href')
  check(`بطاقة «${label}» تفتح القسم ${cat}`, (href ?? '').includes(`category=${cat}`), href ?? '')
}

// الأحاديث: شجرة هرمية + عنوان الباب ظاهر + سبعة أقسام
await p.goto(BASE + '#/hadith', { waitUntil: 'networkidle' })
await p.waitForTimeout(2500)
const roots = await p.locator('main button[aria-pressed]').count()
const treeItems = await p.locator('main nav, main ul li button').count()
const h2 = await p.locator('main h2').first().innerText()
check('الباب المفتوح له عنوان ظاهر', h2.length > 2, h2)
const expanders = await p.locator('main button[aria-expanded]').count()
check('في أزرار فتح/طيّ (شجرة)', expanders > 3, `expanders=${expanders}`)
// عدّ الأقسام السبعة
const rootLabels = await p.locator('main button[aria-pressed]').allInnerTexts()
check('سبعة أقسام في الأعلى', rootLabels.filter(t => !t.includes('صحيح') && !t.includes('حسن') && !t.includes('ضعيف')).length >= 7, rootLabels.slice(0, 9).join(' | '))

// فتح قسم «السيرة والتاريخ» يعرض أحاديثه
await p.goto(BASE + '#/hadith?category=7', { waitUntil: 'networkidle' })
await p.waitForTimeout(2500)
const siraH2 = await p.locator('main h2').first().innerText()
check('رابط القسم يفتح عنوانه', siraH2.includes('السيرة'), siraH2)
const articles = await p.locator('main article').count()
check('القسم بيعرض أحاديث', articles > 0, `articles=${articles}`)

// الشجرة: طيّ وفتح باب فرعي
await p.goto(BASE + '#/hadith', { waitUntil: 'networkidle' })
await p.waitForTimeout(2200)
const before = await p.locator('main ul li').count()
const firstToggle = p.locator('main button[aria-expanded="true"]').first()
await firstToggle.click()
await p.waitForTimeout(400)
const after = await p.locator('main ul li').count()
check('الطيّ بيقلل الأبواب المعروضة', after < before, `${before} → ${after}`)

console.log(res.join('\n')); console.log(`TOTAL ${res.filter(x => x.startsWith('PASS')).length}/${res.length}`)
console.log('ERRORS:', errs.length ? errs.join(' | ') : 'none')
await b.close()
