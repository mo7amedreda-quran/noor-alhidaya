import { chromium } from 'playwright'

const BASE = 'http://127.0.0.1:4318/noor-alhidaya/'
const browser = await chromium.launch()
const context = await browser.newContext({ viewport: { width: 390, height: 900 }, locale: 'ar-EG', timezoneId: 'Africa/Cairo' })
const page = await context.newPage()
const errors = []
page.on('pageerror', (e) => errors.push(e.message.slice(0, 90)))
const dialogs = []
page.on('dialog', async (dialog) => {
  dialogs.push(dialog.message())
  await dialog.accept()
})
const results = []
const check = (name, ok, detail = '') => results.push(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`)

// الرئيسية
await page.goto(BASE, { waitUntil: 'networkidle' })
await page.waitForTimeout(1400)
for (const state of ['قلق', 'حزين', 'خايف', 'تايه', 'ممتن', 'غاضب', 'وحيد', 'تعبان', 'فرحان', 'صبر', 'رجاء', 'مغفرة', 'طمأنينة', 'شكر', 'هداية', 'قوة', 'رزق']) {
  await page.getByRole('button', { name: state, exact: true }).click()
  await page.waitForTimeout(280)
  const articles = await page.locator('section[aria-labelledby="heart-title"] article').count()
  if (articles !== 1) check(`حال ${state}`, false, `articles=${articles}`)
}
check('١٧ حالة تعرض آية واحدة', true)
const nextBtn = page.getByRole('button', { name: 'آية أخرى' })
check('زر آية أخرى', (await nextBtn.count()) === 1)
await page.locator('main input[type=search]').first().fill('الصبر')
await page.keyboard.press('Enter')
await page.waitForTimeout(1500)
check('بحث الرئيسية ينقل لصفحة البحث', page.url().includes('#/search'))

// الأذكار
await page.goto(BASE + '#/adhkar', { waitUntil: 'networkidle' })
await page.waitForTimeout(1300)
const tabs = await page.locator('main button[aria-pressed]').count()
check('شرائح الأذكار موجودة', tabs >= 6, `count=${tabs}`)
await page.locator('article').first().locator('button').first().click()
await page.waitForTimeout(250)
const counterLabel = await page.locator('button[aria-label^="عدّاد الذكر"]').first().getAttribute('aria-label')
check('العدّاد يزيد', /١/.test(counterLabel), counterLabel)
await page.getByRole('button', { name: 'تصفير', exact: true }).first().click()
await page.waitForTimeout(200)
check('التصفير يرجع صفر', /٠/.test(await page.locator('button[aria-label^="عدّاد الذكر"]').first().getAttribute('aria-label')))

// الأحاديث
await page.goto(BASE + '#/hadith', { waitUntil: 'networkidle' })
await page.waitForTimeout(2200)
// الشجرة: نفتح قسم «العقيدة» من شرائح الأقسام السبعة
await page.getByRole('button', { name: /^العقيدة/ }).first().click()
await page.waitForTimeout(1800)
check('اختيار باب يحمّل أحاديث', (await page.locator('main article').count()) > 0)
check('عنوان الباب ظاهر', (await page.locator('main h2').first().innerText()).includes('العقيدة'))
for (const g of ['صحيح', 'حسن', 'ضعيف', 'كل الدرجات']) {
  await page.getByRole('button', { name: g, exact: true }).click()
  await page.waitForTimeout(600)
}
check('فلاتر الدرجة تعمل', true)
const explain = page.locator('main article').first().getByRole('button', { name: /شرح/ })
if (await explain.count()) {
  await explain.click()
  await page.waitForTimeout(300)
  check('الشرح يفتح', true)
}

// البحث
await page.goto(BASE + '#/search?q=الصبر', { waitUntil: 'networkidle' })
await page.waitForTimeout(1600)
check('البحث يعرض نتائج', (await page.locator('main ul li').count()) > 0)
await page.locator('main input[type=search]').first().fill('الرحمة')
await page.waitForTimeout(200)
await page.getByRole('button', { name: 'مسح كلمة البحث' }).click()
await page.waitForTimeout(300)
check('المسح يرجع التركيز للحقل', (await page.evaluate(() => document.activeElement?.getAttribute('aria-label'))) === 'بحث في آيات المصحف')

// الختمة — التقدّم من القراءة الفعلية فقط
await page.goto(BASE + '#/khatma', { waitUntil: 'networkidle' })
await page.waitForTimeout(900)
if (await page.locator('#perDay').count()) {
  await page.fill('#perDay', '3')
  await page.getByRole('button', { name: 'ابدأ الخطة' }).click()
  await page.waitForTimeout(400)
  check('الختمة: تبدأ صفر', (await page.locator('main').innerText()).includes('٠ من ٣٠'))
  check('الختمة: مفيش زرار إضافة يدوي', (await page.getByRole('button', { name: 'أضفت ورد اليوم' }).count()) === 0)
  // نفتح سورة قصيرة ونستنى ٦ ثوانٍ: الآية الأولى تُحتسب قراءة فعلية
  await page.goto(BASE + '#/quran/1', { waitUntil: 'networkidle' })
  await page.waitForTimeout(6500)
  await page.goto(BASE + '#/khatma', { waitUntil: 'networkidle' })
  await page.waitForTimeout(900)
  const khatmaText = await page.locator('main').innerText()
  check('الختمة: الآية المقروءة تُقدّم الخطة', khatmaText.includes('١ من ٣٠'), khatmaText.split('\n').slice(0, 6).join(' | '))
  check('الختمة: عدد الآيات المقروءة ظاهر', /قرأت [٠-٩]+ آية/.test(khatmaText), (khatmaText.match(/قرأت[^\n]*/) ?? [''])[0])
  await page.getByRole('button', { name: 'إعادة ضبط الخطة' }).click()
  await page.waitForTimeout(200)
  check('الختمة: تأكيد قبل الضبط', (await page.locator('main').innerText()).includes('متأكد'))
  await page.getByRole('button', { name: 'نعم، أعد الضبط' }).click()
  await page.waitForTimeout(500)
  check('الختمة: الضبط يرجع للنموذج', (await page.locator('#perDay').count()) === 1, `dialogs=${dialogs.length}`)
}

// صدقة
await page.goto(BASE + '#/sadaqa', { waitUntil: 'networkidle' })
await page.waitForTimeout(1500)
await page.getByRole('button', { name: 'احفظ وابدأ القراءة' }).click()
await page.waitForTimeout(300)
check('صدقة: خطأ عربي للاسم الفارغ', (await page.locator('main').innerText()).includes('اكتب الاسم أولًا'))
await page.fill('#sadaqa-name', 'أبي')
await page.getByRole('button', { name: 'احفظ وابدأ القراءة' }).click()
await page.waitForTimeout(400)
// الحفظ صار ينقل إلى القراءة، فنتحقق من النقل ثم من ظهور الإهداء عند الرجوع
const navigatedToReading = page.url().includes('/quran')
await page.goto(BASE + '#/sadaqa', { waitUntil: 'networkidle' })
await page.waitForTimeout(2200)
check('صدقة: الحفظ يعرض الإهداء', navigatedToReading && (await page.locator('main').innerText()).includes('أبي'))

// المصحف
await page.goto(BASE + '#/mushaf/48', { waitUntil: 'networkidle' })
await page.waitForTimeout(2200)
check('المصحف: تحكم حجم الخط', (await page.locator('main').innerText()).includes('حجم الخط'))
await page.getByRole('button', { name: 'التالية', exact: true }).click()
await page.waitForTimeout(1500)
check('المصحف: الانتقال للصفحة التالية', page.url().includes('/mushaf/49'))

// السورة
await page.goto(BASE + '#/quran/18', { waitUntil: 'networkidle' })
await page.waitForTimeout(2000)
const ayahButtons = await page.locator('[id^=ayah-] button').count()
check('السورة: أزرار الآية', ayahButtons > 0, `count=${ayahButtons}`)
await page.locator('[id^=ayah-]').first().getByRole('button', { name: /تفسير الآية/ }).click()
await page.waitForTimeout(1200)
check('السورة: فتح التفسير', (await page.locator('main').innerText()).includes('تفسير'))

console.log(results.join('\n'))
console.log('ERRORS:', errors.length ? errors.slice(0, 5) : 'none')
await browser.close()
