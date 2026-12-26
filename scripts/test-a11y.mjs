import { chromium } from 'playwright'
import AxeBuilder from '@axe-core/playwright'

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:4173/'
const browser = await chromium.launch()
const results = []

for (const [name, viewport, theme] of [
  ['home-desktop-dark', { width: 1280, height: 900 }, 'dark'],
  ['home-desktop-light', { width: 1280, height: 900 }, 'light'],
  ['home-mobile-dark', { width: 390, height: 844 }, 'dark'],
]) {
  const context = await browser.newContext({ viewport, locale: 'ar-EG', timezoneId: 'Africa/Cairo', colorScheme: theme })
  const page = await context.newPage()
  await page.addInitScript((value) => localStorage.setItem('noor:theme', value), theme)
  await page.goto(BASE, { waitUntil: 'networkidle' })
  await page.waitForTimeout(600)
  const scan = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']).analyze()
  results.push({
    name,
    violations: scan.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, help: v.help })),
    passes: scan.passes.length,
  })
  await context.close()
}

await browser.close()
console.log(JSON.stringify(results, null, 2))
