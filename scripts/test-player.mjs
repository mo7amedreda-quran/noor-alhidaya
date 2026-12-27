import { chromium } from 'playwright'

const BASE = 'http://127.0.0.1:4318/noor-alhidaya/'
const browser = await chromium.launch()
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ar-EG', timezoneId: 'Africa/Cairo' })
const page = await context.newPage()
const errors = []
page.on('pageerror', (e) => errors.push(e.message.slice(0, 80)))
const results = []
const check = (name, ok, detail = '') => results.push(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`)

// (١) مشغّل ثابت: الإذاعة تفضل شغالة بعد التنقّل
await page.goto(BASE + '#/radio', { waitUntil: 'networkidle' })
await page.waitForTimeout(2000)
await page.getByRole('button', { name: /^تشغيل / }).first().click()
await page.waitForTimeout(3500)
check('المشغّل الصغير ظهر', (await page.getByRole('region', { name: 'المشغّل الصوتي' }).count()) === 1)
const mini = page.getByRole('region', { name: 'المشغّل الصوتي' })
const title = (await mini.innerText()).split('\n')[0]
check('المشغّل يعرض اسم المحطة', title.length > 2, title)
const playingBefore = await page.evaluate(() => document.querySelector('audio') === null)

// تنقّل لصفحة تانية — المشغّل يفضل والصوت يكمّل
await page.goto(BASE + '#/adhkar', { waitUntil: 'networkidle' })
await page.waitForTimeout(1500)
check('المشغّل بيفضل بعد التنقّل', (await page.getByRole('region', { name: 'المشغّل الصوتي' }).count()) === 1)
const stateAfterNav = await page.evaluate(() => {
  const raw = localStorage.getItem('noor:player')
  const parsed = raw ? JSON.parse(raw) : null
  return parsed && parsed.data ? { v: parsed.__v, track: parsed.data.track?.title, volume: parsed.data.volume, speed: parsed.data.speed } : null
})
check('حالة المشغّل محفوظة', stateAfterNav?.track === title, JSON.stringify(stateAfterNav))

// إعادة تحميل: المصدر يرجع متوقف مع شريط ظاهر
await page.reload({ waitUntil: 'networkidle' })
await page.waitForTimeout(1600)
check('بعد إعادة التحميل الشريط موجود', (await page.getByRole('region', { name: 'المشغّل الصوتي' }).count()) === 1)
check('بعد إعادة التحميل متوقف (مش بيعزف لوحده)', (await page.getByRole('button', { name: 'تشغيل' }).count()) >= 1)

// إغلاق المشغّل
await page.getByRole('button', { name: 'إغلاق المشغّل' }).click()
await page.waitForTimeout(500)
check('الإغلاق يشيل الشريط', (await page.getByRole('region', { name: 'المشغّل الصوتي' }).count()) === 0)

// (٣) قائمة الموبايل تحت الترويسة وقابلة للوصول
await page.goto(BASE, { waitUntil: 'networkidle' })
await page.waitForTimeout(1500)
await page.evaluate(() => window.scrollTo(0, 1200))
await page.waitForTimeout(300)
await page.getByRole('button', { name: 'فتح القائمة' }).click()
await page.waitForTimeout(500)
const menu = await page.evaluate(() => {
  const nav = document.getElementById('mobile-nav')
  const links = [...nav.querySelectorAll('a')]
  const first = links[0].getBoundingClientRect()
  const last = links[links.length - 1].getBoundingClientRect()
  const closeBtn = document.querySelector('header button[aria-label="إغلاق القائمة"]').getBoundingClientRect()
  return {
    navTop: Math.round(nav.getBoundingClientRect().top),
    firstTop: Math.round(first.top),
    lastBottom: Math.round(last.bottom),
    closeTop: Math.round(closeBtn.top),
    scrollable: nav.scrollHeight > nav.clientHeight,
    vh: window.innerHeight,
  }
})
check('القائمة تبدأ تحت الترويسة', menu.navTop >= 60 && menu.navTop <= 70, JSON.stringify(menu))
check('أول رابط داخل الشاشة', menu.firstTop > 60 && menu.firstTop < menu.vh, `firstTop=${menu.firstTop}`)
check('زر الإغلاق داخل الشاشة', menu.closeTop >= 0 && menu.closeTop < 80, `closeTop=${menu.closeTop}`)
await page.getByRole('button', { name: 'إغلاق القائمة' }).click()
await page.waitForTimeout(300)

// (٤) شريط السورة: صف واحد، و«المزيد» لوحة عائمة مش صفوف إضافية
await page.goto(BASE + '#/quran/2', { waitUntil: 'networkidle' })
await page.waitForTimeout(2200)
const bar = await page.evaluate(() => {
  const bars = [...document.querySelectorAll('.sticky')]
  const surahBar = bars[1]
  return { height: Math.round(surahBar.getBoundingClientRect().height), top: Math.round(surahBar.getBoundingClientRect().top) }
})
check('شريط السورة مضغوط على الموبايل', bar.height <= 70, JSON.stringify(bar))
await page.getByRole('button', { name: 'المزيد' }).click()
await page.waitForTimeout(400)
const barAfter = await page.evaluate(() => {
  const bars = [...document.querySelectorAll('.sticky')]
  return Math.round(bars[1].getBoundingClientRect().height)
})
check('المزيد مش بيكبّر الشريط', barAfter <= 70, `height=${barAfter}`)
check('لوحة المزيد ظاهرة', await page.locator('#surah-more').isVisible())

// (٥) سرعة التشغيل 1× مش ×1
const speedText = await page.evaluate(() => {
  const s = document.getElementById('speed')
  const opt = s.options[s.selectedIndex]
  const rect = s.getBoundingClientRect()
  return { text: opt.textContent, dir: getComputedStyle(s).direction, width: Math.round(rect.width) }
})
check('اتجاه قائمة السرعة ltr', speedText.dir === 'ltr', JSON.stringify(speedText))

// (٢) ضغطة واحدة على «تأكيد تحميل»
await page.goto(BASE + '#/quran/2', { waitUntil: 'networkidle' })
await page.waitForTimeout(2500)
await page.getByRole('button', { name: 'المزيد' }).click()
await page.waitForTimeout(300)
const moreText = await page.locator('#surah-more').innerText()
check('لوحة المزيد فيها التحميل والسرعة', moreText.includes('تحميل') && (await page.locator('#speed').count()) === 1, moreText.replace(/\n/g, ' '))

console.log(results.join('\n'))
console.log(`TOTAL ${results.filter((r) => r.startsWith('PASS')).length}/${results.length}`)
console.log('ERRORS:', errors.length ? errors.join(' | ') : 'none')
await browser.close()
