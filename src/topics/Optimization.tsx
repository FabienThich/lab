import { useRef, useState, type ReactNode } from 'react'
import { Plot } from '../components/Graph'
import { PT } from '../components/Plane'
import { ZoomGraph } from '../components/ZoomPlane'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, Button, C, Callout, Derivation, Eq, Frac, H, Handle, Hint, Readout, Row, Slider, Sqrt, Stage, Step } from '../components/ui'
import { useSvgDrag } from '../lib/hooks'
import { clamp, num, round, type Pt } from '../lib/math'

/* Colours: the inner shape's base / radius = side-a, height / cut x = side-b, area / volume = side-c,
   the outer shape = muted, tangent & slope = hi. */

type Line = { math: ReactNode; note?: ReactNode }
type Problem = {
  id: string
  label: string
  group: 'classic' | 'inscribed'
  qty: 'A' | 'V'
  unit: string
  variable: ReactNode
  xMax: number
  step: number
  xStep: number
  xLabelEvery: number
  f: (x: number) => number
  df: (x: number) => number
  best: number
  draw: (x: number) => { body: ReactNode; handle: Pt }
  fromPoint: (p: Pt) => number
  derivation: Line[]
  answer: ReactNode
}

const niceStep = (span: number) => {
  const raw = span / 8
  const p = 10 ** Math.floor(Math.log10(raw))
  return [1, 2, 5, 10].map((k) => k * p).find((s) => s >= raw)!
}
const OUT = { fill: 'none', stroke: 'var(--color-muted)', strokeWidth: 2.5 }
const IN = { fill: 'var(--color-side-c)', fillOpacity: 0.25, stroke: 'var(--color-side-c)', strokeWidth: 2.5 }
const lbl = (x: number, y: number, text: ReactNode, color: string, anchor: 'start' | 'middle' | 'end' = 'middle') => (
  <text x={x} y={y} textAnchor={anchor} fontSize={13} fontWeight={700} fill={color}>{text}</text>
)
const SA = 'var(--color-side-a)', SB = 'var(--color-side-b)'

/* ---------- Classic problems (need the sheet size L or fence length P) ---------- */
function boxProblem(L: number): Problem {
  const k = 200 / L, sx = 20, sy = 30
  const s = 170 / L, c = 0.866
  return {
    id: 'box', label: 'Open box from a sheet', group: 'classic', qty: 'V', unit: 'cm³',
    variable: 'corner cut x', xMax: L / 2, step: 0.25, xStep: 1, xLabelEvery: L > 18 ? 3 : 1,
    f: (x) => x * (L - 2 * x) ** 2,
    df: (x) => 12 * x * x - 8 * L * x + L * L,
    best: L / 6,
    fromPoint: (p) => (p.x - sx) / k,
    draw: (x) => {
      const b = L - 2 * x, h = x
      const iso = (X: number, Y: number, Z: number): Pt => ({ x: 420 + (X - Y) * c * s, y: 150 + (X + Y) * 0.5 * s - Z * s - 60 })
      const poly = (ps: [number, number, number][]) => ps.map(([X, Y, Z]) => { const p = iso(X, Y, Z); return `${p.x},${p.y}` }).join(' ')
      return {
        handle: { x: sx + x * k, y: sy + x * k },
        body: (
          <>
            <rect x={sx} y={sy} width={L * k} height={L * k} fill="var(--color-panel)" stroke="var(--color-muted)" strokeWidth={2} />
            {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => (
              <rect key={`${i}${j}`} x={sx + i * (L - x) * k} y={sy + j * (L - x) * k} width={x * k} height={x * k} fill="var(--color-hi)" fillOpacity={0.55} />
            ))}
            {x > 0 && <rect x={sx + x * k} y={sy + x * k} width={b * k} height={b * k} fill={SA} fillOpacity={0.15} stroke={SA} strokeDasharray="5 4" />}
            {lbl(sx + (L * k) / 2, sy + L * k + 20, `sheet: ${L} × ${L} cm`, 'var(--color-muted)')}
            {lbl(sx + (L * k) / 2, sy + (L * k) / 2 + 5, `L − 2x = ${num(b, 2)}`, SA)}
            <text x={270} y={140} textAnchor="middle" fontSize={24} fill="var(--color-muted)">→</text>
            {b > 0 && (
              <g strokeLinejoin="round">
                <polygon points={poly([[0, 0, 0], [0, b, 0], [0, b, h], [0, 0, h]])} fill={SB} fillOpacity={0.25} stroke={SB} />
                <polygon points={poly([[0, 0, 0], [b, 0, 0], [b, 0, h], [0, 0, h]])} fill={SB} fillOpacity={0.18} stroke={SB} />
                <polygon points={poly([[0, 0, 0], [b, 0, 0], [b, b, 0], [0, b, 0]])} fill={SA} fillOpacity={0.35} stroke={SA} />
                <polygon points={poly([[0, b, 0], [b, b, 0], [b, b, h], [0, b, h]])} fill={SB} fillOpacity={0.55} stroke={SB} strokeWidth={2} />
                <polygon points={poly([[b, 0, 0], [b, b, 0], [b, b, h], [b, 0, h]])} fill={SB} fillOpacity={0.7} stroke={SB} strokeWidth={2} />
              </g>
            )}
            {b > 0 && lbl(iso(b, 0, h / 2).x + 10, iso(b, 0, h / 2).y + 4, `x = ${num(x, 2)}`, SB, 'start')}
          </>
        ),
      }
    },
    derivation: [
      { math: <><C>V</C> = <B>x</B>(<A>L − 2x</A>)²</>, note: 'height x; the base is a square of side L − 2x' },
      { math: <><C>V</C> = 4x³ − 4Lx² + L²x</>, note: 'expand, so we can use the power rule' },
      { math: <><H>V′</H> = 12x² − 8Lx + L²</>, note: 'differentiate term by term' },
      { math: <>0 = (2x − L)(6x − L)</>, note: 'at the top of the hill the slope is 0; then factor' },
      { math: <>x = <Frac n="L" d={2} /> gives no base (V = 0), so x = <Frac n="L" d={6} /></>, note: 'check what each answer means' },
      { math: <>L = {L}: x = {L / 6} cm, V = {L / 6} × {(2 * L) / 3}² = <C>{round((2 * L ** 3) / 27, 1)} cm³</C></>, note: 'change L with the slider and watch this update' },
    ],
    answer: <>Cut <Frac n="L" d={6} /> from each corner.</>,
  }
}

function fenceProblem(P: number): Problem {
  const k = 300 / P, x0 = 130, y0 = 60
  return {
    id: 'fence', label: 'Fence along a river', group: 'classic', qty: 'A', unit: 'm²',
    variable: 'width x', xMax: P / 2, step: 1, xStep: 5, xLabelEvery: 2,
    f: (x) => x * (P - 2 * x),
    df: (x) => P - 4 * x,
    best: P / 4,
    fromPoint: (p) => (p.y - y0) / k,
    draw: (x) => {
      const len = P - 2 * x
      return {
        handle: { x: x0, y: y0 + x * k },
        body: (
          <>
            <rect x={0} y={20} width={560} height={40} fill={SA} fillOpacity={0.3} />
            {lbl(550, 45, 'river (no fence needed)', SA, 'end')}
            <rect x={x0} y={y0} width={len * k} height={x * k} fill="var(--color-side-c)" fillOpacity={0.25} />
            <polyline points={`${x0},${y0} ${x0},${y0 + x * k} ${x0 + len * k},${y0 + x * k} ${x0 + len * k},${y0}`} fill="none" stroke={SB} strokeWidth={4} />
            {lbl(x0 + len * k + 8, y0 + (x * k) / 2 + 4, 'x', SB, 'start')}
            {lbl(x0 + (len * k) / 2, y0 + x * k + 20, `P − 2x = ${num(len, 2)} m`, SA)}
          </>
        ),
      }
    },
    derivation: [
      { math: <><C>A</C> = <B>x</B>(<A>P − 2x</A>)</>, note: 'two sides of x use 2x of the fence; the rest is the long side' },
      { math: <><C>A</C> = Px − 2x², so <H>A′</H> = P − 4x</>, note: 'the power rule' },
      { math: <>0 = P − 4x → x = <Frac n="P" d={4} /></>, note: 'the long side is then P − 2x = half the fence' },
      { math: <>P = {P}: x = {P / 4} m, A = {P / 4} × {P / 2} = <C>{(P * P) / 8} m²</C></>, note: 'the best field is twice as long as it is wide' },
    ],
    answer: <>Width <Frac n="P" d={4} />, length <Frac n="P" d={2} />.</>,
  }
}

/* ---------- Inscribed problems (fixed sizes, so every answer is a friendly number) ---------- */
const semicircle: Problem = (() => {
  const k = 17, cx = 280, cy = 200, r = 10
  return {
    id: 'semicircle', label: 'Rectangle in a semicircle', group: 'inscribed', qty: 'A', unit: 'units²',
    variable: 'half-width x', xMax: r, step: 0.05, xStep: 1, xLabelEvery: 2,
    f: (x) => 2 * x * Math.sqrt(Math.max(0, r * r - x * x)),
    df: (x) => (2 * r * r - 4 * x * x) / Math.sqrt(Math.max(1e-9, r * r - x * x)),
    best: r / Math.SQRT2,
    fromPoint: (p) => (p.x - cx) / k,
    draw: (x) => {
      const h = Math.sqrt(r * r - x * x)
      return {
        handle: { x: cx + x * k, y: cy - h * k },
        body: (
          <>
            <path d={`M${cx - r * k},${cy} A${r * k},${r * k} 0 0 1 ${cx + r * k},${cy} Z`} {...OUT} />
            <rect x={cx - x * k} y={cy - h * k} width={2 * x * k} height={h * k} {...IN} />
            <line x1={cx} y1={cy} x2={cx + x * k} y2={cy - h * k} stroke="var(--color-muted)" strokeDasharray="4 4" />
            {lbl(cx + (x * k) / 2 - 8, cy - (h * k) / 2, 'r = 10', 'var(--color-muted)', 'end')}
            {lbl(cx + (x * k) / 2, cy + 18, `x = ${num(x, 2)}`, SA)}
            {lbl(cx + x * k + 8, cy - (h * k) / 2, `y = ${num(h, 2)}`, SB, 'start')}
          </>
        ),
      }
    },
    derivation: [
      { math: <>corner on the circle: <A>x</A>² + <B>y</B>² = 100, so <B>y</B> = <Sqrt>100 − x²</Sqrt></>, note: 'Pythagoras, with the radius as the hypotenuse' },
      { math: <><C>A</C> = 2<A>x</A> · <Sqrt>100 − x²</Sqrt></>, note: 'width 2x, height y' },
      { math: <><H>A′</H> = 2<Sqrt>100 − x²</Sqrt> − <Frac n="2x²" d={<Sqrt>100 − x²</Sqrt>} /> = <Frac n="200 − 4x²" d={<Sqrt>100 − x²</Sqrt>} /></>, note: 'product rule and chain rule, then a common denominator' },
      { math: <>0 = 200 − 4x² → x² = 50 → x = 5√2 ≈ 7.07</>, note: 'a fraction is 0 when its numerator is 0' },
      { math: <>y = <Sqrt>100 − 50</Sqrt> = 5√2, <C>A</C> = 2(5√2)(5√2) = <C>100</C></>, note: 'the rectangle is twice as wide as it is tall, and its area is r²' },
    ],
    answer: <>Half-width <Frac n="r" d="√2" />: area r².</>,
  }
})()

const circle: Problem = (() => {
  const k = 9.5, cx = 280, cy = 112, r = 10
  return {
    id: 'circle', label: 'Rectangle in a circle', group: 'inscribed', qty: 'A', unit: 'units²',
    variable: 'half-width x', xMax: r, step: 0.05, xStep: 1, xLabelEvery: 2,
    f: (x) => 4 * x * Math.sqrt(Math.max(0, r * r - x * x)),
    df: (x) => (4 * r * r - 8 * x * x) / Math.sqrt(Math.max(1e-9, r * r - x * x)),
    best: r / Math.SQRT2,
    fromPoint: (p) => (p.x - cx) / k,
    draw: (x) => {
      const h = Math.sqrt(r * r - x * x)
      return {
        handle: { x: cx + x * k, y: cy - h * k },
        body: (
          <>
            <circle cx={cx} cy={cy} r={r * k} {...OUT} />
            <rect x={cx - x * k} y={cy - h * k} width={2 * x * k} height={2 * h * k} {...IN} />
            <line x1={cx - x * k} y1={cy + h * k} x2={cx + x * k} y2={cy - h * k} stroke="var(--color-muted)" strokeDasharray="4 4" />
            {lbl(cx, cy + h * k + 18, `2x = ${num(2 * x, 2)}`, SA)}
            {lbl(cx + x * k + 8, cy + 4, `2y = ${num(2 * h, 2)}`, SB, 'start')}
            {lbl(cx - 20, cy - 8, 'diagonal = 20', 'var(--color-muted)', 'end')}
          </>
        ),
      }
    },
    derivation: [
      { math: <>corner on the circle: <B>y</B> = <Sqrt>100 − x²</Sqrt></>, note: 'the diagonal is a diameter, 20' },
      { math: <><C>A</C> = (2<A>x</A>)(2<B>y</B>) = 4x<Sqrt>100 − x²</Sqrt></>, note: 'width 2x, height 2y' },
      { math: <><H>A′</H> = <Frac n="400 − 8x²" d={<Sqrt>100 − x²</Sqrt>} /></>, note: 'product rule and chain rule' },
      { math: <>0 = 400 − 8x² → x = 5√2, y = 5√2</>, note: 'x = y: the rectangle is a square!' },
      { math: <><C>A</C> = (10√2)² = <C>200</C></>, note: 'the best rectangle in a circle is a square, with area 2r²' },
    ],
    answer: <>It is a square, with area 2r².</>,
  }
})()

const triangle: Problem = (() => {
  const k = 15, ox = 140, oy = 200, b = 20, h = 12
  const top = (x: number) => h - (3 / 5) * x
  return {
    id: 'triangle', label: 'Rectangle in a triangle', group: 'inscribed', qty: 'A', unit: 'units²',
    variable: 'width x', xMax: b, step: 0.1, xStep: 1, xLabelEvery: 4,
    f: (x) => x * top(x),
    df: (x) => 12 - 1.2 * x,
    best: 10,
    fromPoint: (p) => (p.x - ox) / k,
    draw: (x) => ({
      handle: { x: ox + x * k, y: oy - top(x) * k },
      body: (
        <>
          <polygon points={`${ox},${oy} ${ox + b * k},${oy} ${ox},${oy - h * k}`} {...OUT} />
          <rect x={ox} y={oy - top(x) * k} width={x * k} height={top(x) * k} {...IN} />
          {lbl(ox + (b * k) / 2 + 40, oy - (h * k) / 2 - 10, 'base 20, height 12', 'var(--color-muted)', 'start')}
          {lbl(ox + (x * k) / 2, oy + 18, `x = ${num(x, 2)}`, SA)}
          {lbl(ox - 8, oy - (top(x) * k) / 2, `y = ${num(top(x), 2)}`, SB, 'end')}
        </>
      ),
    }),
    derivation: [
      { math: <>the slanted side has slope −<Frac n={12} d={20} /> = −<Frac n={3} d={5} />, so <B>y</B> = 12 − <Frac n={3} d={5} /><A>x</A></>, note: 'the corner sits on this line' },
      { math: <><C>A</C> = <A>x</A>(12 − <Frac n={3} d={5} />x) = 12x − <Frac n={3} d={5} />x²</>, note: 'width times height' },
      { math: <><H>A′</H> = 12 − <Frac n={6} d={5} />x</>, note: 'power rule' },
      { math: <>0 = 12 − <Frac n={6} d={5} />x → x = 10, y = 6</>, note: 'half the base and half the height' },
      { math: <><C>A</C> = 10 × 6 = <C>60</C></>, note: 'exactly half the triangle’s area (120)' },
    ],
    answer: <>Half the base by half the height: half the triangle.</>,
  }
})()

const parabola: Problem = (() => {
  const kx = 48, ky = 14, cx = 280, cy = 200, c = 12, half = Math.sqrt(c)
  const g = (x: number) => c - x * x
  const curve = Array.from({ length: 61 }, (_, i) => {
    const x = -half + (2 * half * i) / 60
    return `${i ? 'L' : 'M'}${cx + x * kx},${cy - g(x) * ky}`
  }).join(' ')
  return {
    id: 'parabola', label: 'Rectangle under a parabola', group: 'inscribed', qty: 'A', unit: 'units²',
    variable: 'half-width x', xMax: half, step: 0.02, xStep: 0.5, xLabelEvery: 2,
    f: (x) => 2 * x * g(x),
    df: (x) => 24 - 6 * x * x,
    best: 2,
    fromPoint: (p) => (p.x - cx) / kx,
    draw: (x) => ({
      handle: { x: cx + x * kx, y: cy - g(x) * ky },
      body: (
        <>
          <line x1={cx - half * kx - 20} y1={cy} x2={cx + half * kx + 20} y2={cy} stroke="var(--color-muted)" />
          <path d={curve} {...OUT} />
          <rect x={cx - x * kx} y={cy - g(x) * ky} width={2 * x * kx} height={g(x) * ky} {...IN} />
          {lbl(cx + half * kx * 0.75 + 12, cy - 120, 'y = 12 − x²', 'var(--color-muted)', 'start')}
          {lbl(cx + (x * kx) / 2, cy + 18, `x = ${num(x, 2)}`, SA)}
          {lbl(cx + x * kx + 8, cy - (g(x) * ky) / 2, `y = ${num(g(x), 2)}`, SB, 'start')}
        </>
      ),
    }),
    derivation: [
      { math: <>corner on the curve: <B>y</B> = 12 − <A>x</A>²</>, note: 'the top corners touch the parabola' },
      { math: <><C>A</C> = 2<A>x</A>(12 − x²) = 24x − 2x³</>, note: 'width 2x, height y' },
      { math: <><H>A′</H> = 24 − 6x²</>, note: 'power rule' },
      { math: <>0 = 24 − 6x² → x² = 4 → x = 2</>, note: 'x = −2 is outside the domain' },
      { math: <>y = 12 − 4 = 8, <C>A</C> = 4 × 8 = <C>32</C></>, note: 'width 4, height 8' },
    ],
    answer: <>x = 2: a 4 by 8 rectangle.</>,
  }
})()

const cone: Problem = (() => {
  const k = 14.5, cx = 280, base = 205, R = 6, Hh = 12
  const hgt = (x: number) => Hh - 2 * x
  return {
    id: 'cone', label: 'Cylinder in a cone', group: 'inscribed', qty: 'V', unit: 'units³',
    variable: 'cylinder radius x', xMax: R, step: 0.02, xStep: 1, xLabelEvery: 1,
    f: (x) => Math.PI * x * x * hgt(x),
    df: (x) => Math.PI * (24 * x - 6 * x * x),
    best: 4,
    fromPoint: (p) => (p.x - cx) / k,
    draw: (x) => {
      const top = base - hgt(x) * k
      return {
        handle: { x: cx + x * k, y: top },
        body: (
          <>
            <ellipse cx={cx} cy={base} rx={R * k} ry={R * k * 0.22} {...OUT} />
            <polyline points={`${cx - R * k},${base} ${cx},${base - Hh * k} ${cx + R * k},${base}`} {...OUT} />
            <rect x={cx - x * k} y={top} width={2 * x * k} height={hgt(x) * k} fill="var(--color-side-c)" fillOpacity={0.25} />
            <ellipse cx={cx} cy={base} rx={x * k} ry={x * k * 0.22} {...IN} fillOpacity={0} />
            <ellipse cx={cx} cy={top} rx={x * k} ry={x * k * 0.22} {...IN} />
            <line x1={cx - x * k} y1={top} x2={cx - x * k} y2={base} stroke="var(--color-side-c)" strokeWidth={2.5} />
            <line x1={cx + x * k} y1={top} x2={cx + x * k} y2={base} stroke="var(--color-side-c)" strokeWidth={2.5} />
            {lbl(cx + R * k + 10, base - 70, 'cone: r = 6, h = 12', 'var(--color-muted)', 'start')}
            <line x1={cx} y1={base} x2={cx + x * k} y2={base} stroke={SA} strokeWidth={2.5} />
            {lbl(cx + (x * k) / 2, base - 6, `x = ${num(x, 2)}`, SA)}
            {lbl(cx - x * k - 8, (top + base) / 2, `h = ${num(hgt(x), 2)}`, SB, 'end')}
          </>
        ),
      }
    },
    derivation: [
      { math: <>similar triangles: <Frac n={<B>h</B>} d={<>6 − <A>x</A></>} /> = <Frac n={12} d={6} />, so <B>h</B> = 12 − 2<A>x</A></>, note: 'the small triangle above the cylinder’s edge has the same shape as the cone’s side' },
      { math: <><C>V</C> = π<A>x</A>²(12 − 2x) = π(12x² − 2x³)</>, note: 'cylinder volume is πr²h' },
      { math: <><H>V′</H> = π(24x − 6x²) = 6πx(4 − x)</>, note: 'power rule, then factor' },
      { math: <>x = 0 (no cylinder) or x = 4</>, note: 'two-thirds of the cone’s radius' },
      { math: <>h = 12 − 8 = 4, <C>V</C> = π(4²)(4) = 64π ≈ <C>201.1</C></>, note: 'the best cylinder is one-third of the cone’s height' },
    ],
    answer: <>Radius <Frac n={2} d={3} /> of the cone’s, height <Frac n={1} d={3} />.</>,
  }
})()

const sphere: Problem = (() => {
  const k = 15.5, cx = 280, cy = 110, R = 6
  const rad = (y: number) => Math.sqrt(Math.max(0, R * R - y * y))
  return {
    id: 'sphere', label: 'Cylinder in a sphere', group: 'inscribed', qty: 'V', unit: 'units³',
    variable: 'half-height y', xMax: R, step: 0.02, xStep: 1, xLabelEvery: 1,
    f: (y) => 2 * Math.PI * y * (R * R - y * y),
    df: (y) => 2 * Math.PI * (36 - 3 * y * y),
    best: Math.sqrt(12),
    fromPoint: (p) => (cy - p.y) / k,
    draw: (y) => {
      const r = rad(y)
      return {
        handle: { x: cx + r * k, y: cy - y * k },
        body: (
          <>
            <circle cx={cx} cy={cy} r={R * k} {...OUT} />
            <ellipse cx={cx} cy={cy} rx={R * k} ry={R * k * 0.2} {...OUT} strokeDasharray="4 4" strokeWidth={1.5} />
            <rect x={cx - r * k} y={cy - y * k} width={2 * r * k} height={2 * y * k} fill="var(--color-side-c)" fillOpacity={0.25} />
            <ellipse cx={cx} cy={cy - y * k} rx={r * k} ry={r * k * 0.2} {...IN} />
            <ellipse cx={cx} cy={cy + y * k} rx={r * k} ry={r * k * 0.2} {...IN} fillOpacity={0} />
            <line x1={cx - r * k} y1={cy - y * k} x2={cx - r * k} y2={cy + y * k} stroke="var(--color-side-c)" strokeWidth={2.5} />
            <line x1={cx + r * k} y1={cy - y * k} x2={cx + r * k} y2={cy + y * k} stroke="var(--color-side-c)" strokeWidth={2.5} />
            <line x1={cx} y1={cy} x2={cx + r * k} y2={cy - y * k} stroke="var(--color-muted)" strokeDasharray="4 4" />
            <line x1={cx} y1={cy} x2={cx} y2={cy - y * k} stroke={SB} strokeWidth={2.5} />
            {lbl(cx - 6, cy - (y * k) / 2, `y = ${num(y, 2)}`, SB, 'end')}
            {lbl(cx + R * k + 10, cy - 60, 'sphere: R = 6', 'var(--color-muted)', 'start')}
            {lbl(cx + (r * k) / 2, cy + 16, `r = ${num(r, 2)}`, SA)}
          </>
        ),
      }
    },
    derivation: [
      { math: <><A>r</A>² + <B>y</B>² = 36, so <A>r</A>² = 36 − y²</>, note: 'Pythagoras: centre to the rim of the cylinder is the sphere’s radius' },
      { math: <><C>V</C> = π<A>r</A>²(2<B>y</B>) = 2πy(36 − y²) = 2π(36y − y³)</>, note: 'the cylinder’s height is 2y' },
      { math: <><H>V′</H> = 2π(36 − 3y²)</>, note: 'power rule' },
      { math: <>0 = 36 − 3y² → y² = 12 → y = 2√3 ≈ 3.46</>, note: 'height 2y = 4√3 ≈ 6.93' },
      { math: <>r² = 36 − 12 = 24, <C>V</C> = π(24)(4√3) = 96√3π ≈ <C>522.4</C></>, note: 'here r = √2 × y: the cylinder is a bit wider than it is tall' },
    ],
    answer: <>Height <Frac n="2R" d="√3" />, radius <Sqrt><Frac n={2} d={3} /></Sqrt> R.</>,
  }
})()

function Picture({ prob, x, setX }: { prob: Problem; x: number; setX: (v: number) => void }) {
  const svg = useRef<SVGSVGElement>(null)
  const onDown = useSvgDrag(svg, (p) => setX(clamp(round(prob.fromPoint(p) / prob.step) * prob.step, 0, prob.xMax)))
  const { body, handle } = prob.draw(x)
  return (
    <svg ref={svg} viewBox="0 0 560 250" className="touch-none select-none">
      {body}
      <Handle x={handle.x} y={handle.y} color="var(--color-hi)" onPointerDown={onDown} />
    </svg>
  )
}

export function Optimization() {
  const [id, setId] = useState('box')
  const [L, setL] = useState(30)
  const [P, setP] = useState(100)
  const [x, setX] = useState(2)

  const problems = [boxProblem(L), fenceProblem(P), semicircle, circle, triangle, parabola, cone, sphere]
  const prob = problems.find((p) => p.id === id)!
  const xx = Math.min(x, prob.xMax)
  const { f, df, best } = prob
  // y-axis: about 8 square boxes of a friendly size, ending on a whole box
  const yStepNice = niceStep(f(best) * 1.15)
  const yTop = Math.ceil((f(best) * 1.15) / yStepNice) * yStepNice
  const m = df(xx)
  const atMax = Math.abs(xx - best) < prob.step * 1.5 + 1e-9
  const d = prob.xMax / 7

  const choose = (p: Problem) => {
    setId(p.id)
    setX(round((p.xMax * 0.25) / p.step) * p.step)
  }
  const chip = (p: Problem) => (
    <button
      key={p.id}
      onClick={() => choose(p)}
      className={`cursor-pointer rounded-full border px-3 py-1 text-sm ${p.id === id ? 'border-accent bg-accent/15 font-semibold text-accent' : 'border-line text-muted hover:text-ink'}`}
    >
      {p.label}
    </button>
  )

  return (
    <TopicPage slug="optimization">
      <Step kind="hook" title="The biggest box, the biggest field, the biggest shape that fits">
        <p>
          Cut squares from the corners of a sheet and fold up a box. Cut tiny corners and the box is flat; cut huge ones and there's no bottom left.
          Somewhere in between is the <C>biggest possible box</C>. The same question hides in every shape that fits inside another shape: the biggest
          rectangle in a circle, the biggest can inside a cone. Calculus finds the answer exactly, and the clue is in the slope.
        </p>
      </Step>

      <Step kind="play" title="Find the top of the hill">
        <Stage
          visual={
            <div>
              <Picture prob={prob} x={xx} setX={setX} />
              <div className="border-t border-line">
                <ZoomGraph
                  xMin={0}
                  xMax={prob.xMax}
                  yMin={0}
                  yMax={yTop}
                  xStep={prob.xStep}
                  xLabelEvery={prob.xLabelEvery}
                  yStep={yStepNice}
                  xLabel={prob.id === 'sphere' ? 'y' : 'x'}
                  yLabel={prob.qty}
                >
                  {(s) => (
                    <>
                      <Plot s={s} f={f} color="var(--color-side-c)" />
                      <Plot s={s} f={(t) => f(xx) + m * (t - xx)} from={Math.max(0, xx - d)} to={Math.min(prob.xMax, xx + d)} color="var(--color-hi)" />
                      <line x1={s.X(xx)} y1={s.Y(0)} x2={s.X(xx)} y2={s.Y(f(xx))} stroke="var(--color-side-b)" strokeDasharray="4 4" />
                      <circle cx={s.X(xx)} cy={s.Y(f(xx))} r={PT} fill={atMax ? 'var(--color-hi)' : 'var(--color-side-c)'} stroke="var(--color-page)" strokeWidth={2} />
                    </>
                  )}
                </ZoomGraph>
              </div>
            </div>
          }
        >
          <div>
            <div className="mb-1.5 text-xs font-bold tracking-wider text-muted uppercase">Classic</div>
            <div className="flex flex-wrap gap-1.5">{problems.filter((p) => p.group === 'classic').map(chip)}</div>
            <div className="mt-3 mb-1.5 text-xs font-bold tracking-wider text-muted uppercase">One shape inside another</div>
            <div className="flex flex-wrap gap-1.5">{problems.filter((p) => p.group === 'inscribed').map(chip)}</div>
          </div>
          {id === 'box' && <Slider label="sheet side L" value={L} min={12} max={36} step={6} onChange={(v) => { setL(v); setX(Math.min(xx, v / 2)) }} display={`${L} cm`} />}
          {id === 'fence' && <Slider label="fence available P" value={P} min={40} max={120} step={10} onChange={(v) => { setP(v); setX(Math.min(xx, v / 2)) }} display={`${P} m`} />}
          <Slider label={<B>{prob.variable}</B>} value={xx} min={0} max={prob.xMax} step={prob.step} onChange={setX} display={num(xx, 2)} color="var(--color-side-b)" />
          <Readout>
            <Row label={<C>{prob.qty === 'A' ? 'area' : 'volume'}</C>} value={`${round(f(xx), 1)} ${prob.unit}`} />
            <Row label={<H>slope of the tangent</H>} value={num(m, 1)} />
            <Row label="the graph is…" value={atMax ? <H>flat: the maximum!</H> : m > 0 ? 'rising: go bigger' : 'falling: go smaller'} />
          </Readout>
          <Button variant="secondary" onClick={() => setX(best)}>Show me the best one</Button>
          <Hint>Drag the pink dot on the picture, or use the slider. Where the graph peaks, the pink tangent line is flat: its slope is 0.</Hint>
        </Stage>
      </Step>

      <Step kind="reveal" title={`Solve it: ${prob.label.toLowerCase()}`}>
        <Derivation key={prob.id + L + P} lines={prob.derivation} />
        <Callout>
          <strong>Answer:</strong> {prob.answer} Pick another problem above to see its solution here.
        </Callout>
        <Callout>
          The optimization recipe: <strong>1.</strong> write the quantity you want as a function of one variable (a picture plus Pythagoras or similar
          triangles usually does it). <strong>2.</strong> find its domain. <strong>3.</strong> solve <Eq>f′(x) = 0</Eq>. <strong>4.</strong> compare the
          critical points and the endpoints, and keep the one that makes sense.
        </Callout>
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            { q: 'At the maximum of a smooth function, the tangent line is…', choices: ['vertical', 'horizontal', 'steepest'], answer: 1, explain: 'The graph stops rising and starts falling, so the slope is 0 there.' },
            { q: 'A square sheet is 60 cm wide. What corner cut makes the biggest box?', choices: ['5 cm', '10 cm', '15 cm', '30 cm'], answer: 1, explain: <>x = <Frac n="L" d={6} /> = <Frac n={60} d={6} /> = 10 cm.</> },
            { q: 'What is the largest rectangle that fits inside a circle?', choices: ['A square', 'A rectangle twice as wide as tall', 'It depends on the circle'], answer: 0, explain: 'Setting A′ = 0 gives x = y: every side is equal.' },
            { q: 'What is the largest rectangle in a semicircle of radius 5?', choices: ['10', '25', '50', '12.5'], answer: 1, explain: 'The best rectangle has area r² = 5² = 25: width 5√2 ≈ 7.07 and height ≈ 3.54.', hint: 'On the page, radius 10 gave area 100.' },
            { q: 'A cone has radius 9. What radius should the biggest cylinder inside it have?', choices: ['3', '4.5', '6', '9'], answer: 2, explain: <><Frac n={2} d={3} /> of the cone’s radius: <Frac n={2} d={3} /> × 9 = 6.</> },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
