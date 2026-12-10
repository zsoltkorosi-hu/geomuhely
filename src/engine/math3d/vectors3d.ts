import type { Vec2 } from '../../types/geometry'
import { clamp } from '../math2d/vectors'

export interface Vec3 {
  x: number
  y: number
  z: number
}

export interface Plane3D {
  point: Vec3
  normal: Vec3
}

export interface Camera3D {
  /** Horizontal yaw angle in radians */
  yaw: number
  /** Vertical pitch angle in radians */
  pitch: number
  /** Perspective camera distance (> 0 for perspective, 0 for orthographic) */
  distance: number
  /** Pixel scale factor */
  scale: number
  /** 2D viewport center */
  center: Vec2
}

export interface ProjectedPoint {
  x: number
  y: number
  depth: number
}

export function vec3(x: number, y: number, z: number): Vec3 {
  return { x, y, z }
}

export function add3(a: Vec3, b: Vec3): Vec3 {
  return { x: a.x + b.x, y: a.y + b.y, z: a.z + b.z }
}

export function sub3(a: Vec3, b: Vec3): Vec3 {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z }
}

export function scale3(v: Vec3, s: number): Vec3 {
  return { x: v.x * s, y: v.y * s, z: v.z * s }
}

export function dot3(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z
}

export function cross3(a: Vec3, b: Vec3): Vec3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  }
}

export function len3(v: Vec3): number {
  return Math.hypot(v.x, v.y, v.z)
}

export function dist3(a: Vec3, b: Vec3): number {
  return len3(sub3(b, a))
}

export function norm3(v: Vec3): Vec3 {
  const l = len3(v)
  if (l < 1e-9) return { x: 0, y: 1, z: 0 }
  return { x: v.x / l, y: v.y / l, z: v.z / l }
}

export function mid3(a: Vec3, b: Vec3): Vec3 {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: (a.z + b.z) / 2 }
}

export function lerp3(a: Vec3, b: Vec3, t: number): Vec3 {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    z: a.z + (b.z - a.z) * t,
  }
}

export function angleBetween3Deg(vertex: Vec3, p1: Vec3, p2: Vec3): number {
  const u = norm3(sub3(p1, vertex))
  const v = norm3(sub3(p2, vertex))
  return (Math.acos(clamp(dot3(u, v), -1, 1)) * 180) / Math.PI
}

export function rotateX(p: Vec3, rad: number): Vec3 {
  const c = Math.cos(rad)
  const s = Math.sin(rad)
  return { x: p.x, y: p.y * c - p.z * s, z: p.y * s + p.z * c }
}

export function rotateY(p: Vec3, rad: number): Vec3 {
  const c = Math.cos(rad)
  const s = Math.sin(rad)
  return { x: p.x * c + p.z * s, y: p.y, z: -p.x * s + p.z * c }
}

export function rotateZ(p: Vec3, rad: number): Vec3 {
  const c = Math.cos(rad)
  const s = Math.sin(rad)
  return { x: p.x * c - p.y * s, y: p.x * s + p.y * c, z: p.z }
}

/**
 * Rodrigues' rotation formula: rotates point `p` around axis (`axisOrigin` -> `axisDir`) by `rad`.
 * Essential for folding/unfolding 3D polyhedron nets!
 */
export function rotateAroundAxis(
  p: Vec3,
  axisOrigin: Vec3,
  axisDir: Vec3,
  rad: number
): Vec3 {
  const k = norm3(axisDir)
  const v = sub3(p, axisOrigin)
  const c = Math.cos(rad)
  const s = Math.sin(rad)
  const term1 = scale3(v, c)
  const term2 = scale3(cross3(k, v), s)
  const term3 = scale3(k, dot3(k, v) * (1 - c))
  return add3(axisOrigin, add3(term1, add3(term2, term3)))
}

/**
 * Projects a 3D point into 2D screen space using a yaw/pitch orbit camera.
 * Right-handed coordinates: +x right, +y up, +z toward viewer.
 */
export function projectPoint3D(p: Vec3, cam: Camera3D): ProjectedPoint {
  const r1 = rotateY(p, cam.yaw)
  const r2 = rotateX(r1, cam.pitch)
  const factor =
    cam.distance > 0 ? cam.distance / Math.max(0.2, cam.distance - r2.z) : 1
  return {
    x: cam.center.x + r2.x * cam.scale * factor,
    y: cam.center.y - r2.y * cam.scale * factor,
    depth: r2.z,
  }
}

/** Intersects an infinite 3D line (a -> b) with a plane; returns null if parallel */
export function planeLineIntersect(a: Vec3, b: Vec3, plane: Plane3D): Vec3 | null {
  const d = sub3(b, a)
  const denom = dot3(plane.normal, d)
  if (Math.abs(denom) < 1e-9) return null
  const t = dot3(plane.normal, sub3(plane.point, a)) / denom
  return add3(a, scale3(d, t))
}

/** Intersects a 3D segment [a, b] with a plane; returns null if outside segment or parallel */
export function planeSegmentIntersect(a: Vec3, b: Vec3, plane: Plane3D): Vec3 | null {
  const d = sub3(b, a)
  const denom = dot3(plane.normal, d)
  if (Math.abs(denom) < 1e-9) return null
  const t = dot3(plane.normal, sub3(plane.point, a)) / denom
  if (t < -1e-6 || t > 1 + 1e-6) return null
  return add3(a, scale3(d, clamp(t, 0, 1)))
}

export function faceNormal(pts: Vec3[]): Vec3 {
  if (pts.length < 3) return { x: 0, y: 0, z: 1 }
  return norm3(cross3(sub3(pts[1], pts[0]), sub3(pts[2], pts[0])))
}
