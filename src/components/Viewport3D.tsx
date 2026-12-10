import { Pause, Play, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { clamp } from '../engine/math2d'
import {
  dot3,
  faceNormal,
  norm3,
  projectPoint3D,
  rotateX,
  rotateY,
  vec3,
  type Camera3D,
} from '../engine/math3d'
import type {
  Camera3DConfig,
  ElementStyle,
  Scene3DElement,
  Vec3,
} from '../types/geometry'

interface Viewport3DProps {
  viewBox: { width: number; height: number }
  elements: Scene3DElement[]
  currentStep: number
  initialCamera?: Camera3DConfig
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
  primary: '#1d4ed8',
  gold: '#d97706',
  emerald: '#059669',
  violet: '#7c3aed',
  crimson: '#dc2626',
  construction: '#8b5cf6',
  muted: '#64748b',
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

const DEFAULT_CAM: Camera3DConfig = {
  yaw: 0.62,
  pitch: 0.42,
  distance: 14,
  scale: 46,
}

const LIGHT_DIR = norm3(vec3(0.45, 0.82, 0.65))

export function Viewport3D({
  viewBox,
  elements,
  currentStep,
  initialCamera = DEFAULT_CAM,
  showConstruction = true,
  showLabels = true,
  showGrid = true,
  darkMode = false,
  interactive = true,
  resetTrigger,
  svgRefExternal,
  className = '',
}: Viewport3DProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)
  const setSvgRefs = useCallback(
    (node: SVGSVGElement | null) => {
      svgRef.current = node
      if (svgRefExternal) svgRefExternal.current = node
    },
    [svgRefExternal]
  )

  const [yaw, setYaw] = useState(initialCamera.yaw)
  const [pitch, setPitch] = useState(initialCamera.pitch)
  const [zoom, setZoom] = useState(1)
  const [autoRotate, setAutoRotate] = useState(false)
  const dragState = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  })
  const [isDragging, setIsDragging] = useState(false)

  // Reset camera & zoom when lesson's initial camera changes or parent triggers reset
  useEffect(() => {
    setYaw(initialCamera.yaw)
    setPitch(initialCamera.pitch)
    setZoom(1)
    setAutoRotate(false)
  }, [initialCamera.yaw, initialCamera.pitch, resetTrigger])

  // Non-passive Ctrl+Wheel (and trackpad pinch) zoom for 3D viewport
  useEffect(() => {
    if (!interactive) return
    const svg = svgRef.current
    if (!svg) return
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      const delta = clamp(e.deltaY, -150, 150)
      const factor = Math.exp(-delta * 0.0028)
      setZoom((z) => clamp(z * factor, 0.45, 3.2))
    }
    svg.addEventListener('wheel', onWheel, { passive: false })
    return () => svg.removeEventListener('wheel', onWheel)
  }, [interactive])

  // Gentle auto-orbit animation loop
  useEffect(() => {
    if (!autoRotate || !interactive) return
    let rafId = 0
    let lastTime = performance.now()
    const tick = (now: number) => {
      const dt = (now - lastTime) / 1000
      lastTime = now
      setYaw((y) => y + dt * 0.52)
      rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [autoRotate, interactive])

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!interactive) return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    setAutoRotate(false)
    dragState.current = { active: true, lastX: e.clientX, lastY: e.clientY }
    setIsDragging(true)
  }

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragState.current.active) return
    e.preventDefault()
    const dx = e.clientX - dragState.current.lastX
    const dy = e.clientY - dragState.current.lastY
    dragState.current.lastX = e.clientX
    dragState.current.lastY = e.clientY
    setYaw((y) => y + dx * 0.011)
    setPitch((p) => clamp(p + dy * 0.011, -1.42, 1.42))
  }

  const handlePointerUp = () => {
    dragState.current.active = false
    setIsDragging(false)
  }

  const palette = darkMode ? DARK_COLORS : LIGHT_COLORS
  const surfaceBg = darkMode ? '#111827' : '#fcfbf8'
  const gridColor = darkMode ? 'rgba(148, 163, 184, 0.14)' : 'rgba(100, 116, 139, 0.17)'
  const inkColor = darkMode ? '#f1f5f9' : '#181d26'

  const camera: Camera3D = useMemo(
    () => ({
      yaw,
      pitch,
      distance: initialCamera.distance,
      scale: initialCamera.scale * zoom,
      center: { x: viewBox.width / 2, y: viewBox.height / 2 + 12 },
    }),
    [yaw, pitch, zoom, initialCamera.distance, initialCamera.scale, viewBox.width, viewBox.height]
  )

  const proj = useCallback((p: Vec3) => projectPoint3D(p, camera), [camera])

  // Subtle 3D ground plane grid on y = -2.2
  const groundGridLines = useMemo(() => {
    if (!showGrid) return []
    const yFloor = -2.35
    const lines: { a: Vec3; b: Vec3 }[] = []
    for (let i = -4; i <= 4; i++) {
      lines.push({ a: vec3(i, yFloor, -4), b: vec3(i, yFloor, 4) })
      lines.push({ a: vec3(-4, yFloor, i), b: vec3(4, yFloor, i) })
    }
    return lines
  }, [showGrid])

  // Painter's algorithm depth-sorted draw items
  const sortedItems = useMemo(() => {
    const visible = elements.filter((el) => {
      if (el.step > currentStep) return false
      if (!showConstruction && el.style === 'construction') return false
      return true
    })

    return visible
      .map((el) => {
        let depth = 0
        let priority = 0
        let shade = 0.85

        if (el.kind === 'face3d') {
          const pts2 = el.points.map(proj)
          depth = pts2.reduce((s, p) => s + p.depth, 0) / Math.max(1, pts2.length)
          // Transform points to camera space for soft directional Lambertian shading
          const camPts = el.points.map((p) => rotateX(rotateY(p, camera.yaw), camera.pitch))
          const n = faceNormal(camPts)
          shade = 0.7 + 0.35 * Math.abs(dot3(n, LIGHT_DIR))
          priority = 0
        } else if (el.kind === 'curve3d') {
          const pts2 = el.points.map(proj)
          depth = pts2.reduce((s, p) => s + p.depth, 0) / Math.max(1, pts2.length)
          priority = el.alwaysOnTop ? 20 : 2
        } else if (el.kind === 'segment3d') {
          const pa = proj(el.a)
          const pb = proj(el.b)
          depth = (pa.depth + pb.depth) / 2
          priority = el.alwaysOnTop ? 25 : 3
        } else if (el.kind === 'point3d') {
          depth = proj(el.p).depth
          priority = el.alwaysOnTop ? 30 : 5
        } else if (el.kind === 'text3d') {
          depth = proj(el.p).depth
          priority = 35
        }

        return { el, depth, priority, shade }
      })
      .sort((a, b) => {
        if (a.priority >= 20 || b.priority >= 20) {
          if (a.priority !== b.priority) return a.priority - b.priority
        }
        return a.depth - b.depth
      })
  }, [elements, currentStep, showConstruction, proj, camera.yaw, camera.pitch])

  return (
    <div className={`relative w-full h-full ${className}`}>
      <svg
        ref={setSvgRefs}
        viewBox={`0 0 ${viewBox.width} ${viewBox.height}`}
        className={`w-full h-full select-none touch-none ${
          interactive ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : ''
        }`}
        style={{ backgroundColor: surfaceBg, touchAction: interactive ? 'none' : 'auto' }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        role="img"
        aria-label="Interaktív 3D geometriai nézet"
      >
        {/* 3D Perspective Floor Grid */}
        {groundGridLines.map((ln, idx) => {
          const p1 = proj(ln.a)
          const p2 = proj(ln.b)
          return (
            <line
              key={`floor-${idx}`}
              x1={p1.x}
              y1={p1.y}
              x2={p2.x}
              y2={p2.y}
              stroke={gridColor}
              strokeWidth={1}
            />
          )
        })}

        {/* Depth-sorted 3D Geometry */}
        {sortedItems.map(({ el, shade }) => {
          const color = palette[el.style ?? 'primary']

          switch (el.kind) {
            case 'face3d': {
              const pts = el.points.map(proj)
              const str = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
              const baseOpacity = el.opacity ?? 0.28
              const litOpacity = clamp(baseOpacity * shade, 0.08, 0.85)
              return (
                <polygon
                  key={el.id}
                  points={str}
                  fill={el.fill ?? color}
                  fillOpacity={litOpacity}
                  stroke={el.stroke === false ? 'none' : color}
                  strokeWidth={1.6}
                  strokeLinejoin="round"
                />
              )
            }

            case 'curve3d': {
              if (el.points.length < 2) return null
              const pts = el.points.map(proj)
              const d =
                pts
                  .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
                  .join(' ') + (el.closed ? ' Z' : '')
              return (
                <path
                  key={el.id}
                  d={d}
                  fill={el.fill ?? 'none'}
                  stroke={color}
                  strokeWidth={el.width ?? 2.4}
                  strokeDasharray={el.dashed ? '6 4' : undefined}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              )
            }

            case 'segment3d': {
              const pa = proj(el.a)
              const pb = proj(el.b)
              const mx = (pa.x + pb.x) / 2
              const my = (pa.y + pb.y) / 2
              return (
                <g key={el.id}>
                  <line
                    x1={pa.x}
                    y1={pa.y}
                    x2={pb.x}
                    y2={pb.y}
                    stroke={color}
                    strokeWidth={el.width ?? (el.dashed ? 1.6 : 2.6)}
                    strokeDasharray={el.dashed ? '6 5' : undefined}
                    strokeLinecap="round"
                  />
                  {showLabels && el.label && (
                    <g className="pointer-events-none">
                      <rect
                        x={mx - (el.label.length * 4 + 7)}
                        y={my - 10}
                        width={el.label.length * 8 + 14}
                        height={20}
                        rx={6}
                        fill={darkMode ? 'rgba(15, 23, 42, 0.88)' : 'rgba(252, 251, 248, 0.92)'}
                      />
                      <text
                        x={mx}
                        y={my}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill={color}
                        fontSize="12"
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

            case 'point3d': {
              const p = proj(el.p)
              return (
                <g key={el.id}>
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={el.radius ?? 4.8}
                    fill={surfaceBg}
                    stroke={color}
                    strokeWidth={2.4}
                  />
                  {showLabels && el.label && (
                    <text
                      x={p.x + 12}
                      y={p.y - 12}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill={inkColor}
                      fontSize="13"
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

            case 'text3d': {
              if (!showLabels) return null
              const p = proj(el.p)
              return (
                <text
                  key={el.id}
                  x={p.x}
                  y={p.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={el.style ? color : inkColor}
                  fontSize={el.size ?? 13}
                  fontWeight="700"
                  className="pointer-events-none"
                  style={{
                    paintOrder: 'stroke',
                    stroke: surfaceBg,
                    strokeWidth: 4,
                    strokeLinejoin: 'round',
                  }}
                >
                  {el.text}
                </text>
              )
            }
          }
        })}
      </svg>

      {/* Interactive 3D Camera & Zoom Controls HUD (only when interactive) */}
      {interactive && (
        <div className="absolute right-2.5 bottom-2.5 flex flex-wrap items-center justify-end gap-1 rounded-xl p-1 backdrop-blur-md bg-white/85 dark:bg-slate-900/85 ring-1 ring-stone-200 dark:ring-slate-700 shadow-xs text-[11px] font-bold">
          <div
            className="flex items-center gap-0.5 pr-1 border-r border-stone-200 dark:border-slate-700"
            title="Nagyítás/kicsinyítés (Ctrl + egérgörgővel is működik)"
          >
            <button
              type="button"
              onClick={() => setZoom((z) => clamp(z / 1.25, 0.45, 3.2))}
              disabled={zoom <= 0.46}
              className="rounded-lg p-1 text-slate-700 dark:text-slate-200 hover:bg-stone-200/70 dark:hover:bg-slate-800 disabled:opacity-35"
              title="Kicsinyítés (Ctrl + görgő le)"
              aria-label="Kicsinyítés"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              className={`rounded-lg px-1.5 py-1 font-mono-num min-w-[40px] transition-colors ${
                Math.abs(zoom - 1) > 0.01
                  ? 'bg-blue-600/12 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300'
                  : 'text-slate-700 dark:text-slate-200 hover:bg-stone-200/70 dark:hover:bg-slate-800'
              }`}
              title="Nagyítás visszaállítása 100%-ra"
              aria-label="Nagyítás visszaállítása"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => clamp(z * 1.25, 0.45, 3.2))}
              disabled={zoom >= 3.19}
              className="rounded-lg p-1 text-slate-700 dark:text-slate-200 hover:bg-stone-200/70 dark:hover:bg-slate-800 disabled:opacity-35"
              title="Nagyítás (Ctrl + görgő fel)"
              aria-label="Nagyítás"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 transition-colors ${
              autoRotate
                ? 'bg-amber-500 text-white'
                : 'text-slate-700 dark:text-slate-200 hover:bg-stone-200/70 dark:hover:bg-slate-800'
            }`}
            title="Automatikus 3D forgatás"
          >
            {autoRotate ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            <span>Forgat</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setAutoRotate(false)
              setYaw(0)
              setPitch(0.08)
            }}
            className="rounded-lg px-2 py-1 text-slate-700 dark:text-slate-200 hover:bg-stone-200/70 dark:hover:bg-slate-800"
            title="Elölnézet"
          >
            Elöl
          </button>
          <button
            type="button"
            onClick={() => {
              setAutoRotate(false)
              setYaw(0.02)
              setPitch(1.38)
            }}
            className="rounded-lg px-2 py-1 text-slate-700 dark:text-slate-200 hover:bg-stone-200/70 dark:hover:bg-slate-800"
            title="Felülnézet"
          >
            Felül
          </button>
          <button
            type="button"
            onClick={() => {
              setAutoRotate(false)
              setYaw(initialCamera.yaw)
              setPitch(initialCamera.pitch)
              setZoom(1)
            }}
            className="rounded-lg p-1 text-slate-700 dark:text-slate-200 hover:bg-stone-200/70 dark:hover:bg-slate-800"
            title="3D kamera és nagyítás visszaállítása"
            aria-label="3D kamera visszaállítása"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  )
}
