import { chromium } from 'playwright'
const B = 'http://127.0.0.1:4326/noor-alhidaya/'
const pages = [['#/library','library'],['#/adhkar','adhkar'],['#/hadith','hadith']]
const b = await chromium.launch()
const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'ar-EG' })
const p = await c.newPage()
await p.addInitScript(() => localStorage.setItem('noor:theme', JSON.stringify({ __v: 1, data: 'light' })))
for (const [route, name] of pages) {
  await p.goto(B + route, { waitUntil: 'networkidle' })
  await p.waitForTimeout(2500)
  const info = await p.evaluate(() => ({ h1: document.querySelector('h1')?.textContent ?? '—', ox: document.documentElement.scrollWidth - document.documentElement.clientWidth, cards: document.querySelectorAll('.surface').length }))
  await p.screenshot({ path: `/downloads/pv2-390-${name}.png` })
  console.log(name, JSON.stringify(info))
}
await b.close()
