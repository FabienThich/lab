import { useId, useRef, type ReactNode, type RefObject } from 'react'

/**
 * Graph paper for function pages: square boxes, numbered axes, and helpers to plot in graph units.
 * Children get the coordinate mappers, so curves and points are written in math units, not pixels.
 */
export type PlaneApi = {
  X: (x: number) => number
  Y: (y: number) => number
  /** pixels → graph units (for dragging) */
  fromPx: (px: number, py: number) => { x: number; y: number }
  /** a polyline path of y = f(x) across the plane; breaks where f jumps (asymptotes) or is undefined */
  path: (f: (x: number) => number, from?: number, to?: number) => string
  svgRef: RefObject<SVGSVGElement | null>
  xMin: number
  xMax: number
  yMin: number
  yMax: number
  /** the radius for a point on this plane: the same size on screen on every graph (about 6 px), whatever its scale */
  pt: number
}

/** point radius in viewBox units for a 560-wide drawing (stages show graphs about 540 px wide) */
export const PT = 6

export function Plane({
  xMin,
  xMax,
  yMin,
  yMax,
  xStep = 1,
  yStep = 1,
  xLabelEvery = 1,
  yLabelEvery = 1,
  xLabel = (v: number) => (v < 0 ? `−${-v}` : `${v}`),
  yLabel = (v: number) => (v < 0 ? `−${-v}` : `${v}`),
  box = 28,
  text = 1,
  svgRef: outerRef,
  children,
}: {
  xMin: number
  xMax: number
  yMin: number
  yMax: number
  /** graph units per box across / up (the boxes are always drawn square) */
  xStep?: number
  yStep?: number
  xLabelEvery?: number
  yLabelEvery?: number
  xLabel?: (v: number) => string
  yLabel?: (v: number) => string
  /** box size in viewBox pixels */
  box?: number
  /** bigger scale numbers (1.4 = 40% bigger), for graphs that are also printed small */
  text?: number
  /** pass your own ref when the page drags things on the plane (useSvgDrag needs it) */
  svgRef?: RefObject<SVGSVGElement | null>
  children: (p: PlaneApi) => ReactNode
}) {
  const ownRef = useRef<SVGSVGElement>(null)
  // its own name: a worksheet also holds a hidden copy of each graph, and a shared name would clip everything away
  const clip = 'plane' + useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const svgRef = outerRef ?? ownRef
  const nx = Math.round((xMax - xMin) / xStep)
  const ny = Math.round((yMax - yMin) / yStep)
  // the left margin grows with the scale numbers below, so labels like "$150" are never cut off
  const L = Math.max(30, 40 * ((nx * box + 42) / 560)) * text, T = 10, R = 12, B = 26 * text
  const W = L + nx * box + R, H = T + ny * box + B
  // scale numbers: about 13px on screen whatever the grid's size (the SVG is stretched to a ~560px-wide stage), so a
  // small grid doesn't get giant numbers
  const k = W / 560
  const fs = 13 * k * text
  const X = (x: number) => L + ((x - xMin) / xStep) * box
  const Y = (y: number) => T + ((yMax - y) / yStep) * box
  const fromPx = (px: number, py: number) => ({ x: xMin + ((px - L) / box) * xStep, y: yMax - ((py - T) / box) * yStep })
  const path = (f: (x: number) => number, from = xMin, to = xMax) => {
    const N = 400
    let d = ''
    let pen = false
    let prev = NaN
    const lim = (yMax - yMin) * 4
    for (let i = 0; i <= N; i++) {
      const x = from + ((to - from) * i) / N
      const y = f(x)
      const bad = !Number.isFinite(y) || Math.abs(y) > lim + Math.abs(yMax) + Math.abs(yMin)
      // a sign flip with a huge jump means an asymptote: lift the pen
      const jump = pen && Number.isFinite(prev) && Math.abs(y - prev) > (yMax - yMin) * 1.5
      if (bad || jump) {
        pen = false
        prev = y
        if (bad) continue
      }
      const cy = Math.max(Y(yMax) - 60, Math.min(Y(yMin) + 60, Y(y)))
      d += `${pen ? 'L' : 'M'}${X(x).toFixed(1)},${cy.toFixed(1)}`
      pen = true
      prev = y
    }
    return d
  }
  const api: PlaneApi = { X, Y, fromPx, path, svgRef, xMin, xMax, yMin, yMax, pt: PT * k }
  const near = (v: number) => Math.abs(v - Math.round(v)) < 1e-9
  return (
    <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="graph-svg touch-none select-none">
      <defs>
        <clipPath id={clip}>
          <rect x={X(xMin)} y={Y(yMax)} width={nx * box} height={ny * box} />
        </clipPath>
      </defs>
      {Array.from({ length: nx + 1 }, (_, i) => (
        <line key={`v${i}`} x1={X(xMin + i * xStep)} x2={X(xMin + i * xStep)} y1={Y(yMax)} y2={Y(yMin)} stroke="var(--color-line)" strokeWidth={0.7} />
      ))}
      {Array.from({ length: ny + 1 }, (_, i) => (
        <line key={`h${i}`} x1={X(xMin)} x2={X(xMax)} y1={Y(yMin + i * yStep)} y2={Y(yMin + i * yStep)} stroke="var(--color-line)" strokeWidth={0.7} />
      ))}
      {yMin <= 0 && yMax >= 0 && <line x1={X(xMin)} x2={X(xMax)} y1={Y(0)} y2={Y(0)} stroke="var(--color-muted)" strokeWidth={1.2} />}
      {xMin <= 0 && xMax >= 0 && <line x1={X(0)} x2={X(0)} y1={Y(yMax)} y2={Y(yMin)} stroke="var(--color-muted)" strokeWidth={1.2} />}
      {Array.from({ length: ny + 1 }, (_, i) => yMin + i * yStep)
        .filter((y) => near(Math.round((y - yMin) / yStep)) && Math.round(y / yStep) % yLabelEvery === 0 && y !== 0)
        .map((y) => (
          <text key={`yl${i(y)}`} x={(xMin <= 0 && xMax >= 0 ? X(0) : X(xMin)) - 5 * k} y={Y(y) + fs * 0.35} textAnchor="end" fontSize={fs} fill="var(--color-muted)" paintOrder="stroke" stroke="var(--color-panel-2)" strokeWidth={3 * k}>
            {yLabel(round2(y))}
          </text>
        ))}
      {Array.from({ length: nx + 1 }, (_, k) => xMin + k * xStep)
        .filter((x) => Math.round(x / xStep) % xLabelEvery === 0 && Math.abs(x) > 1e-9)
        .map((x) => (
          <text key={`xl${i(x)}`} x={X(x)} y={(yMin <= 0 && yMax >= 0 ? Y(0) : Y(yMin)) + 4 * k + fs} textAnchor="middle" fontSize={fs} fill="var(--color-muted)" paintOrder="stroke" stroke="var(--color-panel-2)" strokeWidth={3 * k}>
            {xLabel(round2(x))}
          </text>
        ))}
      <g clipPath={`url(#${clip})`}>{children(api)}</g>
    </svg>
  )
}

const round2 = (v: number) => Math.round(v * 100) / 100
const i = (v: number) => Math.round(v * 1000)

