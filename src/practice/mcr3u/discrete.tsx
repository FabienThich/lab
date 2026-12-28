/* oxlint-disable react/only-export-components -- question data file: small render helpers live beside the generators */
import { Frac } from '../../components/ui'
import { nCr } from '../../lib/math'
import type { Rng } from '../../lib/rng'
import { prob, showLine } from '../common'
import { Big, close, money, nm, numChoices, sup } from '../fmt'
import { choose, type Kind, type PStep, type Problem } from '../types'

const SUBS = '₀₁₂₃₄₅₆₇₈₉'
const sub = (n: number | string) => String(n).split('').map((c) => (/\d/.test(c) ? SUBS[+c] : c)).join('')
const series = (terms: number[], last: number) => `${terms.map(nm).join(' + ').replace(/\+ −/g, '− ')} + … ${last < 0 ? '− ' + nm(-last) : '+ ' + nm(last)}`

/* =================== 1. Arithmetic series =================== */
function arithSeries(rng: Rng): Problem {
  const a = rng.int(-8, 20), d = rng.pick([2, 3, 4, 5, 6, 7, 9, -3, -4, -6])
  const n = rng.int(14, 60)
  const l = a + (n - 1) * d
  const S = (n * (a + l)) / 2
  if (rng.chance(0.4)) {
    const a0 = rng.pick([12, 15, 18, 20, 24]), d0 = rng.pick([2, 3, 4]), rows = rng.int(15, 35)
    const S0 = (rows * (2 * a0 + (rows - 1) * d0)) / 2
    const last = a0 + (rows - 1) * d0
    const steps: PStep[] = [
      {
        ask: 'Step 1: seats in the last row',
        choices: numChoices(rng, last, [[a0 + rows * d0, `The last row is row ${rows}: add ${d0} only ${rows - 1} times.`], [rows * d0, `Start from ${a0}.`], [a0 * rows, 'Each row adds the same number: arithmetic, not multiplication.']], (x) => nm(x)),
        show: showLine(`t${sub(rows)} = ${last}`),
      },
      {
        ask: 'Step 2: total seats',
        choices: numChoices(rng, S0, [[rows * (a0 + last), 'Divide by 2: you are averaging the first and last rows.'], [last * rows, 'Not every row is the last row: use the average row.'], [((rows - 1) * (a0 + last)) / 2, `There are ${rows} rows, not ${rows - 1}.`]], (x) => nm(x)),
      },
    ]
    return prob(
      <>A theatre has {a0} seats in the first row, and each row has {d0} more seats than the row in front. There are {rows} rows. How many seats are there?</>,
      steps,
      [
        { math: <>t{sub(rows)} = {a0} + ({rows} − 1)({d0}) = {last}</>, note: 'tₙ = a + (n − 1)d' },
        { math: <>S{sub(rows)} = <Frac n={rows} d="2" />({a0} + {last}) = {nm(S0)}</>, note: 'Sₙ = n over 2 × (first + last): pair the rows from the outside in' },
      ],
      () => (close(S0, (rows / 2) * (2 * a0 + (rows - 1) * d0)) ? null : 'sum wrong'),
    )
  }
  const steps: PStep[] = [
    {
      ask: 'Step 1: how many terms?',
      choices: numChoices(rng, n, [[n - 1, `Solve ${nm(l)} = ${nm(a)} + (n − 1)(${nm(d)}): there is one more term than there are jumps.`], [n + 1, 'Check: substitute your n into tₙ = a + (n − 1)d.'], [Math.round(l / d), 'Use tₙ = a + (n − 1)d.']], (x) => nm(x), () => n + rng.pick([-2, 2, 3])),
      show: showLine(`n = ${n}`),
    },
    {
      ask: 'Step 2: the sum',
      choices: numChoices(rng, S, [[n * (a + l), 'Divide by 2.'], [((n - 1) * (a + l)) / 2, `There are ${n} terms.`], [(n * l) / 2, 'Add the first and last terms, then multiply by n over 2.']], (x) => nm(x)),
    },
  ]
  return prob(
    <>Find the sum: <Big>{series([a, a + d, a + 2 * d], l)}</Big></>,
    steps,
    [
      { math: <>d = {nm(d)}, a = {nm(a)}</>, note: 'the same difference each time: arithmetic' },
      { math: <>{nm(l)} = {nm(a)} + (n − 1)({nm(d)}) → n = {n}</>, note: 'use tₙ to count the terms' },
      { math: <>S{sub(n)} = <Frac n={n} d="2" />({nm(a)} + {l < 0 ? `(${nm(l)})` : nm(l)}) = {nm(S)}</>, note: 'Sₙ = n over 2 × (first + last)' },
    ],
    () => (close(S, (n / 2) * (2 * a + (n - 1) * d)) ? null : 'sum wrong'),
  )
}

/* =================== 2. Geometric series =================== */
function geoSeries(rng: Rng): Problem {
  if (rng.chance(0.4)) {
    const third = rng.chance(0.5)
    const h = third ? 81 * rng.pick([1, 2, 3, 4]) : 16 * rng.pick([2, 4, 8])
    const [rn, rd] = third ? [2, 3] : [1, 2]
    const r = rn / rd
    const hits = rng.int(3, 5)
    const ups = Array.from({ length: hits - 1 }, (_, i) => h * r ** (i + 1))
    const total = h + 2 * ups.reduce((s, x) => s + x, 0)
    const steps: PStep[] = [
      {
        ask: 'Step 1: which distances does it travel?',
        choices: choose(rng, { key: 'ok', content: <>{h} + 2({ups.map(nm).join(' + ')})</> }, [
          { key: 'once', content: <>{h} + {ups.map(nm).join(' + ')}</>, hint: 'Each bounce goes up AND comes back down.' },
          { key: 'all2', content: <>2({[h, ...ups].map(nm).join(' + ')})</>, hint: `The first ${h} m is only down: it was dropped.` },
          { key: 'extra', content: <>{h} + 2({[...ups, h * r ** hits].map(nm).join(' + ')})</>, hint: `Count the hits: it stops at hit number ${hits}.` },
        ]),
        show: showLine(<>{h} + 2({ups.map(nm).join(' + ')})</>),
      },
      {
        ask: 'Step 2: total distance',
        choices: numChoices(rng, total, [[h + ups.reduce((s, x) => s + x, 0), 'The rebounds are travelled twice.'], [2 * (h + ups.reduce((s, x) => s + x, 0)), 'The drop is only travelled once.'], [total + 2 * h * r ** hits, 'One bounce too many.']], (x) => `${nm(x)} m`),
      },
    ]
    return prob(
      <>A ball is dropped from {h} m. Each bounce reaches <Frac n={rn} d={rd} /> of the height before. How far has it travelled when it hits the ground for the {['', '', '', 'third', 'fourth', 'fifth'][hits]} time?</>,
      steps,
      [
        { math: <>{h} m down</>, note: 'the drop' },
        { math: <>bounces: {ups.map(nm).join(', ')}</>, note: `each one is ${rn === 1 ? 'half' : 'two thirds'} of the last: a geometric series` },
        { math: <>{h} + 2({ups.map(nm).join(' + ')}) = {nm(total)} m</>, note: 'each bounce is up and down' },
      ],
    )
  }
  const a = rng.pick([2, 3, 4, 5, -2]), r = rng.pick([2, 3, -2, 2]), n = rng.int(5, r === 3 ? 7 : 10)
  const l = a * r ** (n - 1)
  const S = (a * (r ** n - 1)) / (r - 1)
  const steps: PStep[] = [
    {
      ask: 'Step 1: how many terms?',
      choices: numChoices(rng, n, [[n - 1, `${nm(l)} = ${nm(a)}(${nm(r)})${sup('n−1')}, so n − 1 = ${n - 1}.`], [n + 1, 'Check: substitute your n into a × rⁿ⁻¹.']], (x) => nm(x), () => n + rng.pick([-2, 2])),
      show: showLine(`n = ${n}`),
    },
    {
      ask: 'Step 2: the sum',
      choices: numChoices(rng, S, [
        [(a * (r ** (n - 1) - 1)) / (r - 1), 'The exponent in the sum formula is n, not n − 1.'],
        [(a * (r ** n - 1)) / r, 'Divide by r − 1.'],
        [(n * (a + l)) / 2, 'That’s the arithmetic formula. This series multiplies by r.'],
      ], (x) => nm(x)),
    },
  ]
  return prob(
    <>Find the sum: <Big>{series([a, a * r, a * r * r], l)}</Big></>,
    steps,
    [
      { math: <>r = {nm(r)}, a = {nm(a)}</>, note: 'the same ratio each time: geometric' },
      { math: <>{nm(l)} = {nm(a)}({nm(r)}){sup('n−1')} → n = {n}</>, note: `${nm(l / a)} = (${nm(r)})${sup(n - 1)}` },
      { math: <>S{sub(n)} = <Frac n={<>{nm(a)}(({nm(r)}){sup(n)} − 1)</>} d={`${nm(r)} − 1`} /> = {nm(S)}</>, note: 'Sₙ = a(rⁿ − 1) over (r − 1): multiply by r, shift, subtract' },
    ],
    () => (close(S, Array.from({ length: n }, (_, i) => a * r ** i).reduce((s, x) => s + x, 0)) ? null : 'sum wrong'),
  )
}

/* =================== 3. Pascal's triangle and binomials =================== */
function pascal(rng: Rng): Problem {
  if (rng.chance(0.3)) {
    const m = rng.int(2, 5), k = rng.int(2, 5)
    const paths = nCr(m + k, m)
    const steps: PStep[] = [
      {
        ask: 'How many shortest routes?',
        choices: numChoices(rng, paths, [[m * k, 'Count routes, not squares: add the routes into each corner (Pascal’s triangle).'], [nCr(m + k - 1, m), `Every route has ${m + k} moves.`], [2 ** (m + k), `Each route has exactly ${m} moves right and ${k} moves down; not every pattern works.`]], (x) => nm(x)),
      },
    ]
    return prob(
      <>On a grid of streets {m} blocks wide and {k} blocks tall, how many shortest routes go from the top-left corner to the bottom-right corner (moving only right or down)?</>,
      steps,
      [
        { math: <>routes to each corner = routes from the left + routes from above</>, note: 'the same rule that builds Pascal’s triangle' },
        { math: <>{m + k} moves in total, choose which {m} go right</>, note: '' },
        { math: <>C({m + k}, {m}) = {paths}</>, note: `row ${m + k} of Pascal’s triangle` },
      ],
    )
  }
  const n = rng.int(4, 7), a = rng.pick([1, 2, 3]), b = rng.pick([1, 2, 3, -1, -2, -3])
  const k = rng.int(1, n - 1), r = n - k
  const C = nCr(n, r)
  const coef = C * a ** k * b ** r
  const steps: PStep[] = [
    {
      ask: <>Step 1: the number from Pascal’s triangle for the x{sup(k)} term</>,
      choices: numChoices(rng, C, [[nCr(n - 1, r), `Use row ${n} (the row that starts 1, ${n}, …).`], [nCr(n, r) * 2, 'Read the number straight from the row.'], [n, `That’s the second number in row ${n}.`]], (x) => nm(x), () => C + rng.pick([-3, 3, 5])),
      show: showLine(`C(${n}, ${r}) = ${C}`),
    },
    {
      ask: <>Step 2: the coefficient of x{sup(k)}</>,
      choices: numChoices(rng, coef, [
        [C * a * b ** r, `Raise ${a}x to the power ${k}: (${a}x)${sup(k)} = ${a ** k}x${sup(k)}.`],
        [C * a ** k * Math.abs(b) ** r, `(${nm(b)})${sup(r)} keeps its sign when the power is odd.`],
        [a ** k * b ** r, 'Multiply by the number from Pascal’s triangle.'],
      ], (x) => nm(x)),
    },
  ]
  const term = <>({a === 1 ? '' : a}x {b < 0 ? '−' : '+'} {Math.abs(b)})</>
  return prob(
    <>Find the coefficient of x{sup(k)} in the expansion of <Big>{term}{sup(n)}</Big></>,
    steps,
    [
      { math: <>row {n}: {Array.from({ length: n + 1 }, (_, i) => nCr(n, i)).join(', ')}</>, note: 'Pascal’s triangle' },
      { math: <>term = C({n}, {r})({a === 1 ? '' : a}x){sup(k)}({nm(b)}){sup(r)}</>, note: `the powers add to ${n}` },
      { math: <>= {C} × {a ** k} × {nm(b ** r)} x{sup(k)} = {nm(coef)}x{sup(k)}</>, note: '' },
    ],
    () => {
      // expand numerically: coefficient of x^k in (ax + b)^n
      let poly = [1]
      for (let i = 0; i < n; i++) {
        const next = new Array(poly.length + 1).fill(0)
        poly.forEach((p, j) => { next[j] += p * b; next[j + 1] += p * a })
        poly = next
      }
      return close(poly[k], coef) ? null : 'coefficient wrong'
    },
  )
}

/* =================== 4. Compound interest =================== */
const PERIODS = [[1, 'annually'], [2, 'semi-annually'], [4, 'quarterly'], [12, 'monthly']] as const
function interest(rng: Rng): Problem {
  const [k, word] = rng.pick(PERIODS)
  const rate = rng.pick(k === 12 ? [2.4, 3.6, 4.8, 6] : [2, 3, 4, 5, 6, 8])
  const t = rng.int(3, 10)
  const i = rate / 100 / k, n = k * t
  const variant = rng.pick(['A', 'P', 'I'] as const)
  const P = rng.pick([500, 1200, 2500, 4000, 5000, 8000])
  const A = variant === 'P' ? rng.pick([5000, 8000, 10000, 15000, 20000]) : P * (1 + i) ** n
  const PV = A / (1 + i) ** n
  const iR = nm(i, 6), fR = nm(1 + i, 6)
  /** the rate for one period, and the number of periods */
  const setUp = (each: string, times: number) => <><Frac n="r" d="n" /> = {each}, nt = {times}</>
  const step1: PStep = {
    ask: <>Step 1: <Frac n="r" d="n" /> and nt</>,
    choices: choose(rng, { key: 'ok', content: setUp(iR, n) }, [
      { key: 'r', content: setUp(nm(rate / 100, 4), n), hint: `Divide the yearly rate by ${k}: it’s compounded ${word}.` },
      { key: 't', content: setUp(iR, t), hint: `nt counts every time interest is added: ${k} a year for ${t} years.` },
      { key: 'p', content: setUp(nm(rate / k, 4), n), hint: 'Write the percent as a decimal.' },
    ]),
    show: showLine(setUp(iR, n)),
  }
  if (k === 1) step1.choices = choose(rng, { key: 'ok', content: setUp(iR, n) }, [
    { key: 'p', content: setUp(nm(rate, 4), n), hint: 'Write the percent as a decimal.' },
    { key: 'n2', content: setUp(iR, n * 12), hint: 'Compounded annually: one period a year.' },
    { key: 'h', content: setUp(nm(i / 2, 6), n * 2), hint: 'Compounded annually: one period a year.' },
  ])
  const intro = <>{money(variant === 'P' ? A : P)} at {rate}% a year, compounded {word}, for {t} years.</>
  if (variant === 'P') {
    const steps: PStep[] = [
      step1,
      {
        ask: 'Step 2: how much must be invested today?',
        choices: numChoices(rng, PV, [[A * (1 + i) ** n, 'You want the principal: divide by the power instead of multiplying.'], [A / (1 + i * n), 'Interest compounds, so use the power.'], [A / (1 + rate / 100) ** t, `Compounded ${word}: divide the rate by ${k} and multiply the years by ${k}.`]], money),
      },
    ]
    return prob(
      <>How much must be invested today to have {money(A)} in {t} years, at {rate}% a year compounded {word}?</>,
      steps,
      [
        { math: <><Frac n="r" d="n" /> = <Frac n={nm(rate / 100, 4)} d={k} /> = {iR}, nt = {k} × {t} = {n}</>, note: '' },
        { math: <>P = <Frac n={money(A)} d={<>({fR}){sup(n)}</>} /></>, note: <>solve A = P(1 + <Frac n="r" d="n" />)<sup>nt</sup> for P: undo the growth</> },
        { math: <>P ≈ {money(PV)}</>, note: '' },
      ],
    )
  }
  const want = variant === 'A' ? A : A - P
  const steps: PStep[] = [
    step1,
    {
      ask: variant === 'A' ? 'Step 2: the amount at the end' : 'Step 2: the interest earned',
      choices: numChoices(rng, want, [
        [variant === 'A' ? P * (1 + (rate / 100) * t) : P * (rate / 100) * t, 'That’s simple interest. Compound interest earns interest on interest.'],
        variant === 'A'
          ? k === 1 ? [P * (1 + i) ** (n - 1), `Raise to the power ${n}.`] : [P * (1 + rate / 100) ** t, `Compounded ${word}: divide the rate by ${k} and multiply the years by ${k}.`]
          : [A, 'That’s the whole amount. Interest is the amount minus the principal.'],
        [variant === 'A' ? P * (1 + i) ** t : P * (1 + i) ** t - P, `The exponent is nt = ${n}, not ${t}.`],
      ], money),
    },
  ]
  return prob(
    <>{intro} {variant === 'A' ? 'Find the amount at the end.' : 'How much interest is earned?'}</>,
    steps,
    [
      { math: <><Frac n="r" d="n" /> = <Frac n={nm(rate / 100, 4)} d={k} /> = {iR}, nt = {k} × {t} = {n}</>, note: '' },
      { math: <>A = {money(P)}({fR}){sup(n)} ≈ {money(A)}</>, note: <>A = P(1 + <Frac n="r" d="n" />)<sup>nt</sup></> },
      ...(variant === 'I' ? [{ math: <>I = {money(A)} − {money(P)} = {money(A - P)}</>, note: 'interest = amount − principal' }] : []),
    ],
  )
}

/* =================== 5. Annuities =================== */
function annuity(rng: Rng): Problem {
  const [k, word] = rng.pick(PERIODS.slice(1))
  const rate = rng.pick([3, 4, 4.8, 6, 7.2])
  const t = rng.int(3, 20)
  const i = rate / 100 / k, n = k * t
  const R = rng.pick([50, 75, 100, 150, 200, 250, 500])
  const FV = (R * ((1 + i) ** n - 1)) / i
  const PV = (R * (1 - (1 + i) ** -n)) / i
  const fv = rng.chance(0.5)
  const per = ({ 2: 'every 6 months', 4: 'every 3 months', 12: 'every month' } as Record<number, string>)[k]
  const iR = nm(i, 6), fR = nm(1 + i, 6)
  const fvF = (nn: number, ii: string, ff: string) => <>FV = <Frac n={<>{R}[({ff}){sup(nn)} − 1]</>} d={ii} /></>
  const pvF = (nn: number, ii: string, ff: string) => <>PV = <Frac n={<>{R}[1 − ({ff}){sup(`-${nn}`)}]</>} d={ii} /></>
  const steps: PStep[] = [
    {
      ask: 'Step 1: the formula, with the numbers in',
      choices: choose(rng, { key: 'ok', content: fv ? fvF(n, iR, fR) : pvF(n, iR, fR) }, [
        { key: 'other', content: fv ? pvF(n, iR, fR) : fvF(n, iR, fR), hint: fv ? 'You want the total at the end: future value.' : 'You want the amount needed today: present value.' },
        { key: 't', content: fv ? fvF(t, iR, fR) : pvF(t, iR, fR), hint: `n counts payments: ${k} a year for ${t} years.` },
        { key: 'r', content: fv ? fvF(n, nm(rate / 100, 4), nm(1 + rate / 100, 4)) : pvF(n, nm(rate / 100, 4), nm(1 + rate / 100, 4)), hint: `Use the rate per period: ${rate}% ÷ ${k}.` },
      ]),
      show: showLine(fv ? fvF(n, iR, fR) : pvF(n, iR, fR)),
    },
    {
      ask: fv ? 'Step 2: the amount at the end' : 'Step 2: the amount needed today',
      choices: numChoices(rng, fv ? FV : PV, [[R * n, 'That ignores interest: it’s just the payments added up.'], [fv ? PV : FV, fv ? 'That’s the present value.' : 'That’s the future value.'], [fv ? (R * ((1 + rate / 100) ** t - 1)) / (rate / 100) : (R * (1 - (1 + rate / 100) ** -t)) / (rate / 100), 'Use i and n per period, not per year.']], money),
    },
  ]
  return prob(
    fv ? (
      <>Maya deposits {money(R)} {per} into an account earning {rate}% a year, compounded {word}. How much will she have after {t} years?</>
    ) : (
      <>How much must be invested today to withdraw {money(R)} {per} for {t} years, if the account earns {rate}% a year, compounded {word}?</>
    ),
    steps,
    [
      { math: <>i = <Frac n={`${rate}%`} d={k} /> = {iR}, n = {k} × {t} = {n}</>, note: 'one payment each compounding period' },
      { math: fv ? fvF(n, iR, fR) : pvF(n, iR, fR), note: fv ? 'future value of an annuity: a geometric series of growing deposits' : 'present value: what all the withdrawals are worth today' },
      { math: <>{fv ? 'FV' : 'PV'} ≈ {money(fv ? FV : PV)}</>, note: '' },
    ],
    () => {
      // sum the payments one by one
      let s = 0
      for (let j = 1; j <= n; j++) s += fv ? R * (1 + i) ** (n - j) : R * (1 + i) ** -j
      return close(s, fv ? FV : PV) ? null : 'annuity wrong'
    },
  )
}

export const discreteKinds: Kind[] = [
  { id: 'aseries', label: 'Arithmetic series', group: 'Series', make: arithSeries },
  { id: 'gseries', label: 'Geometric series', group: 'Series', make: geoSeries },
  { id: 'pascal', label: 'Pascal’s triangle & binomials', group: 'Series', make: pascal },
  { id: 'interest', label: 'Compound interest', group: 'Financial', make: interest },
  { id: 'annuity', label: 'Annuities', group: 'Financial', make: annuity },
]
