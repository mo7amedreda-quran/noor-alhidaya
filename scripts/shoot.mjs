import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:4173/'
const OUT = 'test-output'
await mkdir(OUT, { recursive: true })

const browser = await chromium.launch()
const problems = []

async function shoot(name, viewport, theme = 'dark') {
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: 2,
    locale: 'ar-EG',
    timezoneId: 'Africa/Cairo',
    colorScheme: theme,
  })
  const page = await context.newPage()
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(`[${name}] console: ${message.text()}`)
  })
  page.on('pageerror', (error) => problems.push(`[${name}] pageerror: ${error.message}`))
  await page.addInitScript((value) => localStorage.setItem('noor:theme', value), theme)
  await page.goto(BASE, { waitUntil: 'networkidle' })
  await page.waitForTimeout(1000)

  const facts = await page.evaluate(() => {
    const ayah = document.querySelector('.ayah-text')
    return {
      title: document.title,
      dir: document.documentElement.dir,
      ayahChars: ayah ? ayah.textContent.trim().length : 0,
      ayahFont: ayah ? getComputedStyle(ayah).fontFamily : '',
      fontsLoaded: document.fonts ? document.fonts.status : 'n/a',
      h1: document.querySelector('h1')?.textContent?.trim() ?? '',
      bodyWidth: document.body.scrollWidth,
      viewportWidth: window.innerWidth,
      horizontalOverflow: document.body.scrollWidth > window.innerWidth + 1,
      sections: document.querySelectorAll('section').length,
      ayahOfDayText: ayah ? ayah.textContent.trim().slice(0, 40) : '',
    }
  })

  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true })
  await context.close()
  return facts
}

const desktop = await shoot('home-desktop', { width: 1280, height: 900 })
const mobile = await shoot('home-mobile', { width: 390, height: 844 })
const light = await shoot('home-desktop-light', { width: 1280, height: 900 }, 'light')

await browser.close()
console.log(JSON.stringify({ desktop, mobile, light, problems }, null, 2))
