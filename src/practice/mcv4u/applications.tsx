/* oxlint-disable react/only-export-components -- question data file: small render helpers live beside the generators */
import type { ReactNode } from 'react'
import { Frac } from '../../components/ui'
import type { Rng } from '../../lib/rng'
import { Big, nm, numChoices } from '../fmt'
import { checkChoices, choose, type Kind, type Line, type PStep, type Problem } from '../types'

/* MCV4U: applications of derivatives. Proved on optimization (max where the slope is 0) and related-rates. */

const prob = (prompt: ReactNode, steps: PStep[], solution: Line[], extra?: () => string | null): Problem => ({
  prompt, steps, solution, check: () => checkChoices(steps) ?? extra?.() ?? null,
})
const showLine = (x: ReactNode) => <div className="math text-lg text-muted">{x}</div>
const PI = Math.PI
const sgn = (x: number) => (x < 0 ? '−' : '+')
/** the factor (x − p), or just x when p = 0 */
const fac = (p: number) => (p === 0 ? 'x' : `(x ${p > 0 ? '−' : '+'} ${Math.abs(p)})`)
/** ax² + bx + c with zero terms left out */
const f2 = (a: number, B: number) => `${nm(6 * a)}x${B ? ` ${sgn(2 * B)} ${nm(Math.abs(2 * B))}` : ''}`
const q2 = (a: number, b: number, c: number, v = 'x') => `${nm(a)}${v}²${b ? ` ${sgn(b)} ${Math.abs(b) === 1 ? '' : nm(Math.abs(b))}${v}` : ''}${c ? ` ${sgn(c)} ${Math.abs(c)}` : ''}`

/* ---------- a cubic with integer critical points: f′(x) = 3a(x − p)(x − q) ---------- */
function cubic(rng: Rng) {
  const a = rng.pick([1, 1, -1, 2, -2])
  let p = 0, q = 0
  while (p === q || (p + q) % 2 !== 0) { p = rng.int(-4, 3); q = rng.int(-3, 5) }
  if (p > q) [p, q] = [q, p]
  // f = a x³ − (3a/2)(p+q) x² + 3a p q x + d
  const B = (-3 * a * (p + q)) / 2, C = 3 * a * p * q, d = rng.int(-8, 8)
  const f = (x: number) => a * x ** 3 + B * x * x + C * x + d
  const df = (x: number) => 3 * a * (x - p) * (x - q)
  const r = <>f(x) = {a === 1 ? '' : a === -1 ? '−' : nm(a)}x³{B ? ` ${sgn(B)} ${Math.abs(B) === 1 ? '' : nm(Math.abs(B))}x²` : ''}{C ? ` ${sgn(C)} ${Math.abs(C) === 1 ? '' : Math.abs(C)}x` : ''}{d ? ` ${sgn(d)} ${Math.abs(d)}` : ''}</>
  return { a, p, q, B, C, d, f, df, r }
}

function crit12(rng: Rng): Problem {
  const c = cubic(rng)
  // a > 0: max at p (left), min at q; a < 0: min at p, max at q
  const [maxX, minX] = c.a > 0 ? [c.p, c.q] : [c.q, c.p]
  const txt = (mx: number, mn: number) => `local max at x = ${nm(mx)}, local min at x = ${nm(mn)}`
  const steps: PStep[] = [
    { ask: 'Step 1: the critical numbers', choices: choose(rng, { key: 'ok', content: `x = ${nm(c.p)} and x = ${nm(c.q)}` }, [
      { key: 'neg', content: `x = ${nm(-c.p)} and x = ${nm(-c.q)}`, hint: 'Set each factor of f′(x) to 0: x − p = 0 gives x = p.' },
      { key: 'f0', content: `x = ${nm(c.p + 1)} and x = ${nm(c.q + 1)}`, hint: 'Critical numbers are where f′(x) = 0, not where f(x) = 0.' },
      { key: 'one', content: `x = ${nm((c.p + c.q) / 2)} only`, hint: 'That’s where f″ = 0 (the inflection point). Solve f′(x) = 0.' },
    ]), show: showLine(`f′(x) = ${nm(3 * c.a)}${fac(c.p)}${fac(c.q)} = 0 → x = ${nm(c.p)}, ${nm(c.q)}`) },
    { ask: 'Step 2: classify them', choices: choose(rng, { key: 'ok', content: txt(maxX, minX) }, [
      { key: 'sw', content: txt(minX, maxX), hint: `Test f′ on each side, or use f″: f″(x) = ${f2(c.a, c.B)}.` },
      { key: 'both', content: `local maximums at both`, hint: 'Between a max and a min of a cubic the slope changes sign each time.' },
      { key: 'none', content: `neither: they are inflection points`, hint: 'f′ changes sign at each of them, so they are turning points.' },
    ]) },
  ]
  return prob(<>Find and classify the critical points of<Big>{c.r}</Big></>, steps, [
    { math: <>f′(x) = {q2(3 * c.a, 2 * c.B, c.C)} = {nm(3 * c.a)}{fac(c.p)}{fac(c.q)}</>, note: 'differentiate and factor' },
    { math: <>f″({nm(maxX)}) = {nm(6 * c.a * maxX + 2 * c.B)} &lt; 0 → max; f″({nm(minX)}) = {nm(6 * c.a * minX + 2 * c.B)} &gt; 0 → min</>, note: 'second derivative test: concave down is a hilltop, concave up a valley' },
  ], () => (c.df(c.p) === 0 && c.df(c.q) === 0 && 6 * c.a * maxX + 2 * c.B < 0 ? null : 'classification wrong'))
}

function incdec12(rng: Rng): Problem {
  const c = cubic(rng)
  const outer = `x < ${nm(c.p)} or x > ${nm(c.q)}`, inner = `${nm(c.p)} < x < ${nm(c.q)}`
  const inc = c.a > 0 ? outer : inner
  const steps: PStep[] = [{ ask: 'f is increasing for', choices: choose(rng, { key: 'ok', content: inc }, [
    { key: 'flip', content: c.a > 0 ? inner : outer, hint: 'That’s where f′ < 0 (decreasing). Test a value in each interval.' },
    { key: 'half', content: `x > ${nm(c.q)} only`, hint: 'Check the interval on the far left too.' },
    { key: 'all', content: 'all real numbers', hint: 'f′ changes sign at the critical numbers.' },
  ]) }]
  return prob(<>On which intervals is this function increasing?<Big>{c.r}</Big></>, steps, [
    { math: <>f′(x) = {nm(3 * c.a)}{fac(c.p)}{fac(c.q)}</>, note: 'zeros at the critical numbers split the number line' },
    { math: <>signs of f′: {c.a > 0 ? '+ − +' : '− + −'}</>, note: 'increasing where f′ > 0' },
    { math: <>{inc}</>, note: '' },
  ], () => (Math.sign(c.df(c.q + 1)) === Math.sign(c.a) ? null : 'sign wrong'))
}

function concave12(rng: Rng): Problem {
  const c = cubic(rng)
  const xi = (c.p + c.q) / 2
  const up = c.a > 0 ? `x > ${nm(xi)}` : `x < ${nm(xi)}`
  const steps: PStep[] = [
    { ask: 'Step 1: the inflection point is at x =', choices: numChoices(rng, xi, [[c.p, 'That’s a critical number (f′ = 0). Inflection points come from f″ = 0.'], [c.q, 'Solve f″(x) = 0.'], [-xi || xi + 2, 'Check the sign when solving f″(x) = 0.']], (x) => nm(x, 2)), show: showLine(`f″(x) = ${f2(c.a, c.B)} = 0 → x = ${nm(xi)}`) },
    { ask: 'Step 2: concave up for', choices: choose(rng, { key: 'ok', content: up }, [
      { key: 'flip', content: c.a > 0 ? `x < ${nm(xi)}` : `x > ${nm(xi)}`, hint: 'Concave up where f″ > 0: test a value.' },
      { key: 'all', content: 'all real numbers', hint: 'A cubic changes concavity once.' },
      { key: 'crit', content: `${nm(c.p)} < x < ${nm(c.q)}`, hint: 'Concavity comes from f″, not f′.' },
    ]) },
  ]
  return prob(<>Find the inflection point and where the function is concave up:<Big>{c.r}</Big></>, steps, [
    { math: <>f″(x) = {f2(c.a, c.B)}</>, note: 'differentiate twice' },
    { math: <>x = {nm(xi)}, and f″ changes sign there</>, note: 'f″ > 0: concave up (holds water); f″ < 0: concave down' },
  ], () => (Math.abs(6 * c.a * xi + 2 * c.B) < 1e-9 ? null : 'inflection wrong'))
}

/* =================== Optimization =================== */
function opt12(rng: Rng): Problem {
  const mode = rng.pick(['river', 'fence', 'box', 'sum'] as const)
  if (mode === 'river') {
    const P = rng.pick([200, 240, 300, 400, 600, 800])
    const x = P / 4, A = x * (P - 2 * x)
    const steps: PStep[] = [{ ask: 'Maximum area:', choices: numChoices(rng, A, [[(P / 4) ** 2, 'With the river as one side, the best shape isn’t a square: the side along the river is twice as long.'], [(P / 3) ** 2, 'Write A in terms of x and set A′ = 0.'], [x * (P - x), 'Only two widths and one length use fencing: L = P − 2x.']], (v) => `${nm(v)} m²`) }]
    return prob(<>A farmer has {P} m of fencing to enclose a rectangular field along a straight river. No fence is needed along the river. What is the largest possible area?</>, steps, [
      { math: <>A = x({P} − 2x) = {P}x − 2x²</>, note: 'x = each side touching the river; the far side uses the rest' },
      { math: <>A′ = {P} − 4x = 0 → x = {nm(x)} m</>, note: 'the maximum is where the slope is 0 (A″ = −4 < 0)' },
      { math: <>A = {nm(x)} × {nm(P - 2 * x)} = {nm(A)} m²</>, note: '' },
    ])
  }
  if (mode === 'fence') {
    const P = rng.pick([40, 60, 80, 100, 120, 200])
    const s = P / 4, A = s * s
    const steps: PStep[] = [{ ask: 'Maximum area:', choices: numChoices(rng, A, [[(P / 2) ** 2, 'Two lengths and two widths share the perimeter: l + w = half of P.'], [(P / 3) * (P / 6), 'Set A′ = 0: the best rectangle is a square.'], [P * P, 'A = lw with l + w = P ÷ 2.']], (v) => `${nm(v)} m²`) }]
    return prob(<>What is the largest rectangular area you can enclose with {P} m of fence?</>, steps, [
      { math: <>2l + 2w = {P} → l = {P / 2} − w; A = w({P / 2} − w)</>, note: 'one variable' },
      { math: <>A′ = {P / 2} − 2w = 0 → w = {nm(s)}, l = {nm(s)}</>, note: 'a square' },
      { math: <>A = {nm(A)} m²</>, note: '' },
    ])
  }
  if (mode === 'box') {
    const L = rng.pick([12, 18, 24, 30, 36, 60])
    const x = L / 6, V = x * (L - 2 * x) ** 2
    const steps: PStep[] = [{ ask: 'Cut squares of side', choices: numChoices(rng, x, [[L / 4, 'Set V′ = 0 and solve; L ÷ 4 makes the base too small.'], [L / 2, 'At L ÷ 2 the base vanishes: V = 0 (a minimum).'], [L / 3, 'Check: V′ = 0 at x = L ÷ 6.']], (v) => `${nm(v, 2)} cm`) }]
    return prob(<>An open box is made from a {L} cm by {L} cm sheet by cutting equal squares from the corners and folding up the sides. What size of square gives the largest volume?</>, steps, [
      { math: <>V = x({L} − 2x)²</>, note: 'height x, base (L − 2x) by (L − 2x)' },
      { math: <>V′ = ({L} − 2x)² − 4x({L} − 2x) = ({L} − 2x)({L} − 6x)</>, note: 'product rule, then factor' },
      { math: <>x = <Frac n={L} d="6" /> = {nm(x)} cm (x = {L / 2} gives V = 0)</>, note: `V = ${nm(V)} cm³` },
    ], () => (Math.abs((L - 2 * x) * (L - 6 * x)) < 1e-9 ? null : 'not stationary'))
  }
  const S = rng.pick([20, 30, 40, 50, 64, 100])
  const P = (S / 2) ** 2
  const steps: PStep[] = [{ ask: 'Largest product:', choices: numChoices(rng, P, [[S * S / 2, 'Write P = x(S − x) and set P′ = 0.'], [(S - 1), 'The best split is equal halves.'], [(S / 2) * (S / 2 + 1), 'Both numbers are S ÷ 2.']], (v) => nm(v)) }]
  return prob(<>Two numbers add to {S}. What is the largest possible product?</>, steps, [
    { math: <>P = x({S} − x) = {S}x − x²</>, note: '' },
    { math: <>P′ = {S} − 2x = 0 → x = {S / 2}</>, note: 'both numbers are equal' },
    { math: <>P = {S / 2} × {S / 2} = {nm(P)}</>, note: '' },
  ])
}

/* =================== Related rates =================== */
function rr12(rng: Rng): Problem {
  const mode = rng.pick(['ripple', 'balloon', 'ladder'] as const)
  if (mode === 'ripple') {
    const dr = rng.pick([2, 3, 4, 5]), r = rng.pick([4, 5, 6, 8, 10, 12])
    const dA = 2 * PI * r * dr
    const steps: PStep[] = [{ ask: <><Frac n="dA" d="dt" /> ≈</>, choices: numChoices(rng, dA, [[PI * r * r, 'That’s the area; you need how fast it changes.'], [2 * PI * dr, 'Multiply by r too: dA/dt = 2πr dr/dt.'], [PI * r * dr, 'The derivative of πr² is 2πr.']], (v) => `${nm(v, 1)} cm²/s`) }]
    return prob(<>A ripple spreads out in a circle. Its radius grows at {dr} cm/s. How fast is the area growing when the radius is {r} cm?</>, steps, [
      { math: <>A = πr² → <Frac n="dA" d="dt" /> = 2πr <Frac n="dr" d="dt" /></>, note: 'differentiate both sides with respect to time (chain rule)' },
      { math: <><Frac n="dA" d="dt" /> = 2π({r})({dr}) ≈ {nm(dA, 1)} cm²/s</>, note: 'substitute only after differentiating' },
    ])
  }
  if (mode === 'balloon') {
    const dV = rng.pick([50, 100, 120, 200]), r = rng.pick([3, 4, 5, 6, 10])
    const dr = dV / (4 * PI * r * r)
    const steps: PStep[] = [{ ask: <><Frac n="dr" d="dt" /> ≈</>, choices: numChoices(rng, dr, [[dV / ((4 / 3) * PI * r ** 3), 'Differentiate V first: dV/dt = 4πr² dr/dt.'], [dV * 4 * PI * r * r, 'Divide by 4πr², don’t multiply.'], [dV / (4 * PI * r), 'Square the radius.']], (v) => `${nm(v, 3)} cm/s`) }]
    return prob(<>A spherical balloon is inflated at {dV} cm³/s. How fast is the radius increasing when r = {r} cm?</>, steps, [
      { math: <>V = <Frac n="4" d="3" />πr³ → <Frac n="dV" d="dt" /> = 4πr² <Frac n="dr" d="dt" /></>, note: 'chain rule with respect to t' },
      { math: <>{dV} = 4π({r})² <Frac n="dr" d="dt" /> → <Frac n="dr" d="dt" /> ≈ {nm(dr, 3)} cm/s</>, note: '' },
    ])
  }
  const [x, y, L] = rng.pick([[6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [3, 4, 5]])
  const dx = rng.pick([0.5, 1, 1.5, 2])
  const dy = -(x * dx) / y
  const steps: PStep[] = [{ ask: <><Frac n="dy" d="dt" /> =</>, choices: numChoices(rng, dy, [[-dx, 'The top and bottom don’t move at the same speed: use x dx/dt + y dy/dt = 0.'], [(x * dx) / y, 'The top slides DOWN: dy/dt is negative.'], [-(y * dx) / x, 'Solve x dx/dt + y dy/dt = 0 for dy/dt: −(x ÷ y) dx/dt.']], (v) => `${nm(v, 2)} m/s`) }]
  return prob(<>A {L} m ladder leans against a wall. The bottom slides away at {nm(dx)} m/s. How fast is the top sliding down when the bottom is {x} m from the wall?</>, steps, [
    { math: <>x² + y² = {L}² → 2x <Frac n="dx" d="dt" /> + 2y <Frac n="dy" d="dt" /> = 0</>, note: 'differentiate with respect to time' },
    { math: <>y = √({L}² − {x}²) = {y}</>, note: 'Pythagoras at that moment' },
    { math: <><Frac n="dy" d="dt" /> = −<Frac n={`${x}(${nm(dx)})`} d={y} /> = {nm(dy, 2)} m/s</>, note: 'negative: the top is moving down' },
  ])
}

/* =================== Motion =================== */
function motion12(rng: Rng): Problem {
  // s(t) = t³ − 3(p+q)/2 t² + 3pq t, at rest at t = p, q (p < q, both ≥ 1)
  const p = rng.int(1, 3), q = p + rng.pick([2, 4])
  const B = (-3 * (p + q)) / 2, C = 3 * p * q
  const v = (t: number) => 3 * t * t + 2 * B * t + C
  const acc = (t: number) => 6 * t + 2 * B
  const mode = rng.pick(['v', 'a', 'rest'] as const)
  const s = <>s(t) = t³ {sgn(B)} {nm(Math.abs(B))}t² + {C}t</>
  const T = rng.int(0, 6)
  if (mode === 'rest') {
    const steps: PStep[] = [{ ask: 'At rest when', choices: choose(rng, { key: 'ok', content: `t = ${p} s and t = ${q} s` }, [
      { key: 'acc', content: `t = ${nm((p + q) / 2)} s`, hint: 'That’s when a = 0. At rest means v = 0.' },
      { key: 's0', content: 't = 0 s only', hint: 'At rest means velocity 0; s = 0 is a position.' },
      { key: 'neg', content: `t = ${nm(-p)} s and t = ${nm(-q)} s`, hint: 'Check the factor signs: v = 3(t − p)(t − q).' },
    ]) }]
    return prob(<>A particle moves along a line with position {s} (metres, t in seconds). When is it at rest?</>, steps, [
      { math: <>v(t) = s′(t) = 3t² {sgn(2 * B)} {Math.abs(2 * B)}t + {C} = 3(t − {p})(t − {q})</>, note: 'velocity is the derivative of position' },
      { math: <>v = 0 → t = {p} s, t = {q} s</>, note: '' },
    ], () => (v(p) === 0 && v(q) === 0 ? null : 'rest wrong'))
  }
  if (mode === 'v') {
    const steps: PStep[] = [{ ask: `v(${T}) =`, choices: numChoices(rng, v(T), [[T ** 3 + B * T * T + C * T, 'That’s the position s(' + T + ').'], [acc(T), 'That’s the acceleration; velocity is s′.'], [3 * T * T + B * T + C, 'Differentiate each term: d/dt t² = 2t.']], (x) => `${nm(x)} m/s`) }]
    return prob(<>A particle moves with position {s}. Find its velocity at t = {T} s.</>, steps, [
      { math: <>v(t) = 3t² {sgn(2 * B)} {Math.abs(2 * B)}t + {C}</>, note: 'v = s′' },
      { math: <>v({T}) = {nm(v(T))} m/s</>, note: v(T) < 0 ? 'negative: moving backward' : '' },
    ])
  }
  const steps: PStep[] = [{ ask: `a(${T}) =`, choices: numChoices(rng, acc(T), [[v(T), 'That’s the velocity; differentiate once more.'], [6 * T + B, 'd/dt of the t-term in v: 2B.'], [6 * T, 'Keep the constant from differentiating the t-term.']], (x) => `${nm(x)} m/s²`) }]
  return prob(<>A particle moves with position {s}. Find its acceleration at t = {T} s.</>, steps, [
    { math: <>v(t) = 3t² {sgn(2 * B)} {Math.abs(2 * B)}t + {C}, a(t) = 6t {sgn(2 * B)} {Math.abs(2 * B)}</>, note: 'a = v′ = s″' },
    { math: <>a({T}) = {nm(acc(T))} m/s²</>, note: '' },
  ])
}

export const applicationKinds: Kind[] = [
  { id: 'crit12', label: 'Critical points', group: 'Curve sketching', make: crit12, test: 'all' },
  { id: 'incdec12', label: 'Increasing & decreasing', group: 'Curve sketching', make: incdec12 },
  { id: 'concave12', label: 'Concavity & inflection', group: 'Curve sketching', make: concave12, test: 'all' },
  { id: 'opt12', label: 'Optimization', group: 'Applications', make: opt12 },
  { id: 'rr12', label: 'Related rates', group: 'Applications', make: rr12 },
  { id: 'motion12', label: 'Motion: position, velocity, acceleration', group: 'Applications', make: motion12 },
]
