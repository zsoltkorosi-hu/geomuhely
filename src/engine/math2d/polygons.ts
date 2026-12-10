import type { Vec2 } from '../../types/geometry'
import { lineLineIntersect, projectPointToLine } from './intersections'
import { add, dist, norm, rotate, scale, sub } from './vectors'

export function circumcenter(a: Vec2, b: Vec2, c: Vec2): Vec2 | null {
  const d = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y))
  if (Math.abs(d) < 1e-6) return null
  const aSq = a.x * a.x + a.y * a.y
  const bSq = b.x * b.x + b.y * b.y
  const cSq = c.x * c.x + c.y * c.y
  return {
    x: (aSq * (b.y - c.y) + bSq * (c.y - a.y) + cSq * (a.y - b.y)) / d,
    y: (aSq * (c.x - b.x) + bSq * (a.x - c.x) + cSq * (b.x - a.x)) / d,
  }
}

export function centroid(a: Vec2, b: Vec2, c: Vec2): Vec2 {
  return {
    x: (a.x + b.x + c.x) / 3,
    y: (a.y + b.y + c.y) / 3,
  }
}

export function orthocenter(a: Vec2, b: Vec2, c: Vec2): Vec2 | null {
  const footA = projectPointToLine(a, b, c)
  const footB = projectPointToLine(b, a, c)
  return lineLineIntersect(a, footA, b, footB)
}

export function incenter(a: Vec2, b: Vec2, c: Vec2): { center: Vec2; radius: number } {
  const la = dist(b, c)
  const lb = dist(a, c)
  const lc = dist(a, b)
  const p = la + lb + lc
  if (p < 1e-9) return { center: a, radius: 0 }
  const center: Vec2 = {
    x: (la * a.x + lb * b.x + lc * c.x) / p,
    y: (la * a.y + lb * b.y + lc * c.y) / p,
  }
  const foot = projectPointToLine(center, a, b)
  return { center, radius: dist(center, foot) }
}

export function polygonCentroid(pts: Vec2[]): Vec2 {
  if (pts.length === 0) return { x: 0, y: 0 }
  const sum = pts.reduce((acc, p) => ({ x: acc.x + p.x, y: acc.y + p.y }), { x: 0, y: 0 })
  return { x: sum.x / pts.length, y: sum.y / pts.length }
}

/** Shoelace formula for simple polygon area */
export function polygonArea(pts: Vec2[]): number {
  if (pts.length < 3) return 0
  let sum = 0
  for (let i = 0; i < pts.length; i++) {
    const p1 = pts[i]
    const p2 = pts[(i + 1) % pts.length]
    sum += p1.x * p2.y - p2.x * p1.y
  }
  return Math.abs(sum) / 2
}

export function polygonPerimeter(pts: Vec2[]): number {
  if (pts.length < 2) return 0
  let total = 0
  for (let i = 0; i < pts.length; i++) {
    total += dist(pts[i], pts[(i + 1) % pts.length])
  }
  return total
}

export function regularPolygonVertices(center: Vec2, firstVertex: Vec2, sides: number): Vec2[] {
  const n = Math.max(3, Math.round(sides))
  return Array.from({ length: n }, (_, k) => rotate(firstVertex, center, (k * 2 * Math.PI) / n))
}

export function triangleAreaHeron(a: number, b: number, c: number): number {
  const s = (a + b + c) / 2
  const val = s * (s - a) * (s - b) * (s - c)
  return val > 0 ? Math.sqrt(val) : 0
}

/** Build SVG arc path from startAngle to endAngle in screen coordinates (0 = +x, +pi/2 = +y) */
export function buildArcPath(
  center: Vec2,
  r: number,
  startAngle: number,
  endAngle: number,
  ccw = false,
  closed = false
): string {
  const sx = center.x + r * Math.cos(startAngle)
  const sy = center.y + r * Math.sin(startAngle)
  const ex = center.x + r * Math.cos(endAngle)
  const ey = center.y + r * Math.sin(endAngle)

  let delta = endAngle - startAngle
  if (ccw) {
    while (delta > 0) delta -= Math.PI * 2
    while (delta < -Math.PI * 2) delta += Math.PI * 2
  } else {
    while (delta < 0) delta += Math.PI * 2
    while (delta > Math.PI * 2) delta -= Math.PI * 2
  }
  const largeArc = Math.abs(delta) > Math.PI ? 1 : 0
  const sweep = ccw ? 0 : 1

  if (closed) {
    return `M ${center.x.toFixed(2)} ${center.y.toFixed(2)} L ${sx.toFixed(2)} ${sy.toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 ${largeArc} ${sweep} ${ex.toFixed(2)} ${ey.toFixed(2)} Z`
  }
  return `M ${sx.toFixed(2)} ${sy.toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 ${largeArc} ${sweep} ${ex.toFixed(2)} ${ey.toFixed(2)}`
}

/** Extend a line (or ray) so it cleanly crosses the entire viewport */
export function extendLineToBounds(
  a: Vec2,
  b: Vec2,
  width: number,
  height: number,
  ray = false
): [Vec2, Vec2] {
  const dir = norm(sub(b, a))
  const span = Math.hypot(width, height) * 1.4
  const start = ray ? a : sub(a, scale(dir, span))
  const end = add(a, scale(dir, span))
  return [start, end]
}
