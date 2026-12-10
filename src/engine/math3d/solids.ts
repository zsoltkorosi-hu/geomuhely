import { vec3, type Vec3 } from './vectors3d'

export interface Mesh3D {
  vertices: Vec3[]
  /** Indices into `vertices` ordered counter-clockwise when viewed from outside */
  faces: number[][]
  /** Unique edge index pairs */
  edges: [number, number][]
}

function extractEdges(faces: number[][]): [number, number][] {
  const seen = new Set<string>()
  const edges: [number, number][] = []
  for (const face of faces) {
    for (let i = 0; i < face.length; i++) {
      const a = face[i]
      const b = face[(i + 1) % face.length]
      const key = a < b ? `${a}-${b}` : `${b}-${a}`
      if (!seen.has(key)) {
        seen.add(key)
        edges.push([Math.min(a, b), Math.max(a, b)])
      }
    }
  }
  return edges
}

/** Centered axis-aligned cuboid of width `a` (x), height `c` (y), depth `b` (z) */
export function createCuboid(a: number, b: number, c: number): Mesh3D {
  const hx = a / 2
  const hy = c / 2
  const hz = b / 2
  const vertices: Vec3[] = [
    vec3(-hx, -hy, hz), // 0: front-bottom-left
    vec3(hx, -hy, hz), // 1: front-bottom-right
    vec3(hx, -hy, -hz), // 2: back-bottom-right
    vec3(-hx, -hy, -hz), // 3: back-bottom-left
    vec3(-hx, hy, hz), // 4: front-top-left
    vec3(hx, hy, hz), // 5: front-top-right
    vec3(hx, hy, -hz), // 6: back-top-right
    vec3(-hx, hy, -hz), // 7: back-top-left
  ]
  const faces: number[][] = [
    [0, 1, 5, 4], // front
    [2, 3, 7, 6], // back
    [1, 2, 6, 5], // right
    [3, 0, 4, 7], // left
    [4, 5, 6, 7], // top
    [3, 2, 1, 0], // bottom
  ]
  return { vertices, faces, edges: extractEdges(faces) }
}

export function createCube(side: number): Mesh3D {
  return createCuboid(side, side, side)
}

/** Regular n-sided pyramid centered at origin with circumradius `r` and height `h` */
export function createRegularPyramid(sides: number, r: number, h: number): Mesh3D {
  const n = Math.max(3, Math.round(sides))
  const yBot = -h / 2
  const yTop = h / 2
  const vertices: Vec3[] = []
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n - Math.PI / 4
    vertices.push(vec3(r * Math.cos(a), yBot, r * Math.sin(a)))
  }
  const apexIdx = n
  vertices.push(vec3(0, yTop, 0))

  const faces: number[][] = []
  // Base face (clockwise viewed from top -> CCW from outside/bottom)
  faces.push(Array.from({ length: n }, (_, i) => i))
  // Lateral triangular faces
  for (let i = 0; i < n; i++) {
    faces.push([i, (i + 1) % n, apexIdx])
  }
  return { vertices, faces, edges: extractEdges(faces) }
}

/** Regular n-sided right prism centered at origin with circumradius `r` and height `h` */
export function createRegularPrism(sides: number, r: number, h: number): Mesh3D {
  const n = Math.max(3, Math.round(sides))
  const yBot = -h / 2
  const yTop = h / 2
  const vertices: Vec3[] = []
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n
    vertices.push(vec3(r * Math.cos(a), yBot, r * Math.sin(a)))
  }
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n
    vertices.push(vec3(r * Math.cos(a), yTop, r * Math.sin(a)))
  }

  const faces: number[][] = []
  faces.push(Array.from({ length: n }, (_, i) => i)) // bottom
  faces.push(Array.from({ length: n }, (_, i) => n + (n - 1 - i))) // top
  for (let i = 0; i < n; i++) {
    const next = (i + 1) % n
    faces.push([i, next, n + next, n + i])
  }
  return { vertices, faces, edges: extractEdges(faces) }
}

// =========================================================================
// Exact 3D Mensuration Formulas (NAT 8–12. évf.)
// =========================================================================

export function volumeCuboid(a: number, b: number, c: number): number {
  return a * b * c
}

export function surfaceCuboid(a: number, b: number, c: number): number {
  return 2 * (a * b + b * c + a * c)
}

export function spaceDiagonalCuboid(a: number, b: number, c: number): number {
  return Math.hypot(a, b, c)
}

export function volumePyramid(baseArea: number, h: number): number {
  return (baseArea * h) / 3
}

export function volumeCylinder(r: number, h: number): number {
  return Math.PI * r * r * h
}

export function surfaceCylinder(r: number, h: number): number {
  return 2 * Math.PI * r * (r + h)
}

export function volumeCone(r: number, h: number): number {
  return (Math.PI * r * r * h) / 3
}

export function surfaceCone(r: number, h: number): number {
  const slant = Math.hypot(r, h)
  return Math.PI * r * (r + slant)
}

export function volumeSphere(r: number): number {
  return (4 / 3) * Math.PI * r * r * r
}

export function surfaceSphere(r: number): number {
  return 4 * Math.PI * r * r
}
