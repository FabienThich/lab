/* oxlint-disable react/only-export-components -- question data file */
import type { Rng } from '../../lib/rng'
import type { Q } from '../common'
import { nm } from '../fmt'
import { ask, askNum, near, nz, q, Table, terms, tx } from '../kit'
import { cash, dots, draw, Fig, Grid, lesson, line, people, Poly, Qn, qs, Real, RealLine, say, seg, Side, Tag, val, type Pt } from './lessonkit'

/* Grade 9 lessons on direct and partial variation, slope, rate of change and first differences. */

/** a real relation y = mx + b: names, units, and how its rate and starting value sound in words */
type Ctx = { title: string; about: string; x: string; y: string; xv: string; yv: string; xu: string; yu: string; pre?: string; m: number[]; b: number[]; end: number; rate: (r: string) => string; back: (r: string) => string; start: (b: string) => string }
const u = (c: Ctx, v: number) => (c.pre ? `${v < 0 ? '−' : ''}${c.pre}${nm(Math.abs(v))}` : `${nm(v)}${c.yu === '%' ? '' : ' '}${c.yu}`)
export const CTX: Ctx[] = [
  { title: 'A car trip', about: 'a car’s distance from home', x: 'Time (h)', y: 'Distance from home (km)', xv: 't', yv: 'd', xu: 'h', yu: 'km', m: [50, 60, 70, 80, 90, 100], b: [0, 0, 20, 40, 50], end: 6, rate: (r) => `the car travels ${r} every hour`, back: (r) => `the car takes ${r} hours to travel 1 km`, start: (b) => `the car starts ${b} from home` },
  { title: 'Growth of a plant', about: 'the height of a plant', x: 'Time (weeks)', y: 'Height (cm)', xv: 't', yv: 'h', xu: 'weeks', yu: 'cm', m: [2, 3, 4, 5, 1.5, 2.5], b: [4, 5, 6, 8, 10, 12], end: 8, rate: (r) => `the plant grows ${r} every week`, back: (r) => `the plant takes ${r} weeks to grow 1 cm`, start: (b) => `the plant is ${b} tall at the start` },
  { title: 'Filling a tank', about: 'the volume of water in a tank', x: 'Time (min)', y: 'Volume (L)', xv: 't', yv: 'V', xu: 'min', yu: 'L', m: [4, 5, 6, 8, 10, 12, 15], b: [0, 0, 10, 20, 30, 40], end: 10, rate: (r) => `${r} of water goes in every minute`, back: (r) => `it takes ${r} minutes to add 1 L`, start: (b) => `the tank has ${b} in it at the start` },
  { title: 'Pay for a job', about: 'the pay for a job', x: 'Time worked (h)', y: 'Pay ($)', xv: 't', yv: 'P', xu: 'h', yu: '$', pre: '$', m: [15, 16, 18, 20, 22, 25], b: [0, 0, 20, 30, 50], end: 8, rate: (r) => `the pay goes up by ${r} every hour`, back: (r) => `it takes ${r} hours to earn $1`, start: (b) => `the pay starts at ${b} before any hours` },
  { title: 'Renting a boat', about: 'the cost of renting a boat', x: 'Time (h)', y: 'Cost ($)', xv: 't', yv: 'C', xu: 'h', yu: '$', pre: '$', m: [8, 10, 12, 15, 20], b: [15, 20, 25, 30, 40], end: 8, rate: (r) => `the cost goes up by ${r} every hour`, back: (r) => `$1 pays for ${r} hours`, start: (b) => `there is a fixed cost of ${b}` },
  { title: 'A burning candle', about: 'the height of a burning candle', x: 'Time (h)', y: 'Height (cm)', xv: 't', yv: 'h', xu: 'h', yu: 'cm', m: [-2, -3, -1.5, -2.5], b: [20, 24, 25, 30], end: 8, rate: (r) => `the candle gets ${r} shorter every hour`, back: (r) => `the candle takes ${r} hours to get 1 cm shorter`, start: (b) => `the candle is ${b} tall at the start` },
  { title: 'A phone battery', about: 'the charge of a phone battery', x: 'Time (h)', y: 'Charge (%)', xv: 't', yv: 'C', xu: 'h', yu: '%', m: [-5, -8, -10, -12], b: [100, 100, 90, 96], end: 7, rate: (r) => `the battery loses ${r} every hour`, back: (r) => `the battery takes ${r} hours to lose 1%`, start: (b) => `the battery is at ${b} at the start` },
  { title: 'Draining a pool', about: 'the volume of water in a pool', x: 'Time (h)', y: 'Volume (kL)', xv: 't', yv: 'V', xu: 'h', yu: 'kL', m: [-4, -5, -6, -3], b: [40, 45, 50, 60], end: 7, rate: (r) => `${r} of water drains out every hour`, back: (r) => `it takes ${r} hours for 1 kL to drain`, start: (b) => `the pool holds ${b} at the start` },
]
export type Real = { c: Ctx; m: number; b: number; x1: number; x2: number; y1: number; y2: number }
/** a relation with two points at whole x-values and values that are easy to read */
export function relation(rng: Rng, want: (c: Ctx, m: number, b: number) => boolean = () => true): Real {
  return draw(() => { const c = rng.pick(CTX), m = rng.pick(c.m), b = rng.pick(c.b), x1 = rng.int(1, 3), x2 = rng.int(x1 + 2, c.end - 1); return { c, m, b, x1, x2, y1: m * x1 + b, y2: m * x2 + b } }, (r) => want(r.c, r.m, r.b) && r.y1 >= 0 && r.y2 >= 0 && r.m * r.c.end + r.b >= 0)
}
export const per = (c: Ctx, m: number) => (c.pre ? `${m < 0 ? '−' : ''}$${nm(Math.abs(m))}/${c.xu.replace(/s$/, '')}` : c.yu === '%' ? `${nm(m)}% per ${c.xu === 'h' ? 'hour' : c.xu}` : `${nm(m)} ${c.yu}/${c.xu.replace(/s$/, '')}`)
export const eqOf = (c: Ctx, m: number, b: number) => `${c.yv} = ${terms([m, c.xv], [b, ''])}`
/** what the slope means, with the usual misreadings */
export const meaning = (rng: Rng, { c, m, b, x2 }: Real, words = 'What does the slope mean here?') => {
  const r = u(c, Math.abs(m))
  return ask(rng, words, c.rate(r), [[c.back(nm(Math.abs(m))), 'Rise over run: the vertical amount for each 1 on the horizontal axis.'], [b ? c.start(r) : `the total after ${x2} ${c.xu} is ${r}`, 'That describes a value, not how it changes.'], [c.rate(u(c, Math.abs(m) * x2)), `That is the change over ${x2} ${c.xu}.`]])
}
export const Graph = ({ r, pts }: { r: Real; pts?: Pt[] }) => <RealLine title={r.c.title} x={r.c.x} y={r.c.y} m={r.m} b={r.b} end={r.c.end} pts={pts ?? [[r.x1, r.y1], [r.x2, r.y2]]} />
const slopeLine = ({ c, m, x1, x2, y1, y2 }: Real): [string, string] => [`m = {${nm(y2)} − ${nm(y1)}|${x2} − ${x1}} = {${nm(y2 - y1)}|${x2 - x1}} = ${nm(m)}`, `rise over run, in ${c.pre ? 'dollars' : c.yu} for each ${c.xu === 'h' ? 'hour' : c.xu === 'min' ? 'minute' : c.xu.replace(/s$/, '')}`]
const slopeWrong = ({ m, x1, x2, y1, y2 }: Real): [number, string][] => [[(x2 - x1) / (y2 - y1), 'Rise over run: the vertical change goes on top.'], [y2 / x2 === m ? m * 2 : y2 / x2, 'Use the change between the two points.'], [y2 - y1, 'Divide by the run.'], [-m, 'Does the line rise or fall?']]

/** a fraction inside a sentence */
const FracQ = ({ p, d }: { p: number; d: number }) => <span className="math">{tx(q(p, d))}</span>

/* =================== 5.1 Direct variation =================== */
const BUY: [string, string, string, number[]][] = [['The cost of cheese', 'its mass', 'kg', [12, 14, 16, 18]], ['The cost of rope', 'its length', 'm', [1.5, 2, 2.5, 3]], ['The cost of gas', 'the volume', 'L', [1.4, 1.5, 1.6]], ['The pay for a job', 'the time worked', 'h', [17, 18, 21, 24]], ['The cost of tiles', 'the area', 'm²', [22, 30, 35]]]
export const directVariation = lesson('direct9', 'Direct variation', 'Direct variation', {
  'Find the constant and use it': (rng) => {
    const k: Q = rng.pick([[2, 1], [3, 1], [5, 1], [1, 2], [3, 2], [5, 2], [3, 4], [-2, 1], [-4, 1]] as Q[]), x = k[1] * rng.int(2, 6), y = val(k) * x, X = k[1] * draw(() => rng.int(2, 12), (n) => n * k[1] !== x), Y = val(k) * X
    return Qn(<>y varies directly with x. When x = {x}, y = {nm(y)}.</>, [
      ask(rng, 'Find the constant of variation.', qs(k), [[q(k[1] * Math.sign(k[0]), Math.abs(k[0])) === qs(k) ? qs([k[0] * 2, k[1]]) : q(k[1] * Math.sign(k[0]), Math.abs(k[0])), 'Divide y by x.'], [nm(y - x), 'Divide y by x; don’t subtract.'], [nm(y * x), 'Divide y by x.']]),
      ask(rng, 'Write the equation.', line(k, [0, 1]), [[line([1, 1], [y - x || 1, 1]), 'In a direct variation y is a multiple of x.'], [line(k, [y, 1]), 'A direct variation has no constant term.'], [`x = ${terms([k, 'y'])}`, 'y is the constant times x.']]),
      askNum(rng, `Find y when x = ${X}.`, Y, [[Y + 1, 'Multiply again.'], [X / val(k), 'Multiply by the constant.'], [X + (y - x), 'Multiply by the constant; don’t add.']]),
    ], [[`k = {${nm(y)}|${x}} = ${qs(k)}`, 'divide y by x'], [line(k, [0, 1])], [`y = ${qs(k)} × ${X} = ${nm(Y)}`]], near(y / x, Y / X))
  },
  'A cost that varies directly': (rng) => {
    const [what, by, unit, ks] = rng.pick(BUY), k = rng.pick(ks), n = 2 * rng.int(2, 10), N = 2 * rng.int(3, 20), M = 2 * rng.int(6, 25)
    return Qn(<>{what} varies directly with {by}. For {n} {unit}, it is {cash(k * n)}.</>, [
      askNum(rng, `Find the constant of variation, in dollars per ${unit}.`, k, [[n / (k * n), 'Divide the cost by the amount.'], [k * n - n, 'Divide; don’t subtract.'], [k * n * n, 'Divide.']], cash),
      ask(rng, 'Write an equation. Use C for the dollars and n for the amount.', `C = ${nm(k)}n`, [[`C = ${nm(k)} + n`, 'The constant multiplies n.'], [`n = ${nm(k)}C`, 'C depends on n.'], [`C = ${nm(k * n)}n`, `That is for ${n} ${unit}, not 1.`]]),
      askNum(rng, `Find the dollars for ${N} ${unit}.`, k * N, [[k * n + N, 'Multiply by the constant.'], [k + N, 'Multiply by the constant.'], [k * (N + n), `Use ${N} only.`]], cash),
      askNum(rng, `How many ${unit} go with ${cash(k * M)}?`, M, [[k * M * k, 'Divide to go back.'], [k * M - k, 'Divide to go back.'], [M + 2, 'Check the division.']], (x) => `${nm(x)} ${unit}`),
    ], [[`{${nm(k * n)}|${n}} = ${nm(k)}`, `the cost of 1 ${unit}`], [`C = ${nm(k)}n`], [`${nm(k)} × ${N} = ${cash(k * N)}`], [`{${nm(k * M)}|${nm(k)}} = ${M} ${unit}`]], near((k * n) / n, (k * M) / M))
  },
  'From a graph': (rng) => {
    const r = relation(rng, (_, m, b) => b === 0 && m > 0), { c, m, x2, y2 } = r
    return Qn('The graph shows a direct variation.', [
      askNum(rng, 'Find the constant of variation.', m, [[x2 / y2, 'Divide the vertical value by the horizontal one.'], [y2, 'Divide by the horizontal value.'], [y2 - x2, 'Divide; don’t subtract.']]),
      ask(rng, `Write an equation for ${c.yv} in terms of ${c.xv}.`, eqOf(c, m, 0), [[eqOf(c, y2, 0), `That is the value at ${x2}.`], [`${c.xv} = ${nm(m)}${c.yv}`, `${c.yv} depends on ${c.xv}.`], [eqOf(c, m, x2), 'The line starts at (0, 0).']]),
      ask(rng, 'What does the constant mean here?', c.rate(u(c, m)), [[c.back(nm(m)), 'It is the vertical amount for each 1 on the horizontal axis.'], [c.start(u(c, m)), 'The line starts at 0.'], [c.rate(u(c, y2)), `That is the change over ${x2} ${c.xu}.`]]),
    ], [[`k = {${nm(y2)}|${x2}} = ${nm(m)}`, 'use any point on the line'], [eqOf(c, m, 0)], [c.rate(u(c, m))]], near(m * x2, y2), <Graph r={r} pts={[[x2, y2]]} />)
  },
})

/* =================== 5.2 Partial variation =================== */
const TYPE = ['direct variation', 'partial variation', 'neither']
export const partialVariation = lesson('partial9', 'Partial variation', 'Partial variation', {
  'Direct, partial or neither? (equation)': (rng) => {
    const f = rng.int(0, 2), m = nz(rng, -6, 8), b = nz(rng, -9, 12), e = f === 0 ? line([m, 1], [0, 1]) : f === 1 ? line([m, 1], [b, 1]) : `y = ${rng.pick([terms([m, 'x²'], [b, '']), terms([m, 'x²']), `{${Math.abs(b) + 1}|x}`])}`
    return Qn(say('Classify as a direct variation, a partial variation or neither:', e), ask(rng, 'It is:', TYPE[f], TYPE.filter((_, i) => i !== f).map((t) => [t, 'Direct: y = mx. Partial: y = mx + b with b not 0.'])), [[TYPE[f], ['y = mx: a multiple of x, with nothing added', 'y = mx + b: a multiple of x plus a fixed number', 'it isn’t a line'][f]]], true)
  },
  'Direct, partial or neither? (graph)': (rng) => {
    const f = rng.int(0, 2), m = rng.pick([1, 2, 0.5]), b = rng.int(2, 4)
    return Qn('Does this graph show a direct variation, a partial variation or neither?', ask(rng, 'It is:', TYPE[f], TYPE.filter((_, i) => i !== f).map((t) => [t, 'Is it a straight line? Does it start at (0, 0)?'])), [[TYPE[f], ['a straight line through (0, 0)', `a straight line that starts at ${b}, not at 0`, 'it isn’t a straight line'][f]]], true,
      <Real x="x" y="y" xs={8} ys={f === 2 ? 16 : m * 8 + b}>{(p) => (f === 2 ? <path d={p.path((x) => (b % 2 ? 0.25 * x * x : 5.6 * Math.sqrt(x)), 0, 8)} fill="none" stroke="var(--color-side-c)" strokeWidth={p.pt * 0.5} /> : seg(p, [0, f ? b : 0], [8, m * 8 + (f ? b : 0)]))}</Real>)
  },
  'Complete the table': (rng) => {
    const m = nz(rng, -5, 8, [1]), b = nz(rng, -9, 20), k = rng.int(5, 9), ys = [0, 1, 2, 3, 4].map((x) => m * x + b)
    return Qn(<>y varies partially with x.<Table rows={[['x', ['0', '1', '2', '3', '4', '?']], ['y', [nm(ys[0]), nm(ys[1]), '?', nm(ys[3]), '?', nm(m * k + b)]]]} /></>, [
      ask(rng, 'Find the three missing values, from left to right.', `${nm(ys[2])}, ${nm(ys[4])}, ${k}`, [[`${nm(ys[2] + 1)}, ${nm(ys[4] + 1)}, ${k}`, 'y changes by the same amount each time.'], [`${nm(ys[2])}, ${nm(ys[4])}, ${k + 1}`, 'Count how many steps it takes to get to the last y.'], [`${nm(m * 2)}, ${nm(m * 4)}, ${k}`, 'Add the starting value.']]),
      askNum(rng, 'What is the initial value of y?', b, [[m, 'That is the change each time.'], [ys[1], 'Look at x = 0.'], [0, 'Look at x = 0.']]),
      ask(rng, 'Write the equation.', line([m, 1], [b, 1]), [[line([b, 1], [m, 1]), 'The change each time multiplies x.'], [line([m, 1], [0, 1]), 'Include the initial value.'], [line([m, 1], [-b, 1]), 'Check with x = 0.'], [line([-m, 1], [b, 1]), 'Does y go up or down?']]),
    ], [[`${nm(ys[1])} − ${ys[0] < 0 ? `(${nm(ys[0])})` : ys[0]} = ${nm(m)}`, 'y changes by this each time'], [`${nm(ys[2])}, ${nm(ys[4])}, ${k}`], [`initial value: ${nm(b)}`, 'y when x = 0'], [line([m, 1], [b, 1])]], ys[3] === m * 3 + b)
  },
  'Fixed cost and variable cost': (rng) => {
    const [what, unit, f, r] = rng.pick([['A caterer charges', 'guest', 25 * rng.int(4, 16), rng.int(12, 35)], ['A phone repair shop charges', 'hour', 5 * rng.int(4, 12), rng.int(20, 60)], ['A yearbook printer charges', 'book', 100 * rng.int(4, 12), rng.int(9, 25)], ['A moving company charges', 'kilometre', 10 * rng.int(6, 20), rng.int(2, 6)]] as [string, string, number, number][]), n = unit === 'hour' ? rng.int(2, 9) : 5 * rng.int(3, 20), v = unit[0], C = f + r * n
    return Qn(<>{what} ${f}, plus ${r} for each {unit}.</>, [
      ask(rng, 'State the fixed cost and the variable cost.', `fixed: $${f}, variable: $${r} per ${unit}`, [[`fixed: $${r}, variable: $${f} per ${unit}`, 'The fixed cost is paid once.'], [`fixed: $${f + r}, variable: $${r} per ${unit}`, 'Keep the two parts separate.'], [`fixed: $0, variable: $${f + r} per ${unit}`, 'Keep the two parts separate.']]),
      ask(rng, `Write an equation for the cost C of ${v} ${unit}s.`, `C = ${r}${v} + ${f}`, [[`C = ${f}${v} + ${r}`, 'The variable cost multiplies.'], [`C = ${f + r}${v}`, 'The fixed cost is paid once.'], [`C = ${r}${v}`, 'Include the fixed cost.']]),
      askNum(rng, `Find the cost for ${n} ${unit}s.`, C, [[(f + r) * n, 'The fixed cost is paid once.'], [r * n, 'Add the fixed cost.'], [f * n + r, 'The variable cost multiplies.']], cash),
    ], [[`fixed: $${f}, variable: $${r} per ${unit}`], [`C = ${r}${v} + ${f}`], [`C = ${r}(${n}) + ${f} = ${cash(C)}`]], C - f === r * n)
  },
  'Compare two plans': (rng) => {
    const [r1, r2, t] = draw(() => [rng.int(2, 9), rng.int(6, 20), rng.int(4, 14)], ([a, b]) => b > a + 1), f1 = (r2 - r1) * t, n = draw(() => rng.int(2, 24), (k) => k !== t), A = f1 + r1 * n, B = r2 * n, w = A < B ? 'Plan A' : 'Plan B'
    return Qn(<>Plan A costs ${f1} plus ${r1} per visit. Plan B costs ${r2} per visit, with no fixed cost.</>, [
      ask(rng, 'Which plan is a direct variation?', 'Plan B', [['Plan A', 'Plan A has a fixed cost.'], ['both plans', 'Plan A has a fixed cost.'], ['neither plan', 'One of them has no fixed cost.']]),
      ask(rng, `Which plan is cheaper for ${n} visits, and by how much?`, `${w}, by $${Math.abs(A - B)}`, [[`${w === 'Plan A' ? 'Plan B' : 'Plan A'}, by $${Math.abs(A - B)}`, 'Compare the two totals.'], [`${w}, by $${Math.abs(A - B) + r1}`, 'Check the subtraction.'], [`${w}, by $${f1}`, 'Work out both totals first.']]),
      askNum(rng, 'For how many visits do the plans cost the same?', t, [[t + 2, 'Set the two costs equal.'], [f1 / r2, `Plan A costs $${r1} per visit too.`], [f1 / (r1 + r2), 'Subtract the two rates.']], (x) => nm(x, 1)),
    ], [['Plan B', 'no fixed cost'], [`A: ${f1} + ${r1}(${n}) = $${A}; B: ${r2}(${n}) = $${B}`, `${w} is cheaper by $${Math.abs(A - B)}`], [`${f1} + ${r1}n = ${r2}n, so n = {${f1}|${r2 - r1}} = ${t}`, 'equal costs']], f1 + r1 * t === r2 * t)
  },
})

/* =================== 5.3 Slope =================== */
export const slopes = lesson('slopeg9', 'Slope of a line segment', 'Slope', {
  'From a grid (graph)': (rng) => {
    const [a, b, dx, dy] = draw(() => [rng.int(-5, 3), rng.int(-5, 5), rng.int(1, 7), nz(rng, -7, 7)], ([a, b, dx, dy]) => a + dx <= 5 && Math.abs(b + dy) <= 5), m: Q = [dy, dx]
    return Qn('Find the slope of this line segment.', ask(rng, 'Slope:', qs(m), [[q(dx * Math.sign(dy), Math.abs(dy)), 'Rise over run: the vertical change goes on top.'], [q(-dy, dx), 'Read from left to right: does it rise or fall?'], [q(dy + Math.sign(dy), dx), 'Count the rise again.'], [q(dy, dx + 1), 'Count the run again.']]), [[`rise = ${nm(dy)}, run = ${dx}`, 'count the boxes from the left point to the right point'], [`m = {${nm(dy)}|${dx}}${qs(m) === `{${nm(dy)}|${dx}}` ? '' : ` = ${qs(m)}`}`, 'rise over run']], near((b + dy - b) / (a + dx - a), val(m)), <Grid segs={[[[a, b], [a + dx, b + dy]]]} />)
  },
  'Horizontal and vertical (graph)': (rng) => {
    const h = rng.chance(0.5), k = nz(rng, -5, 5), a = rng.int(-5, 0), b = a + rng.int(3, 5), S: [Pt, Pt] = h ? [[a, k], [b, k]] : [[k, a], [k, b]]
    return Qn('Find the slope of this line segment.', ask(rng, 'Slope:', h ? '0' : 'not defined', [[h ? 'not defined' : '0', h ? 'The rise is 0.' : 'The run is 0, and you can’t divide by 0.'], [`${b - a}`, 'Write rise over run.'], [nm(k), 'Slope isn’t the position of the line.']]), [[h ? `m = {0|${b - a}} = 0` : `m = {${b - a}|0}`, h ? 'a horizontal line has no rise' : 'a vertical line has no run, and dividing by 0 is not defined']], (S[1][1] - S[0][1] === 0) === h, <Grid segs={[S]} />)
  },
  'Is it safe?': (rng) => {
    const f = rng.int(0, 2)
    const [what, rise, run, lim, ok, text] = [
      () => { const r = 10 * rng.int(3, 9), n = r * rng.pick([9, 10, 11, 12, 13, 15]); return ['A wheelchair ramp', r, n, 'at most {1|12}', r / n <= 1 / 12 + 1e-9, '{1|12} ≈ 0.083'] as const },
      () => { const n = rng.pick([25, 28, 30]), r = rng.int(14, 24); return ['Each step of a staircase', r, n, 'from 0.58 to 0.70', r / n >= 0.58 && r / n <= 0.7, 'from 0.58 to 0.70'] as const },
      () => { const n = 10 * rng.int(4, 9), r = n * rng.int(4, 11); return ['A ladder', r, n, 'from 6.3 to 9.5', r / n >= 6.3 && r / n <= 9.5, 'from 6.3 to 9.5'] as const },
    ][f]()
    const s = rise / run, d = f === 0 ? 3 : 2
    return Qn(<>{what} rises {rise} cm over a run of {run} cm. To be safe, its slope must be {lim.startsWith('at') ? <>no steeper than 1 cm of rise for each 12 cm of run</> : lim}.</>, [
      askNum(rng, `Find the slope, to ${d} decimal places.`, s, [[run / rise, 'Rise over run: the vertical change goes on top.'], [rise - run, 'Divide the rise by the run.'], [s * 2, 'Divide again.']], (x) => nm(x, d)),
      ask(rng, 'Is it safe?', ok ? 'yes' : s > (f === 0 ? 1 / 12 : f === 1 ? 0.7 : 9.5) ? 'no: it is too steep' : 'no: it is not steep enough', [['yes', 'Compare the slope with the limits.'], ['no: it is too steep', 'Compare the slope with the limits.'], ['no: it is not steep enough', 'Compare the slope with the limits.']].filter(([w]) => w !== (ok ? 'yes' : s > (f === 0 ? 1 / 12 : f === 1 ? 0.7 : 9.5) ? 'no: it is too steep' : 'no: it is not steep enough')) as [string, string][]),
    ], [[`m = {${rise}|${run}} ≈ ${nm(s, d)}`, 'rise over run'], [ok ? 'yes, it is safe' : 'no, it is not safe', `compare it with the limit: ${text}`]], near(s * run, rise))
  },
  'Find a rise or a run': (rng) => {
    const [p, d] = rng.pick([[1, 2], [2, 3], [3, 4], [2, 5], [3, 5], [5, 4], [3, 2]]), k = rng.int(2, 9), up = rng.chance(0.5), what = rng.pick(['A ramp', 'A hill', 'A roof', 'A ski run'])
    return Qn(<>{what} has a slope of {q(p, d) && <FracQ p={p} d={d} />}. Its {up ? `run is ${d * k} m. Find its rise.` : `rise is ${p * k} m. Find its run.`}</>, askNum(rng, up ? 'Rise:' : 'Run:', up ? p * k : d * k, [[up ? (d * d * k) / p : (p * p * k) / d, 'Rise is on top of the slope fraction.'], [up ? d * k - d + p : p * k + d - p, 'Scale the fraction by multiplying, not adding.'], [k, 'Multiply by the other number too.']], (x) => `${nm(x, 1)} m`), [[up ? `{${p}|${d}} = {rise|${d * k}}` : `{${p}|${d}} = {${p * k}|run}`, 'slope = rise over run'], [`${up ? `${p} × ${k}` : `${d} × ${k}`} = ${up ? p * k : d * k} m`, `both numbers are multiplied by ${k}`]], near((p * k) / (d * k), p / d))
  },
  'Another point on the line': (rng) => {
    const m: Q = rng.pick([[2, 1], [-3, 1], [1, 2], [2, 3], [-3, 4], [-1, 2], [4, 3]] as Q[]), x = rng.int(-5, 5), y = rng.int(-5, 5), P = (a: number, b: number) => `(${nm(a)}, ${nm(b)})`
    return Qn(<>A line goes through {P(x, y)} with slope <FracQ p={m[0]} d={m[1]} />. Which of these points is also on the line?</>, ask(rng, 'The point:', P(x + m[1], y + m[0]), [[P(x + m[0], y + m[1]), 'The rise changes y and the run changes x.'], [P(x + m[1], y - m[0]), 'Check whether the line rises or falls.'], [P(x - m[1], y + m[0]), 'Go right for the run.'], [P(x + m[1] + 1, y + m[0]), 'Count the run again.']]), [[`(${nm(x)} + ${m[1]}, ${nm(y)} ${m[0] < 0 ? '−' : '+'} ${Math.abs(m[0])})`, `run ${m[1]}, rise ${nm(m[0])}`], [P(x + m[1], y + m[0])]], [[x + m[0], y + m[1]], [x + m[1], y - m[0]], [x - m[1], y + m[0]], [x + m[1] + 1, y + m[0]]].every(([a, b]) => (a === x + m[1] && b === y + m[0]) || !near((b - y) * m[1], m[0] * (a - x))))
  },
  'The slope of a roof': (rng) => {
    const w = 2 * rng.int(3, 8), h = rng.int(2, 6), m: Q = [2 * h, w]
    return Qn('The roof is the same on both sides.', [ask(rng, 'Find the slope of the left side of the roof.', qs(m), [[q(h, w), `The run of one side is half of ${w} m.`], [q(w, 2 * h), 'Rise over run: the height goes on top.'], [q(h, w + h), 'The run is half the width.']])], [[`run = {${w}|2} = ${w / 2} m`, 'half the width'], [`m = {${h}|${w / 2}}${qs(m) === `{${h}|${w / 2}}` ? '' : ` = ${qs(m)}`}`, 'rise over run']], near(val(m) * (w / 2), h),
      <Fig pts={[[0, -0.6], [w, 0], [w / 2, h]]} pad={34}>{(s) => { const [L, R, T, M] = ([[0, 0], [w, 0], [w / 2, h], [w / 2, 0]] as Pt[]).map(s); return <><Poly at={[L, R, T]} /><path d={`M${T[0]},${T[1]}V${M[1]}`} stroke="var(--color-side-b)" strokeWidth={2} strokeDasharray="5 4" /><Side a={L} b={R} from={T} s={`${w} m`} /><Side a={M} b={T} from={L} s={`${h} m`} d={12} /></> }}</Fig>)
  },
})

/* =================== 5.4 Slope as a rate of change =================== */
export const rates = lesson('rate9', 'Slope as a rate of change', 'Slope as a rate of change', {
  'From a graph: slope and meaning': (rng) => {
    const r = relation(rng)
    return Qn(<>This graph shows {r.c.about}.</>, [askNum(rng, 'Calculate the slope of the graph.', r.m, slopeWrong(r)), meaning(rng, r, 'Interpret the slope as a rate of change.')], [slopeLine(r), [r.c.rate(u(r.c, Math.abs(r.m))), `the rate of change is ${per(r.c, r.m)}`]], near((r.y2 - r.y1) / (r.x2 - r.x1), r.m), <Graph r={r} />)
  },
  'From words': (rng) => {
    const [s, unit, tU, ks] = rng.pick([['A tap fills', 'L', 'min', [6, 8, 9, 12]], ['A printer prints', 'pages', 'min', [15, 18, 24, 30]], ['A cyclist rides', 'km', 'h', [16, 18, 22, 24]], ['A runner covers', 'm', 's', [3, 4, 5, 6]], ['A hiker climbs', 'm', 'min', [5, 7, 8, 11]], ['A snowfall leaves', 'cm', 'h', [1.5, 2, 2.5, 3]]] as [string, string, string, number[]][]), k = rng.pick(ks), t = 2 * rng.int(2, 10), T = draw(() => rng.int(3, 40), (n) => n !== t)
    return Qn(<>{s} {nm(k * t)} {unit} every {t} {tU}.</>, [
      askNum(rng, `Find the rate of change, in ${unit} per ${tU}.`, k, [[1 / k, `Divide the ${unit} by the time.`], [k * t - t, 'Divide; don’t subtract.'], [k * t * t, 'Divide by the time.']], (x) => `${nm(x)} ${unit}/${tU}`),
      askNum(rng, `At this rate, how many ${unit} in ${T} ${tU}?`, k * T, [[k * t + T, 'Multiply the rate by the time.'], [k * t * T, 'Use the rate for 1, not the total.'], [k + T, 'Multiply the rate by the time.']], (x) => `${nm(x)} ${unit}`),
    ], [[`{${nm(k * t)}|${t}} = ${nm(k)} ${unit}/${tU}`, 'change in amount over change in time'], [`${nm(k)} × ${T} = ${nm(k * T)} ${unit}`]], near((k * t) / t, k))
  },
  'A change over the years': (rng) => {
    const [what, lo, hi, step, pre] = rng.pick([['The price of a movie ticket', 6, 12, 0.25, '$'], ['The price of a loaf of bread', 1, 3, 0.05, '$'], ['The number of students in a school', 600, 1200, 12, ''], ['The population of a village', 2000, 5000, 35, ''], ['The value of a painting', 500, 2000, 40, '$']] as [string, number, number, number, string][]), y1 = rng.int(1995, 2012), n = rng.int(4, 12), a = Math.round(lo + (hi - lo) * rng.next()), r = step * rng.int(1, 5) * (pre || rng.chance(0.6) ? 1 : -1), b = a + r * n, f = (x: number) => (pre ? (x < 0 ? '−' : '') + cash(Math.abs(Math.round(x * 100) / 100)) : nm(x, 1))
    return Qn(<>{what} was {f(a)} in {y1} and {f(b)} in {y1 + n}. Find the average rate of change per year.</>, askNum(rng, 'Rate of change:', r, [[b - a, 'Divide by the number of years.'], [-r, 'Did it go up or down?'], [(b - a) / (n + 1), `From ${y1} to ${y1 + n} is ${n} years.`], [r * 2, 'Divide again.']], (x) => `${f(x)} per year`), [[`{${f(b)} − ${f(a)}|${y1 + n} − ${y1}} = {${f(b - a)}|${n}}`, 'change in value over change in time'], [`${f(r)} per year`]], near(a + r * n, b))
  },
  'From a table': (rng) => {
    const r = relation(rng), { c, m, b } = r, xs = [0, 2, 4, 6].filter((x) => m * x + b >= 0 && x <= c.end)
    if (xs.length < 4) return null
    return Qn(<>The table shows {c.about}.<Table rows={[[c.x, xs.map(String)], [c.y, xs.map((x) => nm(m * x + b))]]} /></>, [
      askNum(rng, 'Find the rate of change.', m, [[2 * m, 'The horizontal values go up by 2.'], [1 / m, 'The vertical change goes on top.'], [-m, 'Is it going up or down?']], (x) => per(c, x)), meaning(rng, r, 'What does the rate of change mean?'),
    ], [[`m = {${nm(m * 2 + b)} − ${nm(b)}|2 − 0} = {${nm(2 * m)}|2} = ${nm(m)}`, 'use any two columns'], [c.rate(u(c, Math.abs(m)))]], near((m * 6 + b - b) / 6, m))
  },
  'Two travellers (graph)': (rng) => {
    const [A, B] = people(rng, 2), car = rng.chance(0.5), [v1, v2] = draw(() => [rng.int(car ? 4 : 2, car ? 11 : 9), rng.int(car ? 4 : 2, car ? 11 : 9)].map((x) => x * (car ? 10 : 2)), ([a, b]) => a - b >= (car ? 20 : 6)), t1 = rng.int(3, 4), t2 = rng.int(4, 5), un = car ? 'km' : 'm', tu = car ? 'h' : 's', T = rng.int(6, 12)
    return Qn(<>{A} and {B} leave the same place at the same time.</>, [
      ask(rng, 'Find the speed of each person.', `${A}: ${v1} ${un}/${tu}, ${B}: ${v2} ${un}/${tu}`, [[`${A}: ${v2} ${un}/${tu}, ${B}: ${v1} ${un}/${tu}`, 'Check which line belongs to each person.'], [`${A}: ${v1 * t1} ${un}/${tu}, ${B}: ${v2 * t2} ${un}/${tu}`, 'Divide the distance by the time.'], [`${A}: ${v1 + 2} ${un}/${tu}, ${B}: ${v2 + 2} ${un}/${tu}`, 'Divide the distance by the time.']]),
      askNum(rng, `How far apart are they after ${T} ${tu}?`, (v1 - v2) * T, [[v1 - v2, `That is the difference after 1 ${tu}.`], [(v1 + v2) * T, 'They go the same way: subtract.'], [v1 * t1 - v2 * t2, 'Those points are at different times.']], (x) => `${nm(Math.abs(x))} ${un}`),
    ], [[`${A}: {${v1 * t1}|${t1}} = ${v1}, ${B}: {${v2 * t2}|${t2}} = ${v2}`, 'the slope of each line, from (0, 0)'], [`(${v1} − ${v2}) × ${T} = ${(v1 - v2) * T} ${un}`, 'the gap grows by the difference in speed']], v1 * T - v2 * T === (v1 - v2) * T,
    <Real x={`Time (${tu})`} y={`Distance (${un})`} xs={6} ys={v1 * 5} room={1}>{(p) => <>{seg(p, [0, 0], [5.2, 5.2 * v1])}{seg(p, [0, 0], [6, 6 * v2], 'side-a')}{dots(p, [[t1, v1 * t1], [t2, v2 * t2]])}<Tag p={p} x={t1} y={v1 * t1} s={`${A} (${t1}, ${v1 * t1})`} side="left" up /><Tag p={p} x={t2} y={v2 * t2} s={`${B} (${t2}, ${v2 * t2})`} /></>}</Real>)
  },
})

/* =================== 5.5 First differences =================== */
const PATT = { squares: [3, 1, 'squares', 'toothpicks'], triangles: [2, 1, 'triangles', 'toothpicks'], tables: [2, 2, 'square tables', 'people'] } as const
const PatternFig = ({ k }: { k: keyof typeof PATT }) => (
  <svg viewBox="0 0 330 96" className="mx-auto block w-full max-w-md">
    {[1, 2, 3].map((n) => { const x0 = [14, 78, 188][n - 1]; return <g key={n}>
      {Array.from({ length: n }, (_, i) => k === 'triangles' ? <path key={i} d={i % 2 ? `M${x0 + 20 * i},24L${x0 + 20 * i + 40},24L${x0 + 20 * i + 20},58Z` : `M${x0 + 20 * i},58L${x0 + 20 * i + 40},58L${x0 + 20 * i + 20},24Z`} fill="none" stroke="var(--color-ink)" strokeWidth={2.5} /> : <rect key={i} x={x0 + 34 * i} y={26} width={34} height={34} fill="none" stroke="var(--color-ink)" strokeWidth={2.5} />)}
      {k === 'tables' && <>{Array.from({ length: n }, (_, i) => <g key={i} fill="var(--color-side-a)"><circle cx={x0 + 34 * i + 17} cy={18} r={5} /><circle cx={x0 + 34 * i + 17} cy={68} r={5} /></g>)}<circle cx={x0 - 7} cy={43} r={5} fill="var(--color-side-a)" /><circle cx={x0 + 34 * n + 7} cy={43} r={5} fill="var(--color-side-a)" /></>}
      <text x={x0 + (k === 'triangles' ? 10 * n + 10 : 17 * n)} y={90} textAnchor="middle" fontSize={13} fill="var(--color-muted)">{`Figure ${n}`}</text>
    </g> })}
  </svg>
)
export const patterns = lesson('fd9', 'First differences & growing patterns', 'First differences', {
  'x goes up by more than 1': (rng) => {
    const s = rng.int(2, 5), linear = rng.chance(0.7), m = nz(rng, -6, 7), b = rng.int(-9, 15), x0 = rng.int(-2, 2) * s, xs = [0, 1, 2, 3, 4].map((i) => x0 + s * i), ys = xs.map((x) => (linear ? m * x + b : x * x + m)), d = ys.slice(1).map((y, i) => y - ys[i])
    const R = linear ? `linear, with slope ${nm(m)}` : 'non-linear'
    return Qn(<>Use first differences to decide if this relation is linear. If it is, find its slope.<Table rows={[['x', xs.map((x) => nm(x))], ['y', ys.map((y) => nm(y))]]} /></>, ask(rng, 'The relation is:', R, linear ? [[`linear, with slope ${nm(m * s)}`, `x goes up by ${s} each time, not 1.`], ['non-linear', 'Compare the first differences.'], [`linear, with slope ${nm(-m)}`, 'Is y going up or down?']] : [[`linear, with slope ${nm(d[0])}`, 'All the first differences must be equal.'], [`linear, with slope ${s}`, 'All the first differences must be equal.'], [`linear, with slope ${nm(d[3])}`, 'All the first differences must be equal.']]), [[`first differences: ${d.map((v) => nm(v)).join(', ')}`, 'subtract each y from the next'], [linear ? `m = {${nm(d[0])}|${s}} = ${nm(m)}` : 'non-linear', linear ? `x goes up by ${s} each time` : 'the first differences aren’t equal']], linear === (new Set(d).size === 1))
  },
  'A growing pattern (diagram)': (rng) => {
    const k = rng.pick(['squares', 'triangles', 'tables'] as const), [m, b, , what] = PATT[k], n = rng.int(5, 12), N = rng.int(15, 60), T = m * N + b
    return Qn(k === 'tables' ? 'Square tables are pushed together. Each dot is a seat.' : `Toothpicks make a row of ${PATT[k][2]}.`, [
      askNum(rng, `How many ${k === 'tables' ? 'seats' : what} are in Figure ${n}?`, m * n + b, [[m * n, 'Check your rule with Figure 1.'], [(m + b) * n, `Each new shape adds only ${m}.`], [m * n + b + m, `That is Figure ${n + 1}.`]]),
      ask(rng, `Write an equation for the number, T, in Figure n.`, `T = ${m}n + ${b}`, [[`T = ${m + b}n`, `Each new shape adds only ${m}.`], [`T = ${m}n`, 'Check it with Figure 1.'], [`T = ${b}n + ${m}` === `T = ${m}n + ${b}` ? `T = n + ${m + 1}` : `T = ${b === 1 ? '' : b}n + ${m}`, 'Check it with Figure 2.']]),
      askNum(rng, `Which figure has ${T} ${k === 'tables' ? 'seats' : what}?`, N, [[(T + b) / m, `Subtract ${b} before you divide.`], [T / (m + b), 'Use your equation.'], [T - m, 'Divide.']], (x) => `Figure ${nm(x, 1)}`),
    ], [[`${m + b}, ${2 * m + b}, ${3 * m + b}, …`, `the first difference is ${m}`], [`T = ${m}n + ${b}`, `${m} more each time; ${b} when n = 0`], [`T = ${m}(${n}) + ${b} = ${m * n + b}`], [`${T} = ${m}n + ${b}, so n = ${N}`]], (T - b) / m === N, <PatternFig k={k} />)
  },
  'Savings from a table': (rng) => {
    const [A] = people(rng, 1), m = 5 * rng.int(2, 9), b = 10 * rng.int(1, 12), xs = [0, 1, 2, 3, 4], G = m * rng.int(9, 24) + b
    return Qn(<>{A} saves money every week.<Table rows={[['Week', xs.map(String)], ['Total ($)', xs.map((x) => `${m * x + b}`)]]} /></>, [
      askNum(rng, 'By how much does the total grow each week?', m, [[b, 'That is the amount at the start.'], [m + b, 'Subtract each total from the next one.'], [4 * m, 'That is the change over 4 weeks.']], (x) => `$${nm(x)} per week`),
      ask(rng, 'Write an equation for the total S after n weeks.', `S = ${m}n + ${b}`, [[`S = ${b}n + ${m}`, 'The first difference multiplies n.'], [`S = ${m}n`, `Week 0 has $${b}.`], [`S = ${m + b}n`, 'Keep the starting amount separate.']]),
      askNum(rng, `In which week does the total reach $${G}?`, (G - b) / m, [[G / m, `Subtract the $${b} first.`], [(G + b) / m, `Subtract the $${b}.`], [(G - b) / m + 1, 'Check the division.']], (x) => `week ${nm(x, 1)}`),
    ], [[`${m + b} − ${b} = ${m}`, `the savings grow by $${m} per week`], [`S = ${m}n + ${b}`], [`${G} = ${m}n + ${b}, so n = {${G - b}|${m}} = ${(G - b) / m}`]], Number.isInteger((G - b) / m))
  },
})

/* =================== 5.6 Connecting the forms =================== */
const threeParts = (rng: Rng, r: Real) => {
  const { c, m, b } = r, dir = b === 0
  return [
    askNum(rng, 'Find the slope.', m, slopeWrong(r)),
    askNum(rng, 'Find the initial value (the vertical intercept).', b, [[m, 'That is the slope.'], [r.y1, `That is the value at ${r.x1}.`], [b + m, 'That is the value at 1.'], [b - m, 'Follow the pattern back to 0.']], (x) => u(c, x)),
    ask(rng, `Write an equation for ${c.yv} in terms of ${c.xv}.`, eqOf(c, m, b), [[eqOf(c, b || m + 1, b ? m : 0), 'The slope multiplies the variable.'], [eqOf(c, m, b + m), 'Check it with one of the points.'], [eqOf(c, -m, b), 'Does it go up or down?'], [eqOf(c, m, b ? 0 : m), 'Check it with one of the points.']]),
    ask(rng, 'Is it a direct or a partial variation?', dir ? 'direct variation' : 'partial variation', [[dir ? 'partial variation' : 'direct variation', 'A direct variation has an initial value of 0.'], ['neither', 'It is a straight line.']]),
  ]
}
const threeLines = (r: Real): [string, string?][] => [slopeLine(r), [`initial value: ${u(r.c, r.b)}`, `the value when ${r.c.xv} = 0`], [eqOf(r.c, r.m, r.b)], [r.b ? 'partial variation' : 'direct variation', r.b ? 'the initial value isn’t 0' : 'the initial value is 0']]
export const connections = lesson('connect9', 'Graph, table, words & equation', 'Connecting graph, table & equation', {
  'From a graph with two points': (rng) => {
    const r = relation(rng), { b, x2, y2, c } = r
    const g = { ...r, x1: 0, y1: b }
    return Qn(<>This graph shows {c.about}.</>, threeParts(rng, g), threeLines(g), near(r.m * x2 + b, y2), <Graph r={r} pts={[[0, b], [x2, y2]]} />)
  },
  'From a table': (rng) => {
    const r = relation(rng), { c, m, b } = r, xs = [0, 1, 2, 3, 4], g = { ...r, x1: 0, y1: b, x2: 4, y2: 4 * m + b }
    return Qn(<>The table shows {c.about}.<Table rows={[[c.x, xs.map(String)], [c.y, xs.map((x) => nm(m * x + b))]]} /></>, threeParts(rng, g), threeLines(g), 4 * m + b >= 0)
  },
  'Table from an equation': (rng) => {
    const m = nz(rng, -5, 6), b = rng.int(-8, 10), xs = [-1, 0, 2, 5], s = xs.map((x) => m * x + b), S = (l: number[]) => l.map((v) => nm(v)).join(', ')
    return Qn(<>Complete the table for {line([m, 1], [b, 1])}.<Table rows={[['x', xs.map((x) => nm(x))], ['y', ['?', '?', '?', '?']]]} /></>, ask(rng, 'The y-values, from left to right:', S(s), [[S(xs.map((x) => m * Math.abs(x) + b)), 'Multiply by the negative x carefully.'], [S(xs.map((x) => m * x - b || 1)), 'Check the sign of the number you add.'], [S(xs.map((x) => m + x + b)), 'The slope multiplies x.']]), [[`${nm(m)}(−1) ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${nm(s[0])}`, 'substitute each x'], [S(s)]], (s[3] - s[2]) / 3 === m)
  },
})
export const relationKinds9 = [directVariation, partialVariation, slopes, rates, patterns, connections]
