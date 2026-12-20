/* oxlint-disable react/only-export-components -- question data file: small render helpers live beside the generators */
import type { ReactNode } from 'react'
import { Frac } from '../../components/ui'
import { gcd } from '../../lib/math'
import type { Rng } from '../../lib/rng'
import { Big, close, money, nm, numChoices, plus, shift, sup } from '../fmt'
import { checkChoices, choose, type Kind, type Line, type PStep, type Problem } from '../types'

const prob = (prompt: ReactNode, steps: PStep[], solution: Line[], extra?: () => string | null, visual?: (d: boolean) => ReactNode): Problem => ({
  prompt, steps, solution, visual, check: () => checkChoices(steps) ?? extra?.() ?? null,
})
const showLine = (x: ReactNode) => <div className="math text-lg text-muted">{x}</div>

/** A number as a stacked fraction when it isn't whole (best fraction with a small denominator). */
function ratR(x: number): ReactNode {
  if (Number.isInteger(Math.round(x * 1e9) / 1e9)) return nm(x)
  for (let d = 2; d <= 20000; d++) {
    const n = Math.round(x * d)
    if (Math.abs(n / d - x) < 1e-9) {
      const g = gcd(Math.abs(n), d)
      return <>{n < 0 && '−'}<Frac n={Math.abs(n) / g} d={d / g} /></>
    }
  }
  return nm(x, 3)
}
const ROOT: Record<number, string> = { 2: '√', 3: '∛', 4: '∜', 5: '⁵√' }
/** an exponent like −2 over 3, written as a small stacked fraction up high */
const ExpF = ({ m, n }: { m: number; n: number }) => (
  <sup className="text-[0.75em]">
    {m < 0 && '−'}
    <Frac n={Math.abs(m)} d={n} />
  </sup>
)
const BaseR = ({ p, q }: { p: number; q: number }) => (q === 1 ? <>{p}</> : <>(<Frac n={p} d={q} />)</>)

/* =================== 1. Exponent laws =================== */
function expLaws(rng: Rng): Problem {
  if (rng.chance(0.55)) {
    const n = rng.pick([2, 3, 3, 4, 5])
    const tp = n >= 4 ? rng.pick([2, 3]) : rng.pick([2, 3, 4, 5])
    const frac = rng.chance(0.3) && n <= 3
    const tq = frac ? rng.pick([2, 3, 5].filter((v) => v !== tp && gcd(v, tp) === 1)) : 1
    let m = rng.pick([1, 2, 3, -1, -2, -3])
    if (Math.abs(m) % n === 0) m = m > 0 ? 1 : -1
    const P = tp ** n, Q = tq ** n
    const value = (tp / tq) ** m
    const root = (pp: number, qq: number, k: number) => <>{ROOT[k]}{qq === 1 ? pp : <>(<Frac n={pp} d={qq} />)</>}</>
    const powR = (inner: ReactNode, e: number) => <>({inner}){sup(e)}</>
    const right = m < 0 ? <Frac n="1" d={powR(root(P, Q, n), -m)} /> : powR(root(P, Q, n), m)
    const steps: PStep[] = [
      {
        ask: 'Step 1: write it with a root',
        choices: choose(rng, { key: 'ok', content: right }, [
          { key: 'neg', content: <>−{powR(root(P, Q, n), Math.abs(m))}</>, hint: 'A negative exponent means take the reciprocal. It doesn’t make the answer negative.' },
          { key: 'swap', content: Math.abs(m) === 1 ? <>{P}{Q > 1 ? <>÷{Q}</> : ''}{sup(n)}</> : powR(root(P, Q, Math.abs(m) as 2), n), hint: 'The bottom of the exponent is the root; the top is the power.' },
          { key: 'mul', content: <>{nm((P / Q) * (m / n), 3)}</>, hint: 'An exponent is not multiplication.' },
        ]),
        show: showLine(right),
      },
      {
        ask: 'Step 2: evaluate',
        choices: numChoices(rng, value, [
          [-((tp / tq) ** Math.abs(m)), 'A negative exponent flips the base. It doesn’t make it negative.'],
          [m < 0 ? (tp / tq) ** -m : 1 / value, m < 0 ? 'The negative exponent means 1 over the answer.' : 'There’s no negative exponent here.'],
          [(P / Q) * (m / n), 'Take the root first, then the power.'],
          [(tp / tq) ** (m * n), 'Take the root first: the root undoes the power of the base.'],
        ], ratR, () => value * rng.pick([2, 3, 0.5])),
      },
    ]
    return prob(
      <>Evaluate without a calculator: <Big><BaseR p={P} q={Q} /><ExpF m={m} n={n} /></Big></>,
      steps,
      [
        { math: <><BaseR p={P} q={Q} /><ExpF m={m} n={n} /> = {right}</>, note: `bottom of the exponent (${n}) = which root; top (${Math.abs(m)}) = which power${m < 0 ? '; negative = reciprocal' : ''}` },
        { math: <>{ROOT[n]}{Q === 1 ? P : <>(<Frac n={P} d={Q} />)</>} = {tq === 1 ? tp : <Frac n={tp} d={tq} />}</>, note: `because (${tq === 1 ? tp : `${tp} over ${tq}`})${sup(n)} = ${Q === 1 ? P : `${P} over ${Q}`}` },
        { math: <>= {ratR(value)}</>, note: Math.abs(m) === 1 ? '' : `raise to the power ${Math.abs(m)}` },
      ],
      () => (close(value, (P / Q) ** (m / n)) ? null : 'value wrong'),
    )
  }
  // algebra: (c x^p y^q)^n ÷ (d x^r y^s)
  const c = rng.pick([2, 3, -2]), n = rng.pick([2, 3])
  const cn = c ** n
  const d = rng.pick([1, 2, 4].filter((v) => cn % v === 0 && v !== Math.abs(cn)))
  const p = rng.pick([1, 2, 3, -1, -2]), q = rng.pick([1, 2, -1, -3]), r = rng.pick([1, 2, -1, -2, 3]), s = rng.pick([1, -1, 2, -2])
  const res = { k: cn / d, X: p * n - r, Y: q * n - s }
  const Mono = ({ k, X, Y }: { k: number; X: number; Y: number }) => {
    const top: ReactNode[] = [], bot: ReactNode[] = []
    const put = (v: string, e: number) => {
      if (e > 0) top.push(<span key={v}>{v}{e === 1 ? '' : sup(e)}</span>)
      if (e < 0) bot.push(<span key={v}>{v}{e === -1 ? '' : sup(-e)}</span>)
    }
    put('x', X)
    put('y', Y)
    const kk = Math.abs(k)
    const t = <>{k < 0 && '−'}{kk !== 1 || !top.length ? nm(kk) : ''}{top}</>
    return bot.length ? <>{k < 0 && '−'}<Frac n={<>{kk !== 1 || !top.length ? nm(kk) : ''}{top}</>} d={bot} /></> : t
  }
  const key = (m: { k: number; X: number; Y: number }) => `m:${m.k},${m.X},${m.Y}`
  const wrong = [
    [{ k: cn / d, X: p + n - r, Y: q + n - s }, 'A power of a power multiplies the exponents: (x^a)^n = x^(an).'],
    [{ k: (c * n) / d, X: res.X, Y: res.Y }, `Raise the number to the power too: (${nm(c)})${sup(n)} = ${nm(cn)}.`],
    [{ k: cn / d, X: r - p * n, Y: s - q * n }, 'When dividing, subtract the bottom exponent from the top one.'],
    [{ k: cn / d, X: p * n + r, Y: q * n + s }, 'Dividing subtracts exponents; multiplying adds them.'],
  ] as const
  const xR = (e: number) => <>x{e === 1 ? '' : sup(e)}</>
  const yR = (e: number) => <>y{e === 1 ? '' : sup(e)}</>
  const steps: PStep[] = [
    {
      ask: 'Simplify. Write the answer with positive exponents.',
      choices: choose(rng, { key: key(res), content: <Mono {...res} /> }, wrong.map(([m, h]) => ({ key: key(m), content: <Mono {...m} />, hint: h }))),
    },
  ]
  return prob(
    <>Simplify: <Big><Frac n={<>({nm(c)}{xR(p)}{yR(q)}){sup(n)}</>} d={<>{d === 1 ? '' : d}{xR(r)}{yR(s)}</>} /></Big></>,
    steps,
    [
      { math: <Frac n={<>{nm(cn)}{xR(p * n)}{yR(q * n)}</>} d={<>{d === 1 ? '' : d}{xR(r)}{yR(s)}</>} />, note: `power of a product: raise each part to the power ${n} (multiply exponents)` },
      { math: <>{nm(cn / d)}{xR(res.X)}{yR(res.Y)}</>, note: `divide: ${nm(cn)} ÷ ${d}; subtract exponents (${p * n} − (${nm(r)}) and ${q * n} − (${nm(s)}))` },
      { math: <Mono {...res} />, note: 'a negative exponent moves the factor to the bottom' },
    ],
  )
}

/* =================== 2. Growth and decay =================== */
function growth(rng: Rng): Problem {
  const ctx = rng.pick(['half', 'double', 'percent', 'time'] as const)
  if (ctx === 'half' || ctx === 'double' || ctx === 'time') {
    const half = ctx === 'half' || (ctx === 'time' && rng.chance(0.5))
    const A0 = half ? rng.pick([80, 160, 200, 320, 640, 1000]) : rng.pick([50, 100, 150, 250, 300])
    const per = half ? rng.pick([5, 8, 12, 20, 30]) : rng.pick([15, 20, 30, 40])
    const unit = half ? 'years' : 'minutes'
    const j = rng.int(2, 5)
    const t = j * per
    const A = half ? A0 / 2 ** j : A0 * 2 ** j
    const baseR = half ? <>(<Frac n="1" d="2" />)</> : <>2</>
    const eqR = (e: ReactNode, b: ReactNode = baseR) => <>A(t) = {A0}{b}<sup className="text-[0.75em]">{e}</sup></>
    const eq = eqR(<Frac n="t" d={per} />)
    const what = half ? `A sample of ${A0} mg of a radioactive isotope has a half-life of ${per} ${unit}.` : `A culture starts with ${A0} bacteria and doubles every ${per} ${unit}.`
    const step1: PStep = {
      ask: 'Step 1: the equation',
      choices: choose(rng, { key: 'ok', content: eq }, [
        { key: 'flip', content: eqR(<Frac n={per} d="t" />), hint: `t over ${per} counts how many ${half ? 'half-lives' : 'doubling times'} have passed.` },
        { key: 'base', content: eqR(<Frac n="t" d={per} />, half ? <>2</> : <>(<Frac n="1" d="2" />)</>), hint: half ? 'Halving means multiplying by one half each time.' : 'Doubling means multiplying by 2 each time.' },
        { key: 'lin', content: <>A(t) = {A0} {half ? '−' : '+'} {half ? <Frac n={A0} d="2" /> : A0}t</>, hint: 'Exponential change multiplies by the same factor each period; it doesn’t add the same amount.' },
      ]),
      show: showLine(eq),
    }
    if (ctx === 'time') {
      const target = A
      const steps: PStep[] = [
        step1,
        {
          ask: <>Step 2: how long until there {half ? 'is' : 'are'} {nm(target)}{half ? ' mg' : ' bacteria'}?</>,
          choices: numChoices(rng, t, [[j, `That’s the number of ${half ? 'half-lives' : 'doublings'}. Each one takes ${per} ${unit}.`], [(t * 2) / j, 'Count the halvings or doublings again.'], [per * (j + 1), `${nm(A0)} → ${nm(half ? A0 / 2 : A0 * 2)} is one ${half ? 'half-life' : 'doubling'}. Count from there.`]], (x) => `${nm(x)} ${unit}`, () => per * (j + rng.pick([-1, 1, 2]))),
        },
      ]
      return prob(
        <>{what} How long until there {half ? 'is' : 'are'} {nm(target)}{half ? ' mg' : ' bacteria'}?</>,
        steps,
        [
          { math: eq, note: 'start amount × factor raised to (number of periods)' },
          { math: <>{nm(target)} = {A0}{baseR}{sup('n')}</>, note: 'n = number of periods' },
          { math: <>{baseR}{sup('n')} = {half ? <Frac n="1" d={2 ** j} /> : 2 ** j} = {baseR}{sup(j)}</>, note: `divide by ${A0}; ${2 ** j} = 2${sup(j)}` },
          { math: <>n = {j}, so t = {j} × {per} = {t} {unit}</>, note: '' },
        ],
        () => (close(A0 * (half ? 0.5 : 2) ** (t / per), target) ? null : 'time wrong'),
      )
    }
    const steps: PStep[] = [
      step1,
      {
        ask: <>Step 2: the amount after {t} {unit}</>,
        choices: numChoices(rng, A, [
          [half ? A0 / (2 * j) : A0 * 2 * j, `${half ? 'Halving' : 'Doubling'} ${j} times means ${half ? 'dividing' : 'multiplying'} by 2${sup(j)}, not by ${2 * j}.`],
          [half ? A0 / 2 ** (j - 1) : A0 * 2 ** (j - 1), `${t} ÷ ${per} = ${j} periods.`],
          [half ? A0 * 2 ** j : A0 / 2 ** j, half ? 'It’s decaying: the amount goes down.' : 'It’s growing: the amount goes up.'],
        ], (x) => `${nm(x)}${half ? ' mg' : ''}`),
      },
    ]
    return prob(
      <>{what} How much {half ? 'is left' : 'is there'} after {t} {unit}?</>,
      steps,
      [
        { math: eq, note: `${half ? 'half-life' : 'doubling time'}: the exponent counts periods` },
        { math: <>A({t}) = {A0}{baseR}{sup(j)}</>, note: `${t} ÷ ${per} = ${j}` },
        { math: <>= {nm(A)}{half ? ' mg' : ''}</>, note: '' },
      ],
    )
  }
  const grow = rng.chance(0.5)
  const r = rng.pick([2, 3, 4, 5, 6, 8, 12, 15]), t = rng.int(4, 15)
  const A0 = grow ? rng.pick([12000, 25000, 45000, 80000]) : rng.pick([18000, 32000, 45000, 60000])
  const f = 1 + (grow ? r : -r) / 100
  const A = A0 * f ** t
  const what = grow ? `A town of ${A0.toLocaleString('en-CA')} people grows by ${r}% a year.` : `A car bought for ${money(A0)} loses ${r}% of its value each year.`
  const fmt = (x: number) => (grow ? `${Math.round(x).toLocaleString('en-CA')} people` : money(x))
  const steps: PStep[] = [
    {
      ask: 'Step 1: the equation',
      choices: choose(rng, { key: 'ok', content: <>A = {A0.toLocaleString('en-CA')}({nm(f, 2)}){sup('t')}</> }, [
        { key: 'sign', content: <>A = {A0.toLocaleString('en-CA')}({nm(1 + (grow ? -r : r) / 100, 2)}){sup('t')}</>, hint: grow ? 'Growth: the factor is 1 + the rate.' : 'Losing value: the factor is 1 − the rate.' },
        { key: 'pct', content: <>A = {A0.toLocaleString('en-CA')}({nm(grow ? 1 + r : r - 1)}){sup('t')}</>, hint: `Write ${r}% as a decimal: ${nm(r / 100)}.` },
        { key: 'rate', content: <>A = {A0.toLocaleString('en-CA')}({nm(r / 100)}){sup('t')}</>, hint: `Each year you keep ${grow ? '100% plus' : '100% minus'} ${r}%: the factor is ${nm(f, 2)}.` },
      ]),
      show: showLine(<>A = {A0.toLocaleString('en-CA')}({nm(f, 2)}){sup('t')}</>),
    },
    {
      ask: <>Step 2: after {t} years</>,
      choices: numChoices(rng, grow ? Math.round(A) : A, [
        [A0 * (1 + ((grow ? r : -r) / 100) * t), 'Exponential, not linear: the change is a percent of the new amount each year.'],
        [A0 * (1 + (grow ? -r : r) / 100) ** t, 'Check whether the factor is above or below 1.'],
        [A0 * f ** (t - 1), `Raise the factor to the power ${t}.`],
      ], fmt),
    },
  ]
  return prob(
    <>{what} Find the {grow ? 'population' : 'value'} after {t} years.</>,
    steps,
    [
      { math: <>A = A₀(1 {grow ? '+' : '−'} r){sup('t')}</>, note: `r = ${r}% = ${nm(r / 100)}` },
      { math: <>A = {A0.toLocaleString('en-CA')}({nm(f, 2)}){sup(t)}</>, note: '' },
      { math: <>A ≈ {fmt(A)}</>, note: 'calculator' },
    ],
  )
}

/* =================== 3. Exponential graphs =================== */
function expGraph(rng: Rng): Problem {
  const half = rng.chance(0.35)
  const b = half ? 0.5 : rng.pick([2, 3])
  const a = rng.pick([1, 2, 3, -1, -2])
  const d = half ? rng.int(0, 2) : rng.int(-2, 0)
  const c = rng.int(-5, 5)
  const f = (x: number) => a * b ** (x - d) + c
  const yint = f(0)
  const bR = half ? <>(<Frac n="1" d="2" />)</> : <>{b}</>
  const eq = <>y = {a === 1 ? '' : a === -1 ? '−' : nm(a)}{bR}<sup className="text-[0.75em]">{shift('x', d)}</sup>{plus(c)}</>
  const incr = (a > 0) === (b > 1)
  const up = a > 0
  const steps: PStep[] = [
    {
      ask: 'Step 1: the horizontal asymptote',
      choices: choose(rng, { key: `y${c}`, content: `y = ${nm(c)}` }, [
        { key: `y${-c}`, content: `y = ${nm(-c)}`, hint: `${plus(c).trim() || '+ 0'} moves the asymptote ${c >= 0 ? 'up' : 'down'}.` },
        { key: `x${d}`, content: `x = ${nm(d)}`, hint: 'Exponential graphs have a horizontal asymptote (y = …), not a vertical one.' },
        { key: `y${c + a}`, content: `y = ${nm(c + a)}`, hint: 'The asymptote is where bˣ gets close to 0, so y gets close to c.' },
      ]),
      show: showLine(`asymptote y = ${nm(c)}`),
    },
    {
      ask: 'Step 2: the range',
      choices: choose(rng, { key: 'ok', content: `{y ∈ ℝ | y ${up ? '>' : '<'} ${nm(c)}}` }, [
        { key: 'flip', content: `{y ∈ ℝ | y ${up ? '<' : '>'} ${nm(c)}}`, hint: up ? 'a is positive, so the graph is above its asymptote.' : 'a is negative, so the graph is reflected below its asymptote.' },
        { key: 'eq', content: `{y ∈ ℝ | y ${up ? '≥' : '≤'} ${nm(c)}}`, hint: 'The graph gets close to the asymptote but never touches it.' },
        { key: 'all', content: '{y ∈ ℝ}', hint: 'An exponential graph stays on one side of its asymptote.' },
      ]),
      show: showLine(`range {y ∈ ℝ | y ${up ? '>' : '<'} ${nm(c)}}`),
    },
    {
      ask: 'Step 3: the y-intercept',
      choices: numChoices(rng, yint, [
        [a * b ** d + c, `Substitute x = 0: the exponent is 0 − (${nm(d)}).`],
        [a * b ** -d - c, `Add ${nm(c)}, don’t subtract.`],
        [(a * b) ** -d + c, 'Do the power before multiplying by a.'],
        [a + c, `b⁰ = 1, but here the exponent is ${nm(-d)}, not 0.`],
      ], (x) => nm(x), () => yint + rng.pick([-2, -1, 1, 2])),
    },
    {
      ask: 'Step 4: is the function increasing or decreasing?',
      choices: choose(rng, { key: incr ? 'inc' : 'dec', content: incr ? 'increasing' : 'decreasing' }, [
        { key: incr ? 'dec' : 'inc', content: incr ? 'decreasing' : 'increasing', hint: 'b > 1 grows and 0 < b < 1 decays; a negative a flips that.' },
        { key: 'neither', content: 'neither', hint: 'An exponential function always goes one way.' },
      ]),
    },
  ]
  // the extra choice so there are always three in step 4
  if (steps[3].choices.length < 3) steps[3].choices.push({ key: 'both', content: 'increasing, then decreasing', hint: 'An exponential function always goes one way.' })
  const visual = (done: boolean) => {
    const X = (x: number) => 20 + (x + 6) * 20, Y = (y: number) => 130 - y * 10
    const pts: string[] = []
    for (let x = -6; x <= 6; x += 0.1) {
      const y = f(x)
      if (Math.abs(y) < 13) pts.push(`${X(x).toFixed(1)},${Y(y).toFixed(1)}`)
    }
    return (
      <svg viewBox="0 0 280 260">
        {[-6, -3, 3, 6].map((v) => <line key={v} x1={X(v)} x2={X(v)} y1={0} y2={260} stroke="var(--color-line)" strokeWidth={0.5} />)}
        <line x1={0} x2={280} y1={Y(0)} y2={Y(0)} stroke="var(--color-muted)" />
        <line x1={X(0)} x2={X(0)} y1={0} y2={260} stroke="var(--color-muted)" />
        {done && (
          <>
            <line x1={0} x2={280} y1={Y(c)} y2={Y(c)} stroke="var(--color-hi)" strokeDasharray="6 4" strokeWidth={2} />
            <polyline points={pts.join(' ')} fill="none" stroke="var(--color-side-c)" strokeWidth={3} className="anim-rise" />
            <circle cx={X(0)} cy={Y(yint)} r={5} fill="var(--color-side-b)" className="anim-pop" />
            <text x={274} y={Y(c) - 5} textAnchor="end" fontSize={11} fill="var(--color-hi)">y = {nm(c)}</text>
          </>
        )}
        {!done && <text x={140} y={250} textAnchor="middle" fontSize={11} fill="var(--color-muted)">the graph appears when you finish</text>}
      </svg>
    )
  }
  return prob(
    <>For <Big>{eq}</Big></>,
    steps,
    [
      { math: <>asymptote y = {nm(c)}</>, note: `b${sup('x')} is never 0, but gets close; then the graph shifts ${c >= 0 ? 'up' : 'down'} ${Math.abs(c)}` },
      { math: <>{`{y ∈ ℝ | y ${up ? '>' : '<'} ${nm(c)}}`}</>, note: up ? 'a > 0: above the asymptote' : 'a < 0: reflected, below the asymptote' },
      { math: <>y = {nm(a)}{bR}<sup className="text-[0.75em]">{shift('0', d)}</sup>{plus(c)} = {nm(yint)}</>, note: 'y-intercept: put x = 0' },
      { math: <>{incr ? 'increasing' : 'decreasing'}</>, note: `b ${b > 1 ? '> 1' : '< 1'}${a < 0 ? ', and a < 0 flips it' : ''}` },
    ],
    () => (Number.isInteger(Math.round(yint * 1e9) / 1e9) ? null : 'y-intercept not whole'),
    visual,
  )
}


/* =================== 4. Equations with a common base =================== */
/** a·x + c as text for an exponent, like "2x − 3" (or just the number when a = 0) */
const linT = (a: number, c: number) => {
  if (a === 0) return nm(c)
  const ax = a === 1 ? 'x' : a === -1 ? '−x' : `${nm(a)}x`
  return `${ax}${plus(c)}`
}
/** b to the power p as it appears in the question: 8, or 1 over 4 when p is negative */
const PowB = ({ b, p }: { b: number; p: number }) => (p > 0 ? <>{b ** p}</> : <>(<Frac n="1" d={b ** -p} />)</>)
const Raised = ({ base, a, c }: { base: ReactNode; a: number; c: number }) => (
  <>
    {base}
    <sup className="text-[0.7em]">{linT(a, c)}</sup>
  </>
)

function expEquation(rng: Rng): Problem {
  const b = rng.pick([2, 2, 3, 5])
  const maxP = b === 2 ? 5 : 3
  let p = 0, q = 0, a1 = 0, c1 = 0, a2 = 0, c2 = 0, x0 = 0
  for (let tries = 0; tries < 500; tries++) {
    p = rng.int(1, maxP) * (rng.chance(0.2) ? -1 : 1)
    q = rng.int(1, maxP) * (rng.chance(0.15) ? -1 : 1)
    if (p === q) continue
    a1 = rng.pick([1, 1, 2, 3, -1])
    c1 = rng.int(-4, 4)
    a2 = rng.chance(0.3) ? 0 : rng.pick([1, 1, 2, -1])
    x0 = rng.int(-3, 5)
    // choose c2 so that x0 solves p(a1 x + c1) = q(a2 x + c2)
    const rhs = p * (a1 * x0 + c1) - q * a2 * x0
    if (rhs % q !== 0) continue
    c2 = rhs / q
    if (Math.abs(c2) > 9 || p * a1 - q * a2 === 0) continue
    if (a2 === 0 && c2 === 0) continue
    break
  }
  const P1 = p * a1, P0 = p * c1, Q1 = q * a2, Q0 = q * c2
  const same = (e1: [number, number], e2: [number, number]) => <>{b}<sup className="text-[0.7em]">{linT(...e1)}</sup> = {b}<sup className="text-[0.7em]">{linT(...e2)}</sup></>
  const k = (e1: number[], e2: number[]) => `e:${e1.join(',')}|${e2.join(',')}`
  const lhs = <Raised base={<PowB b={b} p={p} />} a={a1} c={c1} />
  const rhs = a2 === 0 && c2 === 1 ? <PowB b={b} p={q} /> : <Raised base={<PowB b={b} p={q} />} a={a2} c={c2} />
  const steps: PStep[] = [
    {
      ask: `Step 1: write both sides as powers of ${b}`,
      choices: choose(rng, { key: k([P1, P0], [Q1, Q0]), content: same([P1, P0], [Q1, Q0]) }, [
        { key: k([P1, c1], [Q1, c2]), content: same([P1, c1], [Q1, c2]), hint: `Multiply the whole exponent by ${nm(p)}, the constant too: (${b}${sup(p)}) to the power (${linT(a1, c1)}) gives ${b} to the power (${linT(P1, P0)}).` },
        { key: k([a1, c1 + p], [a2, c2 + q]), content: same([a1, c1 + p], [a2, c2 + q]), hint: 'A power of a power multiplies the exponents. It doesn’t add them.' },
        { key: k([-P1, -P0], [Q1, Q0]), content: same([-P1, -P0], [Q1, Q0]), hint: p < 0 ? `1 over ${b ** -p} is ${b}${sup(p)}: keep the negative.` : `${b ** p} is ${b}${sup(p)}, a positive power.` },
        { key: k([P1, P0], [-Q1, -Q0]), content: same([P1, P0], [-Q1, -Q0]), hint: q < 0 ? `1 over ${b ** -q} is ${b}${sup(q)}: keep the negative.` : `${b ** q} is ${b}${sup(q)}, a positive power.` },
      ]),
      show: showLine(same([P1, P0], [Q1, Q0])),
    },
    {
      ask: 'Step 2: solve for x',
      choices: numChoices(rng, x0, [
        [(Q0 - P0) / (P1 + Q1 === 0 ? 1 : P1 + Q1), 'Move the x terms to one side: subtract, don’t add.'],
        [(c2 * q - c1) / (P1 - Q1), 'Multiply the constants by their power too.'],
        [(P0 - Q0) / (P1 - Q1), 'Check the signs when you move terms across the equals sign.'],
      ], (v) => ratR(v), () => x0 + rng.pick([-2, -1, 1, 2])),
    },
  ]
  return prob(
    <>Solve <Big>{lhs} = {rhs}</Big></>,
    steps,
    [
      { math: <>{b ** Math.abs(p)} = {b}{sup(Math.abs(p))}{p < 0 || q < 0 ? <>, and <Frac n="1" d={`${b}ⁿ`} /> = {b}<sup>−n</sup></> : null}{Math.abs(q) !== Math.abs(p) ? <>, {b ** Math.abs(q)} = {b}{sup(Math.abs(q))}</> : null}</>, note: `write every base as a power of ${b}` },
      { math: <>({b}{sup(p)})<sup className="text-[0.7em]">{linT(a1, c1)}</sup> = ({b}{sup(q)})<sup className="text-[0.7em]">{linT(a2, c2)}</sup></>, note: 'same equation, new bases' },
      { math: same([P1, P0], [Q1, Q0]), note: 'power of a power: multiply the exponents' },
      { math: <>{linT(P1, P0)} = {linT(Q1, Q0)}</>, note: 'same base on both sides, so the exponents are equal' },
      { math: <>x = {nm(x0)}</>, note: `check: both sides equal ${b}${sup(P1 * x0 + P0)}` },
    ],
    () => (P1 * x0 + P0 === Q1 * x0 + Q0 && close(Math.log(b ** p) * (a1 * x0 + c1), Math.log(b ** q) * (a2 * x0 + c2)) ? null : 'x doesn’t solve it'),
  )
}

export const exponentialKinds: Kind[] = [
  { id: 'explaws', label: 'Exponent laws & rational exponents', group: 'Exponential', make: expLaws },
  { id: 'expeq', label: 'Equations with a common base', group: 'Exponential', make: expEquation },
  { id: 'growth', label: 'Growth & decay problems', group: 'Exponential', make: growth },
  { id: 'expgraph', test: 'all', label: 'Graph properties', group: 'Exponential', make: expGraph },
]
