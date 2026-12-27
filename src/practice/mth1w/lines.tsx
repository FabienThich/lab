/* oxlint-disable react/only-export-components -- question data file */
import type { Rng } from '../../lib/rng'
import type { Q } from '../common'
import { nm } from '../fmt'
import { ask, askNum, near, nz, par, pt, q, terms, tx } from '../kit'
import { cash, dots, draw, Grid, lesson, line, NAMES, people, Qn, qs, Real, RealLine, say, seg, standard, Tag, val, type Pt } from './lessonkit'
import { eqOf, Graph, meaning, per, relation } from './relations'

/* Grade 9 lessons on the equation of a line: slope and intercepts, standard form, parallel and perpendicular lines, linear systems. */

const FR: Q[] = [[2, 1], [-3, 1], [1, 2], [-1, 2], [2, 3], [-2, 3], [3, 2], [-3, 2], [3, 4], [-3, 4], [1, 3], [4, 1], [-1, 1], [1, 1], [-5, 2]]
const flip = (m: Q): Q => (m[0] > 0 ? [-m[1], m[0]] : [m[1], -m[0]])
const recip = (m: Q): Q => [m[1] * Math.sign(m[0]), Math.abs(m[0])]
const neg = (m: Q): Q => [-m[0], m[1]]
/** the b of the line with slope m through (x, y) */
const bAt = (m: Q, x: number, y: number): Q => [y * m[1] - m[0] * x, m[1]]
const thru = (m: Q, x: number, y: number) => line(m, bAt(m, x, y))
const on = (m: Q, b: Q, x: number, y: number) => near(val(m) * x + val(b), y)
/** substitute a point into y = mx + b */
const subst = (m: Q, x: number, y: number): [string, string] => [`${nm(y)} = ${m[1] === 1 ? nm(m[0]) : `⟨${qs(m)}⟩`}(${nm(x)}) + b, so b = ${qs(bAt(m, x, y))}`, 'put the point into y = mx + b']
const slopeOf = (x1: number, y1: number, x2: number, y2: number, m: Q): [string, string] => [`m = {${nm(y2)} − ${par(y1)}|${nm(x2)} − ${par(x1)}} = ${qs(m)}`, 'rise over run between the two points']

/* =================== 6.1 y = mx + b =================== */
export const slopeIntercept = lesson('mb9', 'Slope & y-intercept', 'Slope & y-intercept', {
  'From an equation': (rng) => {
    const m = rng.pick(FR), b = nz(rng, -9, 9), f = rng.int(0, 3)
    const [e, S, B] = f === 0 ? [`y = ${b}`.replace('-', '−'), '0', nm(b)] : f === 1 ? [line(m, [0, 1]), qs(m), '0'] : f === 2 ? [`y = ${nm(b)}${m[0] < 0 ? ' − ' : ' + '}${Math.abs(m[0]) === 1 && m[1] === 1 ? '' : q(Math.abs(m[0]), m[1])}x`, qs(m), nm(b)] : [line(m, [b, 1]), qs(m), nm(b)]
    return Qn(say('State the slope and the y-intercept of:', e), [
      ask(rng, 'Slope:', S, [[B === S ? nm(b + 1) : B, 'The slope is the number in front of x.'], [f ? qs(neg(m)) : 'not defined', 'Keep the sign with the number in front of x.'], [f ? qs(recip(m)) === S ? qs([m[0] * 2, 1]) : qs(recip(m)) : '1', f ? 'Read the fraction as it is written.' : 'There is no x-term, so its coefficient is 0.']]),
      ask(rng, 'y-intercept:', B, [[S === B ? nm(b + 2) : S, 'The y-intercept is the number without x.'], [f === 1 ? '1' : nm(-b), f === 1 ? 'Nothing is added to the x-term.' : 'Keep its sign.'], [f === 1 ? 'there is none' : '0', 'y = mx + b: read the b.']]),
    ], [[`slope: ${S}`, f ? 'the number in front of x' : 'y never changes, so the line is horizontal'], [`y-intercept: ${B}`, f === 1 ? 'nothing is added, so the line goes through (0, 0)' : 'the value of y when x = 0']], true)
  },
  'From a graph': (rng) => {
    const [m, b] = draw(() => [rng.pick(FR), rng.int(-4, 4)] as [Q, number], ([m, b]) => Math.abs(b + m[0]) <= 6 && m[1] <= 5), e = line(m, [b, 1])
    return Qn('Use the graph of this line.', [
      ask(rng, 'Find the slope.', qs(m), [[qs(neg(m)), 'Read from left to right: does it rise or fall?'], [qs(recip(m)) === qs(m) ? qs([m[0] * 2, 1]) : qs(recip(m)), 'Rise over run: the vertical change goes on top.'], [qs([m[0] + m[1], m[1]]) === '0' ? '2' : qs([m[0] + m[1], m[1]]), 'Count the rise again.']]),
      askNum(rng, 'Find the y-intercept.', b, [[-b || 1, 'Above the x-axis is positive.'], [b + 1, 'Look where the line crosses the y-axis.'], [m[0] === b ? b - 1 : m[0], 'That is the rise.']]),
      ask(rng, 'Write the equation.', e, [[line(neg(m), [b, 1]), 'Check the sign of the slope.'], [line(m, [b ? -b : 1, 1]), 'Check the y-intercept.'], [line([b || 3, 1], m), 'The slope multiplies x.'], [line(m, [b + 1, 1]), 'Look where the line crosses the y-axis.']]),
    ], [[`m = ${qs(m)}`, `from (0, ${nm(b)}) to (${m[1]}, ${nm(b + m[0])}): rise ${nm(m[0])}, run ${m[1]}`], [`b = ${nm(b)}`, 'where the line crosses the y-axis'], [e]], on(m, [b, 1], m[1], b + m[0]), <Grid lines={[{ m: val(m), b }]} pts={[[0, b], [m[1], b + m[0]]]} />)
  },
  'Horizontal and vertical lines (graph)': (rng) => {
    const h = rng.chance(0.5), k = nz(rng, -5, 5), e = h ? `y = ${nm(k)}` : `x = ${nm(k)}`
    return Qn('Use the graph of this line.', [
      ask(rng, 'Write the equation.', e, [[h ? `x = ${nm(k)}` : `y = ${nm(k)}`, 'What do all the points have in common?'], [`y = ${terms([k, 'x'])}`, 'That line goes through (0, 0).'], [h ? `y = ${nm(-k)}` : `x = ${nm(-k)}`, 'Check the sign.']]),
      ask(rng, 'State the slope.', h ? '0' : 'not defined', [[h ? 'not defined' : '0', h ? 'The rise is 0.' : 'The run is 0.'], [nm(k), 'That is the position of the line.'], ['1', 'Write rise over run.']]),
      ask(rng, 'State the y-intercept.', h ? nm(k) : 'there is none', [[h ? 'there is none' : nm(k), h ? 'The line crosses the y-axis.' : 'That is the x-intercept.'], ['0', 'Look at the y-axis.'], [h ? nm(-k) : 'every value of y', 'Look at the y-axis.']]),
    ], [[e, h ? 'every point has the same y' : 'every point has the same x'], [h ? 'slope: 0' : 'slope: not defined', h ? 'no rise' : 'no run'], [h ? `y-intercept: ${nm(k)}` : 'no y-intercept', h ? undefined : 'the line never meets the y-axis']], k !== 0, <Grid lines={[h ? { m: 0, b: k } : { m: 0, b: 0, v: k }]} />)
  },
  'Walking toward or away from a sensor (graph)': (rng) => {
    const [A] = people(rng, 1), m = rng.pick([0.5, 1, 1.5, -0.5, -1]), b = m > 0 ? rng.int(1, 3) : rng.int(5, 8), t = m > 0 ? 4 : 4, dir = m > 0 ? 'away from the sensor' : 'toward the sensor'
    return Qn(<>{A} walks in front of a motion sensor. The graph shows the distance from the sensor.</>, [
      askNum(rng, `How far from the sensor does ${A} start?`, b, [[m * t + b, `That is the distance after ${t} s.`], [Math.abs(m), 'That is the speed.'], [0, 'Look at time 0.']], (x) => `${nm(x)} m`),
      ask(rng, `Find ${A}’s speed and direction.`, `${nm(Math.abs(m))} m/s ${dir}`, [[`${nm(Math.abs(m))} m/s ${m > 0 ? 'toward the sensor' : 'away from the sensor'}`, 'Is the distance growing or shrinking?'], [`${nm(1 / Math.abs(m) === Math.abs(m) ? 2 : 1 / Math.abs(m))} m/s ${dir}`, 'Speed is distance over time.'], [`${nm(Math.abs(m * t))} m/s ${dir}`, 'Divide by the time.']]),
      ask(rng, 'Write an equation for the distance d after t seconds.', `d = ${terms([m, 't'], [b, ''])}`, [[`d = ${terms([-m, 't'], [b, ''])}`, 'Is the distance growing or shrinking?'], [`d = ${terms([b, 't'], [m, ''])}`, 'The speed multiplies t.'], [`d = ${terms([m, 't'])}`, 'Include the starting distance.']]),
    ], [[`${b} m`, 'the distance when t = 0'], [`m = {${nm(m * t + b)} − ${b}|${t} − 0} = ${nm(m)}`, `${nm(Math.abs(m))} m/s ${dir}`], [`d = ${terms([m, 't'], [b, ''])}`]], near((m * t + b - b) / t, m), <RealLine x="Time (s)" y="Distance from sensor (m)" m={m} b={b} end={6} pts={[[0, b], [t, m * t + b]]} />)
  },
  'A graph with real units': (rng) => {
    const r = relation(rng, (_, __, b) => b > 0), { c, m, b, x2, y2 } = r, S = c.start(c.pre ? `$${b}` : `${b}${c.yu === '%' ? '%' : ` ${c.yu}`}`)
    return Qn(<>This graph shows {c.about}.</>, [
      meaning(rng, { ...r, x1: 0, y1: b }, 'Find the slope. What does it mean?'),
      ask(rng, 'What does the vertical intercept mean?', S, [[c.rate(c.pre ? `$${b}` : `${b} ${c.yu}`.replace(' %', '%')), 'That describes a slope.'], [`the graph ends at ${b}`, 'Look at the left side of the graph.'], [`it takes ${b} ${c.xu === 'h' ? 'hours' : c.xu === 'min' ? 'minutes' : c.xu} to finish`, 'The intercept is on the vertical axis.']]),
      ask(rng, `Write an equation for ${c.yv} in terms of ${c.xv}.`, eqOf(c, m, b), [[eqOf(c, b, m), 'The slope multiplies the variable.'], [eqOf(c, -m, b), 'Does it go up or down?'], [eqOf(c, m, 0), 'Include the starting value.']]),
    ], [[`m = {${nm(y2)} − ${b}|${x2} − 0} = ${nm(m)}`, `${per(c, m)}: ${c.rate(c.pre ? `$${nm(Math.abs(m))}` : `${nm(Math.abs(m))} ${c.yu}`.replace(' %', '%'))}`], [`${b}`, S], [eqOf(c, m, b)]], near(m * x2 + b, y2), <Graph r={r} pts={[[0, b], [x2, y2]]} />)
  },
})

/* =================== 6.2 Standard form =================== */
const NICE: Q[] = [[2, 1], [-3, 1], [1, 2], [-1, 2], [2, 3], [-2, 3], [3, 2], [-3, 4], [3, 4], [-5, 2], [4, 3], [-1, 1]]
export const standardForm = lesson('stdform9', 'Standard form & slope–intercept form', 'Standard form', {
  'Write in slope–intercept form': (rng) => {
    const m = rng.pick(NICE), b = nz(rng, -6, 6), [p, d] = m, k = d === 1 ? rng.pick([1, 2, 3]) : 1, S = `${terms([p * k, 'x'], [-d * k, 'y'], [b * d * k, ''])} = 0`, I = line(m, [b, 1])
    return Qn(say('Rewrite in the form y = mx + b:', S), ask(rng, 'y =', I, [[line(neg(m), [b, 1]), 'Moving a term to the other side changes its sign.'], [line(m, [-b, 1]), 'Divide the last number by the coefficient of y, sign included.'], [line(m, [b * d * k === b ? b + 1 : b * d * k, 1]), 'Divide EVERY term by the coefficient of y.'], [line(recip(m), [b, 1]), 'Get y alone, not x.']]), [[`${nm(-d * k)}y = ${terms([-p * k, 'x'], [-b * d * k, ''])}`, 'get the y-term alone'], [I, d * k === 1 ? 'multiply every term by −1' : `divide every term by ${nm(-d * k)}`]], [0, d].every((x) => near(p * k * x - d * k * (val(m) * x + b) + b * d * k, 0)))
  },
  'Write in standard form': (rng) => {
    const m = rng.pick(NICE), b: Q = rng.chance(0.6) ? [nz(rng, -7, 7), 1] : [nz(rng, -5, 5), m[1] === 1 ? 2 : m[1]], L = m[1] * b[1] / (m[1] === b[1] ? m[1] : 1), A = (m[0] * L) / m[1], C = (b[0] * L) / b[1], S = standard(A, -L, C)
    return Qn(say('Rewrite in standard form, Ax + By + C = 0, with whole numbers:', line(m, b)), ask(rng, 'Standard form:', S, [[standard(A, L, C), 'Moving y to the other side changes its sign.'], [standard(A, -L, -C), 'Keep the sign of the last number.'], [standard(A, -1, C) === S ? standard(A, -L, C + L) : standard(A, -1, C), 'Multiply EVERY term, y included.'], [standard(L, -A, C), 'The numbers for x and y are switched.']]), [...(L > 1 ? [[`${L}y = ${terms([A, 'x'], [C, ''])}`, `multiply every term by ${L}`] as [string, string]] : []), [S, 'move every term to one side, with A positive']], [0, 1].every((x) => near(A * x - L * (val(m) * x + val(b)) + C, 0)))
  },
  'Slope and y-intercept from standard form': (rng) => {
    const m = rng.pick(NICE), b = nz(rng, -6, 6), S = standard(m[0], -m[1], b * m[1])
    return Qn(say('Find the slope and the y-intercept of:', S), [ask(rng, 'Slope:', qs(m), [[qs(neg(m)), 'Get y alone first, then read the slope.'], [qs(recip(m)) === qs(m) ? '2' : qs(recip(m)), 'Divide by the coefficient of y.'], [nm(m[0]) === qs(m) ? nm(m[0] + 2) : nm(m[0]), 'Get y alone first.']]), askNum(rng, 'y-intercept:', b, [[-b, 'Check the sign when you divide.'], [b * m[1], 'Divide every term by the coefficient of y.'], [b + 1, 'Put x = 0 and solve for y.']])], [[line(m, [b, 1]), 'get y alone'], [`m = ${qs(m)}, b = ${nm(b)}`]], near(m[0] * m[1] - m[1] * (val(m) * m[1] + b) + b * m[1], 0))
  },
  'A cost in standard form': (rng) => {
    const f = 50 * rng.int(4, 20), r = 5 * rng.int(3, 12), n = 10 * rng.int(3, 15)
    return Qn(<>The cost C, in dollars, of a banquet for n guests is given by{say('', `${r}n − C + ${f} = 0`)}</>, [
      ask(rng, 'Rewrite the equation with C alone on one side.', `C = ${r}n + ${f}`, [[`C = ${r}n − ${f}`, 'Moving a term changes its sign.'], [`C = −${r}n − ${f}`, 'Moving a term changes its sign.'], [`C = ${f}n + ${r}`, 'Keep each number with its letter.']]),
      ask(rng, 'State the fixed cost and the cost per guest.', `$${f} fixed, $${r} per guest`, [[`$${r} fixed, $${f} per guest`, 'The cost per guest multiplies n.'], [`$${f + r} fixed, $${r} per guest`, 'The fixed cost is the cost for 0 guests.'], [`$0 fixed, $${f + r} per guest`, 'The fixed cost is the cost for 0 guests.']]),
      askNum(rng, `Find the cost for ${n} guests.`, r * n + f, [[(r + f) * n, 'The fixed cost is paid once.'], [r * n, 'Add the fixed cost.'], [r * n - f, 'Add the fixed cost.']], cash),
    ], [[`C = ${r}n + ${f}`, 'add C to both sides'], [`$${f} fixed, $${r} per guest`, 'the intercept and the slope'], [`C = ${r}(${n}) + ${f} = ${cash(r * n + f)}`]], r * n - (r * n + f) + f === 0)
  },
  'Compare two halls': (rng) => {
    const [r1, r2, t] = draw(() => [5 * rng.int(3, 8), 5 * rng.int(4, 12), 10 * rng.int(3, 12)], ([a, b]) => b > a), f2 = 50 * rng.int(1, 8), f1 = f2 + (r2 - r1) * t, n = draw(() => 10 * rng.int(2, 18), (x) => x !== t), A = r1 * n + f1, B = r2 * n + f2, w = A < B ? 'Hall A' : 'Hall B'
    return Qn(<>Hall A costs C = {r1}n + {f1} and Hall B costs C = {r2}n + {f2}, in dollars, for n guests.</>, [
      ask(rng, `Which hall costs less for ${n} guests, and by how much?`, `${w}, by $${Math.abs(A - B)}`, [[`${w === 'Hall A' ? 'Hall B' : 'Hall A'}, by $${Math.abs(A - B)}`, 'Work out both costs.'], [`${w}, by $${Math.abs(f1 - f2)}`, 'That is the difference in the fixed costs.'], [`${w}, by $${Math.abs(A - B) + 50}`, 'Check the subtraction.']]),
      askNum(rng, 'For how many guests do the halls cost the same?', t, [[n, 'The two costs are different there.'], [(f1 + f2) / (r2 - r1), 'Subtract the fixed costs.'], [(f1 - f2) / (r1 + r2), 'Subtract the costs per guest.']], (x) => nm(x, 0)),
    ], [[`A: $${A}, B: $${B}`, `for ${n} guests`], [`${r1}n + ${f1} = ${r2}n + ${f2}`, 'equal costs'], [`n = {${f1 - f2}|${r2 - r1}} = ${t}`]], r1 * t + f1 === r2 * t + f2)
  },
})

/* =================== 6.3 Intercepts =================== */
export const intercepts = lesson('inter9', 'x- and y-intercepts', 'Intercepts', {
  'From an equation': (rng) => {
    const [a, b, k] = draw(() => [rng.int(1, 6), nz(rng, -6, 6), 1], ([a, b]) => a !== Math.abs(b)), L = a * Math.abs(b) * rng.pick([1, 2]) * rng.pick([1, -1]) * k, X = L / a, Y = L / b
    return Qn(say('Find the x-intercept and the y-intercept of:', `${terms([a, 'x'], [b, 'y'])} = ${nm(L)}`), [
      askNum(rng, 'x-intercept:', X, [[Y, 'For the x-intercept, put y = 0.'], [-X, 'Check the sign.'], [L, 'Divide by the coefficient of x.']]), askNum(rng, 'y-intercept:', Y, [[X, 'For the y-intercept, put x = 0.'], [-Y, 'Check the sign.'], [L === Y ? L + 1 : L, 'Divide by the coefficient of y.']]),
    ], [[`y = 0: ${terms([a, 'x'])} = ${nm(L)}, so x = ${nm(X)}`, 'every point on the x-axis has y = 0'], [`x = 0: ${terms([b, 'y'])} = ${nm(L)}, so y = ${nm(Y)}`, 'every point on the y-axis has x = 0']], a * X === L && b * Y === L)
  },
  'From a graph': (rng) => {
    const X = nz(rng, -5, 5), Y = nz(rng, -5, 5, [X]), m: Q = X < 0 ? [Y, -X] : [-Y, X]
    return Qn('Use the graph of this line.', [
      askNum(rng, 'State the x-intercept.', X, [[Y, 'The x-intercept is on the x-axis.'], [-X, 'Check the sign.'], [0, 'Look where the line crosses the x-axis.']]), askNum(rng, 'State the y-intercept.', Y, [[X, 'The y-intercept is on the y-axis.'], [-Y, 'Check the sign.'], [0, 'Look where the line crosses the y-axis.']]),
      ask(rng, 'Use the intercepts to find the slope.', qs(m), [[qs(neg(m)), 'Does the line rise or fall?'], [qs(recip(m)) === qs(m) ? '2' : qs(recip(m)), 'Rise over run: the vertical change goes on top.'], [qs([m[0] + m[1], m[1]]) === '0' ? '3' : qs([m[0] + m[1], m[1]]), 'Count the rise again.']]),
    ], [[`x-intercept: ${nm(X)}`, 'where the line crosses the x-axis'], [`y-intercept: ${nm(Y)}`, 'where the line crosses the y-axis'], [`m = {0 − ${par(Y)}|${nm(X)} − 0} = ${qs(m)}`, `from ${pt(0, Y)} to ${pt(X, 0)}`]], on(m, [Y, 1], X, 0), <Grid lines={[{ m: val(m), b: Y }]} pts={[[X, 0], [0, Y]]} />)
  },
  'Slope from two intercepts': (rng) => {
    const X = nz(rng, -9, 9), Y = nz(rng, -9, 9, [X, -X]), m: Q = X < 0 ? [Y, -X] : [-Y, X]
    return Qn(<>A line has x-intercept {nm(X)} and y-intercept {nm(Y)}. Find its slope.</>, ask(rng, 'Slope:', qs(m), [[qs(neg(m)), 'Subtract in the same order on the top and the bottom.'], [qs(recip(m)), 'Rise over run: the change in y goes on top.'], [qs(neg(recip(m))), 'Rise over run: the change in y goes on top.']]), [[`(${nm(X)}, 0) and (0, ${nm(Y)})`, 'write the intercepts as points'], [`m = {${nm(Y)} − 0|0 − ${par(X)}} = ${qs(m)}`]], on(m, [Y, 1], X, 0))
  },
  'What the intercepts mean (graph)': (rng) => {
    const it = rng.pick([
      { a: 'the value of a computer', x: 'Time (years)', y: 'Value ($)', n: rng.int(4, 8), k: 100 * rng.int(2, 4), Y: (v: string) => `the computer cost ${v} when it was new`, X: (t: string) => `the computer is worth nothing after ${t} years`, S: (v: string) => `the computer loses ${v} of its value every year`, p: '$', s: '' },
      { a: 'the height of a candle', x: 'Time (h)', y: 'Height (cm)', n: rng.int(5, 10), k: rng.int(2, 4), Y: (v: string) => `the candle is ${v} tall at the start`, X: (t: string) => `the candle is burned out after ${t} hours`, S: (v: string) => `the candle gets ${v} shorter every hour`, p: '', s: ' cm' },
      { a: 'the water in a bathtub', x: 'Time (min)', y: 'Volume (L)', n: rng.int(5, 10), k: 5 * rng.int(3, 6), Y: (v: string) => `the bathtub holds ${v} at the start`, X: (t: string) => `the bathtub is empty after ${t} minutes`, S: (v: string) => `${v} of water drains out every minute`, p: '', s: ' L' },
      { a: 'the distance a hiker still has to go', x: 'Time (h)', y: 'Distance left (km)', n: rng.int(4, 8), k: rng.int(3, 5), Y: (v: string) => `the hike is ${v} long`, X: (t: string) => `the hiker finishes after ${t} hours`, S: (v: string) => `the hiker covers ${v} every hour`, p: '', s: ' km' },
    ]), { n, k } = it, b = n * k, w = (v: number) => `${it.p}${v.toLocaleString('en-CA')}${it.s}`
    return Qn(<>This graph shows {it.a}.</>, [
      ask(rng, 'What does the vertical intercept mean?', it.Y(w(b)), [[it.X(`${n}`), 'That is the horizontal intercept.'], [it.S(w(b)), 'That describes a slope.'], [it.Y(w(k)), 'Read the value where the line meets the vertical axis.']]),
      ask(rng, 'What does the horizontal intercept mean?', it.X(`${n}`), [[it.Y(w(b)), 'That is the vertical intercept.'], [it.X(`${n + 2}`), 'Read the value where the line meets the horizontal axis.'], [it.S(w(n)), 'That describes a slope.']]),
      ask(rng, 'Find the slope. What does it mean?', it.S(w(k)), [[it.S(w(b)), 'Divide by the run.'], [it.S(w(2 * k)), 'Divide the change in height by the run.'], [it.Y(w(k)), 'That describes a starting value.']]),
    ], [[it.Y(w(b))], [it.X(`${n}`)], [`m = {0 − ${b}|${n} − 0} = −${k}`, it.S(w(k))]], b - k * n === 0, <RealLine x={it.x} y={it.y} m={-k} b={b} end={n} pts={[[0, b], [n, 0]]} />)
  },
})

/* =================== 6.4 Parallel and perpendicular =================== */
export const parallelPerpendicular = lesson('parperp9', 'Parallel & perpendicular lines', 'Parallel & perpendicular', {
  'Parallel, perpendicular or neither': (rng) => {
    const f = rng.int(0, 2), m = rng.pick(NICE), b = nz(rng, -7, 7), c = nz(rng, -7, 7, [b]), n = f === 0 ? m : f === 1 ? flip(m) : rng.pick([neg(m), recip(m)]), T = ['parallel', 'perpendicular', 'neither']
    const other = rng.chance(0.4) ? standard(n[0], -n[1], c * n[1]) : line(n, [c, 1]), p = val(m) * val(n), k = near(val(m), val(n)) ? 0 : near(p, -1) ? 1 : 2
    return Qn(<>Are these lines parallel, perpendicular or neither?{say('', `${line(m, [b, 1])}   and   ${other}`)}</>, ask(rng, 'The lines are:', T[k], T.filter((_, i) => i !== k).map((t) => [t, 'Get y alone in both equations, then compare the slopes.'])), [[`slopes: ${qs(m)} and ${qs(n)}`, 'get y alone in each equation'], [T[k], ['equal slopes', 'one slope is the negative reciprocal of the other: they multiply to −1', 'the slopes aren’t equal and don’t multiply to −1'][k]]], k === (near(p, -1) ? 1 : near(val(m), val(n)) ? 0 : 2))
  },
  'Slope of a parallel or perpendicular line': (rng) => {
    const m = rng.pick(NICE), b = nz(rng, -7, 7), e = rng.chance(0.5) ? line(m, [b, 1]) : standard(m[0], -m[1], b * m[1]), n = flip(m)
    return Qn(<>A line has equation{say('', e)}</>, [
      ask(rng, 'Find the slope of a line parallel to it.', qs(m), [[qs(n), 'That is perpendicular.'], [qs(neg(m)), 'Parallel lines have the same slope.'], [nm(b) === qs(m) ? nm(b + 2) : nm(b), 'That is the y-intercept.'], [qs([m[0] * 3, m[1]]), 'Read the slope with y alone.']]),
      ask(rng, 'Find the slope of a line perpendicular to it.', qs(n), [[qs(m), 'That is parallel.'], [qs(neg(m)) === qs(n) ? '2' : qs(neg(m)), 'Flip the fraction too.'], [qs(recip(m)) === qs(n) ? '3' : qs(recip(m)), 'Change the sign too.'], [qs([n[0] * 3, n[1]]), 'Flip the fraction and change the sign.']]),
    ], [[`m = ${qs(m)}`, 'the slope of the line'], [`parallel: ${qs(m)}`, 'the same slope'], [`perpendicular: ${qs(n)}`, 'flip the fraction and change the sign']], near(val(m) * val(n), -1))
  },
  'Is it a right triangle?': (rng) => {
    const [P, R, S] = draw(() => { const d = [nz(rng, -4, 4), nz(rng, -4, 4)], A: Pt = [rng.int(-4, 4), rng.int(-4, 4)], right = rng.chance(0.6), k = rng.pick([1, -1, 2]); return [A, [A[0] + d[0], A[1] + d[1]], [A[0] - d[1] * k + (right ? 0 : 1), A[1] + d[0] * k]] as [Pt, Pt, Pt] }, (p) => p.every(([x, y]) => Math.abs(x) <= 6 && Math.abs(y) <= 6) && p[0][0] !== p[1][0] && p[1][0] !== p[2][0] && p[0][0] !== p[2][0] && p[0][1] !== p[1][1] && p[1][1] !== p[2][1] && p[0][1] !== p[2][1])
    const sl = (a: Pt, b: Pt): Q => (b[0] < a[0] ? [a[1] - b[1], a[0] - b[0]] : [b[1] - a[1], b[0] - a[0]]), s = [sl(P, R), sl(R, S), sl(P, S)], sq = (a: Pt, b: Pt) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2
    const pair = [[0, 2], [0, 1], [1, 2]].findIndex(([i, j]) => near(val(s[i]) * val(s[j]), -1)), L = [sq(P, R), sq(R, S), sq(P, S)].sort((a, b) => a - b), yes = pair >= 0
    if (near(val(s[0]), val(s[2]))) return null
    return Qn(<>Use slopes to decide if triangle ABC is a right triangle: A{pt(...P)}, B{pt(...R)}, C{pt(...S)}.</>, ask(rng, 'Is it a right triangle?', yes ? `yes: the right angle is at ${'ABC'[pair]}` : 'no: no two sides are perpendicular', [...(yes ? [['no: no two sides are perpendicular', 'Multiply the slopes in pairs and look for −1.'] as [string, string]] : []), ...[0, 1, 2].filter((i) => i !== pair).map((i): [string, string] => [`yes: the right angle is at ${'ABC'[i]}`, 'The two sides that meet there must have slopes that multiply to −1.'])]), [[`AB: ${qs(s[0])}, BC: ${qs(s[1])}, AC: ${qs(s[2])}`, 'the slope of each side'], [yes ? `${['AB and AC', 'AB and BC', 'BC and AC'][pair]} are perpendicular` : 'no two slopes multiply to −1', yes ? `their slopes multiply to −1, so the right angle is at ${'ABC'[pair]}` : 'so it isn’t a right triangle']], yes === (L[0] + L[1] === L[2]), <Grid segs={[[P, R], [R, S], [P, S]]} names={[{ at: P, s: 'A' }, { at: R, s: 'B' }, { at: S, s: 'C' }]} n={7} />)
  },
})

/* =================== 6.5 Equation from a slope and a point =================== */
export const slopePoint = lesson('ptslope9', 'Equation from a slope & a point', 'Equation from a slope & a point', {
  'Slope and a point': (rng) => {
    const m = rng.pick(FR), x = m[1] * nz(rng, -4, 4), y = rng.int(-8, 8), R = thru(m, x, y), b = val(bAt(m, x, y))
    return Qn(<>Find the equation of the line with slope <F m={m} /> through {pt(x, y)}.</>, ask(rng, 'The equation:', R, [[line(m, [y, 1]), 'b is the value of y when x = 0.'], [line(m, [y + val(m) * x, 1]), 'Subtract to solve for b.'], [line(neg(m), bAt(neg(m), x, y)), 'Keep the slope that is given.'], [line(m, [b + 2, 1]), 'Check that the point fits.']]), [[subst(m, x, y)[0], subst(m, x, y)[1]], [R]], on(m, bAt(m, x, y), x, y))
  },
  'Parallel to a line, through a point': (rng) => {
    const m = rng.pick(NICE), c = nz(rng, -6, 6), x = m[1] * nz(rng, -3, 3), y = rng.int(-7, 7), std = rng.chance(0.5)
    if (near(val(m) * x + c, y)) return null
    const R = thru(m, x, y), n = flip(m)
    return Qn(<>Find the equation of the line through {pt(x, y)} that is parallel to{say('', std ? standard(m[0], -m[1], c * m[1]) : line(m, [c, 1]))}</>, ask(rng, 'The equation:', R, [[thru(n, x, y), 'That line is perpendicular.'], [line(m, [c, 1]), 'That is the same line: it misses the point.'], [line(m, [y, 1]) === R ? line(m, [y + 1, 1]) : line(m, [y, 1]), 'b is the value of y when x = 0.'], [thru(neg(m), x, y), 'Parallel lines have the same slope.']]), [[`m = ${qs(m)}`, 'parallel lines have equal slopes'], subst(m, x, y), [R]], on(m, bAt(m, x, y), x, y))
  },
  'Perpendicular to a line, through a point': (rng) => {
    const m = rng.pick(NICE), n = flip(m), c = nz(rng, -6, 6), x = n[1] * nz(rng, -3, 3), y = rng.int(-7, 7), R = thru(n, x, y)
    return Qn(<>Find the equation of the line through {pt(x, y)} that is perpendicular to{say('', rng.chance(0.5) ? standard(m[0], -m[1], c * m[1]) : line(m, [c, 1]))}</>, ask(rng, 'The equation:', R, [[thru(m, x, y), 'That line is parallel.'], [thru(neg(m), x, y) === R ? thru([n[0] * 2, n[1]], x, y) : thru(neg(m), x, y), 'Flip the fraction too.'], [thru(recip(m), x, y) === R ? line(n, [y + 3, 1]) : thru(recip(m), x, y), 'Change the sign too.'], [line(n, [y, 1]), 'b is the value of y when x = 0.']]), [[`m = ${qs(n)}`, `the negative reciprocal of ${qs(m)}`], subst(n, x, y), [R]], near(val(m) * val(n), -1) && on(n, bAt(n, x, y), x, y))
  },
  'The same y-intercept as another line': (rng) => {
    const m = rng.pick(NICE), a = rng.int(2, 5), b = rng.int(2, 6), k = nz(rng, -5, 5), perp = rng.chance(0.5), s = perp ? flip(m) : m, R = line(s, [k, 1])
    return Qn(<>Find the equation of the line that is {perp ? 'perpendicular' : 'parallel'} to {tx(line(m, [k + 3, 1]))} and has the same y-intercept as{say('', `${a}x + ${b}y = ${nm(b * k)}`)}</>, ask(rng, 'The equation:', R, [[line(perp ? m : flip(m), [k, 1]), perp ? 'That line is parallel.' : 'That line is perpendicular.'], [line(s, [k + 3, 1]), 'Use the y-intercept of the other line.'], [line(s, [b * k, 1]), 'Put x = 0 and solve for y.'], [line(s, [-k, 1]), 'Check the sign of the y-intercept.']]), [[`x = 0: ${b}y = ${nm(b * k)}, so b = ${nm(k)}`, 'the y-intercept'], [`m = ${qs(s)}`, perp ? 'the negative reciprocal' : 'the same slope'], [R]], perp ? near(val(s) * val(m), -1) : near(val(s), val(m)))
  },
  'A cost from a rate and one trip': (rng) => {
    const [what, unit, v, r] = rng.pick([['A taxi ride costs', 'km', 'k', rng.pick([1.5, 2, 2.5, 3])], ['A carriage ride costs', 'min', 't', rng.pick([2, 3, 4])], ['Renting a van costs', 'km', 'k', rng.pick([0.2, 0.25, 0.5])], ['A plumber charges', 'h', 't', rng.pick([45, 50, 60])]] as [string, string, string, number][]), n = unit === 'h' ? rng.int(2, 6) : 4 * rng.int(2, 15), f = 5 * rng.int(1, 12), T = r * n + f
    return Qn(<>{what} {cash(r)} per {unit === 'h' ? 'hour' : unit === 'min' ? 'minute' : unit} plus a fixed cost. For {n} {unit} the total is {cash(T)}.</>, [
      askNum(rng, 'Find the fixed cost.', f, [[T - r, `Subtract ${cash(r)} for every ${unit}.`], [T, 'That includes the variable cost.'], [T / n, `Subtract the cost of the ${n} ${unit}.`]], cash),
      ask(rng, `Write an equation for the cost C of ${v} ${unit}.`, `C = ${nm(r)}${v} + ${f}`, [[`C = ${f}${v} + ${nm(r)}`, `The rate multiplies ${v}.`], [`C = ${nm(r)}${v} + ${nm(T)}`, `${cash(T)} is the total, not the fixed cost.`], [`C = ${nm(r + f)}${v}`, 'The fixed cost is paid once.']]),
    ], [[`${nm(T)} = ${nm(r)}(${n}) + b, so b = ${f}`, 'put the trip into C = mx + b'], [`C = ${nm(r)}${v} + ${f}`]], near(T - r * n, f))
  },
  'Driving toward a city': (rng) => {
    const v = 10 * rng.int(6, 10), t = rng.int(1, 3), T = t + rng.int(1, 4), d = v * (T - t), [A] = people(rng, 1)
    return Qn(<>{A} drives toward a city at {v} km/h. After {t} h, a sign says the city is {d} km away. Let d be the distance to the city after t hours.</>, [
      askNum(rng, 'What is the slope of the line for d?', -v, [[v, 'The distance to the city is getting smaller.'], [d / t, 'The slope is the speed, with a sign.'], [-d, 'That is a distance.']]),
      ask(rng, 'Write an equation for d.', `d = −${v}t + ${v * T}`, [[`d = ${v}t + ${d - v * t > 0 ? d - v * t : d}`, 'The distance is getting smaller.'], [`d = −${v}t + ${d}`, `${d} is the distance after ${t} h, not at the start.`], [`d = −${v}t + ${v * T + v}`, `Check it with ${t} h.`]]),
      askNum(rng, 'How long is the whole trip?', T, [[T - t, `Count the first ${t} h too.`], [T + t, `The first ${t} h are already counted.`], [d / v + 2 * t, 'Put d = 0 in the equation.']], (x) => `${nm(x, 1)} h`),
    ], [[`m = −${v}`, `${A} gets ${v} km closer every hour`], [`${d} = −${v}(${t}) + b, so b = ${v * T}`, 'the distance at the start'], [`d = −${v}t + ${v * T}`], [`0 = −${v}t + ${v * T}, so t = ${T} h`, 'at the city, d = 0']], v * T - v * t === d)
  },
})
const F = ({ m }: { m: Q }) => <span className="math">{tx(qs(m))}</span>

/* =================== 6.6 Equation from two points =================== */
export const twoPoints = lesson('twopts9', 'Equation from two points', 'Equation from two points', {
  'Two points': (rng) => {
    const m = rng.pick(FR), x1 = rng.int(-5, 4), y1 = rng.int(-6, 6), k = rng.int(1, 3), x2 = x1 + m[1] * k, y2 = y1 + m[0] * k, b = bAt(m, x1, y1), R = line(m, b)
    return Qn(<>Find the equation of the line through {pt(x1, y1)} and {pt(x2, y2)}.</>, ask(rng, 'The equation:', R, [[thru(recip(m), x1, y1) === R ? line(m, [b[0] + b[1], b[1]]) : thru(recip(m), x1, y1), 'Rise over run: the change in y goes on top.'], [thru(neg(m), x1, y1), 'Subtract in the same order on the top and the bottom.'], [line(m, [y1, 1]), 'b is the value of y when x = 0.'], [line(m, [b[0] + 2 * b[1], b[1]]), 'Check that both points fit.']]), [slopeOf(x1, y1, x2, y2, m), subst(m, x1, y1), [R]], on(m, b, x1, y1) && on(m, b, x2, y2))
  },
  'Two labelled points on a graph': (rng) => {
    const [m, x1, y1, k] = draw(() => [rng.pick(FR), rng.int(-5, 1), rng.int(-5, 5), rng.int(1, 3)] as [Q, number, number, number], ([m, x, y, k]) => x + m[1] * k <= 5 && Math.abs(y + m[0] * k) <= 5 && x !== 0 && x + m[1] * k !== 0), x2 = x1 + m[1] * k, y2 = y1 + m[0] * k, b = bAt(m, x1, y1), R = line(m, b)
    return Qn('Find the equation of this line.', ask(rng, 'The equation:', R, [[thru(neg(m), x1, y1), 'Does the line rise or fall?'], [thru(recip(m), x1, y1) === R ? line(m, [b[0] - b[1], b[1]]) : thru(recip(m), x1, y1), 'Rise over run: the vertical change goes on top.'], [line(m, [b[0] + b[1], b[1]]), 'Check that both points fit.'], [line(m, [y1, 1]), 'b is where the line crosses the y-axis.']]), [slopeOf(x1, y1, x2, y2, m), subst(m, x1, y1), [R]], on(m, b, x2, y2), <Grid lines={[{ m: val(m), b: val(b) }]} pts={[[x1, y1], [x2, y2]]} names={[{ at: [x1, y1], s: pt(x1, y1) }, { at: [x2, y2], s: pt(x2, y2) }]} />)
  },
  'From both intercepts': (rng) => {
    const X = nz(rng, -8, 8), Y = nz(rng, -8, 8, [X]), m: Q = X < 0 ? [Y, -X] : [-Y, X], R = line(m, [Y, 1])
    return Qn(<>Find the equation of the line with x-intercept {nm(X)} and y-intercept {nm(Y)}.</>, ask(rng, 'The equation:', R, [[line(neg(m), [Y, 1]), 'Subtract in the same order on the top and the bottom.'], [line(m, [X, 1]), 'b is the y-intercept.'], [line(recip(m), [Y, 1]) === R ? line(m, [-Y, 1]) : line(recip(m), [Y, 1]), 'Rise over run: the change in y goes on top.'], [line([X, 1], [Y, 1]), 'The x-intercept isn’t the slope.']]), [[`(${nm(X)}, 0) and (0, ${nm(Y)})`, 'the intercepts as points'], [`m = {${nm(Y)} − 0|0 − ${par(X)}} = ${qs(m)}`, 'rise over run'], [R, `b = ${nm(Y)}`]], on(m, [Y, 1], X, 0))
  },
  'Horizontal or vertical': (rng) => {
    const h = rng.chance(0.5), k = nz(rng, -8, 8), a = rng.int(-7, 0), b = a + rng.int(2, 7), P: [Pt, Pt] = h ? [[a, k], [b, k]] : [[k, a], [k, b]], R = `${h ? 'y' : 'x'} = ${nm(k)}`
    return Qn(<>Find the equation of the line through {pt(...P[0])} and {pt(...P[1])}.</>, ask(rng, 'The equation:', R, [[`${h ? 'x' : 'y'} = ${nm(k)}`, 'What do the two points have in common?'], [`y = ${terms([k, 'x'])}`, 'Check it with both points.'], [`${h ? 'y' : 'x'} = ${nm(b)}`, 'What do the two points have in common?'], [`y = ${terms([1, 'x'], [k, ''])}`, 'Check it with both points.']]), [[h ? `m = {0|${b - a}} = 0` : `m = {${b - a}|0}`, h ? 'horizontal: every point has the same y' : 'not defined, so the line is vertical: every point has the same x'], [R]], true)
  },
  'Two costs': (rng) => {
    const [a, item, r, f] = rng.pick([['Bowling', 'game', rng.int(3, 7), rng.int(2, 8)], ['A photo booth', 'print', rng.int(2, 5), 5 * rng.int(1, 5)], ['A climbing gym', 'hour', rng.int(6, 12), rng.int(4, 15)], ['A go-kart track', 'lap', rng.int(2, 5), rng.int(5, 15)]] as [string, string, number, number][]), n = rng.int(2, 5), N = n + rng.int(2, 6), K = N + rng.int(3, 15), v = item[0]
    return Qn(<>{a} costs ${r * n + f} for {n} {item}s and ${r * N + f} for {N} {item}s.</>, [
      askNum(rng, `Find the cost per ${item}.`, r, [[(r * n + f) / n, 'The total includes a fixed cost.'], [r * (N - n), `Divide by the extra ${item}s.`], [f, 'That is the fixed cost.']], cash),
      ask(rng, `Write an equation for the cost C of ${v} ${item}s.`, `C = ${r}${v} + ${f}`, [[`C = ${f}${v} + ${r}` === `C = ${r}${v} + ${f}` ? `C = ${r + f}${v}` : `C = ${f}${v} + ${r}`, `The cost per ${item} multiplies ${v}.`], [`C = ${r}${v}`, 'Check it with one of the costs.'], [`C = ${r}${v} + ${r * n + f}`, 'Subtract to find the fixed cost.']]),
      askNum(rng, `Find the cost of ${K} ${item}s.`, r * K + f, [[r * K, 'Add the fixed cost.'], [(r + f) * K, 'The fixed cost is paid once.'], [r * N + f + r * n + f, 'Use your equation.']], cash),
    ], [[`m = {${r * N + f} − ${r * n + f}|${N} − ${n}} = ${r}`, `the cost of 1 more ${item}`], [`${r * n + f} = ${r}(${n}) + b, so b = ${f}`, 'the fixed cost'], [`C = ${r}${v} + ${f}`], [`C = ${r}(${K}) + ${f} = ${cash(r * K + f)}`]], (r * N + f - (r * n + f)) / (N - n) === r)
  },
  'Two distances at two times': (rng) => {
    const A = rng.pick(NAMES), car = rng.chance(0.5), v = car ? 10 * rng.int(6, 10) : rng.pick([0.5, 1, 1.5]), t1 = rng.int(1, 2), t2 = t1 + rng.int(1, 2), T = t2 + rng.int(1, 3), d = (t: number) => v * (T - t), u = car ? 'km' : 'm', s = car ? 'h' : 's'
    return Qn(car ? <>{A} drives home at a steady speed. After {t1} h a sign says {d(t1)} km to go, and after {t2} h a sign says {d(t2)} km to go.</> : <>{A} walks at a steady speed toward a motion sensor. The distance is {nm(d(t1))} m after {t1} s and {nm(d(t2))} m after {t2} s.</>, [
      askNum(rng, 'Find the speed.', v, [[d(t1) / t1 === v ? v * 2 : d(t1) / t1, 'Use the change between the two readings.'], [d(t1) - d(t2) === v ? v * 3 : d(t1) - d(t2), 'Divide by the time between the readings.'], [(d(t1) + d(t2)) / (t1 + t2), 'Subtract; don’t add.']], (x) => `${nm(x)} ${u}/${s}`),
      ask(rng, 'Write an equation for the distance d after time t.', `d = −${nm(v)}t + ${nm(v * T)}`.replace('−1t', '−t'), [[`d = ${terms([v, 't'], [v * T, ''])}`, 'The distance is getting smaller.'], [`d = ${terms([-v, 't'], [d(t1), ''])}`, `That is the distance after ${t1} ${s}, not at the start.`], [`d = ${terms([-v, 't'])}`, 'Include the distance at the start.']]),
      askNum(rng, car ? 'When does the trip end?' : 'When does the walk reach the sensor?', T, [[T - t2, 'Count from the start.'], [T + t1, 'Put d = 0 in your equation.'], [v * T, 'That is the distance at the start.']], (x) => `after ${nm(x)} ${s}`),
    ], [[`m = {${nm(d(t2))} − ${nm(d(t1))}|${t2} − ${t1}} = ${nm(-v)}`, `the speed is ${nm(v)} ${u}/${s}, getting closer`], [`b = ${nm(v * T)}`, 'put one reading into d = mt + b'], [`d = ${terms([-v, 't'], [v * T, ''])}`], [`0 = ${terms([-v, 't'], [v * T, ''])}, so t = ${T}`]], near(d(t1) - d(t2), v * (t2 - t1)))
  },
})

/* =================== 6.7 Linear systems =================== */
/** two whole-number lines that meet at a grid point */
const meet = (rng: Rng) => draw(() => { const x = rng.int(-4, 4), y = rng.int(-4, 4), a = rng.pick([1, 2, 3, -1, -2, -3]), c = rng.pick([1, 2, -1, -2, 3, -3]); return { x, y, a, b: y - a * x, c, d: y - c * x } }, (s) => s.a !== s.c && Math.abs(s.b) <= 6 && Math.abs(s.d) <= 6 && (s.x !== 0 || s.y !== 0))
const PT = (rng: Rng, words: string, x: number, y: number) => ask(rng, words, pt(x, y), [[pt(y, x) === pt(x, y) ? pt(x + 1, y) : pt(y, x), 'Write the x-value first.'], [pt(-x || 1, y), 'Check the sign of x.'], [pt(x, -y || 1), 'Check the sign of y.'], [pt(x + 1, y - 1), 'Put the point into both equations.']])
export const linearSystems = lesson('sys9', 'Linear systems by graphing', 'Linear systems', {
  'Read the point of intersection (graph)': (rng) => {
    const s = meet(rng)
    return Qn('What is the solution to the linear system shown by this graph?', PT(rng, 'The solution:', s.x, s.y), [[pt(s.x, s.y), 'the point where the lines cross is on both of them']], s.a * s.x + s.b === s.c * s.x + s.d, <Grid lines={[{ m: s.a, b: s.b }, { m: s.c, b: s.d }]} />)
  },
  'Solve by graphing': (rng) => {
    const s = meet(rng), std = rng.chance(0.5), e1 = line([s.a, 1], [s.b, 1]), e2 = std ? `${s.c < 0 ? terms([-s.c, 'x'], [1, 'y']) : terms([s.c, 'x'], [-1, 'y'])} = ${nm(s.c < 0 ? s.d : -s.d)}` : line([s.c, 1], [s.d, 1])
    const y = (x: number) => s.c * x + s.d
    return Qn(<>Solve by graphing, then check:{say('', `${e1}   and   ${e2}`)}</>, PT(rng, 'The solution:', s.x, s.y), [...(std ? [[line([s.c, 1], [s.d, 1]), 'get y alone in the second equation'] as [string, string]] : []), [pt(s.x, s.y), 'graph both lines and read where they cross'], [`${nm(s.a)}(${nm(s.x)}) + ${par(s.b)} = ${nm(s.y)} and ${nm(s.c)}(${nm(s.x)}) + ${par(s.d)} = ${nm(s.y)}`, 'check: the point fits both equations']], s.a * s.x + s.b === y(s.x))
  },
  'Is it the solution?': (rng) => {
    const s = meet(rng), f = rng.int(0, 2), P = f === 0 ? [s.x, s.y] : f === 1 ? [s.x + 1, s.y + s.a] : [s.x + 2, s.y + s.c * 2], A = ['yes: it is on both lines', 'no: it is only on the first line', 'no: it is only on the second line', 'no: it isn’t on either line']
    return Qn(<>Is {pt(P[0], P[1])} the solution to this linear system?{say('', `${line([s.a, 1], [s.b, 1])}   and   ${line([s.c, 1], [s.d, 1])}`)}</>, ask(rng, 'Is it the solution?', A[f], A.filter((_, i) => i !== f).map((w) => [w, 'Put the x-value into each equation and compare with y.'])), [[`first line: ${nm(s.a)}(${nm(P[0])}) + ${par(s.b)} = ${nm(s.a * P[0] + s.b)}`, `${f === 2 ? 'not ' : ''}${nm(P[1])}`], [`second line: ${nm(s.c)}(${nm(P[0])}) + ${par(s.d)} = ${nm(s.c * P[0] + s.d)}`, `${f === 1 ? 'not ' : ''}${nm(P[1])}`], [A[f]]], (s.a * P[0] + s.b === P[1]) === (f !== 2) && (s.c * P[0] + s.d === P[1]) === (f !== 1))
  },
  'A race with a head start (graph)': (rng) => {
    const [A, B] = people(rng, 2), [v, w, t] = draw(() => [rng.int(3, 9), rng.int(2, 8), 10 * rng.int(2, 5)], ([a, b]) => a > b && a - b <= 3), h = (v - w) * t, D = v * t
    return Qn(<>{A} and {B} race. {B} gets a head start. The graph shows their distances: {A}, d = {v}t, and {B}, d = {w}t + {h}.</>, [
      askNum(rng, `How big is ${B}’s head start?`, h, [[D, 'That is where they meet.'], [t, 'That is a time.'], [0, `${A} starts at 0.`]], (x) => `${nm(x)} m`),
      ask(rng, 'Find the speed of each runner.', `${A}: ${v} m/s, ${B}: ${w} m/s`, [[`${A}: ${w} m/s, ${B}: ${v} m/s`, 'The faster runner has the steeper line.'], [`${A}: ${v} m/s, ${B}: ${w + h} m/s`, 'The head start isn’t part of the speed.'], [`${A}: ${t} m/s, ${B}: ${t} m/s`, 'The speed is the slope.']]),
      ask(rng, 'What does the point of intersection mean?', `after ${t} s, both are ${D} m from the start`, [[`after ${D} s, both are ${t} m from the start`, 'Time is on the horizontal axis.'], [`${B} wins the race`, `${A} passes ${B} there.`], [`${A} starts running after ${t} s`, 'Both start at time 0.']]),
      ask(rng, `Who wins a race of ${D + 10 * v} m?`, A, [[B, `${A} is ahead after the lines cross.`], ['it is a tie', `They tie only at ${D} m.`]]),
    ], [[`${h} m`, `${B}’s distance at time 0`], [`${A}: ${v} m/s, ${B}: ${w} m/s`, 'the slopes'], [`${v}t = ${w}t + ${h}, so t = ${t} and d = ${D}`, `after ${t} s, both are ${D} m from the start`], [A, `past ${D} m, ${A} is ahead`]], v * t === w * t + h,
    <Real x="Time (s)" y="Distance (m)" xs={t * 1.5} ys={D * 1.5} room={1}>{(p) => <>{seg(p, [0, 0], [t * 1.6, v * t * 1.6])}{seg(p, [0, h], [t * 1.6, w * t * 1.6 + h], 'side-a')}{dots(p, [[t, D]])}<Tag p={p} x={t * 1.42} y={v * t * 1.42} s={A} side="left" up /><Tag p={p} x={t * 1.3} y={w * t * 1.3 + h} s={B} /></>}</Real>)
  },
  'When are the costs equal?': (rng) => {
    const [r1, r2, t] = draw(() => [rng.int(2, 9), rng.int(3, 15), rng.int(3, 12)], ([a, b]) => b > a), f2 = 5 * rng.int(0, 5), f1 = f2 + (r2 - r1) * t, C = r1 * t + f1, eq = (r: number, f: number) => `C = ${r}n${f ? ` + ${f}` : ''}`
    return Qn(<>One gym costs ${f1} to join plus ${r1} per visit. Another costs {f2 ? `$${f2} to join plus ` : ''}${r2} per visit{f2 ? '' : ', with nothing to join'}.</>, [
      ask(rng, 'Write an equation for each cost.', `${eq(r1, f1)} and ${eq(r2, f2)}`, [[`C = ${f1}n + ${r1} and ${f2 ? `C = ${f2}n + ${r2}` : `C = ${r2}`}`, 'The cost per visit multiplies n.'], [`C = ${r1}n and C = ${r2}n`, 'Include the cost to join.'], [`${eq(r2, f1)} and ${eq(r1, f2)}`, 'Match each cost to its gym.']]),
      ask(rng, 'For how many visits are the costs equal, and what is that cost?', `${t} visits, $${C}`, [[`${C} visits, $${t}`, 'Visits are on the horizontal axis.'], [`${t + 1} visits, $${C + r1}`, 'Check both equations.'], [`${t} visits, $${C - f1}`, 'Include the cost to join.']]),
    ], [[`${eq(r1, f1)} and ${eq(r2, f2)}`], [`${r1}n + ${f1} = ${r2}n${f2 ? ` + ${f2}` : ''}, so n = ${t}`, 'where the two lines cross'], [`C = ${r1}(${t}) + ${f1} = $${C}`]], r2 * t + f2 === C)
  },
})

export const lineKinds9 = [slopeIntercept, standardForm, intercepts, parallelPerpendicular, slopePoint, twoPoints, linearSystems]
