import type { Vec2 } from '../../types/geometry'
import { add, cross, dist, dot, norm, scale, sub } from './vectors'

export function projectPointToLine(p: Vec2, a: Vec2, b: Vec2): Vec2 {
  const ab = sub(b, a)
  const abLenSq = dot(ab, ab)
  if (abLenSq < 1e-9) return a
  const t = dot(sub(p, a), ab) / abLenSq
  return add(a, scale(ab, t))
}

export function reflectOverLine(p: Vec2, a: Vec2, b: Vec2): Vec2 {
  const foot = projectPointToLine(p, a, b)
  return add(foot, sub(foot, p))
}

export function pointOnSegment(p: Vec2, a: Vec2, b: Vec2, eps = 2): boolean {
  const ab = sub(b, a)
  const lenSq = dot(ab, ab)
  if (lenSq < 1e-6) return false
  const t = dot(sub(p, a), ab) / lenSq
  const pad = eps / Math.sqrt(lenSq)
  return t >= -pad && t <= 1 + pad
}

export function distanceToSegment(p: Vec2, a: Vec2, b: Vec2): number {
  const ab = sub(b, a)
  const lenSq = dot(ab, ab)
  if (lenSq < 1e-9) return dist(p, a)
  const t = Math.max(0, Math.min(1, dot(sub(p, a), ab) / lenSq))
  return dist(p, add(a, scale(ab, t)))
}

export function lineLineIntersect(a1: Vec2, a2: Vec2, b1: Vec2, b2: Vec2): Vec2 | null {
  const r = sub(a2, a1)
  const s = sub(b2, b1)
  const denom = cross(r, s)
  if (Math.abs(denom) < 1e-9) return null
  const t = cross(sub(b1, a1), s) / denom
  return add(a1, scale(r, t))
}

export function lineCircleIntersect(a: Vec2, b: Vec2, center: Vec2, r: number): Vec2[] {
  const d = sub(b, a)
  const f = sub(a, center)
  const A = dot(d, d)
  if (A < 1e-9) return []
  const B = 2 * dot(f, d)
  const C = dot(f, f) - r * r
  let disc = B * B - 4 * A * C
  if (disc < -1e-4) return []
  if (disc < 0) disc = 0
  const sqrtD = Math.sqrt(disc)
  const t1 = (-B - sqrtD) / (2 * A)
  const t2 = (-B + sqrtD) / (2 * A)
  const p1 = add(a, scale(d, t1))
  const p2 = add(a, scale(d, t2))
  if (dist(p1, p2) < 1e-3) return [p1]
  return [p1, p2]
}

export function circleCircleIntersect(
  c1: Vec2,
  r1: number,
  c2: Vec2,
  r2: number
): [Vec2, Vec2] | null {
  const d = dist(c1, c2)
  if (d < 1e-6 || d > r1 + r2 + 1e-6 || d < Math.abs(r1 - r2) - 1e-6) return null
  const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d)
  const hSq = Math.max(0, r1 * r1 - a * a)
  const h = Math.sqrt(hSq)
  const u = norm(sub(c2, c1))
  const p0 = add(c1, scale(u, a))
  const perp = { x: -u.y, y: u.x }
  return [add(p0, scale(perp, h)), add(p0, scale(perp, -h))]
}
