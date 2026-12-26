import { chromium } from 'playwright'
const base='http://127.0.0.1:4188/noor-alhidaya/'
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:900,height:1200}})
await p.goto(base,{waitUntil:'networkidle'}); await p.waitForTimeout(1200)
const btn=p.getByRole('button',{name:/قلق/}).first()
console.log('قلق count', await btn.count())
if(await btn.count()){ await btn.click(); await p.waitForTimeout(1200) }
const txt=await p.locator('body').innerText()
console.log('BODY:', txt.replace(/\n+/g,' | ').slice(0,600))
// اطبع نصوص الآيات المعروضة وحروفها غير المرسومة
const ay=await p.evaluate(()=>{
  const out=[]
  document.querySelectorAll('p,blockquote,div').forEach(el=>{
    const t=el.textContent||''
    if(/[\u0600-\u06FF]/.test(t) && /[\u06D6-\u06ED]/.test(t)){
      const cs=getComputedStyle(el)
      out.push({t:t.slice(0,120), font:cs.fontFamily.slice(0,40)})
    }
  })
  return out.slice(0,6)
})
console.log('AYAT:', JSON.stringify(ay,null,1).slice(0,1200))
await p.screenshot({path:'test-output/jon-home-qalaq.png', fullPage:false})
await b.close()
