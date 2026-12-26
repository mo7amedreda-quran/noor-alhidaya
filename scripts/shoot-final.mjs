import { chromium } from 'playwright'
const browser = await chromium.launch()
const OUT = 'test-output'
const BASE = 'http://127.0.0.1:4173/'
const problems = []

async function open(viewport, theme = 'dark', dsf = 1) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: dsf, locale: 'ar-EG', timezoneId: 'Africa/Cairo', colorScheme: theme })
  const page = await context.newPage()
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()) })
  page.on('pageerror', (e) => problems.push(e.message))
  await page.addInitScript((v) => localStorage.setItem('noor:theme', v), theme)
  await page.goto(BASE, { waitUntil: 'networkidle' })
  await page.waitForTimeout(700)
  return { context, page }
}

// ديسكتوب كامل
{
  const { context, page } = await open({ width: 1280, height: 900 })
  await page.screenshot({ path: `${OUT}/home-desktop.png`, fullPage: true })
  await context.close()
}
// موبايل كامل
{
  const { context, page } = await open({ width: 390, height: 844 }, 'dark', 2)
  await page.screenshot({ path: `${OUT}/home-mobile.png`, fullPage: true })
  await context.close()
}
// حال القلب بعد الاختيار — ديسكتوب
{
  const { context, page } = await open({ width: 1280, height: 900 })
  await page.locator('#heart-title').scrollIntoViewIfNeeded()
  await page.getByRole('button', { name: 'قلق', exact: true }).click()
  await page.waitForTimeout(600)
  await page.screenshot({ path: `${OUT}/heart-desktop.png` })
  const text = await page.evaluate(() => {
    const section = document.querySelector('section[aria-labelledby="heart-title"]')
    return section?.innerText.slice(0, 260)
  })
  console.log('HEART:', text)
  await context.close()
}
// حال القلب — موبايل
{
  const { context, page } = await open({ width: 390, height: 844 }, 'dark', 2)
  await page.locator('#heart-title').scrollIntoViewIfNeeded()
  await page.getByRole('button', { name: 'حزين', exact: true }).click()
  await page.waitForTimeout(600)
  await page.screenshot({ path: `${OUT}/heart-mobile.png` })
  await context.close()
}
// الوضع النهاري
{
  const { context, page } = await open({ width: 1280, height: 900 }, 'light')
  await page.screenshot({ path: `${OUT}/home-light.png`, fullPage: true })
  await context.close()
}
await browser.close()
console.log('PROBLEMS', JSON.stringify(problems))
