import { chromium } from 'playwright'
import AxeBuilder from '@axe-core/playwright'

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:4173/'
const ROUTES = ['/', '/quran', '/quran/18', '/tafsir', '/adhkar', '/radio', '/search?q=الصبر', '/favorites', '/khatma', '/sadaqa', '/hadith']
const browser = await chromium.launch()
const report = []

for (const theme of ['dark', 'light']) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'ar-EG', timezoneId: 'Africa/Cairo', colorScheme: theme })
  const page = await ctx.newPage()
  const errors = []
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 120)) })
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message.slice(0, 120)}`))
  await page.addInitScript((v) => localStorage.setItem('noor:theme', v), theme)

  for (const route of ROUTES) {
    errors.length = 0
    await page.goto(`${BASE}#${route}`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(600)
    const scan = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
    const facts = await page.evaluate(() => ({
      h1: document.querySelector('h1')?.textContent?.trim().slice(0, 40) ?? null,
      overflow: document.body.scrollWidth > window.innerWidth + 1,
      placeholder: !!document.querySelector('[data-placeholder]'),
      links: document.querySelectorAll('a').length,
    }))
    report.push({
      theme,
      route,
      h1: facts.h1,
      overflow: facts.overflow,
      placeholder: facts.placeholder,
      violations: scan.violations.map((v) => `${v.id}(${v.nodes.length})`),
      errors: [...errors],
    })
  }
  await ctx.close()
}
await browser.close()
for (const row of report) {
  console.log(`${row.theme.padEnd(5)} ${row.route.padEnd(16)} h1=${row.h1 ? '✓' : '✗'} overflow=${row.overflow ? 'YES' : 'no'} placeholder=${row.placeholder ? 'yes' : 'no'} axe=${row.violations.length ? row.violations.join(',') : '0'} errors=${row.errors.length ? row.errors.join(' | ') : '0'}`)
}
