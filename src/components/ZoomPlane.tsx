import { useRef, useState, type ComponentProps, type PointerEvent, type ReactNode } from 'react'
import { PAD } from '../lib/scale'
import { Graph } from './Graph'
import { Plane } from './Plane'

/**
 * Graphs the student can explore, like an embedded graphing calculator: zoom out to see more, zoom in for detail, and
 * drag empty graph paper to move around (drag handles on the graph keep working: they claim the pointer first). The
 * number of boxes never changes; zooming changes what one box is worth, along a classroom ladder (1, 2, 5, 10, …), and
 * dragging moves by whole boxes, so the axes always sit on grid lines.
 * Children get the current window (xMin…yMax), so draw full-width lines from xMin to xMax, never fixed numbers, and
 * convert drag positions with the scale the children receive, not one made from the starting window.
 */

type Ladder = 'nice' | 'double'
const NICE = [1, 2, 5]
/** the k-th rung of the ladder through `base`: k = 0 is base itself, +1 is the next bigger step */
function rung(base: number, k: number, ladder: Ladder) {
  if (k === 0) return base
  if (ladder === 'double') return base * 2 ** k
  const e = Math.floor(Math.log10(base) + 1e-9)
  const m = base / 10 ** e
  // place base on the ladder (a base like 25 snaps to the rung below: 20)
  let idx = NICE.length - 1
  while (idx > 0 && NICE[idx] > m + 1e-9) idx--
  const pos = e * 3 + idx + k
  return Number((NICE[((pos % 3) + 3) % 3] * 10 ** Math.floor(pos / 3)).toPrecision(6))
}
const MIN_ZOOM = -2, MAX_ZOOM = 4

type Base = { xMin: number; xMax: number; yMin: number; yMax: number; xStep?: number; yStep?: number; xLadder?: Ladder }

/** The zoom + pan state, the window to draw, and the wrapper that adds the controls and the drag-to-move. */
function useZoom(b: Base, boxView: () => number) {
  const xLadder = b.xLadder ?? 'nice'
  const xStep0 = b.xStep ?? 1, yStep0 = b.yStep ?? 1
  const nx = Math.round((b.xMax - b.xMin) / xStep0), ny = Math.round((b.yMax - b.yMin) / yStep0)
  const [zoom, setZoom] = useState(0)
  const [pan, setPan] = useState({ x: 0, y: 0 }) // in boxes of the current step
  const xStep = rung(xStep0, zoom, xLadder), yStep = rung(yStep0, zoom, 'nice')
  const cx = (b.xMin + b.xMax) / 2, cy = (b.yMin + b.yMax) / 2
  // at the starting view (zoom 0, no pan) keep the page's own window exactly, even if it isn't centred on a grid line
  const xMin = zoom === 0 && !pan.x ? b.xMin : Math.round((cx - (nx * xStep) / 2) / xStep + pan.x) * xStep
  const yMin = zoom === 0 && !pan.y ? b.yMin : Math.round((cy - (ny * yStep) / 2) / yStep + pan.y) * yStep
  const win = { xMin, xMax: xMin + nx * xStep, yMin, yMax: yMin + ny * yStep, xStep, yStep }

  const wrap = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; y: number; pan: { x: number; y: number } } | null>(null)
  const boxPx = () => {
    const svg = wrap.current?.querySelector('svg')
    if (!svg) return 20
    return (boxView() * svg.getBoundingClientRect().width) / svg.viewBox.baseVal.width
  }
  const zoomTo = (z: number) => {
    // zoom about the middle of what is on screen now
    const k = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, z))
    const midX = (win.xMin + win.xMax) / 2, midY = (win.yMin + win.yMax) / 2
    const sx = rung(xStep0, k, xLadder), sy = rung(yStep0, k, 'nice')
    setPan({ x: Math.round((midX - cx) / sx), y: Math.round((midY - cy) / sy) })
    setZoom(k)
  }
  const btn = 'flex h-8 min-w-8 items-center justify-center rounded-md border border-line bg-panel px-2 text-base font-bold text-ink hover:bg-panel-2 disabled:opacity-40'

  const frame = (graph: ReactNode) => (
    <div>
      <div
        ref={wrap}
        className="cursor-grab touch-none active:cursor-grabbing"
        onPointerDown={(e: PointerEvent<HTMLDivElement>) => {
          if (e.defaultPrevented) return // a drag handle took this pointer
          drag.current = { x: e.clientX, y: e.clientY, pan }
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          const d = drag.current
          if (!d) return
          const bp = boxPx()
          const next = { x: d.pan.x - Math.round((e.clientX - d.x) / bp), y: d.pan.y + Math.round((e.clientY - d.y) / bp) }
          if (next.x !== pan.x || next.y !== pan.y) setPan(next)
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
      >
        {graph}
      </div>
      <div className="mt-1 flex items-center justify-end gap-1">
        <span className="mr-1 text-xs text-muted">drag the paper to move</span>
        <button type="button" className={btn} aria-label="Zoom out" disabled={zoom >= MAX_ZOOM} onClick={() => zoomTo(zoom + 1)}>−</button>
        <button type="button" className={btn} aria-label="Zoom in" disabled={zoom <= MIN_ZOOM} onClick={() => zoomTo(zoom - 1)}>+</button>
        <button type="button" className={btn + ' text-sm'} aria-label="Reset the view" disabled={zoom === 0 && !pan.x && !pan.y} onClick={() => (setZoom(0), setPan({ x: 0, y: 0 }))}>Reset</button>
      </div>
    </div>
  )
  return { win, frame, nx }
}

/** <Plane> with zoom and drag-to-move. Same props as Plane, plus xLadder ('double' for degree axes). */
export function ZoomPlane({ xLadder, ...p }: ComponentProps<typeof Plane> & { xLadder?: Ladder }) {
  const { win, frame } = useZoom({ ...p, xLadder }, () => p.box ?? 28)
  return frame(<Plane {...p} {...win} />)
}

/** <Graph> with zoom and drag-to-move. Same props as Graph. */
export function ZoomGraph(p: ComponentProps<typeof Graph>) {
  const { win, frame, nx } = useZoom(p, () => ((p.width ?? 560) - PAD.l - PAD.r) / nx)
  return frame(<Graph {...p} {...win} />)
}
