import { chromium } from 'playwright'
const BASE = process.env.BASE ?? 'http://127.0.0.1:4318/noor-alhidaya/'
const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 1200, height: 900 }, locale: 'ar-EG' })
const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 80)))
const res = []; const check = (n, ok, d = '') => res.push(`${ok ? 'PASS' : 'FAIL'} ${n}${d ? ' — ' + d : ''}`)

// لينك مباشر: المربع يطابق نص الرابط
await p.goto(BASE + '#/search?q=' + encodeURIComponent('الصبر'), { waitUntil: 'networkidle' })
await p.waitForTimeout(1800)
const inputVal = await p.locator('main input[type=search]').first().inputValue()
check('لينك مباشر: المربع فيه نفس الكلمة', inputVal === 'الصبر', inputVal)
// ثم انتقال للينك تاني بنفس الصفحة
await p.goto(BASE + '#/search?q=' + encodeURIComponent('الرحمة'), { waitUntil: 'networkidle' })
await p.waitForTimeout(1800)
check('لينك تاني: المربع اتحدّث', (await p.locator('main input[type=search]').first().inputValue()) === 'الرحمة')

// الفرز يتصفّر مع بحث جديد
await p.goto(BASE + '#/search?q=' + encodeURIComponent('الله'), { waitUntil: 'networkidle' })
await p.waitForTimeout(1800)
const selects = p.locator('main select')
await selects.nth(0).selectOption('relevance')
await p.waitForTimeout(1200)
const sortAfterPick = await selects.nth(0).inputValue()
check('الفرز بيتغيّر يدويًا', sortAfterPick === 'relevance', sortAfterPick)
await p.locator('main input[type=search]').first().fill('الرحمن')
await p.keyboard.press('Enter')
await p.waitForTimeout(2200)
const sortAfterNew = await p.locator('main select').nth(0).inputValue()
check('بحث جديد يرجّع الفرز للافتراضي', sortAfterNew === 'mushaf', sortAfterNew)
console.log(res.join('\n')); console.log(`TOTAL ${res.filter(x => x.startsWith('PASS')).length}/${res.length}`)
console.log('ERRORS:', errs.length ? errs.join(' | ') : 'none')
await b.close()
