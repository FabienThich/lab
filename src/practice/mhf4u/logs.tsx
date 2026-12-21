/* oxlint-disable react/only-export-components -- question data file: small render helpers live beside the generators */
import type { ReactNode } from 'react'
import { Frac, FracNum, Par } from '../../components/ui'
import { gcd } from '../../lib/math'
import type { Rng } from '../../lib/rng'
import { Big, nm, numChoices, shift, sup, Terms } from '../fmt'
import { checkChoices, choose, type Choice, type Kind, type Line, type PStep, type Problem } from '../types'

/* MHF4U: exponential and logarithmic functions. Proved on the logarithms page (log as the inverse of bˣ, the laws). */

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
    { math: <>{nm(N)} = {N0}<Par><Frac n="1" d="2" /></Par><sup><Frac n="t" d={h} /></sup></>, note: <>A = A₀(<Frac n="1" d="2" />)<sup>t ÷ h</sup>: one half for every half-life</> },
    { math: <><Par><Frac n="1" d="2" /></Par><sup><Frac n="t" d={h} /></sup> = {nm(left)} → <Frac n="t" d={h} /> = <Frac n={`log ${nm(left)}`} d="log 0.5" /></>, note: 'divide by the start amount, then take logs' },
    { math: <>t = {h} × <Frac n={`log ${nm(left)}`} d="log 0.5" /> ≈ {nm(t, 1)} {unit}</>, note: '' },
  ])
}

export const logKinds: Kind[] = [
  { id: 'logeval', label: 'Evaluate a logarithm', group: 'Logarithms', make: logeval },
  { id: 'logform', label: 'Exponential ↔ log form', group: 'Logarithms', make: logform },
  { id: 'loglaws', label: 'Laws of logarithms', group: 'Logarithms', make: loglaws },
  { id: 'expsolve', label: 'Solve with logs', group: 'Equations', make: expsolve },
  { id: 'logeq', label: 'Logarithmic equations', group: 'Equations', make: logeq, test: 'all' },
  { id: 'halflife', label: 'Doubling & half-life', group: 'Applications', make: halflife },
]
