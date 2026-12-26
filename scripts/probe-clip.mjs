import { chromium } from 'playwright'
const browser = await chromium.launch()
for (const [name, vp, dsf] of [['desk', { width: 1280, height: 900 }, 1], ['mob', { width: 390, height: 844 }, 2]]) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: dsf, locale: 'ar-EG' })
  const page = await ctx.newPage()
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' })
  await page.waitForTimeout(500)
  const info = await page.evaluate(() => {
    const out = []
    for (const sel of ['.ayah-text', '.ayah-text-sm']) {
      document.querySelectorAll(sel).forEach((el) => {
        const cs = getComputedStyle(el)
        const ancestors = []
        let node = el.parentElement
        while (node && node !== document.body) {
          const s = getComputedStyle(node)
          if (s.overflow !== 'visible' || s.overflowY !== 'visible' || s.clipPath !== 'none') {
            ancestors.push(`${node.tagName}.${node.className.toString().slice(0, 40)} overflow=${s.overflow}/${s.overflowY} clip=${s.clipPath}`)
          }
          node = node.parentElement
        }
        out.push({
          sel,
          fontSize: cs.fontSize,
          lineHeight: cs.lineHeight,
          height: Math.round(el.getBoundingClientRect().height),
          scrollHeight: el.scrollHeight,
          clientHeight: el.clientHeight,
          overflow: cs.overflow,
          ancestors,
        })
      })
    }
    return out
  })
  console.log(name, JSON.stringify(info, null, 1))
  await ctx.close()
}
await browser.close()
