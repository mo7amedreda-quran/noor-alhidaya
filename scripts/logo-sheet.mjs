import { chromium } from 'playwright'

const mark = ({ star = true, rays = true, nss = false, gold = '#C8A96A', green = '#35B48F', bookGold = '#C8A96A' }) => `
<svg viewBox="0 0 64 64" fill="none">
  ${star ? `<g stroke="${gold}" stroke-width="${nss ? 1.1 : 1.6}" ${nss ? 'vector-effect="non-scaling-stroke"' : ''} opacity="0.9">
    <rect x="12.5" y="12.5" width="39" height="39" rx="1.6"/>
    <rect x="12.5" y="12.5" width="39" height="39" rx="1.6" transform="rotate(45 32 32)"/>
  </g>` : ''}
  ${rays ? `<g stroke="${gold}" stroke-width="${nss ? 1.1 : 1.8}" ${nss ? 'vector-effect="non-scaling-stroke"' : ''} stroke-linecap="round">
    <path d="M32 11.2v3.6"/><path d="M24.6 13.1l1.5 3"/><path d="M39.4 13.1l-1.5 3"/>
  </g>` : ''}
  <path d="M34.8 17.6a7.2 7.2 0 1 0 0 13.2 5.8 5.8 0 1 1 0-13.2Z" fill="${gold}"/>
  <path d="M32 35.8c-5.7-3.2-13.4-3.6-18.5-1.1v12.4c5.1-2.5 12.8-2.1 18.5 1.1Z" fill="${green}" stroke="${bookGold}" stroke-width="${nss ? 1.1 : 1.2}" ${nss ? 'vector-effect="non-scaling-stroke"' : ''}/>
  <path d="M32 35.8c5.7-3.2 13.4-3.6 18.5-1.1v12.4c-5.1-2.5-12.8-2.1-18.5 1.1Z" fill="${green}" stroke="${bookGold}" stroke-width="${nss ? 1.1 : 1.2}" ${nss ? 'vector-effect="non-scaling-stroke"' : ''}/>
  <path d="M32 35.8v12.4" stroke="${bookGold}" stroke-width="${nss ? 1.1 : 1.2}" ${nss ? 'vector-effect="non-scaling-stroke"' : ''}/>
</svg>`

const variants = [
  ['A حالي (خطوط متغيرة)', mark({})],
  ['B خطوط ثابتة', mark({ nss: true })],
  ['C بلا أشعة', mark({ rays: false, nss: true })],
  ['D مصغّر (كتاب+هلال)', mark({ star: false, rays: false, nss: true })],
]
const sizes = [48, 32, 24]

const html = `<!doctype html><html dir="rtl"><head><meta charset="utf-8"><style>
body{margin:0;font-family:'Noto Kufi Arabic',sans-serif}
.row{display:flex;align-items:center;gap:28px;padding:18px 24px}
.dark{background:#0A1F1A;color:#F3EDDD}.light{background:#FAF6EE;color:#14342B}
.name{width:180px;font-size:13px;opacity:.7}
.cell{display:flex;align-items:center;gap:16px}
</style></head><body>
${variants.map(([name, svg]) => `
<div class="row dark"><span class="name">${name}</span>${sizes.map((s) => `<span class="cell"><span style="width:${s}px;height:${s}px;display:block">${svg.replace('<svg ', `<svg width="${s}" height="${s}" `)}</span></span>`).join('')}</div>
<div class="row light"><span class="name">${name}</span>${sizes.map((s) => `<span class="cell"><span style="width:${s}px;height:${s}px;display:block">${svg.replace('<svg ', `<svg width="${s}" height="${s}" `)}</span></span>`).join('')}</div>`).join('')}
</body></html>`

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 760, height: 720 }, deviceScaleFactor: 3 })
await page.setContent(html)
await page.waitForTimeout(300)
await page.screenshot({ path: 'test-output/logo-variants.png', fullPage: true })
await browser.close()
console.log('sheet written')
