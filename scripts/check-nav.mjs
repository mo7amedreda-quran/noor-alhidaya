import { chromium } from 'playwright'
const b = await chromium.launch()
for (const w of [768, 900, 1024, 1280]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 800 }, locale: 'ar-EG' })
  const p = await ctx.newPage()
  await p.goto('http://127.0.0.1:4173/noor-alhidaya/#/hadith', { waitUntil: 'networkidle' })
  await p.waitForTimeout(500)
  const info = await p.evaluate(() => {
    const header = document.querySelector('header')
    const nav = header?.querySelector('nav')
    if (!header || !nav) return null
    const h = header.getBoundingClientRect()
    const n = nav.getBoundingClientRect()
    return { headerOverflow: header.scrollWidth > header.clientWidth + 1, navRight: Math.round(n.right), navLeft: Math.round(n.left), navWidth: Math.round(n.width), hWidth: Math.round(h.width) }
  })
  console.log(w, JSON.stringify(info))
  if (w === 768) await p.screenshot({ path: 'test-output/r11-header-768.png', clip: { x: 0, y: 0, width: w, height: 90 } })
  await ctx.close()
}
await b.close()
