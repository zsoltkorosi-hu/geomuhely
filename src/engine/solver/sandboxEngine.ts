import type { Vec2 } from '../../types/geometry'
import {
  add,
  angleBetweenDeg,
  circleCircleIntersect,
  dist,
  dot,
  lineCircleIntersect,
  lineLineIntersect,
  mid,
  norm,
  perpCCW,
  pointOnSegment,
  scale,
  sub,
} from '../math2d'

export type SandboxColor = 'primary' | 'gold' | 'emerald' | 'violet' | 'crimson' | 'muted'

export type SandboxTool =
  | 'move'
  | 'point'
  | 'segment'
  | 'line'
  | 'circle'
  | 'midpoint'
  | 'perp'
  | 'angle'
  | 'delete'

export type SandboxObject =
  | { id: string; kind: 'freePoint'; x: number; y: number; label: string; color: SandboxColor }
  | { id: string; kind: 'midpoint'; p1: string; p2: string; label: string; color: SandboxColor }
  | {
      id: string
      kind: 'intersection'
      obj1: string
      obj2: string
      index: 0 | 1
      label: string
      color: SandboxColor
    }
  | { id: string; kind: 'segment'; p1: string; p2: string; color: SandboxColor; dashed?: boolean }
  | { id: string; kind: 'line'; p1: string; p2: string; color: SandboxColor; dashed?: boolean }
  | {
      id: string
      kind: 'perpLine'
      throughPoint: string
      refObjId: string
      color: SandboxColor
      dashed?: boolean
    }
  | {
      id: string
      kind: 'circle'
      center: string
      radiusPoint: string
      color: SandboxColor
      dashed?: boolean
    }
  | { id: string; kind: 'angle'; p1: string; vertex: string; p2: string; color: SandboxColor }

export interface ResolvedCurve {
  id: string
  type: 'segment' | 'line' | 'circle'
  a?: Vec2
  b?: Vec2
  center?: Vec2
  r?: number
}

export interface CandidateIntersection {
  obj1: string
  obj2: string
  index: 0 | 1
  pos: Vec2
}

export interface ResolvedSandbox {
  points: Record<string, Vec2>
  curves: Record<string, ResolvedCurve>
  intersections: CandidateIntersection[]
  angles: Record<string, { deg: number; p1: Vec2; vertex: Vec2; p2: Vec2 }>
}

export { lineCircleIntersect }

export function intersectCurves(c1: ResolvedCurve, c2: ResolvedCurve): Vec2[] {
  if (c1.type !== 'circle' && c2.type !== 'circle' && c1.a && c1.b && c2.a && c2.b) {
    const p = lineLineIntersect(c1.a, c1.b, c2.a, c2.b)
    if (!p) return []
    if (c1.type === 'segment' && !pointOnSegment(p, c1.a, c1.b)) return []
    if (c2.type === 'segment' && !pointOnSegment(p, c2.a, c2.b)) return []
    return [p]
  }

  if (c1.type === 'circle' && c2.type === 'circle' && c1.center && c2.center && c1.r && c2.r) {
    const res = circleCircleIntersect(c1.center, c1.r, c2.center, c2.r)
    if (!res) return []
    if (dist(res[0], res[1]) < 1e-3) return [res[0]]
    return [res[0], res[1]]
  }

  const lineC = c1.type === 'circle' ? c2 : c1
  const circC = c1.type === 'circle' ? c1 : c2
  if (lineC.a && lineC.b && circC.center && circC.r) {
    const pts = lineCircleIntersect(lineC.a, lineC.b, circC.center, circC.r)
    if (lineC.type === 'segment') {
      return pts.filter((p) => pointOnSegment(p, lineC.a!, lineC.b!))
    }
    return pts
  }

  return []
}

export function resolveSandbox(objects: SandboxObject[]): ResolvedSandbox {
  const points: Record<string, Vec2> = {}
  const curves: Record<string, ResolvedCurve> = {}
  const angles: Record<string, { deg: number; p1: Vec2; vertex: Vec2; p2: Vec2 }> = {}

  for (const obj of objects) {
    switch (obj.kind) {
      case 'freePoint':
        points[obj.id] = { x: obj.x, y: obj.y }
        break
      case 'midpoint': {
        const a = points[obj.p1]
        const b = points[obj.p2]
        if (a && b) points[obj.id] = mid(a, b)
        break
      }
      case 'intersection': {
        const c1 = curves[obj.obj1]
        const c2 = curves[obj.obj2]
        if (c1 && c2) {
          const hits = intersectCurves(c1, c2)
          const chosen = hits[obj.index] ?? hits[0]
          if (chosen) points[obj.id] = chosen
        }
        break
      }
      case 'segment': {
        const a = points[obj.p1]
        const b = points[obj.p2]
        if (a && b) curves[obj.id] = { id: obj.id, type: 'segment', a, b }
        break
      }
      case 'line': {
        const a = points[obj.p1]
        const b = points[obj.p2]
        if (a && b && dist(a, b) > 1e-4) curves[obj.id] = { id: obj.id, type: 'line', a, b }
        break
      }
      case 'perpLine': {
        const p = points[obj.throughPoint]
        const ref = curves[obj.refObjId]
        if (p && ref && ref.a && ref.b && dist(ref.a, ref.b) > 1e-4) {
          const dir = perpCCW(norm(sub(ref.b, ref.a)))
          curves[obj.id] = { id: obj.id, type: 'line', a: p, b: add(p, scale(dir, 100)) }
        }
        break
      }
      case 'circle': {
        const c = points[obj.center]
        const rp = points[obj.radiusPoint]
        if (c && rp) {
          const r = dist(c, rp)
          if (r > 1e-3) curves[obj.id] = { id: obj.id, type: 'circle', center: c, r }
        }
        break
      }
      case 'angle': {
        const p1 = points[obj.p1]
        const v = points[obj.vertex]
        const p2 = points[obj.p2]
        if (p1 && v && p2) {
          angles[obj.id] = { deg: angleBetweenDeg(v, p1, p2), p1, vertex: v, p2 }
        }
        break
      }
    }
  }

  const curveList = Object.values(curves)
  const intersections: CandidateIntersection[] = []
  for (let i = 0; i < curveList.length; i++) {
    for (let j = i + 1; j < curveList.length; j++) {
      const c1 = curveList[i]
      const c2 = curveList[j]
      const hits = intersectCurves(c1, c2)
      hits.forEach((pos, idx) => {
        if (idx <= 1 && Number.isFinite(pos.x) && Number.isFinite(pos.y)) {
          intersections.push({ obj1: c1.id, obj2: c2.id, index: idx as 0 | 1, pos })
        }
      })
    }
  }

  return { points, curves, intersections, angles }
}

export function distanceToCurve(p: Vec2, c: ResolvedCurve): number {
  if (c.type === 'circle' && c.center && c.r !== undefined) {
    return Math.abs(dist(p, c.center) - c.r)
  }
  if (c.a && c.b) {
    const ab = sub(c.b, c.a)
    const lenSq = dot(ab, ab)
    if (lenSq < 1e-6) return dist(p, c.a)
    let t = dot(sub(p, c.a), ab) / lenSq
    if (c.type === 'segment') t = Math.max(0, Math.min(1, t))
    return dist(p, add(c.a, scale(ab, t)))
  }
  return Infinity
}

export function getObjectDependencies(obj: SandboxObject): string[] {
  switch (obj.kind) {
    case 'freePoint':
      return []
    case 'midpoint':
    case 'segment':
    case 'line':
      return [obj.p1, obj.p2]
    case 'intersection':
      return [obj.obj1, obj.obj2]
    case 'perpLine':
      return [obj.throughPoint, obj.refObjId]
    case 'circle':
      return [obj.center, obj.radiusPoint]
    case 'angle':
      return [obj.p1, obj.vertex, obj.p2]
  }
}

export function removeObjectCascade(objects: SandboxObject[], targetId: string): SandboxObject[] {
  const toRemove = new Set<string>([targetId])
  let changed = true
  while (changed) {
    changed = false
    for (const obj of objects) {
      if (toRemove.has(obj.id)) continue
      const deps = getObjectDependencies(obj)
      if (deps.some((d) => toRemove.has(d))) {
        toRemove.add(obj.id)
        changed = true
      }
    }
  }
  return objects.filter((o) => !toRemove.has(o.id))
}

export function nextPointLabel(objects: SandboxObject[]): string {
  const used = new Set(
    objects
      .filter(
        (o): o is Extract<SandboxObject, { label: string }> =>
          o.kind === 'freePoint' || o.kind === 'midpoint' || o.kind === 'intersection'
      )
      .map((o) => o.label)
  )
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  for (let i = 0; i < letters.length; i++) {
    if (!used.has(letters[i])) return letters[i]
  }
  for (let n = 1; n < 99; n++) {
    for (let i = 0; i < letters.length; i++) {
      const candidate = `${letters[i]}${n}`
      if (!used.has(candidate)) return candidate
    }
  }
  return 'P'
}

export interface SandboxPreset {
  id: string
  name: string
  description: string
  objects: SandboxObject[]
}

export const SANDBOX_PRESETS: SandboxPreset[] = [
  {
    id: 'equilateral-demo',
    name: 'Minta: Euklidész I.1 (Szabályos △)',
    description:
      'Kész dinamikus szerkesztés! Húzd el az A vagy B pontot Mozgatás módban — a két kör és a C csúcs valós időben együtt mozog!',
    objects: [
      { id: 'pA', kind: 'freePoint', x: 290, y: 295, label: 'A', color: 'crimson' },
      { id: 'pB', kind: 'freePoint', x: 470, y: 295, label: 'B', color: 'crimson' },
      { id: 'sAB', kind: 'segment', p1: 'pA', p2: 'pB', color: 'primary' },
      { id: 'cA', kind: 'circle', center: 'pA', radiusPoint: 'pB', color: 'violet', dashed: true },
      { id: 'cB', kind: 'circle', center: 'pB', radiusPoint: 'pA', color: 'violet', dashed: true },
      {
        id: 'pC',
        kind: 'intersection',
        obj1: 'cA',
        obj2: 'cB',
        index: 1,
        label: 'C',
        color: 'gold',
      },
      { id: 'sAC', kind: 'segment', p1: 'pA', p2: 'pC', color: 'gold' },
      { id: 'sBC', kind: 'segment', p1: 'pB', p2: 'pC', color: 'gold' },
      { id: 'angC', kind: 'angle', p1: 'pA', vertex: 'pC', p2: 'pB', color: 'emerald' },
    ],
  },
  {
    id: 'challenge-golden',
    name: 'Kihívás: Aranymetszés',
    description:
      'Adott az AB szakasz! Szerkeszd meg rá az aranymetszés P pontját Felezőpont, Merőleges és Kör eszközökkel!',
    objects: [
      { id: 'pA', kind: 'freePoint', x: 185, y: 315, label: 'A', color: 'crimson' },
      { id: 'pB', kind: 'freePoint', x: 565, y: 315, label: 'B', color: 'crimson' },
      { id: 'sAB', kind: 'segment', p1: 'pA', p2: 'pB', color: 'primary' },
    ],
  },
  {
    id: 'challenge-bisector',
    name: 'Kihívás: Felezőmerőleges',
    description:
      'Rajzolj két azonos sugarú kört A-ból és B-ből, majd kösd össze a két metszéspontjukat egyenessel!',
    objects: [
      { id: 'pA', kind: 'freePoint', x: 240, y: 250, label: 'A', color: 'crimson' },
      { id: 'pB', kind: 'freePoint', x: 520, y: 215, label: 'B', color: 'crimson' },
      { id: 'sAB', kind: 'segment', p1: 'pA', p2: 'pB', color: 'primary' },
    ],
  },
  {
    id: 'blank',
    name: 'Üres rajzlap',
    description: 'Tiszta rajzlap — alkoss szabadon pontokat, köröket, egyeneseket és mérd meg az eredményt!',
    objects: [],
  },
]
