import type { Vec2 } from '../../types/geometry'

export const PHI = (1 + Math.sqrt(5)) / 2

export function add(a: Vec2, b: Vec2): Vec2 {
  return { x: a.x + b.x, y: a.y + b.y }
}

export function sub(a: Vec2, b: Vec2): Vec2 {
  return { x: a.x - b.x, y: a.y - b.y }
}

export function scale(v: Vec2, s: number): Vec2 {
  return { x: v.x * s, y: v.y * s }
}

export function dot(a: Vec2, b: Vec2): number {
  return a.x * b.x + a.y * b.y
}

export function cross(a: Vec2, b: Vec2): number {
  return a.x * b.y - a.y * b.x
}

export function len(v: Vec2): number {
  return Math.hypot(v.x, v.y)
}

export function dist(a: Vec2, b: Vec2): number {
  return Math.hypot(b.x - a.x, b.y - a.y)
}

export function norm(v: Vec2): Vec2 {
  const l = len(v)
  if (l < 1e-9) return { x: 1, y: 0 }
  return { x: v.x / l, y: v.y / l }
}

export function mid(a: Vec2, b: Vec2): Vec2 {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
}

export function lerp(a: Vec2, b: Vec2, t: number): Vec2 {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }
}

/** Rotate vector counterclockwise in math space (visually upward on screen when input is +x) */
export function perpCCW(v: Vec2): Vec2 {
  return { x: v.y, y: -v.x }
}

export function perpCW(v: Vec2): Vec2 {
  return { x: -v.y, y: v.x }
}

export function rotate(p: Vec2, center: Vec2, rad: number): Vec2 {
  const dx = p.x - center.x
  const dy = p.y - center.y
  const c = Math.cos(rad)
  const s = Math.sin(rad)
  return {
    x: center.x + dx * c - dy * s,
    y: center.y + dx * s + dy * c,
  }
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val))
}

export function clampPoint(p: Vec2, minX: number, maxX: number, minY: number, maxY: number): Vec2 {
  return {
    x: clamp(p.x, minX, maxX),
    y: clamp(p.y, minY, maxY),
  }
}

export function angleOf(from: Vec2, to: Vec2): number {
  return Math.atan2(to.y - from.y, to.x - from.x)
}

export function angleBetweenDeg(vertex: Vec2, p1: Vec2, p2: Vec2): number {
  const u = norm(sub(p1, vertex))
  const v = norm(sub(p2, vertex))
  const cosA = clamp(dot(u, v), -1, 1)
  return (Math.acos(cosA) * 180) / Math.PI
}

export function fmt(n: number, decimals = 2): string {
  return n.toFixed(decimals).replace('.', ',')
}
