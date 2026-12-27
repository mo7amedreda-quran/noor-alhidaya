import { chromium } from 'playwright'
const BASE = process.env.BASE ?? 'http://127.0.0.1:4318/noor-alhidaya/'
const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 1200, height: 900 }, locale: 'ar-EG' })
const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 80)))
const res = []; const check = (n, ok, d = '') => res.push(`${ok ? 'PASS' : 'FAIL'} ${n}${d ? ' — ' + d : ''}`)
const search = async (q) => {
  await p.goto(BASE + '#/search?q=' + encodeURIComponent(q), { waitUntil: 'networkidle' })
  await p.waitForTimeout(2200)
  return p.evaluate(() => {
    const items = [...document.querySelectorAll('main ol li, main ul li')]
    const status = document.querySelector('main [role=status]')?.textContent ?? ''
    return { count: items.length, status, first: items.slice(0, 3).map(li => li.innerText.replace(/\n+/g, ' | ').slice(0, 110)) }
  })
}
let r = await search('الكتاب')
check('«الكتاب»: أول نتيجة البقرة ٢', /البقرة/.test(r.first[0] ?? '') && /٢/.test(r.first[0] ?? ''), r.first[0])
check('«الكتاب»: مفيش «فتاب» في أول ٣', !r.first.some(t => t.includes('فتاب')), r.first.join(' // '))
r = await search('الرحمن')
check('«الرحمن»: عدد النتائج', /\d/.test(r.status), r.status)
// فلتر السورة ما يفضلش مفعّل بعد بحث جديد
await p.goto(BASE + '#/search?q=' + encodeURIComponent('الله'), { waitUntil: 'networkidle' })
await p.waitForTimeout(2000)
await p.selectOption('main select >> nth=1', '2')
await p.waitForTimeout(600)
const beforeNew = await p.evaluate(() => document.querySelector('main [role=status]')?.textContent ?? '')
await p.goto(BASE + '#/search?q=' + encodeURIComponent('الرحمن'), { waitUntil: 'networkidle' })
await p.waitForTimeout(2000)
const afterNew = await p.evaluate(() => ({
  status: document.querySelector('main [role=status]')?.textContent ?? '',
  filter: document.querySelector('main select:nth-of-type(2)')?.value ?? '',
}))
check('فلتر السورة بيتصفّر مع بحث جديد', !/١ /.test(afterNew.status), `${beforeNew} → ${afterNew.status}`)
r = await search('الإيمان')
check('«الإيمان»: مفيش «الأيامى»', !r.first.some(t => t.includes('الأيامى')), r.first.join(' // '))
r = await search('كاتب')
check('«كاتب»: مفيش «تابوا»', !r.first.some(t => t.includes('تابوا')), r.first[0])
r = await search('مكتوب')
check('«مكتوب»: مفيش «يتوب»', !r.first.some(t => t.includes('يتوب')), r.first[0])
console.log(res.join('\n')); console.log(`TOTAL ${res.filter(x => x.startsWith('PASS')).length}/${res.length}`)
console.log('ERRORS:', errs.length ? errs.join(' | ') : 'none')
await b.close()
