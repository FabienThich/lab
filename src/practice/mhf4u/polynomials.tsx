/* oxlint-disable react/only-export-components -- question data file: small render helpers live beside the generators */
import type { ReactNode } from 'react'
import { Frac } from '../../components/ui'
import { gcd } from '../../lib/math'
import type { Rng } from '../../lib/rng'
import { Big, nm, numChoices, shift, sup } from '../fmt'
import { checkChoices, choose, type Kind, type Line, type PStep, type Problem } from '../types'

/* MHF4U: polynomial and rational functions. The pages that prove the ideas: polynomials (end behaviour, multiplicity),
   factor-theorem (remainder and factor theorems), rational-functions (asymptotes). */

const prob = (prompt: ReactNode, steps: PStep[], solution: Line[], extra?: () => string | null): Problem => ({
  prompt, steps, solution, check: () => checkChoices(steps) ?? extra?.() ?? null,
})
const showLine = (x: ReactNode) => <div className="math text-lg text-muted">{x}</div>
const one = (rng: Rng, ask: ReactNode, right: string, wrong: [string, ReactNode][], show?: ReactNode): PStep => ({
  ask,
  choices: choose(rng, { key: right, content: right }, wrong.filter(([w]) => w !== right).map(([w, hint]) => ({ key: w, content: w, hint }))),
  show,
})

/* ---------- polynomials as coefficient lists, lowest power first ---------- */
type Poly = number[]
const evalP = (p: Poly, x: number) => p.reduce((s, c, i) => s + c * x ** i, 0)
const mulP = (a: Poly, b: Poly): Poly => {
  const out = Array(a.length + b.length - 1).fill(0)
  a.forEach((x, i) => b.forEach((y, j) => (out[i + j] += x * y)))
  return out
}
/** a polynomial written in descending powers: 2x³ − 5x + 1 */
function P({ p, v = 'x' }: { p: Poly; v?: string }) {
  const terms = p.map((c, i) => [c, i] as const).filter(([c]) => c !== 0).reverse()
  if (!terms.length) return <>0</>
  return (
    <>
      {terms.map(([c, i], k) => {
        const a = Math.abs(c)
        const coef = i > 0 && a === 1 ? '' : nm(a)
        const body = i === 0 ? '' : i === 1 ? v : `${v}${sup(i)}`
        return <span key={i}>{k === 0 ? (c < 0 ? '−' : '') : c < 0 ? ' − ' : ' + '}{coef}{body}</span>
      })}
    </>
  )
}

/* =================== End behaviour =================== */
const ENDS: Record<string, string> = {
  'odd+': 'from quadrant 3 to quadrant 1',
  'odd-': 'from quadrant 2 to quadrant 4',
  'even+': 'from quadrant 2 to quadrant 1',
  'even-': 'from quadrant 3 to quadrant 4',
}
type Factor = { k: number; c: number; m: number } // (kx + c)^m
const fStr = (f: Factor) => {
  const inner = f.k === 1 ? shift('x', -f.c) : f.k === -1 ? `${f.c} − x` : `${f.k}x ${f.c < 0 ? '−' : '+'} ${Math.abs(f.c)}`
  return `(${inner})${f.m > 1 ? sup(f.m) : ''}`
}
function endbeh(rng: Rng): Problem {
  const count = rng.int(2, 3)
  const used = new Set<number>()
  const factors: Factor[] = []
  for (let i = 0; i < count; i++) {
    let c = rng.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5])
    while (used.has(c)) c = rng.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5])
    used.add(c)
    const k = rng.pick([1, 1, 1, 2, 3, -1])
    factors.push({ k, c: k === -1 ? Math.abs(c) : c, m: rng.pick([1, 1, 2, 3]) })
  }
  const a = rng.pick([1, 1, 2, -1, -2, -3])
  const n = factors.reduce((s, f) => s + f.m, 0)
  const lead = factors.reduce((s, f) => s * f.k ** f.m, a)
  const key = `${n % 2 ? 'odd' : 'even'}${lead > 0 ? '+' : '-'}`
  const badN = count !== n ? count : n + 1
  const badLead = a !== lead ? a : -lead
  const eq = <>{a === 1 ? '' : a === -1 ? '−' : nm(a)}{factors.map(fStr).join('')}</>
  const flipSign = `${n % 2 ? 'odd' : 'even'}${lead > 0 ? '-' : '+'}`
  const flipDeg = `${n % 2 ? 'even' : 'odd'}${lead > 0 ? '+' : '-'}`
  const steps: PStep[] = [
    {
      ask: 'Step 1: degree and leading coefficient',
      choices: choose(rng, { key: 'ok', content: `degree: ${n}, leading coefficient: ${nm(lead)}` }, [
        { key: 'deg', content: `degree: ${badN}, leading coefficient: ${nm(lead)}`, hint: 'Add the exponents on the factors: a squared factor counts twice.' },
        { key: 'lead', content: `degree: ${n}, leading coefficient: ${nm(badLead)}`, hint: 'Multiply a by the x-coefficient of every factor, raised to its power (watch for −x).' },
        { key: 'both', content: `degree: ${badN}, leading coefficient: ${nm(badLead)}`, hint: 'Find the x-term of each factor and multiply them together.' },
      ]),
      show: showLine(`degree: ${n}, leading coefficient: ${nm(lead)}`),
    },
    one(rng, 'Step 2: end behaviour', ENDS[key], [
      [ENDS[flipSign], lead > 0 ? 'A positive leading coefficient means the right end goes UP.' : 'A negative leading coefficient means the right end goes DOWN.'],
      [ENDS[flipDeg], n % 2 ? 'Odd degree: the two ends go opposite ways.' : 'Even degree: both ends go the same way.'],
      [ENDS[`${n % 2 ? 'even' : 'odd'}${lead > 0 ? '-' : '+'}`], 'Use the degree for “same way or opposite”, and the sign of the leading coefficient for the right end.'],
    ]),
  ]
  return prob(<>Describe the end behaviour of<Big>y = {eq}</Big></>, steps, [
    { math: <>degree = {factors.map((f) => f.m).join(' + ')} = {n}</>, note: 'add the powers of the factors' },
    { math: <>leading coefficient = {nm(a)}{factors.map((f) => ` × (${nm(f.k)})${f.m > 1 ? sup(f.m) : ''}`).join('')} = {nm(lead)}</>, note: 'multiply the x-terms: this is the coefficient of xⁿ when expanded' },
    { math: <>{ENDS[key]}</>, note: `${n % 2 ? 'odd' : 'even'} degree, ${lead > 0 ? 'positive' : 'negative'} leading coefficient` },
  ])
}

/* =================== Equation from zeros =================== */
function polya(rng: Rng): Problem {
  const zs: [number, number][] = []
  const pool = rng.shuffle([-4, -3, -2, -1, 1, 2, 3, 4])
  const cnt = rng.int(2, 3)
  for (let i = 0; i < cnt; i++) zs.push([pool[i], rng.pick([1, 1, 2])])
  const a = rng.pick([-3, -2, -1, 1, 2, 3, 0.5])
  const prod = zs.reduce((s, [r, m]) => s * (0 - r) ** m, 1)
  const y0 = a * prod
  const noMult = zs.reduce((s, [r]) => s * (0 - r), 1)
  const steps: PStep[] = [{ ask: 'The value of a:', choices: numChoices(rng, a, [[-a, 'Check the signs: put x = 0 into each factor, e.g. (0 − 3) = −3.'], [y0 / noMult, 'A squared factor contributes its value squared.'], [prod / y0, 'Solve a × (product) = y-intercept: divide the y-intercept by the product.']], (x) => nm(x, 3), () => a + rng.pick([-2, -1, 1, 2])) }]
  const fac = zs.map(([r, m]) => `(${shift('x', r)})${m > 1 ? sup(m) : ''}`).join('')
  const deg = zs.reduce((s, [, m]) => s + m, 0)
  return prob(
    <>A polynomial function of degree {deg} has zeros {zs.map(([r, m]) => `${nm(r)}${m === 2 ? ' (order 2)' : ''}`).join(', ')}, and a y-intercept of {nm(y0, 3)}. Its equation is y = a{fac}. Find a.</>,
    steps,
    [
      { math: <>{nm(y0, 3)} = a{zs.map(([r, m]) => `(0 ${r < 0 ? '+' : '−'} ${Math.abs(r)})${m > 1 ? sup(m) : ''}`).join('')}</>, note: 'the y-intercept is the point (0, y): put x = 0' },
      { math: <>{nm(y0, 3)} = a({nm(prod)}), so a = {nm(a, 3)}</>, note: 'divide both sides by the product' },
    ],
    () => (Math.abs(a * prod - y0) < 1e-9 ? null : 'a wrong'),
  )
}

/* =================== Remainder and factor theorems =================== */
const randCubic = (rng: Rng): Poly => [rng.int(-9, 9), rng.int(-6, 6), rng.int(-5, 5), rng.pick([1, 1, 2, -1, 3])]
function remthm(rng: Rng): Problem {
  const p = randCubic(rng)
  const k = rng.pick([-3, -2, -1, 1, 2, 3])
  const R = evalP(p, k)
  const steps: PStep[] = [{ ask: 'The remainder:', choices: numChoices(rng, R, [[evalP(p, -k), `Dividing by (${shift('x', k)}) means you substitute x = ${nm(k)}: set the divisor to 0.`], [p.reduce((s, c) => s + c, 0), 'That’s P(1). Use the value that makes the divisor zero.'], [p[0], 'That’s just the constant term: substitute into every term.']], (x) => nm(x), () => R + rng.pick([-4, -2, 2, 4])) }]
  return prob(<>Use the remainder theorem to find the remainder when <Big>P(x) = <P p={p} /></Big> is divided by ({shift('x', k)}).</>, steps, [
    { math: <>remainder = P({nm(k)})</>, note: `the divisor (${shift('x', k)}) is 0 when x = ${nm(k)}` },
    { math: <>P({nm(k)}) = {p.map((c, i) => [c, i] as const).filter(([c]) => c).reverse().map(([c, i]) => (i === 0 ? nm(c) : `${nm(c)}(${nm(k)})${i > 1 ? sup(i) : ''}`)).join(' + ').replace(/\+ −/g, '− ')} = {nm(R)}</>, note: 'substitute and simplify' },
  ], () => (evalP(p, k) === R ? null : 'remainder wrong'))
}

function factthm(rng: Rng): Problem {
  const k = rng.pick([-4, -3, -2, -1, 1, 2, 3, 4])
  let q: Poly
  do q = [rng.int(-6, 6), rng.int(-4, 4), rng.pick([1, 1, 2])]
  while ([-4, -3, -2, -1, 1, 2, 3, 4].some((t) => t !== k && evalP(q, t) === 0) || evalP(q, k) === 0)
  const p = mulP([-k, 1], q)
  const others = rng.shuffle([-4, -3, -2, -1, 1, 2, 3, 4].filter((t) => t !== k && evalP(p, t) !== 0))
  const fx = (t: number) => `(${shift('x', t)})`
  const wrong: [string, ReactNode][] = []
  if (evalP(p, -k) !== 0) wrong.push([fx(-k), `(${shift('x', -k)}) is a factor only if P(${nm(-k)}) = 0. Here P(${nm(-k)}) = ${nm(evalP(p, -k))}.`])
  for (const t of others) wrong.push([fx(t), `P(${nm(t)}) = ${nm(evalP(p, t))}, not 0, so ${fx(t)} is not a factor.`])
  const steps = [one(rng, 'Which is a factor?', fx(k), wrong.slice(0, 3))]
  return prob(<>Which of these is a factor of<Big>P(x) = <P p={p} /></Big></>, steps, [
    { math: <>P({nm(k)}) = 0</>, note: `the factor theorem: (x − a) is a factor exactly when P(a) = 0` },
    { math: <>P(x) = {fx(k)}(<P p={q} />)</>, note: 'divide to find the other factor' },
  ], () => (evalP(p, k) === 0 ? null : 'not a factor'))
}

/* =================== Polynomial inequalities =================== */
const IV = (lo: number | null, hi: number | null, inc: boolean) => {
  const l = inc ? '≤' : '<'
  if (lo === null) return `x ${l} ${nm(hi!)}`
  if (hi === null) return `x ${inc ? '≥' : '>'} ${nm(lo)}`
  return `${nm(lo)} ${l} x ${l} ${nm(hi)}`
}
function polyineq(rng: Rng): Problem {
  const rs = rng.shuffle([-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5]).slice(0, 3).sort((x, y) => x - y)
  const s = rng.pick([1, -1])
  const want = rng.pick(['>', '<', '≥', '≤'] as const)
  const inc = want === '≥' || want === '≤'
  const positive = want === '>' || want === '≥'
  // regions: (−∞, r0), (r0, r1), (r1, r2), (r2, ∞); sign of s(x − r0)(x − r1)(x − r2) in each
  const edges: (number | null)[] = [null, ...rs, null]
  const regions = [0, 1, 2, 3].map((i) => ({ lo: edges[i], hi: edges[i + 1], sign: s * (i % 2 === 1 ? 1 : -1) * (1 as number) }))
  // rightmost region has sign s; alternate leftward
  regions.forEach((r, i) => (r.sign = s * ((3 - i) % 2 === 0 ? 1 : -1)))
  const pick = (pos: boolean, incl: boolean) => regions.filter((r) => (r.sign > 0) === pos).map((r) => IV(r.lo, r.hi, incl)).join(' or ')
  const right = pick(positive, inc)
  const steps = [one(rng, 'The solution:', right, [
    [pick(!positive, inc), `Check one test point in each interval: you want where the product is ${positive ? 'positive' : 'negative'}.`],
    [pick(positive, !inc), inc ? 'With ≥ or ≤ the zeros themselves are included.' : 'With > or < the zeros are not included: the product is 0 there.'],
    [pick(!positive, !inc), 'Use a sign chart: the sign changes at each zero, and the right-most interval has the sign of the leading coefficient.'],
  ])]
  const f = `${s < 0 ? '−' : ''}${rs.map((r) => (r === 0 ? 'x' : `(${shift('x', r)})`)).join('')}`
  return prob(<>Solve<Big>{f} {want} 0</Big></>, steps, [
    { math: <>zeros: {rs.map((r) => nm(r)).join(', ')}</>, note: 'they split the number line into four intervals' },
    { math: <>signs, left to right: {regions.map((r) => (r.sign > 0 ? '+' : '−')).join('  ')}</>, note: `the right-most interval has the sign of the leading coefficient (${s > 0 ? 'positive' : 'negative'}); each simple zero flips it` },
    { math: <>{right}</>, note: inc ? 'include the zeros (≥ or ≤)' : 'leave out the zeros (> or <)' },
  ], () => {
    // test a point inside each chosen region
    for (const r of regions) {
      const t = r.lo === null ? r.hi! - 1 : r.hi === null ? r.lo + 1 : (r.lo + r.hi) / 2
      const v = s * rs.reduce((p, z) => p * (t - z), 1)
      if ((v > 0) !== (r.sign > 0)) return 'sign chart wrong'
    }
    return null
  })
}

/* =================== Rational functions =================== */
/** a fraction p ÷ q in lowest terms, as a stacked fraction (or a whole number) */
function fr(p: number, q: number): { node: ReactNode; key: string } {
  if (q < 0) [p, q] = [-p, -q]
  const g = gcd(Math.abs(p), q) || 1
  const n = p / g, d = q / g
  return { key: `${n}/${d}`, node: d === 1 ? nm(n) : <>{n < 0 && '−'}<Frac n={Math.abs(n)} d={d} /></> }
}
function ratasym(rng: Rng): Problem {
  let a: number, b: number, c: number, d: number
  do {
    a = rng.pick([1, 2, 3, -1, -2, 4]); b = rng.int(-6, 6); c = rng.pick([1, 2, 1, 3, -1]); d = rng.int(-6, 6)
  } while (a * d - b * c === 0 || d === 0)
  const va = fr(-d, c), ha = fr(a, c)
  const opt = (v: string, f: { node: ReactNode; key: string }, hint: string) => ({ key: `${v}${f.key}`, content: <>{v} = {f.node}</>, hint })
  const steps: PStep[] = [
    {
      ask: 'Vertical asymptote:',
      choices: choose(rng, { key: `x${va.key}`, content: <>x = {va.node}</> }, [
        opt('x', fr(d, c), 'Set the denominator to 0 and solve: watch the sign.'),
        opt('x', fr(-b, a), 'That’s the x-intercept (where the numerator is 0).'),
        opt('y', va, 'A vertical asymptote is a line x = …'),
        opt('x', fr(a, c), 'That’s the horizontal asymptote’s value.'),
      ]),
      show: showLine(<>x = {va.node}</>),
    },
    {
      ask: 'Horizontal asymptote:',
      choices: choose(rng, { key: `y${ha.key}`, content: <>y = {ha.node}</> }, [
        opt('y', fr(b, d), 'Divide the leading coefficients (the x-terms), not the constants.'),
        opt('y', fr(c, a), 'Numerator’s leading coefficient over the denominator’s: flip it.'),
        { key: 'y0', content: <>y = 0</>, hint: 'y = 0 is the asymptote only when the denominator has the higher degree. Here the degrees are equal.' },
        opt('x', ha, 'A horizontal asymptote is a line y = …'),
      ]),
    },
  ]
  const num = <>{a === 1 ? '' : a === -1 ? '−' : nm(a)}x{b ? ` ${b < 0 ? '−' : '+'} ${Math.abs(b)}` : ''}</>
  const den = <>{c === 1 ? '' : c === -1 ? '−' : c}x {d < 0 ? '−' : '+'} {Math.abs(d)}</>
  return prob(<>Find the asymptotes of<Big>f(x) = <Frac n={num} d={den} /></Big></>, steps, [
    { math: <>{den} = 0 → x = {va.node}</>, note: 'the denominator is 0 there (and the numerator isn’t), so f blows up' },
    { math: <>y = <Frac n={nm(a)} d={nm(c)} /> = {ha.node}</>, note: 'same degree on top and bottom: for huge x the constants hardly matter, so f(x) → the ratio of the leading coefficients' },
  ], () => {
    const f = (x: number) => (a * x + b) / (c * x + d)
    if (Math.abs(c * (-d / c) + d) > 1e-9 || Math.abs(a * (-d / c) + b) < 1e-9) return 'vertical asymptote wrong'
    return Math.abs(f(1e7) - a / c) < 1e-5 ? null : 'horizontal asymptote wrong'
  })
}

export const polynomialKinds: Kind[] = [
  { id: 'endbeh', label: 'Degree & end behaviour', group: 'Polynomials', make: endbeh, test: [0] },
  { id: 'polya', label: 'Equation from zeros', group: 'Polynomials', make: polya },
  { id: 'remthm', label: 'Remainder theorem', group: 'Polynomials', make: remthm },
  { id: 'factthm', label: 'Factor theorem', group: 'Polynomials', make: factthm },
  { id: 'polyineq', label: 'Polynomial inequalities', group: 'Polynomials', make: polyineq },
  { id: 'ratasym', label: 'Rational functions: asymptotes', group: 'Rational functions', make: ratasym, test: 'all' },
]
