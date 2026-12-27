import { chromium } from 'playwright'
const BASE = process.env.BASE ?? 'http://127.0.0.1:4318/noor-alhidaya/'
const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 1280, height: 1000 }, locale: 'ar-EG' })
const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 80)))
const res = []; const check = (n, ok, d = '') => res.push(`${ok ? 'PASS' : 'FAIL'} ${n}${d ? ' — ' + d : ''}`)
await p.goto(BASE + '#/sira', { waitUntil: 'networkidle' })
await p.waitForTimeout(2500)
const t = await p.locator('main').innerText()
check('صفحة السيرة فيها عنوانها', /السيرة والتاريخ/.test(t))
const links = await p.locator('main ul li a').count()
check('أبواب السيرة معروضة', links >= 5, `links=${links}`)
check('فيها عدّ أحاديث', /حديثًا/.test(t))
const nav = await p.locator('header nav a[href="#/sira"], header nav a[href="/sira"]').count()
check('السيرة في التنقل', nav > 0, `nav=${nav}`)
// فتح باب يودّي لصفحة الأحاديث على نفس القسم
const firstHref = await p.locator('main ul li a').first().getAttribute('href')
check('الباب يفتح قسمه', /hadith\?category=\d+/.test(firstHref ?? ''), firstHref ?? '')
await p.locator('main ul li a').first().click()
await p.waitForTimeout(2200)
check('الانتقال يعرض أحاديث القسم', (await p.locator('main article').count()) > 0)

// ٣٧: حالة فراغ واحدة
await p.goto(BASE + '#/sadaqa', { waitUntil: 'networkidle' })
await p.waitForTimeout(1800)
const emptyCount = (await p.locator('main').innerText()).split('ابدأ بإضافة اسم').length - 1
const logVisible = await p.locator('main >> text=سجلّ الإهداءات').isVisible().catch(() => false)
check('حالة فراغ واحدة في إهداء القراءة', emptyCount === 1, `count=${emptyCount} · log=${logVisible}`)
console.log(res.join('\n')); console.log(`TOTAL ${res.filter(x => x.startsWith('PASS')).length}/${res.length}`)
console.log('ERRORS:', errs.length ? errs.join(' | ') : 'none')
await b.close()
