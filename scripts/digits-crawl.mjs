import { chromium } from 'playwright'
const base = process.env.BASE || 'http://127.0.0.1:4179/noor-alhidaya/'
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1440, height: 1000 } })
const errs = []
p.on('pageerror', (e) => errs.push(e.message.slice(0, 90)))
const routes = ['', '#/hadith', '#/search', '#/favorites', '#/tafsir?surah=1', '#/sadaqa', '#/library', '#/sources', '#/adhkar', '#/reciters', '#/radio', '#/khatma', '#/mushaf/2', '#/quran/2', '#/heart']
for (const r of routes) {
  await p.goto(base + r, { waitUntil: 'networkidle' })
  await p.waitForTimeout(900)
  // interactions that reveal API text
  if (r === '#/hadith') {
    const chip = p.getByRole('button', { name: 'العقيدة', exact: true }).first()
    if (await chip.count()) { await chip.click(); await p.waitForTimeout(1500) }
  }
  if (r === '#/search') {
    const input = p.locator('input[type="search"], input[type="text"]').first()
    if (await input.count()) { await input.fill('الصلاة'); await p.waitForTimeout(1500) }
  }
  const txt = await p.locator('main').innerText().catch(() => '')
  const bad = txt.split('\n').filter((l) => /[0-9]/.test(l)).slice(0, 4)
  console.log(r || '/', bad.length ? 'LATIN-> ' + JSON.stringify(bad) : 'clean')
}
console.log('ERRORS:', errs.slice(0, 3))
await b.close()
