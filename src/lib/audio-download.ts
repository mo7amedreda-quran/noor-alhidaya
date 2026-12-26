import { ayahAudioUrl, fullSurahAudioUrl } from '@/data/reciters'
import { toArabicDigits } from './arabic'

/**
 * تحميل التلاوة في ملف صوتي واحد.
 *
 * مسارَان:
 * - السورة كاملة: ملف السورة الجاهز من cdn.mp3quran.net — طلب واحد فقط.
 * - آية أو مدى آيات: مقاطع everyayah.com آية بآية ثم دمج بلا إعادة ترميز
 *   (نُزيل وسوم ID3 من كل مقطع ونصل إطارات MP3 كما هي)، فيخرج ملف واحد متصل
 *   بلا فراغات وبلا فقد في الصوت. نفس المصدر الذي يُستمع منه، فتسجيل واحد لا اثنان.
 */

const CACHE_NAME = 'noor-audio-v1'
const CONCURRENCY = 4
/** أقصى عدد مقاطع تُخزَّن في الكاش لكل عملية — يحمي مساحة الجهاز في السور الطويلة. */
const CACHE_LIMIT = 40

/* ----------------------------- وسوم الملفات ----------------------------- */

const utf8 = (text: string) => new TextEncoder().encode(text)

/** إزالة وسوم ID3v2 من البداية وID3v1/APE من النهاية، وإرجاع إطارات الصوت فقط. */
function stripTags(bytes: Uint8Array): Uint8Array {
  let start = 0
  if (bytes.length > 10 && bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) {
    const flags = bytes[5]
    const size =
      ((bytes[6] & 0x7f) << 21) | ((bytes[7] & 0x7f) << 14) | ((bytes[8] & 0x7f) << 7) | (bytes[9] & 0x7f)
    start = Math.min(bytes.length, 10 + size + (flags & 0x10 ? 10 : 0))
  }

  let end = bytes.length
  if (end - start >= 128) {
    const tag = bytes.subarray(end - 128, end - 125)
    if (tag[0] === 0x54 && tag[1] === 0x41 && tag[2] === 0x47) end -= 128
  }
  if (end - start >= 32) {
    const footer = bytes.subarray(end - 32, end - 24)
    if (footer[0] === 0x41 && footer[1] === 0x50 && footer[2] === 0x45 && footer[3] === 0x54) {
      const size = bytes[end - 20] | (bytes[end - 19] << 8) | (bytes[end - 18] << 16) | (bytes[end - 17] << 24)
      end = Math.max(start, end - 32 - size)
    }
  }

  return bytes.subarray(start, end)
}

/** أول إطار MP3 صالح يبدأ بـ 11 بت مساوية لواحد. */
function hasFrameSync(bytes: Uint8Array): boolean {
  const limit = Math.min(bytes.length - 1, 8192)
  for (let index = 0; index < limit; index += 1) {
    if (bytes[index] === 0xff && (bytes[index + 1] & 0xe0) === 0xe0) return true
  }
  return false
}

function syncSafe(value: number): number[] {
  return [(value >>> 21) & 0x7f, (value >>> 14) & 0x7f, (value >>> 7) & 0x7f, value & 0x7f]
}

function textFrame(id: string, value: string): Uint8Array {
  const body = utf8(value)
  const frame = new Uint8Array(11 + body.length)
  frame.set(utf8(id).subarray(0, 4), 0)
  frame.set(syncSafe(body.length + 1), 4)
  frame[8] = 0
  frame[9] = 0
  frame[10] = 0x03 // ترميز UTF-8
  frame.set(body, 11)
  return frame
}

/** وسم ID3v2.4 صغير يظهر به اسم الملف والقارئ في مشغّل الصوت. */
function buildId3Tag(fields: { title: string; artist: string; album: string }): Uint8Array {
  const frames = [
    textFrame('TIT2', fields.title),
    textFrame('TPE1', fields.artist),
    textFrame('TALB', fields.album),
    textFrame('TCON', 'Quran'),
  ]
  const size = frames.reduce((sum, frame) => sum + frame.length, 0)
  const tag = new Uint8Array(10 + size)
  tag.set([0x49, 0x44, 0x33, 0x04, 0x00, 0x00], 0)
  tag.set(syncSafe(size), 6)
  let offset = 10
  for (const frame of frames) {
    tag.set(frame, offset)
    offset += frame.length
  }
  return tag
}

/* ------------------------------ الجلب والكاش ------------------------------ */

async function cacheKey(url: string): Promise<string> {
  return url
}

async function fetchAyah(url: string, signal: AbortSignal | undefined, allowCache: boolean): Promise<Uint8Array> {
  if (allowCache && typeof caches !== 'undefined') {
    const cache = await caches.open(CACHE_NAME)
    const hit = await cache.match(await cacheKey(url))
    if (hit) return new Uint8Array(await hit.arrayBuffer())
    const response = await fetch(url, { signal })
    if (!response.ok) throw new Error(`تعذّر تحميل مقطع صوتي (${response.status})`)
    const copy = response.clone()
    const bytes = new Uint8Array(await response.arrayBuffer())
    void cache.put(await cacheKey(url), copy).catch(() => undefined)
    return bytes
  }

  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error(`تعذّر تحميل مقطع صوتي (${response.status})`)
  return new Uint8Array(await response.arrayBuffer())
}

/* -------------------------------- الدمج -------------------------------- */

export interface MergeProgress {
  done: number
  total: number
  percent: number
  bytes: number
}

export interface MergeRequest {
  reciterId: string
  surah: number
  from: number
  to: number
  title: string
  artist: string
  album: string
  onProgress?: (progress: MergeProgress) => void
  signal?: AbortSignal
}

/** ينزّل مقاطع المدى بالترتيب ويرجعها ملف mp3 واحدًا بلا فراغات. */
export async function mergeAyahs(request: MergeRequest): Promise<Blob> {
  const { reciterId, surah, from, to } = request
  const total = to - from + 1
  if (!Number.isFinite(total) || total < 1) throw new Error('حدّد مدى آيات صحيحًا')

  const allowCache = total <= CACHE_LIMIT
  const parts: Uint8Array[] = new Array(total)
  let done = 0
  let bytes = 0
  let cursor = from

  const report = () =>
    request.onProgress?.({ done, total, percent: Math.round((done / total) * 100), bytes })

  report()

  const worker = async () => {
    while (cursor <= to) {
      const ayah = cursor
      cursor += 1
      if (request.signal?.aborted) throw new DOMException('أُلغي التحميل', 'AbortError')
      const raw = await fetchAyah(ayahAudioUrl(reciterId, surah, ayah), request.signal, allowCache)
      const frames = stripTags(raw)
      if (!hasFrameSync(frames)) throw new Error(`ملف الآية ${ayah} غير صالح`)
      parts[ayah - from] = frames
      done += 1
      bytes += frames.byteLength
      report()
    }
  }

  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, total) }, worker))

  const tag = buildId3Tag({ title: request.title, artist: request.artist, album: request.album })
  const chunks: BlobPart[] = [tag as unknown as BlobPart, ...parts.map((part) => part as unknown as BlobPart)]
  return new Blob(chunks, { type: 'audio/mpeg' })
}

export interface FullSurahProgress {
  percent: number
  bytes: number
  total: number
}

/**
 * تنزيل ملف السورة كاملة الجاهز (طلب واحد). يرجع null لو الملف غير متاح،
 * فيقع المتصل على دمج الآيات.
 */
export async function downloadFullSurah(options: {
  reciterId: string
  surah: number
  onProgress?: (progress: FullSurahProgress) => void
  signal?: AbortSignal
}): Promise<Blob | null> {
  const url = fullSurahAudioUrl(options.reciterId, options.surah)
  if (!url) return null

  const response = await fetch(url, { signal: options.signal })
  if (!response.ok) return null

  const total = Number(response.headers.get('content-length') ?? 0)
  if (!response.body) {
    const buffer = await response.arrayBuffer()
    options.onProgress?.({ percent: 100, bytes: buffer.byteLength, total: buffer.byteLength })
    return new Blob([buffer], { type: 'audio/mpeg' })
  }

  const reader = response.body.getReader()
  const chunks: Uint8Array[] = []
  let received = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    if (!value) continue
    chunks.push(value)
    received += value.byteLength
    options.onProgress?.({
      percent: total ? Math.min(99, Math.round((received / total) * 100)) : 0,
      bytes: received,
      total,
    })
  }
  options.onProgress?.({ percent: 100, bytes: received, total: received })
  return new Blob(chunks as unknown as BlobPart[], { type: 'audio/mpeg' })
}

/** حجم ملف السورة الكاملة بالبايت (لفحصه قبل بدء التحميل). */
export async function fullSurahSize(reciterId: string, surah: number): Promise<number | null> {
  const url = fullSurahAudioUrl(reciterId, surah)
  if (!url) return null
  try {
    const response = await fetch(url, { method: 'HEAD' })
    if (!response.ok) return null
    const size = Number(response.headers.get('content-length') ?? 0)
    return size > 0 ? size : null
  } catch {
    return null
  }
}

/** تنزيل آية واحدة كملف مستقل. */
export async function downloadSingleAyah(options: {
  reciterId: string
  surah: number
  surahName: string
  ayah: number
  reciterName: string
}): Promise<{ blob: Blob; fileName: string }> {
  const blob = await mergeAyahs({
    reciterId: options.reciterId,
    surah: options.surah,
    from: options.ayah,
    to: options.ayah,
    title: `${options.surahName} — الآية ${options.ayah}`,
    artist: options.reciterName,
    album: 'نور الهداية',
  })
  return {
    blob,
    fileName: `${options.surahName} ${toArabicDigits(options.ayah)} — ${options.reciterName}.mp3`,
  }
}

/** اسم الملف: «البقرة ٧٧-٨١ — محمد صديق المنشاوي.mp3». */
export function downloadFileName(options: {
  surahName: string
  from: number
  to: number
  ayahCount: number
  reciterName: string
}): string {
  const { surahName, from, to, ayahCount, reciterName } = options
  const range =
    from === 1 && to === ayahCount
      ? 'كاملة'
      : from === to
        ? toArabicDigits(from)
        : `${toArabicDigits(from)}-${toArabicDigits(to)}`
  return `${surahName} ${range} — ${reciterName}.mp3`
}

/** حفظ الملف على الجهاز عبر رابط تنزيل مؤقت. */
export function saveBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.rel = 'noopener'
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} بايت`
  const mb = bytes / (1024 * 1024)
  if (mb < 1) return `${Math.round(bytes / 1024)} كيلوبايت`
  return `${mb.toFixed(mb < 10 ? 1 : 0)} ميجابايت`
}

/* ------------------- كتابة مباشرة على القرص (File System Access) ------------------- */

/**
 * المتصفحات الحديثة (Chrome/Edge) تسمح بكتابة الملف على القرص أثناء تنزيله،
 * فيظهر للمستخدم مكان الحفظ فورًا ويتابع التقدّم بدل انتظار بناء الملف في الذاكرة.
 */
export function canStreamToDisk(): boolean {
  return typeof window !== 'undefined' && 'showSaveFilePicker' in window
}

interface DiskWriter {
  write: (chunk: Uint8Array) => Promise<void>
  close: () => Promise<void>
  abort: () => Promise<void>
}

async function pickDiskFile(fileName: string): Promise<DiskWriter | null> {
  const picker = (window as unknown as { showSaveFilePicker?: (options: unknown) => Promise<unknown> })
    .showSaveFilePicker
  if (typeof picker !== 'function') return null
  try {
    // نافذة الحفظ: لو ما فتحتش أو ما ردّتش خلال ٤٥ ثانية، نرجع للمسار العادي
    // بدل ما يفضل الحوار معلّقًا على «بدأ التنزيل… ٠٪» إلى ما لا نهاية.
    const handle = (await Promise.race([
      picker({
        suggestedName: fileName,
        types: [{ description: 'ملف صوتي MP3', accept: { 'audio/mpeg': ['.mp3'] } }],
      }),
      new Promise((_, reject) => {
        setTimeout(() => reject(new DOMException('انتهت مهلة نافذة الحفظ', 'TimeoutError')), 45_000)
      }),
    ])) as { createWritable: () => Promise<unknown> }
    const writable = (await handle.createWritable()) as {
      write: (chunk: Uint8Array) => Promise<void>
      close: () => Promise<void>
      abort: () => Promise<void>
    }
    return {
      write: (chunk) => writable.write(chunk),
      close: () => writable.close(),
      abort: () => writable.abort(),
    }
  } catch (error) {
    // المستخدم أغلق نافذة الحفظ بنفسه: يُلغى التحميل ويُبلَّغ المستخدم
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    // المتصفح رفض الإذن أو انتهت المهلة: نكمل بالمسار العادي (تنزيل عادي للملف)
    // مهلة أو رفض من المتصفح: نكمل بالمسار العادي (تنزيل عادي للملف)
    return null
  }
}

/** يكتب ملف السورة الجاهز على القرص مباشرة. يرجع false لو تعذّر اختيار ملف. */
export async function streamFullSurahToDisk(options: {
  reciterId: string
  surah: number
  fileName: string
  onProgress?: (progress: FullSurahProgress) => void
  signal?: AbortSignal
}): Promise<boolean> {
  const url = fullSurahAudioUrl(options.reciterId, options.surah)
  if (!url) return false
  const writer = await pickDiskFile(options.fileName)
  if (!writer) return false
  try {
    const response = await fetch(url, { signal: options.signal })
    if (!response.ok || !response.body) throw new Error('ملف السورة غير متاح')
    const total = Number(response.headers.get('content-length') ?? 0)
    const reader = response.body.getReader()
    let received = 0
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      if (!value) continue
      await writer.write(value)
      received += value.byteLength
      options.onProgress?.({
        percent: total ? Math.min(99, Math.round((received / total) * 100)) : 0,
        bytes: received,
        total,
      })
    }
    await writer.close()
    options.onProgress?.({ percent: 100, bytes: received, total: received })
    return true
  } catch (error) {
    await writer.abort().catch(() => undefined)
    throw error
  }
}

/** يكتب مدى آيات على القرص آية بعد آية أثناء التنزيل. يرجع false لو تعذّر اختيار ملف. */
export async function streamAyahsToDisk(request: MergeRequest & { fileName: string }): Promise<boolean> {
  const { reciterId, surah, from, to } = request
  const total = to - from + 1
  if (!Number.isFinite(total) || total < 1) throw new Error('حدّد مدى آيات صحيحًا')

  const writer = await pickDiskFile(request.fileName)
  if (!writer) return false

  try {
    const tag = buildId3Tag({ title: request.title, artist: request.artist, album: request.album })
    await writer.write(tag)
    let done = 0
    let bytes = 0
    const report = () =>
      request.onProgress?.({ done, total, percent: Math.round((done / total) * 100), bytes })

    for (let ayah = from; ayah <= to; ayah += 1) {
      if (request.signal?.aborted) throw new DOMException('أُلغي التحميل', 'AbortError')
      const raw = await fetchAyah(ayahAudioUrl(reciterId, surah, ayah), request.signal, total <= CACHE_LIMIT)
      const frames = stripTags(raw)
      if (!hasFrameSync(frames)) throw new Error(`ملف الآية ${ayah} غير صالح`)
      await writer.write(frames)
      done += 1
      bytes += frames.byteLength
      report()
    }
    await writer.close()
    return true
  } catch (error) {
    await writer.abort().catch(() => undefined)
    throw error
  }
}
