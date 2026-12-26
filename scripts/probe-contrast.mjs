import { chromium } from 'playwright'
import AxeBuilder from '@axe-core/playwright'
const browser = await chromium.launch()
const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'ar-EG', colorScheme: 'light' })
const page = await context.newPage()
await page.addInitScript(() => localStorage.setItem('noor:theme', 'light'))
await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' })
await page.waitForTimeout(500)
const scan = await new AxeBuilder({ page }).withTags(['wcag2aa']).analyze()
for (const v of scan.violations) {
  for (const node of v.nodes) {
    console.log(v.id, '|', node.target.join(' '), '|', node.any?.[0]?.message?.replace(/\n/g, ' ').slice(0, 160))
  }
}
await browser.close()
