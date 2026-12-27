import { chromium } from 'playwright'
const BASE = process.env.BASE ?? 'http://127.0.0.1:4318/noor-alhidaya/'
const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 1280, height: 950 }, locale: 'ar-EG' })
const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 80)))
const res = []; const check = (n, ok, d = '') => res.push(`${ok ? 'PASS' : 'FAIL'} ${n}${d ? ' — ' + d : ''}`)

await p.goto(BASE + '#/library', { waitUntil: 'networkidle' })
await p.waitForTimeout(1500)
const t = await p.locator('main').innerText()
check('فيها بطاقة المصحف', t.includes('المصحف'))
check('التسمية «الأحاديث»', t.includes('الأحاديث'))
check('مفيش «قريبًا»', !t.includes('قريبًا'))
check('الأعداد بصيغة «منها»', t.includes('منها'))
check('السياق الكامل مذكور', /حديثًا فريدًا/.test(t))

await p.goto(BASE + '#/', { waitUntil: 'networkidle' })
await p.waitForTimeout(1500)
const home = await p.locator('main').innerText()
check('الرئيسية: المكتبة بقت رابط لا «قريبًا»', !/السيرة والمكتبة/.test(home))
const libLink = await p.locator('main a[href*="#/library"], main a[href="/library"]').count()
check('الرئيسية فيها رابط المكتبة', libLink > 0, `count=${libLink}`)

await p.goto(BASE + '#/adhkar', { waitUntil: 'networkidle' })
await p.waitForTimeout(1500)
const adh = await p.locator('main').innerText()
check('الأذكار: «موضعًا» بدل «ذكرًا»', /موضعًا/.test(adh), (adh.match(/[٠-٩]+ موضعًا[^\n]*/) ?? [''])[0])
check('الأذكار: عدد النصوص الفريدة مذكور', /نصًا فريدًا/.test(adh))

await p.goto(BASE + '#/radio', { waitUntil: 'networkidle' })
await p.waitForTimeout(1800)
const foot = await p.locator('footer').innerText()
for (const label of ['الأحاديث', 'القرّاء', 'المكتبة', 'المصادر']) {
  check(`التذييل فيه «${label}»`, foot.includes(label))
}
check('تسمية الإذاعة موحّدة في التذييل', foot.includes('الإذاعة') && !foot.includes('الراديو'))
console.log(res.join('\n')); console.log(`TOTAL ${res.filter(x => x.startsWith('PASS')).length}/${res.length}`)
console.log('ERRORS:', errs.length ? errs.join(' | ') : 'none')
await b.close()
