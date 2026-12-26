import { chromium } from 'playwright'

const base = 'http://127.0.0.1:4230/noor-alhidaya/'
const browser = await chromium.launch()
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ar-EG' })
const page = await ctx.newPage()
const errors = []
page.on('pageerror', (e) => errors.push(e.message.slice(0, 100)))
const log = (...args) => console.log(...args)

// يفحص وجود رموز وقف مستقلة في أي نص معروض (المربعات □)
async function markTokens() {
  return page.evaluate(() => {
    const re = /^[\u0610-\u061A\u06D6-\u06ED\u08D3-\u08FF]+$/
    const found = []
    document.querySelectorAll('p, span, div, h1, h2, li').forEach((el) => {
      if (el.children.length) return
      const text = (el.textContent ?? '').trim()
      if (!text) return
      for (const token of text.split(/\s+/)) if (re.test(token)) found.push(token)
    })
    return found.slice(0, 5)
  })
}

// ---------- الرئيسية ----------
await page.goto(base, { waitUntil: 'networkidle' })
await page.waitForTimeout(1400)
log('HOME marks:', JSON.stringify(await markTokens()))
const body = await page.locator('body').innerText()
log('HOME has sections:', body.includes('المصحف') && body.includes('الأذكار'))
log('HOME cta:', /اقرأ من حيث توقفت|أذكار الصباح|أذكار المساء/.test(body))

// حالات القلب
const heartButtons = await page.evaluate(() =>
  [...document.querySelectorAll('section[aria-labelledby="heart-title"] button')].map((b) => (b.textContent || '').trim()),
)
log('HEART buttons:', JSON.stringify(heartButtons))
await page.getByRole('button', { name: 'قلق', exact: true }).click()
await page.waitForTimeout(1500)
log('HEART marks after قلق:', JSON.stringify(await markTokens()))
await page.locator('section[aria-labelledby="heart-title"]').screenshot({ path: 'test-output/jon-heart-390.png' })
await page.screenshot({ path: 'test-output/jon-home-qalaq-390.png', fullPage: false })

// ---------- الأذكار ----------
await page.goto(base + '#/adhkar', { waitUntil: 'networkidle' })
await page.waitForTimeout(1200)
log('ADHKAR marks:', JSON.stringify(await markTokens()))
const tabs = await page.evaluate(() =>
  [...document.querySelectorAll('main button[aria-pressed]')].map((b) => (b.textContent || '').trim().slice(0, 18)),
)
log('ADHKAR tabs:', JSON.stringify(tabs.slice(0, 8)))
const counter = page.locator('button[aria-label^="عدّاد الذكر"]').first()
log('ADHKAR counter 0:', await counter.getAttribute('aria-label'))
await page.locator('article').first().locator('button').first().click({ force: true })
await page.waitForTimeout(300)
log('ADHKAR counter 1:', await counter.getAttribute('aria-label'))
log('ADHKAR complete label:', (await page.locator('article').first().innerText()).includes('تمّ الذكر'))
await page.getByRole('button', { name: 'تصفير', exact: true }).first().click()
await page.waitForTimeout(250)
log('ADHKAR counter after reset:', await counter.getAttribute('aria-label'))
// المفضلة
await page.getByRole('button', { name: /أضف للمفضلة|في المفضلة/ }).first().click()
await page.waitForTimeout(250)
log('ADHKAR fav pressed:', (await page.locator('article').first().innerText()).includes('في المفضلة'))

// ---------- فهرس السور ----------
await page.goto(base + '#/quran', { waitUntil: 'networkidle' })
await page.waitForTimeout(1200)
const chips = await page.evaluate(() =>
  [...document.querySelectorAll('main [role="group"] button')].map((b) => (b.textContent || '').trim()),
)
log('QURAN chips:', JSON.stringify(chips))
await page.getByRole('button', { name: /ترتيب النزول/ }).click()
await page.waitForTimeout(400)
const firstAfterSort = await page.evaluate(() => {
  const link = document.querySelector('main ul li a span span')
  return link ? link.textContent : null
})
log('QURAN first surah by revelation:', firstAfterSort)
await page.screenshot({ path: 'test-output/jon-quran-chips.png' })

// ---------- صفحة السورة على ٣٩٠ ----------
await page.goto(base + '#/quran/2', { waitUntil: 'networkidle' })
await page.waitForTimeout(1500)
log('SURAH marks:', JSON.stringify(await markTokens()))
const moreVisible = await page.getByRole('button', { name: /المزيد/ }).isVisible()
const downloadVisibleBefore = await page.getByRole('button', { name: 'تحميل', exact: true }).isVisible().catch(() => false)
log('SURAH more btn visible:', moreVisible, '| download visible before:', downloadVisibleBefore)
await page.screenshot({ path: 'test-output/jon-surah-390.png' })
if (moreVisible) {
  await page.getByRole('button', { name: /المزيد/ }).click()
  await page.waitForTimeout(400)
  log('SURAH download visible after more:', await page.getByRole('button', { name: 'تحميل', exact: true }).isVisible().catch(() => false))
  await page.screenshot({ path: 'test-output/jon-surah-390-more.png' })
}
const ayahLabels = await page.evaluate(() =>
  [...document.querySelectorAll('[id^="ayah-"] button')].slice(0, 6).map((b) => b.getAttribute('aria-label')),
)
log('SURAH ayah labels:', JSON.stringify(ayahLabels))

// ---------- البحث ----------
await page.goto(base + '#/search?q=الصبر', { waitUntil: 'networkidle' })
await page.waitForTimeout(1500)
log('SEARCH marks:', JSON.stringify(await markTokens()))
await page.locator('main input[type="search"]').first().fill('الرحمة')
await page.waitForTimeout(200)
const clearBtn = page.getByRole('button', { name: 'مسح كلمة البحث' })
log('SEARCH clear btn:', await clearBtn.count())
if (await clearBtn.count()) {
  await clearBtn.click()
  await page.waitForTimeout(300)
  const focused = await page.evaluate(() => document.activeElement?.getAttribute('aria-label'))
  log('SEARCH focus after clear:', focused)
}

// ---------- الإذاعة ----------
await page.goto(base + '#/radio', { waitUntil: 'networkidle' })
await page.waitForTimeout(1000)
const radio = await page.evaluate(() => ({
  status: document.querySelector('#radio-status')?.textContent?.trim(),
  pressed: [...document.querySelectorAll('main button[aria-pressed]')].length,
  h2: document.querySelector('main h2')?.textContent?.trim(),
}))
log('RADIO:', JSON.stringify(radio))

log('ERRORS:', errors.length ? errors.slice(0, 4) : 'none')
await browser.close()
