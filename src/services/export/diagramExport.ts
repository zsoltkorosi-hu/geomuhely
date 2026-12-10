import type { Measurement } from '../../types/geometry'

export interface ExportDiagramOptions {
  svgElement: SVGSVGElement
  filenameBase: string
  title: string
  subtitle?: string
  badge?: string
  measurements?: Measurement[]
  darkMode?: boolean
}

function slugifyFilename(name: string): string {
  return (
    name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 64) || 'geomuhely-abra'
  )
}

function buildStandaloneSvgString(
  svgElement: SVGSVGElement,
  darkMode = false
): {
  svgString: string
  width: number
  height: number
} {
  const clone = svgElement.cloneNode(true) as SVGSVGElement
  const vb = svgElement.viewBox.baseVal
  const width = vb && vb.width > 0 ? vb.width : svgElement.clientWidth || 700
  const height = vb && vb.height > 0 ? vb.height : svgElement.clientHeight || 430

  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink')
  clone.setAttribute('width', String(width))
  clone.setAttribute('height', String(height))
  clone.setAttribute('viewBox', `0 0 ${width} ${height}`)

  const bgColor = darkMode ? '#111827' : '#fcfbf8'
  clone.style.backgroundColor = bgColor

  const styleEl = document.createElementNS('http://www.w3.org/2000/svg', 'style')
  styleEl.textContent = `
    text {
      font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif;
    }
    .font-mono-num {
      font-family: "JetBrains Mono", ui-monospace, SFMono-Regular, Consolas, monospace;
      font-variant-numeric: tabular-nums;
    }
    .geo-animate-stroke, .geo-animate-fade, .geo-animate-point, .geo-pulse-ring {
      animation: none !important;
      stroke-dasharray: none !important;
      opacity: 1 !important;
    }
  `
  clone.insertBefore(styleEl, clone.firstChild)

  const bgRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
  bgRect.setAttribute('x', '0')
  bgRect.setAttribute('y', '0')
  bgRect.setAttribute('width', String(width))
  bgRect.setAttribute('height', String(height))
  bgRect.setAttribute('fill', bgColor)
  const defs = clone.querySelector('defs')
  if (defs && defs.nextSibling) {
    clone.insertBefore(bgRect, defs.nextSibling)
  } else if (defs) {
    clone.appendChild(bgRect)
  } else {
    clone.insertBefore(bgRect, styleEl.nextSibling)
  }

  clone.querySelectorAll('.geo-pulse-ring').forEach((node) => {
    node.setAttribute('opacity', '0.3')
  })

  const serializer = new XMLSerializer()
  const raw = serializer.serializeToString(clone)
  return {
    svgString: `<?xml version="1.0" encoding="UTF-8"?>\n${raw}`,
    width,
    height,
  }
}

export function exportDiagramToSvg(options: ExportDiagramOptions): void {
  const { svgString } = buildStandaloneSvgString(options.svgElement, options.darkMode)
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${slugifyFilename(options.filenameBase)}.svg`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function loadSvgAsImage(svgString: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = (err) => {
      URL.revokeObjectURL(url)
      reject(err)
    }
    img.src = url
  })
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

/**
 * Dynamically imports `jspdf` only on demand (keeps the initial app bundle lean!)
 * and exports a crisp A4 Landscape PDF worksheet.
 */
export async function exportDiagramToPdf(options: ExportDiagramOptions): Promise<void> {
  const { svgElement, filenameBase, title, subtitle, badge, measurements = [], darkMode = false } =
    options

  const [{ jsPDF }, { svgString, width: svgW, height: svgH }] = await Promise.all([
    import('jspdf'),
    Promise.resolve(buildStandaloneSvgString(svgElement, darkMode)),
  ])
  const img = await loadSvgAsImage(svgString)

  const pageW = 2480
  const pageH = 1754
  const padX = 110
  const padTop = 95

  const canvas = document.createElement('canvas')
  canvas.width = pageW
  canvas.height = pageH
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas context not available')

  const bg = darkMode ? '#0e131c' : '#ffffff'
  const ink = darkMode ? '#f1f5f9' : '#181d26'
  const muted = darkMode ? '#94a3b8' : '#475569'
  const borderCol = darkMode ? '#334155' : '#e2e0d8'
  const cardBg = darkMode ? '#162032' : '#f8f6f1'

  ctx.fillStyle = bg
  ctx.fillRect(0, 0, pageW, pageH)

  ctx.font = '700 28px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif'
  const brandText = 'GeoMűhely'
  const brandW = ctx.measureText(brandText).width + 44
  drawRoundedRect(ctx, padX, padTop, brandW, 50, 14)
  ctx.fillStyle = '#d97706'
  ctx.fill()
  ctx.fillStyle = '#ffffff'
  ctx.textBaseline = 'middle'
  ctx.fillText(brandText, padX + 22, padTop + 26)

  if (badge) {
    ctx.font = '700 25px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif'
    const badgeW = ctx.measureText(badge).width + 40
    drawRoundedRect(ctx, padX + brandW + 18, padTop, badgeW, 50, 14)
    ctx.fillStyle = darkMode ? '#1e293b' : '#f1efe9'
    ctx.fill()
    ctx.fillStyle = darkMode ? '#fbbf24' : '#92400e'
    ctx.fillText(badge, padX + brandW + 38, padTop + 26)
  }

  ctx.font = '500 24px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif'
  ctx.fillStyle = muted
  ctx.textAlign = 'right'
  const dateStr = new Date().toLocaleDateString('hu-HU')
  ctx.fillText(`Interaktív geometriai ábralap • ${dateStr}`, pageW - padX, padTop + 26)
  ctx.textAlign = 'left'

  ctx.fillStyle = ink
  ctx.font = '700 52px "Newsreader", Georgia, serif'
  ctx.fillText(title, padX, padTop + 102)

  let cursorY = padTop + 148
  if (subtitle) {
    ctx.fillStyle = muted
    ctx.font = '500 28px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif'
    ctx.fillText(subtitle.slice(0, 118), padX, cursorY)
    cursorY += 42
  } else {
    cursorY += 12
  }

  const hasMeasures = measurements.length > 0
  const footerH = hasMeasures ? 215 : 85
  const boxX = padX
  const boxY = cursorY + 12
  const boxW = pageW - padX * 2
  const boxH = pageH - boxY - footerH

  drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 28)
  ctx.fillStyle = darkMode ? '#111827' : '#fcfbf8'
  ctx.fill()
  ctx.lineWidth = 3
  ctx.strokeStyle = borderCol
  ctx.stroke()

  const innerPad = 24
  const availW = boxW - innerPad * 2
  const availH = boxH - innerPad * 2
  const scale = Math.min(availW / svgW, availH / svgH)
  const drawW = svgW * scale
  const drawH = svgH * scale
  const drawX = boxX + (boxW - drawW) / 2
  const drawY = boxY + (boxH - drawH) / 2

  ctx.save()
  drawRoundedRect(ctx, boxX + 2, boxY + 2, boxW - 4, boxH - 4, 26)
  ctx.clip()
  ctx.drawImage(img, drawX, drawY, drawW, drawH)
  ctx.restore()

  if (hasMeasures) {
    const items = measurements.slice(0, 5)
    const gap = 22
    const mY = boxY + boxH + 28
    const mH = 112
    const mW = (boxW - gap * (items.length - 1)) / items.length

    items.forEach((m, idx) => {
      const mx = boxX + idx * (mW + gap)
      drawRoundedRect(ctx, mx, mY, mW, mH, 18)
      ctx.fillStyle = cardBg
      ctx.fill()
      ctx.lineWidth = 2
      ctx.strokeStyle = borderCol
      ctx.stroke()

      ctx.fillStyle = muted
      ctx.font = '600 22px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif'
      ctx.fillText(m.label.slice(0, 26), mx + 24, mY + 34)

      ctx.fillStyle = ink
      ctx.font = '700 32px "JetBrains Mono", Consolas, monospace'
      const valText = m.note ? `${m.value}  (${m.note})` : m.value
      ctx.fillText(valText.slice(0, 28), mx + 24, mY + 78)
    })
  }

  ctx.fillStyle = muted
  ctx.font = '500 21px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif'
  ctx.fillText(
    'Készült a GeoMűhely — Magyar NAT 5–12. évfolyam interaktív geometriai műhellyel',
    padX,
    pageH - 42
  )

  const dataUrl = canvas.toDataURL('image/png')
  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
    compress: true,
  })
  pdf.addImage(dataUrl, 'PNG', 0, 0, 297, 210, undefined, 'FAST')
  pdf.save(`${slugifyFilename(filenameBase)}.pdf`)
}
