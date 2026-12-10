import { ZoomIn, ZoomOut } from 'lucide-react'
import React, { useCallback, useRef, useState } from 'react'
import {
  add,
  angleOf,
  buildArcPath,
  extendLineToBounds,
  mid,
  norm,
  perpCCW,
  polygonCentroid,
  scale,
  sub,
} from '../geometry/math'
import { MAX_ZOOM, MIN_ZOOM, useCanvasZoom } from '../hooks/useCanvasZoom'
import type {
  ControlPointDef,
  ElementStyle,
  SceneElement,
  Vec2,
} from '../types/geometry'

interface GeometryCanvasProps {
  viewBox: { width: number; height: number }
  elements: SceneElement[]
  currentStep: number
  controlPoints: ControlPointDef[]
  points: Record<string, Vec2>
  onPointChange?: (id: string, nextPos: Vec2) => void
  showConstruction?: boolean
  showLabels?: boolean
  showGrid?: boolean
  darkMode?: boolean
  interactive?: boolean
  resetTrigger?: number
  svgRefExternal?: React.MutableRefObject<SVGSVGElement | null>
  className?: string
}

const LIGHT_COLORS: Record<ElementStyle, string> = {
  primary: '#1d4ed8', // Cobalt ink
  gold: '#d97706', // Golden ratio amber
  emerald: '#059669', // Verified result
  violet: '#7c3aed', // Secondary/highlight
  crimson: '#dc2626', // Control / right angle / key point
  construction: '#8b5cf6', // Compass arcs & construction lines
  muted: '#64748b', // Subtle reference
}

const DARK_COLORS: Record<ElementStyle, string> = {
  primary: '#60a5fa',
  gold: '#fbbf24',
  emerald: '#34d399',
  violet: '#a78bfa',
  crimson: '#f87171',
  construction: '#a78bfa',
  muted: '#94a3b8',
}

export function GeometryCanvas({
  viewBox,
  elements,
  currentStep,
  controlPoints,
  points,
  onPointChange,
  showConstruction = true,
  showLabels = true,
  showGrid = true,
  darkMode = false,
  interactive = true,
  resetTrigger,
  svgRefExternal,
  className = '',
}: GeometryCanvasProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)
  const setSvgRefs = useCallback(
    (node: SVGSVGElement | null) => {
      svgRef.current = node
      if (svgRefExternal) svgRefExternal.current = node
    },
    [svgRefExternal]
  )
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [draggingPointerType, setDraggingPointerType] = useState<string>('mouse')
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  const palette = darkMode ? DARK_COLORS : LIGHT_COLORS
  const inkColor = darkMode ? '#e2e8f0' : '#181d26'
  const surfaceBg = darkMode ? '#111827' : '#fcfbf8'
  const gridColor = darkMode ? 'rgba(148, 163, 184, 0.11)' : 'rgba(100, 116, 139, 0.13)'
  const gridMajorColor = darkMode ? 'rgba(148, 163, 184, 0.2)' : 'rgba(100, 116, 139, 0.22)'

  const clientToSvg = useCallback(
    (clientX: number, clientY: number): Vec2 => {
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
      const scaleX = viewBox.width / rect.width
      const scaleY = viewBox.height / rect.height
      return {
        x: (clientX - rect.left) * scaleX,
        y: (clientY - rect.top) * scaleY,
      }
    },
    [viewBox.height, viewBox.width]
  )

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
    baseWidth: viewBox.width,
    baseHeight: viewBox.height,
    interactive,
    svgRef,
    clientToSvg,
    resetTrigger,
  })

  const handleSvgPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!interactive) return
    if (e.button === 1 || zoom > 1.01) {
      e.preventDefault()
      e.currentTarget.setPointerCapture(e.pointerId)
      startPan(e.clientX, e.clientY)
    }
  }

  const handlePointerDown = (id: string) => (e: React.PointerEvent<SVGGElement>) => {
    if (!interactive || !onPointChange) return
    e.stopPropagation()
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    setDraggingPointerType(e.pointerType)
    setDraggingId(id)
  }

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (movePan(e.clientX, e.clientY)) {
      e.preventDefault()
      return
    }
    if (!draggingId || !onPointChange) return
    e.preventDefault()
    const raw = clientToSvg(e.clientX, e.clientY)
    const def = controlPoints.find((c) => c.id === draggingId)
    const constrained = def?.constrain ? def.constrain(raw, points) : raw
    onPointChange(draggingId, constrained)
  }

  const handlePointerUp = () => {
    setDraggingId(null)
    endPan()
  }

  const getColor = (style: ElementStyle = 'primary') => palette[style]

  // Visible elements up to currentStep
  const visibleElements = elements.filter((el) => {
    if (el.step > currentStep) return false
    if (!showConstruction && el.style === 'construction') return false
    return true
  })

  // Render layer ordering: polygons -> construction arcs/lines -> segments/circles -> angle marks -> points -> text
  const renderOrder = (el: SceneElement): number => {
    switch (el.kind) {
      case 'polygon':
        return 1
      case 'angleArc':
      case 'rightAngle':
        return 2
      case 'line':
      case 'circle':
      case 'arc':
        return el.style === 'construction' ? 3 : 4
      case 'segment':
        return el.style === 'construction' ? 3 : 5
      case 'text':
        return 6
      case 'point':
        return 7
    }
  }

  const ordered = [...visibleElements].sort((a, b) => renderOrder(a) - renderOrder(b))

  const patternId = `grid-${viewBox.width}-${viewBox.height}-${darkMode ? 'd' : 'l'}`
  const majorPatternId = `grid-major-${viewBox.width}-${viewBox.height}-${darkMode ? 'd' : 'l'}`

  return (
    <div className={`relative w-full h-full ${className}`}>
      <svg
        ref={setSvgRefs}
        viewBox={interactive ? viewBoxStr : `0 0 ${viewBox.width} ${viewBox.height}`}
        className={`w-full h-full select-none touch-none ${
          draggingId || isPanning ? 'cursor-grabbing' : interactive && zoom > 1.01 ? 'cursor-grab' : ''
        }`}
        style={{ backgroundColor: surfaceBg, touchAction: interactive ? 'none' : 'auto' }}
        onPointerDown={handleSvgPointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        role="img"
        aria-label="Interaktív geometriai ábra"
      >
      <defs>
        <pattern id={patternId} width="24" height="24" patternUnits="userSpaceOnUse">
          <path
            d="M 24 0 L 0 0 0 24"
            fill="none"
            stroke={gridColor}
            strokeWidth="0.8"
          />
        </pattern>
        <pattern id={majorPatternId} width="120" height="120" patternUnits="userSpaceOnUse">
          <rect width="120" height="120" fill={`url(#${patternId})`} />
          <path
            d="M 120 0 L 0 0 0 120"
            fill="none"
            stroke={gridMajorColor}
            strokeWidth="1.1"
          />
        </pattern>
        <filter id="geo-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {showGrid && (
        <rect
          x={-viewBox.width}
          y={-viewBox.height}
          width={viewBox.width * 3}
          height={viewBox.height * 3}
          fill={`url(#${majorPatternId})`}
        />
      )}

      {ordered.map((el) => {
        const isCurrent = el.step === currentStep && currentStep > 0
        const color = getColor(el.style)
        const isConstruction = el.style === 'construction'
        const animKey = `${el.id}-${isCurrent ? 'cur' : 'old'}`

        switch (el.kind) {
          case 'polygon': {
            const ptsStr = el.points.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ')
            const center = el.labelPos ?? polygonCentroid(el.points)
            return (
              <g key={animKey} className={isCurrent ? 'geo-animate-fade' : undefined}>
                <polygon
                  points={ptsStr}
                  fill={el.fill ?? (darkMode ? 'rgba(96, 165, 250, 0.12)' : 'rgba(37, 99, 235, 0.08)')}
                  stroke={color}
                  strokeWidth={el.width ?? 1.8}
                  strokeDasharray={el.dashed ? '6 5' : undefined}
                  strokeLinejoin="round"
                />
                {showLabels && el.label && (
                  <text
                    x={center.x}
                    y={center.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={color}
                    fontSize="13.5"
                    fontWeight="700"
                    className="font-mono-num pointer-events-none"
                  >
                    {el.label}
                  </text>
                )}
              </g>
            )
          }

          case 'line': {
            const [s, e] = extendLineToBounds(el.a, el.b, viewBox.width, viewBox.height, el.ray)
            return (
              <line
                key={animKey}
                x1={s.x}
                y1={s.y}
                x2={e.x}
                y2={e.y}
                stroke={color}
                strokeWidth={el.width ?? (isConstruction ? 1.4 : 1.8)}
                strokeDasharray={el.dashed || isConstruction ? '7 5' : undefined}
                strokeOpacity={isConstruction ? 0.65 : 0.85}
                className={isCurrent ? 'geo-animate-fade' : undefined}
              />
            )
          }

          case 'circle': {
            return (
              <circle
                key={animKey}
                cx={el.center.x}
                cy={el.center.y}
                r={Math.max(0.5, el.r)}
                fill={el.fill ?? 'none'}
                stroke={color}
                strokeWidth={el.width ?? (isConstruction ? 1.5 : 2.1)}
                strokeDasharray={el.dashed || isConstruction ? '6 5' : undefined}
                strokeOpacity={isConstruction ? 0.72 : 0.92}
                className={isCurrent && !el.dashed && !isConstruction ? 'geo-animate-stroke' : isCurrent ? 'geo-animate-fade' : undefined}
              />
            )
          }

          case 'arc': {
            const d = buildArcPath(
              el.center,
              Math.max(0.5, el.r),
              el.startAngle,
              el.endAngle,
              el.ccw,
              el.closed
            )
            return (
              <path
                key={animKey}
                d={d}
                fill={el.fill ?? 'none'}
                stroke={color}
                strokeWidth={el.width ?? (isConstruction ? 1.7 : 2.2)}
                strokeDasharray={el.dashed || isConstruction ? '6 4' : undefined}
                strokeLinecap="round"
                strokeOpacity={isConstruction ? 0.82 : 0.96}
                className={isCurrent && !el.dashed && !isConstruction ? 'geo-animate-stroke' : isCurrent ? 'geo-animate-fade' : undefined}
              />
            )
          }

          case 'segment': {
            const m = mid(el.a, el.b)
            const dir = norm(sub(el.b, el.a))
            const n = perpCCW(dir)
            const labelPos = el.labelOffset ? add(m, el.labelOffset) : add(m, scale(n, 16))
            const ticks = el.ticks ?? 0
            return (
              <g key={animKey}>
                <line
                  x1={el.a.x}
                  y1={el.a.y}
                  x2={el.b.x}
                  y2={el.b.y}
                  stroke={color}
                  strokeWidth={el.width ?? (isConstruction ? 1.5 : 2.6)}
                  strokeDasharray={el.dashed ? '6 5' : undefined}
                  strokeLinecap="round"
                  strokeOpacity={isConstruction ? 0.72 : 1}
                  className={isCurrent && !el.dashed ? 'geo-animate-stroke' : isCurrent ? 'geo-animate-fade' : undefined}
                />
                {ticks > 0 &&
                  Array.from({ length: ticks }).map((_, idx) => {
                    const offset = (idx - (ticks - 1) / 2) * 5.5
                    const center = add(m, scale(dir, offset))
                    const t1 = add(center, scale(n, 5.5))
                    const t2 = add(center, scale(n, -5.5))
                    return (
                      <line
                        key={idx}
                        x1={t1.x}
                        y1={t1.y}
                        x2={t2.x}
                        y2={t2.y}
                        stroke={color}
                        strokeWidth={1.7}
                        strokeLinecap="round"
                      />
                    )
                  })}
                {showLabels && el.label && (
                  <g className="pointer-events-none">
                    <rect
                      x={labelPos.x - (el.label.length * 4 + 7)}
                      y={labelPos.y - 10}
                      width={el.label.length * 8 + 14}
                      height={20}
                      rx={6}
                      fill={darkMode ? 'rgba(15, 23, 42, 0.86)' : 'rgba(252, 251, 248, 0.9)'}
                    />
                    <text
                      x={labelPos.x}
                      y={labelPos.y}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill={color}
                      fontSize="12.5"
                      fontWeight="700"
                      className="font-mono-num"
                    >
                      {el.label}
                    </text>
                  </g>
                )}
              </g>
            )
          }

          case 'rightAngle': {
            const sz = el.size ?? 14
            const u = norm(sub(el.p1, el.vertex))
            const v = norm(sub(el.p2, el.vertex))
            const c1 = add(el.vertex, scale(u, sz))
            const c2 = add(c1, scale(v, sz))
            const c3 = add(el.vertex, scale(v, sz))
            const dotPos = add(el.vertex, scale(add(u, v), sz * 0.5))
            return (
              <g key={animKey} className={isCurrent ? 'geo-animate-fade' : undefined}>
                <path
                  d={`M ${c1.x} ${c1.y} L ${c2.x} ${c2.y} L ${c3.x} ${c3.y}`}
                  fill="none"
                  stroke={color}
                  strokeWidth={1.7}
                  strokeLinejoin="miter"
                />
                <circle cx={dotPos.x} cy={dotPos.y} r={1.8} fill={color} />
              </g>
            )
          }

          case 'angleArc': {
            const r = el.r ?? 28
            const a1 = angleOf(el.vertex, el.p1)
            const a2 = angleOf(el.vertex, el.p2)
            let diff = a2 - a1
            while (diff > Math.PI) diff -= Math.PI * 2
            while (diff < -Math.PI) diff += Math.PI * 2
            const ccw = diff < 0
            const d = buildArcPath(el.vertex, r, a1, a2, ccw, true)
            const strokeD = buildArcPath(el.vertex, r, a1, a2, ccw, false)
            const midAngle = a1 + diff / 2
            const labelPos = {
              x: el.vertex.x + (r + 16) * Math.cos(midAngle),
              y: el.vertex.y + (r + 16) * Math.sin(midAngle),
            }
            return (
              <g key={animKey} className={isCurrent ? 'geo-animate-fade' : undefined}>
                <path
                  d={d}
                  fill={el.fill ?? `${color}22`}
                  stroke="none"
                />
                <path
                  d={strokeD}
                  fill="none"
                  stroke={color}
                  strokeWidth={1.8}
                />
                {showLabels && el.label && (
                  <text
                    x={labelPos.x}
                    y={labelPos.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={color}
                    fontSize="12.5"
                    fontWeight="700"
                    className="font-mono-num pointer-events-none"
                  >
                    {el.label}
                  </text>
                )}
              </g>
            )
          }

          case 'text': {
            if (!showLabels) return null
            return (
              <text
                key={animKey}
                x={el.p.x}
                y={el.p.y}
                textAnchor={el.align ?? 'middle'}
                dominantBaseline="central"
                fill={el.style ? color : inkColor}
                fontSize={el.size ?? 13}
                fontWeight="600"
                fontStyle={el.italic ? 'italic' : 'normal'}
                className="pointer-events-none"
              >
                {el.text}
              </text>
            )
          }

          case 'point': {
            const isDraggable = Boolean(el.draggableId && interactive && onPointChange)
            const isActive = draggingId === el.draggableId || hoveredId === el.draggableId
            const r = el.radius ?? (isDraggable ? 7 : 4.8)
            const labelOffset = el.labelOffset ?? { x: 0, y: -16 }
            return (
              <g
                key={el.id}
                className={isDraggable ? 'cursor-grab active:cursor-grabbing' : undefined}
                onPointerDown={el.draggableId ? handlePointerDown(el.draggableId) : undefined}
                onPointerEnter={() => el.draggableId && setHoveredId(el.draggableId)}
                onPointerLeave={() => el.draggableId && setHoveredId(null)}
              >
                {isDraggable && (
                  <>
                    {/* Generous finger-friendly hit target (≥44px on mobile screens) */}
                    <circle cx={el.p.x} cy={el.p.y} r={38} fill="transparent" />
                    {/* Active touch halo so fingertip never hides the point */}
                    {draggingId === el.draggableId && draggingPointerType === 'touch' && (
                      <circle
                        cx={el.p.x}
                        cy={el.p.y}
                        r={26}
                        fill={`${color}1c`}
                        stroke={color}
                        strokeWidth={2}
                        strokeDasharray="4 3"
                      />
                    )}
                    {/* Pulsing affordance ring */}
                    <circle
                      cx={el.p.x}
                      cy={el.p.y}
                      r={isActive ? 15 : 11.5}
                      fill="none"
                      stroke={color}
                      strokeWidth={2}
                      className={isActive ? undefined : 'geo-pulse-ring'}
                      opacity={isActive ? 0.7 : 0.42}
                    />
                  </>
                )}
                <circle
                  cx={el.p.x}
                  cy={el.p.y}
                  r={isActive ? r + 1.5 : r}
                  fill={isDraggable ? color : surfaceBg}
                  stroke={color}
                  strokeWidth={isDraggable ? 2.5 : 2.3}
                  className={isCurrent && !isDraggable ? 'geo-animate-point' : undefined}
                />
                {isDraggable && (
                  <circle cx={el.p.x} cy={el.p.y} r={2.3} fill="#ffffff" />
                )}
                {showLabels && el.label && (
                  <text
                    x={el.p.x + labelOffset.x}
                    y={el.p.y + labelOffset.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={isDraggable ? color : inkColor}
                    fontSize={isDraggable ? 14.5 : 13.5}
                    fontWeight="800"
                    className="pointer-events-none"
                    style={{
                      paintOrder: 'stroke',
                      stroke: surfaceBg,
                      strokeWidth: 4,
                      strokeLinejoin: 'round',
                    }}
                  >
                    {el.label}
                  </text>
                )}
              </g>
            )
          }
        }
      })}
      </svg>

      {/* Interactive Zoom Controls HUD (Ctrl + wheel / pinch / buttons) */}
      {interactive && (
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
      )}
    </div>
  )
}
