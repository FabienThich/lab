/* oxlint-disable react/only-export-components -- helpers and pictures shared by the Grade 9 lesson question files */
import type { ReactNode } from 'react'
import { Plane, type PlaneApi } from '../../components/Plane'
import { gcd } from '../../lib/math'
import type { Rng } from '../../lib/rng'
import type { Q } from '../common'
import { nm } from '../fmt'
import { Eqn, prob, q, terms, test } from '../kit'
import type { Kind, Problem, PStep } from '../types'

/**
 * Grade 9 lesson homework (MPM1D order: powers, equations, data, relations, lines, angles, measurement, optimization).
 * A type is a list of small generators, one for each skill in the lesson; its names are the `methods` a worksheet covers.
 */
/** null: these numbers don't work, so draw again (same skill) */
type Gen = (rng: Rng) => Problem | null
export const lesson = (id: string, label: string, group: string, gens: Record<string, Gen>, more: Partial<Kind> = {}): Kind => {
  const names = Object.keys(gens)
  return { id, label, group, methods: names, test: 'all', make: (rng) => { const m = rng.pick(names); for (;;) { const p = gens[m](rng); if (p) return { ...p, method: m } } }, ...more }
}
/** a question: `ok` is its own check of the math, worked out a second way */
export const Qn = (prompt: ReactNode, steps: PStep | PStep[], solution: [string | ReactNode, string?][], ok: boolean, pic?: ReactNode): Problem =>
  prob(prompt, Array.isArray(steps) ? steps : [steps], solution, test(ok, 'the answer fails its check'), pic ? { visual: () => pic } : {})
/** "Evaluate:" with the math on its own line (these share one instruction on paper) */
export const say = (words: string, eq: string, then?: string) => <>{words}<Eqn s={eq} />{then}</>

export function draw<X>(make: () => X, good: (x: X) => boolean): X {
  for (;;) { const x = make(); if (good(x)) return x }
}
export const val = ([a, b]: Q) => a / b
export const line = (m: Q, b: Q, x = 'x', y = 'y') => `${y} = ${val(m) === 0 ? q(b[0], b[1]) : terms([m, x], [b, ''])}`
export const qs = ([a, b]: Q) => q(a, b)
/** Ax + By = C or Ax + By + C = 0 in whole numbers with A > 0 */
export function standard(A: number, B: number, C: number) {
  const g = (gcd(gcd(Math.abs(A), Math.abs(B)), Math.abs(C)) || 1) * (A < 0 || (A === 0 && B < 0) ? -1 : 1)
  return `${terms([A / g, 'x'], [B / g, 'y'], [C / g, ''])} = 0`
}
export const cash = (x: number) => `$${Number.isInteger(x) ? x.toLocaleString('en-CA') : x.toFixed(2)}`
export const NAMES = ['Amir', 'Bao', 'Chloe', 'Dev', 'Elena', 'Femi', 'Grace', 'Hugo', 'Imani', 'Jun', 'Kiran', 'Leah', 'Mateo', 'Nadia', 'Omar', 'Priya', 'Sofia', 'Tariq']
export const people = (rng: Rng, n: number) => rng.shuffle([...NAMES]).slice(0, n)

/* ---------- graphs with real units ---------- */
export type Pt = [number, number]
/** a classroom scale (1, 2, 5, 10, …) that shows `max` in at most `n` boxes */
export function scale(max: number, n: number) {
  for (let p = 0.1; ; p *= 10) for (const k of [1, 2, 5]) { const s = Math.round(k * p * 10) / 10; if (max / s <= n) return s }
}
/** Graph paper from (0, 0) with a title and named axes. `xs` / `ys`: the biggest values to show. */
export function Real({ title, x, y, xs, ys, room = 0, children }: { title?: string; x: string; y: string; xs: number; ys: number; room?: number; children: (p: PlaneApi) => ReactNode }) {
  const sx = scale(xs, 10), X = (Math.ceil(xs / sx - 1e-9) + room) * sx
  // a narrow graph gets fewer rows, so it stays wide enough to read on paper
  const sy = scale(ys, X / sx < 8 ? 6 : 8), Y = (Math.ceil(ys / sy + 0.35)) * sy
  return (
    <figure className="m-0">
      {title && <div className="text-center text-base font-semibold">{title}</div>}
      <div className="text-sm text-muted">{y}</div>
      <Plane xMin={0} xMax={X} yMin={0} yMax={Y} xStep={sx} yStep={sy} box={30} text={1.45} xLabelEvery={X / sx > 9 ? 2 : 1}>{children}</Plane>
      <div className="text-right text-sm text-muted">{x}</div>
    </figure>
  )
}
/** a label beside a point: it moves to the left or below when the edge of the graph would cut it off */
export const Tag = ({ p, x, y, s, side = 'right', up = false }: { p: PlaneApi; x: number; y: number; s: string; side?: 'left' | 'right'; up?: boolean }) => {
  const left = side === 'left' || p.X(x) + (s.length * 1.65 + 1.7) * p.pt > p.X(p.xMax), above = up && p.Y(y) - 3.8 * p.pt > p.Y(p.yMax)
  return <text x={p.X(x) + (left ? -1.7 : 1.7) * p.pt} y={p.Y(y) + (above ? -1.2 : 2.9) * p.pt} textAnchor={left ? 'end' : 'start'} fontSize={p.pt * 3} fill="var(--color-ink)" fontWeight={600} paintOrder="stroke" stroke="var(--color-panel-2)" strokeWidth={p.pt * 0.6}>{s}</text>
}
export const dots = (p: PlaneApi, pts: Pt[], color = 'hi') => pts.map(([a, b], i) => <circle key={i} cx={p.X(a)} cy={p.Y(b)} r={p.pt} fill={`var(--color-${color})`} />)
export const seg = (p: PlaneApi, a: Pt, b: Pt, color = 'side-c', dash?: string) => <line x1={p.X(a[0])} y1={p.Y(a[1])} x2={p.X(b[0])} y2={p.Y(b[1])} stroke={`var(--color-${color})`} strokeWidth={p.pt * 0.5} strokeDasharray={dash} />
/** y = mx + b in real units, with labelled points */
export function RealLine({ title, x, y, m, b, end, pts, tags = true }: { title?: string; x: string; y: string; m: number; b: number; end: number; pts: Pt[]; tags?: boolean }) {
  const at = (t: number) => m * t + b
  return (
    <Real title={title} x={x} y={y} xs={end} ys={Math.max(b, at(end))} room={2}>
      {(p) => <>{seg(p, [0, b], [end, at(end)])}{dots(p, pts)}{tags && pts.map(([a, c]) => <Tag key={a} p={p} x={a} y={c} s={`(${nm(a)}, ${nm(c)})`} up={m < 0} />)}</>}
    </Real>
  )
}
/** an x-y grid from −n to n with lines and dots */
export function Grid({ lines = [], pts = [], n = 6, segs = [], names = [] }: { lines?: { m: number; b: number; v?: number }[]; pts?: Pt[]; n?: number; segs?: [Pt, Pt][]; names?: { at: Pt; s: string }[] }) {
  return (
    <Plane xMin={-n} xMax={n} yMin={-n} yMax={n} box={26} text={1.45} xLabelEvery={2} yLabelEvery={2}>
      {(p) => <>
        {lines.map((l, i) => l.v !== undefined ? <g key={i}>{seg(p, [l.v, -n], [l.v, n])}</g> : <g key={i}>{seg(p, [-n, l.b - l.m * n], [n, l.b + l.m * n], i ? 'side-a' : 'side-c')}</g>)}
        {segs.map(([a, b], i) => <g key={`s${i}`}>{seg(p, a, b)}{dots(p, [a, b])}</g>)}
        {dots(p, pts)}
        {names.map((l, i) => <Tag key={`n${i}`} p={p} x={l.at[0]} y={l.at[1]} s={l.s} up />)}
      </>}
    </Plane>
  )
}

/* ---------- shapes ---------- */
type Map = (p: Pt) => Pt
/** A drawing in its own units (y up), scaled to fit. */
export function Fig({ pts, w = 300, h = 210, pad = 40, children }: { pts: Pt[]; w?: number; h?: number; pad?: number; children: (s: Map) => ReactNode }) {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1])
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys)
  const k = Math.min((w - 2 * pad) / (x1 - x0 || 1), (h - 2 * pad) / (y1 - y0 || 1))
  const W = (x1 - x0) * k + 2 * pad, H = (y1 - y0) * k + 2 * pad
  return <svg viewBox={`0 0 ${W.toFixed(1)} ${H.toFixed(1)}`} className="mx-auto block w-full max-w-md">{children(([x, y]) => [pad + (x - x0) * k, pad + (y1 - y) * k])}</svg>
}
export const stroke = { fill: 'none', stroke: 'var(--color-ink)', strokeWidth: 2, strokeLinejoin: 'round' as const }
export const Word = ({ at: [x, y], s, color = 'ink', size = 15 }: { at: Pt; s: string; color?: string; size?: number }) => (
  <text x={x} y={y + size * 0.35} textAnchor="middle" fontSize={size} fill={`var(--color-${color})`} fontWeight={600} paintOrder="stroke" stroke="var(--color-panel-2)" strokeWidth={4}>{s}</text>
)
export const Poly = ({ at, open = false }: { at: Pt[]; open?: boolean }) => <path d={`M${at.map((p) => p.map((v) => v.toFixed(1)).join(',')).join('L')}${open ? '' : 'Z'}`} {...stroke} />
const unit = ([ax, ay]: Pt, [bx, by]: Pt): Pt => { const d = Math.hypot(bx - ax, by - ay) || 1; return [(bx - ax) / d, (by - ay) / d] }
/** the angle at v between the rays to a and b, with an arc and a label inside it (pixel coordinates) */
export function Angle({ v, a, b, s, color = 'hi', r = 17 }: { v: Pt; a: Pt; b: Pt; s: string; color?: string; r?: number }) {
  const u = unit(v, a), w = unit(v, b), half = Math.acos(Math.max(-1, Math.min(1, u[0] * w[0] + u[1] * w[1]))) / 2
  const mid: Pt = half > 1.5 ? [-u[1], u[0]] : unit([0, 0], [u[0] + w[0], u[1] + w[1]])
  const wide = 5 + s.length * 3.6, d = Math.max(r + 13, Math.min(66, (8 + wide * 0.55) / Math.max(0.2, Math.sin(half)) + 6))
  const sweep = u[0] * w[1] - u[1] * w[0] > 0 ? 1 : 0
  return <>
    <path d={`M${v[0] + u[0] * r},${v[1] + u[1] * r}A${r},${r} 0 0 ${sweep} ${v[0] + w[0] * r},${v[1] + w[1] * r}`} fill="none" stroke={`var(--color-${color})`} strokeWidth={2} />
    <Word at={[v[0] + mid[0] * d, v[1] + mid[1] * d]} s={s} size={14} />
  </>
}
export function Square({ v, a, b, r = 11 }: { v: Pt; a: Pt; b: Pt; r?: number }) {
  const u = unit(v, a), w = unit(v, b)
  return <path d={`M${v[0] + u[0] * r},${v[1] + u[1] * r}L${v[0] + (u[0] + w[0]) * r},${v[1] + (u[1] + w[1]) * r}L${v[0] + w[0] * r},${v[1] + w[1] * r}`} fill="none" stroke="var(--color-muted)" strokeWidth={1.5} />
}
/** a label beside the side from a to b, on the far side from `from` */
export function Side({ a, b, from, s, d = 16 }: { a: Pt; b: Pt; from: Pt; s: string; d?: number }) {
  const m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], u = unit(a, b)
  let n: Pt = [-u[1], u[0]]
  if ((from[0] - m[0]) * n[0] + (from[1] - m[1]) * n[1] > 0) n = [-n[0], -n[1]]
  return <Word at={[m[0] + n[0] * (d + Math.abs(n[0]) * s.length * 2.6), m[1] + n[1] * d]} s={s} size={14} />
}
/** equal-side marks */
export function Tick({ a, b }: { a: Pt; b: Pt }) {
  const m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], u = unit(a, b)
  return <line x1={m[0] - u[1] * 6} y1={m[1] + u[0] * 6} x2={m[0] + u[1] * 6} y2={m[1] - u[0] * 6} stroke="var(--color-ink)" strokeWidth={2} />
}
/** a point past b on the ray from a */
export const past = (a: Pt, b: Pt, d: number): Pt => { const u = unit(a, b); return [b[0] + u[0] * d, b[1] + u[1] * d] }
export const centre = (ps: Pt[]): Pt => [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length]

/** Triangle with angles A (top), B (left), C (right), drawn to scale. `ext`: exterior angles at B, C, A. */
export function Tri({ A, B, C, a, b, c, ext = {}, equal = false, sides }: { A: number; B: number; C: number; a?: string; b?: string; c?: string; ext?: { A?: string; B?: string; C?: string }; equal?: boolean; sides?: [string, string, string] }) {
  const t = Math.PI / 180, h = (Math.sin(B * t) * Math.sin(C * t)) / Math.sin(A * t), top: Pt = [h / Math.tan(B * t), h], L: Pt = [0, 0], R: Pt = [1, 0]
  const room: Pt[] = [L, R, top, ...(ext.B ? [[-0.38, 0] as Pt] : []), ...(ext.C ? [[1.38, 0] as Pt] : []), ...(ext.A ? [past(L, top, 0.3)] : [])]
  return (
    <Fig pts={room} pad={28} h={230}>
      {(s) => {
        const T = s(top), l = s(L), r = s(R), mid = centre([T, l, r])
        return <>
          <Poly at={[T, l, r]} />
          {ext.B && <><Poly at={[l, past(r, l, 62)]} open /><Angle v={l} a={past(r, l, 40)} b={T} s={ext.B} color="side-b" /></>}
          {ext.C && <><Poly at={[r, past(l, r, 62)]} open /><Angle v={r} a={past(l, r, 40)} b={T} s={ext.C} color="side-b" /></>}
          {ext.A && <><Poly at={[T, past(l, T, 44)]} open /><Angle v={T} a={past(l, T, 40)} b={r} s={ext.A} color="side-b" /></>}
          {a && <Angle v={T} a={l} b={r} s={a} />}
          {b && <Angle v={l} a={r} b={T} s={b} />}
          {c && <Angle v={r} a={T} b={l} s={c} />}
          {equal && <><Tick a={T} b={l} /><Tick a={T} b={r} /></>}
          {sides && <><Side a={T} b={l} from={mid} s={sides[0]} /><Side a={T} b={r} from={mid} s={sides[1]} /><Side a={l} b={r} from={mid} s={sides[2]} /></>}
        </>
      }}
    </Fig>
  )
}
/** Two parallel lines and a transversal at `t` degrees. Labels: 0–3 at the top crossing (upper left, upper right, lower left, lower right), 4–7 at the bottom one. */
export function Parallel({ t, labels, one = false }: { t: number; labels: Record<number, string>; one?: boolean }) {
  const k = 1 / Math.tan((t * Math.PI) / 180), y1 = one ? 90 : 62, y2 = 152, cx = 150
  const X = (y: number) => cx + ((one ? 90 : 107) - y) * k
  const spot = (i: number): Pt => { const y = i < 4 ? y1 : y2, up = i % 4 < 2, right = i % 2 === 1, yy = y + (up ? -13 : 15), wide = labels[i].length * 3.7 + 8; return [X(yy) + (right ? wide : -wide), yy] }
  const arrow = (y: number) => <path d={`M246,${y - 5}L254,${y}L246,${y + 5}`} {...stroke} />
  return (
    <svg viewBox={`0 0 300 ${one ? 180 : 212}`} className="mx-auto block w-full max-w-md">
      <path d={`M16,${y1}H284${one ? '' : `M16,${y2}H284`}M${X(12)},12L${X(one ? 168 : 202)},${one ? 168 : 202}`} {...stroke} />
      {!one && <>{arrow(y1)}{arrow(y2)}</>}
      {Object.keys(labels).map((i) => <Word key={i} at={spot(+i)} s={labels[+i]} size={14} color={/\d/.test(labels[+i]) ? 'ink' : 'hi'} />)}
    </svg>
  )
}
/** a convex quadrilateral A (bottom left), B (bottom right), C, D with these angles; null when it can't be drawn nicely */
export function quadPts([A, B, , D]: number[]): Pt[] | null {
  const t = Math.PI / 180
  for (const w of [1.5, 1.2, 1.9, 1]) {
    const d: Pt = [Math.cos(A * t), Math.sin(A * t)], dir = (A + D - 180) * t // the way side DC runs
    const ux = Math.cos(dir), uy = Math.sin(dir), vx = -Math.cos(B * t), vy = Math.sin(B * t)
    const det = ux * -vy + vx * uy
    if (Math.abs(det) < 0.15) continue
    const k = ((w - d[0]) * -vy + vx * -d[1]) / det, m = (ux * -d[1] - uy * (w - d[0])) / det
    if (k > 0.55 && m > 0.45 && k < 2.6 && m < 2.6) return [[0, 0], [w, 0], [w + vx * m, vy * m], d]
  }
  return null
}
/** a polygon with labels inside (`ins`) or on extended sides (`ext`), both in the order of its corners */
export function PolyFig({ pts, ins = [], ext = [], marks }: { pts: Pt[]; ins?: string[]; ext?: string[]; marks?: ReactNode }) {
  const n = pts.length
  return (
    <Fig pts={pts} pad={ext.length ? 52 : 26} h={240}>
      {(s) => {
        const P = pts.map(s)
        return <>
          <Poly at={P} />
          {P.map((v, i) => <g key={i}>
            {ins[i] && <Angle v={v} a={P[(i + 1) % n]} b={P[(i + n - 1) % n]} s={ins[i]} />}
            {ext[i] && <><Poly at={[v, past(P[(i + n - 1) % n], v, 46)]} open /><Angle v={v} a={past(P[(i + n - 1) % n], v, 30)} b={P[(i + 1) % n]} s={ext[i]} color="side-b" /></>}
          </g>)}
          {marks}
        </>
      }}
    </Fig>
  )
}
export const regular = (n: number): Pt[] => Array.from({ length: n }, (_, i): Pt => { const t = -Math.PI / 2 - Math.PI / n + (2 * Math.PI * i) / n; return [Math.cos(t), Math.sin(t)] })

/* ---------- solids (sketches, not to scale) ---------- */
const dash = { ...stroke, strokeWidth: 1.5, stroke: 'var(--color-muted)', strokeDasharray: '5 4' }
const Sketch = ({ children, h = 200 }: { children: ReactNode; h?: number }) => <svg viewBox={`-24 0 304 ${h}`} className="mx-auto block w-full max-w-sm">{children}</svg>
export const ConeFig = ({ r, h, s, down = false }: { r: string; h?: string; s?: string; down?: boolean }) => {
  const y = (v: number) => (down ? 200 - v : v)
  return <Sketch>
    <path d={`M80,${y(160)}L140,${y(24)}L200,${y(160)}`} {...stroke} />
    <ellipse cx={140} cy={y(160)} rx={60} ry={14} {...stroke} />
    <path d={`M140,${y(160)}H200`} stroke="var(--color-side-a)" strokeWidth={2} />
    <Word at={[170, y(160) + (down ? -24 : 26)]} s={r} color="side-a" />
    {h && <><path d={`M140,${y(24)}V${y(160)}`} {...dash} /><Word at={[140 - 8 - h.length * 2, y(112)]} s={h} color="side-b" /></>}
    {s && <Word at={[186 + s.length * 4, y(84)]} s={s} />}
  </Sketch>
}
export const SphereFig = ({ r, d }: { r?: string; d?: string }) => <Sketch h={180}>
  <circle cx={140} cy={90} r={72} {...stroke} /><ellipse cx={140} cy={90} rx={72} ry={18} {...dash} />
  <path d={d ? 'M68,90H212' : 'M140,90H212'} stroke="var(--color-side-a)" strokeWidth={2} /><circle cx={140} cy={90} r={3} fill="var(--color-ink)" />
  <Word at={[d ? 140 : 176, 74]} s={r ?? d!} color="side-a" />
</Sketch>
export const BoxFig = ({ l, w, h }: { l: string; w: string; h: string }) => <Sketch h={190}>
  <path d="M50,60H170V150H50ZM50,60L96,26H216L170,60M216,26V116L170,150" {...stroke} /><path d="M50,150L96,116H216M96,116V26" {...dash} />
  <Word at={[110, 168]} s={l} color="side-a" /><Word at={[212, 144]} s={w} color="side-b" /><Word at={[50 - 8 - h.length * 3.6, 105]} s={h} color="hi" />
</Sketch>
/** triangular prism: base, height and slanted side of the triangle, length of the prism */
export const TriPrismFig = ({ b, h, s, l, right = false }: { b: string; h: string; s?: string; l: string; right?: boolean }) => {
  const top = right ? 40 : 95
  return <Sketch h={190}>
    <path d={`M40,150H150L${top},70ZM150,150L230,104L${top + 80},24L${top},70`} {...stroke} /><path d={`M40,150L120,104H230M120,104L${top + 80},24`} {...dash} />
    {!right && <path d={`M${top},70V150`} {...dash} />}
    <Word at={[95, 168]} s={b} color="side-a" /><Word at={right ? [40 - 6 - h.length * 3.6, 110] : [top - 6 - h.length * 3.4, 128]} s={h} color="side-b" /><Word at={[204 + l.length * 2, 140]} s={l} color="hi" />
    {s && <Word at={right ? [118, 118] : [136, 104]} s={s} />}
  </Sketch>
}
/** square-based pyramid, on its own or on top of a box */
export const PyramidFig = ({ b, h, s, box }: { b: string; h?: string; s?: string; box?: string }) => <Sketch h={box ? 235 : 190}>
  <path d="M50,150H170L216,112M50,150L133,26L170,150M133,26L216,112" {...stroke} /><path d="M50,150L96,112H216M96,112L133,26" {...dash} />
  {h && <><path d="M133,26V131" {...dash} /><Word at={[126 - h.length * 3.6, 104]} s={h} color="side-b" /></>}
  {s && <><path d="M133,26L110,150" stroke="var(--color-hi)" strokeWidth={2} /><Word at={[102 - s.length * 3, 118]} s={s} color="hi" /></>}
  {box ? <><path d="M50,150V204H170V150M170,204L216,166V112" {...stroke} /><Word at={[110, 222]} s={b} color="side-a" /><Word at={[42 - box.length * 3.6, 178]} s={box} color="hi" /><Word at={[214, 196]} s={b} color="side-a" /></>
    : <><Word at={[110, 168]} s={b} color="side-a" /><Word at={[212, 142]} s={b} color="side-a" /></>}
</Sketch>
export const CylinderFig = ({ r, h, dome = false }: { r: string; h: string; dome?: boolean }) => <Sketch h={220}>
  <path d={`M80,80V180A60,14 0 0 0 200,180V80${dome ? 'A60,56 0 0 0 80,80' : ''}`} {...stroke} /><ellipse cx={140} cy={80} rx={60} ry={14} {...(dome ? dash : stroke)} />
  <path d="M140,80H200" stroke="var(--color-side-a)" strokeWidth={2} /><Word at={[170, 66]} s={r} color="side-a" /><Word at={[210 + h.length * 3.6, 130]} s={h} color="side-b" />
</Sketch>
