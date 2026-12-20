import { useId, type ReactNode, type Ref } from 'react'
import { fnPath, makeScale, PAD, squareHeight, type Scale } from '../lib/scale'

type GraphProps = {
  xMin: number
  xMax: number
  yMin: number
  yMax: number
  /** the height follows from the width, so every grid box is square */
  width?: number
  /** grid spacing */
  xStep?: number
  yStep?: number
  /** label every Nth grid line */
  xLabelEvery?: number
  yLabelEvery?: number
  xLabel?: string
  yLabel?: string
  formatX?: (v: number) => string
  formatY?: (v: number) => string
  svgRef?: Ref<SVGSVGElement>
  children: (s: Scale) => ReactNode
}

const fmt = (v: number) => {
  const r = Math.round(v * 100) / 100
  return r < 0 ? `−${Math.abs(r)}` : `${r}`
}

/** Coordinate plane with grid, axes and labels. Children draw using the scale. */
export function Graph({
  xMin,
  xMax,
  yMin,
  yMax,
  width = 560,
  xStep = 1,
  yStep = 1,
  xLabelEvery = 1,
  yLabelEvery = 1,
  xLabel,
  yLabel,
  formatX = fmt,
  formatY = fmt,
  svgRef,
  children,
}: GraphProps) {
  const id = 'clip' + useId().replace(/[^a-zA-Z0-9_-]/g, '')
  // square boxes: the height follows from the width and how many boxes there are each way
  const height = squareHeight(xMin, xMax, yMin, yMax, width, xStep, yStep)
  const pad = PAD
  const W = width - pad.l - pad.r
  const H = height - pad.t - pad.b
  const s = makeScale(xMin, xMax, yMin, yMax, width, height, `url(#${id})`, xStep, yStep)
  const { X, Y } = s

  const xs: number[] = []
  for (let v = Math.ceil(xMin / xStep) * xStep; v <= xMax + 1e-9; v += xStep) xs.push(Math.round(v * 1e6) / 1e6)
  const ys: number[] = []
  for (let v = Math.ceil(yMin / yStep) * yStep; v <= yMax + 1e-9; v += yStep) ys.push(Math.round(v * 1e6) / 1e6)
  const axisY = yMin <= 0 && yMax >= 0 ? Y(0) : Y(yMin)
  const axisX = xMin <= 0 && xMax >= 0 ? X(0) : X(xMin)

  return (
    <svg ref={svgRef} viewBox={`0 0 ${width} ${height}`} className="graph-svg">
      <clipPath id={id}>
        <rect x={pad.l} y={pad.t} width={W} height={H} />
      </clipPath>
      {xs.map((v, i) => (
        <g key={`x${v}`}>
          <line x1={X(v)} y1={pad.t} x2={X(v)} y2={pad.t + H} stroke="var(--color-line)" strokeOpacity={0.55} />
          {i % xLabelEvery === 0 && v !== 0 && (
            <text x={X(v)} y={Math.min(axisY + 16, pad.t + H + 16)} textAnchor="middle" fontSize={11} fill="var(--color-muted)">
              {formatX(v)}
            </text>
          )}
        </g>
      ))}
      {ys.map((v, i) => (
        <g key={`y${v}`}>
          <line x1={pad.l} y1={Y(v)} x2={pad.l + W} y2={Y(v)} stroke="var(--color-line)" strokeOpacity={0.55} />
          {i % yLabelEvery === 0 && v !== 0 && (
            <text x={Math.max(axisX - 6, pad.l - 6)} y={Y(v) + 4} textAnchor="end" fontSize={11} fill="var(--color-muted)">
              {formatY(v)}
            </text>
          )}
        </g>
      ))}
      <line x1={pad.l} y1={axisY} x2={pad.l + W} y2={axisY} stroke="var(--color-muted)" strokeWidth={1.2} />
      <line x1={axisX} y1={pad.t} x2={axisX} y2={pad.t + H} stroke="var(--color-muted)" strokeWidth={1.2} />
      {xLabel && (
        <text x={pad.l + W} y={height - 4} textAnchor="end" fontSize={12} fill="var(--color-muted)">
          {xLabel}
        </text>
      )}
      {yLabel && (
        <text x={pad.l + 4} y={pad.t + 12} fontSize={12} fill="var(--color-muted)">
          {yLabel}
        </text>
      )}
      {children(s)}
    </svg>
  )
}

export function Plot({
  f,
  s,
  color = 'var(--color-accent)',
  width = 3,
  dash,
  from,
  to,
  opacity = 1,
}: {
  f: (x: number) => number
  s: Scale
  color?: string
  width?: number
  dash?: string
  from?: number
  to?: number
  opacity?: number
}) {
  return (
    <path
      d={fnPath(f, s, from ?? s.xMin, to ?? s.xMax)}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeDasharray={dash}
      strokeLinecap="round"
      clipPath={s.clip}
      opacity={opacity}
    />
  )
}
