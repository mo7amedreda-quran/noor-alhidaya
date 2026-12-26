import { chromium } from 'playwright'
import AxeBuilder from '@axe-core/playwright'

const BASE = 'http://127.0.0.1:4314/noor-alhidaya/'
const ROUTES = [
  ['home', ''],
  ['quran', '#/quran'],
  ['surah', '#/quran/18'],
  ['mushaf', '#/mushaf/48'],
  ['tafsir', '#/tafsir?surah=1'],
  ['adhkar', '#/adhkar'],
  ['radio', '#/radio'],
  ['reciters', '#/reciters'],
  ['hadith', '#/hadith'],
  ['search', '#/search'],
  ['favorites', '#/favorites'],
  ['khatma', '#/khatma'],
  ['library', '#/library'],
  ['sources', '#/sources'],
  ['sadaqa', '#/sadaqa'],
]

const browser = await chromium.launch()
let total = 0
const problems = []

for (const theme of ['dark', 'light']) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'ar-EG', timezoneId: 'Africa/Cairo' })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message.slice(0, 80)))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push('console: ' + message.text().slice(0, 80))
  })
  await page.addInitScript((value) => localStorage.setItem('noor:theme', value), theme)

  for (const [name, route] of ROUTES) {
    await page.goto(BASE + route, { waitUntil: 'networkidle' })
    await page.waitForTimeout(1100)
    const scan = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    total += 1
    const violations = scan.violations.filter((item) => item.impact === 'serious' || item.impact === 'critical')
    if (violations.length) {
      problems.push({ theme, name, violations: violations.map((v) => `${v.id}(${v.nodes.length})`) })
    }
  }
  if (errors.length) problems.push({ theme, errors: errors.slice(0, 5) })
  await context.close()
}

console.log('scanned', total, 'page/theme pairs')
console.log('problems:', JSON.stringify(problems, null, 1))
await browser.close()
