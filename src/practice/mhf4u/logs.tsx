/* oxlint-disable react/only-export-components -- question data file: small render helpers live beside the generators */
import type { ReactNode } from 'react'
import { Frac, FracNum, Par } from '../../components/ui'
import { gcd } from '../../lib/math'
import type { Rng } from '../../lib/rng'
import { Big, nm, numChoices, shift, sup, Terms } from '../fmt'
import { checkChoices, choose, type Choice, type Kind, type Line, type PStep, type Problem } from '../types'

/* MHF4U: exponential and logarithmic functions. Proved on the logarithms page (log as the inverse of bˣ, the laws) and
   on log-scales (Richter, decibels, pH). */

const prob = (prompt: ReactNode, steps: PStep[], solution: Line[], extra?: () => string | null): Problem => ({
  prompt, steps, solution, check: () => checkChoices(steps) ?? extra?.() ?? null,
})
const showLine = (x: ReactNode) => <div className="math text-lg text-muted">{x}</div>
/** log with its base as a subscript; base 10 is written plain */
const Log = ({ b, children }: { b: number | string; children: ReactNode }) => (
  <>log{b === 10 ? '' : <sub>{b}</sub>} {children}</>
)

/* ---------- rationals ---------- */
type Q = [number, number]
const red = ([p, q]: Q): Q => {
  if (q < 0) [p, q] = [-p, -q]
  const g = gcd(Math.abs(p), q) || 1
  return [p / g, q / g]
}
const qKey = (x: Q) => red(x).join('/')
const QN = ({ x }: { x: Q }) => {
  const [p, q] = red(x)
  return q === 1 ? <>{nm(p)}</> : <>{p < 0 && '−'}<FracNum n={Math.abs(p)} d={q} /></>
}
/** b to the power n as a number in a prompt: 8, or 1 over 8 for negative n */
const Pow = ({ b, n }: { b: number; n: number }) => (n >= 0 ? <>{b ** n}</> : <Frac n={1} d={b ** -n} />)
const qChoices = (rng: Rng, right: Q, wrong: [Q, ReactNode][]): Choice[] =>
  choose(rng, { key: qKey(right), content: <QN x={right} /> }, wrong.map(([w, hint]) => ({ key: qKey(w), content: <QN x={w} />, hint })))

/* =================== Evaluate a logarithm =================== */
function logeval(rng: Rng): Problem {
  const r = rng.pick([2, 2, 3, 5])
  const maxM = r === 2 ? 4 : r === 3 ? 3 : 2
  const m = rng.chance(0.55) ? 1 : rng.int(2, maxM)
  let n = 0
  while (n === 0 || n === m) n = rng.int(-3, r === 2 ? 6 : 4)
  const b = r ** m
  const val: Q = [n, m]
  const arg = <Pow b={r} n={n} />
  const steps: PStep[] = [{
    ask: 'The value:',
    choices: qChoices(rng, val, [
      [[m, n], `Flip it back: you need ${b} to the power of what equals the number.`],
      [[-n, m], n < 0 ? 'A fraction less than 1 gives a NEGATIVE log: bˣ < 1 needs x < 0.' : 'Positive numbers bigger than 1 have positive logs here.'],
      [[n, 1], m > 1 ? `Write both as powers of ${r}: ${b} = ${r}${sup(m)}.` : 'Count the factors again.'],
      [[n + 1, m], `Count the factors of ${r} again.`],
    ]),
  }]
  return prob(<>Evaluate<Big><Log b={b}>{n < 0 ? <>(<Pow b={r} n={n} />)</> : arg}</Log></Big></>, steps, [
    { math: <><Log b={b}>{arg}</Log> = x means {b}<sup>x</sup> = {arg}</>, note: 'a log asks: what power of the base gives this number?' },
    ...(m > 1 ? [{ math: <>({r}{sup(m)})<sup>x</sup> = {r}<sup>{nm(n)}</sup> → {r}<sup>{m}x</sup> = {r}<sup>{nm(n)}</sup></>, note: `write both sides as powers of ${r}` }] : []),
    { math: <>{m > 1 ? `${m}x = ${nm(n)}, ` : ''}x = <QN x={val} /></>, note: m > 1 ? 'same base, so the exponents are equal' : 'count the factors of the base' },
  ], () => (Math.abs(Math.log(r ** n) / Math.log(b) - n / m) < 1e-9 ? null : 'log value wrong'))
}

/* =================== Exponential ↔ logarithmic form =================== */
function logform(rng: Rng): Problem {
  const b = rng.pick([2, 3, 4, 5, 6, 7, 10])
  const x = rng.pick(['x', 'y', 't', 'k'])
  const y = rng.int(5, 90)
  const toLog = rng.chance(0.5)
  const opts: [string, ReactNode, ReactNode][] = [
    ['ok', <><Log b={b}>{y}</Log> = {x}</>, ''],
    ['swap', <><Log b={b}>{x}</Log> = {y}</>, 'The log gives the EXPONENT: log of the result equals the power.'],
    ['base', <><Log b={y}>{b}</Log> = {x}</>, 'The base of the power stays the base of the log.'],
    ['mult', <>{x} = <Frac n={y} d={b} /></>, 'An exponent isn’t undone by dividing: you need a log.'],
  ]
  const expOpts: [string, ReactNode, ReactNode][] = [
    ['ok', <>{b}<sup>{x}</sup> = {y}</>, ''],
    ['swap', <>{b}<sup>{y}</sup> = {x}</>, 'The log’s answer is the exponent.'],
    ['base', <>{y}<sup>{x}</sup> = {b}</>, 'The base of the log is the base of the power.'],
    ['pow', <>{x}<sup>{b}</sup> = {y}</>, 'The unknown is the exponent, not the base.'],
  ]
  const list = toLog ? opts : expOpts
  const steps: PStep[] = [{
    ask: toLog ? 'In logarithmic form:' : 'In exponential form:',
    choices: choose(rng, { key: 'ok', content: list[0][1] }, list.slice(1).map(([k, c, h]) => ({ key: k, content: c, hint: h }))),
  }]
  return prob(
    <>Write in {toLog ? 'logarithmic' : 'exponential'} form:<Big>{toLog ? <>{b}<sup>{x}</sup> = {y}</> : <><Log b={b}>{y}</Log> = {x}</>}</Big></>,
    steps,
    [{ math: <>{b}<sup>{x}</sup> = {y} &nbsp;⟺&nbsp; <Log b={b}>{y}</Log> = {x}</>, note: 'same base; the log equals the exponent' }],
  )
}

/* =================== Laws of logarithms =================== */
function loglaws(rng: Rng): Problem {
  const b = rng.pick([2, 3, 5, 10])
  const k = rng.int(2, b === 10 ? 3 : b === 2 ? 5 : 3)
  const target = b ** k
  const mode = rng.pick(['sum', 'diff', 'mix'] as const)
  let expr: ReactNode, work: ReactNode, wrongs: [number, string][]
  if (mode === 'sum') {
    const divs = Array.from({ length: target }, (_, i) => i + 1).filter((d) => target % d === 0 && d > 1 && d < target && d !== b)
    const m = rng.pick(divs.length ? divs : [b])
    const n = target / m
    expr = <><Log b={b}>{m}</Log> + <Log b={b}>{n}</Log></>
    work = <><Log b={b}>({m} × {n})</Log> = <Log b={b}>{target}</Log></>
    wrongs = [[Math.log(m + n) / Math.log(b), 'Adding logs MULTIPLIES the numbers inside, not adds them.'], [k + 1, `Check: ${b}${sup(k)} = ${target}.`], [k - 1, `Check: ${b}${sup(k)} = ${target}.`]]
  } else if (mode === 'diff') {
    const n = rng.pick([2, 3, 4, 5, 6, 7].filter((x) => x !== b))
    const m = target * n
    expr = <><Log b={b}>{m}</Log> − <Log b={b}>{n}</Log></>
    work = <><Log b={b}><Frac n={m} d={n} /></Log> = <Log b={b}>{target}</Log></>
    wrongs = [[Math.log(m - n) / Math.log(b), 'Subtracting logs DIVIDES the numbers inside.'], [k + 1, `Check: ${b}${sup(k)} = ${target}.`], [-k, 'The quotient is bigger than 1, so the log is positive.']]
  } else {
    // 2 log m + log n − log p, where m² n ÷ p = target
    const m = rng.pick([2, 3, 4, 6].filter((x) => x !== b))
    const p = m * m
    const n = target
    expr = <>2 <Log b={b}>{m}</Log> + <Log b={b}>{n}</Log> − <Log b={b}>{p}</Log></>
    work = <><Log b={b}>{m}²</Log> + <Log b={b}>{n}</Log> − <Log b={b}>{p}</Log> = <Log b={b}><Frac n={`${p} × ${n}`} d={p} /></Log> = <Log b={b}>{target}</Log></>
    wrongs = [[Math.log((2 * m * n) / p) / Math.log(b), 'The 2 in front becomes an exponent: 2 log m = log m², not log 2m.'], [k + 2, 'Subtracting a log divides.'], [k - 1, `Check: ${b}${sup(k)} = ${target}.`]]
  }
  const steps: PStep[] = [{ ask: 'The value:', choices: numChoices(rng, k, wrongs, (x) => nm(x, 2), () => k + rng.pick([-2, 2, 3])) }]
  return prob(<>Write as a single logarithm, then evaluate:<Big>{expr}</Big></>, steps, [
    { math: <>{expr} = {work}</>, note: mode === 'sum' ? 'product law: log M + log N = log MN' : mode === 'diff' ? 'quotient law: log M − log N = log of M over N' : 'power law first (k log M = log Mᵏ), then product and quotient' },
    { math: <><Log b={b}>{target}</Log> = {k}</>, note: `${b}${sup(k)} = ${target}` },
  ], () => (Math.abs(Math.log(target) / Math.log(b) - k) < 1e-9 ? null : 'wrong'))
}

/* =================== Solve an exponential equation with logs =================== */
function expsolve(rng: Rng): Problem {
  const b = rng.pick([2, 3, 5, 1.05, 1.08, 1.5, 0.9])
  const a = rng.pick([1, 1, 2, 3, 5, 100, 500])
  const c = Math.round(a * b ** rng.pick([1.7, 2.6, 3.3, 4.4, 6.2, 9.1, -1.4]) * 10) / 10
  const x = Math.log(c / a) / Math.log(b)
  const rhs = a === 1 ? nm(c) : <Frac n={nm(c)} d={a} />
  const steps: PStep[] = [
    ...(a !== 1 ? [{
      ask: 'Step 1: isolate the power',
      choices: choose(rng, { key: 'ok', content: <>{nm(b)}<sup>x</sup> = <Frac n={nm(c)} d={a} /></> }, [
        { key: 'sub', content: <>{nm(b)}<sup>x</sup> = {nm(c - a)}</>, hint: `${a} is multiplied by the power: divide both sides by ${a}.` },
        { key: 'base', content: <>{nm(a * b)}<sup>x</sup> = {nm(c)}</>, hint: 'You can’t multiply into the base: the exponent applies to the base only.' },
        { key: 'mul', content: <>{nm(b)}<sup>x</sup> = {nm(c * a)}</>, hint: `Divide by ${a}, don’t multiply.` },
      ]),
      show: showLine(<>{nm(b)}<sup>x</sup> = <Frac n={nm(c)} d={a} /></>),
    }] : []),
    {
      ask: a !== 1 ? 'Step 2: x' : 'x',
      choices: numChoices(rng, x, [
        [Math.log(c) / Math.log(a * b), 'Divide by the leading number before taking logs.'],
        [c / a / b, 'An exponent isn’t undone by dividing: take the log of both sides.'],
        [Math.log(c / a) - Math.log(b), 'log of a power: x log b. Divide by log b, don’t subtract.'],
      ], (v) => nm(v, 2), () => x + rng.pick([-1.3, -0.7, 0.6, 1.2])),
    },
  ]
  return prob(<>Solve, to two decimal places:<Big>{a !== 1 ? <>{a}({nm(b)})</> : Number.isInteger(b) ? b : `(${nm(b)})`}<sup>x</sup> = {nm(c)}</Big></>, steps, [
    ...(a !== 1 ? [{ math: <>{nm(b)}<sup>x</sup> = <Frac n={nm(c)} d={a} /></>, note: `divide both sides by ${a}` }] : []),
    { math: <>x log {nm(b)} = log {rhs}</>, note: 'take log of both sides; the power law brings x down' },
    { math: <>x = <Frac n={<>log {rhs}</>} d={`log ${nm(b)}`} /> ≈ {nm(x, 2)}</>, note: 'divide by log b' },
  ], () => (Math.abs(a * b ** x - c) < 1e-6 ? null : 'x wrong'))
}

/* =================== Logarithmic equations (with an extraneous root) =================== */
function logeq(rng: Rng): Problem {
  const cases: [number, number][] = []
  for (const b of [2, 3, 10]) for (let k = 1; k <= (b === 2 ? 6 : b === 3 ? 4 : 2); k++) cases.push([b, k])
  let b = 2, k = 3, r = 2, d = 2
  for (;;) {
    ;[b, k] = rng.pick(cases)
    const t = b ** k
    const pairs = Array.from({ length: t }, (_, i) => i + 1).filter((x) => t % x === 0 && t / x > x && t / x - x <= 24)
    if (!pairs.length) continue
    r = rng.pick(pairs)
    d = t / r - r
    break
  }
  const t = b ** k
  const sh = rng.pick([0, 0, 1, 2, 3, -1, -2])
  const A = sh === 0 ? 'x' : `(${shift('x', sh)})`, B = `(${shift('x', sh - d)})`
  const x1 = r + sh, x2 = -(r + d) + sh
  const quad = <Terms t={[[1, 'x²'], [d - 2 * sh, 'x'], [sh * sh - sh * d - t, '']]} />
  const fac = <>({shift('x', x1)})({shift('x', x2)}) = 0</>
  const steps: PStep[] = [
    {
      ask: 'Step 1: one equation without logs',
      choices: choose(rng, { key: 'ok', content: <>{A}{B} = {t}</> }, [
        { key: 'sum', content: <>{A} + {B} = {t}</>, hint: 'Adding logs multiplies what’s inside.' },
        { key: 'k', content: <>{A}{B} = {k}</>, hint: `Undo the log by writing it in exponential form: ${b}${sup(k)}.` },
        { key: 'kb', content: <>{A}{B} = {b * k}</>, hint: `${b}${sup(k)} means ${Array(k).fill(b).join(' × ')}, not ${b} × ${k}.` },
      ]),
      show: showLine(<>{quad} = 0 → {fac}</>),
    },
    {
      ask: 'Step 2: the solution',
      choices: choose(rng, { key: 'ok', content: <>x = {nm(x1)}</> }, [
        { key: 'both', content: <>x = {nm(x1)} or x = {nm(x2)}</>, hint: `Check x = ${nm(x2)}: it makes ${A} negative, and the log of a negative number is undefined.` },
        { key: 'neg', content: <>x = {nm(x2)}</>, hint: 'That makes the inside of a log negative.' },
        { key: 'none', content: <>no solution</>, hint: `x = ${nm(x1)} works: check it in the original equation.` },
      ]),
    },
  ]
  return prob(<>Solve<Big><Log b={b}>{A}</Log> + <Log b={b}>{B}</Log> = {k}</Big></>, steps, [
    { math: <><Log b={b}>[{A}{B}]</Log> = {k}</>, note: 'product law' },
    { math: <>{A}{B} = {b}{sup(k)} = {t}</>, note: 'exponential form' },
    { math: <>{quad} = 0 → {fac}</>, note: 'expand, move everything to one side, factor' },
    { math: <>x = {nm(x1)} (reject x = {nm(x2)})</>, note: 'a log of a negative number is undefined' },
  ], () => {
    const f = (x: number) => (x - sh) * (x - sh + d) - t
    return f(x1) === 0 && f(x2) === 0 && x1 - sh > 0 && x2 - sh < 0 ? null : 'roots wrong'
  })
}

/* =================== Applications: doubling and half-life =================== */
function halflife(rng: Rng): Problem {
  if (rng.chance(0.5)) {
    const pct = rng.pick([2, 3, 4, 5, 6, 7, 8, 10, 12])
    const t = Math.log(2) / Math.log(1 + pct / 100)
    const what = rng.pick(['A town’s population grows', 'An investment grows', 'A bacteria culture grows'])
    const steps: PStep[] = [{ ask: 'Doubling time:', choices: numChoices(rng, t, [[2 / (pct / 100), 'Growth compounds: solve (1 + r)ᵗ = 2 with logs, not by dividing.'], [Math.log(2) / Math.log(pct / 100), `The growth factor is 1 + ${nm(pct / 100)}, not ${nm(pct / 100)}.`], [Math.log(2) / Math.log(1 + pct), `Write ${pct}% as a decimal: ${nm(pct / 100)}.`]], (x) => `${nm(x, 1)} years`, () => t + rng.pick([-3, -2, 2, 3])) }]
    return prob(<>{what} by {pct}% per year. How long does it take to double?</>, steps, [
      { math: <>2 = 1 × (1 + {nm(pct / 100)})<sup>t</sup> → {nm(1 + pct / 100)}<sup>t</sup> = 2</>, note: 'start with 1 and ask when it reaches 2 (the starting amount cancels)' },
      { math: <>t = <Frac n="log 2" d={`log ${nm(1 + pct / 100)}`} /> ≈ {nm(t, 1)} years</>, note: 'take log of both sides and divide' },
    ])
  }
  const h = rng.pick([5, 8, 12, 20, 30, 1600, 5730])
  const N0 = rng.pick([100, 200, 400, 500, 800, 1000])
  const left = rng.pick([0.1, 0.15, 0.2, 0.3, 0.35, 0.4, 0.6, 0.7])
  const N = N0 * left
  const t = (h * Math.log(left)) / Math.log(0.5)
  const unit = h >= 1000 ? 'years' : rng.pick(['days', 'hours', 'years'])
  const steps: PStep[] = [{ ask: 'Time:', choices: numChoices(rng, t, [[h * left * 2, 'Decay isn’t linear: solve with logs.'], [Math.log(left) / Math.log(0.5), `That’s the number of half-lives; multiply by ${h}.`], [(h * Math.log(0.5)) / Math.log(left), 'Flip it: log of the fraction left goes on top.']], (x) => `${nm(x, 1)} ${unit}`, () => t * rng.pick([0.6, 1.4, 1.7])) }]
  return prob(<>A substance has a half-life of {h} {unit}. How long until a {N0} mg sample decays to {nm(N)} mg?</>, steps, [
    { math: <>{nm(N)} = {N0}<Par><Frac n="1" d="2" /></Par><sup><Frac n="t" d={h} /></sup></>, note: <>A = A₀(<Frac n="1" d="2" />)<sup><Frac n="t" d="h" /></sup>: one half for every half-life</> },
    { math: <><Par><Frac n="1" d="2" /></Par><sup><Frac n="t" d={h} /></sup> = {nm(left)} → <Frac n="t" d={h} /> = <Frac n={`log ${nm(left)}`} d="log 0.5" /></>, note: 'divide by the start amount, then take logs' },
    { math: <>t = {h} × <Frac n={`log ${nm(left)}`} d="log 0.5" /> ≈ {nm(t, 1)} {unit}</>, note: '' },
  ])
}

/* =================== Applications: logarithmic scales =================== */
/** 3.2 × 10⁻⁵: two significant digits */
const sci = (v: number) => {
  const [m, e] = v.toExponential(1).split('e')
  return `${m} × 10${sup(Number(e))}`
}
/** big numbers get spaces (12 500), four digits or fewer don't */
const spaced = (v: number, dp = 0) => (Math.abs(v) >= 10000 ? Math.round(v).toLocaleString('en-CA').replaceAll(',', ' ') : nm(v, dp))
/** a "how many times" number: one decimal under 10, otherwise a whole number */
const many = (v: number) => (v < 10 ? nm(v, 1) : spaced(v))
const sciChoices = (rng: Rng, right: number, unit: string, wrong: [number, string][]): Choice[] =>
  choose(rng, { key: sci(right), content: `${sci(right)} ${unit}` }, wrong.map(([w, hint]) => ({ key: sci(w), content: `${sci(w)} ${unit}`, hint })),
    () => { const w = right * 10 ** rng.pick([-2, -1, 1, 2]); return { key: sci(w), content: `${sci(w)} ${unit}`, hint: 'Check the exponent.' } })
const r1 = (v: number) => Math.round(v * 10) / 10

/** Two readings and two intensities: three are given, and the question asks for any one of the four. `per` is the number
    of scale units for each ×10 (1 for magnitudes, 10 for decibels). */
type Pair = { per: 1 | 10; sym: string; r: [number, number]; i: [number, number]; showR: (v: number) => string; showI: (v: number) => string; intro: string; what: [string, string]; iName: string }
function solvePair(rng: Rng, { per, sym, r, i, showR, showI, intro, what, iName }: Pair): Problem {
  const find = rng.pick(['r', 'i'] as const), u = rng.int(0, 1) as 0 | 1, o = (1 - u) as 0 | 1
  const n = ['₁', '₂']
  const s = u === 1 ? 1 : -1 // the unknown reading is (other reading) + s · per · log(I₂ over I₁)
  const ten = per === 10 ? '10 ' : ''
  const givenR = (k: 0 | 1) => <>{sym}{n[k]} = {showR(r[k])}</>
  const givenI = (k: 0 | 1) => <>I{n[k]} = {showI(i[k])}</>
  const formula: Line = { math: <>{sym}₂ − {sym}₁ = {ten}log <Par><Frac n="I₂" d="I₁" /></Par></>, note: 'compares two readings; I₀ has cancelled' }
  if (find === 'r') {
    const g = per * Math.log10(i[1] / i[0])
    const x = r[o] + s * g
    const steps: PStep[] = [{ ask: <>{sym}{n[u]}:</>, choices: numChoices(rng, x, [
      [r[o] - s * g, 'Check which one is stronger: the bigger intensity has the bigger reading.'],
      [r[o] + (s * g) / (per === 10 ? 10 : 2), per === 10 ? 'Don’t forget the 10 in front of the log.' : 'Take the log of the ratio of the intensities again.'],
      [r[o] * (i[u] / i[o]) < 1000 ? r[o] * (i[u] / i[o]) : NaN, 'The readings aren’t proportional to the intensities: use the log.'],
    ], showR, () => x + rng.pick([-1.7, -0.8, 0.9, 1.6]) * per) }]
    return prob(<>{intro} {what[0]} has {u === 0 ? givenI(0) : <>{givenR(0)} and {givenI(0)}</>}. {what[1]} has {u === 1 ? givenI(1) : <>{givenR(1)} and {givenI(1)}</>}. Find {sym}{n[u]}, the {per === 10 ? 'sound level' : 'magnitude'} of the {u === 0 ? 'first' : 'second'}.</>, steps, [
      formula,
      { math: <>{u === 1 ? `${sym}₂ − ${nm(r[0])}` : `${nm(r[1])} − ${sym}₁`} = {ten}log <Par><Frac n={showI(i[1])} d={showI(i[0])} /></Par> ≈ {nm(g, 2)}</>, note: 'put in the three values you know' },
      { math: <>{sym}{n[u]} ≈ {nm(r[o])} {s * g >= 0 ? '+' : '−'} {nm(Math.abs(g), 2)} ≈ {showR(x)}</>, note: `solve for ${sym}${n[u]}` },
    ], () => (Math.abs((u === 1 ? x - r[0] : r[1] - x) - g) < 1e-9 ? null : 'reading wrong'))
  }
  const e = (r[1] - r[0]) / per, k = 10 ** e
  const x = u === 1 ? i[0] * k : i[1] / k
  const steps: PStep[] = [{ ask: <>I{n[u]}:</>, choices: choose(rng, { key: showI(x), content: showI(x) }, ([
    [u === 1 ? i[0] / k : i[1] * k, u === 1 ? 'Multiply I₁ by the power of 10: I₂ is on top of the fraction.' : 'I₁ is on the bottom of the fraction, so divide I₂ by the power of 10.'],
    [i[o] * Math.abs(e), 'That multiplies by the exponent. Raise 10 to it.'],
    [i[o] * (r[u] / r[o]), 'The readings aren’t proportional to the intensities: subtract the readings and raise 10 to a power.'],
  ] as [number, string][]).map(([v, hint]) => ({ key: showI(v), content: showI(v), hint })), () => {
    const v = x * rng.pick([0.1, 0.5, 2, 10])
    return { key: showI(v), content: showI(v), hint: 'Check the power of 10.' }
  }) }]
  return prob(<>{intro} {what[0]} has {u === 0 ? givenR(0) : <>{givenR(0)} and {givenI(0)}</>}. {what[1]} has {u === 1 ? givenR(1) : <>{givenR(1)} and {givenI(1)}</>}. Find I{n[u]}, the {iName} of the {u === 0 ? 'first' : 'second'}.</>, steps, [
    formula,
    { math: <>{nm(r[1])} − {nm(r[0])} = {ten}log <Par><Frac n={u === 1 ? 'I₂' : showI(i[1])} d={u === 0 ? 'I₁' : showI(i[0])} /></Par></>, note: 'put in the three values you know' },
    { math: <><Frac n={u === 1 ? 'I₂' : showI(i[1])} d={u === 0 ? 'I₁' : showI(i[0])} /> = 10<sup>{nm(e)}</sup></>, note: per === 10 ? 'divide by 10, then write it in exponential form' : 'exponential form' },
    { math: u === 1 ? <>I₂ = {showI(i[0])} × 10<sup>{nm(e)}</sup> ≈ {showI(x)}</> : <>I₁ = <Frac n={showI(i[1])} d={<>10<sup>{nm(e)}</sup></>} /> ≈ {showI(x)}</>, note: u === 1 ? 'multiply both sides by I₁' : 'multiply by I₁, then divide by the power of 10' },
  ], () => (Math.abs(per * Math.log10(u === 1 ? x / i[0] : i[1] / x) - (r[1] - r[0])) < 1e-9 ? null : 'intensity wrong'))
}
const sig2 = (v: number) => Number(v.toPrecision(2))

function richter(rng: Rng): Problem {
  if (rng.chance(0.5)) {
    const w = rng.int(30, 60) / 10, d = rng.int(4, 18) / 10, iw = rng.int(2, 30) / 10
    const swap = rng.chance(0.5)
    const r: [number, number] = [w, r1(w + d)], i: [number, number] = [iw, sig2(iw * 10 ** d)]
    return solvePair(rng, {
      per: 1, sym: 'M', r: swap ? [r[1], r[0]] : r, i: swap ? [i[1], i[0]] : i,
      showR: (v) => nm(v, 1), showI: (v) => `${nm(sig2(v), 4)} mm`,
      intro: 'Two earthquakes strike the same distance from a station, which records their intensity as the size of the wave in mm.',
      what: ['The first', 'The second'], iName: 'intensity',
    })
  }
  const m1 = r1(rng.int(30, 62) / 10)
  const mode = rng.pick(['compare', 'find', 'value'] as const)
  if (mode === 'compare') {
    const d = rng.int(4, 32) / 10
    const m2 = r1(m1 + d), k = 10 ** d
    return prob(<>One earthquake measures {nm(m2)} on the Richter scale and another measures {nm(m1)}. About how many times as intense is the stronger one?</>,
      [{ ask: 'Times as intense:', choices: numChoices(rng, k, [[d, 'That’s how many powers of 10 apart they are. Raise 10 to it.'], [m2 / m1, 'Magnitudes are exponents: subtract them, don’t divide.'], [10 * d, 'Each step multiplies by 10: use 10 to the power of the difference, not 10 times it.']], many, () => k * rng.pick([0.4, 0.7, 1.6, 2.5])) }], [
        { math: <><Frac n="I₂" d="I₁" /> = 10<sup>M₂ − M₁</sup></>, note: 'I₀ cancels, and dividing powers subtracts the exponents' },
        { math: <>= 10<sup>{nm(m2)} − {nm(m1)}</sup> = 10<sup>{nm(d)}</sup> ≈ {many(k)}</>, note: 'the magnitudes are the exponents' },
      ], () => (Math.abs(Math.log10(k) - (m2 - m1)) < 1e-9 ? null : 'ratio wrong'))
  }
  if (mode === 'find') {
    const k = rng.pick([2, 3, 4, 5, 8, 20, 25, 40, 50, 80, 200, 500])
    const up = rng.chance(0.65)
    const s = up ? 1 : -1
    const m2 = m1 + s * Math.log10(k)
    return prob(<>An earthquake measures {nm(m1)} on the Richter scale. {up ? <>What is the magnitude of an earthquake {k} times as intense?</> : <>An aftershock is <Frac n="1" d={k} /> as intense. What is its magnitude?</>}</>,
      [{ ask: 'Magnitude:', choices: numChoices(rng, m2, [[m1 - s * Math.log10(k), up ? 'A stronger earthquake has a bigger magnitude.' : 'A weaker earthquake has a smaller magnitude.'], [up ? m1 * Math.log10(k) : m1 / Math.log10(k), 'Multiplying the intensity ADDS log k to the magnitude (product law).'], [m1 + s, `One whole step is 10 times, not ${k} times.`]], (v) => nm(v, 1), () => m2 + rng.pick([-1.4, -0.6, 0.6, 1.5])) }], [
        { math: <>M₂ − M₁ = log <Par><Frac n="I₂" d="I₁" /></Par> = log {up ? k : <Par><Frac n="1" d={k} /></Par>} ≈ {nm(s * Math.log10(k), 2)}</>, note: 'the difference in magnitude is the log of how many times as intense' },
        { math: <>M₂ ≈ {nm(m1)} {up ? '+' : '−'} {nm(Math.log10(k), 2)} ≈ {nm(m2, 1)}</>, note: `${up ? 'add it to' : 'take it from'} the first magnitude` },
      ], () => (Math.abs(10 ** (m2 - m1) - k ** s) < 1e-9 ? null : 'magnitude wrong'))
  }
  const lead = rng.pick([2, 3, 4, 5, 6, 8]), e = rng.int(3, 7)
  const k = lead * 10 ** e, m = Math.log10(k)
  return prob(<>An earthquake is {spaced(k)} times as intense as the standard earthquake I₀. What is its magnitude on the Richter scale?</>,
    [{ ask: 'Magnitude:', choices: numChoices(rng, m, [[e + 1, 'Don’t count digits: take the log of the whole number.'], [e, 'That’s the power of 10 alone. The digit in front adds a little.'], [Math.log(k), 'Use log (base 10), not ln.']], (v) => nm(v, 1), () => m + rng.pick([-1.3, -0.7, 0.8, 1.4])) }], [
      { math: <>M = log <Par><Frac n="I" d="I₀" /></Par></>, note: 'the magnitude is the exponent of 10' },
      { math: <>= log {spaced(k)} ≈ {nm(m, 1)}</>, note: `check: it lies between ${e} and ${e + 1}, since the number is between 10${sup(e)} and 10${sup(e + 1)}` },
    ], () => (Math.abs(10 ** m / k - 1) < 1e-9 ? null : 'magnitude wrong'))
}

function decibel(rng: Rng): Problem {
  if (rng.chance(0.5)) {
    const w = rng.int(40, 80), d = rng.int(4, 30)
    const lv: [number, number] = rng.chance(0.5) ? [w, w + d] : [w + d, w]
    return solvePair(rng, {
      per: 10, sym: 'β', r: lv, i: [sig2(1e-12 * 10 ** (lv[0] / 10)), sig2(1e-12 * 10 ** (lv[1] / 10))],
      showR: (v) => `${nm(v, 1)} dB`, showI: (v) => `${sci(v)} W/m²`,
      intro: rng.pick(['A sound technician measures two speakers.', 'Two machines in a workshop are measured.', 'A city measures the noise on two streets.']),
      what: ['The first', 'The second'], iName: 'intensity',
    })
  }
  const mode = rng.pick(['compare', 'level', 'intensity', 'copies'] as const)
  if (mode === 'compare') {
    const [[loud, l2], [quiet, l1]] = rng.pick([
      [['A rock concert', 110], ['a vacuum cleaner', 75]], [['A vacuum cleaner', 75], ['a conversation', 60]], [['A lawn mower', 90], ['a vacuum cleaner', 75]],
      [['City traffic', 85], ['a conversation', 60]], [['A chainsaw', 108], ['a lawn mower', 90]], [['A conversation', 60], ['a library', 38]],
      [['A lawn mower', 90], ['a conversation', 62]], [['A siren', 118], ['city traffic', 85]], [['A hair dryer', 82], ['a dishwasher', 55]], [['A dishwasher', 55], ['a whisper', 30]],
    ] as [[string, number], [string, number]][])
    const k = 10 ** ((l2 - l1) / 10)
    return prob(<>{loud} measures {l2} dB and {quiet} measures {l1} dB. About how many times as intense is the louder sound?</>,
      [{ ask: 'Times as intense:', choices: numChoices(rng, k, [[l2 - l1, 'That’s the difference in decibels. Divide by 10, then raise 10 to it.'], [l2 / l1, 'Decibels are exponents (times 10): subtract them, don’t divide.'], [(l2 - l1) / 10, 'That’s the exponent. Raise 10 to it.']], many, () => k * rng.pick([0.3, 0.6, 1.8, 3])) }], [
        { math: <><Frac n="I₂" d="I₁" /> = 10<sup><Frac n="β₂ − β₁" d="10" /></sup></>, note: 'every 10 dB is one more power of 10' },
        { math: <>= 10<sup><Frac n={`${l2} − ${l1}`} d="10" /></sup> = 10<sup>{nm((l2 - l1) / 10)}</sup> ≈ {many(k)}</>, note: 'subtract, divide by 10, then use it as the exponent' },
      ], () => (Math.abs(10 * Math.log10(k) - (l2 - l1)) < 1e-9 ? null : 'ratio wrong'))
  }
  if (mode === 'copies') {
    const n = rng.pick([2, 3, 4, 5, 6, 8, 20]), l = rng.int(50, 90)
    const what = rng.pick(['machine', 'speaker', 'fan', 'motor'])
    const t = l + 10 * Math.log10(n)
    return prob(<>One {what} makes a sound of {l} dB. What is the sound level of {n} identical {what}s running together?</>,
      [{ ask: 'Sound level:', choices: numChoices(rng, t, [[l * n, 'The intensities multiply, not the decibels.'], [l + n, `Multiplying the intensity by ${n} adds 10 log ${n}, not ${n}.`], [l + Math.log10(n), 'Don’t forget the 10 in front of the log.'], [l, 'More sound is louder.']], (v) => `${nm(v, 1)} dB`, () => t + rng.pick([-6, 6, 11])) }], [
        { math: <>β = 10 log <Par><Frac n={`${n}I`} d="I₀" /></Par></>, note: `${n} of them make ${n} times the intensity` },
        { math: <>= 10 log {n} + 10 log <Par><Frac n="I" d="I₀" /></Par></>, note: 'product law: multiplying inside the log adds outside' },
        { math: <>≈ {nm(10 * Math.log10(n), 1)} + {l} = {nm(t, 1)} dB</>, note: `the second part is the ${l} dB you started with` },
      ], () => (Math.abs(10 ** ((t - l) / 10) - n) < 1e-9 ? null : 'level wrong'))
  }
  if (mode === 'level') {
    const lead = rng.pick([1, 2, 3, 4, 5, 6, 8]), e = rng.int(3, 9)
    const i = lead * 10 ** -e, l = 10 * Math.log10(i / 1e-12)
    return prob(<>A sound has an intensity of {lead === 1 ? '' : `${lead} × `}10{sup(-e)} W/m². Find its sound level, using I₀ = 10⁻¹² W/m².</>,
      [{ ask: 'Sound level:', choices: numChoices(rng, l, [[l / 10, 'Multiply the log by 10: decibels are tenths of a bel.'], [-10 * Math.log10(i), 'Divide by I₀ before you take the log.'], [10 * (12 - e) + lead, `log(${lead} × 10ⁿ) is n + log ${lead}, so the ${lead} doesn’t just get added on.`]], (v) => `${nm(v, 1)} dB`, () => l + rng.pick([-20, -10, 10, 20])) }], [
        { math: <><Frac n="I" d="I₀" /> = <Frac n={<>{lead === 1 ? '' : `${lead} × `}10{sup(-e)}</>} d="10⁻¹²" /> = {lead === 1 ? '' : `${lead} × `}10{sup(12 - e)}</>, note: 'compare with the quietest sound: subtract the exponents' },
        { math: <>β = 10 log ({lead === 1 ? '' : `${lead} × `}10{sup(12 - e)}) ≈ {nm(l, 1)} dB</>, note: 'take the log, then multiply by 10' },
      ], () => (Math.abs((1e-12 * 10 ** (l / 10)) / i - 1) < 1e-9 ? null : 'level wrong'))
  }
  const l = rng.int(25, 115)
  const i = 1e-12 * 10 ** (l / 10)
  return prob(<>A sound measures {l} dB. Find its intensity, using I₀ = 10⁻¹² W/m².</>,
    [{ ask: 'Intensity:', choices: sciChoices(rng, i, 'W/m²', [[10 ** (l / 10), 'That’s how many times as intense as I₀. Multiply by I₀ = 10⁻¹².'], [1e-12 * (l / 10), 'Undo the log by raising 10 to the power.'], [i * 10, 'Check the exponent when you multiply by 10⁻¹².']]) }], [
      { math: <>{l} = 10 log <Par><Frac n="I" d="I₀" /></Par> → {nm(l / 10)} = log <Par><Frac n="I" d="I₀" /></Par></>, note: 'divide both sides by 10' },
      { math: <><Frac n="I" d="I₀" /> = 10<sup>{nm(l / 10)}</sup></>, note: 'write it in exponential form' },
      { math: <>I = 10<sup>{nm(l / 10)}</sup> × 10⁻¹² ≈ {sci(i)} W/m²</>, note: 'multiply by I₀' },
    ], () => (Math.abs(10 * Math.log10(i / 1e-12) - l) < 1e-9 ? null : 'intensity wrong'))
}

function phscale(rng: Rng): Problem {
  if (rng.chance(0.4)) {
    // A is k times as acidic as B: pH of B − pH of A = log k; either pH can be the unknown
    const k = rng.pick([2, 3, 4, 5, 8, 20, 25, 40, 50, 80, 200, 500]), lg = Math.log10(k)
    const findA = rng.chance(0.5)
    const p = rng.int(findA ? 50 : 20, findA ? 90 : 60) / 10
    const x = findA ? p - lg : p + lg
    return prob(<>Solution A is {k} times as acidic as solution B. The pH of solution {findA ? 'B' : 'A'} is {nm(p)}. What is the pH of solution {findA ? 'A' : 'B'}?</>,
      [{ ask: `pH of solution ${findA ? 'A' : 'B'}:`, choices: numChoices(rng, x, [[findA ? p + lg : p - lg, 'More acidic means a LOWER pH.'], [findA ? p / k : p * k <= 100 ? p * k : NaN, 'pH values are exponents: add or subtract the log, don’t multiply or divide.'], [findA ? p - 1 : p + 1, `One whole step is 10 times, not ${k} times.`]], (v) => nm(v, 1), () => x + rng.pick([-1.6, -0.7, 0.7, 1.5])) }], [
        { math: <><Frac n="[H⁺] of A" d="[H⁺] of B" /> = {k}</>, note: `${k} times as acidic means ${k} times the hydrogen ions` },
        { math: <>pH of B − pH of A = log {k} ≈ {nm(lg, 2)}</>, note: 'take the log of both sides; the minus sign in pH switches the order' },
        { math: findA ? <>pH of A ≈ {nm(p)} − {nm(lg, 2)} ≈ {nm(x, 1)}</> : <>pH of B ≈ {nm(p)} + {nm(lg, 2)} ≈ {nm(x, 1)}</>, note: 'check: A is more acidic, so its pH is lower' },
      ], () => (Math.abs((findA ? 10 ** -x / 10 ** -p : 10 ** -p / 10 ** -x) / k - 1) < 1e-9 ? null : 'pH wrong'))
  }
  const mode = rng.pick(['ph', 'conc', 'compare'] as const)
  if (mode === 'ph') {
    const lead = rng.pick([1.6, 2, 2.5, 3.2, 4, 5, 6.3, 8]), e = rng.int(2, 12)
    const h = lead * 10 ** -e, p = -Math.log10(h)
    return prob(<>A solution has a hydrogen ion concentration of {nm(lead)} × 10{sup(-e)} mol/L. What is its pH?</>,
      [{ ask: 'pH, to one decimal:', choices: numChoices(rng, p, [[-p, 'The minus sign in pH = −log [H⁺] makes the answer positive.'], [e, `That’s the pH of 10${sup(-e)}. The ${nm(lead)} in front changes it.`], [e + Math.log10(lead), `log ${nm(lead)} is added to −${e} before the minus sign, so it makes the pH smaller.`]], (v) => nm(v, 1), () => p + rng.pick([-1.5, -0.8, 0.9, 1.6])) }], [
        { math: <>pH = −log ({nm(lead)} × 10{sup(-e)})</>, note: 'the definition of pH' },
        { math: <>= −(log {nm(lead)} − {e}) ≈ −({nm(Math.log10(lead), 2)} − {e}) ≈ {nm(p, 1)}</>, note: 'product law; then the minus sign switches both signs' },
      ], () => (Math.abs(10 ** -p / h - 1) < 1e-9 ? null : 'pH wrong'))
  }
  if (mode === 'conc') {
    const [what, p] = rng.pick([['Lemon juice', 2.2], ['Vinegar', 2.7], ['Orange juice', 3.6], ['Tomato juice', 4.3], ['Black coffee', 5.1], ['Milk', 6.6], ['Blood', 7.4], ['Sea water', 8.1], ['Baking soda in water', 8.4], ['Household ammonia', 11.6]] as [string, number][])
    const h = 10 ** -p
    return prob(<>{what} has a pH of about {nm(p)}. What is its hydrogen ion concentration?</>,
      [{ ask: '[H⁺]:', choices: sciChoices(rng, h, 'mol/L', [[10 ** p, 'The exponent is negative: [H⁺] = 10 to the power of −pH.'], [p * 10 ** -Math.floor(p), 'The whole pH is the exponent, including the decimal.'], [h * 10, 'Check the exponent on your calculator.']]) }], [
        { math: <>{nm(p)} = −log [H⁺] → log [H⁺] = −{nm(p)}</>, note: 'move the minus sign first' },
        { math: <>[H⁺] = 10<sup>−{nm(p)}</sup> ≈ {sci(h)} mol/L</>, note: 'exponential form' },
      ], () => (Math.abs(-Math.log10(h) - p) < 1e-9 ? null : 'concentration wrong'))
  }
  const lo = rng.int(20, 60) / 10, d = rng.int(4, 32) / 10
  const hi = r1(lo + d), k = 10 ** d
  return prob(<>One lake has a pH of {nm(lo)} and another has a pH of {nm(hi)}. About how many times as acidic is the more acidic lake?</>,
    [{ ask: 'Times as acidic:', choices: numChoices(rng, k, [[d, 'That’s how many powers of 10 apart they are. Raise 10 to it.'], [hi / lo, 'pH values are exponents: subtract them, don’t divide.'], [10 * d, 'Use 10 to the power of the difference, not 10 times it.']], many, () => k * rng.pick([0.4, 0.7, 1.6, 2.5])) }], [
      { math: <>the lake with pH {nm(lo)} is more acidic</>, note: 'a lower pH means more hydrogen ions, because of the minus sign' },
      { math: <><Frac n={<>10<sup>−{nm(lo)}</sup></>} d={<>10<sup>−{nm(hi)}</sup></>} /> = 10<sup>{nm(hi)} − {nm(lo)}</sup> = 10<sup>{nm(d)}</sup> ≈ {many(k)}</>, note: 'divide the concentrations: subtract the exponents' },
    ], () => (Math.abs(10 ** -lo / 10 ** -hi / k - 1) < 1e-9 ? null : 'ratio wrong'))
}

/* =================== Growth and decay: find any variable =================== */
function growthvars(rng: Rng): Problem {
  if (rng.chance(0.5)) {
    const h = rng.pick([5, 6, 8, 12, 15, 20, 24, 30]), unit = rng.pick(['hours', 'days', 'years'])
    const A0 = rng.int(4, 40) * 20, t = Math.round(h * rng.pick([0.6, 1.4, 1.7, 2.3, 2.6, 3.2]))
    const half = 0.5 ** (t / h), A = Math.round(A0 * half * 100) / 100
    const base = <Par><Frac n="1" d="2" /></Par>
    const start: Line = { math: <>A = A₀{base}<sup><Frac n="t" d="h" /></sup></>, note: 'one half for every half-life h' }
    const find = rng.pick(['A', 'A0', 'h'] as const)
    if (find === 'A') {
      const x = A0 * half
      return prob(<>A {A0} mg sample has a half-life of {h} {unit}. How much is left after {t} {unit}?</>, [{ ask: 'Amount left, A:', choices: numChoices(rng, x, [[A0 * 0.5 ** (h / t), 'The exponent is time over half-life, not the other way around.'], [(A0 * h) / (2 * t), 'Decay isn’t linear: multiply by one half for each half-life.'], [A0 - x, 'That’s how much has decayed.']], (v) => `${nm(v, 1)} mg`) }], [
        start, { math: <>A = {A0}{base}<sup><Frac n={t} d={h} /></sup> ≈ {nm(x, 1)} mg</>, note: 'put in the values; A is already alone' },
      ])
    }
    if (find === 'A0') {
      const x = A / half
      return prob(<>A substance has a half-life of {h} {unit}. After {t} {unit}, {nm(A, 2)} mg is left. How much was there at the start?</>, [{ ask: 'Starting amount, A₀:', choices: numChoices(rng, x, [[A * half, 'You know the final amount, so divide by the power to go back.'], [(A * 2 * t) / h, 'Decay isn’t linear: use the power of one half.'], [A * 2, `That goes back one half-life only, which is ${h} ${unit}.`]], (v) => `${nm(v, 0)} mg`) }], [
        start, { math: <>{nm(A, 2)} = A₀{base}<sup><Frac n={t} d={h} /></sup></>, note: 'put in the values' },
        { math: <>A₀ = <Frac n={nm(A, 2)} d={<>0.5<sup><Frac n={t} d={h} /></sup></>} /> ≈ {nm(x, 0)} mg</>, note: 'divide both sides by the power' },
      ], () => (Math.abs(x / A0 - 1) < 0.01 ? null : 'start wrong'))
    }
    const x = (t * Math.log(0.5)) / Math.log(A / A0)
    return prob(<>A {A0} mg sample decays to {nm(A, 2)} mg in {t} {unit}. What is its half-life?</>, [{ ask: 'Half-life, h:', choices: numChoices(rng, x, [[(t * Math.log(A / A0)) / Math.log(0.5), 'Flip it: log 0.5 goes on top when you solve for h.'], [t / 2, 'That’s half of the time, not the time to lose half.'], [(t * A0) / (2 * (A0 - A)), 'Decay isn’t linear: solve with logs.']], (v) => `${nm(v, 1)} ${unit}`) }], [
      start, { math: <><Frac n={nm(A, 2)} d={A0} /> = {base}<sup><Frac n={t} d="h" /></sup></>, note: 'put in the values and divide by A₀' },
      { math: <>log <Par><Frac n={nm(A, 2)} d={A0} /></Par> = <Frac n={t} d="h" /> log 0.5</>, note: 'take log of both sides; the power law brings the exponent down' },
      { math: <>h = <Frac n={`${t} log 0.5`} d={<>log <Par><Frac n={nm(A, 2)} d={A0} /></Par></>} /> ≈ {nm(x, 1)} {unit}</>, note: 'multiply by h, then divide by the log' },
    ], () => (Math.abs(x / h - 1) < 0.01 ? null : 'half-life wrong'))
  }
  const pct = rng.pick([2, 2.5, 3, 4, 5, 6, 7, 8]), t = rng.int(4, 20), P0 = rng.int(20, 180) * 100
  const g = 1 + pct / 100, P = Math.round(P0 * g ** t)
  const place = rng.pick(['town', 'city', 'colony of birds'])
  const start: Line = { math: <>A = A₀(1 + r)<sup>t</sup></>, note: 'multiply by 1 + r every year' }
  const find = rng.pick(['A', 'A0', 'r', 't'] as const)
  if (find === 'A') return prob(<>A {place} has a population of {spaced(P0)} and grows by {nm(pct)}% per year. What is the population after {t} years?</>, [{ ask: 'Population, A:', choices: numChoices(rng, P, [[Math.round(P0 * (1 + (pct * t) / 100)), 'Growth compounds: raise 1 + r to the power t.'], [Math.round(P0 * g * t), 't is an exponent, not a multiplier.'], [Math.round(P0 * g ** (t - 1)), `There are ${t} years of growth.`]], (v) => spaced(v)) }], [
    start, { math: <>A = {spaced(P0)}({nm(g, 3)})<sup>{t}</sup> ≈ {spaced(P)}</>, note: 'A is already alone' },
  ])
  if (find === 'A0') {
    const x = P / g ** t
    return prob(<>A {place} has grown by {nm(pct)}% per year for {t} years and now has a population of {spaced(P)}. What was the population at the start?</>, [{ ask: 'Starting population, A₀:', choices: numChoices(rng, Math.round(x), [[Math.round(P * (1 - pct / 100) ** t), 'Undo growth by dividing by 1 + r, not by multiplying by 1 − r.'], [Math.round(P / (1 + (pct * t) / 100)), 'Growth compounds: divide by the power.'], [Math.round(P / g), 'That goes back only one year.']], (v) => spaced(v)) }], [
      start, { math: <>{spaced(P)} = A₀({nm(g, 3)})<sup>{t}</sup></>, note: 'put in the values' },
      { math: <>A₀ = <Frac n={spaced(P)} d={<>{nm(g, 3)}<sup>{t}</sup></>} /> ≈ {spaced(x)}</>, note: 'divide both sides by the power' },
    ], () => (Math.abs(x / P0 - 1) < 0.001 ? null : 'start wrong'))
  }
  if (find === 'r') {
    const x = ((P / P0) ** (1 / t) - 1) * 100
    return prob(<>A {place} grows from {spaced(P0)} to {spaced(P)} in {t} years. What is the yearly growth rate?</>, [{ ask: 'Growth rate, r:', choices: numChoices(rng, x, [[((P / P0 - 1) * 100) / t, 'Growth compounds: take a root, don’t divide by t.'], [(P / P0 - 1) * 100, `That’s the growth over all ${t} years.`], [100 + x, 'Subtract the 1: the growth factor is 1 + r.']], (v) => `${nm(v, 1)}%`, () => x + rng.pick([-1.2, -0.7, 0.8, 1.5])) }], [
      start, { math: <><Frac n={spaced(P)} d={spaced(P0)} /> = (1 + r)<sup>{t}</sup></>, note: 'put in the values and divide by A₀' },
      { math: <>1 + r = <Par><Frac n={spaced(P)} d={spaced(P0)} /></Par><sup><Frac n="1" d={t} /></sup> ≈ {nm(1 + x / 100, 3)}</>, note: `the unknown is in the base, so undo the power with root ${t}, not a log` },
      { math: <>r ≈ {nm(x / 100, 3)} = {nm(x, 1)}%</>, note: 'subtract 1' },
    ], () => (Math.abs(x - pct) < 0.05 ? null : 'rate wrong'))
  }
  const x = Math.log(P / P0) / Math.log(g)
  return prob(<>A {place} of {spaced(P0)} grows by {nm(pct)}% per year. How long does it take to reach {spaced(P)}?</>, [{ ask: 'Time, t:', choices: numChoices(rng, x, [[((P / P0 - 1) * 100) / pct, 'Growth compounds: solve with logs.'], [P / P0 / g, 'An exponent isn’t undone by dividing: take logs.'], [Math.log(P / P0) / Math.log(1 + pct / 10), `Write ${nm(pct)}% as a decimal: ${nm(pct / 100, 3)}.`]], (v) => `${nm(v, 1)} years`, () => x + rng.pick([-3, -2, 2, 3])) }], [
    start, { math: <><Frac n={spaced(P)} d={spaced(P0)} /> = {nm(g, 3)}<sup>t</sup></>, note: 'put in the values and divide by A₀' },
    { math: <>t = <Frac n={<>log <Par><Frac n={spaced(P)} d={spaced(P0)} /></Par></>} d={`log ${nm(g, 3)}`} /> ≈ {nm(x, 1)} years</>, note: 'take log of both sides, then divide' },
  ], () => (Math.abs(x - t) < 0.05 ? null : 'time wrong'))
}

export const logKinds: Kind[] = [
  { id: 'logeval', label: 'Evaluate a logarithm', group: 'Logarithms', make: logeval },
  { id: 'logform', label: 'Exponential ↔ log form', group: 'Logarithms', make: logform },
  { id: 'loglaws', label: 'Laws of logarithms', group: 'Logarithms', make: loglaws },
  { id: 'expsolve', label: 'Solve with logs', group: 'Equations', make: expsolve },
  { id: 'logeq', label: 'Logarithmic equations', group: 'Equations', make: logeq, test: 'all' },
  { id: 'halflife', label: 'Doubling & half-life', group: 'Applications', make: halflife },
  { id: 'growthvars', label: 'Growth & decay: any variable', group: 'Applications', make: growthvars },
  { id: 'richter', label: 'Richter scale (earthquakes)', group: 'Applications', make: richter },
  { id: 'decibel', label: 'Decibel scale (sound)', group: 'Applications', make: decibel },
  { id: 'phscale', label: 'pH scale (acids & bases)', group: 'Applications', make: phscale },
]
