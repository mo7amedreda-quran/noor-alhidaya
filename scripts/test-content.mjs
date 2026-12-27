import { chromium } from 'playwright'
const BASE = process.env.BASE ?? 'http://127.0.0.1:4318/noor-alhidaya/'
const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 1200, height: 950 }, locale: 'ar-EG' })
const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 80)))
const res = []; const check = (n, ok, d = '') => res.push(`${ok ? 'PASS' : 'FAIL'} ${n}${d ? ' — ' + d : ''}`)

// ٢٧: صفحة المصادر بلا معرّفات خام ولا كلام داخلي
await p.goto(BASE + '#/sources', { waitUntil: 'networkidle' })
await p.waitForTimeout(1200)
const srcText = await p.locator('main').innerText()
for (const bad of ['quran-uthmani', 'arabic_saadi', 'tafsir-mcp-data', 'غير مذكور في الموقع']) {
  check(`المصادر: مفيش «${bad}»`, !srcText.includes(bad), '')
}
check('المصادر: السعدي وابن كثير مذكورين بصدق', srcText.includes('تفسير السعدي') && srcText.includes('تفسير ابن كثير'))

// ٢٨: رموز التحقيق مش ظاهرة في ابن كثير
await p.goto(BASE + '#/quran/2?ayah=2', { waitUntil: 'networkidle' })
await p.waitForTimeout(2500)
await p.getByRole('button', { name: /تفسير الآية/ }).first().click()
await p.waitForTimeout(2500)
// بدّل لابن كثير
const tabs = p.locator('main button[aria-pressed]')
const n = await tabs.count()
let switched = false
for (let i = 0; i < n; i += 1) {
  const t = await tabs.nth(i).innerText()
  if (t.includes('ابن كثير')) { await tabs.nth(i).click(); switched = true; break }
}
await p.waitForTimeout(3000)
const body = await p.locator('main').innerText()
check('تبويب ابن كثير موجود', switched)
const marks = (body.match(/[¬¥]|\((ك|ن|ز|هـ)\)/g) ?? [])
check('رموز التحقيق مش ظاهرة', marks.length === 0, marks.slice(0, 5).join(','))
check('نص التفسير موجود', body.length > 500, `len=${body.length}`)

console.log(res.join('\n')); console.log(`TOTAL ${res.filter(x => x.startsWith('PASS')).length}/${res.length}`)
console.log('ERRORS:', errs.length ? errs.join(' | ') : 'none')
await b.close()
