/* oxlint-disable react/only-export-components -- question data file */
import type { Rng } from '../../lib/rng'
import { money, nm, numChoices } from '../fmt'
import { ask, askNum, at, co, Curve, Eqn, fac, lin, near, nz, par, poly, prob, pt, Table, test, times, tx } from '../kit'
import type { Kind, Problem } from '../types'

/* Grade 11 (MCR3U): is it a function, quadratics from their zeros, where a line meets a parabola, equations of
   exponential functions, telling models apart, rational expressions, and solving finance formulas backwards. */

const F = '𝑓(x)'

/* =================== Is it a function? =================== */
function isfunc(rng: Rng): Problem {
  const mode = rng.pick(['pairs', 'equation', 'graph', 'mapping'] as const)
  const yes = rng.chance(0.5)
  const YES = 'yes, it is a function', NO = 'no, it is not a function'
  const step = (why: string) => [ask(rng, 'Is it a function?', yes ? YES : NO, [
    [yes ? NO : YES, why], ['only if the domain is restricted to one point', why], ['can’t tell from this', 'You can: look for an x-value with two different y-values.']])]
  if (mode === 'pairs' || mode === 'mapping') {
    const xs = rng.shuffle([-3, -2, -1, 0, 1, 2, 3, 4, 5]).slice(0, 4).sort((a, b) => a - b), ys = xs.map(() => rng.int(-5, 6))
    if (yes) ys[2] = ys[0] // two inputs may share an output
    const rep = rng.int(1, 3)
    if (!yes) { xs[rep] = xs[rep - 1]; if (ys[rep] === ys[rep - 1]) ys[rep]++ }
    const why = yes ? `every x-value has exactly one y-value (it is fine that ${nm(xs[0])} and ${nm(xs[2])} share the output ${nm(ys[0])})` : `x = ${nm(xs[rep])} has two different y-values: ${nm(ys[rep - 1])} and ${nm(ys[rep])}`
    return prob(mode === 'pairs' ? <>Is this relation a function?<Eqn s={`${xs.map((x, i) => pt(x, ys[i]).replace(' ', '\u00a0')).join(', ')}`} /></> : <>A mapping diagram has these arrows. Is the relation a function?<Eqn s={xs.map((x, i) => `${nm(x)} → ${nm(ys[i])}`).join(',  ')} /></>, step(why), [[why, 'a function gives each input exactly one output'], [yes ? YES : NO]], () => {
      const m = new Map<number, number>()
      const real = xs.every((x, i) => { const ok = !m.has(x) || m.get(x) === ys[i]; m.set(x, ys[i]); return ok })
      return real === yes ? null : 'function test wrong'
    })
  }
  const a = rng.int(1, 5), r = rng.int(2, 5)
  if (mode === 'equation') {
    const [eq, why] = yes
      ? rng.pick([[`y = ${poly([rng.pick([1, 2, -1, -3]), 0, a])}`, 'each x gives exactly one y (two x-values may share a y, and that is allowed)'], [`y = √(x + ${a})`, 'the √ symbol means only the positive root, so each x gives one y'], [`y = {${a}|x}`, 'each x except 0 gives exactly one y'], [`${lin(r, 0)} + y = ${a}`, 'solve for y: each x gives exactly one y'], [`y = ${a}`, 'a horizontal line: every x gives the same single y']] as [string, string][])
      : rng.pick([[`x = y² − ${a}`, `solve for y: y = ±√(x + ${a}), so most x-values give two y-values`], [`x² + y² = ${r * r}`, `a circle: x = 0 gives y = ${r} and y = −${r}`], [`x = ${a}`, 'a vertical line: one x-value has every y-value'], [`x = ${r}y²`, 'y and −y give the same x, so one x has two y-values'], [`y² = x + ${a}`, `solve for y: y = ±√(x + ${a}), two values`]] as [string, string][])
    return prob(<>Is y a function of x?<Eqn s={eq} /></>, step(why), [[why, 'a function gives each input exactly one output'], [yes ? YES : NO]])
  }
  const kind = yes ? rng.pick(['parabola', 'cubic', 'line'] as const) : rng.pick(['circle', 'sideways'] as const)
  const s = rng.pick([1, -1]), why = yes ? 'every vertical line crosses the graph at most once' : 'a vertical line can cross the graph twice, so one x has two y-values'
  const g: ((x: number) => number)[] = kind === 'parabola' ? [(x) => s * (x * x) / 2 - s * a] : kind === 'cubic' ? [(x) => (s * (x ** 3 - 9 * x)) / 6] : kind === 'line' ? [(x) => (s * r * x) / 3 + 1] : kind === 'circle' ? [(x) => Math.sqrt(r * r - x * x), (x) => -Math.sqrt(r * r - x * x)] : [(x) => Math.sqrt(s * x + a), (x) => -Math.sqrt(s * x + a)]
  // the two halves of a sideways curve have to meet at the axis, so stop exactly at the end
  return prob('Is this the graph of a function?', step(why), [[why, 'the vertical line test'], [yes ? YES : NO]], undefined, {
    visual: () => <Curve x={[-7, 7]} y={[-7, 7]} box={22} f={kind === 'circle' || kind === 'sideways' ? undefined : g[0]} more={kind === 'circle' || kind === 'sideways' ? g : []} />,
  })
}

/* =================== Quadratic from its zeros and a point =================== */
function quadzeros(rng: Rng): Problem {
  const a = rng.pick([1, 2, 3, -1, -2, -3, 0.5, -0.5]), surd = rng.chance(0.3)
  if (surd) {
    const h = nz(rng, -4, 4), n = rng.pick([2, 3, 5, 6, 7]), x0 = h + rng.pick([-3, -2, 2, 3, 1]), y0 = a * ((x0 - h) ** 2 - n)
    const E = (A: number, H: number, N: number) => `${F} = ${co(A)}[${H === 0 ? 'x' : `(${lin(1, -H)})`}² − ${N}]`
    if (y0 === 0 || !Number.isInteger(y0)) return quadzeros(rng)
    return prob(<>A quadratic function has zeros {nm(h)} + √{n} and {nm(h)} − √{n}, and passes through {pt(x0, y0)}. Find its equation.</>, [ask(rng, 'The equation:', E(a, h, n), [
      [E(a, -h, n), 'Each factor is (x − zero), so the sign of the whole-number part flips.'], [E(-a, h, n), 'Substitute the point to find a.'], [E(a, h, n * n), 'The product of the conjugates uses (√n)² = n.'], [E(a === 1 ? 2 : 1, h, n), 'Substitute the point to find a.'],
    ])], [
      [`${F} = a[x − (${nm(h)} + √${n})][x − (${nm(h)} − √${n})]`, 'one factor for each zero'], [`${F} = a[(${lin(1, -h)})² − ${n}]`, 'a difference of squares: (A − B)(A + B) = A² − B²'],
      [`${nm(y0)} = a[(${nm(x0)} − ${par(h)})² − ${n}] = ${co((x0 - h) ** 2 - n)}a, so a = ${nm(a)}`, 'substitute the point'], [E(a, h, n)],
    ], test(near(a * ((x0 - h) ** 2 - n), y0), 'point wrong'))
  }
  const r = rng.int(-6, 4), s = r + rng.int(1, 7)
  let x0 = rng.int(-6, 6)
  while (x0 === r || x0 === s) x0 = rng.int(-6, 6)
  const y0 = a * (x0 - r) * (x0 - s)
  if (!Number.isInteger(y0) || Math.abs(y0) > 90) return quadzeros(rng)
  const E = (A: number, R: number, S: number) => `${F} = ${co(A)}${fac(R)}${fac(S)}`
  return prob(<>A quadratic function has zeros {nm(r)} and {nm(s)}, and passes through {pt(x0, y0)}. Find its equation.</>, [ask(rng, 'The equation:', E(a, r, s), [
    ...((x0 + r) * (x0 + s) !== 0 ? [[E(a, -r, -s), 'A zero of r gives the factor (x − r).'] as [string, string]] : []), [E(-a, r, s), 'Substitute the point to find a, sign included.'], [E(y0, r, s), 'y is not a: divide by the value of the two brackets.'], [E(a === 1 ? 2 : 1, r, s), 'Substitute the point to find a.'], [E(3 * a, r, s), 'Substitute the point to find a.'],
  ])], [
    [`${F} = a${fac(r)}${fac(s)}`, 'the whole family of parabolas with these zeros'], [`${nm(y0)} = a(${nm(x0 - r)})(${nm(x0 - s)}) = ${co((x0 - r) * (x0 - s))}a`, 'substitute the point to pick one member of the family'], [`a = ${nm(a)}`], [E(a, r, s)],
  ], test(near(a * (x0 - r) * (x0 - s), y0), 'point wrong'))
}

/* =================== Where a line meets a parabola =================== */
function linqpts(rng: Rng): Problem {
  const a = rng.pick([1, 1, 2, -1, -2]), r = rng.int(-4, 3), s = r + rng.int(1, 6), m = nz(rng, -4, 4), k = rng.int(-6, 6)
  // parabola − line = a(x − r)(x − s)
  const quad = [a, m - a * (r + s), k + a * r * s], L = (x: number) => m * x + k
  const P = (x1: number, y1: number, x2: number, y2: number) => `${pt(x1, y1)} and ${pt(x2, y2)}`
  const right = P(r, L(r), s, L(s))
  return prob(<>Find the points where the line and the parabola meet:<Eqn s={`y = ${lin(m, k)}`} /><Eqn s={`y = ${poly(quad)}`} /></>, [ask(rng, 'They meet at', right, [
    [P(r, 0, s, 0), 'Substitute each x into the line to find y.'], [P(-r, L(-r), -s, L(-s)), 'Set each bracket equal to 0: the signs flip.'], [P(r, L(s), s, L(r)), 'Match each y with its own x.'], [P(r, L(r) + 1, s, L(s) - 1), 'Check each point in both equations.'],
  ])], [
    [`${poly(quad)} = ${lin(m, k)}`, 'at a shared point the two y-values are equal'], [`${poly([a, -a * (r + s), a * r * s])} = 0`, 'move everything to one side'], [`${co(a)}${fac(r)}${fac(s)} = 0, so x = ${nm(r)} or x = ${nm(s)}`, 'factor (or use the quadratic formula)'], [right, 'substitute each x into the line, the easier equation'],
  ], test([r, s].every((x) => at(quad, x) === L(x)), 'not on both'), { graph: () => {
    const ys = [L(r), L(s), at(quad, (r + s) / 2), 0], hi = Math.max(...ys), lo = Math.min(...ys), st = [1, 2, 5, 10].find((v) => (hi - lo) / v <= 16) ?? 20
    return <Curve x={[Math.min(r, 0) - 3, Math.max(s, 0) + 3]} y={[(Math.floor(lo / st) - 2) * st, (Math.ceil(hi / st) + 2) * st]} ys={st} f={(x) => at(quad, x)} more={[L]} dots={[[r, L(r)], [s, L(s)]]} box={20} />
  } })
}

/* =================== Exponential function from its graph or properties =================== */
function expeqn(rng: Rng): Problem {
  const b = rng.pick([2, 3, 0.5, 4]), a = rng.pick([1, 2, 3, 4, 5, -1, -2]), c = rng.int(-5, 5)
  const B = (x: number) => (x === 0.5 ? '⟨{1|2}⟩' : `${x}`)
  const E = (A: number, bb: number, C: number) => `y = ${A === 1 ? '' : A === -1 ? '−' : nm(A)}${Math.abs(A) !== 1 && bb !== 0.5 ? `(${bb})` : B(bb)}^{x}${C ? ` ${C < 0 ? '−' : '+'} ${Math.abs(C)}` : ''}`
  const f = (x: number) => a * b ** x + c, x1 = b === 0.5 ? -1 : 1, y0 = f(0), y1 = f(x1)
  const steps = [ask(rng, 'The equation:', E(a, b, c), [
    [E(y0 === 0 ? a + 1 : y0, b, c), 'a is the distance from the asymptote to the y-intercept, not the y-intercept itself.'], [E(a, b === 0.5 ? 2 : b === 2 ? 0.5 : b - 1, c), 'Use the second point to find the base.'], [E(a, b, -c || 2), 'The asymptote is y = c.'], [E(-a, b, c), 'Is the graph above or below its asymptote?'], [E(a, b, y0 === c ? c + 1 : y0), 'c comes from the asymptote, not from the y-intercept.'],
  ])]
  const sol: [string, string?][] = [[`c = ${nm(c)}`, `the horizontal asymptote is y = ${nm(c)}`], [`${nm(y0)} = a + ${par(c)}, so a = ${nm(a)}`, 'at x = 0, bˣ = 1'], [`${nm(y1)} = ${co(a)}b^{${nm(x1)}} + ${par(c)}, so b = ${b === 0.5 ? '{1|2}' : b}`, `substitute ${pt(x1, y1)}`], [E(a, b, c)]]
  if (rng.chance(0.5) && Math.abs(y0) < 9 && Math.abs(y1) < 9) return prob('The dashed line is the horizontal asymptote. Which equation of the form y = a(b)ˣ + c matches this graph?', steps, sol, undefined, { visual: () => <Curve x={[-7, 7]} y={[-10, 10]} box={20} f={f} hs={[c]} dots={[[0, y0], [x1, y1]]} /> })
  return prob(<>An exponential function of the form y = a(b)ˣ + c has the horizontal asymptote y = {nm(c)}, a y-intercept of {nm(y0)}, and passes through {pt(x1, y1)}. Find its equation.</>, steps, sol)
}

/* =================== Linear, quadratic or exponential? =================== */
function expmodel(rng: Rng): Problem {
  const kind = rng.pick(['linear', 'quadratic', 'exponential'] as const), xs = [0, 1, 2, 3, 4]
  const a = nz(rng, -3, 4), b = nz(rng, -6, 6), c = rng.int(-6, 8), A = rng.pick([1, 2, 3, 5]), r = rng.pick([2, 3, 4, 0.5]), A2 = r === 0.5 ? 16 * A : A
  const f = (x: number) => (kind === 'linear' ? b * x + c : kind === 'quadratic' ? a * x * x + b * x + c : A2 * r ** x), ys = xs.map(f)
  const d1 = ys.slice(1).map((y, i) => y - ys[i]), d2 = d1.slice(1).map((y, i) => y - d1[i]), D = (l: number[]) => l.map((v) => nm(v)).join(', ')
  const why = { linear: `first differences: ${D(d1)} (constant)`, quadratic: `second differences: ${D(d2)} (constant)`, exponential: `each y is ${r === 0.5 ? 'half of' : `${r} times`} the one before (constant ratio)` }[kind]
  if (rng.chance(0.3)) {
    const [t, ans, w] = rng.pick([
      ['$800 is invested at 5% a year, compounded annually. The amount in the account over time is…', 'exponential', 'the amount is multiplied by 1.05 every year'], ['$800 is invested at 5% a year simple interest. The amount in the account over time is…', 'linear', 'the same $40 is added every year'],
      ['A tire loses 10% of its air pressure every hour. The pressure over time is…', 'exponential', 'the pressure is multiplied by 0.9 every hour'], ['A ball is dropped from a tower. Its height over time is…', 'quadratic', 'gravity makes the second differences of the height constant'],
      ['A candle gets 2 cm shorter every hour. Its height over time is…', 'linear', 'the same length is lost every hour'], ['A town’s population doubles every 30 years. The population over time is…', 'exponential', 'the population is multiplied by 2 in equal times'], ['The area of a square as its side length grows is…', 'quadratic', 'A = s²']] as const)
    return prob(t, [ask(rng, 'Choose one:', ans, [...['linear', 'quadratic', 'exponential'].filter((v) => v !== ans).map((v): [string, string] => [v, 'Is the same amount added each time, or is it multiplied by the same number?']), ['none of these', 'One of the three fits.']])], [[ans, w]])
  }
  return prob(<>What kind of function fits this table?<Table rows={[['x', xs.map((x) => nm(x))], ['y', ys.map((y) => nm(y))]]} /></>, [ask(rng, 'Choose one:', kind, [...['linear', 'quadratic', 'exponential'].filter((w) => w !== kind).map((w): [string, string] => [w, 'Check first differences, second differences and ratios.']), ['none of these', 'One of the three fits.']])], [[why], [`the function is ${kind}`, 'linear: constant first differences; quadratic: constant second differences; exponential: constant ratio']], () => {
    const lin1 = d1.every((d) => d === d1[0]), qu = !lin1 && d2.every((d) => d === d2[0]), ex = !lin1 && ys.slice(1).every((y, i) => near(y / ys[i], r))
    return (kind === 'linear' ? lin1 : kind === 'quadratic' ? qu && !ys.slice(1).every((y, i) => near(y / ys[i], ys[1] / ys[0])) : ex && !qu) ? null : 'model wrong'
  })
}

/* =================== Multiplying rational expressions =================== */
function ratmul(rng: Rng): Problem {
  const [a, b, c, d] = rng.shuffle([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]).slice(0, 4)
  const k = rng.pick([1, 2, 3]), Q = (r: number, s: number, g = 1) => poly(times([g], times([1, -r], [1, -s])))
  // (x−a)(x−b)/(x−c)  ×  k(x−c)... built so that two factors cancel
  const n1 = Q(a, b), d1 = Q(c, d), n2 = lin(k, -k * c), d2 = lin(1, -a)
  const restr = (l: number[]) => `x ≠ ${[...new Set(l)].sort((x, y) => x - y).map((v) => nm(v)).join(', ')}`
  const ans = `{${k === 1 ? lin(1, -b) : `${k}${fac(b)}`}|${lin(1, -d)}}`
  const full = `${ans}, ${restr([a, c, d])}`
  return prob(<>Simplify and state the restrictions:<Eqn s={`{${n1}|${d1}} × {${n2}|${d2}}`} /></>, [ask(rng, 'Simplified, with restrictions:', full, [
    [`${ans}, ${restr([d])}`, 'Cancelled factors still give restrictions: check every denominator before cancelling.'], [`{${lin(1, -d)}|${k === 1 ? lin(1, -b) : `${k}${fac(b)}`}}, ${restr([a, c, d])}`, 'Don’t flip when you multiply.'],
    [`${ans}, ${restr([a, b, c, d])}`, 'A zero of the numerator is allowed: only denominators give restrictions.'], [`{${k === 1 ? lin(1, b) : `${k}${fac(-b)}`}|${lin(1, d)}}, ${restr([a, c, d])}`, 'Check the signs when you factor.'],
  ])], [
    [`{${fac(a)}${fac(b)}|${fac(c)}${fac(d)}} × {${k === 1 ? '' : k}${fac(c)}|${fac(a)}}`, 'factor everything first'], [restr([a, c, d]), 'set every denominator factor equal to 0 before cancelling'], [`= ${ans}`, `cancel ${fac(a)} and ${fac(c)}`],
  ], () => {
    const x = 7.3, v = (((x - a) * (x - b)) / ((x - c) * (x - d))) * ((k * (x - c)) / (x - a))
    return near(v, (k * (x - b)) / (x - d)) ? null : 'product wrong'
  })
}

/* =================== Equivalent expressions =================== */
function equivex(rng: Rng): Problem {
  const same = rng.chance(0.5), r = nz(rng, -5, 5), s = nz(rng, -5, 5), a = rng.pick([1, 2, 3])
  const mode = rng.pick(['expand', 'rational', 'square'] as const), off = same ? 0 : rng.pick([1, -1, 2])
  if (r === s || r + s === 0) return equivex(rng)
  let A: string, B: string, f: (x: number) => number, g: (x: number) => number, why: string
  if (mode === 'expand') {
    const c = [a, -a * (r + s), a * r * s + off]
    A = `${co(a)}${fac(r)}${fac(s)}`; B = poly(c); f = (x) => a * (x - r) * (x - s); g = (x) => at(c, x); why = `${A} = ${poly([a, -a * (r + s), a * r * s])}`
  } else if (mode === 'rational') {
    const t = [a, -a * s + off]
    A = `{${poly([a, -a * (r + s), a * r * s])}|${lin(1, -r)}}, x ≠ ${nm(r)}`; B = lin(t[0], t[1]); f = (x) => a * (x - s); g = (x) => at(t, x); why = `the numerator factors to ${co(a)}${fac(r)}${fac(s)}, so the fraction is ${lin(a, -a * s)}`
  } else {
    const c = [1, same ? 2 * r : 0, r * r]
    A = `(${lin(1, r)})²`; B = poly(c); f = (x) => (x + r) ** 2; g = (x) => at(c, x); why = `(${lin(1, r)})² = ${poly([1, 2 * r, r * r])}`
  }
  const t = [2, 0, 1, 3, -1].find((x) => x !== r && !near(f(x), g(x))) ?? 0
  const YES = 'yes, they are equal for every allowed x', NO = 'no, they are not equivalent'
  return prob(<>Are these two expressions equivalent?<Eqn s={A} /><Eqn s={B} /></>, [ask(rng, 'Choose one:', same ? YES : NO, [[same ? NO : YES, 'Simplify one of them, or substitute a value into both.'], ['only when x is positive', 'Simplify one of them and compare.'], ['only when x = 1', 'Equivalent expressions agree for every allowed x.']])], [
    [why, 'simplify and compare'], ...(same ? [] : [[`at x = ${nm(t)}: ${nm(f(t))} and ${nm(g(t))}`, 'one value that disagrees is enough to prove they are not equivalent'] as [string, string]]), [same ? YES : NO],
  ], test(same === [0.3, 1.7, 4.4].every((x) => near(f(x), g(x))), 'equivalence wrong'))
}

/* =================== Equation from described transformations =================== */
function transeq(rng: Rng): Problem {
  const a = rng.pick([1, -1, 2, -2, 3, -3]), k = rng.pick([1, 1, -1, 2, 0.5]), d = nz(rng, -6, 6), c = nz(rng, -6, 6), base = rng.pick(['root', 'recip', 'sq', 'f'] as const)
  const E = (A: number, K: number, D: number, C: number) => {
    const kx = K === 1 ? lin(1, -D) : `${co(K)}(${lin(1, -D)})`, tail = ` ${C < 0 ? '−' : '+'} ${Math.abs(C)}`
    if (base === 'root') return `y = ${co(A)}√(${kx.replace(/[()]/g, (m) => (m === '(' ? '[' : ']'))})${tail}`
    if (base === 'sq') return `y = ${co(A)}(${kx})²${tail}`
    if (base === 'recip') return `y = ${A < 0 ? '−' : ''}{${Math.abs(A)}|${kx}}${tail}`
    return `y = ${co(A)}𝑓(${kx})${tail}`
  }
  const words = [a < 0 ? 'reflected in the x-axis' : '', Math.abs(a) !== 1 ? `stretched vertically by a factor of ${Math.abs(a)}` : '', k < 0 ? 'reflected in the y-axis' : '', k === 2 ? 'compressed horizontally by a factor of {1|2}' : k === 0.5 ? 'stretched horizontally by a factor of 2' : '',
    `moved ${Math.abs(d)} ${d > 0 ? 'right' : 'left'}`, `moved ${Math.abs(c)} ${c > 0 ? 'up' : 'down'}`].filter(Boolean).join(', then ')
  const name = { root: 'y = √x', recip: 'y = {1|x}', sq: 'y = x²', f: 'y = 𝑓(x)' }[base]
  // x² and 1 over x hide some reflections and stretches, so keep k = 1 there and the answer stays unique
  const K = base === 'sq' || base === 'recip' ? 1 : k
  if (K !== k) return transeq(rng)
  return prob(<>The graph of {tx(name)} is {tx(words)}. Write the equation of the new graph.</>, [ask(rng, 'The equation:', E(a, k, d, c), [
    [E(a, k, -d, c), 'Moving right by d gives (x − d).'], [E(-a, k, d, c), 'A reflection in the x-axis makes a negative.'], k === 1 ? [E(a, k, d, -c), 'Up is + c, down is − c.'] : [E(a, k === -1 ? 1 : 1 / k, d, c), 'Horizontal changes work backwards: a compression by one half is k = 2, and k < 0 reflects in the y-axis.'], [E(a, k, -d, -c), 'Check both moves.'],
  ])], [
    [`a = ${nm(a)}, k = ${k === 0.5 ? '{1|2}' : nm(k)}, d = ${nm(d)}, c = ${nm(c)}`, 'y = a𝑓[k(x − d)] + c: a and c change y; k and d change x, in the opposite way'], [E(a, k, d, c)],
  ])
}

/* =================== Finance backwards =================== */
const FREQ: [string, number][] = [['annually', 1], ['semi-annually', 2], ['quarterly', 4], ['monthly', 12]]
const dollars = (v: number) => money(v)
function finrate(rng: Rng): Problem {
  const [w, N] = rng.pick(FREQ), pct = rng.pick([2, 3, 4, 5, 6, 8]), i = pct / 100 / N, P = rng.pick([500, 1000, 2000, 2500, 5000, 8000]), yrs = rng.int(2, 10), n = N * yrs, A = P * (1 + i) ** n
  const p2 = (x: number) => `${nm(x, 2)}%`
  if (rng.chance(0.5)) return prob(<>{dollars(P)} grows to {dollars(A)} in {yrs} years, compounded {w}. What is the yearly interest rate?</>, [askNum(rng, 'Yearly rate:', pct, [...(N > 1 ? [[pct / N, 'That is the rate for one compounding period: multiply by the number of periods in a year.'] as [number, string]] : []), [((A / P - 1) / yrs) * 100, 'That is the simple-interest rate. Compound interest needs a root.'], [((A / P) ** (1 / yrs) - 1) * 100 + 0.5, 'The exponent is nt, not the number of years.'], [pct + 1, 'Substitute your rate to check.'], [pct - 0.5, 'Substitute your rate to check.']], p2)], [
    [`${dollars(A)} = ${dollars(P)}⟨1 + {r|n}⟩^{${n}}`, `nt = ${N} × ${yrs} = ${n}`], [`⟨1 + {r|n}⟩^{${n}} = ${nm(A / P, 5)}`, 'divide by the principal'], [`1 + {r|n} = ${nm(A / P, 5)}^{{1|${n}}} ≈ ${nm(1 + i, 5)}`, `take the ${n}th root of both sides (the exponent {1|${n}})`], [`{r|n} ≈ ${nm(i, 5)}, so r ≈ ${N === 1 ? '' : `${N} × ${nm(i, 5)} ≈ `}${nm(pct / 100, 4)}, which is ${nm(pct)}% a year`],
  ], test(near(P * (1 + pct / 100 / N) ** n, A), 'rate wrong'))
  const target = rng.pick([1.5, 2, 3]), exact = Math.log(target) / Math.log(1 + i), nn = Math.ceil(exact), low = (1 + i) ** (nn - 1), hi = (1 + i) ** nn
  if (low > target - 0.002) return finrate(rng) // too close to tell apart by guess and check
  return prob(<>{dollars(P)} is invested at {pct}% a year, compounded {w}. How many compounding periods does it take to grow to at least {dollars(P * target)}?</>, [askNum(rng, 'Number of periods:', nn, [...(N > 1 ? [[Math.ceil(nn / N), 'That is the number of years. The question asks for compounding periods.'] as [number, string]] : [[nn * 2, 'Check the growth factor for this many periods.'] as [number, string]]), [Math.ceil((target - 1) / i), 'That would be simple interest.'], [nn - 1, 'Not quite there yet: check the amount.'], [nn + 3, 'It gets there sooner.']], (x) => nm(x, 0))], [
    [`(${nm(1 + i, 5)})^{nt} = ${target}`, 'divide both sides by the principal; nt is the number of periods'], [`(${nm(1 + i, 5)})^{${nn - 1}} ≈ ${nm(low, 4)} and (${nm(1 + i, 5)})^{${nn}} ≈ ${nm(hi, 4)}`, 'guess and check with a calculator (Grade 12 uses logarithms)'], [`nt = ${nn}`, `the first whole number that reaches ${target}`],
  ], test(low < target && hi >= target - 1e-12, 'periods wrong'))
}
function annpay(rng: Rng): Problem {
  const [w, N] = rng.pick(FREQ.slice(1)), pct = rng.pick([3, 4, 6, 8]), i = pct / 100 / N, yrs = rng.int(2, 6), n = N * yrs, every = { 2: 'every 6 months', 4: 'every 3 months', 12: 'every month' }[N as 2 | 4 | 12]
  const show = (x: number) => dollars(x)
  if (rng.chance(0.5)) {
    const FV = rng.pick([5000, 8000, 10000, 12000, 20000]), R = (FV * i) / ((1 + i) ** n - 1)
    return prob(<>How much must be deposited {every} to have {dollars(FV)} after {yrs} years, if the account earns {pct}% a year, compounded {w}?</>, [{ ask: 'Each deposit:', choices: numChoices(rng, R, [[FV / n, 'The interest helps: solve the annuity formula for R.'], [(FV * i) / (1 - (1 + i) ** -n), 'That uses the present value formula. The goal is an amount in the future.'], [FV / (1 + i) ** n, 'That is a single deposit made today.']], show) }], [
      [`FV = {R[(1 + i)ⁿ − 1]|i}`, `i = ${nm(i, 5)}, n = ${n}`], [`${dollars(FV)} = R × ${nm(((1 + i) ** n - 1) / i, 4)}`], [`R ≈ ${dollars(R)}`, 'divide']], test(near((R * ((1 + i) ** n - 1)) / i, FV), 'payment wrong'))
  }
  const PV = rng.pick([5000, 8000, 12000, 18000, 25000]), R = (PV * i) / (1 - (1 + i) ** -n)
  const total = rng.chance(0.4)
  const sol: [string, string?][] = [[`PV = {R[1 − (1 + i)⁻ⁿ]|i}`, `i = ${nm(i, 5)}, n = ${n}`], [`${dollars(PV)} = R × ${nm((1 - (1 + i) ** -n) / i, 4)}, so R ≈ ${dollars(R)}`, 'divide']]
  const T = <>A loan of {dollars(PV)} at {pct}% a year, compounded {w}, is paid off with equal payments {every} for {yrs} years.</>
  if (total) return prob(<>{T} How much interest is paid in total, to the nearest dollar?</>, [{ ask: 'Total interest:', choices: numChoices(rng, n * R - PV, [[n * R, 'That is everything paid. Subtract the loan.'], [PV * (1 + i) ** n - PV, 'The balance shrinks with each payment, so less interest is charged.'], [(PV * pct * yrs) / 100, 'That is simple interest on the whole loan.']], (x) => `$${Math.round(x).toLocaleString('en-CA')}`) }], [...sol, [`${n} × ${dollars(R)} − ${dollars(PV)} ≈ $${Math.round(n * R - PV).toLocaleString('en-CA')}`, 'total paid minus the amount borrowed']])
  return prob(<>{T} How much is each payment?</>, [{ ask: 'Each payment:', choices: numChoices(rng, R, [[PV / n, 'That pays back the loan with no interest.'], [(PV * i) / ((1 + i) ** n - 1), 'That uses the future value formula. A loan is money you have now.'], [(PV * (1 + i) ** n) / n, 'The balance shrinks with each payment.']], show) }], sol, test(near((R * (1 - (1 + i) ** -n)) / i, PV), 'payment wrong'))
}

export const functionKinds2: Kind[] = [
  { id: 'isfunc', label: 'Is it a function?', group: 'Functions', make: isfunc },
  { id: 'transeq', label: 'Equation from transformations', group: 'Transformations', make: transeq },
  { id: 'quadzeros', label: 'Equation from zeros & a point', group: 'Quadratics', make: quadzeros },
  { id: 'linqpts', label: 'Points where they meet', group: 'Quadratics', make: linqpts },
  { id: 'ratmul', label: 'Multiply rational expressions', group: 'Rational expressions', make: ratmul },
  { id: 'equivex', label: 'Are they equivalent?', group: 'Rational expressions', make: equivex },
]
export const exponentialKinds2: Kind[] = [
  { id: 'expeqn', label: 'Equation of an exponential function', group: 'Exponential', make: expeqn },
  { id: 'expmodel', label: 'Linear, quadratic or exponential?', group: 'Exponential', make: expmodel },
]
export const financeKinds2: Kind[] = [
  { id: 'finrate', label: 'Find the rate or the time', group: 'Finance', make: finrate },
  { id: 'annpay', label: 'Find the payment', group: 'Finance', make: annpay },
]
