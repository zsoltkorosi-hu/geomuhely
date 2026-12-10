import { useCallback, useEffect, useRef, useState } from 'react'
import { clamp } from '../engine/math2d'
import type { Vec2 } from '../types/geometry'

export interface ZoomPanState {
  zoom: number
  panX: number
  panY: number
}

export const MIN_ZOOM = 0.5
export const MAX_ZOOM = 4.0

/**
 * Pure zoom-around-focal-point transformation for an SVG viewBox.
 * Preserves the exact SVG coordinate `focal` under the cursor while updating zoom and pan.
 */
export function computeZoomAroundPoint(
  state: ZoomPanState,
  nextZoomRaw: number,
  focal: Vec2,
  baseWidth: number,
  baseHeight: number
): ZoomPanState {
  const nextZoom = clamp(nextZoomRaw, MIN_ZOOM, MAX_ZOOM)
  const curW = baseWidth / state.zoom
  const curH = baseHeight / state.zoom
  const nextW = baseWidth / nextZoom
  const nextH = baseHeight / nextZoom

  const u = (focal.x - state.panX) / curW
  const v = (focal.y - state.panY) / curH

  let nextPanX = focal.x - u * nextW
  let nextPanY = focal.y - v * nextH

  // Keep pan within generous margins so the figure never gets lost offscreen
  const minPanX = -baseWidth * 0.75
  const maxPanX = baseWidth * 1.75 - nextW
  const minPanY = -baseHeight * 0.75
  const maxPanY = baseHeight * 1.75 - nextH
  nextPanX = clamp(nextPanX, Math.min(minPanX, maxPanX), Math.max(minPanX, maxPanX))
  nextPanY = clamp(nextPanY, Math.min(minPanY, maxPanY), Math.max(minPanY, maxPanY))

  return { zoom: nextZoom, panX: nextPanX, panY: nextPanY }
}

interface UseCanvasZoomOptions {
  baseWidth: number
  baseHeight: number
  interactive: boolean
  svgRef: React.MutableRefObject<SVGSVGElement | null>
  clientToSvg: (clientX: number, clientY: number) => Vec2
  resetTrigger?: number
}

export function useCanvasZoom({
  baseWidth,
  baseHeight,
  interactive,
  svgRef,
  clientToSvg,
  resetTrigger,
}: UseCanvasZoomOptions) {
  const [view, setView] = useState<ZoomPanState>({ zoom: 1, panX: 0, panY: 0 })
  const [isPanning, setIsPanning] = useState(false)
  const panDragRef = useRef<{
    active: boolean
    lastClientX: number
    lastClientY: number
  }>({ active: false, lastClientX: 0, lastClientY: 0 })

  const resetZoom = useCallback(() => {
    setView({ zoom: 1, panX: 0, panY: 0 })
  }, [])

  // Reset when base dimensions change or parent triggers reset
  useEffect(() => {
    setView({ zoom: 1, panX: 0, panY: 0 })
  }, [baseWidth, baseHeight, resetTrigger])

  const zoomBy = useCallback(
    (factor: number, focal?: Vec2) => {
      setView((prev) => {
        const curW = baseWidth / prev.zoom
        const curH = baseHeight / prev.zoom
        const target = focal ?? { x: prev.panX + curW / 2, y: prev.panY + curH / 2 }
        return computeZoomAroundPoint(prev, prev.zoom * factor, target, baseWidth, baseHeight)
      })
    },
    [baseWidth, baseHeight]
  )

  const zoomIn = useCallback(() => zoomBy(1.25), [zoomBy])
  const zoomOut = useCallback(() => zoomBy(1 / 1.25), [zoomBy])

  // Non-passive wheel listener so Ctrl+Wheel (and trackpad pinch) zooms the SVG instead of the browser page
  useEffect(() => {
    if (!interactive) return
    const svg = svgRef.current
    if (!svg) return

    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      const delta = clamp(e.deltaY, -150, 150)
      const factor = Math.exp(-delta * 0.0028)
      const focal = clientToSvg(e.clientX, e.clientY)
      zoomBy(factor, focal)
    }

    svg.addEventListener('wheel', onWheel, { passive: false })
    return () => svg.removeEventListener('wheel', onWheel)
  }, [interactive, svgRef, clientToSvg, zoomBy])

  const startPan = useCallback((clientX: number, clientY: number) => {
    panDragRef.current = { active: true, lastClientX: clientX, lastClientY: clientY }
    setIsPanning(true)
  }, [])

  const movePan = useCallback(
    (clientX: number, clientY: number): boolean => {
      if (!panDragRef.current.active) return false
      const prevPt = clientToSvg(panDragRef.current.lastClientX, panDragRef.current.lastClientY)
      const curPt = clientToSvg(clientX, clientY)
      panDragRef.current.lastClientX = clientX
      panDragRef.current.lastClientY = clientY

      const dx = prevPt.x - curPt.x
      const dy = prevPt.y - curPt.y
      setView((prev) => {
        const w = baseWidth / prev.zoom
        const h = baseHeight / prev.zoom
        const minPanX = -baseWidth * 0.75
        const maxPanX = baseWidth * 1.75 - w
        const minPanY = -baseHeight * 0.75
        const maxPanY = baseHeight * 1.75 - h
        return {
          ...prev,
          panX: clamp(prev.panX + dx, Math.min(minPanX, maxPanX), Math.max(minPanX, maxPanX)),
          panY: clamp(prev.panY + dy, Math.min(minPanY, maxPanY), Math.max(minPanY, maxPanY)),
        }
      })
      return true
    },
    [baseWidth, baseHeight, clientToSvg]
  )

  const endPan = useCallback(() => {
    if (panDragRef.current.active) {
      panDragRef.current.active = false
      setIsPanning(false)
    }
  }, [])

  const viewW = baseWidth / view.zoom
  const viewH = baseHeight / view.zoom
  const viewBoxStr = `${view.panX.toFixed(2)} ${view.panY.toFixed(2)} ${viewW.toFixed(2)} ${viewH.toFixed(2)}`
  const zoomPercent = Math.round(view.zoom * 100)
  const isModified = Math.abs(view.zoom - 1) > 0.01 || Math.abs(view.panX) > 1 || Math.abs(view.panY) > 1

  return {
    zoom: view.zoom,
    panX: view.panX,
    panY: view.panY,
    viewBoxStr,
    zoomPercent,
    isModified,
    isPanning,
    zoomIn,
    zoomOut,
    resetZoom,
    startPan,
    movePan,
    endPan,
  }
}
