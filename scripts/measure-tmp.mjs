import { chromium } from 'playwright'
const BASE='http://127.0.0.1:4318/noor-alhidaya/'
const b=await chromium.launch()
const c=await b.newContext({viewport:{width:390,height:844},locale:'ar-EG'})
const p=await c.newPage()
await p.goto(BASE,{waitUntil:'networkidle'}); await p.waitForTimeout(1500)
await p.evaluate(()=>window.scrollTo(0,900)); await p.waitForTimeout(400)
await p.getByRole('button',{name:'فتح القائمة'}).click(); await p.waitForTimeout(500)
console.log('MENU', JSON.stringify(await p.evaluate(()=>{
  const nav=document.getElementById('mobile-nav'); const h=document.querySelector('header')
  const links=[...nav.querySelectorAll('a')].slice(0,4).map(a=>{const r=a.getBoundingClientRect();return {t:Math.round(r.top),b:Math.round(r.bottom)}})
  return {scrollY:Math.round(window.scrollY), header:h.getBoundingClientRect().toJSON(), nav:nav.getBoundingClientRect().toJSON(), links, vh:innerHeight}
})))
await p.goto(BASE+'#/quran/2',{waitUntil:'networkidle'}); await p.waitForTimeout(2500)
console.log('SURAH', JSON.stringify(await p.evaluate(()=>{
  const h=document.querySelector('header'); const bars=[...document.querySelectorAll('.sticky')].map(el=>({cls:el.className.slice(0,80), r:el.getBoundingClientRect().toJSON()}))
  const ayah=document.querySelector('[data-ayah]'); 
  window.scrollTo(0,1200)
  const after=[...document.querySelectorAll('.sticky')].map(el=>({cls:el.className.slice(0,60), top:Math.round(el.getBoundingClientRect().top), bottom:Math.round(el.getBoundingClientRect().bottom)}))
  const vis=[...document.querySelectorAll('[data-ayah]')].map(el=>el.getBoundingClientRect()).filter(r=>r.top<innerHeight&&r.bottom>0).slice(0,2).map(r=>({top:Math.round(r.top),bottom:Math.round(r.bottom)}))
  return {header:h.getBoundingClientRect().toJSON(), bars, after, vis, vh:innerHeight}
})))
await p.goto(BASE+'#/quran/1',{waitUntil:'networkidle'}); await p.waitForTimeout(1500)
console.log('SPEED', JSON.stringify(await p.evaluate(()=>{
  const s=document.getElementById('speed'); return s? {value:s.value, text:[...s.options].map(o=>o.textContent)} : null
})))
await b.close()
