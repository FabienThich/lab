/* oxlint-disable react/only-export-components -- question data files: small render helpers live beside the generators */
import type { ReactNode } from 'react'
import { Frac, Sqrt } from '../components/ui'
import { gcd } from '../lib/math'
import type { Rng } from '../lib/rng'
import { piR } from './expr'
import { CastSketch, type ValueLine } from './CastSketch'
import { checkChoices, choose, type Choice, type Kind, type Line, type PStep, type Problem } from './types'

type F3 = 'sin' | 'cos' | 'tan'
const FN: Record<F3, (t: number) => number> = { sin: Math.sin, cos: Math.cos, tan: Math.tan }

/** An exact value n·√r over d (sign carried by n). */
type V = { n: number; r: number; d: number }
const val = (x: V) => (x.n * Math.sqrt(x.r)) / x.d
const v = (n: number, r = 1, d = 1): V => ({ n, r, d })
function VR({ x }: { x: V }) {
  if (x.n === 0) return <>0</>
  const a = Math.abs(x.n)
  const top = x.r === 1 ? `${a}` : a === 1 ? `√${x.r}` : `${a}√${x.r}`
  return (
    <>
      {x.n < 0 && '−'}
      {x.d === 1 ? top : <Frac n={top} d={x.d} />}
    </>
  )
}
const SINCOS: V[] = [v(0), v(1, 1, 2), v(-1, 1, 2), v(1, 2, 2), v(-1, 2, 2), v(1, 3, 2), v(-1, 3, 2), v(1), v(-1)]
const TAN: V[] = [v(0), v(1), v(-1), v(1, 3), v(-1, 3), v(1, 3, 3), v(-1, 3, 3)]

/** Everything about the units: degrees for Grade 11, radians for Grade 12. */
type U = { rad: boolean; x: string; max: number }
export const DEG: U = { rad: false, x: 'θ', max: 360 }
export const RAD: U = { rad: true, x: 'x', max: 360 }
const ang = (deg: number, u: U): ReactNode => {
  if (!u.rad) return `${deg < 0 ? '−' : ''}${Math.abs(deg)}°`
  if (deg === 0) return '0'
  const g = gcd(deg, 180)
  return piR(deg / g, 180 / g)
}
const domain = (u: U) => (u.rad ? <>0 ≤ x ≤ 2π</> : <>0° ≤ θ ≤ 360°</>)

/** All solutions in the domain (every special angle is a multiple of 15°). */
export function solve(fn: F3, value: number): number[] {
  const out: number[] = []
  for (let d = 0; d <= 360; d += 15) {
    const t = (d * Math.PI) / 180
    if (fn === 'tan' && Math.abs(Math.cos(t)) < 1e-9) continue
    if (Math.abs(FN[fn](t) - value) < 1e-9) out.push(d)
  }
  return out
}
export const union = (...sets: number[][]) => [...new Set(sets.flat())].sort((a, b) => a - b)
const setKey = (s: number[]) => `S:${s.join(',')}`
export function SetR({ s, u }: { s: number[]; u: U }) {
  if (s.length === 0) return <>no solution</>
  return (
    <>
      {u.x} = {s.map((d, i) => <span key={d}>{i > 0 && ', '}{ang(d, u)}</span>)}
    </>
  )
}
export const setChoice = (s: number[], u: U, hint?: ReactNode): Choice => ({ key: setKey(s), content: <SetR s={s} u={u} />, hint })

/** The angle a calculator gives (inverse sin / cos / tan), which may be negative. */
const calc = (fn: F3, value: number) => {
  const r = fn === 'sin' ? Math.asin(value) : fn === 'cos' ? Math.acos(value) : Math.atan(value)
  return Math.round((r * 180) / Math.PI)
}
const quadrant = (d: number) => (d < 90 ? 1 : d < 180 ? 2 : d < 270 ? 3 : 4)
const POS: Record<F3, string> = { sin: 'I and II', cos: 'I and IV', tan: 'I and III' }
const NEGQ: Record<F3, string> = { sin: 'III and IV', cos: 'II and III', tan: 'II and IV' }

/** Worked-solution lines for fn(x) = value. */
function solveLines(fn: F3, x: V, u: U): Line[] {
  const value = val(x)
  const sols = solve(fn, value)
  const lhs = <>{fn} {u.x} = <VR x={x} /></>
  if (fn !== 'tan' && Math.abs(value) > 1) return [{ math: <>{lhs}: no solution</>, note: `${fn} is always between −1 and 1` }]
  if (sols.every((d) => d % 90 === 0))
    return [{ math: <>{lhs} → <SetR s={sols} u={u} /></>, note: 'read it off the unit circle: these points are on the axes' }]
  const ref = Math.abs(calc(fn, Math.abs(value)))
  const how = (d: number) => {
    const q = quadrant(d)
    if (q === 1) return <>{ang(ref, u)}</>
    const base = q === 4 ? (u.rad ? '2π' : '360°') : u.rad ? 'π' : '180°'
    return (
      <>
        {base} {q === 3 ? '+' : '−'} {ang(ref, u)} = {ang(d, u)}
      </>
    )
  }
  return [
    { math: <>{lhs}</>, note: '' },
    { math: <>reference angle: {fn} α = <VR x={{ ...x, n: Math.abs(x.n) }} /> → α = {ang(ref, u)}</>, note: 'special triangles' },
    { math: <>{fn} is {value > 0 ? 'positive' : 'negative'} in quadrants {value > 0 ? POS[fn] : NEGQ[fn]}</>, note: 'CAST' },
    { math: <>{u.x} = {sols.map((d, i) => <span key={d}>{i > 0 && ' or '}{how(d)}</span>)}</>, note: 'one angle in each quadrant' },
  ]
}

/** Wrong answer sets for fn(x) = value, each with a hint. */
function wrongSets(fn: F3, x: V, u: U, rng: Rng): { list: Choice[]; fill: () => Choice } {
  const value = val(x)
  const right = solve(fn, value)
  const list: Choice[] = []
  if (Math.abs(value) <= 1 || fn === 'tan') {
    const c = calc(fn, value)
    list.push(setChoice([c], u, 'That’s only the calculator’s answer. Look for every angle in the domain (CAST).'))
    list.push(setChoice(solve(fn, -value), u, <>Check the sign: {fn} {u.x} = <VR x={x} />.</>))
    const ref = Math.abs(calc(fn, Math.abs(value)))
    const four = union([ref, 180 - ref, 180 + ref, 360 - ref].filter((d) => d >= 0 && d <= 360))
    const others = four.filter((d) => !right.includes(d))
    if (right.length === 2 && others.length === 2) list.push(setChoice(union([right[0], others[0]]), u, <>Check CAST: which quadrants make {fn} {value > 0 ? 'positive' : 'negative'}?</>))
    if (four.length === 4) list.push(setChoice(four, u, 'Only two quadrants give the right sign.'))
  }
  const fill = () => {
    const step = rng.pick([30, 45, 90])
    const a = rng.int(0, 360 / step) * step
    const b = rng.int(0, 360 / step) * step
    return setChoice(union(rng.chance(0.5) ? [a] : [a, b]), u, 'Substitute your answers back into the equation to check.')
  }
  return { list, fill }
}

/* ---------- writing equations neatly ---------- */
type Term = { k: number; rad?: number; body?: ReactNode }
function Side({ terms }: { terms: Term[] }) {
  const t = terms.filter((x) => x.k !== 0)
  if (t.length === 0) return <>0</>
  return (
    <>
      {t.map((x, i) => {
        const a = Math.abs(x.k)
        const coef = x.rad && x.rad > 1 ? (a === 1 ? `√${x.rad}` : `${a}√${x.rad}`) : a === 1 && x.body ? '' : `${a}`
        return (
          <span key={i}>
            {i === 0 ? (x.k < 0 ? '−' : '') : x.k < 0 ? ' − ' : ' + '}
            {coef}
            {x.body}
          </span>
        )
      })}
    </>
  )
}
const fb = (fn: F3, u: U, p = 1) => <>{fn}{p === 2 ? '²' : ''} {u.x}</>
const M = ({ children }: { children: ReactNode }) => <span className="math text-xl">{children}</span>

function eqProblem(u: U, eq: ReactNode, steps: PStep[], solution: Line[], lines: ValueLine[], sols: number[], extraCheck?: () => string | null): Problem {
  return {
    prompt: (
      <>
        Solve
        <span className="math my-3 block text-2xl">{eq}</span>
        for <M>{domain(u)}</M>.
      </>
    ),
    steps,
    solution,
    visual: (done) => <CastSketch lines={lines} sols={sols} rad={u.rad} x={u.x} done={done} />,
    hint: 'CAST diagram',
    check: () => checkChoices(steps) ?? extraCheck?.() ?? null,
  }
}

/* ---------- the methods each type covers: a worksheet makes sure every one appears ---------- */
const BASIC = ['Special triangle, positive value', 'Special triangle, negative value (CAST)', 'Tangent equations', 'Values on the axes (0, 1 or −1)']
const LINEAR = ['Move the constant, then divide', 'Isolate when there is a square root']
export const QUADRATIC = ['Common factor', 'Trinomial, both brackets work', 'Trinomial, one bracket has no solution', 'Difference of squares']
const SQUARE = ['Square root both sides, sin or cos', 'Square root both sides, tan']
const PYTH = ['Replace cos² with 1 − sin²', 'Replace sin² with 1 − cos²']

/* ---------- 1. fn(x) = value ---------- */
function basic(rng: Rng, u: U): Problem {
  const fn = rng.pick<F3>(['sin', 'cos', 'tan'])
  const x = rng.pick(fn === 'tan' ? TAN : SINCOS)
  const sols = solve(fn, val(x))
  const w = wrongSets(fn, x, u, rng)
  const steps = [{ ask: 'All the solutions:', choices: choose(rng, setChoice(sols, u), w.list, w.fill) }]
  const method = sols.every((d) => d % 90 === 0) ? BASIC[3] : fn === 'tan' ? BASIC[2] : x.n < 0 ? BASIC[1] : BASIC[0]
  return { ...eqProblem(u, <>{fb(fn, u)} = <VR x={x} /></>, steps, solveLines(fn, x, u), [{ fn, v: val(x) }], sols, () => (sols.length ? null : 'no solutions')), method }
}

/* ---------- 2. linear: A fn(x) + B = C ---------- */
function linear(rng: Rng, u: U): Problem {
  const fn = rng.pick<F3>(['sin', 'cos', 'tan'])
  const x = rng.pick((fn === 'tan' ? TAN : SINCOS).filter((y) => y.n !== 0))
  const m = rng.pick([1, 1, 2, 3])
  const A = x.d * m
  const K = m * x.n // A·value = K·√r
  let eq: ReactNode
  let isolate: ReactNode
  let moved = false // is there a constant to move first?
  let method: string | undefined
  if (x.r === 1) {
    const B = rng.pick([0, rng.int(-6, 6)])
    moved = B !== 0
    if (moved && A > 1) method = LINEAR[0]
    eq = <><Side terms={[{ k: A, body: fb(fn, u) }, { k: B }]} /> = {K + B < 0 ? `−${-(K + B)}` : K + B}</>
    isolate = <><Side terms={[{ k: A, body: fb(fn, u) }]} /> = {K < 0 ? `−${-K}` : K}</>
  } else if (rng.chance(0.5)) {
    moved = true
    method = LINEAR[1]
    eq = <><Side terms={[{ k: A, body: fb(fn, u) }, { k: -K, rad: x.r }]} /> = 0</>
    isolate = <><Side terms={[{ k: A, body: fb(fn, u) }]} /> = <Side terms={[{ k: K, rad: x.r }]} /></>
  } else {
    eq = <><Side terms={[{ k: A, body: fb(fn, u) }]} /> = <Side terms={[{ k: K, rad: x.r }]} /></>
    isolate = eq
  }
  const value = val(x)
  const sols = solve(fn, value)
  const wrongV: Choice[] = [
    { key: `v:${(-value).toFixed(6)}`, content: <>{fb(fn, u)} = <VR x={{ ...x, n: -x.n }} /></>, hint: 'Check the sign when you move a term to the other side.' },
    { key: `v:${(value * A * A).toFixed(6)}`, content: <>{fb(fn, u)} = <Side terms={[{ k: K * A, rad: x.r }]} /></>, hint: `Divide by ${A}; don’t multiply.` },
    x.r > 1
      ? { key: `v:${(x.n / x.d).toFixed(6)}`, content: <>{fb(fn, u)} = <VR x={{ n: x.n, r: 1, d: x.d }} /></>, hint: 'Keep the square root.' }
      : { key: `v:${(x.n * 2).toFixed(6)}`, content: <>{fb(fn, u)} = <VR x={{ n: x.n * 2, r: 1, d: x.d }} /></>, hint: 'Isolate the trig term first, then divide both sides by its coefficient.' },
  ]
  const w = wrongSets(fn, x, u, rng)
  const steps = [
    { ask: <>Step 1: isolate {fn} {u.x}.</>, choices: choose(rng, { key: `v:${value.toFixed(6)}`, content: <>{fb(fn, u)} = <VR x={x} /></> }, wrongV), show: <div className="math text-lg text-muted">{fb(fn, u)} = <VR x={x} /></div> },
    { ask: 'Step 2: all the solutions:', choices: choose(rng, setChoice(sols, u), w.list, w.fill) },
  ]
  const found = solveLines(fn, x, u)
  const solution: Line[] = [
    { math: eq, note: A === 1 && !moved ? 'already isolated' : 'start' },
    ...(moved ? [{ math: isolate, note: 'move the constant to the other side' }] : []),
    ...(A === 1 ? [] : [{ math: <>{fb(fn, u)} = <VR x={x} /></>, note: `divide both sides by ${A}` }]),
    // a value on the axes has a single line, which is also the answer
    ...(found.length > 1 ? found.slice(1) : found),
  ]
  return { ...eqProblem(u, eq, steps, solution, [{ fn, v: value }], sols, () => (sols.length ? null : 'no solutions')), method }
}

/* ---------- 3. quadratics ---------- */
type Root = { n: number; d: number } // value n/d
const R = (n: number, d = 1): Root => ({ n, d })
const rootV = (r: Root) => r.n / r.d
/** (d1·f − n1)(d2·f − n2) */
function Factored({ a, b, fn, u }: { a: Root; b: Root; fn: F3; u: U }) {
  const f = (r: Root) =>
    r.n === 0 ? <>{fb(fn, u)}</> : <>(<Side terms={[{ k: r.d, body: fb(fn, u) }, { k: -r.n }]} />)</>
  return <>{f(a)}{f(b)} = 0</>
}
const expand = (a: Root, b: Root): [number, number, number] => [a.d * b.d, -(a.d * b.n + b.d * a.n), a.n * b.n]
const polyKey = (p: [number, number, number]) => {
  const g = gcd(gcd(p[0], p[1]), p[2]) || 1
  const s = p[0] < 0 ? -1 : 1
  return `P:${p.map((c) => (s * c) / g).join(',')}`
}
function Poly({ p, fn, u }: { p: [number, number, number]; fn: F3; u: U }) {
  return <><Side terms={[{ k: p[0], body: fb(fn, u, 2) }, { k: p[1], body: fb(fn, u) }, { k: p[2] }]} /> = 0</>
}
const rootX = (r: Root): V => (r.d === 2 ? v(r.n, 1, 2) : v(r.n))

function pickRoots(rng: Rng, fn: F3, allowBig: boolean): [Root, Root] {
  const pool = fn === 'tan' ? [R(0), R(1), R(-1)] : [R(0), R(1, 2), R(-1, 2), R(1), R(-1), ...(allowBig ? [R(2), R(-2)] : [])]
  for (;;) {
    const a = rng.pick(pool), b = rng.pick(pool)
    if (rootV(a) === rootV(b)) continue
    if (a.d === 2 && b.d === 2) continue // keeps every coefficient a whole number
    return [a, b]
  }
}

function factorSteps(rng: Rng, fn: F3, a: Root, b: Root, u: U, ask: ReactNode): PStep {
  const right = expand(a, b)
  const wrong: Choice[] = [
    { key: polyKey(expand(R(-a.n, a.d), R(-b.n, b.d))), content: <Factored a={R(-a.n, a.d)} b={R(-b.n, b.d)} fn={fn} u={u} />, hint: 'Expand your brackets to check: the signs are switched.' },
    { key: polyKey(expand(R(a.n, b.d), R(b.n, a.d))), content: <Factored a={R(a.n, b.d)} b={R(b.n, a.d)} fn={fn} u={u} />, hint: 'Expand to check: the numbers are in the wrong brackets.' },
    { key: polyKey(expand(a, R(-b.n, b.d))), content: <Factored a={a} b={R(-b.n, b.d)} fn={fn} u={u} />, hint: 'Expand to check the middle term.' },
    { key: polyKey(expand(R(-a.n, a.d), b)), content: <Factored a={R(-a.n, a.d)} b={b} fn={fn} u={u} />, hint: 'Expand to check the middle term.' },
  ]
  const fill = (): Choice => {
    const pool = [R(0), R(1), R(-1), R(2), R(-2), R(1, 2), R(-1, 2), R(3), R(-3)]
    const p = rng.pick(pool), q = rng.pick(pool)
    return { key: polyKey(expand(p, q)), content: <Factored a={p} b={q} fn={fn} u={u} />, hint: 'Expand your brackets: do you get the original equation back?' }
  }
  return {
    ask,
    choices: choose(rng, { key: polyKey(right), content: <Factored a={a} b={b} fn={fn} u={u} /> }, wrong, fill),
    show: <div className="math text-lg text-muted"><Factored a={a} b={b} fn={fn} u={u} /></div>,
  }
}

function solveStep(rng: Rng, fn: F3, a: Root, b: Root, u: U): { step: PStep; sols: number[]; lines: Line[] } {
  const sa = solve(fn, rootV(a)), sb = solve(fn, rootV(b))
  const sols = union(sa, sb)
  const wrong: Choice[] = [
    setChoice(sa, u, 'That’s only one bracket. Set each bracket equal to 0.'),
    setChoice(sb, u, 'That’s only one bracket. Set each bracket equal to 0.'),
    setChoice(union(solve(fn, -rootV(a)), solve(fn, -rootV(b))), u, 'Check the signs: a bracket like (2 sin x − 1) = 0 gives a positive value, sin x = 1 over 2.'),
  ]
  const w = wrongSets(fn, rootX(a), u, rng)
  return {
    step: { ask: 'All the solutions:', choices: choose(rng, setChoice(sols, u), wrong, w.fill) },
    sols,
    lines: [...solveLines(fn, rootX(a), u).slice(-1), ...solveLines(fn, rootX(b), u).slice(-1)].map((l, i) => ({ ...l, note: i === 0 ? 'first bracket = 0' : 'second bracket = 0' })),
  }
}

export function quadratic(rng: Rng, u: U): Problem {
  const fn = rng.pick<F3>(['sin', 'cos', 'sin', 'cos', 'tan'])
  const [a, b] = pickRoots(rng, fn, true)
  const p = expand(a, b)
  const eq = <Poly p={p} fn={fn} u={u} />
  const s = solveStep(rng, fn, a, b, u)
  const steps = [factorSteps(rng, fn, a, b, u, 'Step 1: factor.'), s.step]
  const solution: Line[] = [
    { math: eq, note: <>a quadratic in {fn} {u.x}: let y = {fn} {u.x}, then factor <Side terms={[{ k: p[0], body: 'y²' }, { k: p[1], body: 'y' }, { k: p[2] }]} /> = 0</> },
    { math: <Factored a={a} b={b} fn={fn} u={u} />, note: 'factor' },
    { math: <>{fb(fn, u)} = <VR x={rootX(a)} /> or {fb(fn, u)} = <VR x={rootX(b)} /></>, note: 'set each bracket equal to 0' },
    ...s.lines,
    { math: <SetR s={s.sols} u={u} />, note: 'all the solutions together' },
  ]
  const method = a.n === 0 || b.n === 0 ? QUADRATIC[0] : p[1] === 0 ? QUADRATIC[3] : Math.max(Math.abs(rootV(a)), Math.abs(rootV(b))) > 1 ? QUADRATIC[2] : QUADRATIC[1]
  const made = eqProblem(u, eq, steps, solution, [{ fn, v: rootV(a) }, { fn, v: rootV(b) }], s.sols, () => {
    for (const d of s.sols) {
      const y = FN[fn]((d * Math.PI) / 180)
      if (Math.abs(p[0] * y * y + p[1] * y + p[2]) > 1e-9) return `x = ${d} doesn't satisfy the equation`
    }
    return null
  })
  return { ...made, method }
}

/* ---------- 4. squares: D·fn²(x) = N ---------- */
export function square(rng: Rng, u: U): Problem {
  const fn = rng.pick<F3>(['sin', 'cos', 'tan'])
  const x = rng.pick(fn === 'tan' ? [v(1), v(1, 3), v(1, 3, 3)] : [v(1, 1, 2), v(1, 2, 2), v(1, 3, 2)])
  const c = val(x) ** 2
  // c = N/D in lowest terms
  const D = [1, 2, 3, 4].find((d) => Math.abs(c * d - Math.round(c * d)) < 1e-9)!
  const N = Math.round(c * D)
  const eq = rng.chance(0.5) ? <><Side terms={[{ k: D, body: fb(fn, u, 2) }, { k: -N }]} /> = 0</> : <><Side terms={[{ k: D, body: fb(fn, u, 2) }]} /> = {N}</>
  const pos = solve(fn, val(x)), negs = solve(fn, -val(x))
  const sols = union(pos, negs)
  const cR = D === 1 ? `${N}` : <Frac n={N} d={D} />
  const steps: PStep[] = [
    {
      ask: <>Step 1: {fn} {u.x} = …</>,
      choices: choose(rng, { key: 'pm', content: <>± <VR x={x} /></> }, [
        { key: 'plus', content: <VR x={x} />, hint: 'A square root has two answers: + and −.' },
        { key: 'c', content: <>± {cR}</>, hint: <>Take the square root of both sides: {fn}² = {cR} means {fn} = ±<Sqrt>{cR}</Sqrt>.</> },
      ]),
      show: <div className="math text-lg text-muted">{fb(fn, u)} = ± <VR x={x} /></div>,
    },
    { ask: 'Step 2: all the solutions:', choices: choose(rng, setChoice(sols, u), [setChoice(pos, u, 'Don’t forget the negative square root.'), setChoice(negs, u, 'Don’t forget the positive square root.')], wrongSets(fn, x, u, rng).fill) },
  ]
  const solution: Line[] = [
    { math: eq, note: 'start' },
    { math: <>{fb(fn, u, 2)} = {cR}</>, note: 'isolate the square' },
    { math: <>{fb(fn, u)} = ± <VR x={x} /></>, note: 'square root both sides: two signs!' },
    { math: <SetR s={sols} u={u} />, note: 'the + value and the − value together: one angle in every quadrant' },
  ]
  return { ...eqProblem(u, eq, steps, solution, [{ fn, v: val(x) }, { fn, v: -val(x) }], sols), method: SQUARE[fn === 'tan' ? 1 : 0] }
}

/* ---------- 5. Pythagorean substitution: A cos² x + … in terms of sin x ---------- */
function pythSub(rng: Rng, u: U): Problem {
  const fn = rng.pick<F3>(['sin', 'cos'])
  const g: F3 = fn === 'sin' ? 'cos' : 'sin'
  const [a, b] = pickRoots(rng, fn, false)
  const [A, B, C] = expand(a, b) // A f² + B f + C = 0
  // replace f² with 1 − g²: −A g² + B f + (A + C) = 0, then multiply by −1
  const eq = <><Side terms={[{ k: A, body: fb(g, u, 2) }, { k: -B, body: fb(fn, u) }, { k: -(A + C) }]} /> = 0</>
  const s = solveStep(rng, fn, a, b, u)
  const right: [number, number, number] = [A, B, C]
  const plusOne: [number, number, number] = [-A, B, -A - C - A] // used g² = 1 + f²
  const dropOne: [number, number, number] = [-A, B, -(A + C)] // used g² = f²
  const steps: PStep[] = [
    {
      ask: <>Step 1: replace {g}² {u.x} and write the equation using only {fn} {u.x}.</>,
      choices: choose(rng, { key: polyKey(right), content: <Poly p={right} fn={fn} u={u} /> }, [
        { key: polyKey(plusOne), content: <Poly p={plusOne} fn={fn} u={u} />, hint: <>{g}² = 1 − {fn}², not 1 + {fn}².</> },
        { key: polyKey(dropOne), content: <Poly p={dropOne} fn={fn} u={u} />, hint: <>{g}² = 1 − {fn}²: don’t drop the 1.</> },
        { key: polyKey([A, -B, C]), content: <Poly p={[A, -B, C]} fn={fn} u={u} />, hint: 'When you multiply both sides by −1, every sign changes.' },
        { key: polyKey([A, B, -C]), content: <Poly p={[A, B, -C]} fn={fn} u={u} />, hint: 'Collect the constants carefully: the 1 from 1 − ' + fn + '² gets multiplied too.' },
        { key: polyKey([A, B, C + A]), content: <Poly p={[A, B, C + A]} fn={fn} u={u} />, hint: 'Multiply the bracket out fully: ' + A + '(1 − ' + fn + '²) gives a constant too.' },
      ]),
      show: <div className="math text-lg text-muted"><Poly p={right} fn={fn} u={u} /></div>,
    },
    factorSteps(rng, fn, a, b, u, 'Step 2: factor.'),
    s.step,
  ]
  const solution: Line[] = [
    { math: eq, note: `two different functions: replace ${g}² with 1 − ${fn}²` },
    { math: <><Side terms={[{ k: A, body: <>(1 − {fb(fn, u, 2)})</> }, { k: -B, body: fb(fn, u) }, { k: -(A + C) }]} /> = 0</>, note: 'from sin² + cos² = 1' },
    { math: <Poly p={right} fn={fn} u={u} />, note: 'expand, collect, and multiply by −1' },
    { math: <Factored a={a} b={b} fn={fn} u={u} />, note: 'factor' },
    ...s.lines,
    { math: <SetR s={s.sols} u={u} />, note: 'all the solutions' },
  ]
  const made = eqProblem(u, eq, steps, solution, [{ fn, v: rootV(a) }, { fn, v: rootV(b) }], s.sols, () => {
    for (const d of s.sols) {
      const t = (d * Math.PI) / 180
      if (Math.abs(A * FN[g](t) ** 2 - B * FN[fn](t) - (A + C)) > 1e-9) return `x = ${d} doesn't satisfy the original equation`
    }
    return null
  })
  return { ...made, method: PYTH[fn === 'sin' ? 0 : 1] }
}

/* ---------- 6. Grade 12: double angle equations ---------- */
function doubleEq(rng: Rng): Problem {
  const u = RAD
  if (rng.chance(0.5)) {
    // sin 2x = c·sin x   or   sin 2x = c·cos x
    const withSin = rng.chance(0.5)
    const c = rng.pick([v(1), v(-1), v(1, 2), v(-1, 2), v(1, 3), v(-1, 3)])
    const f: F3 = withSin ? 'sin' : 'cos'
    const g: F3 = withSin ? 'cos' : 'sin'
    const half: V = { ...c, d: 2 }
    const sols = union(solve(f, 0), solve(g, val(half)))
    const cT = <Side terms={[{ k: c.n, rad: c.r, body: fb(f, u) }]} />
    const eq = <>sin 2x = {cT}</>
    const steps: PStep[] = [
      {
        ask: 'Step 1: rewrite sin 2x.',
        choices: choose(rng, { key: 'r', content: <>2 sin x cos x = {cT}</> }, [
          { key: 'w1', content: <>2 sin x = {cT}</>, hint: 'sin 2x is not 2 sin x. Use sin 2x = 2 sin x cos x.' },
          { key: 'w2', content: <>sin x cos x = {cT}</>, hint: 'Don’t forget the 2: sin 2x = 2 sin x cos x.' },
        ]),
        show: <div className="math text-lg text-muted">2 sin x cos x = {cT}</div>,
      },
      {
        ask: 'Step 2: what next?',
        choices: choose(rng, { key: 'r', content: <>{fb(f, u)}(<Side terms={[{ k: 2, body: fb(g, u) }, { k: -c.n, rad: c.r }]} />) = 0</> }, [
          { key: 'w1', content: <>divide by {fb(f, u)}: <Side terms={[{ k: 2, body: fb(g, u) }]} /> = <Side terms={[{ k: c.n, rad: c.r }]} /></>, hint: `Dividing by ${f} x throws away the solutions where ${f} x = 0. Move everything to one side and factor instead.` },
          { key: 'w2', content: <>{fb(f, u)}(<Side terms={[{ k: 2, body: fb(g, u) }, { k: c.n, rad: c.r }]} />) = 0</>, hint: 'Check the sign when you move the term to the left side.' },
          { key: 'w3', content: <>{fb(g, u)}(<Side terms={[{ k: 2, body: fb(f, u) }, { k: -c.n, rad: c.r }]} />) = 0</>, hint: `The common factor is ${f} x: it appears on both sides.` },
        ]),
        show: <div className="math text-lg text-muted">{fb(f, u)}(<Side terms={[{ k: 2, body: fb(g, u) }, { k: -c.n, rad: c.r }]} />) = 0</div>,
      },
      {
        ask: 'Step 3: all the solutions:',
        choices: choose(rng, setChoice(sols, u), [
          setChoice(solve(g, val(half)), u, `You lost the solutions from ${f} x = 0.`),
          setChoice(solve(f, 0), u, 'That’s only the first factor.'),
          setChoice(union(solve(f, 0), solve(g, -val(half))), u, 'Check the sign in the second factor.'),
        ], wrongSets(g, half, u, rng).fill),
      },
    ]
    const solution: Line[] = [
      { math: <>2 sin x cos x = {cT}</>, note: 'sin 2x = 2 sin x cos x' },
      { math: <>2 sin x cos x {c.n < 0 ? '+' : '−'} <Side terms={[{ k: Math.abs(c.n), rad: c.r, body: fb(f, u) }]} /> = 0</>, note: 'everything on one side (never divide by a trig function: you’d lose solutions)' },
      { math: <>{fb(f, u)}(<Side terms={[{ k: 2, body: fb(g, u) }, { k: -c.n, rad: c.r }]} />) = 0</>, note: 'common factor' },
      { math: <>{fb(f, u)} = 0 or {fb(g, u)} = <VR x={half} /></>, note: 'each factor = 0' },
      ...solveLines(f, v(0), u).slice(-1),
      ...solveLines(g, half, u).slice(-1),
      { math: <SetR s={sols} u={u} />, note: 'all together' },
    ]
    return eqProblem(u, eq, steps, solution, [{ fn: f, v: 0 }, { fn: g, v: val(half) }], sols, () => {
      for (const d of sols) {
        const t = (d * Math.PI) / 180
        if (Math.abs(Math.sin(2 * t) - val(c) * FN[f](t)) > 1e-9) return `x = ${d} fails`
      }
      return null
    })
  }
  // cos 2x = a·f(x) + b, with f = sin or cos
  const fn = rng.pick<F3>(['sin', 'cos'])
  const [r1, r2] = pickRoots(rng, fn, false)
  const v1 = rootV(r1), v2 = rootV(r2)
  const A = fn === 'sin' ? -2 * (v1 + v2) : 2 * (v1 + v2)
  const Bc = fn === 'sin' ? 2 * v1 * v2 + 1 : -2 * v1 * v2 - 1
  const eq = <>cos 2x = <Side terms={[{ k: A, body: fb(fn, u) }, { k: Bc }]} /></>
  const form = fn === 'sin' ? '1 − 2sin² x' : '2cos² x − 1'
  const s = solveStep(rng, fn, r1, r2, u)
  const steps: PStep[] = [
    {
      ask: 'Step 1: which version of cos 2x?',
      choices: choose(rng, { key: form, content: <>cos 2x = {form}</> }, [
        { key: fn === 'sin' ? '2cos² x − 1' : '1 − 2sin² x', content: <>cos 2x = {fn === 'sin' ? '2cos² x − 1' : '1 − 2sin² x'}</>, hint: `Pick the version that uses ${fn} x, like the right side.` },
        { key: 'cos² x − sin² x', content: <>cos 2x = cos² x − sin² x</>, hint: 'This leaves two different functions. Pick a version with only one.' },
        { key: '2 cos x', content: <>cos 2x = 2 cos x</>, hint: 'cos 2x is not 2 cos x.' },
      ]),
      show: <div className="math text-lg text-muted">cos 2x = {form}</div>,
    },
    factorSteps(rng, fn, r1, r2, u, 'Step 2: move everything to one side and factor.'),
    s.step,
  ]
  const solution: Line[] = [
    { math: <>{form} = <Side terms={[{ k: A, body: fb(fn, u) }, { k: Bc }]} /></>, note: `use the version of cos 2x written with ${fn} x` },
    { math: <Poly p={expand(r1, r2)} fn={fn} u={u} />, note: 'move everything to one side' },
    { math: <Factored a={r1} b={r2} fn={fn} u={u} />, note: 'factor' },
    ...s.lines,
    { math: <SetR s={s.sols} u={u} />, note: 'all the solutions' },
  ]
  return eqProblem(u, eq, steps, solution, [{ fn, v: v1 }, { fn, v: v2 }], s.sols, () => {
    for (const d of s.sols) {
      const t = (d * Math.PI) / 180
      if (Math.abs(Math.cos(2 * t) - (A * FN[fn](t) + Bc)) > 1e-9) return `x = ${d} fails`
    }
    // every real solution must be listed
    for (let d = 0; d <= 360; d += 15) {
      const t = (d * Math.PI) / 180
      if (Math.abs(Math.cos(2 * t) - (A * FN[fn](t) + Bc)) < 1e-9 && !s.sols.includes(d)) return `missing x = ${d}`
    }
    if (!Number.isInteger(A) || !Number.isInteger(Bc)) return 'coefficients are not whole numbers'
    return null
  })
}

export const trigEquation11: Kind[] = [
  { id: 'basic', label: 'sin θ = value', group: 'Equations (degrees)', methods: BASIC, make: (rng) => basic(rng, DEG) },
  { id: 'lin', label: 'Linear', group: 'Equations (degrees)', methods: LINEAR, make: (rng) => linear(rng, DEG) },
  { id: 'quad', label: 'Quadratic (factor)', group: 'Equations (degrees)', methods: QUADRATIC, make: (rng) => quadratic(rng, DEG) },
  { id: 'sq', label: 'Squares: ±', group: 'Equations (degrees)', methods: SQUARE, make: (rng) => square(rng, DEG) },
  { id: 'sub', label: 'Use sin² + cos² = 1', group: 'Equations (degrees)', methods: PYTH, make: (rng) => pythSub(rng, DEG) },
]
export const trigEquation12: Kind[] = [
  { id: 'linr', label: 'Linear', group: 'Equations (radians)', methods: LINEAR, make: (rng) => linear(rng, RAD) },
  { id: 'quadr', label: 'Quadratic (factor)', group: 'Equations (radians)', methods: QUADRATIC, make: (rng) => quadratic(rng, RAD) },
  { id: 'sqr', label: 'Squares: ±', group: 'Equations (radians)', methods: SQUARE, make: (rng) => square(rng, RAD) },
  { id: 'subr', label: 'Use sin² + cos² = 1', group: 'Equations (radians)', methods: PYTH, make: (rng) => pythSub(rng, RAD) },
  { id: 'dbleq', label: 'Double angle', group: 'Equations (radians)', make: doubleEq },
]
