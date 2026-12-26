/* oxlint-disable react/only-export-components -- question data file */
import type { Rng } from '../../lib/rng'
import { fact, niceStep } from '../../lib/math'
import { nm } from '../fmt'
import { ask, askNum, at, co, Curve, Eqn, fac, fromZeros, lin, near, nz, par, poly, prob, q, solvePos, Table, test, times } from '../kit'
import type { Kind, Problem } from '../types'

/* MHF4U: factoring and solving cubics and quartics, division, finding k, finite differences, inequalities that need
   factoring, graphs of polynomial and rational functions, and rational equations and inequalities. */

const list = (xs: number[]) => {
  const s = [...new Set(xs)].sort((a, b) => a - b).map((v) => nm(v))
  return s.length < 2 ? `x = ${s[0]}` : `x = ${s.slice(0, -1).join(', ')} or ${s[s.length - 1]}`
}
/** distinct zeros, smallest first */
const distinct = (rng: Rng, n: number, lo = -5, hi = 5, zero = false) => {
  const out: number[] = []
  while (out.length < n) { const r = zero ? rng.int(lo, hi) : nz(rng, lo, hi); if (!out.includes(r)) out.push(r) }
  return out.sort((a, b) => a - b)
}
/** a product of factors, repeated zeros as a power: 2(x + 1)²(x − 3) */
const prod = (a: number, zs: number[]) => {
  const u = [...new Set(zs)].sort((x, y) => (x === 0 ? -1 : y === 0 ? 1 : x - y))
  return co(a) + u.map((r) => fac(r, zs.filter((z) => z === r).length)).join('')
}

/* =================== Factor and solve =================== */
/** a polynomial with a story for how it factors */
function build(rng: Rng) {
  const mode = rng.pick(['cubic', 'cubic', 'biquad', 'group', 'quad', 'double', 'quartic'] as const)
  if (mode === 'biquad') {
    const [a, b] = rng.pick([[1, 2], [1, 3], [2, 3], [1, 4], [2, 4], [3, 4], [1, 5], [2, 5]])
    return { a: 1, zs: [-b, -a, a, b], extra: null as number[] | null, how: [`(x² − ${a * a})(x² − ${b * b})`, 'let u = x²: it is a trinomial in u; then each bracket is a difference of squares'] as [string, string] }
  }
  if (mode === 'group') {
    const k = rng.int(1, 5), r = nz(rng, -5, 5)
    if (Math.abs(r) === k) return build(rng)
    return { a: 1, zs: [-k, k, r], extra: null, how: [`x²${fac(r)} − ${k * k}${fac(r)} = (x² − ${k * k})${fac(r)}`, 'group the terms in pairs and take out the common factor'] as [string, string] }
  }
  if (mode === 'quad') {
    const r = nz(rng, -4, 4), b = rng.int(-3, 3), c = rng.int(1, 6)
    if (b * b - 4 * c >= 0) return build(rng)
    return { a: 1, zs: [r], extra: [1, b, c], how: [`P(${nm(r)}) = 0, so P(x) = ${fac(r)}(${poly([1, b, c])})`, `divide by ${fac(r)}; the quadratic has b² − 4ac = ${nm(b * b - 4 * c)}, so it doesn’t factor`] as [string, string] }
  }
  const zs = mode === 'double' ? (() => { const [r, s] = distinct(rng, 2, -4, 4); return [r, r, s] })() : distinct(rng, mode === 'quartic' ? 4 : 3, mode === 'quartic' ? -3 : -5, mode === 'quartic' ? 4 : 5)
  const a = mode === 'cubic' ? rng.pick([1, 1, 2]) : 1, r = [...zs].sort((x, y) => Math.abs(x) - Math.abs(y))[0]
  const rest = [...zs]; rest.splice(rest.indexOf(r), 1)
  return { a, zs, extra: null, how: [`P(${nm(r)}) = 0, so P(x) = ${fac(r)}(${poly(fromZeros(a, rest))})`, `test the factors of the constant term, then divide by ${fac(r)}`] as [string, string] }
}
const full = (p: { a: number; zs: number[]; extra: number[] | null }) => (p.extra ? times(fromZeros(p.a, p.zs), p.extra) : fromZeros(p.a, p.zs))
function polyfac(rng: Rng): Problem {
  const p = build(rng), c = full(p), tail = p.extra ? `(${poly(p.extra)})` : ''
  const right = prod(p.a, p.zs) + tail, flip = (i: number) => p.zs.map((z, j) => (j === i ? -z : z))
  const sameP = (zs: number[], e = p.extra) => { const d = e ? times(fromZeros(p.a, zs), e) : fromZeros(p.a, zs); return d.every((v, i) => v === c[i]) }
  const wrongs: [string, string][] = ([
    [p.zs.map((z) => -z), 'If P(a) = 0 then (x − a) is the factor: the sign flips.'], [flip(0), 'Expand to check: every coefficient must match.'], [flip(p.zs.length - 1), 'Expand to check: every coefficient must match.'], [p.zs.map((z, i) => (i === 0 ? z + (z === -1 ? 2 : 1) : z)), 'The constant terms must multiply to the constant of P(x).'],
  ] as [number[], string][]).filter(([z]) => !sameP(z)).map(([z, h]) => [prod(p.a, z) + tail, h])
  if (p.extra) wrongs.unshift([prod(p.a, p.zs) + `(${poly([1, -p.extra[1] || 1, p.extra[2]])})`, 'Divide again and check the signs of the quotient.'])
  if (p.how[0].startsWith('(x²')) wrongs.unshift([p.how[0], 'Not finished: each bracket is a difference of squares.'])
  return prob(<>Factor fully:<Eqn s={`P(x) = ${poly(c)}`} /></>, [ask(rng, 'Fully factored: P(x) =', right, wrongs)], [p.how, [`P(x) = ${right}`, 'expand to check']], test(p.zs.every((z) => at(c, z) === 0), 'zero wrong'))
}
function polysolve(rng: Rng): Problem {
  const p = build(rng), c = full(p)
  const surd = rng.chance(0.2) && !p.extra && p.zs.length === 3
  if (surd) {
    const r = p.zs[0], n = rng.pick([2, 3, 5, 6, 7]), d = times([1, -r], [1, 0, -n]), S = (a: number, m: string) => `x = ${nm(a)} or x = ±√${m}`
    return prob(<>Solve:<Eqn s={`${poly(d)} = 0`} /></>, [ask(rng, 'The solution:', S(r, `${n}`), [[`x = ${nm(r)}`, `x² − ${n} = 0 has two real roots too.`], [S(-r, `${n}`), 'The factor (x − a) gives the root x = a.'], [`x = ${nm(r)} or x = ±${n}`, `Take the square root of ${n}.`], [`x = ${nm(r)} or x = √${n}`, 'A square root equation has two answers: ±.']])], [[`x²${fac(r)} − ${n}${fac(r)} = 0`, 'group in pairs'], [`(x² − ${n})${fac(r)} = 0`], [S(r, `${n}`), 'set each factor equal to 0']], test(near(at(d, Math.sqrt(n)), 0) && at(d, r) === 0, 'root wrong'))
  }
  const right = list(p.zs), u = [...new Set(p.zs)]
  const wrongs: [number[], string][] = [[u.map((z) => -z), 'The factor (x − a) gives the root x = a.'], [u.map((z, i) => (i === 0 ? -z : z)), 'Substitute each root to check it.'], [u.map((z, i) => (i === u.length - 1 ? z + (z === -1 ? 2 : 1) : z)), 'Substitute each root to check it.'], ...(u.length > 1 ? [[u.slice(1), 'There are more roots: set every factor equal to 0.'] as [number[], string]] : [[[...u, -u[0]], 'The quadratic factor has no real roots.'] as [number[], string], [[...u, u[0] + 1 || 2], 'The quadratic factor has no real roots.'] as [number[], string]])]
  return prob(<>Solve for all real values of x:<Eqn s={`${poly(c)} = 0`} /></>, [ask(rng, 'The solution:', right, wrongs.map(([z, h]) => [list(z), h]))], [p.how, [`${prod(p.a, p.zs)}${p.extra ? `(${poly(p.extra)})` : ''} = 0`, 'factor fully'], [right, p.extra ? 'the quadratic factor has no real roots' : 'set each factor equal to 0']], test(u.every((z) => at(c, z) === 0), 'root wrong'))
}

/* =================== Division and remainders =================== */
function polydiv(rng: Rng): Problem {
  const lead = rng.pick([1, 1, 2, 3]), r = nz(rng, -4, 4), Q = [lead, rng.int(-5, 5), rng.int(-6, 6)], R = nz(rng, -9, 9), two = rng.chance(0.25)
  const D = two ? [2, -r * 2 + 1] : [1, -r], P = times(D, Q); P[P.length - 1] += R
  const S = (a: number[], b: number) => `${poly(a)}, remainder: ${nm(b)}`
  return prob(<>Divide, and state the quotient and the remainder:<Eqn s={`(${poly(P)}) divided by (${lin(D[0], D[1])})`} /></>, [ask(rng, 'Quotient:', S(Q, R), [
    [S(Q, -R), 'Check the last subtraction.'], [S([Q[0], -Q[1] || 1, Q[2]], R), 'Subtract the whole row each time: signs change.'], [S([Q[0], Q[1], Q[2] + 1], R - D[1] === 0 ? R + 1 : R - D[1]), 'Check the last step of the division.'], [S([Q[0], Q[1], -Q[2] || 2], R), 'Subtract the whole row each time: signs change.'],
  ])], [
    [`${poly(P)} = (${lin(D[0], D[1])})(${poly(Q)}) ${R < 0 ? '−' : '+'} ${Math.abs(R)}`, 'dividend = divisor × quotient + remainder'], [`P⟨${q(-D[1], D[0])}⟩ = ${nm(R)}`, 'the remainder theorem agrees'],
  ], test([0, 1, 2].every((x) => near(at(P, x), at(D, x) * at(Q, x) + R)), 'division wrong'))
}
function findk(rng: Rng): Problem {
  const mode = rng.pick(['factor', 'rem', 'same'] as const), k = nz(rng, -9, 9), b = rng.int(-5, 6), a = nz(rng, -3, 3)
  const K = (c: number) => `P(x) = x³${b ? ` ${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}x²` : ''} + kx${c ? ` ${c < 0 ? '−' : '+'} ${Math.abs(c)}` : ''}`
  const w: [number, string][] = [[-k, 'Check the sign when you isolate k.'], [k + a, 'Substitute carefully: every x becomes the number.'], [k * a === k ? k + 3 : k * a, `Divide by ${nm(a)} at the end.`], [k - 2, 'Put your k back in to check.']]
  if (mode === 'same') {
    const s = nz(rng, -3, 3), c = rng.int(-6, 6)
    // P(a) = P(s): a³ + ba² + ka = s³ + bs² + ks
    const kk = -(a * a + a * s + s * s) - b * (a + s)
    if (a === s || kk === 0) return findk(rng)
    return prob(<>Find k so that the remainder is the same when P(x) is divided by {fac(a)} and by {fac(s)}:<Eqn s={K(c)} /></>, [askNum(rng, 'k =', kk, [[-kk, 'Check the sign when you isolate k.'], [kk + b, 'Substitute carefully into every term.'], [kk - 2, 'Put your k back in to check.'], [kk + 3, 'Put your k back in to check.']])], [[`P(${nm(a)}) = P(${nm(s)})`, 'each remainder is P(a), by the remainder theorem'], [`${nm(a ** 3 + b * a * a + c)} + ${co(a) === '' ? '' : par(a)}k = ${nm(s ** 3 + b * s * s + c)} + ${co(s) === '' ? '' : par(s)}k`], [`k = ${nm(kk)}`]], test(at([1, b, kk, c], a) === at([1, b, kk, c], s), 'k wrong'))
  }
  const c0 = -(a ** 3 + b * a * a + k * a), R = mode === 'factor' ? 0 : nz(rng, -9, 9), c = c0 + R
  return prob(mode === 'factor' ? <>{fac(a)} is a factor of P(x). Find k.<Eqn s={K(c)} /></> : <>When P(x) is divided by {fac(a)}, the remainder is {nm(R)}. Find k.<Eqn s={K(c)} /></>, [askNum(rng, 'k =', k, w)], [
    [`P(${nm(a)}) = ${nm(R)}`, mode === 'factor' ? 'the factor theorem' : 'the remainder theorem'], [`${nm(a ** 3 + b * a * a + c)} + ${a === 1 ? '' : par(a)}k = ${nm(R)}`, `substitute x = ${nm(a)}`], [`k = ${nm(k)}`]], test(at([1, b, k, c], a) === R, 'k wrong'))
}
function findiff(rng: Rng): Problem {
  const n = rng.pick([2, 3, 3, 4]), a = rng.pick([1, 2, 3, -1, -2]), c = [a, ...Array.from({ length: n }, () => rng.int(-4, 4))]
  const xs = [-2, -1, 0, 1, 2, 3], rows = [xs.map((x) => at(c, x))]
  for (let i = 0; i < n; i++) rows.push(rows[i].slice(1).map((v, j) => v - rows[i][j]))
  const D = a * fact(n), ord = ['', 'first', 'second', 'third', 'fourth']
  const T = <Table rows={[['x', xs.map((x) => nm(x))], ['y', rows[0].map((y) => nm(y))]]} />
  const sol: [string, string?][] = [...rows.slice(1).map((r, i): [string, string?] => [`${ord[i + 1]} differences: ${r.map((v) => nm(v)).join(', ')}`, i === n - 1 ? 'constant' : undefined])]
  const mode = rng.pick(['degree', 'lead', 'back'] as const)
  if (mode === 'degree') return prob(<>This table fits a polynomial function. What is its degree?{T}</>, [askNum(rng, 'Degree:', n, [[n - 1, 'Keep subtracting until the differences are constant.'], [n + 1, 'Stop at the first constant row.'], [xs.length, 'That is the number of points.'], [n + 2, 'Stop at the first constant row.']])], [...sol, [`degree: ${n}`, 'the nth differences of a degree-n polynomial are constant']], test(rows[n].every((v) => v === D), 'differences wrong'))
  const w: [number, string][] = [[D, `The constant difference is a × ${n}!.`], [D / n, `Divide by ${n}! = ${fact(n)}, not by ${n}.`], [-a, 'Keep the sign of the difference.'], [2 * a, `Divide by ${n}! = ${fact(n)}.`]]
  if (mode === 'lead') return prob(<>This table fits a polynomial function. Find its leading coefficient.{T}</>, [askNum(rng, 'Leading coefficient:', a, w)], [...sol, [`a × ${n}! = ${nm(D)}, so a = {${nm(D)}|${fact(n)}} = ${nm(a)}`, `the constant ${ord[n]} difference is a × n!`]], test(rows[n].every((v) => v === D), 'differences wrong'))
  return prob(<>A polynomial function of degree {n} has a leading coefficient of {nm(a)}. When x goes up by 1, what is its constant {ord[n]} difference?</>, [askNum(rng, 'The constant difference:', D, [[a, `Multiply by ${n}!.`], [a * n, `Multiply by ${n}! = ${fact(n)}, not by ${n}.`], [-D, 'Keep the sign of the leading coefficient.'], [D * 2, `Multiply by ${n}! = ${fact(n)}.`]])], [[`a × n! = ${nm(a)} × ${n}! = ${nm(D)}`, 'each time you take differences, the degree drops by 1 and the leading coefficient is multiplied by the old degree']])
}

/* =================== Inequalities =================== */
const OPS = ['>', '≥', '<', '≤'] as const
/** f(x) op 0, with wrong answers from the usual mistakes */
function ineq(rng: Rng, f: (x: number) => number, zeros: number[], holes: number[], op: (typeof OPS)[number]) {
  const strict = op === '>' || op === '<', s = op === '>' || op === '≥' ? 1 : -1, g = (x: number) => s * f(x)
  const right = solvePos(g, zeros, holes, strict)
  const step = ask(rng, 'The solution:', right, ([
    [solvePos((x) => -g(x), zeros, holes, strict), 'Test a value in each interval: this is the opposite set.'], ...(holes.length ? [[solvePos(g, [...zeros, ...holes], [], false), 'A value that makes the denominator 0 is never included.'] as [string, string]] : []), [solvePos(g, zeros, holes, !strict), strict ? 'The inequality is strict: endpoints are not included.' : 'The zeros are included, because of the “or equal to”.'],
    [solvePos((x) => g(-x), zeros.map((z) => -z), holes.map((z) => -z), strict), 'Check the signs of the zeros.'], [solvePos((x) => -g(x), zeros, holes, !strict), 'Test a value in each interval.'], ...zeros.slice(0, 2).map((z): [string, string] => [`x ${op} ${nm(z)}`, 'Each factor changes sign at its own zero: use a sign chart.']),
  ] as [string, string][]).filter(([w]) => w !== 'no real solution'))
  return { right, step }
}
function ineqfac(rng: Rng): Problem {
  const op = rng.pick(OPS), mode = rng.pick(['cubic', 'quad', 'double', 'biquad'] as const)
  const zs = mode === 'cubic' ? distinct(rng, 3, -5, 5, true) : mode === 'quad' ? distinct(rng, 2, -6, 6) : mode === 'double' ? (() => { const r = nz(rng, -4, 4); return [0, 0, r] })() : (() => { const [a, b] = rng.pick([[1, 2], [1, 3], [2, 3]]); return [-b, -a, a, b] })()
  const a = rng.pick([1, 1, 1, 2, -1]), c = fromZeros(a, zs), u = [...new Set(zs)], move = rng.chance(0.4) && mode !== 'biquad'
  const { right, step } = ineq(rng, (x) => at(c, x), u, [], op)
  const last = c[c.length - 1], shown = move && last ? `${poly([...c.slice(0, -1), 0])} ${op} ${nm(-last)}` : `${poly(c)} ${op} 0`
  return prob(<>Solve:<Eqn s={shown} /></>, [step], [
    ...(shown.endsWith(' 0') ? [] : [[`${poly(c)} ${op} 0`, 'move everything to one side'] as [string, string]]), [`${prod(a, zs)} ${op} 0`, 'factor fully'], [`zeros: ${[...u].sort((x, y) => x - y).map((z) => nm(z)).join(', ')}`, 'the sign can change only at a zero (and not at a zero of even order)'], [right, 'test one value in each interval, or sketch the graph'],
  ])
}

/* =================== Polynomial graph → equation =================== */
function polygraph(rng: Rng): Problem {
  const m = rng.pick([[1, 1, 1], [2, 1], [1, 2], [2, 1, 1], [3, 1], [1, 1, 1, 1], [1, 3]]), z = distinct(rng, m.length, -4, 4, true), a = rng.pick([1, -1])
  if (z.some((v, i) => i > 0 && v - z[i - 1] > 4)) return polygraph(rng)
  const Z = (zz: number[], mm: number[]) => zz.flatMap((r, i) => Array(mm[i]).fill(r) as number[]), zs = Z(z, m), f = (x: number) => at(fromZeros(a, zs), x)
  const inside = Array.from({ length: 200 }, (_, i) => z[0] - 0.4 + ((z[z.length - 1] - z[0] + 0.8) * i) / 199).map(f), hi = Math.max(...inside.map(Math.abs), Math.abs(f(0)), 2), st = niceStep(hi, 7)
  const swap = m.map((k) => (k % 2 ? k + 1 : k - 1)), E = (A: number, l: number[]) => `y = ${prod(A, l)}`
  const wrongs: [string, string][] = [[E(-a, zs), 'Look at the ends: the leading coefficient has the other sign.'], [E(a, zs.map((v) => -v)), 'A zero of r gives the factor (x − r).'], [E(a, Z(z, swap)), 'Where the graph only touches the axis the order is even; where it crosses, odd.'], [E(-a, zs.map((v) => -v)), 'Check the ends and the zeros.']]
  const g = (l: number[], A: number) => fromZeros(A, l).join()
  const bad = new Set([g(zs, a)])
  return prob('Which equation matches this graph?', [ask(rng, 'The equation:', E(a, zs), wrongs.filter((_, i) => { const k = [g(zs, -a), g(zs.map((v) => -v), a), g(Z(z, swap), a), g(zs.map((v) => -v), -a)][i]; const ok = !bad.has(k); bad.add(k); return ok }))], [
    [`zeros: ${z.map((v) => nm(v)).join(', ')}`, 'where the graph meets the x-axis'], [z.map((v, i) => `at x = ${nm(v)}: ${m[i] === 1 ? 'crosses straight through (order 1)' : m[i] === 2 ? 'touches and turns back (order 2)' : 'flattens as it crosses (order 3)'}`).join('; ')],
    [`degree ${zs.length}, ${a > 0 ? 'positive' : 'negative'} leading coefficient`, 'from the end behaviour'], [E(a, zs)],
  ], undefined, { visual: () => <Curve x={[-7, 7]} y={[-8 * st, 8 * st]} ys={st} box={22} f={f} /> })
}

/* =================== Rational functions =================== */
function reciquad(rng: Rng): Problem {
  const k = rng.pick([1, 1, 2, 4, -1, -2]), [r, s] = distinct(rng, 2, -5, 5), none = rng.chance(0.15)
  if (none) {
    const c = rng.pick([1, 4, 9, 2, 5])
    return prob(<>Find the vertical asymptotes of<Eqn s={`f(x) = {${k < 0 ? '−' : ''}${Math.abs(k)}|x² + ${c}}`} /></>, [ask(rng, 'Vertical asymptotes:', 'none', [[`x = ${Number.isInteger(Math.sqrt(c)) ? Math.sqrt(c) : `√${c}`} and x = −${Number.isInteger(Math.sqrt(c)) ? Math.sqrt(c) : `√${c}`}`, `x² + ${c} is never 0.`], [`x = −${c}`, `x² + ${c} is never 0.`], ['y = 0', 'That is the horizontal asymptote.']])], [[`x² + ${c} = 0 has no real solution`, 'x² is never negative, so the denominator is never 0'], ['no vertical asymptotes; the horizontal asymptote is y = 0']])
  }
  const d = poly([1, -(r + s), r * s]), f = (x: number) => k / ((x - r) * (x - s)), h = (r + s) / 2, V = (a: number, b: number) => `x = ${nm(Math.min(a, b))} and x = ${nm(Math.max(a, b))}`
  const eq = `f(x) = {${nm(k)}|${d}}`, mode = rng.pick(['va', 'yint', 'turn', 'pos'] as const)
  const base: [string, string?][] = [[`f(x) = {${nm(k)}|${fac(r)}${fac(s)}}`, 'factor the denominator']]
  const more = { graph: () => <Curve x={[-8, 8]} y={[-6, 6]} box={20} f={f} vs={[r, s]} hs={[0]} /> }
  if (mode === 'va') return prob(<>Find the vertical asymptotes of<Eqn s={eq} /></>, [ask(rng, 'Vertical asymptotes:', V(r, s), [[V(-r, -s), 'Set each factor equal to 0: the signs flip.'], [`x = ${nm(r)} only`, 'The denominator has two zeros.'], [`x = ${nm(h)}`, 'That is halfway between the asymptotes.'], ['none', 'The denominator can be 0: factor it.']])], [...base, [V(r, s), 'where the denominator is 0 and the numerator is not']], test(near((r * r) - (r + s) * r + r * s, 0), 'asymptote wrong'), more)
  if (mode === 'yint') return prob(<>Find the y-intercept of<Eqn s={eq} /></>, [ask(rng, 'y-intercept:', q(k, r * s), [[q(r * s, k), 'Substitute x = 0: the constant is in the denominator.'], [q(-k, r * s), 'Check the sign.'], ['none', 'x = 0 is in the domain here.'], [nm(k === 1 ? 0 : k), 'Divide by the constant of the denominator.'], ['0', 'Substitute x = 0.']], () => q(nz(rng, -7, 7), rng.pick([1, 2, 3])))], [[`f(0) = {${nm(k)}|${nm(r * s)}} = ${q(k, r * s)}`, 'substitute x = 0']], undefined, more)
  if (mode === 'turn') {
    const low = (h - r) * (h - s), n = 4 * k, dd = 4 * low
    return prob(<>Between its two vertical asymptotes this graph has one turning point. Find it.<Eqn s={eq} /></>, [ask(rng, 'The turning point:', `⟨${q(r + s, 2)}, ${q(n, dd)}⟩`, [[`⟨${q(r + s, 2)}, ${nm(low)}⟩`, 'That is the vertex of the denominator: take the reciprocal of its y-value.'], [`⟨${q(r + s, 2)}, ${q(-n, dd)}⟩`, 'Check the sign: the denominator is negative between its zeros.'], [`⟨${nm(0)}, ${q(k, r * s)}⟩`, 'That is the y-intercept.'], [`⟨${q(-r - s, 2)}, ${q(n, dd)}⟩`, 'Halfway between the asymptotes.']], () => `⟨${q(r + s + rng.pick([-3, -1, 1, 2, 3]), 2)}, ${q(n, dd)}⟩`)], [...base, [`x = {${nm(r)} + ${par(s)}|2} = ${q(r + s, 2)}`, 'the denominator’s parabola has its vertex halfway between its zeros'], [`f = {${nm(k)}|${nm(low)}} = ${q(n, dd)}`, 'a vertex of the denominator becomes a turning point of the reciprocal']], test(near(f(h), n / dd), 'turning point wrong'), more)
  }
  const right = solvePos(f, [], [r, s], true)
  return prob(<>For which x is this function positive?<Eqn s={eq} /></>, [ask(rng, 'f(x) > 0 when', right, [[solvePos((x) => -f(x), [], [r, s], true), 'Test a value between the asymptotes.'], [solvePos((x) => f(-x), [], [-r, -s], true), 'Set each factor equal to 0: the signs flip.'], ['x < 0', 'The sign of f depends on the denominator, not on the sign of x alone.'], ['x > 0', 'The sign of f depends on the denominator, not on the sign of x alone.'], [`x > ${nm(s)}`, 'Check every interval.'], ['for no value of x', 'Test a value in each interval.']])], [...base, [right, 'the sign changes only at the vertical asymptotes: test each interval']], undefined, more)
}
function ratfeat(rng: Rng): Problem {
  const a = rng.pick([1, 2, 3, -1, -2]), b = nz(rng, -6, 6), c = rng.pick([1, 1, 2, -1]), d = nz(rng, -6, 6)
  if (a * d - b * c === 0) return ratfeat(rng)
  const f = (x: number) => (a * x + b) / (c * x + d), eq = `f(x) = {${lin(a, b)}|${lin(c, d)}}`, mode = rng.pick(['xint', 'yint', 'pos', 'pos'] as const)
  const graph = { graph: () => <Curve x={[-10, 10]} y={[-8, 8]} box={18} f={f} vs={[-d / c]} hs={[a / c]} /> }
  if (mode === 'xint') return prob(<>Find the x-intercept of<Eqn s={eq} /></>, [ask(rng, 'x-intercept:', q(-b, a), [[q(-d, c), 'That is the vertical asymptote. The x-intercept makes the numerator 0.'], [q(b, a), 'Solve numerator = 0: the sign changes.'], [q(b, d), 'That is the y-intercept.'], [q(a, c), 'That is the horizontal asymptote.']], () => q(nz(rng, -7, 7), rng.pick([1, 1, 2, 3])))], [[`${lin(a, b)} = 0`, 'a fraction is 0 when its numerator is 0 (and its denominator is not)'], [`x = ${q(-b, a)}`]], test(near(f(-b / a), 0), 'x-intercept wrong'), graph)
  if (mode === 'yint') return prob(<>Find the y-intercept of<Eqn s={eq} /></>, [ask(rng, 'y-intercept:', q(b, d), [[q(-b, a), 'That is the x-intercept.'], [q(d, b), 'Numerator over denominator, at x = 0.'], [q(a, c), 'That is the horizontal asymptote.'], [q(-b, d), 'Check the sign.']], () => q(nz(rng, -7, 7), rng.pick([1, 1, 2, 3])))], [[`f(0) = {${nm(b)}|${nm(d)}} = ${q(b, d)}`, 'substitute x = 0']], undefined, graph)
  const z = -b / a, p = -d / c, op = rng.pick(['positive', 'negative']), g = (x: number) => (op === 'positive' ? 1 : -1) * f(x), S = (x: number) => (near(x, z) ? q(-b, a) : q(-d, c)), M = (x: number) => (near(x, -z) ? q(b, a) : q(d, c))
  const right = solvePos(g, [z], [p], true, S)
  return prob(<>For which x is this function {op}?<Eqn s={eq} /></>, [ask(rng, `f(x) is ${op} when`, right, [[solvePos((x) => -g(x), [z], [p], true, S), 'Test a value in each interval.'], [solvePos((x) => g(-x), [-z], [-p], true, M), 'Solve numerator = 0 and denominator = 0: the signs change.'], [`x > ${S(z)}`, 'The sign also changes at the vertical asymptote.'], [`x < ${S(p)}`, 'The sign also changes at the x-intercept.'], [`x > ${S(p)}`, 'The sign also changes at the x-intercept.']])], [[`zero at x = ${q(-b, a)}, vertical asymptote x = ${q(-d, c)}`, 'the sign can change only at these two places'], [right, 'test one value in each interval']], undefined, graph)
}
function ratgraph(rng: Rng): Problem {
  const a = nz(rng, -3, 3), p = nz(rng, -4, 4), z = nz(rng, -5, 5)
  if (z === p || Math.abs(a * (p - z)) < 2) return ratgraph(rng)
  const E = (A: number, Z: number, P: number) => `f(x) = {${lin(A, -A * Z)}|${lin(1, -P)}}`
  return prob('The dashed lines are asymptotes. Which equation matches this graph?', [ask(rng, 'The equation:', E(a, z, p), [[E(a, z, -p), 'The denominator is 0 at the vertical asymptote: x − p.'], [E(a, p, z), 'The numerator is 0 at the x-intercept; the denominator is 0 at the asymptote.'], [E(a === 1 ? 2 : 1, z, p), 'The horizontal asymptote is the ratio of the leading coefficients.'], [E(a, -z, p), 'Check the sign of the x-intercept.'], [E(-a, z, p), 'Check the horizontal asymptote.']])], [[`vertical asymptote x = ${nm(p)}, so the denominator is ${lin(1, -p)}`], [`x-intercept ${nm(z)}, so the numerator is a multiple of ${lin(1, -z)}`], [`horizontal asymptote y = ${nm(a)}, so the leading coefficient on top is ${nm(a)}`], [E(a, z, p)]], undefined, { visual: () => <Curve x={[-9, 9]} y={[-9, 9]} box={18} f={(x) => (a * (x - z)) / (x - p)} vs={[p]} hs={[a]} dots={[[z, 0]]} /> })
}
function rateq(rng: Rng): Problem {
  const mode = rng.pick(['cross', 'quad', 'quad', 'extra'] as const)
  if (mode === 'cross') {
    const x = nz(rng, -7, 7), p = nz(rng, -6, 6), r = nz(rng, -6, 6), k = rng.pick([1, 2, 3, -1, -2]), A = k * (x + p), B = k * (x + r)
    if (p === r || A === 0 || B === 0) return rateq(rng)
    return prob(<>Solve:<Eqn s={`{${nm(A)}|${lin(1, p)}} = {${nm(B)}|${lin(1, r)}}`} /></>, [askNum(rng, 'x =', x, [[-x, 'Check the sign when you collect the x-terms.'], [(A * p - B * r) / (B - A), 'Cross-multiply: each numerator goes with the OTHER denominator.'], [x + 1, 'Substitute to check.'], [x - 2, 'Substitute to check.']])], [[`${nm(A)}(${lin(1, r)}) = ${nm(B)}(${lin(1, p)})`, `multiply both sides by both denominators (x ≠ ${nm(-p)}, ${nm(-r)})`], [`${co(A - B)}x = ${nm(B * p - A * r)}`], [`x = ${nm(x)}`]], test(near(A / (x + p), B / (x + r)), 'root wrong'))
  }
  if (mode === 'extra') {
    // (x − r)(x − p) over (x − p) = 0 → only r
    const [r, p] = rng.shuffle(distinct(rng, 2, -6, 6))
    return prob(<>Solve:<Eqn s={`{${poly([1, -(r + p), r * p])}|${lin(1, -p)}} = 0`} /></>, [ask(rng, 'The solution:', `x = ${nm(r)}`, [[list([r, p]), `x = ${nm(p)} makes the denominator 0, so it is not allowed.`], [`x = ${nm(p)}`, 'That value makes the denominator 0.'], [`x = ${nm(-r)}`, 'The factor (x − a) gives x = a.'], ['no solution', 'One root of the numerator is allowed.']])], [[`${fac(r)}${fac(p)} = 0, x ≠ ${nm(p)}`, 'a fraction is 0 when its numerator is 0'], [`x = ${nm(r)}`, `reject x = ${nm(p)}: the denominator would be 0`]])
  }
  const r = nz(rng, -6, 6), s = nz(rng, -6, 6), p = rng.int(-4, 4), t = r + s - p, A = (r - p) * (r - t)
  // A over (x − p) = x − t
  if (r === s || A === 0 || r === p || s === p) return rateq(rng)
  return prob(<>Solve:<Eqn s={`{${nm(A)}|${lin(1, -p)}} = ${lin(1, -t)}`} /></>, [ask(rng, 'The solution:', list([r, s]), [[list([-r, -s]), 'The factor (x − a) gives x = a.'], [list([r]), 'The quadratic has two roots, and both are allowed.'], [list([p, t]), `Those make each bracket 0: multiply out and set equal to ${nm(A)} first.`], [list([r, -s]), 'Substitute each answer to check.']])], [[`${nm(A)} = (${lin(1, -t)})(${lin(1, -p)})`, `multiply both sides by the denominator (x ≠ ${nm(p)})`], [`${poly([1, -(r + s), r * s])} = 0`, 'expand and move everything to one side'], [`${fac(r)}${fac(s)} = 0`], [list([r, s]), 'neither value makes the denominator 0']], test([r, s].every((x) => near(A / (x - p), x - t)), 'root wrong'))
}
function ratineq(rng: Rng): Problem {
  const op = rng.pick(OPS), p = rng.int(-5, 5)
  if (rng.chance(0.5)) {
    const z = rng.int(-6, 6)
    if (z === p) return ratineq(rng)
    const { right, step } = ineq(rng, (x) => (x - z) / (x - p), [z], [p], op)
    return prob(<>Solve:<Eqn s={`{${lin(1, -z)}|${lin(1, -p)}} ${op} 0`} /></>, [step], [[`the numerator is 0 at x = ${nm(z)}; the denominator is 0 at x = ${nm(p)}`, 'the sign can change only there'], [right, `test one value in each interval; x = ${nm(p)} is never allowed`]])
  }
  const c = rng.pick([1, 2, 3, -1, -2]), z = rng.int(-6, 6), A = c * (z - p) // A over (x − p) = c at x = z
  if (z === p) return ratineq(rng)
  const { right, step } = ineq(rng, (x) => A / (x - p) - c, [z], [p], op)
  return prob(<>Solve:<Eqn s={`{${nm(A)}|${lin(1, -p)}} ${op} ${nm(c)}`} /></>, [step], [
    [`{${nm(A)}|${lin(1, -p)}} ${c < 0 ? '+' : '−'} ${Math.abs(c)} ${op} 0`, 'move everything to one side: don’t multiply by x − p, its sign is unknown'], [`{${lin(-c, A + c * p)}|${lin(1, -p)}} ${op} 0`, 'one fraction'], [`zero at x = ${nm(z)}, not defined at x = ${nm(p)}`], [right, 'test one value in each interval']])
}

export const polyKinds2: Kind[] = [
  { id: 'polygraph', label: 'Equation from a graph', group: 'Polynomials', make: polygraph },
  { id: 'findiff', label: 'Finite differences', group: 'Polynomials', make: findiff },
  { id: 'polydiv', label: 'Divide polynomials', group: 'Polynomials', make: polydiv },
  { id: 'findk', label: 'Find k', group: 'Polynomials', make: findk },
  { id: 'polyfac', label: 'Factor fully', group: 'Polynomials', make: polyfac },
  { id: 'polysolve', label: 'Solve polynomial equations', group: 'Polynomials', make: polysolve },
  { id: 'ineqfac', label: 'Factor first, then solve', group: 'Polynomials', make: ineqfac },
  { id: 'ratfeat', label: 'Intercepts & sign', group: 'Rational functions', make: ratfeat },
  { id: 'reciquad', label: 'Reciprocal of a quadratic', group: 'Rational functions', make: reciquad },
  { id: 'ratgraph', label: 'Equation from a graph', group: 'Rational functions', make: ratgraph },
  { id: 'rateq', label: 'Rational equations', group: 'Rational functions', make: rateq },
  { id: 'ratineq', label: 'Rational inequalities', group: 'Rational functions', make: ratineq },
]
