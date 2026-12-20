/* oxlint-disable react/only-export-components -- a lookup of formula cards */
import type { ReactNode } from 'react'
import { Frac } from '../components/ui'

/**
 * The "Formula" card on formula-based practice questions: each formula, what every letter means, and a link to the
 * topic page that proves it. Keyed by kind id (ids are unique across the practice sets).
 */
export type FormulaCard = {
  formulas: ReactNode[]
  vars: [ReactNode, ReactNode][]
  learn: { slug: string; title: string }
}

const per = 'per compounding period: the yearly rate ÷ the number of periods in a year (as a decimal)'
const periods = 'the number of compounding periods: years × periods in a year'

const arithmetic: FormulaCard = {
  formulas: [
    <>tₙ = a + (n − 1)d</>,
    <>Sₙ = <Frac n={<>n(a + l)</>} d={2} /> = <Frac n={<>n[2a + (n − 1)d]</>} d={2} /></>,
  ],
  vars: [
    [<>tₙ</>, 'the term in position n (the nth term)'],
    [<>a</>, 'the first term, t₁'],
    [<>d</>, 'the common difference: what you add each time (t₂ − t₁)'],
    [<>n</>, 'the term number, or how many terms are added'],
    [<>l</>, 'the last term added'],
    [<>Sₙ</>, 'the sum of the first n terms'],
  ],
  learn: { slug: 'arithmetic-series', title: 'Arithmetic series' },
}

const geometric: FormulaCard = {
  formulas: [<>tₙ = arⁿ⁻¹</>, <>Sₙ = <Frac n={<>a(rⁿ − 1)</>} d={<>r − 1</>} />, &nbsp;r ≠ 1</>],
  vars: [
    [<>tₙ</>, 'the term in position n (the nth term)'],
    [<>a</>, 'the first term, t₁'],
    [<>r</>, <>the common ratio: what you multiply by each time (<Frac n="t₂" d="t₁" />)</>],
    [<>n</>, 'the term number, or how many terms are added'],
    [<>Sₙ</>, 'the sum of the first n terms'],
  ],
  learn: { slug: 'geometric-series', title: 'Geometric series' },
}

const sinusoid: FormulaCard = {
  formulas: [<>y = a sin[k(x − d)] + c &nbsp;or&nbsp; y = a cos[k(x − d)] + c</>, <>period = <Frac n="360°" d="k" /></>],
  vars: [
    [<>a</>, <>the amplitude: <Frac n="max − min" d={2} /> (negative a flips the graph)</>],
    [<>k</>, <>the horizontal stretch: k = <Frac n="360°" d="period" /></>],
    [<>d</>, 'the phase shift: x − d moves the graph d to the right'],
    [<>c</>, <>the vertical shift: the axis is y = c = <Frac n="max + min" d={2} /></>],
  ],
  learn: { slug: 'sinusoidal', title: 'Sinusoidal functions' },
}

const triangles: FormulaCard = {
  formulas: [
    <><Frac n="a" d="sin A" /> = <Frac n="b" d="sin B" /> = <Frac n="c" d="sin C" /></>,
    <>c² = a² + b² − 2ab cos C</>,
  ],
  vars: [
    [<>a, b, c</>, 'the three side lengths'],
    [<>A, B, C</>, 'the angles opposite those sides (A is across from a)'],
    ['sine law', 'use it with a side and its opposite angle (AAS, ASA, SSA)'],
    ['cosine law', 'use it with two sides and the angle between them (SAS), or all three sides (SSS)'],
  ],
  learn: { slug: 'sine-cosine-law', title: 'Sine and cosine law' },
}

export const FORMULAS: Record<string, FormulaCard> = {
  arules: arithmetic,
  aterm: arithmetic,
  which: arithmetic,
  aseries: arithmetic,
  grules: geometric,
  gterm: geometric,
  gseries: geometric,
  interest: {
    formulas: [<>A = P(1 + i)ⁿ</>, <>PV = <Frac n="A" d={<>(1 + i)ⁿ</>} /></>],
    vars: [
      [<>A</>, 'the amount: what the money grows to (the future value)'],
      [<>P</>, 'the principal: the money invested or borrowed at the start'],
      [<>PV</>, 'the present value: what you must invest today to reach A'],
      [<>i</>, `the interest rate ${per}`],
      [<>n</>, periods],
    ],
    learn: { slug: 'compound-interest', title: 'Compound interest' },
  },
  annuity: {
    formulas: [
      <>FV = <Frac n={<>R[(1 + i)ⁿ − 1]</>} d="i" /></>,
      <>PV = <Frac n={<>R[1 − (1 + i)<sup>−n</sup>]</>} d="i" /></>,
    ],
    vars: [
      [<>FV</>, 'the future value: what all the deposits are worth at the end'],
      [<>PV</>, 'the present value: what all the payments or withdrawals are worth today (the amount needed now)'],
      [<>R</>, 'the regular payment, deposit or withdrawal, made once every compounding period'],
      [<>i</>, `the interest rate ${per}`],
      [<>n</>, 'the number of payments: years × payments in a year'],
    ],
    learn: { slug: 'annuities', title: 'Annuities' },
  },
  growth: {
    formulas: [<>A(t) = A₀(b)<sup><Frac n="t" d="p" /></sup></>, <>A(t) = A₀(1 + r)<sup>t</sup> &nbsp;or&nbsp; A₀(1 − r)<sup>t</sup></>],
    vars: [
      [<>A(t)</>, 'the amount after time t'],
      [<>A₀</>, 'the starting amount (at t = 0)'],
      [<>b</>, <>the growth factor each period: 2 for doubling, <Frac n="1" d="2" /> for halving</>],
      [<>p</>, 'the time for one period: the doubling time or the half-life'],
      [<>r</>, 'the percent growth (+) or decay (−) per unit of time, as a decimal'],
      [<>t</>, 'the time passed, in the same units as p'],
    ],
    learn: { slug: 'exponential', title: 'Exponential growth' },
  },
  laws: triangles,
  ambig: triangles,
  sinprops: sinusoid,
  fourways: sinusoid,
  ferris: sinusoid,
}
