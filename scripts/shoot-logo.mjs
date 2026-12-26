import { chromium } from 'playwright'
const browser = await chromium.launch()
for (const theme of ['dark', 'light']) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 200 }, deviceScaleFactor: 3, locale: 'ar-EG', colorScheme: theme })
  const page = await ctx.newPage()
  await page.addInitScript((v) => localStorage.setItem('noor:theme', v), theme)
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' })
  await page.waitForTimeout(400)
  await page.locator('header').screenshot({ path: `test-output/logo-header-${theme}.png` })
  await ctx.close()
}
// الشعار بأحجام صغيرة على خلفيتين
const page = await browser.newPage({ viewport: { width: 520, height: 200 }, deviceScaleFactor: 3 })
const svg = await (await fetch('http://127.0.0.1:4173/logo.svg')).text()
await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>
body{margin:0;font-family:sans-serif;display:flex}
.row{flex:1;display:flex;align-items:center;justify-content:center;gap:18px;padding:20px}
.dark{background:#0A1F1A}.light{background:#FAF6EE}
svg{display:block}
</style></head><body>
<div class="row dark"><span style="width:32px;height:32px">${svg.replace('width="64" height="64"','width="32" height="32"')}</span>
<span style="width:24px;height:24px">${svg.replace('width="64" height="64"','width="24" height="24"')}</span>
<span style="width:48px;height:48px">${svg.replace('width="64" height="64"','width="48" height="48"')}</span></div>
<div class="row light"><span style="width:32px;height:32px">${svg.replace('width="64" height="64"','width="32" height="32"')}</span>
<span style="width:24px;height:24px">${svg.replace('width="64" height="64"','width="24" height="24"')}</span>
<span style="width:48px;height:48px">${svg.replace('width="64" height="64"','width="48" height="48"')}</span></div>
</body></html>`)
await page.waitForTimeout(300)
await page.screenshot({ path: 'test-output/logo-sizes.png' })
await browser.close()
