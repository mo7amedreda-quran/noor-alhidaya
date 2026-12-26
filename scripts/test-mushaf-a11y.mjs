import { chromium } from 'playwright'
import { AxeBuilder } from '@axe-core/playwright'
const base = 'http://127.0.0.1:4173/noor-alhidaya/'
const browser = await chromium.launch()
for (const theme of ['dark', 'light']) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 900 }, locale: 'ar-EG', colorScheme: theme })
  const page = await ctx.newPage()
  for (const [label, hash, action] of [
    ['mushaf/12', '#/mushaf/12', null],
    ['mushaf/604', '#/mushaf/604', null],
    ['quran/2', '#/quran/2', null],
  ]) {
    await page.goto(base + hash, { waitUntil: 'networkidle' })
    await page.waitForTimeout(700)
    if (action) await action()
    const res = await new AxeBuilder({ page }).analyze()
    console.log(theme, label, 'violations:', res.violations.length, res.violations.map((v) => v.id).join(','))
  }
  // نافذة التحميل
  await page.goto(base + '#/quran/2', { waitUntil: 'networkidle' })
  await page.waitForTimeout(700)
  await page.getByRole('button', { name: 'تحميل', exact: true }).first().click()
  await page.waitForSelector('[role=dialog]')
  const res = await new AxeBuilder({ page }).analyze()
  console.log(theme, 'dialog', 'violations:', res.violations.length, res.violations.map((v) => v.id + ':' + v.nodes.length).join(','))
  await ctx.close()
}
await browser.close()
