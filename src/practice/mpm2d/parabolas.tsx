/* oxlint-disable react/only-export-components -- question data file */
import { gcd } from '../../lib/math'
import type { Rng } from '../../lib/rng'
import { nm } from '../fmt'
import { ask, askNum, at, co, Curve, Eqn, fac, lin, near, nz, par, poly, prob, pt, q, Table, terms, test, tx, vertexForm } from '../kit'
import type { Kind, Problem } from '../types'

/* Grade 10 (MPM2D): solving by factoring, parabola graphs and their equations, second differences, and quadratic
   problems beyond projectiles. */

const roots = (a: string, b: string) => (a === b ? `x = ${a}` : `x = ${a} or x = ${b}`)

/** (px − r) with zero r/p */
const lf = (p: number, r: number) => `(${lin(p, -r)})`

/* =================== Solve by factoring =================== */
function facsolve2(rng: Rng): Problem {
  const mode = rng.pick(['simple', 'simple', 'lead', 'common', 'rearranged'] as const)
  if (mode === 'common') {
    const a = rng.pick([1, 2, 3, 4, 5]), r = nz(rng, -7, 7), b = -a * r
    return prob(<>Solve by factoring:<Eqn s={`${poly([a, b, 0])} = 0`} /></>, [ask(rng, 'The solution:', roots('0', nm(r)), [
      [`x = ${nm(r)}`, 'Don’t divide by x: that loses the root x = 0.'], [roots('0', nm(-r)), 'Set the bracket equal to 0 and solve: the sign changes.'], [roots(nm(a === 1 ? 1 : a), nm(r)), 'The factor in front is ' + (a === 1 ? 'x' : `${a}x`) + ': it is zero when x = 0.'], [roots('0', nm(r + (r === -1 ? 2 : 1))), 'Substitute your answer to check it.'],
    ])], [[`${co(a)}x${fac(r)} = 0`, 'take out the common factor'], [`${a === 1 ? 'x' : `${a}x`} = 0 or ${lin(1, -r)} = 0`, 'a product is 0 only when one of its factors is 0'], [roots('0', nm(r))]], test(at([a, b, 0], r) === 0, 'root wrong'))
  }
  if (mode === 'lead') {
    const p = rng.pick([2, 3, 5]), s = nz(rng, -5, 5)
    let r = nz(rng, -7, 7)
    while (gcd(p, r) > 1) r = nz(rng, -7, 7)
    const c = [p, -p * s - r, r * s]
    if (c[1] === 0) return facsolve2(rng)
    const A = q(r, p), B = nm(s)
    return prob(<>Solve by factoring:<Eqn s={`${poly(c)} = 0`} /></>, [ask(rng, 'The solution:', roots(A, B), [
      [roots(q(-r, p), nm(-s)), 'Set each bracket equal to 0 and solve: the signs change.'], [roots(nm(r), B), `Divide by ${p} when you solve ${lin(p, -r)} = 0.`], [roots(q(p, r), B), 'Solve the first bracket for x: divide by the coefficient of x.'], [roots(q(-r, p), B), 'Check the sign of the first root.'],
    ])], [[`${lf(p, r)}${fac(s)} = 0`, `split the middle term with two numbers that multiply to ${nm(c[0] * c[2])} and add to ${nm(c[1])}`], [`${lin(p, -r)} = 0 or ${lin(1, -s)} = 0`, 'a product is 0 only when one of its factors is 0'], [roots(A, B)]], test(near(at(c, r / p), 0) && at(c, s) === 0, 'roots wrong'))
  }
  const r = nz(rng, -8, 8), s = nz(rng, -8, 8), b = -(r + s), c = r * s
  if (b === 0) return facsolve2(rng)
  const [lo, hi] = [Math.min(r, s), Math.max(r, s)]
  const right = roots(nm(lo), nm(hi))
  const shown = mode === 'simple' ? `${poly([1, b, c])} = 0` : rng.chance(0.5) ? `x² = ${poly([-b, -c])}` : `${poly([1, b, 0])} = ${nm(-c)}`
  return prob(<>Solve by factoring:<Eqn s={shown} /></>, [ask(rng, 'The solution:', right, [
    [roots(nm(-hi), nm(-lo)), 'Set each bracket equal to 0 and solve: the signs change.'], [roots(nm(-lo), nm(hi)), 'Check one of the signs by substituting.'], [roots(nm(lo), nm(-hi)), 'Check one of the signs by substituting.'], [roots(nm(Math.min(b, c)), nm(Math.max(b, c))), 'The coefficients aren’t the roots: factor first.'],
  ])], [
    ...(mode === 'rearranged' ? [[`${poly([1, b, c])} = 0`, 'move everything to one side first'] as [string, string]] : []),
    [`${fac(r)}${fac(s)} = 0`, `two numbers that multiply to ${nm(c)} and add to ${nm(b)}: ${nm(-r)} and ${nm(-s)}`],
    [`${lin(1, -r)} = 0 or ${lin(1, -s)} = 0`, 'a product is 0 only when one of its factors is 0'], [right],
  ], test(at([1, b, c], r) === 0 && at([1, b, c], s) === 0, 'roots wrong'))
}

/* =================== Common factoring and grouping =================== */
function comfac2(rng: Rng): Problem {
  if (rng.chance(0.55)) {
    const g = rng.pick([2, 3, 4, 5, 6]), a = rng.pick([1, 2, 3, 5]), xy = rng.chance(0.5)
    let b = nz(rng, -7, 7)
    while (gcd(a, b) > 1) b = nz(rng, -7, 7)
    const V = xy ? 'xy' : 'x', inside = xy ? terms([a, 'x'], [b, 'y']) : terms([a, 'x'], [b, ''])
    const shown = xy ? terms([g * a, 'x²y'], [g * b, 'xy²']) : poly([g * a, g * b, 0])
    return prob(<>Factor fully:<Eqn s={shown} /></>, [ask(rng, 'Fully factored:', `${g}${V}(${inside})`, [
      [`${g}(${xy ? terms([a, 'x²y'], [b, 'xy²']) : poly([a, b, 0])})`, `${V} is a common factor too.`],
      [`${V}(${xy ? terms([g * a, 'x'], [g * b, 'y']) : lin(g * a, g * b)})`, `${g} is a common factor too.`],
      [`${g}${V}(${xy ? terms([a, 'x'], [-b, 'y']) : lin(a, -b)})`, 'Expand to check the signs.'],
      [`${g}${V}(${xy ? terms([a, 'x'], [g * b, 'y']) : lin(a, g * b)})`, `Divide every term by ${g}.`],
    ])], [[`GCF = ${g}${V}`, 'the largest number and the lowest power of each letter in every term'], [`${g}${V}(${inside})`, 'divide each term by the GCF; expand to check']])
  }
  // px − py + ax − ay style grouping
  const m = rng.pick([2, 3, 4, 5]), s = rng.pick([1, -1]), v = rng.pick(['a', 'b', 'k'])
  const o = s > 0 ? '+' : '−'
  const shown = `${terms([m, 'x'], [s * m, 'y'])} + ${v}x ${o} ${v}y`
  return prob(<>Factor by grouping:<Eqn s={shown} /></>, [ask(rng, 'Fully factored:', `(x ${o} y)(${m} + ${v})`, [
    [`${m}(x ${o} y) + ${v}(x ${o} y)`, 'Not finished: (x ' + o + ' y) is still a common factor.'], [`(x ${s > 0 ? '−' : '+'} y)(${m} + ${v})`, 'Expand to check the signs.'],
    [`(x ${o} y)(${m} − ${v})`, 'Expand to check the signs.'], [`${m}${v}(x ${o} y)`, 'The two factors in front are added, not multiplied.'],
  ])], [[`${m}(x ${o} y) + ${v}(x ${o} y)`, 'take a common factor out of each pair of terms'], [`(x ${o} y)(${m} + ${v})`, `(x ${o} y) is common to both, so take it out`]])
}

/* =================== Parabola graphs =================== */
type Para = { a: number; h: number; k: number }
const pf = ({ a, h, k }: Para) => (x: number) => a * (x - h) ** 2 + k
const PGraph = ({ p, dots }: { p: Para; dots: [number, number][] }) => <Curve x={[-8, 8]} y={[-9, 9]} box={19} f={pf(p)} dots={dots} />
function pargraph2(rng: Rng): Problem {
  // zeros at h ± w, so every feature lands on the grid
  const a = rng.pick([1, -1, 1, -1, 2, -2, 0.5, -0.5]), w = Math.abs(a) === 0.5 ? 2 : Math.abs(a) === 2 ? rng.pick([1, 2]) : rng.pick([1, 2, 3]), h = rng.int(-4, 4)
  const p = { a, h, k: -a * w * w }, y0 = pf(p)(0)
  const up = a > 0, what = rng.pick(['axis', 'vertex', 'zeros', 'yint', 'opt'] as const)
  if ((what === 'yint' && (Math.abs(y0) > 8 || y0 === p.k)) || h === 0 && what === 'axis') return pargraph2(rng)
  const Z = (l: number, r: number) => `${nm(l)} and ${nm(r)}`
  const [ques, right, wrong]: [string, string, [string, string][]] = {
    axis: ['What is the equation of the axis of symmetry?', `x = ${nm(h)}`, [[`y = ${nm(h)}`, 'The axis is a vertical line: x = …'], [`x = ${nm(p.k)}`, 'Use the x-coordinate of the vertex.'], [`y = ${nm(p.k)}`, 'That is the horizontal line through the vertex.'], [`x = ${nm(-h)}`, 'Check the sign.'], [`x = ${nm(h - w)}`, 'That is a zero.']]],
    vertex: ['What are the coordinates of the vertex?', pt(h, p.k), [[pt(p.k, h), 'The x-coordinate comes first.'], [pt(h, -p.k), 'Check the sign of y.'], [pt(-h, p.k), 'Check the sign of x.'], [pt(0, y0), 'That is the y-intercept.'], [pt(h + 1, p.k), 'Read the lowest or highest point again.'], [pt(h, 0), 'That is on the x-axis.']]],
    zeros: ['What are the zeros?', Z(h - w, h + w), [[Z(-h - w, -h + w), 'Check the signs on the x-axis.'], [Z(h - w, h + w + 1), 'Read where the graph crosses the x-axis.'], [`${nm(h)} and ${nm(p.k)}`, 'Those are the coordinates of the vertex.'], [Z(h - w - 1, h + w), 'Read where the graph crosses the x-axis.'], [Z(h - w - 1, h + w + 1), 'Read where the graph crosses the x-axis.']]],
    yint: ['What is the y-intercept?', nm(y0), [[nm(p.k), 'That is the y-coordinate of the vertex.'], [nm(-y0), 'Check the sign.'], [nm(h - w), 'That is an x-intercept.'], [nm(y0 + 1), 'Read where the graph crosses the y-axis.'], [nm(y0 - 1), 'Read where the graph crosses the y-axis.']]],
    opt: ['State the maximum or minimum value.', `${up ? 'minimum' : 'maximum'}: ${nm(p.k)}`, [[`${up ? 'maximum' : 'minimum'}: ${nm(p.k)}`, 'Opening up gives a lowest point; opening down gives a highest point.'], [`${up ? 'minimum' : 'maximum'}: ${nm(h)}`, 'The value is the y-coordinate of the vertex.'], [`${up ? 'maximum' : 'minimum'}: ${nm(h)}`, 'The value is the y-coordinate of the vertex.'], [`${up ? 'minimum' : 'maximum'}: ${nm(-p.k)}`, 'Check the sign.'], [`${up ? 'maximum' : 'minimum'}: ${nm(-p.k)}`, 'Check the sign.']]],
  }[what] as [string, string, [string, string][]]
  return prob(<>{ques}</>, [ask(rng, 'Choose one:', right, wrong)], [
    [`vertex ${pt(h, p.k)}, axis of symmetry x = ${nm(h)}`, 'the axis passes through the vertex, halfway between the zeros'],
    [`zeros: ${Z(h - w, h + w)}; y-intercept: ${nm(y0)}`, 'where the graph crosses the axes'],
    [`it opens ${up ? 'up, so it has a minimum' : 'down, so it has a maximum'}: ${nm(p.k)}`],
  ], test(near(pf(p)(h - w), 0) && near(pf(p)(h + w), 0), 'zeros wrong'), { visual: (done) => <PGraph p={p} dots={done ? [[h, p.k], [h - w, 0], [h + w, 0]] : []} /> })
}
function pareq2(rng: Rng): Problem {
  const a = rng.pick([1, -1, 2, -2, 3, 0.5, -0.5]), h = nz(rng, -4, 4), k = rng.int(-6, 6), p = { a, h, k }
  const x1 = h + (Math.abs(a) === 0.5 ? 2 : 1), y1 = pf(p)(x1)
  const E = (A: number, H: number, K: number) => `y = ${vertexForm(A, H, K)}`
  const graph = rng.chance(0.6)
  const steps = [ask(rng, 'The equation:', E(a, h, k), [[E(a, -h, k), 'In y = a(x − h)² + k the sign of h flips.'], [E(-a, h, k), 'Does it open up or down?'], [E(Math.abs(a) === 1 ? 2 * a : Math.sign(a), h, k), 'Use the second point to find a.'], [E(a, k || 1, h), 'The vertex is (h, k): x first.']])]
  const sol: [string, string?][] = [
    [`y = a${h === 0 ? 'x' : `(${lin(1, -h)})`}²${k ? ` ${k < 0 ? '−' : '+'} ${Math.abs(k)}` : ''}`, `the vertex is ${pt(h, k)}`],
    [`${nm(y1)} = a(${nm(x1)} − ${par(h)})² + ${par(k)}, so a = ${nm(a)}`, `substitute another point, ${pt(x1, y1)}`], [E(a, h, k)],
  ]
  const ok = test(near(a * (x1 - h) ** 2 + k, y1), 'point not on parabola')
  if (graph) return prob('Find the equation of this parabola.', steps, sol, ok, { visual: () => <PGraph p={p} dots={[[h, k], [x1, y1]]} /> })
  return prob(<>A parabola has its vertex at {pt(h, k)} and passes through {pt(x1, y1)}. Find its equation.</>, steps, sol, ok)
}
function partrans2(rng: Rng): Problem {
  const a = rng.pick([2, 3, -1, -2, -3, 0.5, -0.5, 1]), h = nz(rng, -6, 6), k = nz(rng, -8, 8)
  const S = (A: number, H: number, K: number) => [
    A < 0 ? 'reflect in the x-axis' : '', Math.abs(A) > 1 ? `stretch vertically by a factor of ${Math.abs(A)}` : Math.abs(A) < 1 ? 'compress vertically by a factor of {1|2}' : '',
    `move ${H > 0 ? 'right' : 'left'} ${Math.abs(H)}`, `move ${K > 0 ? 'up' : 'down'} ${Math.abs(K)}`].filter(Boolean).join(', ')
  const E = (A: number, H: number, K: number) => `y = ${vertexForm(A, H, K)}`
  if (rng.chance(0.5)) return prob(<>Describe how the graph of y = x² is transformed to give<Eqn s={E(a, h, k)} /></>, [ask(rng, 'The transformations:', S(a, h, k), [
    [S(a, -h, k), 'The sign inside the bracket is opposite: x − 3 moves right 3.'], [S(-a, h, k), 'A negative a reflects in the x-axis.'], [S(a, h, -k), 'k moves the graph up when positive, down when negative.'], [S(a, -h, -k), 'Check both moves.'],
  ])], [[S(a, h, k), 'a: stretch, compression or reflection; h: left or right; k: up or down'], [`vertex ${pt(h, k)}`, 'the vertex of y = x² starts at (0, 0)']])
  return prob(<>The graph of y = x² is changed in this order: {tx(S(a, h, k))}. What is the equation of the new graph?</>, [ask(rng, 'The equation:', E(a, h, k), [
    [E(a, -h, k), 'Moving right by h gives (x − h).'], [E(-a, h, k), 'A reflection in the x-axis makes a negative.'], [E(a, h, -k), 'Up is + k, down is − k.'], [E(a, k, h), 'Left and right goes inside the bracket; up and down goes outside.'],
  ])], [[`a = ${nm(a)}, h = ${nm(h)}, k = ${nm(k)}`, 'stretch and reflection → a; left or right → h; up or down → k'], [E(a, h, k), 'y = a(x − h)² + k']])
}
function zeros2(rng: Rng): Problem {
  const a = rng.pick([1, 2, -1, -2, 3, -3]), h = rng.int(-4, 4), w = rng.int(1, 4), r = h - w, s = h + w, k = -a * w * w
  const eq = `y = ${co(a)}${fac(r)}${fac(s)}`
  return prob(<>Find the vertex of the parabola<Eqn s={eq} /></>, [ask(rng, 'The vertex:', pt(h, k), [
    [pt(-h, a * (-h - r) * (-h - s)), 'The zeros are where each bracket is 0: the signs flip.'], [pt(h, -k), 'Substitute carefully and check the sign.'], [pt(h, a * r * s === k ? k + a : a * r * s), 'Substitute the axis value into the equation, not x = 0.'], [pt(r + s === h ? h + 1 : r + s, k), 'Halfway between the zeros: add them and divide by 2.'],
  ])], [[`zeros: ${nm(r)} and ${nm(s)}`, 'a product is 0 when one of its factors is 0'], [`x = {${nm(r)} + ${par(s)}|2} = ${nm(h)}`, 'the axis of symmetry is halfway between the zeros'], [`y = ${a === 1 ? '' : nm(a)}(${nm(h - r)})(${nm(h - s)}) = ${nm(k)}`, 'substitute back'], [`vertex ${pt(h, k)}`]], test(near(a * (h - r) * (h - s), k), 'vertex wrong'))
}
function csqa2(rng: Rng): Problem {
  const a = rng.pick([2, 3, 4, 5, -1, -2, -3]), h = nz(rng, -5, 5), k = rng.int(-12, 12), b = -2 * a * h, c = a * h * h + k
  const E = (A: number, H: number, K: number) => `y = ${vertexForm(A, H, K)}`
  return prob(<>Write in vertex form by completing the square:<Eqn s={`y = ${poly([a, b, c])}`} /></>, [ask(rng, 'Vertex form:', E(a, h, k), [
    [E(a, h, c - h * h), `The ${h * h} you take out of the bracket gets multiplied by ${nm(a)}.`], [E(a, -h, k), 'Half the x-coefficient inside the bracket, with its sign.'], [E(a, 2 * h, k), 'Use HALF of the x-coefficient.'], [E(a, h, c + a * h * h), 'What you add inside the bracket must be subtracted outside.'],
  ])], [
    [`y = ${co(a)}(${poly([1, b / a, 0])})${c ? ` ${c < 0 ? '−' : '+'} ${Math.abs(c)}` : ''}`, `factor ${nm(a)} out of the x² and x terms`],
    [`y = ${co(a)}(${poly([1, b / a, 0])} + ${h * h} − ${h * h})${c ? ` ${c < 0 ? '−' : '+'} ${Math.abs(c)}` : ''}`, `half of ${nm(b / a)}, squared, is ${h * h}`],
    [`y = ${co(a)}(${lin(1, -h)})² ${a > 0 ? '−' : '+'} ${Math.abs(a) * h * h}${c ? ` ${c < 0 ? '−' : '+'} ${Math.abs(c)}` : ''}`, `−${h * h} leaves the bracket multiplied by ${nm(a)}`], [E(a, h, k)],
  ], test([0, 1, 2].every((x) => at([a, b, c], x) === a * (x - h) ** 2 + k), 'forms differ'))
}

/* =================== Second differences =================== */
function secdiff2(rng: Rng): Problem {
  const xs = [0, 1, 2, 3, 4], kind = rng.pick(['linear', 'quadratic', 'quadratic', 'neither'] as const)
  const a = nz(rng, -3, 3), b = nz(rng, -5, 5), c = rng.int(-5, 5), base = rng.pick([2, 3])
  const f = (x: number) => (kind === 'linear' ? b * x + c : kind === 'quadratic' ? a * x * x + b * x + c : c + base ** x)
  const ys = xs.map(f), d1 = ys.slice(1).map((y, i) => y - ys[i]), d2 = d1.slice(1).map((y, i) => y - d1[i])
  const T = <Table rows={[['x', xs.map((x) => nm(x))], ['y', ys.map((y) => nm(y))]]} />
  const lines: [string, string?][] = [[`first differences: ${d1.map((x) => nm(x)).join(', ')}`, kind === 'linear' ? 'all equal' : 'not equal, so it isn’t linear'], ...(kind === 'linear' ? [] : [[`second differences: ${d2.map((x) => nm(x)).join(', ')}`, kind === 'quadratic' ? 'all equal' : 'not equal, so it isn’t quadratic'] as [string, string]])]
  if (kind === 'quadratic' && rng.chance(0.4)) return prob(<>The table fits y = ax² + bx + c. Find a.{T}</>, [askNum(rng, 'a =', a, [[2 * a, 'The second difference is 2a.'], [d1[0], 'That is the first first-difference.'], [-a, 'Check the sign.'], [4 * a, 'The second difference is 2a, so divide it by 2.']])], [...lines, [`2a = ${nm(2 * a)}, so a = ${nm(a)}`, 'when x goes up by 1, the constant second difference is 2a']], test(d2.every((d) => d === 2 * a), 'second difference wrong'))
  return prob(<>Is this relation linear, quadratic, or neither?{T}</>, [ask(rng, 'The relation is', kind, ['linear', 'quadratic', 'neither'].filter((w) => w !== kind).map((w) => [w, 'Constant first differences: linear. Constant second differences: quadratic.']))], [...lines, [`the relation is ${kind}`]], () => {
    const real = d1.every((d) => d === d1[0]) ? 'linear' : d2.every((d) => d === d2[0]) ? 'quadratic' : 'neither'
    return real === kind ? null : 'type wrong'
  })
}

/* =================== Problems =================== */
function above2(rng: Rng): Problem {
  const r = rng.int(1, 3), s = r + rng.int(1, 4), start = rng.pick([0, 1, 2, 3, 5]), H = start + 5 * r * s, b = 5 * (r + s)
  const f = (t: number) => -5 * t * t + b * t + start
  const dur = rng.chance(0.5)
  const intro = <>A ball’s height in metres after t seconds is h = {poly([-5, b, start], 't')}. </>
  const sol: [string, string?][] = [[`${poly([-5, b, start], 't')} = ${H}`, 'find when the height is exactly that much'], [`${poly([-5, b, start - H], 't')} = 0`, 'move everything to one side'], [`−5(t − ${r})(t − ${s}) = 0`, 'take out −5, then factor'], [`t = ${r} or t = ${s}`, `it is above ${H} m between these times, because the parabola opens down`]]
  const ok = test(f(r) === H && f(s) === H, 'times wrong')
  if (dur) return prob(<>{intro}For how many seconds is the ball higher than {H} m?</>, [askNum(rng, 'Time above that height:', s - r, [[s, 'That is when it comes back down to that height. Subtract the two times.'], [r + s, 'Subtract the two times; don’t add them.'], [r, 'That is when it first reaches that height.'], [s - r + 0.5, 'Solve for both times, then subtract.']], (x) => `${nm(x)} s`)], [...sol, [`${s} − ${r} = ${s - r} s`]], ok)
  return prob(<>{intro}During what times is the ball higher than {H} m?</>, [ask(rng, 'The ball is higher when', `${r} < t < ${s}`, [[`t < ${r} or t > ${s}`, 'That is when it is lower. The parabola opens down.'], [`0 < t < ${s}`, 'It needs time to climb that high.'], [`t > ${r}`, 'It comes back down again.'], [`0 < t < ${r}`, 'That is while it is still climbing up to that height.']])], [...sol, [`${r} < t < ${s}`]], ok)
}
function quadwp2(rng: Rng): Problem {
  const mode = rng.pick(['rect', 'consec', 'border', 'triangle'] as const)
  if (mode === 'rect') {
    const w = rng.int(4, 15), d = rng.int(1, 9), A = w * (w + d)
    return prob(<>A rectangle is {d} m longer than it is wide. Its area is {A} m². Find its width.</>, [askNum(rng, 'Width:', w, [[w + d, 'That is the length.'], [A / d, 'Set up w(w + ' + d + ') = area.'], [w - 1, 'Substitute to check the area.'], [w + d + 1, 'Substitute to check the area.']], (x) => `${nm(x)} m`)], [
      [`w(w + ${d}) = ${A}`, 'area = width × length'], [`${poly([1, d, -A], 'w')} = 0`], [`(w − ${w})(w + ${w + d}) = 0`], [`w = ${w} m`, `reject w = −${w + d}: a width can’t be negative`]], test(w * w + d * w - A === 0, 'width wrong'))
  }
  if (mode === 'consec') {
    const n = rng.int(3, 20), even = rng.chance(0.5), st = even ? 2 : 1, m = even ? 2 * Math.ceil(n / 2) : n, P = m * (m + st)
    const word = even ? 'consecutive even' : 'consecutive'
    return prob(<>The product of two positive {word} integers is {P}. Find the smaller one.</>, [askNum(rng, 'The smaller integer:', m, [[m + st, 'That is the larger one.'], [m - st, 'Multiply to check.'], [P / 2, 'Set up n(n + ' + st + ') = the product.'], [m + 2 * st, 'Multiply to check.']])], [
      [`n(n + ${st}) = ${P}`, `let the integers be n and n + ${st}`], [`${poly([1, st, -P], 'n')} = 0`], [`(n − ${m})(n + ${m + st}) = 0`], [`n = ${m}`, 'reject the negative root: the integers are positive']])
  }
  if (mode === 'border') {
    const L = rng.pick([8, 10, 12, 15, 20]), W = rng.pick([5, 6, 8, 9, 10]), x = rng.int(1, 4), A = (L + 2 * x) * (W + 2 * x)
    if (L === W) return quadwp2(rng)
    return prob(<>A garden measures {L} m by {W} m. A path of the same width goes all the way around it. The garden and path together cover {A} m². How wide is the path?</>, [askNum(rng, 'Path width:', x, [[2 * x, 'The path is on both sides: each dimension grows by 2x.'], [x + 1, 'Substitute to check the total area.'], [x + 0.5, 'Substitute to check the total area.'], [x / 2, 'Each dimension grows by 2x.']], (v) => `${nm(v)} m`)], [
      [`(${L} + 2x)(${W} + 2x) = ${A}`, 'the path adds x at each end'], [`${poly([4, 2 * (L + W), L * W - A])} = 0`, 'expand and move everything to one side'], [`4(x − ${x})(x + ${nm((L + W) / 2 + x)}) = 0`], [`x = ${x} m`, 'a width can’t be negative']], test(near(at([4, 2 * (L + W), L * W - A], x), 0) && near(at([4, 2 * (L + W), L * W - A], -(L + W) / 2 - x), 0), 'path wrong'))
  }
  const [s, l, h] = rng.pick([[6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [7, 24, 25], [12, 16, 20], [3, 4, 5]])
  const d = l - s, e = h - s
  return prob(<>In a right triangle, one leg is {d} cm longer than the other, and the hypotenuse is {e} cm longer than the shorter leg. Find the shorter leg.</>, [askNum(rng, 'Shorter leg:', s, [[l, 'That is the longer leg.'], [h, 'That is the hypotenuse.'], [s + 1, 'Check with a² + b² = c².'], [s - 1, 'Check with a² + b² = c².']], (v) => `${nm(v)} cm`)], [
    [`x² + (x + ${d})² = (x + ${e})²`, 'Pythagoras, with x for the shorter leg'], [`${poly([1, 2 * d - 2 * e, d * d - e * e])} = 0`, 'expand and collect like terms'], [`x = ${s} cm`, 'reject the negative root']], test(at([1, 2 * d - 2 * e, d * d - e * e], s) === 0, 'leg wrong'))
}
/* =================== Zero and negative exponents (y = 2ˣ) =================== */
function negexp2(rng: Rng): Problem {
  const b = rng.pick([2, 3, 4, 5, 10, -2, -3]), n = rng.pick([0, 1, 2, 2, 3]), fr = rng.chance(0.25) && n > 0 && b > 1, d = b + 1
  const B = b < 0 ? `(${nm(b)})` : `${b}`, e = ['⁰', '⁻¹', '⁻²', '⁻³'][n], up = ['⁰', '', '²', '³'][n]
  if (fr) return prob(<>Evaluate as a fraction or whole number:<Eqn s={`⟨{${b}|${d}}⟩${e}`} /></>, [ask(rng, 'The value:', q(d ** n, b ** n), [[q(-(b ** n), d ** n), 'A negative exponent doesn’t make the answer negative.'], [q(b ** n, d ** n), 'A negative exponent flips the fraction.'], [q(-(d ** n), b ** n), 'The answer stays positive.'], [q(d * n, b * n + 1), 'Raise the top and the bottom to the power.']])], [[`⟨{${b}|${d}}⟩${e} = ⟨{${d}|${b}}⟩${up}`, 'a negative exponent means the reciprocal'], [`= ${q(d ** n, b ** n)}`]])
  const v = b ** n
  return prob(<>Evaluate as a fraction or whole number:<Eqn s={`${B}${e}`} /></>, [ask(rng, 'The value:', n === 0 ? '1' : q(1, v), [...(n === 0 ? [['0', 'Divide a power by itself: the exponents subtract to 0 and the answer is 1.'], [nm(b), 'That is the exponent 1.'], ['not defined', 'Any number except 0 to the exponent 0 is 1.']] : [[nm(-v), 'A negative exponent doesn’t make the answer negative.'], [q(-1, v), 'Take the reciprocal; the exponent’s sign doesn’t change the sign of the answer.'], [nm(-b * n), 'An exponent is not multiplication.'], [nm(v), 'A negative exponent means the reciprocal.']]) as [string, string][]])], n === 0 ? [[`${B}⁰ = {${B}³|${B}³} = 1`, 'subtract exponents: 3 − 3 = 0, and a number divided by itself is 1']] : [[`${B}${e} = {1|${B}${up}}`, 'each step down in the exponent divides by the base'], [`= ${q(1, v)}`]])
}

export const parabolaKinds10: Kind[] = [
  { id: 'comfac2', label: 'Common factors & grouping', group: 'Quadratics', make: comfac2 },
  { id: 'facsolve2', label: 'Solve by factoring', group: 'Quadratics', make: facsolve2 },
  { id: 'csqa2', label: 'Completing the square (a ≠ 1)', group: 'Quadratics', make: csqa2 },
  { id: 'pargraph2', label: 'Read a parabola', group: 'Quadratics', make: pargraph2 },
  { id: 'zeros2', label: 'Vertex from factored form', group: 'Quadratics', make: zeros2 },
  { id: 'pareq2', label: 'Equation of a parabola', group: 'Quadratics', make: pareq2 },
  { id: 'partrans2', label: 'Transformations of y = x²', group: 'Quadratics', make: partrans2 },
  { id: 'secdiff2', label: 'First & second differences', group: 'Quadratics', make: secdiff2 },
  { id: 'negexp2', label: 'Zero & negative exponents', group: 'Quadratics', make: negexp2 },
  { id: 'above2', label: 'Above a given height', group: 'Quadratics', make: above2 },
  { id: 'quadwp2', label: 'Area, numbers & triangles', group: 'Quadratics', make: quadwp2 },
]
