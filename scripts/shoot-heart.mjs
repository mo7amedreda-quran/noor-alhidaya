import { chromium } from 'playwright'
const browser = await chromium.launch()
const OUT = 'test-output'

async function run(name, viewport, dsf = 1) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: dsf, locale: 'ar-EG', timezoneId: 'Africa/Cairo' })
  const page = await context.newPage()
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' })
  await page.waitForTimeout(600)
  await page.locator('#heart-title').scrollIntoViewIfNeeded()
  await page.waitForTimeout(300)
  await page.getByRole('button', { name: 'قلق', exact: true }).click()
  await page.waitForTimeout(700)
  await page.screenshot({ path: `${OUT}/${name}.png` })
  const info = await page.evaluate(() => {
    const section = document.querySelector('section[aria-labelledby="heart-title"]')
    const ayah = section?.querySelector('.ayah-text-sm')
    const dhikr = section?.querySelectorAll('p')[3]
    return {
      ayah: ayah?.textContent?.trim().slice(0, 80),
      dhikr: dhikr?.textContent?.trim().slice(0, 80),
      height: section ? Math.round(section.getBoundingClientRect().height) : 0,
    }
  })
  console.log(name, JSON.stringify(info))
  await context.close()
}

await run('detail-heart-desktop', { width: 1280, height: 900 })
await run('detail-heart-mobile', { width: 390, height: 844 }, 2)
await browser.close()
