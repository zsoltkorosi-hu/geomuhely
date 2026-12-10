import {
  Circle as CircleIcon,
  Compass,
  Crosshair,
  Download,
  Eraser,
  FileText,
  Grid3X3,
  Magnet,
  Maximize2,
  Minimize2,
  Minus,
  MousePointer2,
  MoveDiagonal,
  PlusCircle,
  Redo2,
  Ruler,
  Sparkles,
  Tag,
  Trash2,
  TriangleRight,
  Undo2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { MAX_ZOOM, MIN_ZOOM, useCanvasZoom } from '../hooks/useCanvasZoom'
import {
  add,
  angleOf,
  buildArcPath,
  dist,
  extendLineToBounds,
  fmt,
  mid,
  norm,
  perpCCW,
  scale,
  sub,
} from '../geometry/math'
import {
  distanceToCurve,
  nextPointLabel,
  removeObjectCascade,
  resolveSandbox,
  SANDBOX_PRESETS,
  type CandidateIntersection,
  type SandboxColor,
  type SandboxObject,
  type SandboxTool,
} from '../geometry/sandboxEngine'
import type { Measurement, Vec2 } from '../types/geometry'
import { exportDiagramToPdf, exportDiagramToSvg } from '../utils/exportDiagram'

interface SandboxWorkspaceProps {
  darkMode: boolean
}

const VIEW_W = 780
const VIEW_H = 470
const UNIT_SCALE = 10 / 240

const LIGHT_INK: Record<SandboxColor, string> = {
  primary: '#1d4ed8',
  gold: '#d97706',
  emerald: '#059669',
  violet: '#7c3aed',
  crimson: '#dc2626',
  muted: '#64748b',
}

const DARK_INK: Record<SandboxColor, string> = {
  primary: '#60a5fa',
  gold: '#fbbf24',
  emerald: '#34d399',
  violet: '#a78bfa',
  crimson: '#f87171',
  muted: '#94a3b8',
}

const COLOR_SWATCHES: { id: SandboxColor; label: string; bg: string }[] = [
  { id: 'primary', label: 'Kék', bg: 'bg-blue-600' },
  { id: 'gold', label: 'Arany', bg: 'bg-amber-500' },
  { id: 'emerald', label: 'Smaragd', bg: 'bg-emerald-600' },
  { id: 'violet', label: 'Lila', bg: 'bg-violet-600' },
  { id: 'crimson', label: 'Piros', bg: 'bg-rose-600' },
]

interface PendingAction {
  pointIds: string[]
  refCurveId?: string
}

export function SandboxWorkspace({ darkMode }: SandboxWorkspaceProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)
  const idCounter = useRef(100)

  const [objects, setObjects] = useState<SandboxObject[]>(SANDBOX_PRESETS[0].objects)
  const [history, setHistory] = useState<SandboxObject[][]>([])
  const [future, setFuture] = useState<SandboxObject[][]>([])
  const [activePresetId, setActivePresetId] = useState<string>(SANDBOX_PRESETS[0].id)

  const [tool, setTool] = useState<SandboxTool>('move')
  const [color, setColor] = useState<SandboxColor>('primary')
  const [dashed, setDashed] = useState<boolean>(false)
  const [showGrid, setShowGrid] = useState<boolean>(true)
  const [snapGrid, setSnapGrid] = useState<boolean>(false)
  const [showLabels, setShowLabels] = useState<boolean>(true)
  const [showLengths, setShowLengths] = useState<boolean>(true)

  const [pending, setPending] = useState<PendingAction>({ pointIds: [] })
  const [cursor, setCursor] = useState<Vec2 | null>(null)
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [draggingPointerType, setDraggingPointerType] = useState<string>('mouse')
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false)
  const [exportingPdf, setExportingPdf] = useState<boolean>(false)

  // Handle Escape key (cancel pending step first, otherwise exit fullscreen) & lock scroll in fullscreen
  useEffect(() => {
    const prevOverflow = isFullscreen ? document.body.style.overflow : null
    if (isFullscreen) {
      document.body.style.overflow = 'hidden'
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (pending.pointIds.length > 0 || pending.refCurveId) {
          setPending({ pointIds: [] })
        } else if (isFullscreen) {
          setIsFullscreen(false)
          if (document.fullscreenElement) {
            document.exitFullscreen().catch(() => {})
          }
        }
      }
    }
    const onFsChange = () => {
      if (!document.fullscreenElement && isFullscreen) {
        setIsFullscreen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    document.addEventListener('fullscreenchange', onFsChange)
    return () => {
      if (prevOverflow !== null) {
        document.body.style.overflow = prevOverflow
      }
      window.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('fullscreenchange', onFsChange)
    }
  }, [isFullscreen, pending.pointIds.length, pending.refCurveId])

  const toggleFullscreen = () => {
    setIsFullscreen((prev) => {
      const next = !prev
      if (next) {
        document.documentElement.requestFullscreen?.().catch(() => {})
      } else if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {})
      }
      return next
    })
  }

  const palette = darkMode ? DARK_INK : LIGHT_INK
  const surfaceBg = darkMode ? '#111827' : '#fcfbf8'
  const gridColor = darkMode ? 'rgba(148, 163, 184, 0.11)' : 'rgba(100, 116, 139, 0.13)'
  const gridMajorColor = darkMode ? 'rgba(148, 163, 184, 0.2)' : 'rgba(100, 116, 139, 0.22)'

  const resolved = useMemo(() => resolveSandbox(objects), [objects])

  const makeId = (prefix: string) => {
    idCounter.current += 1
    return `${prefix}_${idCounter.current}`
  }

  const commitObjects = useCallback(
    (next: SandboxObject[]) => {
      setHistory((h) => [...h.slice(-39), objects])
      setFuture([])
      setObjects(next)
    },
    [objects]
  )

  const handleUndo = () => {
    if (history.length === 0) return
    const prev = history[history.length - 1]
    setFuture((f) => [objects, ...f])
    setHistory((h) => h.slice(0, -1))
    setObjects(prev)
    setPending({ pointIds: [] })
  }

  const handleRedo = () => {
    if (future.length === 0) return
    const next = future[0]
    setHistory((h) => [...h, objects])
    setFuture((f) => f.slice(1))
    setObjects(next)
    setPending({ pointIds: [] })
  }

  const loadPreset = (presetId: string) => {
    const preset = SANDBOX_PRESETS.find((p) => p.id === presetId)
    if (!preset) return
    commitObjects(preset.objects)
    setActivePresetId(preset.id)
    setPending({ pointIds: [] })
    setTool(preset.id === 'equilateral-demo' ? 'move' : 'circle')
  }

  const clientToSvg = useCallback((clientX: number, clientY: number): Vec2 => {
    const svg = svgRef.current
    if (!svg) return { x: 0, y: 0 }
    const ctm = svg.getScreenCTM()
    if (ctm) {
      const pt = svg.createSVGPoint()
      pt.x = clientX
      pt.y = clientY
      const transformed = pt.matrixTransform(ctm.inverse())
      return { x: transformed.x, y: transformed.y }
    }
    const rect = svg.getBoundingClientRect()
    return {
      x: ((clientX - rect.left) * VIEW_W) / rect.width,
      y: ((clientY - rect.top) * VIEW_H) / rect.height,
    }
  }, [])

  const {
    zoom,
    viewBoxStr,
    zoomPercent,
    isModified: isZoomModified,
    isPanning,
    zoomIn,
    zoomOut,
    resetZoom,
    startPan,
    movePan,
    endPan,
  } = useCanvasZoom({
    baseWidth: VIEW_W,
    baseHeight: VIEW_H,
    interactive: true,
    svgRef,
    clientToSvg,
  })

  // Find nearest existing point or live intersection for snapping (scaled by zoom so screen hit radius stays constant!)
  const findSnapTarget = useCallback(
    (
      pos: Vec2,
      isTouch = false
    ):
      | { kind: 'point'; id: string; pos: Vec2 }
      | { kind: 'intersection'; hit: CandidateIntersection }
      | { kind: 'free'; pos: Vec2 } => {
      const ptRadius = (isTouch ? 32 : 16) / zoom
      const intRadius = (isTouch ? 28 : 14) / zoom

      // 1. Existing points take highest priority
      let bestPt: { id: string; d: number; pos: Vec2 } | null = null
      for (const [id, p] of Object.entries(resolved.points)) {
        const d = dist(pos, p)
        if (d < ptRadius && (!bestPt || d < bestPt.d)) {
          bestPt = { id, d, pos: p }
        }
      }
      if (bestPt) return { kind: 'point', id: bestPt.id, pos: bestPt.pos }

      // 2. Live curve intersections (Euclidea-style magic snapping!)
      let bestInt: { hit: CandidateIntersection; d: number } | null = null
      for (const hit of resolved.intersections) {
        const d = dist(pos, hit.pos)
        if (d < intRadius && (!bestInt || d < bestInt.d)) {
          bestInt = { hit, d }
        }
      }
      if (bestInt) return { kind: 'intersection', hit: bestInt.hit }

      // 3. Optional grid snap
      if (snapGrid) {
        return {
          kind: 'free',
          pos: { x: Math.round(pos.x / 24) * 24, y: Math.round(pos.y / 24) * 24 },
        }
      }
      return { kind: 'free', pos }
    },
    [resolved.intersections, resolved.points, snapGrid, zoom]
  )

  const findNearestCurve = useCallback(
    (pos: Vec2, maxDist = 11): string | null => {
      let best: { id: string; d: number } | null = null
      for (const c of Object.values(resolved.curves)) {
        const d = distanceToCurve(pos, c)
        if (d < maxDist && (!best || d < best.d)) {
          best = { id: c.id, d }
        }
      }
      return best ? best.id : null
    },
    [resolved.curves]
  )

  const snapPreview = useMemo(() => {
    if (!cursor || tool === 'move' || tool === 'delete') return null
    return findSnapTarget(cursor, false)
  }, [cursor, findSnapTarget, tool])

  // Helper: get existing point ID or create a new freePoint / intersection point on click
  const resolveOrCreatePoint = (
    pos: Vec2,
    workingObjects: SandboxObject[],
    isTouch = false
  ): { pointId: string; nextObjects: SandboxObject[] } => {
    const snap = findSnapTarget(pos, isTouch)
    if (snap.kind === 'point') {
      return { pointId: snap.id, nextObjects: workingObjects }
    }
    const label = nextPointLabel(workingObjects)
    if (snap.kind === 'intersection') {
      const id = makeId('int')
      const newObj: SandboxObject = {
        id,
        kind: 'intersection',
        obj1: snap.hit.obj1,
        obj2: snap.hit.obj2,
        index: snap.hit.index,
        label,
        color: 'gold',
      }
      return { pointId: id, nextObjects: [...workingObjects, newObj] }
    }
    const id = makeId('pt')
    const newObj: SandboxObject = {
      id,
      kind: 'freePoint',
      x: snap.pos.x,
      y: snap.pos.y,
      label,
      color: 'crimson',
    }
    return { pointId: id, nextObjects: [...workingObjects, newObj] }
  }

  const handleSvgPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    e.preventDefault()
    if (e.button === 1) {
      e.currentTarget.setPointerCapture(e.pointerId)
      startPan(e.clientX, e.clientY)
      return
    }
    const isTouch = e.pointerType === 'touch'
    const pos = clientToSvg(e.clientX, e.clientY)
    const grabR = (isTouch ? 36 : 18) / zoom
    const curveR = (isTouch ? 24 : 13) / zoom

    if (tool === 'move') {
      // Pick closest freePoint within finger/mouse grab radius
      let best: { id: string; d: number } | null = null
      for (const obj of objects) {
        if (obj.kind !== 'freePoint') continue
        const p = resolved.points[obj.id]
        if (!p) continue
        const d = dist(pos, p)
        if (d < grabR && (!best || d < best.d)) {
          best = { id: obj.id, d }
        }
      }
      if (best) {
        e.currentTarget.setPointerCapture(e.pointerId)
        setHistory((h) => [...h.slice(-39), objects])
        setFuture([])
        setDraggingPointerType(e.pointerType)
        setDraggingId(best.id)
      } else if (zoom > 1.01) {
        e.currentTarget.setPointerCapture(e.pointerId)
        startPan(e.clientX, e.clientY)
      }
      return
    }

    if (tool === 'delete') {
      // Check points first, then curves, then angles
      for (const [id, p] of Object.entries(resolved.points)) {
        if (dist(pos, p) < grabR) {
          commitObjects(removeObjectCascade(objects, id))
          return
        }
      }
      const curveId = findNearestCurve(pos, curveR)
      if (curveId) {
        commitObjects(removeObjectCascade(objects, curveId))
        return
      }
      for (const [id, ang] of Object.entries(resolved.angles)) {
        if (dist(pos, ang.vertex) < (isTouch ? 45 : 35)) {
          commitObjects(removeObjectCascade(objects, id))
          return
        }
      }
      return
    }

    if (tool === 'point') {
      const { nextObjects } = resolveOrCreatePoint(pos, objects, isTouch)
      if (nextObjects !== objects) {
        commitObjects(nextObjects)
      }
      return
    }

    if (tool === 'perp') {
      // Step 1: pick a line or segment; Step 2: pick/create a point through which to draw perpendicular
      if (!pending.refCurveId) {
        const cid = findNearestCurve(pos, curveR)
        if (cid && resolved.curves[cid]?.type !== 'circle') {
          setPending({ pointIds: [], refCurveId: cid })
        }
        return
      }
      const { pointId, nextObjects } = resolveOrCreatePoint(pos, objects, isTouch)
      const perpObj: SandboxObject = {
        id: makeId('perp'),
        kind: 'perpLine',
        throughPoint: pointId,
        refObjId: pending.refCurveId,
        color,
        dashed,
      }
      commitObjects([...nextObjects, perpObj])
      setPending({ pointIds: [] })
      return
    }

    // Two-point tools: segment, line, circle, midpoint
    if (tool === 'segment' || tool === 'line' || tool === 'circle' || tool === 'midpoint') {
      const { pointId, nextObjects } = resolveOrCreatePoint(pos, objects, isTouch)
      if (pending.pointIds.length === 0) {
        if (nextObjects !== objects) commitObjects(nextObjects)
        setPending({ pointIds: [pointId] })
        return
      }
      const firstId = pending.pointIds[0]
      if (firstId === pointId) return

      let created: SandboxObject
      if (tool === 'segment') {
        created = { id: makeId('seg'), kind: 'segment', p1: firstId, p2: pointId, color, dashed }
      } else if (tool === 'line') {
        created = { id: makeId('line'), kind: 'line', p1: firstId, p2: pointId, color, dashed }
      } else if (tool === 'circle') {
        created = {
          id: makeId('circ'),
          kind: 'circle',
          center: firstId,
          radiusPoint: pointId,
          color,
          dashed,
        }
      } else {
        created = {
          id: makeId('mid'),
          kind: 'midpoint',
          p1: firstId,
          p2: pointId,
          label: nextPointLabel(nextObjects),
          color: 'emerald',
        }
      }
      commitObjects([...nextObjects, created])
      setPending({ pointIds: [] })
      return
    }

    // Three-point tool: angle (p1 -> vertex -> p2)
    if (tool === 'angle') {
      const { pointId, nextObjects } = resolveOrCreatePoint(pos, objects, isTouch)
      if (pending.pointIds.includes(pointId)) return
      if (pending.pointIds.length < 2) {
        if (nextObjects !== objects) commitObjects(nextObjects)
        setPending({ pointIds: [...pending.pointIds, pointId] })
        return
      }
      const [p1, vertex] = pending.pointIds
      const angObj: SandboxObject = {
        id: makeId('ang'),
        kind: 'angle',
        p1,
        vertex,
        p2: pointId,
        color,
      }
      commitObjects([...nextObjects, angObj])
      setPending({ pointIds: [] })
    }
  }

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (movePan(e.clientX, e.clientY)) {
      e.preventDefault()
      return
    }
    const pos = clientToSvg(e.clientX, e.clientY)
    setCursor(pos)
    if (draggingId) {
      const clamped: Vec2 = {
        x: Math.max(20, Math.min(VIEW_W - 20, snapGrid ? Math.round(pos.x / 24) * 24 : pos.x)),
        y: Math.max(20, Math.min(VIEW_H - 20, snapGrid ? Math.round(pos.y / 24) * 24 : pos.y)),
      }
      setObjects((prev) =>
        prev.map((o) =>
          o.id === draggingId && o.kind === 'freePoint' ? { ...o, x: clamped.x, y: clamped.y } : o
        )
      )
    }
  }

  const handleSvgPointerUp = () => {
    setDraggingId(null)
    endPan()
  }

  const handleExportSvg = () => {
    const svg = svgRef.current
    if (!svg) return
    exportDiagramToSvg({
      svgElement: svg,
      filenameBase: `geomuhely-homokozo-${activePresetId}`,
      title: 'Szabad Szerkesztő Homokozó',
      darkMode,
    })
  }

  const handleExportPdf = async () => {
    const svg = svgRef.current
    if (!svg || exportingPdf) return
    setExportingPdf(true)
    try {
      const pdfMeasures: Measurement[] = liveSegmentMeasures.slice(0, 5).map((m) => ({
        label: `${m.label} szakasz`,
        value: fmt(m.len),
      }))
      await exportDiagramToPdf({
        svgElement: svg,
        filenameBase: `geomuhely-homokozo-${activePresetId}`,
        title: 'GeoMűhely — Szabad Szerkesztő Homokozó',
        subtitle: currentPreset?.name ?? 'Saját geometriai szerkesztés',
        badge: 'Körző & Vonalzó Műhely',
        measurements: pdfMeasures,
        darkMode,
      })
    } finally {
      setExportingPdf(false)
    }
  }

  // Contextual helper instruction
  const instructionText = useMemo(() => {
    switch (tool) {
      case 'move':
        return 'Mozgatás: fogd meg és húzd bármelyik piros alap-pontot! A körök, felezőpontok és metszéspontok automatikusan együtt mozognak.'
      case 'point':
        return 'Pont: kattints bárhová új pont elhelyezéséhez, vagy vidd a kurzort két vonal/kör metszéspontja fölé az automatikus rögzítéshez!'
      case 'segment':
        return pending.pointIds.length === 0
          ? 'Szakasz: kattints az első végpontra (vagy új helyre)!'
          : 'Szakasz: most válaszd ki a második végpontot!'
      case 'line':
        return pending.pointIds.length === 0
          ? 'Egyenes: válassz egy első pontot az egyeneshez!'
          : 'Egyenes: most válassz egy második pontot!'
      case 'circle':
        return pending.pointIds.length === 0
          ? 'Körző: kattints a kör középpontjára!'
          : 'Körző: most kattints egy pontra, amelyen a kör áthalad!'
      case 'midpoint':
        return pending.pointIds.length === 0
          ? 'Felezőpont: kattints az első pontra!'
          : 'Felezőpont: most kattints a második pontra a pontos felezőpont létrehozásához!'
      case 'perp':
        return !pending.refCurveId
          ? 'Merőleges: először kattints arra a szakaszra vagy egyenesre, amelyre merőlegest szeretnél állítani!'
          : 'Merőleges: most kattints a pontra, amelyen a merőleges egyenes áthaladjon!'
      case 'angle':
        if (pending.pointIds.length === 0) return 'Szögmérés: kattints az első száron lévő pontra (A)!'
        if (pending.pointIds.length === 1) return 'Szögmérés: most kattints a szög csúcsára (B)!'
        return 'Szögmérés: végül kattints a második száron lévő pontra (C)!'
      case 'delete':
        return 'Törlés: kattints bármelyik pontra, szakaszra, körre vagy szögre a törléséhez.'
    }
  }, [pending, tool])

  // Live measurements summary for the bottom bar (segments & angles)
  const liveSegmentMeasures = useMemo(() => {
    return objects
      .filter((o): o is Extract<SandboxObject, { kind: 'segment' }> => o.kind === 'segment')
      .map((s) => {
        const a = resolved.points[s.p1]
        const b = resolved.points[s.p2]
        const p1Obj = objects.find((o) => o.id === s.p1)
        const p2Obj = objects.find((o) => o.id === s.p2)
        const l1 = p1Obj && 'label' in p1Obj ? p1Obj.label : '?'
        const l2 = p2Obj && 'label' in p2Obj ? p2Obj.label : '?'
        return a && b ? { id: s.id, label: `${l1}${l2}`, len: dist(a, b) * UNIT_SCALE } : null
      })
      .filter((x): x is { id: string; label: string; len: number } => x !== null)
  }, [objects, resolved.points])

  // Detect any golden ratio pair among constructed segments!
  const detectedGoldenPair = useMemo(() => {
    for (let i = 0; i < liveSegmentMeasures.length; i++) {
      for (let j = i + 1; j < liveSegmentMeasures.length; j++) {
        const a = liveSegmentMeasures[i]
        const b = liveSegmentMeasures[j]
        const big = Math.max(a.len, b.len)
        const small = Math.min(a.len, b.len)
        if (small < 0.2) continue
        const ratio = big / small
        if (Math.abs(ratio - 1.618034) < 0.015) {
          const bigLbl = a.len >= b.len ? a.label : b.label
          const smallLbl = a.len >= b.len ? b.label : a.label
          return `${bigLbl} / ${smallLbl} ≈ ${fmt(ratio, 3)} ≈ φ`
        }
      }
    }
    return null
  }, [liveSegmentMeasures])

  const tools: { id: SandboxTool; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'move', label: 'Mozgatás', icon: MousePointer2 },
    { id: 'point', label: 'Pont', icon: PlusCircle },
    { id: 'segment', label: 'Szakasz', icon: Minus },
    { id: 'line', label: 'Egyenes', icon: MoveDiagonal },
    { id: 'circle', label: 'Körző', icon: CircleIcon },
    { id: 'midpoint', label: 'Felezőpont', icon: Crosshair },
    { id: 'perp', label: 'Merőleges', icon: TriangleRight },
    { id: 'angle', label: 'Szög', icon: Ruler },
    { id: 'delete', label: 'Törlés', icon: Eraser },
  ]

  const currentPreset = SANDBOX_PRESETS.find((p) => p.id === activePresetId)
  const previewEnd = snapPreview
    ? snapPreview.kind === 'intersection'
      ? snapPreview.hit.pos
      : snapPreview.pos
    : cursor

  return (
    <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 lg:px-8 space-y-5 pb-16">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-bold text-amber-700 dark:text-amber-300 ring-1 ring-amber-500/30 mb-1.5">
            <Compass className="h-3.5 w-3.5" />
            Dinamikus körző-vonalzó műhely
          </div>
          <h1 className="font-serif-display text-2xl sm:text-3xl font-semibold tracking-tight">
            Szabad Szerkesztő Homokozó
          </h1>
          <p className={`mt-0.5 text-sm ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
            Szerkessz saját ábrákat élő metszéspont-illesztéssel, majd mozgasd a pontokat és figyeld, hogyan maradnak meg a geometriai kapcsolatok!
          </p>
        </div>

        {/* Presets / Challenges Pills (horizontally scrollable on mobile) */}
        <div className="flex flex-nowrap sm:flex-wrap gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {SANDBOX_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => loadPreset(preset.id)}
              className={`shrink-0 rounded-xl px-3 py-2 text-xs font-bold border transition-all ${
                activePresetId === preset.id
                  ? darkMode
                    ? 'border-amber-500/60 bg-amber-500/15 text-amber-300'
                    : 'border-amber-400 bg-amber-50 text-amber-900 shadow-xs'
                  : darkMode
                    ? 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700'
                    : 'border-stone-200 bg-white text-slate-700 hover:border-stone-300'
              }`}
            >
              {preset.name}
            </button>
          ))}
        </div>
      </header>

      {/* Main Sandbox Workbench Card (supports true Fullscreen mode!) */}
      <section
        className={`overflow-hidden ${
          isFullscreen
            ? `fixed inset-0 z-50 flex h-dvh w-screen flex-col ${
                darkMode ? 'bg-slate-950 text-slate-100' : 'bg-[#fcfbf8] text-slate-900'
              }`
            : `rounded-2xl sm:rounded-3xl border shadow-sm ${
                darkMode ? 'border-slate-800 bg-slate-900/90' : 'border-stone-200/95 bg-white shadow-stone-900/5'
              }`
        }`}
      >
        {/* Tool Ribbon (touch-friendly buttons + horizontal scroll on phones) */}
        <div
          className={`flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2 border-b px-3 py-2.5 shrink-0 ${
            darkMode ? 'border-slate-800 bg-slate-950/90' : 'border-stone-200/80 bg-[#f9f7f3]'
          }`}
        >
          {/* Drawing Tools */}
          <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 sm:pb-0">
            {tools.map(({ id, label, icon: Icon }) => {
              const active = tool === id
              const isDanger = id === 'delete'
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setTool(id)
                    setPending({ pointIds: [] })
                  }}
                  className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl px-3 py-2 min-h-[38px] text-xs font-bold transition-all ${
                    active
                      ? isDanger
                        ? 'bg-rose-600 text-white shadow-xs'
                        : 'bg-blue-600 text-white shadow-xs'
                      : darkMode
                        ? 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
                        : 'bg-white text-slate-700 ring-1 ring-stone-200 hover:bg-stone-100'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </button>
              )
            })}
          </div>

          {/* Undo / Redo / Clear / Expand / Export */}
          <div className="flex items-center justify-between sm:justify-end gap-1.5">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleUndo}
                disabled={history.length === 0}
                title="Visszavonás"
                aria-label="Visszavonás"
                className={`rounded-xl p-2 min-h-[36px] min-w-[36px] flex items-center justify-center disabled:opacity-35 ${
                  darkMode
                    ? 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                    : 'bg-white text-slate-700 ring-1 ring-stone-200 hover:bg-stone-100'
                }`}
              >
                <Undo2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={future.length === 0}
                title="Újra"
                aria-label="Újra"
                className={`rounded-xl p-2 min-h-[36px] min-w-[36px] flex items-center justify-center disabled:opacity-35 ${
                  darkMode
                    ? 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                    : 'bg-white text-slate-700 ring-1 ring-stone-200 hover:bg-stone-100'
                }`}
              >
                <Redo2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  commitObjects([])
                  setPending({ pointIds: [] })
                  setActivePresetId('blank')
                }}
                title="Rajzlap törlése"
                aria-label="Rajzlap törlése"
                className={`rounded-xl p-2 min-h-[36px] min-w-[36px] flex items-center justify-center ${
                  darkMode
                    ? 'bg-slate-800 text-rose-400 hover:bg-slate-700'
                    : 'bg-white text-rose-600 ring-1 ring-stone-200 hover:bg-rose-50'
                }`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleFullscreen}
                title={isFullscreen ? 'Vissza normál nézetbe (Esc)' : 'Teljes képernyős rajzlap'}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 min-h-[36px] text-xs font-bold transition-colors ${
                  isFullscreen
                    ? 'bg-amber-600 text-white hover:bg-amber-500 shadow-xs'
                    : darkMode
                      ? 'bg-blue-600/20 text-blue-300 ring-1 ring-blue-500/35 hover:bg-blue-600/30'
                      : 'bg-blue-600 text-white hover:bg-blue-500 shadow-xs'
                }`}
              >
                {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                <span>{isFullscreen ? 'Normál nézet' : 'Teljes képernyő'}</span>
              </button>
              <button
                type="button"
                onClick={handleExportSvg}
                title="Rajz mentése vektoros SVG fájlként"
                className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-2 min-h-[36px] text-xs font-bold ${
                  darkMode
                    ? 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
                    : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200 hover:bg-emerald-100'
                }`}
              >
                <Download className="h-3.5 w-3.5" />
                SVG
              </button>
              <button
                type="button"
                onClick={handleExportPdf}
                disabled={exportingPdf}
                title="Rajz exportálása nyomtatható A4 PDF fájlként"
                className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-2 min-h-[36px] text-xs font-bold disabled:opacity-50 ${
                  darkMode
                    ? 'bg-rose-500/20 text-rose-300 hover:bg-rose-500/30'
                    : 'bg-rose-50 text-rose-800 ring-1 ring-rose-200 hover:bg-rose-100'
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                {exportingPdf ? 'PDF...' : 'PDF'}
              </button>
            </div>
          </div>
        </div>

        {/* Secondary Style & View Options Strip */}
        <div
          className={`flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2 text-xs ${
            darkMode ? 'border-slate-800 bg-slate-900/60' : 'border-stone-100 bg-white'
          }`}
        >
          {/* Ink Color & Dashed */}
          <div className="flex flex-wrap items-center gap-2">
            <span className={darkMode ? 'text-slate-400 font-semibold' : 'text-slate-500 font-semibold'}>
              Szín:
            </span>
            <div className="flex items-center gap-1.5">
              {COLOR_SWATCHES.map((sw) => (
                <button
                  key={sw.id}
                  type="button"
                  onClick={() => setColor(sw.id)}
                  title={sw.label}
                  className={`h-5 w-5 rounded-full transition-transform ${sw.bg} ${
                    color === sw.id
                      ? 'scale-115 ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-slate-900'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setDashed((d) => !d)}
              className={`ml-1 rounded-lg px-2 py-1 font-semibold transition-colors ${
                dashed
                  ? darkMode
                    ? 'bg-violet-500/20 text-violet-300'
                    : 'bg-violet-100 text-violet-800'
                  : darkMode
                    ? 'bg-slate-800 text-slate-400'
                    : 'bg-stone-100 text-slate-600'
              }`}
            >
              {dashed ? '--- Szaggatott' : '─── Folytonos'}
            </button>
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowLengths((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 font-semibold ${
                showLengths
                  ? darkMode
                    ? 'bg-amber-500/20 text-amber-300'
                    : 'bg-amber-100 text-amber-800'
                  : darkMode
                    ? 'bg-slate-800 text-slate-500'
                    : 'bg-stone-100 text-slate-500'
              }`}
            >
              <Ruler className="h-3.5 w-3.5" />
              Hosszak
            </button>
            <button
              type="button"
              onClick={() => setShowLabels((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 font-semibold ${
                showLabels
                  ? darkMode
                    ? 'bg-blue-500/20 text-blue-300'
                    : 'bg-blue-100 text-blue-800'
                  : darkMode
                    ? 'bg-slate-800 text-slate-500'
                    : 'bg-stone-100 text-slate-500'
              }`}
            >
              <Tag className="h-3.5 w-3.5" />
              Betűk
            </button>
            <button
              type="button"
              onClick={() => setSnapGrid((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 font-semibold ${
                snapGrid
                  ? darkMode
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-emerald-100 text-emerald-800'
                  : darkMode
                    ? 'bg-slate-800 text-slate-500'
                    : 'bg-stone-100 text-slate-500'
              }`}
            >
              <Magnet className="h-3.5 w-3.5" />
              Rácsra igazítás
            </button>
            <button
              type="button"
              onClick={() => setShowGrid((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 font-semibold ${
                showGrid
                  ? darkMode
                    ? 'bg-slate-700 text-slate-200'
                    : 'bg-stone-200 text-slate-800'
                  : darkMode
                    ? 'bg-slate-800 text-slate-500'
                    : 'bg-stone-100 text-slate-500'
              }`}
            >
              <Grid3X3 className="h-3.5 w-3.5" />
              Rács
            </button>
          </div>
        </div>

        {/* Active Contextual Instruction Strip + Cancel Pending Button */}
        <div
          className={`flex flex-wrap items-center justify-between gap-2 border-b px-3.5 py-2 text-xs font-medium ${
            darkMode
              ? 'border-slate-800 bg-blue-500/10 text-blue-200'
              : 'border-blue-100 bg-blue-50/75 text-blue-900'
          }`}
        >
          <span className="leading-snug">{instructionText}</span>
          <div className="flex items-center gap-2">
            {(pending.pointIds.length > 0 || pending.refCurveId) && (
              <button
                type="button"
                onClick={() => setPending({ pointIds: [] })}
                className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-2.5 py-1 text-[11px] font-bold text-rose-700 dark:text-rose-300 hover:bg-rose-500/25"
              >
                <X className="h-3 w-3" />
                Mégse
              </button>
            )}
            {detectedGoldenPair && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-0.5 text-[11px] font-extrabold text-white shadow-xs">
                <Sparkles className="h-3 w-3" />
                Aranymetszés: {detectedGoldenPair}!
              </span>
            )}
          </div>
        </div>

        {/* Interactive SVG Canvas */}
        <div
          className={`relative w-full mx-auto ${
            isFullscreen
              ? 'flex-1 min-h-0'
              : 'min-h-[310px] sm:min-h-0 aspect-[4/3] sm:aspect-[780/470] max-h-[540px]'
          }`}
        >
          <svg
            ref={svgRef}
            viewBox={viewBoxStr}
            className={`w-full h-full select-none touch-none ${
              isPanning
                ? 'cursor-grabbing'
                : tool === 'move'
                  ? draggingId
                    ? 'cursor-grabbing'
                    : zoom > 1.01
                      ? 'cursor-grab'
                      : 'cursor-default'
                  : tool === 'delete'
                    ? 'cursor-not-allowed'
                    : 'cursor-crosshair'
            }`}
            style={{ backgroundColor: surfaceBg, touchAction: 'none' }}
            onPointerDown={handleSvgPointerDown}
            onPointerMove={handleSvgPointerMove}
            onPointerUp={handleSvgPointerUp}
            onPointerCancel={handleSvgPointerUp}
            onPointerLeave={() => {
              setCursor(null)
              setDraggingId(null)
              endPan()
            }}
            role="img"
            aria-label="Szabad geometriai szerkesztő tábla"
          >
            <defs>
              <pattern id="sb-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                <path d="M 24 0 L 0 0 0 24" fill="none" stroke={gridColor} strokeWidth="0.8" />
              </pattern>
              <pattern id="sb-grid-major" width="120" height="120" patternUnits="userSpaceOnUse">
                <rect width="120" height="120" fill="url(#sb-grid)" />
                <path d="M 120 0 L 0 0 0 120" fill="none" stroke={gridMajorColor} strokeWidth="1.1" />
              </pattern>
            </defs>

            {showGrid && (
              <rect
                x={-VIEW_W}
                y={-VIEW_H}
                width={VIEW_W * 3}
                height={VIEW_H * 3}
                fill="url(#sb-grid-major)"
              />
            )}

            {/* 1. Render Circles, Lines, PerpLines */}
            {objects.map((obj) => {
              const stroke = palette[obj.color]
              const isSelectedRef = pending.refCurveId === obj.id

              if (obj.kind === 'circle') {
                const c = resolved.curves[obj.id]
                if (!c || !c.center || !c.r) return null
                return (
                  <circle
                    key={obj.id}
                    cx={c.center.x}
                    cy={c.center.y}
                    r={c.r}
                    fill="none"
                    stroke={stroke}
                    strokeWidth={obj.dashed ? 1.8 : 2.2}
                    strokeDasharray={obj.dashed ? '6 5' : undefined}
                    strokeOpacity={obj.dashed ? 0.8 : 0.95}
                  />
                )
              }

              if (obj.kind === 'line' || obj.kind === 'perpLine') {
                const c = resolved.curves[obj.id]
                if (!c || !c.a || !c.b) return null
                const [s, e] = extendLineToBounds(c.a, c.b, VIEW_W, VIEW_H, false)
                return (
                  <line
                    key={obj.id}
                    x1={s.x}
                    y1={s.y}
                    x2={e.x}
                    y2={e.y}
                    stroke={isSelectedRef ? '#f59e0b' : stroke}
                    strokeWidth={isSelectedRef ? 3.5 : obj.dashed ? 1.7 : 2.1}
                    strokeDasharray={obj.dashed ? '7 5' : undefined}
                  />
                )
              }

              return null
            })}

            {/* 2. Render Segments */}
            {objects.map((obj) => {
              if (obj.kind !== 'segment') return null
              const c = resolved.curves[obj.id]
              if (!c || !c.a || !c.b) return null
              const stroke = pending.refCurveId === obj.id ? '#f59e0b' : palette[obj.color]
              const m = mid(c.a, c.b)
              const n = perpCCW(norm(sub(c.b, c.a)))
              const lblPos = add(m, scale(n, -17))
              const lenVal = fmt(dist(c.a, c.b) * UNIT_SCALE)
              return (
                <g key={obj.id}>
                  <line
                    x1={c.a.x}
                    y1={c.a.y}
                    x2={c.b.x}
                    y2={c.b.y}
                    stroke={stroke}
                    strokeWidth={pending.refCurveId === obj.id ? 4 : 2.8}
                    strokeDasharray={obj.dashed ? '6 5' : undefined}
                    strokeLinecap="round"
                  />
                  {showLengths && (
                    <g className="pointer-events-none">
                      <rect
                        x={lblPos.x - 22}
                        y={lblPos.y - 9}
                        width={44}
                        height={18}
                        rx={5}
                        fill={darkMode ? 'rgba(15, 23, 42, 0.86)' : 'rgba(252, 251, 248, 0.9)'}
                      />
                      <text
                        x={lblPos.x}
                        y={lblPos.y}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill={stroke}
                        fontSize="11.5"
                        fontWeight="700"
                        className="font-mono-num"
                      >
                        {lenVal}
                      </text>
                    </g>
                  )}
                </g>
              )
            })}

            {/* 3. Render Measured Angles */}
            {objects.map((obj) => {
              if (obj.kind !== 'angle') return null
              const ang = resolved.angles[obj.id]
              if (!ang) return null
              const col = palette[obj.color]
              const a1 = angleOf(ang.vertex, ang.p1)
              const a2 = angleOf(ang.vertex, ang.p2)
              let diff = a2 - a1
              while (diff > Math.PI) diff -= Math.PI * 2
              while (diff < -Math.PI) diff += Math.PI * 2
              const ccw = diff < 0
              const r = 30
              const fillD = buildArcPath(ang.vertex, r, a1, a2, ccw, true)
              const strokeD = buildArcPath(ang.vertex, r, a1, a2, ccw, false)
              const midA = a1 + diff / 2
              const lp = {
                x: ang.vertex.x + (r + 18) * Math.cos(midA),
                y: ang.vertex.y + (r + 18) * Math.sin(midA),
              }
              return (
                <g key={obj.id} className="pointer-events-none">
                  <path d={fillD} fill={`${col}24`} />
                  <path d={strokeD} fill="none" stroke={col} strokeWidth={1.9} />
                  <text
                    x={lp.x}
                    y={lp.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={col}
                    fontSize="12"
                    fontWeight="800"
                    className="font-mono-num"
                  >
                    {fmt(ang.deg, 1)}°
                  </text>
                </g>
              )
            })}

            {/* 4. Ghost Preview while constructing */}
            {previewEnd && pending.pointIds.length > 0 && (() => {
              const firstPt = resolved.points[pending.pointIds[0]]
              if (!firstPt) return null
              const previewStroke = palette[color]
              if (tool === 'segment') {
                return (
                  <line
                    x1={firstPt.x}
                    y1={firstPt.y}
                    x2={previewEnd.x}
                    y2={previewEnd.y}
                    stroke={previewStroke}
                    strokeWidth={2}
                    strokeDasharray="5 4"
                    opacity={0.7}
                  />
                )
              }
              if (tool === 'line') {
                const [s, e] = extendLineToBounds(firstPt, previewEnd, VIEW_W, VIEW_H, false)
                return (
                  <line
                    x1={s.x}
                    y1={s.y}
                    x2={e.x}
                    y2={e.y}
                    stroke={previewStroke}
                    strokeWidth={1.8}
                    strokeDasharray="5 4"
                    opacity={0.65}
                  />
                )
              }
              if (tool === 'circle') {
                const r = dist(firstPt, previewEnd)
                return (
                  <circle
                    cx={firstPt.x}
                    cy={firstPt.y}
                    r={Math.max(1, r)}
                    fill="none"
                    stroke={previewStroke}
                    strokeWidth={1.8}
                    strokeDasharray="5 4"
                    opacity={0.7}
                  />
                )
              }
              return null
            })()}

            {previewEnd && tool === 'perp' && pending.refCurveId && (() => {
              const ref = resolved.curves[pending.refCurveId]
              if (!ref || !ref.a || !ref.b) return null
              const dir = perpCCW(norm(sub(ref.b, ref.a)))
              const [s, e] = extendLineToBounds(previewEnd, add(previewEnd, scale(dir, 100)), VIEW_W, VIEW_H)
              return (
                <line
                  x1={s.x}
                  y1={s.y}
                  x2={e.x}
                  y2={e.y}
                  stroke={palette[color]}
                  strokeWidth={1.8}
                  strokeDasharray="5 4"
                  opacity={0.7}
                />
              )
            })()}

            {/* 5. Always-visible subtle golden targets on unclaimed intersections (makes touch tapping effortless!) */}
            {tool !== 'move' &&
              tool !== 'delete' &&
              resolved.intersections
                .filter((hit) => {
                  if (hit.pos.x < 5 || hit.pos.x > VIEW_W - 5 || hit.pos.y < 5 || hit.pos.y > VIEW_H - 5) {
                    return false
                  }
                  // Skip intersections already occupied by an existing point
                  return !Object.values(resolved.points).some((ep) => dist(ep, hit.pos) < 8)
                })
                .map((hit, idx) => (
                  <g key={`cand-${hit.obj1}-${hit.obj2}-${hit.index}-${idx}`} className="pointer-events-none">
                    <circle
                      cx={hit.pos.x}
                      cy={hit.pos.y}
                      r={6.5}
                      fill="rgba(245, 158, 11, 0.16)"
                      stroke="#f59e0b"
                      strokeWidth={1.4}
                      strokeDasharray="2.5 2"
                    />
                    <circle cx={hit.pos.x} cy={hit.pos.y} r={2.2} fill="#d97706" opacity={0.75} />
                  </g>
                ))}

            {/* 5b. Smart Snap Indicator (existing point or live intersection!) */}
            {snapPreview && snapPreview.kind === 'intersection' && (
              <g className="pointer-events-none">
                <circle
                  cx={snapPreview.hit.pos.x}
                  cy={snapPreview.hit.pos.y}
                  r={11}
                  fill="rgba(245, 158, 11, 0.24)"
                  stroke="#f59e0b"
                  strokeWidth={2.2}
                />
                <circle cx={snapPreview.hit.pos.x} cy={snapPreview.hit.pos.y} r={3.5} fill="#f59e0b" />
                <text
                  x={snapPreview.hit.pos.x}
                  y={snapPreview.hit.pos.y - 17}
                  textAnchor="middle"
                  fill="#d97706"
                  fontSize="11"
                  fontWeight="800"
                >
                  Metszéspont
                </text>
              </g>
            )}

            {snapPreview && snapPreview.kind === 'point' && (
              <circle
                cx={snapPreview.pos.x}
                cy={snapPreview.pos.y}
                r={13}
                fill="none"
                stroke="#2563eb"
                strokeWidth={2}
                className="pointer-events-none"
              />
            )}

            {/* 6. Render Points */}
            {objects.map((obj) => {
              if (obj.kind !== 'freePoint' && obj.kind !== 'midpoint' && obj.kind !== 'intersection') {
                return null
              }
              const p = resolved.points[obj.id]
              if (!p) return null
              const isFree = obj.kind === 'freePoint'
              const isPending = pending.pointIds.includes(obj.id)
              const isDraggingThis = draggingId === obj.id
              const col = palette[obj.color]
              return (
                <g key={obj.id} className={isFree && tool === 'move' ? 'cursor-grab' : undefined}>
                  {isDraggingThis && draggingPointerType === 'touch' && (
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={28}
                      fill={`${col}1c`}
                      stroke={col}
                      strokeWidth={2}
                      strokeDasharray="4 3"
                    />
                  )}
                  {isFree && tool === 'move' && (
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={12}
                      fill="none"
                      stroke={col}
                      strokeWidth={1.6}
                      opacity={0.42}
                    />
                  )}
                  {isPending && (
                    <circle cx={p.x} cy={p.y} r={13} fill="none" stroke="#f59e0b" strokeWidth={2.5} />
                  )}
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={isFree ? 6.5 : 5.2}
                    fill={isFree ? col : surfaceBg}
                    stroke={col}
                    strokeWidth={2.4}
                  />
                  {isFree && <circle cx={p.x} cy={p.y} r={2.1} fill="#ffffff" />}
                  {showLabels && (
                    <text
                      x={p.x}
                      y={p.y - 15}
                      textAnchor="middle"
                      fill={isFree ? col : darkMode ? '#f1f5f9' : '#181d26'}
                      fontSize="13.5"
                      fontWeight="800"
                      className="pointer-events-none"
                      style={{
                        paintOrder: 'stroke',
                        stroke: surfaceBg,
                        strokeWidth: 4,
                        strokeLinejoin: 'round',
                      }}
                    >
                      {obj.label}
                    </text>
                  )}
                </g>
              )
            })}
          </svg>

          {/* Zoom Controls HUD (Ctrl + wheel / pinch / buttons) */}
          <div
            className="absolute right-2.5 bottom-2.5 flex items-center gap-0.5 rounded-xl p-1 backdrop-blur-md bg-white/85 dark:bg-slate-900/85 ring-1 ring-stone-200 dark:ring-slate-700 shadow-xs text-[11px] font-bold"
            title="Nagyítás/kicsinyítés (Ctrl + egérgörgővel is működik)"
          >
            <button
              type="button"
              onClick={zoomOut}
              disabled={zoom <= MIN_ZOOM + 0.01}
              className="rounded-lg p-1.5 text-slate-700 dark:text-slate-200 hover:bg-stone-200/70 dark:hover:bg-slate-800 disabled:opacity-35"
              title="Kicsinyítés (Ctrl + görgő le)"
              aria-label="Kicsinyítés"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={resetZoom}
              className={`rounded-lg px-2 py-1 font-mono-num min-w-[44px] transition-colors ${
                isZoomModified
                  ? 'bg-blue-600/12 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300 hover:bg-blue-600/20'
                  : 'text-slate-700 dark:text-slate-200 hover:bg-stone-200/70 dark:hover:bg-slate-800'
              }`}
              title="Nagyítás visszaállítása 100%-ra (Ctrl + egérgörgő)"
              aria-label="Nagyítás visszaállítása"
            >
              {zoomPercent}%
            </button>
            <button
              type="button"
              onClick={zoomIn}
              disabled={zoom >= MAX_ZOOM - 0.01}
              className="rounded-lg p-1.5 text-slate-700 dark:text-slate-200 hover:bg-stone-200/70 dark:hover:bg-slate-800 disabled:opacity-35"
              title="Nagyítás (Ctrl + görgő fel)"
              aria-label="Nagyítás"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Footer Info & Live Measurements */}
        <div
          className={`border-t px-4 py-3 space-y-2.5 ${
            darkMode ? 'border-slate-800 bg-slate-950/55' : 'border-stone-200/80 bg-[#faf8f4]'
          }`}
        >
          {currentPreset && (
            <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
              <strong>{currentPreset.name}:</strong> {currentPreset.description}
            </p>
          )}

          {liveSegmentMeasures.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Szakaszok:
              </span>
              {liveSegmentMeasures.map((m) => (
                <span
                  key={m.id}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-mono-num font-bold ${
                    darkMode
                      ? 'border-slate-800 bg-slate-900 text-slate-200'
                      : 'border-stone-200 bg-white text-slate-800'
                  }`}
                >
                  {m.label} = {fmt(m.len)}
                </span>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
