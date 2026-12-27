/**
 * يولّد src/data/counts.ts من ملفات البيانات الكاملة.
 * شغّله بعد أي تحديث للبيانات: node scripts/gen-counts.mjs
 */
import fs from 'node:fs'

const read = (p) => JSON.parse(fs.readFileSync(new URL(`../public/data/${p}`, import.meta.url), 'utf8'))
const items = read('hadith/items.json')
const cats = read('hadith/categories.json')
const radios = read('audio/radios.json').radios

const hadithTotal = Object.keys(items).length
const catsTotal = (cats.categories ?? cats).length
const quranRadios = radios.filter((r) => r.kind === 'quran').length
const otherRadios = radios.length - quranRadios

const out = `/**
 * أعداد محسوبة من ملفات البيانات الكاملة — لا من المجموعة المحمّلة في الصفحة.
 * مولَّد بـ scripts/gen-counts.mjs. لا تعدّله يدويًا.
 */
export const HADITH_TOTAL = ${hadithTotal}
export const HADITH_CATEGORIES = ${catsTotal}
export const RADIO_QURAN = ${quranRadios}
export const RADIO_OTHER = ${otherRadios}
export const RADIO_TOTAL = ${radios.length}
`
fs.writeFileSync(new URL('../src/data/counts.ts', import.meta.url), out)
console.log(out)
