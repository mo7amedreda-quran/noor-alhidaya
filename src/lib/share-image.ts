/** توليد صورة آية جاهزة للمشاركة (canvas) — تعمل محليًا بلا خادم. */

import { stripStandaloneMarks } from './quran-text'

export interface AyahImageOptions {
  text: string
  surahName: string
  ayah: number
  brand?: string
}

const W = 1080
const H = 1350

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/)
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines.push(line)
      line = word
    } else {
      line = candidate
    }
  }
  if (line) lines.push(line)
  return lines
}

export async function renderAyahImage({ text, surahName, ayah, brand = 'نور الهداية' }: AyahImageOptions): Promise<Blob> {
  text = stripStandaloneMarks(text)
  await document.fonts.ready
  try {
    await document.fonts.load('400 56px "Amiri Quran"')
  } catch {
    /* الخط قد يكون محمّلًا بالفعل */
  }

  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('تعذّر إنشاء الصورة')

  // خلفية زمردية عميقة + إطار ذهبي رفيع
  const gradient = ctx.createLinearGradient(0, 0, 0, H)
  gradient.addColorStop(0, '#0A1F1A')
  gradient.addColorStop(1, '#061310')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, W, H)

  ctx.strokeStyle = 'rgba(200,169,106,0.45)'
  ctx.lineWidth = 2
  ctx.strokeRect(56, 56, W - 112, H - 112)
  ctx.strokeStyle = 'rgba(200,169,106,0.18)'
  ctx.strokeRect(72, 72, W - 144, H - 144)

  ctx.direction = 'rtl'
  ctx.textAlign = 'center'
  ctx.fillStyle = '#F3EDDD'
  ctx.font = '400 56px "Amiri Quran", serif'

  const lines = wrap(ctx, text, W - 240)
  const lineHeight = 108
  const startY = H / 2 - ((lines.length - 1) * lineHeight) / 2
  lines.forEach((line, index) => {
    ctx.fillText(line, W / 2, startY + index * lineHeight)
  })

  ctx.font = '500 34px "Noto Naskh Arabic", serif'
  ctx.fillStyle = 'rgba(243,237,221,0.72)'
  ctx.fillText(`سورة ${surahName} — الآية ${ayah}`, W / 2, H - 220)

  ctx.font = '600 30px "Noto Kufi Arabic", sans-serif'
  ctx.fillStyle = 'rgba(200,169,106,0.9)'
  ctx.fillText(brand, W / 2, H - 130)

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('تعذّر إنشاء الصورة'))), 'image/png')
  })
}

export async function shareAyahImage(options: AyahImageOptions): Promise<'shared' | 'downloaded'> {
  const blob = await renderAyahImage(options)
  const file = new File([blob], `ayah-${options.surahName}-${options.ayah}.png`, { type: 'image/png' })

  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: `سورة ${options.surahName} — الآية ${options.ayah}` })
      return 'shared'
    } catch {
      /* المستخدم أغلق النافذة — نكمل إلى التنزيل */
    }
  }

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = file.name
  link.click()
  URL.revokeObjectURL(url)
  return 'downloaded'
}
