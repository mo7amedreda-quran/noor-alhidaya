import { chromium } from 'playwright'
const BASE = process.env.BASE ?? 'https://mo7amedreda-quran.github.io/noor-alhidaya/'
const b = await chromium.launch()
const c = await b.newContext({ viewport: { width: 1280, height: 1000 }, locale: 'ar-EG' })
const p = await c.newPage()
const errs = []
p.on('pageerror', (e) => errs.push(e.message.slice(0, 80)))

const tabsInfo = async () => {
  const tabs = p.locator('main button[aria-pressed]')
  const n = await tabs.count()
  const out = []
  for (let i = 0; i < n; i += 1) out.push((await tabs.nth(i).innerText()).trim())
  return out
}

const measure = async () => {
  return p.evaluate(() => {
    const main = document.querySelector('main')
    const text = main ? main.innerText : ''
    // أكبر فقرة = نص التفسير عادةً
    const paras = [...document.querySelectorAll('main p')].map((el) => el.innerText.trim().length)
    return {
      total: text.length,
      biggestParagraph: paras.length ? Math.max(...paras) : 0,
      hasError: /تعذّر|غير متاح|لا يوجد تفسير/.test(text),
      hasBaqarah: text.includes('لا ريب'),
    }
  })
}

console.log('=== /tafsir/2 ===')
await p.goto(BASE + '#/tafsir/2', { waitUntil: 'networkidle' })
await p.waitForTimeout(3000)
let tabs = await tabsInfo()
console.log('tabs:', tabs)
for (let i = 0; i < tabs.length; i += 1) {
  const t = p.locator('main button[aria-pressed]').nth(i)
  const label = tabs[i]
  await t.click()
  await p.waitForTimeout(4000)
  const m = await measure()
  console.log(`  ${label}: chars=${m.total} biggestP=${m.biggestParagraph} error=${m.hasError} baqarah=${m.hasBaqarah}`)
}

console.log('=== /quran/2?ayah=2 (تبويبات داخل صفحة السورة) ===')
await p.goto(BASE + '#/quran/2?ayah=2', { waitUntil: 'networkidle' })
await p.waitForTimeout(3000)
await p.getByRole('button', { name: /تفسير الآية/ }).first().click()
await p.waitForTimeout(3500)
tabs = await tabsInfo()
console.log('tabs:', tabs)
for (let i = 0; i < tabs.length; i += 1) {
  const label = tabs[i]
  if (!/ميسر|سعدي|كثير/.test(label)) continue
  await p.locator('main button[aria-pressed]').nth(i).click()
  await p.waitForTimeout(4000)
  const m = await measure()
  console.log(`  ${label}: chars=${m.total} biggestP=${m.biggestParagraph} error=${m.hasError}`)
}

console.log('=== /sources ===')
await p.goto(BASE + '#/sources', { waitUntil: 'networkidle' })
await p.waitForTimeout(1500)
const src = await p.locator('main').innerText()
for (const key of ['التفسير الميسر', 'تفسير السعدي', 'تفسير ابن كثير']) {
  const idx = src.indexOf(key)
  console.log(`  ${key}: ${idx === -1 ? 'MISSING' : src.slice(idx, idx + 220).replace(/\n+/g, ' | ')}`)
}
console.log('ERRORS:', errs.length ? errs.join(' | ') : 'none')
await b.close()
