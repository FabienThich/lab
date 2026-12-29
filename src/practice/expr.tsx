import type { ReactNode } from 'react'
import { Frac, Par, Up } from '../components/ui'

/**
 * A tiny expression builder. Every expression can
 *  - draw itself as textbook math (r), given the variable's symbol,
 *  - evaluate numerically (f), so the automatic test can confirm that each proof step really is equal,
 *  - give a plain-text key (s), used to drop duplicate answer choices.
 *  - `tall` says it contains a stacked fraction, so brackets around it are drawn tall
 */
export type Ex = { r: (v: ReactNode) => ReactNode; f: (t: number) => number; s: string; k: 'atom' | 'sum' | 'prod' | 'frac'; tall?: boolean }

export type Fn = 'sin' | 'cos' | 'tan' | 'csc' | 'sec' | 'cot'
const FN: Record<Fn, (t: number) => number> = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  csc: (t) => 1 / Math.sin(t),
  sec: (t) => 1 / Math.cos(t),
  cot: (t) => 1 / Math.tan(t),
}
const SUP: Record<number, string> = { 1: '', 2: '²', 3: '³', 4: '⁴' }

/** The angle inside a trig function: x, 2x, π − x, x + π… */
export type Arg = { r: (v: ReactNode) => ReactNode; f: (t: number) => number; s: string; wrap: boolean }
export const ax: Arg = { r: (v) => v, f: (t) => t, s: 'v', wrap: false }
export const a2x: Arg = { r: (v) => <>2{v}</>, f: (t) => 2 * t, s: '2v', wrap: false }

/** A multiple of π (n/d)·π, drawn with a stacked fraction. */
export function piR(n: number, d: number): ReactNode {
  if (n === 0) return '0'
  const neg = n < 0
  const top = Math.abs(n) === 1 ? 'π' : `${Math.abs(n)}π`
  return (
    <>
      {neg && '−'}
      {d === 1 ? top : <Frac n={top} d={d} />}
    </>
  )
}
export const argConst = (n: number, d: number): Arg => ({ r: () => piR(n, d), f: () => (n * Math.PI) / d, s: `${n}pi/${d}`, wrap: true })
/** c − x, x + c or x − c, where c = (n/d)π */
export function argShift(n: number, d: number, form: 'c-x' | 'x+c' | 'x-c'): Arg {
  const c = (n * Math.PI) / d
  if (form === 'c-x') return { r: (v) => <>{piR(n, d)} − {v}</>, f: (t) => c - t, s: `${n}pi/${d}-v`, wrap: true }
  if (form === 'x+c') return { r: (v) => <>{v} + {piR(n, d)}</>, f: (t) => t + c, s: `v+${n}pi/${d}`, wrap: true }
  return { r: (v) => <>{v} − {piR(n, d)}</>, f: (t) => t - c, s: `v-${n}pi/${d}`, wrap: true }
}

export const num = (n: number): Ex => ({ r: () => (n < 0 ? `−${-n}` : `${n}`), f: () => n, s: `${n}`, k: 'atom' })
export const trig = (fn: Fn, p = 1, arg: Arg = ax): Ex => ({
  r: (v) => (
    <>
      {fn}
      {SUP[p]} {arg.wrap ? <>({arg.r(v)})</> : arg.r(v)}
    </>
  ),
  f: (t) => FN[fn](arg.f(t)) ** p,
  s: `${fn}^${p}(${arg.s})`,
  k: 'atom',
})

const anyTall = (xs: Ex[]) => xs.some((e) => e.tall)
/** brackets, tall enough for a stacked fraction inside */
export const brackets = (e: Ex, v: ReactNode) => (e.tall ? <Par><span>{e.r(v)}</span></Par> : <>({e.r(v)})</>)
const wrapSum = (e: Ex, v: ReactNode) => (e.k === 'sum' ? brackets(e, v) : e.r(v))

/** Sum of signed terms: sum([1, a], [-1, b]) is a − b. */
export function sum(...terms: [1 | -1, Ex][]): Ex {
  return {
    r: (v) => (
      <>
        {terms.map(([sg, e], i) => (
          <span key={i}>
            {i === 0 ? (sg < 0 ? '−' : '') : sg < 0 ? ' − ' : ' + '}
            {sg < 0 ? wrapSum(e, v) : e.r(v)}
          </span>
        ))}
      </>
    ),
    f: (t) => terms.reduce((acc, [sg, e]) => acc + sg * e.f(t), 0),
    s: terms.map(([sg, e]) => `${sg < 0 ? '-' : '+'}${e.k === 'sum' ? `(${e.s})` : e.s}`).join(''),
    k: 'sum',
    tall: anyTall(terms.map(([, e]) => e)),
  }
}
export const add = (...xs: Ex[]) => sum(...xs.map((e) => [1, e] as [1, Ex]))
export const sub = (a: Ex, ...bs: Ex[]) => sum([1, a], ...bs.map((e) => [-1, e] as [-1, Ex]))

export function mul(...xs: Ex[]): Ex {
  return {
    r: (v) => (
      <>
        {xs.map((e, i) => (
          <span key={i}>
            {i > 0 && ' '}
            {wrapSum(e, v)}
          </span>
        ))}
      </>
    ),
    f: (t) => xs.reduce((acc, e) => acc * e.f(t), 1),
    s: xs.map((e) => `(${e.s})`).join('*'),
    k: 'prod',
    tall: anyTall(xs),
  }
}

/** Multiply with visible brackets around every factor, e.g. (1)cos x − (0)sin x. */
export function mulB(first: Ex, ...rest: Ex[]): Ex {
  return {
    ...mul(first, ...rest),
    r: (v) => (
      <>
        ({first.r(v)})
        {rest.map((e, i) => (
          <span key={i}>{wrapSum(e, v)}</span>
        ))}
      </>
    ),
  }
}

export const frac = (a: Ex, b: Ex): Ex => ({
  r: (v) => <Frac n={a.r(v)} d={b.r(v)} />,
  f: (t) => a.f(t) / b.f(t),
  s: `[${a.s}]/[${b.s}]`,
  k: 'frac',
  tall: true,
})

export const pw = (e: Ex, p: number): Ex => ({
  r: (v) => (
    <>
      {brackets(e, v)}{e.tall && p > 1 ? <Up>{p}</Up> : SUP[p]}
    </>
  ),
  f: (t) => e.f(t) ** p,
  s: `(${e.s})^${p}`,
  k: 'atom',
  tall: e.tall,
})

export const neg = (e: Ex): Ex => ({ r: (v) => <>−{wrapSum(e, v)}</>, f: (t) => -e.f(t), s: `-(${e.s})`, k: 'prod' })

/* ---------- numeric checks for the automatic test ---------- */
const PTS = [0.31, 0.74, 1.13, 1.97, 2.53, 3.61, 4.27, 5.38, 0.52, 2.2]
const ok = (x: number) => Number.isFinite(x) && Math.abs(x) < 1e6

/** a and b agree everywhere we can test. */
export function same(a: Ex, b: Ex) {
  let tested = 0
  for (const t of PTS) {
    const va = a.f(t)
    const vb = b.f(t)
    if (!ok(va) || !ok(vb)) continue
    if (Math.abs(va - vb) > 1e-7 * (1 + Math.abs(va))) return false
    tested++
  }
  return tested >= 4
}
/** a and b disagree somewhere, so b really is a wrong answer. */
export function differs(a: Ex, b: Ex) {
  return PTS.some((t) => {
    const va = a.f(t)
    const vb = b.f(t)
    return ok(va) && ok(vb) && Math.abs(va - vb) > 1e-6
  })
}
