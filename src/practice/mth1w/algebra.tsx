/* oxlint-disable react/only-export-components -- question data file: small render helpers live beside the generators */
import type { ReactNode } from 'react'
import { Frac, FracNum } from '../../components/ui'
import { gcd } from '../../lib/math'
import type { Rng } from '../../lib/rng'
import { Big, money, nm, numChoices, Terms } from '../fmt'
import { checkChoices, choose, type Kind, type Line, type PStep, type Problem } from '../types'

/* Grade 9 (MTH1W): algebra and linear relations. Proved on the slope page (rise over run, y = mx + b). */

const prob = (prompt: ReactNode, steps: PStep[], solution: Line[], extra?: () => string | null): Problem => ({
  prompt, steps, solution, check: () => checkChoices(steps) ?? extra?.() ?? null,
})
const showLine = (x: ReactNode) => <div className="math text-lg text-muted">{x}</div>
const par = (x: number) => (x < 0 ? `(${nm(x)})` : nm(x))
const nz = (rng: Rng, lo: number, hi: number) => {
  let v = 0
  while (v === 0) v = rng.int(lo, hi)
  return v
}
const Lin = ({ a, b, v = 'x' }: { a: number; b: number; v?: string }) => <Terms t={[[a, v], [b, '']]} />
type Q = [number, number]
const red = ([p, q]: Q): Q => {
  if (q < 0) [p, q] = [-p, -q]
  const g = gcd(Math.abs(p), q) || 1
  return [p / g, q / g]
}
const QN = ({ x }: { x: Q }) => {
  const [p, q] = red(x)
  return q === 1 ? <>{nm(p)}</> : <>{p < 0 && '−'}<FracNum n={Math.abs(p)} d={q} /></>
}

/* =================== Simplify expressions =================== */
function simplify9(rng: Rng): Problem {
  const k = nz(rng, -4, 5), a = nz(rng, -5, 6), b = nz(rng, -8, 8), m = nz(rng, -4, 4), c = nz(rng, -6, 6), d = rng.int(-9, 9)
  // k(ax + b) + m(cx + d)  →  (ka + mc)x + (kb + md)
  const X = k * a + m * c, C = k * b + m * d
  const key = (x: number, y: number) => `${x}|${y}`
  const opt = (x: number, y: number, hint?: string) => ({ key: key(x, y), content: <Lin a={x} b={y} />, hint })
  const shownK = (q: number, first: boolean) => (first ? (q === 1 ? '' : q === -1 ? '−' : nm(q)) : q < 0 ? ` − ${Math.abs(q) === 1 ? '' : Math.abs(q)}` : ` + ${q === 1 ? '' : q}`)
  const steps: PStep[] = [{
    ask: 'Simplified:',
    choices: choose(rng, opt(X, C), [
      opt(k * a + m * c, b + m * d, `Multiply ${nm(k)} into BOTH terms of the first bracket.`),
      opt(k * a + m * c, k * b + d, `Multiply ${nm(m)} into BOTH terms of the second bracket.`),
      opt(k * a - m * c, k * b - m * d, 'Keep the sign in front of the second bracket with its number.'),
      opt(X + C, 0, 'Only like terms combine: x-terms with x-terms, numbers with numbers.'),
      opt(X + 1, C, 'Recount the x-terms after distributing.'),
    ]),
  }]
  const shown = <>{shownK(k, true)}(<Lin a={a} b={b} />){shownK(m, false)}(<Lin a={c} b={d} />)</>
  return prob(<>Expand and simplify:<Big>{shown}</Big></>, steps, [
    { math: <><Terms t={[[k * a, 'x'], [k * b, ''], [m * c, 'x'], [m * d, '']]} /></>, note: 'distribute: multiply the number outside into every term inside' },
    { math: <><Lin a={X} b={C} /></>, note: 'collect like terms' },
  ], () => ([0, 1, 2].every((t) => k * (a * t + b) + m * (c * t + d) === X * t + C) ? null : 'simplify wrong'))
}

/* =================== Solve linear equations =================== */
function solve9(rng: Rng): Problem {
  const x = rng.int(-9, 9)
  const form = rng.pick(['two', 'both', 'bracket', 'frac'] as const)
  let shown: ReactNode, work: Line[], wrong: [number, string][]
  if (form === 'two') {
    const a = nz(rng, -6, 9), b = rng.int(-12, 12)
    const c = a * x + b
    shown = <><Lin a={a} b={b} /> = {nm(c)}</>
    wrong = [[(c + b) / a, `Undo ${b < 0 ? '−' : '+'} ${Math.abs(b)} by doing the opposite: ${b < 0 ? 'add' : 'subtract'} ${Math.abs(b)}.`], [c / a - b, `Undo the ${b < 0 ? 'subtraction' : 'addition'} first, then divide.`], [(c - b) * a, `Divide by ${nm(a)}; don’t multiply.`]]
    work = [{ math: <><Lin a={a} b={0} /> = {nm(c - b)}</>, note: `${b < 0 ? 'add' : 'subtract'} ${Math.abs(b)} on both sides` }, { math: <>x = {nm(x)}</>, note: `divide both sides by ${nm(a)}` }]
  } else if (form === 'both') {
    const a = nz(rng, -5, 8)
    let c = nz(rng, -5, 8)
    while (c === a) c = nz(rng, -5, 8)
    const b = rng.int(-10, 10), d = (a - c) * x + b
    shown = <><Lin a={a} b={b} /> = <Lin a={c} b={d} /></>
    wrong = [[(d - b) / (a + c), 'Move the x-term by subtracting it from both sides.'], [(d + b) / (a - c), 'Move the number by doing the opposite operation.'], [-x || 1, 'Check the signs: substitute your answer back in.']]
    work = [{ math: <><Lin a={a - c} b={0} /> = {nm(d - b)}</>, note: `collect x-terms on one side, numbers on the other` }, { math: <>x = {nm(x)}</>, note: `divide by ${nm(a - c)}` }]
  } else if (form === 'bracket') {
    const k = rng.pick([2, 3, 4, 5, -2, -3]), b = rng.int(-6, 6) || 1, c = rng.int(-9, 9)
    const rhs = k * (x + b) + c
    shown = <>{nm(k)}(<Lin a={1} b={b} />){c ? (c > 0 ? ` + ${c}` : ` − ${-c}`) : ''} = {nm(rhs)}</>
    wrong = [[(rhs - c) / k - b + 2 * b, `Distribute ${nm(k)} to both terms: ${nm(k)}x ${k * b < 0 ? '−' : '+'} ${Math.abs(k * b)}.`], [(rhs - c - b) / k, `${nm(k)} multiplies the ${b} too.`], [(rhs + c) / k - b, 'Undo the number outside the bracket by the opposite operation.']]
    work = [{ math: <>{nm(k)}x {k * b < 0 ? '−' : '+'} {Math.abs(k * b)}{c ? (c > 0 ? ` + ${c}` : ` − ${-c}`) : ''} = {nm(rhs)}</>, note: 'distribute' }, { math: <>{nm(k)}x = {nm(rhs - c - k * b)}</>, note: 'collect the numbers on the right' }, { math: <>x = {nm(x)}</>, note: `divide by ${nm(k)}` }]
  } else {
    const dd = rng.pick([2, 3, 4, 5]), b = rng.int(-6, 6)
    const xx = dd * rng.int(-4, 5)
    const rhs = xx / dd + b
    shown = <><Frac n="x" d={dd} />{b ? (b > 0 ? ` + ${b}` : ` − ${-b}`) : ''} = {nm(rhs)}</>
    wrong = [[(rhs - b) / dd, `Multiply by ${dd} to undo the division.`], [rhs * dd - b, 'Undo the addition before you multiply.'], [(rhs + b) * dd, `${b < 0 ? 'Add' : 'Subtract'} ${Math.abs(b)} first.`]]
    work = [{ math: <><Frac n="x" d={dd} /> = {nm(rhs - b)}</>, note: b ? `${b < 0 ? 'add' : 'subtract'} ${Math.abs(b)}` : '' }, { math: <>x = {nm(xx)}</>, note: `multiply both sides by ${dd}` }]
    return finish(rng, shown, xx, wrong, work)
  }
  return finish(rng, shown, x, wrong, work)
}
function finish(rng: Rng, shown: ReactNode, x: number, wrong: [number, string][], work: Line[]): Problem {
  const steps: PStep[] = [{ ask: 'x =', choices: numChoices(rng, x, wrong, (v) => nm(v, 2), () => x + rng.pick([-3, -1, 1, 3])) }]
  return prob(<>Solve:<Big>{shown}</Big></>, steps, work)
}

/* =================== Rearrange a formula =================== */
const FORMS: { f: ReactNode; ask: string; right: ReactNode; wrong: [ReactNode, string][]; why: string }[] = [
  { f: <>P = 2l + 2w</>, ask: 'w', right: <>w = <Frac n="P − 2l" d="2" /></>, wrong: [[<>w = P − 2l − 2</>, 'Divide by 2; don’t subtract it.'], [<>w = <Frac n="P" d="2" /> − 2l</>, 'Subtract 2l first, then divide everything by 2.'], [<>w = <Frac n="P + 2l" d="2" /></>, 'Move 2l by subtracting.']], why: 'subtract 2l, then divide both sides by 2' },
  { f: <>A = lw</>, ask: 'l', right: <>l = <Frac n="A" d="w" /></>, wrong: [[<>l = Aw</>, 'Undo multiplication by dividing.'], [<>l = A − w</>, 'l is multiplied by w, not added.'], [<>l = <Frac n="w" d="A" /></>, 'Divide A by w.']], why: 'divide both sides by w' },
  { f: <>d = st</>, ask: 't', right: <>t = <Frac n="d" d="s" /></>, wrong: [[<>t = ds</>, 'Undo multiplication by dividing.'], [<>t = <Frac n="s" d="d" /></>, 'd goes on top.'], [<>t = d − s</>, 't is multiplied by s.']], why: 'divide both sides by s' },
  { f: <>y = mx + b</>, ask: 'x', right: <>x = <Frac n="y − b" d="m" /></>, wrong: [[<>x = <Frac n="y" d="m" /> − b</>, 'Subtract b before dividing.'], [<>x = <Frac n="y + b" d="m" /></>, 'Move b by subtracting it.'], [<>x = m(y − b)</>, 'Divide by m.']], why: 'subtract b, then divide by m' },
  { f: <>C = 2πr</>, ask: 'r', right: <>r = <Frac n="C" d="2π" /></>, wrong: [[<>r = C − 2π</>, 'r is multiplied by 2π: divide.'], [<>r = 2πC</>, 'Divide, don’t multiply.'], [<>r = <Frac n="2π" d="C" /></>, 'C goes on top.']], why: 'divide both sides by 2π' },
  { f: <>V = lwh</>, ask: 'h', right: <>h = <Frac n="V" d="lw" /></>, wrong: [[<>h = V − lw</>, 'Undo multiplication by dividing.'], [<>h = <Frac n="lw" d="V" /></>, 'V goes on top.'], [<>h = Vlw</>, 'Divide by both l and w.']], why: 'divide both sides by lw' },
  { f: <>F = <Frac n="9" d="5" />C + 32</>, ask: 'C', right: <>C = <Frac n="5" d="9" />(F − 32)</>, wrong: [[<>C = <Frac n="5" d="9" />F − 32</>, 'Subtract 32 before you multiply by the reciprocal.'], [<>C = <Frac n="9" d="5" />(F − 32)</>, 'Undo × 9 over 5 by multiplying by 5 over 9.'], [<>C = <Frac n="5" d="9" />(F + 32)</>, 'Undo + 32 by subtracting.']], why: 'subtract 32, then multiply by the reciprocal' },
]
function rearr9(rng: Rng): Problem {
  const i = rng.int(0, FORMS.length - 1)
  const it = FORMS[i]
  const steps: PStep[] = [{ ask: `${it.ask} =`, choices: choose(rng, { key: 'ok', content: it.right }, it.wrong.map(([w, h], j) => ({ key: `w${j}`, content: w, hint: h }))) }]
  return prob(<>Rearrange to solve for {it.ask}:<Big>{it.f}</Big></>, steps, [{ math: <>{it.right}</>, note: it.why }, { math: <>do the opposite operations, in the reverse order</>, note: 'the same steps as solving an equation' }])
}

/* =================== Slope and equations of lines =================== */
function slope9(rng: Rng): Problem {
  const x1 = rng.int(-6, 6), y1 = rng.int(-8, 8)
  let x2 = rng.int(-6, 6)
  while (x2 === x1) x2 = rng.int(-6, 6)
  const y2 = rng.int(-8, 8)
  const m: Q = red([y2 - y1, x2 - x1])
  const k = (q: Q) => red(q).join('/')
  const steps: PStep[] = [{
    ask: 'Slope:',
    choices: choose(rng, { key: k(m), content: <QN x={m} /> }, [
      { key: k([x2 - x1, y2 - y1 || 1]), content: <QN x={[x2 - x1, y2 - y1 || 1]} />, hint: 'Rise over run: the change in y goes on top.' },
      { key: k([y2 - y1, x1 - x2]), content: <QN x={[y2 - y1, x1 - x2]} />, hint: 'Subtract in the same order on the top and the bottom.' },
      { key: k([y2 + y1, x2 + x1 || 1]), content: <QN x={[y2 + y1, x2 + x1 || 1]} />, hint: 'Subtract the coordinates to find the change.' },
      { key: k([y2 - y1 + 1, x2 - x1]), content: <QN x={[y2 - y1 + 1, x2 - x1]} />, hint: 'Check the rise: y₂ − y₁.' },
    ]),
  }]
  return prob(<>Find the slope of the line through ({nm(x1)}, {nm(y1)}) and ({nm(x2)}, {nm(y2)}).</>, steps, [
    { math: <>m = <Frac n="rise" d="run" /> = <Frac n={`${nm(y2)} − ${par(y1)}`} d={`${nm(x2)} − ${par(x1)}`} /> = <Frac n={nm(y2 - y1)} d={nm(x2 - x1)} /> = <QN x={m} /></>, note: 'change in y over change in x' },
  ])
}

function eqline9(rng: Rng): Problem {
  const m = nz(rng, -4, 4), b = rng.int(-8, 8)
  const x1 = rng.int(-4, 4)
  let x2 = rng.int(-4, 4)
  while (x2 === x1) x2 = rng.int(-4, 4)
  const y1 = m * x1 + b, y2 = m * x2 + b
  const fmtL = (mm: number, bb: number) => <>y = <Lin a={mm} b={bb} /></>
  const key = (mm: number, bb: number) => `${mm}|${bb}`
  const steps: PStep[] = [
    { ask: 'Step 1: slope', choices: numChoices(rng, m, [[(x2 - x1) / (y2 - y1), 'Rise over run: Δy on top.'], [-m, 'Subtract in the same order on top and bottom.'], [(y2 + y1) / (x2 - x1 || 1), 'Subtract the y-values.']], (v) => nm(v, 2)), show: showLine(<>m = {nm(m)}</>) },
    { ask: 'Step 2: the equation', choices: choose(rng, { key: key(m, b), content: fmtL(m, b) }, [
      { key: key(m, y1 + m * x1), content: fmtL(m, y1 + m * x1), hint: `Substitute: ${nm(y1)} = ${nm(m)}(${nm(x1)}) + b, then solve for b.` },
      { key: key(m, y1), content: fmtL(m, y1), hint: 'b is the y-value when x = 0, not the y of any point.' },
      { key: key(b, m), content: fmtL(b, m), hint: 'In y = mx + b the slope multiplies x.' },
      { key: key(-m, b), content: fmtL(-m, b), hint: 'Check the sign of the slope.' },
      { key: key(m, b + m), content: fmtL(m, b + m), hint: `Substitute: ${nm(y1)} = ${nm(m)}(${nm(x1)}) + b, then solve for b.` },
    ]) },
  ]
  return prob(<>Find the equation of the line through ({nm(x1)}, {nm(y1)}) and ({nm(x2)}, {nm(y2)}) in the form y = mx + b.</>, steps, [
    { math: <>m = <Frac n={`${nm(y2)} − ${par(y1)}`} d={`${nm(x2)} − ${par(x1)}`} /> = {nm(m)}</>, note: 'rise over run' },
    { math: <>{nm(y1)} = {nm(m)}({nm(x1)}) + b → b = {nm(b)}</>, note: 'substitute a point to find b' },
    { math: fmtL(m, b), note: '' },
  ])
}

function variation9(rng: Rng): Problem {
  const fixed = rng.pick([0, 0, 15, 20, 25, 40, 50])
  const rate = rng.pick([0.25, 0.5, 2, 3, 8, 12, 15])
  const [what, unit, per] = rng.pick([['A taxi ride', 'km', 'per km'], ['A plumber', 'h', 'per hour'], ['A phone plan', 'GB', 'per GB'], ['Renting a bike', 'h', 'per hour']])
  const n = rng.pick([4, 6, 8, 10, 12, 20])
  const C = fixed + rate * n
  const type = fixed ? 'partial variation' : 'direct variation'
  const steps: PStep[] = [
    { ask: 'Step 1: the equation', choices: choose(rng, { key: 'ok', content: <>C = {nm(rate)}n{fixed ? ` + ${fixed}` : ''}</> }, [
      { key: 'sw', content: <>C = {(fixed || rate * 2) === 1 ? '' : fixed || rate * 2}n + {nm(rate)}</>, hint: 'The rate multiplies n; the fixed cost is added once.' },
      { key: 'nf', content: <>C = {nm(rate)}n{fixed ? '' : ' + ' + nm(rate)}</>, hint: fixed ? `Include the $${fixed} fixed cost.` : 'There is no fixed cost: it’s a direct variation.' },
      { key: 'mul', content: <>C = {nm(rate + (fixed || 1))}n</>, hint: 'Add the fixed cost on; don’t fold it into the rate.' },
    ]), show: showLine(<>C = {nm(rate)}n{fixed ? ` + ${fixed}` : ''} ({type})</>) },
    { ask: `Step 2: the cost for ${n} ${unit}`, choices: numChoices(rng, C, [[rate * n, `Add the $${fixed || rate} fixed part.`], [(fixed + rate) * n, 'Only the rate is multiplied by n.'], [fixed + rate + n, `Multiply the rate by ${n}.`]].filter(([v]) => v !== C) as [number, string][], (v) => money(v)) },
  ]
  return prob(<>{what} costs {fixed ? `$${fixed} plus ` : ''}${nm(rate, 2)} {per}. Write an equation for the cost C after n {unit}, then find the cost for {n} {unit}.</>, steps, [
    { math: <>C = {nm(rate)}n{fixed ? ` + ${fixed}` : ''}</>, note: fixed ? `partial variation: a fixed $${fixed} (the y-intercept) plus a rate (the slope)` : 'direct variation: no fixed part, so the line goes through (0, 0)' },
    { math: <>C = {nm(rate)}({n}){fixed ? ` + ${fixed}` : ''} = {money(C)}</>, note: '' },
  ])
}

function firstdiff9(rng: Rng): Problem {
  const linear = rng.chance(0.5)
  const x0 = rng.int(-2, 1)
  const xs = [0, 1, 2, 3, 4].map((i) => x0 + i)
  const m = nz(rng, -4, 5), b = rng.int(-6, 6), a = rng.pick([1, 2, -1])
  const ys = xs.map((x) => (linear ? m * x + b : a * x * x + m * x + b))
  const diffs = ys.slice(1).map((y, i) => y - ys[i])
  const ok = linear ? 'linear: the first differences are all the same' : 'non-linear: the first differences change'
  const no = linear ? 'non-linear: the first differences change' : 'linear: the first differences are all the same'
  const steps: PStep[] = [{ ask: 'The relation is', choices: choose(rng, { key: 'ok', content: ok }, [
    { key: 'no', content: no, hint: `First differences: ${diffs.map(nm).join(', ')}.` },
    { key: 'y', content: 'linear: the y-values go up', hint: 'Going up isn’t enough: the steps must be equal.' },
    { key: 'cant', content: 'can’t tell without a graph', hint: 'Subtract each y-value from the next one.' },
  ]) }]
  return prob(<>Is this relation linear or non-linear?<div className="mt-3 overflow-x-auto"><table className="math text-lg"><tbody>
    <tr><th className="border border-line px-3 py-1 text-side-a">x</th>{xs.map((x) => <td key={x} className="border border-line px-3 py-1 text-center">{nm(x)}</td>)}</tr>
    <tr><th className="border border-line px-3 py-1 text-side-b">y</th>{ys.map((y, i) => <td key={i} className="border border-line px-3 py-1 text-center">{nm(y)}</td>)}</tr>
  </tbody></table></div></>, steps, [
    { math: <>first differences: {diffs.map(nm).join(', ')}</>, note: 'subtract each y from the next (x goes up by 1 each time)' },
    { math: <>{ok}</>, note: linear ? `equal steps mean a constant rate of change: the slope is ${nm(m)}` : 'a straight line rises by the same amount at every step' },
  ], () => (diffs.every((d) => d === diffs[0]) === linear ? null : 'first differences wrong'))
}

export const algebraKinds9: Kind[] = [
  { id: 'simplify9', label: 'Expand & simplify', group: 'Algebra', make: simplify9 },
  { id: 'solve9', label: 'Solve linear equations', group: 'Algebra', make: solve9 },
  { id: 'rearr9', label: 'Rearrange formulas', group: 'Algebra', make: rearr9 },
  { id: 'slope9', label: 'Slope from two points', group: 'Linear relations', make: slope9 },
  { id: 'eqline9', label: 'Equation of a line', group: 'Linear relations', make: eqline9 },
  { id: 'variation9', label: 'Direct & partial variation', group: 'Linear relations', make: variation9 },
  { id: 'firstdiff9', label: 'First differences', group: 'Linear relations', make: firstdiff9 },
]
