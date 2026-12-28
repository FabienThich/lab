/* oxlint-disable react/only-export-components -- question data file */
import type { Rng } from '../../lib/rng'
import { nm, numChoices } from '../fmt'
import { ask, askNum, co, Curve, Eqn, lin, near, nz, par, piS, prob, pt, q, Table, test, tx } from '../kit'
import type { Kind, Problem } from '../types'

/* MHF4U: graphs of log functions, harder exponential equations, change of base; radians, exact values, sinusoids in
   radians, tan and the reciprocal functions; and rates of change from tables and real situations. */

const SUB = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉']
const log = (b: number) => (b === 10 ? 'log' : `log${[...String(b)].map((d) => SUB[+d]).join('')}`)

/* =================== Graphs of log functions =================== */
const logEq = (a: number, b: number, d: number, c: number) => `y = ${co(a)}${Math.abs(a) > 1 ? ' ' : ''}${log(b)}${d ? `(${lin(1, -d)})` : ' x'}${c ? ` ${c < 0 ? '−' : '+'} ${Math.abs(c)}` : ''}`
function loggraph(rng: Rng): Problem {
  const b = rng.pick([2, 3, 10, 2]), a = rng.pick([1, 1, -1, 2, -2]), d = nz(rng, -5, 5), c = rng.int(-4, 4)
  const mode = rng.pick(['domain', 'va', 'xint', 'desc', 'graph'] as const), E = logEq(a, b, d, c)
  const f = (x: number) => (x > d ? (a * Math.log(x - d)) / Math.log(b) + c : NaN)
  const graph = { graph: () => <Curve x={[-8, 12]} y={[-8, 8]} box={18} f={f} vs={[d]} /> }
  if (mode === 'domain') return prob(<>State the domain of<Eqn s={E} /></>, [ask(rng, 'Domain:', `x > ${nm(d)}`, [[`x > ${nm(-d)}`, 'Solve: what is inside the log must be greater than 0.'], [`x ≥ ${nm(d)}`, 'The log of 0 is not defined, so the end is not included.'], ['x > 0', 'The whole bracket must be positive, not just x.'], ['all real numbers', 'You can’t take the log of 0 or of a negative number.']])], [[`${lin(1, -d)} > 0`, 'a power of a positive base is always positive, so only positive numbers have a log'], [`x > ${nm(d)}`]], undefined, graph)
  if (mode === 'va') return prob(<>Find the vertical asymptote of<Eqn s={E} /></>, [ask(rng, 'Vertical asymptote:', `x = ${nm(d)}`, [[`x = ${nm(-d)}`, 'Set the bracket equal to 0.'], [`y = ${nm(d)}`, 'A vertical line is x = …'], [`x = ${nm(c === d ? d + 1 : c)}`, 'c moves the graph up or down: the vertical asymptote doesn’t move.'], [`y = ${nm(c)}`, 'Log functions have no horizontal asymptote.']])], [[`${lin(1, -d)} = 0`, 'y = log x has the asymptote x = 0; moving the graph moves it too'], [`x = ${nm(d)}`]], undefined, graph)
  if (mode === 'xint') {
    const p = -c / a
    if (!Number.isInteger(p) || Math.abs(p) > 3 || b === 10 && Math.abs(p) > 2) return loggraph(rng)
    const n = d * b ** Math.max(0, -p) + b ** Math.max(0, p), dn = b ** Math.max(0, -p), v = q(n, dn)
    return prob(<>Find the x-intercept of<Eqn s={E} /></>, [ask(rng, 'x-intercept:', v, [[q(b ** Math.max(0, p), dn), `That is the bracket: now solve ${lin(1, -d)} = this.`], [q(n - 2 * d * dn, dn), 'Check the sign when you solve for x.'], [nm(b * p + d), `${b} to the exponent ${nm(p)} is not a multiplication.`], [nm(d), 'That is the vertical asymptote.']], () => nm(rng.int(-9, 12)))], [[`${co(a)}${Math.abs(a) > 1 ? ' ' : ''}${log(b)}(${lin(1, -d)}) = ${nm(-c)}`, 'set y = 0'], ...(a === 1 ? [] : [[`${log(b)}(${lin(1, -d)}) = ${nm(p)}`] as [string]]), [`${lin(1, -d)} = ${b}^{${nm(p)}} = ${q(b ** Math.max(0, p), dn)}`, 'write it as a power'], [`x = ${v}`]], test(near(f(n / dn), 0), 'x-intercept wrong'), graph)
  }
  const S = (A: number, D: number, C: number) => [A < 0 ? 'reflect in the x-axis' : '', Math.abs(A) > 1 ? `stretch vertically by a factor of ${Math.abs(A)}` : '', `move ${D > 0 ? 'right' : 'left'} ${Math.abs(D)}`, C ? `move ${C > 0 ? 'up' : 'down'} ${Math.abs(C)}` : ''].filter(Boolean).join(', ')
  if (mode === 'desc') return prob(<>Describe how the graph of {tx(`y = ${log(b)} x`)} is transformed to give<Eqn s={E} /></>, [ask(rng, 'The transformations:', S(a, d, c), [[S(a, -d, c), '(x − d) moves the graph right by d.'], [S(-a, d, c), 'A negative in front reflects in the x-axis.'], [S(a, d, c ? -c : 2), 'c moves the graph up when positive.'], [S(a, -d, c ? -c : 1), 'Check both moves.']])], [[S(a, d, c), 'a stretches and reflects; d moves left or right; c moves up or down'], [`vertical asymptote x = ${nm(d)}`]])
  const B = b === 10 ? 2 : b
  const g = (x: number) => (x > d ? (a * Math.log(x - d)) / Math.log(B) + c : NaN)
  return prob('The dashed line is the vertical asymptote. Which equation matches this graph?', [ask(rng, 'The equation:', logEq(a, B, d, c), [[logEq(a, B, -d, c), 'The bracket is 0 at the asymptote.'], [logEq(-a, B, d, c), 'Is the graph rising or falling?'], [logEq(a, B === 2 ? 3 : 2, d, c), 'Use the second marked point to check the base.'], [logEq(a, B, d, c ? -c : 2), 'Where the bracket is 1, y = c.']])], [
    [`asymptote x = ${nm(d)}, so the bracket is (${lin(1, -d)})`], [`at x = ${nm(d + 1)} the bracket is 1 and log 1 = 0, so y = c = ${nm(c)}`], [`at x = ${nm(d + B)} the bracket is ${B}, so y = a + c = ${nm(a + c)} and a = ${nm(a)}`, `log base ${B} of ${B} is 1`], [logEq(a, B, d, c)],
  ], undefined, { visual: () => <Curve x={[-8, 12]} y={[-8, 8]} box={18} f={g} vs={[d]} dots={[[d + 1, c], [d + B, a + c]]} /> })
}

/* =================== Exponential equations: different bases, common factor, hidden quadratic =================== */
function expbases(rng: Rng): Problem {
  const mode = rng.pick(['two', 'two', 'factor', 'quad', 'quad'] as const)
  if (mode === 'two') {
    const [a, b] = rng.shuffle([2, 3, 5, 7, 4, 6]).slice(0, 2), m = nz(rng, -3, 4), A = Math.log10(a), B = Math.log10(b)
    const x = (m * A) / (B - A)
    if (Math.abs(x) > 40 || Math.abs(x) < 0.15 || Math.log(a) * 2 === Math.log(b) || a * a === b || b * b === a) return expbases(rng)
    return prob(<>Solve, to two decimal places:<Eqn s={`${a}^{${lin(1, m)}} = ${b}^{x}`} /></>, [askNum(rng, 'x =', x, [[-x, 'Check the signs when you collect the x-terms.'], [(m * A) / (B + A), 'Subtract the x-term from both sides.'], [(m * B) / (B - A), 'The constant goes with the base on its own side.'], [m / (b / a - 1), 'Take the log of both sides: you can’t work with the bases directly.']])], [
      [`log ${a}^{${lin(1, m)}} = log ${b}^{x}`, 'take the log of both sides, because the bases don’t match'], [`(${lin(1, m)}) log ${a} = x log ${b}`, 'the power law'], [`${nm(m)} log ${a} = x(log ${b} − log ${a})`, 'collect the x-terms and factor out x'], [`x = {${nm(m)} log ${a}|log ${b} − log ${a}} ≈ ${nm(x)}`]], test(near(Math.pow(a, x + m), Math.pow(b, x)), 'root wrong'))
  }
  const b = rng.pick([2, 2, 3, 5])
  if (mode === 'factor') {
    const m = rng.int(1, b === 2 ? 4 : 2), x = rng.int(0, b === 5 ? 2 : 4), s = rng.pick([1, -1]), F = b ** m + s, R = F * b ** x
    return prob(<>Solve:<Eqn s={`${b}^{${lin(1, m)}} ${s > 0 ? '+' : '−'} ${b}^{x} = ${R}`} /></>, [askNum(rng, 'x =', x, [[x + m, 'That is the exponent of the first power.'], [x + 1, 'Substitute to check.'], [b ** x, `That is ${b}ˣ. Now write it as a power of ${b}.`], [x - 1, 'Substitute to check.']], undefined, () => rng.int(-3, 9))], [
      [`${b}^{x} · ${b}^{${m}} ${s > 0 ? '+' : '−'} ${b}^{x} = ${R}`, 'split the power: adding exponents means multiplying'], [`${b}^{x}(${b ** m} ${s > 0 ? '+' : '−'} 1) = ${R}`, `take out the common factor ${b}ˣ`], [`${b}^{x} = ${b ** x} = ${b}^{${x}}`], [`x = ${x}`]], test(b ** (x + m) + s * b ** x === R, 'root wrong'))
  }
  const p = rng.int(0, b === 5 ? 1 : 2), neg = rng.chance(0.4), r = p + rng.int(1, b === 2 ? 2 : 1), u = b ** r, v = neg ? -rng.int(1, 6) : b ** p, sum = u + v, P = u * v
  const S = (l: number[]) => l.map((z) => `x = ${nm(z)}`).join(' or '), right = neg ? S([r]) : S([p, r])
  const mid = sum === 0 ? '' : ` ${sum > 0 ? '−' : '+'} ${Math.abs(sum) === 1 ? '' : Math.abs(sum)}(${b}^{x})`.replace(/ (\()(.*)\)$/, (m) => m)
  if (sum === 0) return expbases(rng)
  return prob(<>Solve:<Eqn s={`${b}^{2x}${Math.abs(sum) === 1 ? ` ${sum > 0 ? '−' : '+'} ${b}^{x}` : mid} ${P < 0 ? '−' : '+'} ${Math.abs(P)} = 0`} /></>, [ask(rng, 'The solution:', right, [
    [`x = ${nm(Math.min(u, v))} or x = ${nm(Math.max(u, v))}`, `Those are the values of ${b}ˣ, not of x.`], neg ? [S([r, -r]), `${b}ˣ is never negative, so one root of the quadratic gives nothing.`] : [S([r]), 'Both roots of the quadratic are positive, so both give an x.'], [S([-r]), 'Substitute to check.'], ['no solution', `One root of the quadratic is positive, so ${b}ˣ can equal it.`]])], [
    [`u² ${sum > 0 ? '−' : '+'} ${Math.abs(sum) === 1 ? '' : Math.abs(sum)}u ${P < 0 ? '−' : '+'} ${Math.abs(P)} = 0`, `let u = ${b}ˣ, so ${b}²ˣ = u²`], [`(u − ${u})(u ${v > 0 ? '−' : '+'} ${Math.abs(v)}) = 0`], [`${b}^{x} = ${u} or ${b}^{x} = ${nm(v)}`], [right, neg ? `a power of ${b} is never negative, so reject ${nm(v)}` : `write ${u} and ${v} as powers of ${b}`]], test(near(u * u - sum * u + P, 0), 'root wrong'))
}
function chbase(rng: Rng): Problem {
  const b = rng.pick([2, 3, 4, 5, 6, 7, 8, 9]), a = rng.int(2, 90), v = Math.log(a) / Math.log(b)
  if (Number.isInteger(Math.round(v * 6 * 1e6) / 1e6)) return chbase(rng)
  const d3 = (x: number) => nm(x, 2)
  if (rng.chance(0.35)) {
    const c = rng.pick([2, 3, 5, 7])
    return prob(<>Write as a single logarithm:<Eqn s={`{log ${a}|log ${c}}`} /></>, [ask(rng, 'Single logarithm:', `${log(c)} ${a}`, [[`log ⟨{${a}|${c}}⟩`, 'That would be log a − log b, not one log divided by another.'], [`${log(a)} ${c}`, 'The base comes from the denominator.'], [`log ${a - c > 1 ? a - c : a + c}`, 'You can’t subtract the numbers.'], [`${c} log ${a}`, 'The denominator becomes the base.']])], [[`${log(c)} ${a}`, 'if cˣ = a, then x log c = log a, so x is one log divided by the other']])
  }
  return prob(<>Evaluate to two decimal places: {log(b)} {a}</>, [askNum(rng, 'The value:', v, [[1 / v, 'The base goes in the denominator.'], [Math.log10(a / b), 'Divide the logs; don’t take the log of the quotient.'], [a / b, 'Use logs: which exponent turns the base into this number?'], [Math.log10(a) - Math.log10(b) + 1, 'Divide the two logs.']], d3)], [[`${log(b)} ${a} = {log ${a}|log ${b}}`, `if ${b}ˣ = ${a}, take the log of both sides: x log ${b} = log ${a}`], [`≈ ${d3(v)}`, `${b}^{${d3(v)}} ≈ ${a}`]], test(near(b ** v, a), 'log wrong'))
}

/* =================== Radians =================== */
const ANG: [number, number][] = [[1, 6], [1, 4], [1, 3], [1, 2], [2, 3], [3, 4], [5, 6], [1, 1], [7, 6], [5, 4], [4, 3], [3, 2], [5, 3], [7, 4], [11, 6], [2, 1]]
function radconv(rng: Rng): Problem {
  const mode = rng.pick(['toRad', 'toDeg', 'dec'] as const)
  if (mode === 'dec') {
    const r = rng.int(2, 60) / 10, deg = (r * 180) / Math.PI
    if (Math.abs(deg - 180) < 10) return radconv(rng)
    return prob(<>Change {nm(r)} radians to degrees, to one decimal place.</>, [askNum(rng, 'In degrees:', deg, [[(r * Math.PI) / 180, 'Multiply by 180 over π.'], [r * 180, 'Divide by π too: π radians is 180°.'], [(r * 360) / Math.PI, 'π radians is 180°, not 360°.']], (x) => `${nm(x, x < 1 ? 3 : 1)}°`)], [[`${nm(r)} × {180°|π}`, 'π radians = 180°'], [`≈ ${nm(deg, 1)}°`]])
  }
  const [n, d] = rng.chance(0.4) ? [rng.pick([1, 2, 5, 7, 11, 13]), rng.pick([9, 5, 12, 10, 18])] : rng.pick(ANG), s = rng.chance(0.2) ? -1 : 1, deg = (s * n * 180) / d, dg = (x: number) => `${nm(x)}°`
  if (!Number.isInteger(deg)) return radconv(rng)
  if (mode === 'toDeg') return prob(<>Change to degrees:<Eqn s={piS(s * n, d)} /></>, [askNum(rng, 'In degrees:', deg, [[deg * 2, 'π radians is 180°, not 360°.'], [180 - deg === deg ? 45 : 180 - deg, 'Replace π by 180°.'], [deg / 2, 'Replace π by 180°.'], [deg + 15, 'Replace π by 180° and calculate again.']], dg)], [[`{${s * n < 0 ? '−' : ''}${n === 1 ? '' : `${n} × `}180°|${d}}`.replace('|1}', '|1}'), 'replace π by 180°'], [`= ${dg(deg)}`]])
  return prob(<>Change {dg(deg)} to radians. Leave your answer in terms of π.</>, [ask(rng, 'In radians:', piS(s * n, d), [[piS(s * n, 2 * d), 'π radians is 180°, not 360°.'], [piS(2 * s * n, d), 'Divide by 180°, not by 90°.'], [piS(s * d, n), 'The degrees go in the numerator.'], [piS(-s * n, d), 'Keep the sign.']], () => piS(s * rng.int(1, 11), rng.pick([3, 4, 5, 6, 12])))], [[`${dg(deg)} × {π|180°}`, 'π radians = 180°, so this multiplies by 1'], [`= ${piS(s * n, d)}`]], test(near((s * n * 180) / d, deg), 'conversion wrong'))
}
function arclen(rng: Rng): Problem {
  const r = rng.int(2, 20), th = rng.int(4, 50) / 10, a = r * th, mode = rng.pick(['a', 'r', 'th', 'exact', 'speed'] as const), cm = (x: number) => `${nm(x)} cm`
  if (mode === 'a') return prob(<>A circle has radius {r} cm. How long is the arc cut off by a central angle of {nm(th)} radians?</>, [askNum(rng, 'Arc length:', a, [[r / th, 'Multiply the radius by the angle.'], [(th / 360) * 2 * Math.PI * r, 'The angle is already in radians: multiply by the radius.'], [(r * r * th) / 2, 'That is the area of the sector.'], [2 * Math.PI * r, 'That is the whole circumference.']], cm)], [['a = rθ', 'an angle of 1 radian cuts off an arc as long as the radius'], [`a = ${r} × ${nm(th)} = ${cm(a)}`]])
  if (mode === 'r') return prob(<>A central angle of {nm(th)} radians cuts off an arc {cm(a)} long. What is the radius?</>, [askNum(rng, 'Radius:', r, [[a * th, 'Divide the arc length by the angle.'], [a / (2 * Math.PI), 'That treats the arc as a whole circle.'], [th / a, 'Divide the arc length by the angle.']], cm)], [['a = rθ'], [`r = {${nm(a)}|${nm(th)}} = ${cm(r)}`, 'divide both sides by θ']], test(near(r * th, a), 'radius wrong'))
  if (mode === 'th') return prob(<>In a circle of radius {r} cm, an arc is {cm(a)} long. What is the central angle, in radians?</>, [askNum(rng, 'θ =', th, [[r / a, 'The angle is the arc divided by the radius.'], [(th * 180) / Math.PI, 'That is in degrees.'], [a * r, 'Divide the arc by the radius.']])], [['θ = {a|r}', 'radian measure counts how many radii fit along the arc'], [`θ = {${nm(a)}|${r}} = ${nm(th)}`]])
  if (mode === 'exact') {
    const [n, d] = rng.pick(ANG.slice(0, 15)), deg = (n * 180) / d
    return prob(<>A circle has radius {r} cm. Find the exact length of the arc cut off by a central angle of {deg}°.</>, [ask(rng, 'Arc length:', `${piS(r * n, d)} cm`, [[`${nm(r * deg)} cm`, 'a = rθ only works when θ is in radians.'], [`${piS(r * r * n, 2 * d)} cm`, 'That is the area of the sector (check: units would be cm²).'], [`${piS(n, d)} cm`, 'Multiply by the radius.'], [`${piS(2 * r * n, d)} cm`, 'Change the angle to radians: 180° = π.']], () => `${piS(r * rng.int(1, 11), rng.pick([3, 4, 6]))} cm`)], [[`θ = ${piS(n, d)}`, 'change to radians first'], [`a = rθ = ${piS(r * n, d)} cm`]])
  }
  const rpm = rng.pick([10, 12, 15, 20, 30, 45, 60, 90, 120]), w = 2 * rpm
  return prob(<>A wheel makes {rpm} revolutions per minute. What is its angular velocity in radians per second?</>, [ask(rng, 'Angular velocity:', `${piS(w, 60)} rad/s`, [[`${piS(w, 1)} rad/s`, 'That is in radians per minute.'], [`${piS(rpm, 60)} rad/s`, 'One revolution is 2π radians.'], [`${nm(rpm / 60)} rad/s`, 'Change revolutions to radians: multiply by 2π.'], [`${piS(rpm * 60)} rad/s`, 'Divide by 60 to go from minutes to seconds.']], () => `${piS(rng.int(1, 9), rng.pick([2, 3, 4]))} rad/s`)], [[`${rpm} × 2π = ${piS(w, 1)} rad/min`, 'one revolution is 2π radians'], [`{${piS(w, 1)}|60} = ${piS(w, 60)} rad/s`, '60 seconds in a minute']])
}
type Fn = 'sin' | 'cos' | 'tan' | 'csc' | 'sec' | 'cot'
/** exact values of sin at 0, 30, 45, 60, 90 and so on, chosen by size */
const EXACT: [number, string][] = [[0, '0'], [0.5, '{1|2}'], [Math.SQRT1_2, '{√2|2}'], [Math.sqrt(3) / 2, '{√3|2}'], [1, '1'], [Math.sqrt(3) / 3, '{√3|3}'], [Math.sqrt(3), '√3'], [2, '2'], [Math.SQRT2, '√2'], [2 / Math.sqrt(3), '{2√3|3}']]
const ex = (v: number) => { if (!Number.isFinite(v) || Math.abs(v) > 1e6) return 'not defined'; const e = EXACT.find(([x]) => near(x, Math.abs(v))); if (!e) throw new Error(`no exact value for ${v}`); return `${v < -1e-9 ? '−' : ''}${e[1]}` }
const val = (f: Fn, t: number) => { const s = Math.abs(Math.sin(t)) < 1e-9 ? 0 : Math.sin(t), c = Math.abs(Math.cos(t)) < 1e-9 ? 0 : Math.cos(t); return { sin: s, cos: c, tan: s / c, csc: 1 / s, sec: 1 / c, cot: c / s }[f] }
const RECIP: Record<Fn, Fn> = { sin: 'csc', cos: 'sec', tan: 'cot', csc: 'sin', sec: 'cos', cot: 'tan' }, CO: Record<Fn, Fn> = { sin: 'cos', cos: 'sin', tan: 'cot', csc: 'sec', sec: 'csc', cot: 'tan' }
function radexact(rng: Rng): Problem {
  const [n, d] = rng.pick(ANG), f = rng.pick(['sin', 'cos', 'tan', 'csc', 'sec', 'cot'] as const), t = (n * Math.PI) / d, v = val(f, t), A = piS(n, d)
  const quad = d <= 2 ? null : t < Math.PI / 2 ? 'I' : t < Math.PI ? 'II' : t < 1.5 * Math.PI ? 'III' : 'IV', prim = ['csc', 'sec', 'cot'].includes(f) ? RECIP[f] : f
  const flip = ex(v) === 'not defined' ? '1' : v === 0 ? 'not defined' : ex(-v)
  return prob(<>Find the exact value:<Eqn s={d === 1 ? `${f} ${A}` : `${f} ⟨${A}⟩`} /></>, [ask(rng, 'The exact value:', ex(v), [[flip, 'Check the sign with the CAST rule.'], [ex(val(CO[f], t)), 'Check which side of the special triangle you need.'], [ex(val(RECIP[f], t)), 'That is the reciprocal.'], [v === 0 ? '−1' : '0', 'Use a special triangle or the unit circle.']], () => { const e = rng.pick(EXACT)[1]; return rng.chance(0.4) && e !== '0' ? `−${e}` : e })], [
    ...(quad ? [[`${A} is in quadrant ${quad}, with a related angle of ${piS(1, d)}`, `that is ${180 / d}°: use the special triangle`] as [string, string]] : [[`${A} is on an axis: read the point ${pt(Math.round(Math.cos(t)), Math.round(Math.sin(t)))} on the unit circle`, 'x is the cosine and y is the sine'] as [string, string]]),
    ...(prim !== f ? [[`${prim} ⟨${A}⟩ = ${ex(val(prim, t))}`, `${f} is the reciprocal of ${prim}`] as [string, string]] : []), [`${f} ⟨${A}⟩ = ${ex(v)}`, ex(v) === 'not defined' ? 'you can’t divide by 0' : quad ? 'the sign comes from the quadrant' : undefined] as [string, string],
  ])
}

/* =================== Sinusoids in radians =================== */
/** k as a string: 2, {1|2} */
const kS = ([n, d]: [number, number]) => q(n, d)
function sinEq(a: number, fn: string, k: [number, number], sh: [number, number] | null, c: number) {
  const one = k[0] === k[1], K = one ? '' : kS(k), tail = c ? ` ${c < 0 ? '−' : '+'} ${Math.abs(c)}` : ''
  const inner = !sh ? `${K}x` : `x ${sh[0] < 0 ? '+' : '−'} ${piS(Math.abs(sh[0]), sh[1])}`
  return `y = ${co(a)}${a === 1 || a === -1 ? '' : ' '}${fn} ${!sh ? (k[1] > 1 ? `⟨${inner}⟩` : inner) : one ? `⟨${inner}⟩` : `⟨${K}⟨${inner}⟩⟩`}${tail}`
}
const KS: [number, number][] = [[1, 1], [2, 1], [3, 1], [4, 1], [1, 2], [1, 3], [2, 3]]
function radsin(rng: Rng): Problem {
  const a = rng.pick([2, 3, 4, 5, -2, -3]), fn = rng.pick(['sin', 'cos']), k = rng.pick(KS), sh: [number, number] = [rng.pick([1, -1, 1, -1, 2]), rng.pick([2, 3, 4, 6])], c = nz(rng, -5, 5)
  const eq = sinEq(a, fn, k, sh, c), A = Math.abs(a), mode = rng.pick(['period', 'shift', 'range', 'findk'] as const)
  const P = piS(2 * k[1], k[0]), sw = ([n, d]: [number, number]) => `${piS(Math.abs(n), d)} ${n > 0 ? 'right' : 'left'}`
  if (mode === 'findk') return prob(<>A sinusoidal function has a period of {tx(P)}. Find k in y = a sin [k(x − d)] + c.</>, [ask(rng, 'k =', kS(k), [[kS([k[1], k[0]]), 'k is 2π divided by the period.'], [kS([2 * k[0], k[1]]), 'k is 2π divided by the period.'], [P, 'That is the period.'], [kS([k[0], 2 * k[1]]), 'Use 2π, not π.']], () => q(rng.int(1, 7), rng.pick([1, 2, 3])))], [['period = {2π|k}, so k = {2π|period}', 'k counts how many cycles fit in 2π'], [`k = ${kS(k)}`]])
  if (mode === 'period') return prob(<>Find the period, in radians:<Eqn s={eq} /></>, [ask(rng, 'period =', P, [[piS(2 * k[0], k[1]), 'Divide 2π by k; don’t multiply.'], [piS(k[1], k[0]), 'One cycle of sine is 2π long, not π.'], [kS(k), 'That is k. The period is 2π divided by k.'], [`${nm((360 * k[1]) / k[0])}`, 'That is in degrees.']], () => piS(rng.int(1, 8), rng.pick([1, 2, 3])))], [[`period = {2π|k}, with k = ${kS(k)}`, 'one cycle of sin x or cos x is 2π; k fits k cycles into that length'], [`period = ${P}`]])
  if (mode === 'shift') return prob(<>Find the phase shift:<Eqn s={eq} /></>, [ask(rng, 'phase shift:', sw(sh), [[sw([-sh[0], sh[1]]), '(x − d) moves the graph right by d.'], [sw([sh[0] * k[1], sh[1] * k[0]]), 'k is already factored out, so the shift is what is subtracted from x.'], [`${Math.abs(c)} ${c > 0 ? 'up' : 'down'}`, 'That is the vertical shift.'], [sw([sh[0] * k[0], sh[1] * k[1]]), 'k is already factored out: read the shift directly.']], () => sw([rng.pick([1, -1]), rng.pick([2, 3, 4, 5, 6])]))], [[`x ${sh[0] < 0 ? '+' : '−'} ${piS(Math.abs(sh[0]), sh[1])}`, 'the inside bracket is (x − d)'], [sw(sh)]])
  const R = (lo: number, hi: number) => `${nm(lo)} ≤ y ≤ ${nm(hi)}`
  return prob(<>Find the range:<Eqn s={eq} /></>, [ask(rng, 'Range:', R(c - A, c + A), [[R(-A, A), 'Add the vertical shift to both ends.'], [R(c, c + A), 'It goes the same distance below the axis as above.'], ['all real numbers', 'Sine and cosine stay between −1 and 1.'], [R(-c - A, -c + A), 'Check the sign of the vertical shift.']], () => R(c - A - 1, c + A + rng.pick([1, 2])))], [[`amplitude = ${A}, axis: y = ${nm(c)}`], [`${nm(c)} − ${A} = ${nm(c - A)} and ${nm(c)} + ${A} = ${nm(c + A)}`, 'sin and cos go from −1 to 1, so the graph goes one amplitude below and above its axis'], [R(c - A, c + A)]])
}
export const piLab = (v: number) => { const n = Math.round(v / Math.PI); return Math.abs(v / Math.PI - n) > 0.01 ? '' : n === 0 ? '0' : piS(n) }
function radgraph(rng: Rng): Problem {
  const a = rng.pick([2, 3, 4, -2, -3]), fn = rng.pick(['sin', 'cos'] as const), k = rng.pick([[1, 1], [2, 1], [1, 2]] as [number, number][]), c = rng.int(-2, 3), kv = k[0] / k[1]
  const E = (A: number, F: string, K: [number, number], C: number) => sinEq(A, F, K, null, C), f = (x: number) => a * (fn === 'sin' ? Math.sin(kv * x) : Math.cos(kv * x)) + c
  const other: [number, number] = k[0] === 2 ? [1, 2] : k[1] === 2 ? [2, 1] : [2, 1]
  return prob('Which equation matches this graph? (x is in radians.)', [ask(rng, 'The equation:', E(a, fn, k, c), [[E(a, fn === 'sin' ? 'cos' : 'sin', k, c), 'Where does the graph cross the y-axis? Sine starts on its axis, cosine at a maximum or minimum.'], [E(a, fn, other, c), 'k is 2π divided by the period.'], [E(-a, fn, k, c), 'Check which way it goes from x = 0.'], [E(a, fn, k, c === 0 ? 1 : -c), 'c is the height of the axis.'], [E(2 * a, fn, k, c), 'The amplitude is half of max − min.']])], [
    [`max: ${nm(c + Math.abs(a))}, min: ${nm(c - Math.abs(a))}`], [`amplitude = ${Math.abs(a)}, axis: y = ${nm(c)}`, 'half the difference, and halfway between'], [`period = ${piS(2 * k[1], k[0])}, so k = ${kS(k)}`, 'k = {2π|period}'], [E(a, fn, k, c), fn === 'sin' ? `at x = 0 it is on its axis, going ${a > 0 ? 'up' : 'down'}` : `at x = 0 it is at its ${a > 0 ? 'maximum' : 'minimum'}`],
  ], undefined, { visual: () => <Curve x={[-Math.PI, 4 * Math.PI]} y={[-6, 8]} xs={Math.PI / 2} xLabel={piLab} box={30} f={f} /> })
}
function radapp(rng: Rng): Problem {
  const half = rng.pick([3, 4, 5, 6, 8, 10, 12, 15]), T = 2 * half, A = rng.int(2, 9), c = A + rng.int(1, 12), wheel = rng.chance(0.5)
  const s = wheel ? -1 : 1, f = (t: number) => s * A * Math.cos((Math.PI / half) * t) + c, eq = `h = ${s < 0 ? '−' : ''}${A} cos ⟨${piS(1, half)}t⟩ + ${c}`, unit = wheel ? 'seconds' : 'hours'
  const E = (a: number, h: number, d: number) => `h = ${a < 0 ? '−' : ''}${Math.abs(a)} cos ⟨${piS(1, h)}t⟩ + ${d}`
  const intro = wheel ? <>The height of a seat on a Ferris wheel, in metres, after t seconds is<Eqn s={eq} /></> : <>The depth of the water in a harbour, in metres, t hours after high tide is<Eqn s={eq} /></>
  const mode = rng.pick(['value', 'period', 'model', 'when', 'extreme'] as const), m = (x: number) => `${nm(x)} m`
  if (mode === 'value') {
    const t = rng.int(1, T - 1), v = f(t), dg = s * A * Math.cos((((Math.PI / half) * t) * Math.PI) / 180) + c
    if (t % half === 0) return radapp(rng)
    return prob(<>{intro}Find the {wheel ? 'height' : 'depth'} when t = {t}, to two decimal places.</>, [askNum(rng, wheel ? 'Height:' : 'Depth:', v, [[dg, 'Set your calculator to radians.'], [2 * c - v, 'Check the sign of the cosine.'], [v - c, 'Add the vertical shift.'], [c, 'Evaluate the cosine first.']], m)], [[`h = ${s < 0 ? '−' : ''}${A} cos ⟨${piS(t, half)}⟩ + ${c}`, 'calculator in radian mode'], [`h ≈ ${m(v)}`]])
  }
  if (mode === 'period') return prob(<>{intro}How long does one full cycle take?</>, [askNum(rng, 'One cycle:', T, [[half, 'The period is 2π divided by k.'], [T * 2, 'The period is 2π divided by k.'], [2 * A, 'That is the difference between the highest and lowest values.'], [c, 'That is the height of the axis.']], (x) => `${nm(x)} ${unit}`)], [[`period = {2π|k}, with k = ${piS(1, half)}`], [`= 2π × {${half}|π} = ${T} ${unit}`]])
  if (mode === 'extreme') return prob(<>{intro}What is the {wheel ? 'maximum height' : 'minimum depth'}?</>, [askNum(rng, wheel ? 'max:' : 'min:', wheel ? c + A : c - A, [[wheel ? c - A : c + A, wheel ? 'That is the minimum.' : 'That is the maximum.'], [A, 'That is the amplitude.'], [c, 'That is the height of the axis.'], [2 * A, 'That is max − min.']], m)], [['cosine goes from −1 to 1'], [wheel ? `max: ${c} + ${A} = ${m(c + A)}` : `min: ${c} − ${A} = ${m(c - A)}`]])
  if (mode === 'when') {
    // s·cos = 1/2 → for the tide T/6, for the wheel (−cos = 1/2) T/3
    const t = wheel ? T / 3 : T / 6, H = c + A / 2, r2 = (x: number) => `${nm(x)} ${wheel ? 's' : 'h'}`
    return prob(<>{intro}When is the {wheel ? 'height' : 'depth'} first {m(H)}?</>, [askNum(rng, 'First time:', t, [[wheel ? T / 6 : T / 3, `Solve for the cosine first: it is ${wheel ? '−' : ''}one half.`], [T - t, 'That is the second time.'], [T / 4, 'That is when it is at the height of its axis.'], [(t * 180) / Math.PI, 'Set your calculator to radians.']], r2)], [[`cos ⟨${piS(1, half)}t⟩ = ${wheel ? '−' : ''}{1|2}`, 'isolate the cosine'], [`${piS(1, half)}t = ${wheel ? piS(2, 3) : piS(1, 3)}`, 'exact value from the special triangle'], [Number.isInteger(t) ? `t = ${r2(t)}` : `t = ${q(wheel ? 2 * half : half, 3)} ≈ ${r2(t)}`]], test(near(f(t), H), 'time wrong'))
  }
  return prob(wheel ? <>A Ferris wheel has its lowest seat {c - A} m above the ground and its highest seat {c + A} m above the ground. It turns once every {T} seconds, and a rider gets on at the bottom. Which equation gives the rider’s height after t seconds?</> : <>The water in a harbour is {c + A} m deep at high tide and {c - A} m deep at low tide. High tides are {T} hours apart. Which equation gives the depth t hours after high tide?</>, [ask(rng, 'The equation:', E(s * A, half, c), [[E(-s * A, half, c), wheel ? 'It starts at the lowest point.' : 'It starts at the highest point.'], [E(s * A, 2 * half, c), 'k is 2π divided by the period.'], [E(s * 2 * A, half, c), 'The amplitude is half of max − min.'], [E(s * A, half, A === c ? c + 1 : A), 'The axis is halfway between the highest and lowest values.']], () => E(s * (A + 1), half, c + 1))], [[`amplitude = {${c + A} − ${c - A}|2} = ${A}, axis: ${c}`], [`k = {2π|${T}} = ${piS(1, half)}`], [eq, wheel ? 'it starts at a minimum, so use −cos' : 'it starts at a maximum, so use cos']])
}

/* =================== Graphs of tan, csc, sec, cot =================== */
function recgraph(rng: Rng): Problem {
  const fn = rng.pick(['tan', 'csc', 'sec', 'cot'] as const), k = rng.pick([[1, 1], [2, 1], [3, 1], [1, 2]] as [number, number][]), mode = rng.pick(['which', 'va', 'period', 'range', 'zeros'] as const)
  const kx = k[0] === k[1] ? 'x' : k[1] > 1 ? '⟨{1|2}x⟩' : `${k[0]}x`, why = { tan: 'tan x = {sin x|cos x}', cot: 'cot x = {cos x|sin x}', csc: 'csc x = {1|sin x}', sec: 'sec x = {1|cos x}' }[fn], den = fn === 'tan' || fn === 'sec' ? 'cos' : 'sin'
  const f = (x: number) => ({ tan: Math.tan(x), cot: 1 / Math.tan(x), csc: 1 / Math.sin(x), sec: 1 / Math.cos(x) })[fn]
  if (mode === 'which') {
    const a = rng.pick([1, 1, 2, 3])
    const h = (l: string) => ({ tan: 'tan is 0 at x = 0 and always rises.', cot: 'cot has an asymptote at x = 0 and always falls.', csc: 'csc has an asymptote at x = 0, because sin 0 = 0.', sec: 'sec 0 = 1, because cos 0 = 1.' })[l as 'tan']
    return prob('Which equation matches this graph? (x is in radians.)', [ask(rng, 'The equation:', `y = ${co(a)}${a > 1 ? ' ' : ''}${fn} x`, ['tan', 'csc', 'sec', 'cot'].filter((l) => l !== fn).map((l) => [`y = ${co(a)}${a > 1 ? ' ' : ''}${l} x`, h(l)]))], [[why, `it has a vertical asymptote wherever ${den} x = 0`], [`y = ${co(a)}${a > 1 ? ' ' : ''}${fn} x`, h(fn)]], undefined, { visual: () => <Curve x={[-2 * Math.PI, 2 * Math.PI]} y={[-6, 6]} xs={Math.PI / 2} xLabel={piLab} box={30} f={(x) => a * f(x)} /> })
  }
  if (mode === 'va') {
    const [n, d] = den === 'cos' ? [k[1], 2 * k[0]] : [k[1], k[0]]
    return prob(<>Find the first vertical asymptote to the right of x = 0:<Eqn s={`y = ${fn} ${kx}`} /></>, [ask(rng, 'Vertical asymptote:', `x = ${piS(n, d)}`, [[`x = ${den === 'cos' ? piS(k[1], k[0]) : piS(k[1], 2 * k[0])}`, `Where is ${den} equal to 0?`], [`x = ${piS(n * k[0] * k[0], d * k[1] * k[1])}`, 'Divide by k; don’t multiply.'], [`x = ${piS(2 * n, d)}`, 'There is one closer to 0.'], [`y = ${piS(n, d)}`, 'A vertical line is x = …']], () => `x = ${piS(rng.int(1, 5), rng.pick([3, 4, 5]))}`)], [[why, `not defined wherever ${den} is 0`], [`${k[0] === k[1] ? 'x' : `${kS(k)}x`} = ${den === 'cos' ? '{π|2}' : 'π'}`, `the first positive angle where ${den} is 0`], [`x = ${piS(n, d)}`]])
  }
  if (mode === 'period') {
    const base = fn === 'tan' || fn === 'cot' ? 1 : 2
    return prob(<>Find the period, in radians:<Eqn s={`y = ${fn} ${kx}`} /></>, [ask(rng, 'period =', piS(base * k[1], k[0]), [[piS((3 - base) * k[1], k[0]), base === 1 ? 'tan and cot repeat every π.' : 'csc and sec repeat every 2π, like sin and cos.'], [piS(base * k[0], k[1]), 'Divide by k; don’t multiply.'], [piS(base * k[1], 4 * k[0]), 'Divide the basic period by k.'], [piS(4 * k[1], k[0]), 'Divide the basic period by k.']], () => piS(rng.int(1, 7), rng.pick([1, 2, 3, 5])))], [[`y = ${fn} x has period ${piS(base)}`, base === 1 ? 'half a turn flips the signs of both sin and cos, so their quotient is unchanged' : `it repeats exactly when ${den} x does`], [`{${piS(base)}|${k[0] === k[1] ? 1 : kS(k)}} = ${piS(base * k[1], k[0])}`]])
  }
  if (mode === 'range') {
    const a = rng.pick([1, 2, 3, 4, 5]), all = 'all real numbers', gap = `y ≤ ${nm(-a)} or y ≥ ${a}`, isAll = fn === 'tan' || fn === 'cot'
    return prob(<>State the range:<Eqn s={`y = ${co(a)}${a > 1 ? ' ' : ''}${fn} x`} /></>, [ask(rng, 'Range:', isAll ? all : gap, [[isAll ? gap : all, isAll ? 'tan and cot take every value.' : 'A reciprocal of a number between −1 and 1 is never between −1 and 1.'], [`${nm(-a)} ≤ y ≤ ${a}`, 'That is the range for sine and cosine.'], ['y ≠ 0', 'Think about the graph between two asymptotes.']])], [[why, isAll ? 'between two asymptotes it goes from one infinity to the other' : `${den} x is between −1 and 1, so its reciprocal is at least 1 in size`], [isAll ? all : gap]])
  }
  const Z = { tan: 'where sin x = 0', cot: 'where cos x = 0', csc: 'it has none', sec: 'it has none' }[fn]
  return prob(<>Where are the x-intercepts of y = {fn} x?</>, [ask(rng, 'x-intercepts:', Z, ['where sin x = 0', 'where cos x = 0', 'it has none', 'at every multiple of {π|4}'].filter((z) => z !== Z).map((z) => [z, 'A fraction is 0 only when its numerator is 0.']))], [[why, 'a fraction is 0 only when its numerator is 0'], [Z, fn === 'csc' || fn === 'sec' ? 'the numerator is 1, which is never 0' : undefined]] as [string, string?][])
}

/* =================== Rates of change from tables and situations =================== */
function rocctx(rng: Rng): Problem {
  const [name, x, y, ux, uy, f, st] = rng.pick([
    ['The height of a ball', 't', 'h', 's', 'm', (() => { const v = rng.int(18, 30), c = rng.int(1, 6); return (t: number) => -4.9 * t * t + v * t + c })(), 0.5],
    ['The population of a town', 't', 'P', 'years', 'people', (() => { const p = rng.int(20, 80) * 100, r = 1 + rng.pick([0.02, 0.04, 0.05, -0.03]); return (t: number) => Math.round(p * r ** t) })(), 2],
    ['The temperature of a cup of tea', 't', 'T', 'min', '°C', (() => { const d = rng.int(55, 70), k = rng.pick([0.9, 0.93, 0.95]); return (t: number) => Math.round((21 + d * k ** t) * 10) / 10 })(), 2],
    ['The volume of water in a tank', 't', 'V', 'min', 'L', (() => { const v = rng.int(8, 20) * 100, n = rng.pick([30, 40, 50]); return (t: number) => Math.round(v * (1 - t / n) ** 2) })(), 5],
  ] as [string, string, string, string, string, (t: number) => number, number][])
  const xs = [0, 1, 2, 3, 4, 5].map((i) => i * st), ys = xs.map((v) => Math.round(f(v) * 100) / 100), U = (v: number) => `${nm(v)} ${uy}/${ux.replace(/s$/, (m) => (ux === 's' ? 's' : m === 's' ? '' : m))}`
  const T = <Table rows={[[`${x} (${ux})`, xs.map((v) => nm(v))], [`${y} (${uy})`, ys.map((v) => nm(v))]]} />
  const mode = rng.pick(['aroc', 'iroc', 'iroc', 'mean'] as const)
  if (mode === 'mean') {
    const i = rng.int(1, 4), r = (ys[i + 1] - ys[i - 1]) / (2 * st)
    if (Math.abs(r) < 0.05) return rocctx(rng)
    const up = r > 0, W = (g: boolean, n: string) => `it is ${g ? 'increasing' : 'decreasing'} at about ${nm(Math.abs(r))} ${n}`
    const per = U(0).slice(2)
    return prob(<>{name} is {y}({x}). At {x} = {nm(xs[i])}, the instantaneous rate of change is about {U(r)}. What does this mean?</>, [ask(rng, 'It means:', W(up, per), [[W(!up, per), 'A positive rate means increasing; a negative rate means decreasing.'], [`its value is about ${nm(r)} ${uy}`, 'A rate is a change per unit, not the value itself.'], [`it has changed by ${nm(r)} ${uy} since the start`, 'It is the rate at that moment, not the total change.']])], [[W(up, per), 'the sign gives the direction; the units are the units of y per unit of x']])
  }
  if (mode === 'aroc') {
    const i = rng.int(0, 3), j = rng.int(i + 1, 5), dy = ys[j] - ys[i], dx = xs[j] - xs[i], r = dy / dx
    if (Math.abs(r) < 0.05) return rocctx(rng)
    return prob(<>{name}:{T}Find the average rate of change from {x} = {nm(xs[i])} to {x} = {nm(xs[j])}.</>, [{ ask: 'Average rate of change:', choices: numChoices(rng, r, [[-r, 'Later value minus earlier value, in both the top and the bottom.'], [dy, 'Divide by the change in time.'], [ys[j] / xs[j], 'Use the changes, not the values themselves.'], [dx / dy, 'Change in y over change in x.']], U) }], [[`{${nm(ys[j])} − ${nm(ys[i])}|${nm(xs[j])} − ${nm(xs[i])}}`, 'the slope of the secant'], [`= {${nm(dy)}|${nm(dx)}} ≈ ${U(r)}`]])
  }
  const i = rng.int(1, 4), r = (ys[i + 1] - ys[i - 1]) / (2 * st)
  if (Math.abs(r) < 0.05) return rocctx(rng)
  return prob(<>{name}:{T}Use a centred interval to estimate the instantaneous rate of change at {x} = {nm(xs[i])}.</>, [{ ask: 'Instantaneous rate of change:', choices: numChoices(rng, r, [[-r, 'Later value minus earlier value.'], [ys[i] / xs[i], 'Use the change around this time, not the value itself.'], [(ys[i + 1] - ys[i - 1]) / st, 'The centred interval is two steps wide.'], [(ys[i] - ys[0]) / xs[i], 'That is the average rate since the start.']], U) }], [[`use ${x} = ${nm(xs[i - 1])} and ${x} = ${nm(xs[i + 1])}`, 'one step on each side, so the errors nearly cancel'], [`{${nm(ys[i + 1])} − ${par(ys[i - 1])}|${nm(xs[i + 1])} − ${nm(xs[i - 1])}} ≈ ${U(r)}`, 'the slope of this secant is close to the slope of the tangent']])
}

export const logKinds2: Kind[] = [
  { id: 'loggraph', label: 'Graphs of log functions', group: 'Logarithms', make: loggraph },
  { id: 'chbase', label: 'Change of base', group: 'Logarithms', make: chbase },
  { id: 'expbases', label: 'Two bases & hidden quadratics', group: 'Exponential equations', make: expbases },
]
export const radianKinds: Kind[] = [
  { id: 'radconv', label: 'Degrees ↔ radians', group: 'Radians', make: radconv },
  { id: 'arclen', label: 'Arc length & angular velocity', group: 'Radians', make: arclen },
  { id: 'radexact', label: 'Exact values in radians', group: 'Radians', make: radexact },
  { id: 'radsin', label: 'Period, shift & range', group: 'Sinusoids', make: radsin },
  { id: 'radgraph', label: 'Equation from a graph', group: 'Sinusoids', make: radgraph },
  { id: 'radapp', label: 'Tides & Ferris wheels', group: 'Sinusoids', make: radapp },
  { id: 'recgraph', label: 'tan, csc, sec & cot graphs', group: 'Sinusoids', make: recgraph },
]
export const rateKinds2: Kind[] = [
  { id: 'rocctx', label: 'Rates from tables & situations', group: 'Rates of change', make: rocctx },
]
