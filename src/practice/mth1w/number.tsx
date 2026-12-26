/* oxlint-disable react/only-export-components -- question data file: small render helpers live beside the generators */
import type { ReactNode } from 'react'
import { Frac, FracNum } from '../../components/ui'
import { gcd } from '../../lib/math'
import type { Rng } from '../../lib/rng'
import { Big, money, nm, numChoices, sup } from '../fmt'
import { checkChoices, choose, type Kind, type Line, type PStep, type Problem } from '../types'

/* Grade 9 (MTH1W): number sense and financial literacy. */

const prob = (prompt: ReactNode, steps: PStep[], solution: Line[], extra?: () => string | null): Problem => ({
  prompt, steps, solution, check: () => checkChoices(steps) ?? extra?.() ?? null,
})
const par = (x: number) => (x < 0 ? `(${nm(x)})` : nm(x))

/* =================== Exponent laws =================== */
function explaw9(rng: Rng): Problem {
  const b = rng.pick([2, 3, 5, 7, 10, 'x', 'a'] as const)
  const B = String(b)
  const m = rng.int(2, 9), n = rng.int(2, 7)
  const law = rng.pick(['mul', 'div', 'pow', 'zero'] as const)
  let shown: ReactNode, e: number, wrong: [number, string][], note: string
  if (law === 'mul') {
    shown = <>{B}{sup(m)} × {B}{sup(n)}</>; e = m + n
    wrong = [[m * n, 'Multiplying powers with the same base: ADD the exponents.'], [m - n, 'Add the exponents when you multiply.'], [m + n + 1, `Count the factors: ${m} of them, then ${n} more.`]]
    note = `${m} factors of ${B}, then ${n} more: ${m + n} in all`
  } else if (law === 'div') {
    const big = m + n
    shown = <><Frac n={`${B}${sup(big)}`} d={`${B}${sup(n)}`} /></>; e = m
    wrong = [[big + n, 'Dividing powers: SUBTRACT the exponents.'], [big / n, 'Subtract the exponents; don’t divide them.'], [n - big, 'Top exponent minus bottom exponent.']]
    note = `${n} factors cancel from the top and bottom, leaving ${m}`
  } else if (law === 'pow') {
    shown = <>({B}{sup(m)}){sup(n)}</>; e = m * n
    wrong = [[m + n, 'A power of a power: MULTIPLY the exponents.'], [m ** n, 'Multiply the exponents; don’t raise one to the other.'], [m * n - 1, `${n} groups of ${m} factors.`]]
    note = `${n} groups of ${m} factors: ${m} × ${n}`
  } else {
    shown = <>{B}{sup(m)} × {B}⁰</>; e = m
    wrong = [[0, 'Anything (except 0) to the power 0 is 1, so this is just the first power.'], [m + 1, `${B}⁰ = 1, not ${B}.`], [m * 2, `Multiply by ${B}⁰ = 1: the power doesn’t change.`]]
    note = `${B}⁰ = 1 (divide ${B}${sup(m)} by itself), so the product is ${B}${sup(m)}`
  }
  const steps: PStep[] = [{
    ask: 'As a single power:',
    choices: choose(rng, { key: `${e}`, content: `${B}${sup(e)}` }, wrong.filter(([w]) => w !== e && Number.isInteger(w)).map(([w, h]) => ({ key: `${w}`, content: `${B}${sup(w)}`, hint: h })).concat(typeof b === 'number' ? [{ key: 'base', content: `${b * b}${sup(e)}`, hint: 'The base stays the same; only the exponents combine.' }] : [{ key: 'coef', content: `${law === 'pow' ? n : 2}${B}${sup(e)}`, hint: 'Only the exponents combine: no number appears in front.' }])),
  }]
  return prob(<>Simplify, writing the answer as a single power:<Big>{shown}</Big></>, steps, [
    { math: <>{shown} = {B}{sup(e)}</>, note },
  ])
}

/* =================== Fractions, ratios and percent =================== */
function percent9(rng: Rng): Problem {
  const mode = rng.pick(['of', 'inc', 'disc', 'find'] as const)
  if (mode === 'of') {
    const p = rng.pick([5, 10, 12, 15, 20, 25, 30, 40, 75, 120, 150]), N = rng.pick([40, 60, 80, 120, 200, 250, 360, 480])
    const ans = (p / 100) * N
    const steps: PStep[] = [{ ask: 'Answer:', choices: numChoices(rng, ans, [[N / p, 'Percent means “out of 100”: multiply by the decimal.'], [p * N, `Write ${p}% as ${nm(p / 100)} first.`], [N - ans, `That’s what’s left after taking ${p}%.`]], (x) => nm(x, 2)) }]
    return prob(<>What is {p}% of {N}?</>, steps, [{ math: <>{p}% of {N} = {nm(p / 100)} × {N} = {nm(ans, 2)}</>, note: `${p}% = ${p} out of 100 = ${nm(p / 100)}` }])
  }
  if (mode === 'inc' || mode === 'disc') {
    const p = rng.pick([10, 15, 20, 25, 30, 40]), price = rng.pick([20, 35, 48, 60, 80, 120, 250])
    const up = mode === 'inc'
    const ans = price * (1 + (up ? p : -p) / 100)
    const steps: PStep[] = [{ ask: up ? 'New price:' : 'Sale price:', choices: numChoices(rng, ans, [[(price * p) / 100, `That’s just the ${up ? 'increase' : 'discount'}; ${up ? 'add it to' : 'subtract it from'} the price.`], [price * (1 + (up ? -p : p) / 100), up ? 'An increase makes it bigger.' : 'A discount makes it smaller.'], [price + (up ? p : -p), `${p}% isn’t $${p}: find ${p}% of $${price}.`]], (x) => money(x)) }]
    return prob(<>{up ? `A $${price} concert ticket goes up by ${p}%. What is the new price?` : `A $${price} jacket is on sale for ${p}% off. What is the sale price?`}</>, steps, [
      { math: <>{p}% of ${price} = {money((price * p) / 100)}</>, note: '' },
      { math: <>${price} {up ? '+' : '−'} {money((price * p) / 100)} = {money(ans)}</>, note: `or in one step: ${price} × ${nm(1 + (up ? p : -p) / 100)}` },
    ])
  }
  const part = rng.pick([6, 9, 12, 15, 18, 21, 24]), whole = part * rng.pick([2, 4, 5, 10, 20]) / rng.pick([1, 1, 3])
  const W = Number.isInteger(whole) ? whole : part * 4
  const ans = (part / W) * 100
  const steps: PStep[] = [{ ask: 'Percent:', choices: numChoices(rng, ans, [[(W / part) * 100, 'Part over whole: the smaller number on top here.'], [part / W, 'Multiply by 100 to make a percent.'], [W - part, 'Divide part by whole.']], (x) => `${nm(x, 1)}%`) }]
  return prob(<>A student got {part} out of {W} on a quiz. What percent is that?</>, steps, [{ math: <><Frac n={part} d={W} /> × 100% = {nm(ans, 1)}%</>, note: 'part over whole, then × 100' }])
}

function ratio9(rng: Rng): Problem {
  if (rng.chance(0.5)) {
    // proportion a : b = c : x
    const a = rng.int(2, 9), b = rng.int(2, 9), k = rng.pick([2, 3, 4, 5, 1.5, 2.5])
    if (a === b) return ratio9(rng)
    const c = a * k, x = b * k
    const steps: PStep[] = [{ ask: 'x =', choices: numChoices(rng, x, [[c + (b - a), 'Ratios scale by multiplying, not adding.'], [(a * c) / b, 'Match the parts: a goes with c, b goes with x.'], [c * b, `Divide by ${a} too.`]], (v) => nm(v, 2)) }]
    const what = rng.pick([['juice concentrate', 'water', 'cups'], ['flour', 'sugar', 'cups'], ['red paint', 'white paint', 'litres']])
    return prob(<>A recipe mixes {what[0]} and {what[1]} in the ratio {a} : {b}. How many {what[2]} of {what[1]} go with {nm(c)} {what[2]} of {what[0]}?</>, steps, [
      { math: <><Frac n={a} d={b} /> = <Frac n={nm(c)} d="x" /></>, note: 'equivalent ratios' },
      { math: <>x = <Frac n={`${b} × ${nm(c)}`} d={a} /> = {nm(x, 2)}</>, note: `scale factor ${nm(k)}: ${a} × ${nm(k)} = ${nm(c)}` },
    ])
  }
  // simplify a fraction / operations with fractions
  const a = rng.int(1, 9), b = rng.int(2, 10), c = rng.int(1, 9), d = rng.int(2, 10)
  if (a >= b || c >= d) return ratio9(rng)
  const op = rng.pick(['+', '−', '×', '÷'] as const)
  if (op === '−' && a * d === c * b) return ratio9(rng)
  const [p, q] = op === '+' ? [a * d + c * b, b * d] : op === '−' ? [a * d - c * b, b * d] : op === '×' ? [a * c, b * d] : [a * d, b * c]
  const red = (n: number, m: number): [number, number] => { const g = gcd(Math.abs(n), m) || 1; return [n / g, m / g] }
  const key = (n: number, m: number) => red(n, m).join('/')
  const F = (n: number, m: number) => { const [x, y] = red(n, m); return y === 1 ? <>{nm(x)}</> : <>{x < 0 && '−'}<FracNum n={Math.abs(x)} d={y} /></> }
  const wr: [number, number, string][] = op === '+' ? [[a + c, b + d, 'Find a common denominator: don’t add the denominators.'], [a * c, b * d, 'That’s multiplying.'], [a * d + c * b, b * d * 2, 'Common denominator: multiply the denominators once.']]
    : op === '−' ? [[a - c, b - d || 1, 'Use a common denominator first.'], [a * d + c * b, b * d, 'Subtract the numerators, don’t add.'], [c * b - a * d, b * d, 'Keep the order: first minus second.']]
      : op === '×' ? [[a * d + c * b, b * d, 'To multiply fractions, multiply straight across.'], [a * d, b * c, 'That’s dividing.'], [a * c, b + d, 'Multiply the denominators too.']]
        : [[a * c, b * d, 'To divide, multiply by the reciprocal of the second fraction.'], [b * c, a * d, 'Flip the SECOND fraction, not the first.'], [a * d, b * c * 2, 'Multiply by the reciprocal once.']]
  wr.push([p + q, q, 'Check the arithmetic, one step at a time.'])
  const steps: PStep[] = [{ ask: 'In lowest terms:', choices: choose(rng, { key: key(p, q), content: F(p, q) }, wr.filter(([, m]) => m > 0).map(([n, m, h]) => ({ key: key(n, m), content: F(n, m), hint: h }))) }]
  return prob(<>Evaluate, in lowest terms:<Big><Frac n={a} d={b} /> {op} <Frac n={c} d={d} /></Big></>, steps, [
    { math: op === '+' || op === '−' ? <><Frac n={a * d} d={b * d} /> {op} <Frac n={c * b} d={b * d} /> = <Frac n={nm(p)} d={q} /></> : op === '×' ? <><Frac n={`${a} × ${c}`} d={`${b} × ${d}`} /> = <Frac n={nm(p)} d={q} /></> : <><Frac n={a} d={b} /> × <Frac n={d} d={c} /> = <Frac n={nm(p)} d={q} /></>, note: op === '+' || op === '−' ? 'common denominator' : op === '×' ? 'multiply across' : 'multiply by the reciprocal' },
    { math: <>= {F(p, q)}</>, note: 'divide top and bottom by their greatest common factor' },
  ])
}

/* =================== Financial literacy =================== */
function money9(rng: Rng): Problem {
  const mode = rng.pick(['unit', 'interest', 'budget'] as const)
  if (mode === 'unit') {
    const [item, unit] = rng.pick([['cereal', 'g'], ['juice', 'mL'], ['rice', 'kg'], ['shampoo', 'mL']])
    const s1 = rng.pick(unit === 'kg' ? [2, 4, 5] : [350, 500, 750]), s2 = rng.pick(unit === 'kg' ? [8, 10] : [1000, 1500, 2000])
    const u1 = rng.pick([0.4, 0.5, 0.6, 0.7, 0.8]) * (unit === 'kg' ? 1 : 0.01), u2 = u1 * rng.pick([0.8, 0.9, 1.1, 1.25])
    const p1 = Math.round(s1 * u1 * 100) / 100, p2 = Math.round(s2 * u2 * 100) / 100
    const better = p1 / s1 < p2 / s2 ? 1 : 2
    const lab = (k: number) => k === 1 ? `${s1} ${unit} for ${money(p1)}` : `${s2} ${unit} for ${money(p2)}`
    const steps: PStep[] = [{ ask: 'The better buy:', choices: choose(rng, { key: `${better}`, content: lab(better) }, [
      { key: `${3 - better}`, content: lab(3 - better), hint: `Compare unit prices: ${money(p1 / s1 * (unit === 'kg' ? 1 : 100))} vs ${money(p2 / s2 * (unit === 'kg' ? 1 : 100))} per ${unit === 'kg' ? 'kg' : `100 ${unit}`}.` },
      { key: 'same', content: 'they cost the same per unit', hint: 'Work out the price per unit for each.' },
      { key: 'cheap', content: 'whichever costs less in total', hint: 'A lower total can still cost more per unit.' },
    ]) }]
    const per = unit === 'kg' ? 1 : 100
    return prob(<>Which is the better buy for {item}: {s1} {unit} for {money(p1)}, or {s2} {unit} for {money(p2)}?</>, steps, [
      { math: <><Frac n={money(p1)} d={s1} /> × {per} = {money((p1 / s1) * per)} per {per === 1 ? unit : `100 ${unit}`}</>, note: 'unit price of the first' },
      { math: <><Frac n={money(p2)} d={s2} /> × {per} = {money((p2 / s2) * per)} per {per === 1 ? unit : `100 ${unit}`}</>, note: 'unit price of the second' },
      { math: <>{lab(better)}</>, note: 'the lower unit price is the better buy' },
    ], () => (Math.abs(p1 / s1 - p2 / s2) > 1e-6 ? null : 'tie'))
  }
  if (mode === 'interest') {
    const P = rng.pick([500, 800, 1000, 1200, 2000, 2500, 5000]), r = rng.pick([2, 2.5, 3, 4, 5, 6]), t = rng.pick([1, 2, 3, 4, 5])
    const I = (P * r * t) / 100
    const steps: PStep[] = [{ ask: 'Interest earned:', choices: numChoices(rng, I, [[P * r * t, `Write ${r}% as ${nm(r / 100, 3)}.`], [(P * r) / 100, `Multiply by the ${t} years too.`], [P + I, 'That’s the total amount; the question asks for the interest only.']], (x) => money(x)) }]
    return prob(<>You put {money(P)} in a savings account that pays {r}% simple interest per year. How much interest do you earn in {t} year{t > 1 ? 's' : ''}?</>, steps, [
      { math: <>I = Prt = {money(P)} × {nm(r / 100, 3)} × {t} = {money(I)}</>, note: 'simple interest: the same amount every year' },
    ])
  }
  const income = rng.pick([1800, 2400, 3000, 3200, 4000])
  const cats: [string, number][] = [['rent', rng.pick([30, 35, 40])], ['food', rng.pick([10, 12, 15])], ['transportation', rng.pick([8, 10])], ['savings', rng.pick([5, 10, 15])]]
  const [cat, p] = rng.pick(cats)
  const ans = (income * p) / 100
  const steps: PStep[] = [{ ask: `Amount for ${cat}:`, choices: numChoices(rng, ans, [[income / p, 'Multiply by the percent as a decimal.'], [income - ans, `That’s everything except ${cat}.`], [income * p, `Write ${p}% as ${nm(p / 100)}.`]], (x) => money(x)) }]
  return prob(<>A monthly budget of {money(income)} puts {p}% toward {cat}. How much is that each month?</>, steps, [
    { math: <>{nm(p / 100)} × {money(income)} = {money(ans)}</>, note: `${p}% = ${nm(p / 100)}` },
  ])
}

/* =================== Integers and order of operations =================== */
function order9(rng: Rng): Problem {
  const a = rng.int(-9, 9) || 2, b = rng.int(2, 6), c = rng.int(-8, 8) || -3, d = rng.int(2, 4)
  const form = rng.pick([0, 1, 2])
  let shown: string, ans: number, wrong: [number, string][], work: string
  if (form === 0) {
    shown = `${nm(a)} + ${b} × ${par(c)}`; ans = a + b * c
    wrong = [[(a + b) * c, 'Multiply before you add (BEDMAS).'], [a - b * c, `${b} × ${par(c)} = ${nm(b * c)}; keep its sign.`], [a + b + c, 'Multiply first.']]
    work = `${nm(a)} + ${par(b * c)} = ${nm(ans)}`
  } else if (form === 1) {
    shown = `${par(a)}² − ${b} × ${d}`; ans = a * a - b * d
    wrong = [[-(a * a) - b * d, 'A negative number squared is positive.'], [(a * a - b) * d, 'Multiply before you subtract.'], [2 * a - b * d, `Squaring means ${par(a)} × ${par(a)}.`]]
    work = `${a * a} − ${b * d} = ${nm(ans)}`
  } else {
    shown = `${nm(c)} − ${par(a)} × ${b}`; ans = c - a * b
    wrong = [[(c - a) * b, 'Multiply before you subtract.'], [c + a * b, `Subtracting ${par(a * b)} ${a * b < 0 ? 'means adding its opposite' : 'lowers the value'}.`], [c - a + b, 'Multiply first.']]
    work = `${nm(c)} − ${par(a * b)} = ${nm(ans)}`
  }
  const steps: PStep[] = [{ ask: 'Value:', choices: numChoices(rng, ans, wrong, (x) => nm(x), () => ans + rng.pick([-6, -2, 2, 6])) }]
  return prob(<>Evaluate:<Big>{shown}</Big></>, steps, [{ math: <>{work}</>, note: 'brackets, exponents, then × and ÷, then + and −' }])
}

export const numberKinds9: Kind[] = [
  { id: 'order9', label: 'Integers & order of operations', group: 'Number', make: order9 },
  { id: 'explaw9', label: 'Exponent laws', group: 'Number', make: explaw9 },
  { id: 'ratio9', label: 'Fractions & ratios', group: 'Number', make: ratio9 },
  { id: 'percent9', label: 'Percent', group: 'Number', make: percent9 },
  { id: 'money9', label: 'Unit price, interest & budgets', group: 'Financial literacy', make: money9 },
]
