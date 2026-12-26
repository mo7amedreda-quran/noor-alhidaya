import { chromium } from 'playwright'
import { AxeBuilder } from '@axe-core/playwright'
const base = 'http://127.0.0.1:4173/noor-alhidaya/'
const browser = await chromium.launch()
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ar-EG', hasTouch: true })
const page = await ctx.newPage()
const errors = []
page.on('pageerror', (e) => errors.push(e.message.slice(0, 80)))

for (const hash of ['#/', '#/mushaf/12', '#/quran/18', '#/hadith', '#/search?q=الصبر', '#/adhkar']) {
  await page.goto(base + hash, { waitUntil: 'networkidle' })
  await page.waitForTimeout(700)
  const title = await page.title()
  const desc = await page.getAttribute('meta[name="description"]', 'content')
  const res = await new AxeBuilder({ page }).analyze()
  console.log(hash, '| title:', title.slice(0, 45), '| desc chars:', (desc || '').length, '| axe:', res.violations.length, res.violations.map((v) => v.id).join(','))
}

// حلقة التركيز
await page.goto(base + '#/', { waitUntil: 'networkidle' })
await page.waitForTimeout(600)
await page.locator('input[type=search]').first().focus()
const ring = await page.evaluate(() => {
  const form = document.querySelector('form')
  const style = form ? getComputedStyle(form) : null
  return style ? { shadow: style.boxShadow.slice(0, 40), borderColor: style.borderColor } : null
})
console.log('FOCUS RING:', JSON.stringify(ring))

// أهداف اللمس
const small = await page.evaluate(() => {
  const nodes = [...document.querySelectorAll('button, select')]
  const small = nodes.map((n) => ({ h: Math.round(n.getBoundingClientRect().height), t: (n.textContent || '').trim().slice(0, 18) })).filter((x) => x.h > 0 && x.h < 44)
  return { total: nodes.length, small: small.slice(0, 6), smallCount: small.length }
})
console.log('TOUCH TARGETS:', JSON.stringify(small))
console.log('ERRORS:', errors.length ? errors.slice(0, 3) : 'none')
await browser.close()
