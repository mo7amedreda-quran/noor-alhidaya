import { chromium } from 'playwright'
const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:4173/'
const browser = await chromium.launch()

for (const [name, viewport] of [['mobile', { width: 390, height: 844 }], ['desktop', { width: 1280, height: 900 }]]) {
  const context = await browser.newContext({ viewport, locale: 'ar-EG', timezoneId: 'Africa/Cairo' })
  const page = await context.newPage()
  await page.goto(BASE, { waitUntil: 'networkidle' })
  await page.waitForTimeout(600)
  const info = await page.evaluate(() => {
    const pick = (selector) => {
      const el = document.querySelector(selector)
      if (!el) return null
      const rect = el.getBoundingClientRect()
      const cs = getComputedStyle(el)
      let textRect = null
      const node = el.firstChild
      if (node && node.nodeType === 3) {
        const range = document.createRange()
        range.selectNodeContents(el)
        const r = range.getBoundingClientRect()
        textRect = { left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width) }
      }
      return {
        rect: { left: Math.round(rect.left), right: Math.round(rect.right), width: Math.round(rect.width) },
        textRect,
        textAlign: cs.textAlign,
        direction: cs.direction,
        display: cs.display,
        justifyItems: cs.justifyItems,
        alignItems: cs.alignItems,
        marginInline: `${cs.marginInlineStart}/${cs.marginInlineEnd}`,
      }
    }
    return {
      container: pick('main > div > div > div'),
      ayahSection: pick('main section[aria-labelledby="ayah-of-day-title"]'),
      eyebrowRow: pick('main section[aria-labelledby="ayah-of-day-title"] > div'),
      ayah: pick('.ayah-text'),
      metaRow: pick('main section[aria-labelledby="ayah-of-day-title"] > div:nth-of-type(2)'),
      aside: pick('main aside'),
      grid: (() => {
        const el = document.querySelector('main section[aria-labelledby="ayah-of-day-title"]').parentElement
        const cs = getComputedStyle(el)
        return { display: cs.display, justifyItems: cs.justifyItems, gridTemplateColumns: cs.gridTemplateColumns, rect: el.getBoundingClientRect().width }
      })(),
    }
  })
  console.log(name, JSON.stringify(info, null, 2))
  await context.close()
}
await browser.close()
