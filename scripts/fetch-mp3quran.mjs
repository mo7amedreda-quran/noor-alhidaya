/**
 * القرّاء والإذاعات من mp3quran API v3 — تُحفظ محليًا فلا طلب خارجي وقت التشغيل.
 * المصدر: https://mp3quran.net/api/v3 — البيانات (الأسماء والروابط) كما هي.
 */
import fs from 'node:fs'

const API = 'https://mp3quran.net/api/v3'
const OUT_DIR = 'public/data/audio'
fs.mkdirSync(OUT_DIR, { recursive: true })

const get = async (path) => {
  const response = await fetch(`${API}/${path}`)
  if (!response.ok) throw new Error(`${path} → ${response.status}`)
  return response.json()
}

const [recitersRaw, radiosRaw] = await Promise.all([get('reciters?language=ar'), get('radios?language=ar')])

const reciters = []
for (const reciter of recitersRaw.reciters ?? []) {
  for (const moshaf of reciter.moshaf ?? []) {
    const server = String(moshaf.server ?? '')
    if (!server) continue
    const surahs = String(moshaf.surah_list ?? '')
      .split(',')
      .map((value) => Number(value.trim()))
      .filter((value) => Number.isInteger(value) && value >= 1 && value <= 114)
    if (!surahs.length) continue
    reciters.push({
      id: `${reciter.id}-${moshaf.id}`,
      name: reciter.name,
      moshaf: moshaf.name,
      server: server.endsWith('/') ? server : `${server}/`,
      surahs,
      bitrate: Number(moshaf.moshaf_type ?? 0) || null,
    })
  }
}

const radios = (radiosRaw.radios ?? [])
  .filter((radio) => radio.url)
  .map((radio) => ({
    id: String(radio.id),
    name: radio.name,
    url: radio.url,
  }))

fs.writeFileSync(`${OUT_DIR}/reciters.json`, JSON.stringify({ meta: { source: 'mp3quran.net/api/v3', fetchedAt: new Date().toISOString() }, reciters }, null, 0))
fs.writeFileSync(`${OUT_DIR}/radios.json`, JSON.stringify({ meta: { source: 'mp3quran.net/api/v3', fetchedAt: new Date().toISOString() }, radios }, null, 0))

console.log('reciter editions:', reciters.length, '| distinct reciters:', new Set(reciters.map((r) => r.name)).size)
console.log('radios:', radios.length)
console.log('sample:', reciters[0]?.name, reciters[0]?.server, reciters[0]?.surahs.length)
console.log('radio sample:', radios[0]?.name, radios[0]?.url)
