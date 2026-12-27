import { chromium } from 'playwright'
const BASE = process.env.BASE ?? 'http://127.0.0.1:4318/noor-alhidaya/'
const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 1280, height: 1000 }, locale: 'ar-EG' })
const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 80)))
const res = []; const check = (n, ok, d = '') => res.push(`${ok ? 'PASS' : 'FAIL'} ${n}${d ? ' — ' + d : ''}`)
await p.goto(BASE + '#/', { waitUntil: 'networkidle' })
await p.waitForTimeout(3000)
const info = await p.evaluate(() => {
  const aside = document.querySelector('aside[aria-label="اليوم"]')
  const ps = [...(aside?.querySelectorAll('p') ?? [])]
  const ref = ps.find((el) => /أخرجه|رواه|برقم|وانظر/.test(el.textContent))
  if (!ref) return null
  const cs = getComputedStyle(ref)
  return {
    clamp: cs.webkitLineClamp, overflow: cs.overflow,
    client: ref.clientHeight, scroll: ref.scrollHeight,
    text: ref.textContent.trim(),
  }
})
check('سطر التخريج موجود', Boolean(info))
check('مفيش قص (clamp)', info && (info.clamp === 'none' || info.clamp === ''), info?.clamp)
check('كل النص ظاهر (scroll=client)', info && Math.abs(info.scroll - info.client) <= 2, `${info?.scroll} vs ${info?.client}`)
check('مفيش «…»', info && !info.text.includes('…'), info?.text?.slice(-30))
check('الترقيم سليم: «برقم» بلا فاصلة قبله', info && !/برقم\s*،/.test(info.text), (info?.text ?? '').slice(0, 80))
console.log(res.join('\n')); console.log(`TOTAL ${res.filter(x => x.startsWith('PASS')).length}/${res.length}`)
console.log('ERRORS:', errs.length ? errs.join(' | ') : 'none')
await b.close()
