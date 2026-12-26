/* يولّد أيقونات PWA من public/logo.svg (دقة كاملة عبر Chromium) + favicon.ico */
import { chromium } from 'playwright'
import { readFile, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'

const svg = await readFile('public/logo.svg', 'utf8')
const markSvg = await readFile('public/favicon.svg', 'utf8')
const browser = await chromium.launch()

const targets = [
  { file: 'public/icons/icon-192.png', size: 192, pad: 0.06, src: 'mark' },
  { file: 'public/icons/icon-512.png', size: 512, pad: 0.12, src: 'full' },
  { file: 'public/icons/icon-180.png', size: 180, pad: 0.06, src: 'mark' },
  { file: 'public/icons/icon-maskable-512.png', size: 512, pad: 0.26, src: 'full' },
]

for (const { file, size, pad, src } of targets) {
  const svgSrc = src === 'mark' ? markSvg : svg
  const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 })
  const inner = Math.round(size * (1 - pad * 2))
  await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>
    html,body{margin:0;padding:0;width:${size}px;height:${size}px;background:transparent}
    .wrap{width:${size}px;height:${size}px;display:grid;place-items:center;background:#081511;border-radius:${Math.round(size * 0.22)}px}
    svg{width:${inner}px;height:${inner}px;display:block}
  </style></head><body><div class="wrap">${svgSrc}</div></body></html>`)
  await page.waitForTimeout(150)
  await page.screenshot({ path: file, omitBackground: true })
  await page.close()
  console.log('wrote', file)
}
// favicon.ico من 32px
const page = await browser.newPage({ viewport: { width: 32, height: 32 }, deviceScaleFactor: 4 })
await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>
  html,body{margin:0;width:32px;height:32px;background:transparent}
  .wrap{width:32px;height:32px;display:grid;place-items:center;background:#081511;border-radius:7px}
  svg{width:32px;height:32px;display:block}
</style></head><body><div class="wrap">${markSvg}</div></body></html>`)
await page.screenshot({ path: '/tmp/favicon-128.png', omitBackground: true })
await page.close()
await browser.close()

// تحويل PNG إلى ICO بأحجام متعددة
const py = `
from PIL import Image
img = Image.open('/tmp/favicon-128.png').convert('RGBA')
img.save('public/favicon.ico', sizes=[(16,16),(32,32),(48,48)])
print('favicon.ico ok')
`
await writeFile('/tmp/ico.py', py)
console.log(execFileSync('python3', ['/tmp/ico.py']).toString().trim())
