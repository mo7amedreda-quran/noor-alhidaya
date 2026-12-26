import { chromium } from 'playwright'
const base='http://127.0.0.1:4230/noor-alhidaya/'
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1200,height:1400}})
await p.goto(base,{waitUntil:'networkidle'}); await p.waitForTimeout(1500)
const btn=p.getByRole('button',{name:'قلق',exact:true})
console.log('qalaq buttons', await btn.count())
await btn.first().click(); await p.waitForTimeout(1800)
const el=p.locator('section[aria-labelledby="heart-title"]')
console.log('SECTION:', (await el.innerText()).replace(/\n+/g,' | ').slice(0,400))
await el.screenshot({path:'test-output/jon-heart.png'})
// اطبع الأكواد في نص الآية
const codes=await p.evaluate(()=>{
  const sec=document.querySelector('section[aria-labelledby="heart-title"]')
  const ps=[...sec.querySelectorAll('p')].map(e=>e.textContent||'')
  const long=ps.sort((a,b)=>b.length-a.length)[0]||''
  return {text:long.slice(0,200), codes:[...long].map(c=>c.codePointAt(0).toString(16))}
})
console.log('CODES', JSON.stringify(codes))
await b.close()
