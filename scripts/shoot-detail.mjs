import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:4173/'
const OUT = 'test-output'
await mkdir(OUT, { recursive: true })
const browser = await chromium.launch()

async function open(viewport, theme = 'dark', dsf = 1) {
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: dsf,
    locale: 'ar-EG',
    timezoneId: 'Africa/Cairo',
    colorScheme: theme,
  })
  const page = await context.newPage()
  await page.addInitScript((value) => localStorage.setItem('noor:theme', value), theme)
  await page.goto(BASE, { waitUntil: 'networkidle' })
  await page.waitForTimeout(800)
  return { context, page }
}

// 1) الهيرو — ديسكتوب
{
  const { context, page } = await open({ width: 1280, height: 900 })
  await page.screenshot({ path: `${OUT}/detail-hero-desktop.png` })
  const metrics = await page.evaluate(() => {
    const ayah = document.querySelector('.ayah-text')
    const h1 = document.querySelector('h1')
    const p = document.querySelector('h1 + p')
    const style = (el) => (el ? getComputedStyle(el) : null)
    const charsPerLine = (el) => {
      if (!el) return 0
      const rect = el.getBoundingClientRect()
      const cs = getComputedStyle(el)
      const fontSize = parseFloat(cs.fontSize)
      const lineHeight = parseFloat(cs.lineHeight)
      const lines = Math.round(rect.height / lineHeight)
      return { lines, approxCharsPerLine: Math.round(el.textContent.trim().length / Math.max(1, lines)), fontSize }
    }
    return {
      h1: { ...charsPerLine(h1), font: style(h1)?.fontFamily },
      intro: charsPerLine(p),
      ayah: { ...charsPerLine(ayah), font: style(ayah)?.fontFamily },
      body: style(document.body)?.fontFamily,
      eyebrowColor: style(document.querySelector('.eyebrow'))?.color,
      bg: style(document.body)?.backgroundColor,
    }
  })
  console.log('METRICS', JSON.stringify(metrics, null, 2))
  await context.close()
}

// 2) الأقسام — ديسكتوب
{
  const { context, page } = await open({ width: 1280, height: 900 })
  await page.locator('#sections-title').scrollIntoViewIfNeeded()
  await page.waitForTimeout(400)
  await page.screenshot({ path: `${OUT}/detail-sections-desktop.png` })
  await context.close()
}

// 3) التذييل — ديسكتوب
{
  const { context, page } = await open({ width: 1280, height: 900 })
  await page.locator('footer').scrollIntoViewIfNeeded()
  await page.waitForTimeout(400)
  await page.locator('footer').screenshot({ path: `${OUT}/detail-footer-desktop.png` })
  await context.close()
}

// 4) موبايل — أعلى الصفحة + الأقسام
{
  const { context, page } = await open({ width: 390, height: 844 }, 'dark', 2)
  await page.screenshot({ path: `${OUT}/detail-mobile-top.png` })
  await page.locator('#sections-title').scrollIntoViewIfNeeded()
  await page.waitForTimeout(400)
  await page.screenshot({ path: `${OUT}/detail-mobile-sections.png` })
  await context.close()
}

// 5) الوضع النهاري
{
  const { context, page } = await open({ width: 1280, height: 900 }, 'light')
  await page.screenshot({ path: `${OUT}/detail-hero-light.png` })
  await context.close()
}

// 6) المسبحة مفتوحة
{
  const { context, page } = await open({ width: 390, height: 844 }, 'dark', 2)
  await page.getByRole('button', { name: 'المسبحة' }).click()
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${OUT}/detail-mobile-tasbih.png` })
  await context.close()
}

await browser.close()
console.log('done')
