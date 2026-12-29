/* oxlint-disable react/only-export-components -- small helpers shared by the newer question files */
import type { ReactNode } from 'react'
import { Frac, Par, Up } from '../components/ui'
import { ZoomPlane } from '../components/ZoomPlane'
import { gcd } from '../lib/math'
import type { Rng } from '../lib/rng'
import { nm, numChoices, sup } from './fmt'
import { nz, par, prob as plainProb } from './common'
import { choose, type Line, type PStep, type Problem } from './types'

/**
 * Textbook math from a short string, so an answer choice can be compared as text and still be drawn properly:
 *   {a|b} a stacked fraction · ^{…} an exponent · _{…} a subscript · ⟨…⟩ brackets as tall as what they hold
 *   ‹a…› ‹b…› ‹c…› ‹h…› the site's colours: side-a, side-b, side-c, highlight; ‹i…› a letter in a sentence (used by the written proofs)
 */
const INKS: Record<string, string> = { a: 'text-side-a', b: 'text-side-b', c: 'text-side-c', h: 'text-hi', i: 'math' }
export function tx(s: string): ReactNode {
  if (!/[{⟨‹]/.test(s)) return s
  const out: ReactNode[] = []
  let text = '', i = 0
  const flush = () => { if (text) out.push(text); text = '' }
  /** the index of the bracket that closes the one at `from` */
  const close = (from: number, open: string, shut: string) => {
    let depth = 0
    for (let j = from; j < s.length; j++) {
      if (s[j] === open) depth++
      if (s[j] === shut && --depth === 0) return j
    }
    throw new Error(`unclosed ${open} in ${s}`)
  }
  while (i < s.length) {
    if ((s[i] === '^' || s[i] === '_') && s[i + 1] === '{') {
      const j = close(i + 1, '{', '}'), body = tx(s.slice(i + 2, j))
      flush()
      out.push(s[i] === '^' ? <sup key={i}>{body}</sup> : <sub key={i}>{body}</sub>)
      i = j + 1
    } else if (s[i] === '{') {
      const j = close(i, '{', '}'), body = s.slice(i + 1, j)
      let depth = 0, bar = -1
      for (let k = 0; k < body.length && bar < 0; k++) {
        if (body[k] === '{') depth++
        if (body[k] === '}') depth--
        if (body[k] === '|' && depth === 0) bar = k
      }
      flush()
      out.push(<Frac key={i} n={tx(body.slice(0, bar))} d={tx(body.slice(bar + 1))} />)
      i = j + 1
    } else if (s[i] === '⟨') {
      const j = close(i, '⟨', '⟩')
      flush()
      out.push(<Par key={i}><span>{tx(s.slice(i + 1, j))}</span></Par>)
      i = j + 1
      // a typed exponent right after tall brackets becomes a real one, so it can sit at the top corner
      const typed = /^[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺ⁿ]+/.exec(s.slice(i))?.[0]
      if (typed) {
        out.push(<Up key={i}>{[...typed].map((c) => '0123456789−+n'['⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺ⁿ'.indexOf(c)]).join('')}</Up>)
        i += typed.length
      }
    } else if (s[i] === '‹') {
      const j = close(i, '‹', '›')
      flush()
      out.push(<span key={i} className={INKS[s[i + 1]]}>{tx(s.slice(i + 2, j))}</span>)
      i = j + 1
    } else text += s[i++]
  }
  flush()
  return <>{out}</>
}

export const prob = (prompt: ReactNode, steps: PStep[], solution: [string | ReactNode, (string | ReactNode)?][], extra?: () => string | null, more: Partial<Problem> = {}): Problem => ({
  ...plainProb(prompt, steps, solution.map(([m, n]): Line => ({ math: typeof m === 'string' ? tx(m) : m, note: typeof n === 'string' ? tx(n) : n })), extra),
  ...more,
})
/** a step whose answers are strings in the short notation above */
export const ask = (rng: Rng, q: ReactNode, right: string, wrong: [string, string][], fill?: () => string): PStep => ({
  ask: q,
  choices: choose(rng, { key: right, content: tx(right) }, wrong.map(([w, hint]) => ({ key: w, content: tx(w), hint })),
    fill ? () => { const w = fill(); return { key: w, content: tx(w), hint: 'Work through it again one step at a time.' } } : undefined),
})
/** a step with a number for an answer */
export const askNum = (rng: Rng, q: ReactNode, v: number, wrong: [number, string][], show: (x: number) => string = (x) => nm(x), spread?: () => number): PStep => ({
  ask: q, choices: numChoices(rng, v, wrong, (x) => tx(show(x)), spread),
})
export { nz, par }
export const test = (ok: boolean, why: string) => () => (ok ? null : why)

/* ---------- writing math ---------- */
export const pt = (x: number, y: number) => `(${nm(x)}, ${nm(y)})`
/** a reduced fraction as a string: −{3|4}, or a whole number */
export function q(n: number, d = 1): string {
  const g = gcd(n, d), a = Math.abs(n) / g, b = Math.abs(d) / g
  return `${n * d < 0 ? '−' : ''}${b === 1 ? a : `{${a}|${b}}`}`
}
/** terms joined with real signs; zero terms dropped, 1x shown as x. Coefficients are numbers or [top, bottom]. */
export function terms(...list: [number | [number, number], string][]): string {
  let out = ''
  for (const [c, body] of list) {
    const [n, d] = typeof c === 'number' ? [c, 1] : c
    const v = n / d
    if (v === 0) continue
    const size = typeof c === 'number' ? nm(Math.abs(c), 4) : q(Math.abs(n), Math.abs(d))
    out += `${out ? (v < 0 ? ' − ' : ' + ') : v < 0 ? '−' : ''}${body && size === '1' ? '' : size}${body}`
  }
  return out || '0'
}
/** a polynomial from its coefficients, highest power first: poly([2, 0, −1]) = 2x² − 1 */
export const poly = (c: number[], v = 'x') => terms(...c.map((k, i): [number, string] => {
  const p = c.length - 1 - i
  return [k, p === 0 ? '' : p === 1 ? v : v + sup(p)]
}))
export const lin = (a: number, b: number, v = 'x') => poly([a, b], v)
/** the factor with zero r: (x − 3), (x + 2), or x */
export const fac = (r: number, m = 1, v = 'x') => `${r === 0 ? v : `(${lin(1, -r, v)})`}${m > 1 ? sup(m) : ''}`
/** a coefficient in front of brackets: 1 → nothing, −1 → − */
export const co = (a: number) => (a === 1 ? '' : a === -1 ? '−' : Math.abs(a) === 0.5 ? `${a < 0 ? '−' : ''}{1|2}` : nm(a))
/** a(x − h)² + k */
export const vertexForm = (a: number, h: number, k: number, v = 'x') => `${co(a)}${h === 0 ? v : `(${lin(1, -h, v)})`}²${k ? ` ${k < 0 ? '−' : '+'} ${nm(Math.abs(k))}` : ''}`

/* ---------- polynomials as coefficient lists, highest power first ---------- */
export const at = (c: number[], x: number) => c.reduce((s, k) => s * x + k, 0)
export const times = (a: number[], b: number[]) => {
  const out: number[] = Array(a.length + b.length - 1).fill(0)
  a.forEach((x, i) => b.forEach((y, j) => { out[i + j] += x * y }))
  return out
}
export const fromZeros = (a: number, zs: number[]) => zs.reduce((p, r) => times(p, [1, -r]), [a])
export const near = (a: number, b: number, tol = 1e-6) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b))

/* ---------- inequalities ---------- */
/**
 * Solves f(x) > 0 (or ≥ 0) and writes the answer the textbook way: −3 < x < 1 or x > 4. `zeros` are where f is 0,
 * `holes` where it is undefined (never included). The sign in each interval comes from testing a value.
 */
export function solvePos(f: (x: number) => number, zeros: number[], holes: number[], strict: boolean, s = (x: number) => nm(x)): string {
  const cut = [...new Set([...zeros, ...holes])].sort((a, b) => a - b)
  const mids = cut.length ? [cut[0] - 1, ...cut.slice(1).map((c, i) => (c + cut[i]) / 2), cut[cut.length - 1] + 1] : [0]
  const good = mids.map((x) => f(x) > 0), shut = cut.map((c) => !strict && !holes.includes(c))
  const parts: string[] = []
  for (let i = 0; i < mids.length; i++) {
    if (!good[i]) { if (i < cut.length && shut[i] && !good[i + 1]) parts.push(`x = ${s(cut[i])}`); continue }
    let j = i
    while (j < cut.length && shut[j] && good[j + 1]) j++ // f touches 0 and stays positive: one piece
    const L = i > 0 ? cut[i - 1] : null, R = j < cut.length ? cut[j] : null
    const lt = (k: number) => (shut[k] ? '≤' : '<'), gt = (k: number) => (shut[k] ? '≥' : '>')
    parts.push(L === null && R === null ? 'all real numbers' : L === null ? `x ${lt(j)} ${s(R!)}` : R === null ? `x ${gt(i - 1)} ${s(L)}` : `${s(L)} ${lt(i - 1)} x ${lt(j)} ${s(R)}`)
    i = j
  }
  return parts.join(' or ') || 'no real solution'
}

/* ---------- radians ---------- */
/** (n over d)π, reduced: {5π|6}, π, −{π|3}, 0 */
export function piS(n: number, d = 1): string {
  if (n === 0) return '0'
  const g = gcd(n, d), a = Math.abs(n) / g, b = Math.abs(d) / g, top = a === 1 ? 'π' : `${a}π`
  return `${n * d < 0 ? '−' : ''}${b === 1 ? top : `{${top}|${b}}`}`
}

/* ---------- pictures ---------- */
type Pt = [number, number]
/** A function on graph paper, with optional dashed asymptotes and dots. */
export function Curve({ f, x: [x0, x1], y: [y0, y1], xs = 1, ys = 1, xe = 2, ye = 2, dots = [], vs = [], hs = [], xLabel, box = 24, more = [] }: {
  f?: (x: number) => number; x: Pt; y: Pt; xs?: number; ys?: number; xe?: number; ye?: number; dots?: Pt[]; vs?: number[]; hs?: number[]
  xLabel?: (v: number) => string; box?: number; more?: ((x: number) => number)[]
}) {
  return (
    <ZoomPlane xMin={x0} xMax={x1} yMin={y0} yMax={y1} xStep={xs} yStep={ys} xLabelEvery={xe} yLabelEvery={ye} xLabel={xLabel} xLadder={xLabel ? 'double' : undefined} box={box}>
      {({ pt: r, X, Y, path, xMin, xMax, yMin, yMax }) => (
        <>
          {vs.map((v) => <line key={`v${v}`} x1={X(v)} x2={X(v)} y1={Y(yMin)} y2={Y(yMax)} stroke="var(--color-hi)" strokeDasharray="6 4" strokeWidth={2} />)}
          {hs.map((v) => <line key={`h${v}`} x1={X(xMin)} x2={X(xMax)} y1={Y(v)} y2={Y(v)} stroke="var(--color-hi)" strokeDasharray="6 4" strokeWidth={2} />)}
          {f && <path d={path(f)} fill="none" stroke="var(--color-side-c)" strokeWidth={3} />}
          {more.map((g, i) => <path key={i} d={path(g)} fill="none" stroke="var(--color-side-a)" strokeWidth={3} />)}
          {dots.map(([a, b], i) => <circle key={i} cx={X(a)} cy={Y(b)} r={r} fill="var(--color-hi)" />)}
        </>
      )}
    </ZoomPlane>
  )
}
/** a small table with a heading in front of each row */
export function Table({ rows }: { rows: [ReactNode, ReactNode[]][] }) {
  return (
    <span className="my-3 block overflow-x-auto">
      <table className="math border-collapse text-lg">
        <tbody>
          {rows.map(([h, cells], i) => (
            <tr key={i}>
              <th className="border border-line px-3 py-1 text-left font-semibold text-muted">{h}</th>
              {cells.map((c, j) => <td key={j} className="border border-line px-3 py-1 text-center">{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </span>
  )
}
/** math on its own large line, from a string */
export const Eqn = ({ s }: { s: string }) => <span className="math my-3 block text-2xl">{tx(s)}</span>
