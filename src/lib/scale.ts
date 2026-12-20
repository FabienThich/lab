// Math ↔ screen conversion for <Graph>, kept apart from the component for fast refresh.

export type Scale = {
  X: (x: number) => number
  Y: (y: number) => number
  /** screen → math */
  fromX: (px: number) => number
  fromY: (py: number) => number
  xMin: number
  xMax: number
  yMin: number
  yMax: number
  /** clip-path value that keeps drawings inside the plot area */
  clip: string
}

export const PAD = { l: 44, r: 16, t: 16, b: 34 }

/** The height that makes every grid box square: one box is xStep across and yStep up. */
export function squareHeight(xMin: number, xMax: number, yMin: number, yMax: number, width = 560, xStep = 1, yStep = 1) {
  const W = width - PAD.l - PAD.r
  const nx = (xMax - xMin) / xStep
  const ny = (yMax - yMin) / yStep
  return PAD.t + PAD.b + (W * ny) / nx
}

/** The math ↔ screen conversion a Graph with these bounds uses (handy for drag handlers). Square boxes by default. */
export function makeScale(xMin: number, xMax: number, yMin: number, yMax: number, width = 560, height?: number, clip = '', xStep = 1, yStep = 1) {
  height ??= squareHeight(xMin, xMax, yMin, yMax, width, xStep, yStep)
  const W = width - PAD.l - PAD.r
  const H = height - PAD.t - PAD.b
  return {
    X: (x: number) => PAD.l + ((x - xMin) / (xMax - xMin)) * W,
    Y: (y: number) => PAD.t + ((yMax - y) / (yMax - yMin)) * H,
    fromX: (px: number) => xMin + ((px - PAD.l) / W) * (xMax - xMin),
    fromY: (py: number) => yMax - ((py - PAD.t) / H) * (yMax - yMin),
    xMin,
    xMax,
    yMin,
    yMax,
    clip,
  } satisfies Scale
}

/** SVG path for y = f(x) across the plot; breaks the line at gaps and asymptotes. */
export function fnPath(f: (x: number) => number, s: Scale, from = s.xMin, to = s.xMax, samples = 400) {
  let d = ''
  let pen = false
  let prevY = 0
  const span = s.yMax - s.yMin
  for (let i = 0; i <= samples; i++) {
    const x = from + ((to - from) * i) / samples
    const y = f(x)
    if (!Number.isFinite(y) || Math.abs(y) > span * 50) {
      pen = false
      continue
    }
    if (pen && Math.abs(y - prevY) > span * 1.5) pen = false
    d += `${pen ? 'L' : 'M'}${s.X(x).toFixed(2)},${s.Y(y).toFixed(2)}`
    pen = true
    prevY = y
  }
  return d
}
