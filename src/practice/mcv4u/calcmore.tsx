/* oxlint-disable react/only-export-components -- question data file */
import type { Rng } from '../../lib/rng'
import { nm } from '../fmt'
import { ask, askNum, at, Curve, Eqn, fromZeros, near, nz, par, poly, prob, pt, terms, test, tx } from '../kit'
import type { Kind, Problem } from '../types'

/* MCV4U calculus: where a tangent has a given slope, derivatives that mix the rules, reading f′ and f″ from graphs,
   rates in real models, and optimizing cost, revenue and exponential models. */

/** slope of f at x, measured from the graph */
const slope = (f: (x: number) => number, x: number, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h)

/* =================== Where does the tangent have this slope? =================== */
function slopept12(rng: Rng): Problem {
  if (rng.chance(0.45)) {
    const a = rng.pick([1, 2, 3, -1, -2]), x0 = rng.int(-4, 5), b = nz(rng, -8, 8), c = rng.int(-6, 6), m = 2 * a * x0 + b, f = [a, b, c], y0 = at(f, x0)
    return prob(<>At which point on the curve is the slope of the tangent {nm(m)}?<Eqn s={`y = ${poly(f)}`} /></>, [ask(rng, 'The point:', pt(x0, y0), [[pt(x0, m), 'The slope is not the y-value: substitute x into the original function.'], [pt(-x0 || 1, at(f, -x0 || 1)), 'Check the sign when you solve for x.'], [pt(m, at(f, m)), 'Set the derivative equal to the slope; don’t substitute the slope for x.'], [pt(y0, x0), 'The x-coordinate comes first.'], [pt(x0 + 1, at(f, x0 + 1)), 'Solve again for x.']])], [
      [`y′ = ${poly([2 * a, b])}`, 'the derivative gives the slope of the tangent at any x'], [`${poly([2 * a, b])} = ${nm(m)}, so x = ${nm(x0)}`], [`y = ${nm(y0)}, so the point is ${pt(x0, y0)}`, 'substitute into the original function']], test(near(slope((x) => at(f, x), x0), m, 1e-4), 'slope wrong'))
  }
  const r = rng.int(-4, 2), s = r + 2 * rng.int(1, 3), m = rng.pick([0, 0, 3, -3, 9, 12, -12]), f = [1, (-3 * (r + s)) / 2, 3 * r * s + m, rng.int(-5, 5)], d = [3, -3 * (r + s), 3 * r * s + m]
  const X = (a: number, b: number) => `x = ${nm(Math.min(a, b))} and x = ${nm(Math.max(a, b))}`
  return prob(<>{m === 0 ? 'Where is the tangent to this curve horizontal?' : <>For which values of x is the slope of the tangent {nm(m)}?</>}<Eqn s={`y = ${poly(f)}`} /></>, [ask(rng, 'At', X(r, s), [[X(-r, -s), 'The factor (x − a) gives x = a.'], [`x = ${nm((r + s) / 2)} only`, 'That is where the second derivative is 0.'], [X(r - 1, s + 1), 'Substitute into the derivative to check.'], [`x = ${nm(s)} only`, 'The equation y′ = slope is quadratic: find both roots.']], () => X(r + rng.int(-3, 3), s + rng.int(1, 4)))], [
    [`y′ = ${poly(d)}`], [`${poly(d)} = ${nm(m)}`, m === 0 ? 'a horizontal line has slope 0' : 'set the derivative equal to the slope'], [`${poly([3, -3 * (r + s), 3 * r * s])} = 0, so 3${r === 0 ? 'x' : `(x ${r > 0 ? '−' : '+'} ${Math.abs(r)})`}${s === 0 ? 'x' : `(x ${s > 0 ? '−' : '+'} ${Math.abs(s)})`} = 0`], [X(r, s)]], test([r, s].every((x) => near(slope((t) => at(f, t), x), m, 1e-4)), 'slope wrong'))
}

/* =================== Derivatives that mix the rules =================== */
type Mix = { f: string; d: string; F: (x: number) => number; D: (x: number) => number; wrong: [string, string][]; sol: [string, string?][] }
const X = (n: number) => (n === 0 ? '' : n === 1 ? 'x' : `x^{${n}}`)
const c1 = (a: number) => (a === 1 ? '' : a === -1 ? '−' : nm(a))
const MIX: ((rng: Rng) => Mix)[] = [
  (rng) => { // xⁿ e^(kx)
    const n = rng.int(1, 4), k = rng.pick([1, 2, 3, -1, -2]), e = `e^{${c1(k)}x}`, lead = X(n - 1)
    const D = (a: number, b: number) => `${lead}${e}(${terms([a, ''], [b, 'x'])})`
    return { f: `${X(n)}${e}`, d: D(n, k), F: (x) => x ** n * Math.exp(k * x), D: (x) => x ** (n - 1) * Math.exp(k * x) * (n + k * x),
      wrong: [[`${n === 1 ? '' : n}${X(n - 1)}${n === 1 ? c1(k) : k === 1 ? '' : ` · ${par(k)}`}${e}`, 'Use the product rule, not the product of the derivatives.'], ...(k === 1 ? [] : [[D(n, 1), `The chain rule brings out the ${nm(k)} from the exponent.`] as [string, string]]), [D(n, -k), 'The product rule adds the two parts.'], [D(k === n ? n + 1 : k, n === k ? k - 1 || 2 : n), 'Match each derivative with the other factor.']],
      sol: [[`= (${n === 1 ? '1' : `${n}${X(n - 1)}`})${e} + ${X(n)}(${k === 1 ? '' : nm(k)}${e})`, 'product rule, with the chain rule on the exponential'], [`= ${D(n, k)}`, `factor out ${lead}${e}`]] }
  },
  (rng) => { // xⁿ sin/cos kx
    const n = rng.int(2, 4), k = rng.pick([1, 2, 3, 5]), s = rng.chance(0.5), g = s ? 'sin' : 'cos', h = s ? 'cos' : 'sin', sg = s ? 1 : -1, kx = `${c1(k)}x`
    const D = (sign: number, K: number) => `${n}${X(n - 1)} ${g} ${kx} ${sign > 0 ? '+' : '−'} ${c1(K)}${X(n)} ${h} ${kx}`
    return { f: `${X(n)} ${g} ${kx}`, d: D(sg, k), F: (x) => x ** n * (s ? Math.sin(k * x) : Math.cos(k * x)), D: (x) => n * x ** (n - 1) * (s ? Math.sin(k * x) : Math.cos(k * x)) + sg * k * x ** n * (s ? Math.cos(k * x) : Math.sin(k * x)),
      wrong: [[D(-sg, k), s ? 'The derivative of sine is + cosine.' : 'The derivative of cosine is − sine.'], [`${sg < 0 ? '−' : ''}${n * k}${X(n - 1)} ${h} ${kx}`, 'Use the product rule, not the product of the derivatives.'], [k === 1 ? D(sg, 2) : D(sg, 1), 'The chain rule brings out the coefficient of x once.'], [`${n}${X(n - 1)} ${h} ${kx} ${sg > 0 ? '+' : '−'} ${X(n)} ${g} ${kx}`, 'In each part only one factor is differentiated.']],
      sol: [[`= (${n}${X(n - 1)}) ${g} ${kx} + ${X(n)}(${sg < 0 ? '−' : ''}${c1(k)}${k === 1 ? '' : ' '}${h} ${kx})`, 'product rule, with the chain rule on the trig factor'], [`= ${D(sg, k)}`]] }
  },
  (rng) => { // e^(ax) sin bx
    const a = rng.pick([1, 2, 3, -1, -2]), b = rng.pick([1, 2, 3]), s = rng.chance(0.5), g = s ? 'sin' : 'cos', h = s ? 'cos' : 'sin', sg = s ? 1 : -1, bx = `${c1(b)}x`, e = `e^{${c1(a)}x}`
    const D = (A: number, B: number) => `${e}(${terms([A, ` ${g} ${bx}`], [B, ` ${h} ${bx}`]).replace(/^ /, '').replace(/([+−]) {2}/g, '$1 ').replace(/^− /, '−')})`
    return { f: `${e} ${g} ${bx}`, d: D(a, sg * b), F: (x) => Math.exp(a * x) * (s ? Math.sin(b * x) : Math.cos(b * x)), D: (x) => Math.exp(a * x) * (a * (s ? Math.sin(b * x) : Math.cos(b * x)) + sg * b * (s ? Math.cos(b * x) : Math.sin(b * x))),
      wrong: [[D(a, -sg * b), 'Check the sign of the trig derivative.'], [`${c1(a * b * sg)}${e} ${h} ${bx}`, 'Use the product rule, not the product of the derivatives.'], [D(-a, sg * b), 'The derivative of the exponential keeps its own exponent and coefficient.'], [a === 1 && b === 1 ? D(2, sg) : D(1, sg) === D(a, sg * b) ? D(2, sg * b) : D(1, sg), 'The chain rule brings out the coefficient of x.']],
      sol: [['= (first)′(second) + (first)(second)′', 'product rule'], [`= ${D(a, sg * b)}`, `factor out ${e}`]] }
  },
  (rng) => { // sinⁿ(kx)
    const n = rng.int(2, 5), k = rng.pick([1, 2, 3, 4]), s = rng.chance(0.5), g = s ? 'sin' : 'cos', h = s ? 'cos' : 'sin', sg = s ? 1 : -1, kx = `${c1(k)}x`, P = (m: number) => (m === 1 ? g : `${g}^{${m}}`)
    return { f: `${P(n)} ${kx}`, d: `${sg < 0 ? '−' : ''}${n * k} ${P(n - 1)} ${kx} ${h} ${kx}`, F: (x) => (s ? Math.sin(k * x) : Math.cos(k * x)) ** n, D: (x) => sg * n * k * (s ? Math.sin(k * x) : Math.cos(k * x)) ** (n - 1) * (s ? Math.cos(k * x) : Math.sin(k * x)),
      wrong: [[`${n * k} ${P(n - 1)} ${kx}`, 'Multiply by the derivative of the inside too.'], [`${sg < 0 ? '' : '−'}${n * k} ${P(n - 1)} ${kx} ${h} ${kx}`, 'Check the sign of the trig derivative.'], [`${sg < 0 ? '−' : ''}${n} ${P(n - 1)} ${kx} ${h} ${kx}${k === 1 ? ' x' : ''}`, 'There are three layers: the power, the trig function, and the inside.'], [`${sg < 0 ? '−' : ''}${n * k} ${h === 'cos' ? 'cos' : 'sin'}^{${n - 1 === 1 ? 2 : n - 1}} ${kx}`, 'The power rule keeps the same trig function, then multiplies by its derivative.']],
      sol: [[`f(x) = (${g} ${kx})^{${n}}`, 'a power of a trig function'], [`f′(x) = ${n}(${g} ${kx})^{${n - 1}} · (${g} ${kx})′`, 'chain rule, outside first'], [`= ${sg < 0 ? '−' : ''}${n * k} ${P(n - 1)} ${kx} ${h} ${kx}`]] }
  },
  (rng) => { // e^x over (x + a)
    const a = nz(rng, -5, 5), D = (c: number, p = '²') => `{e^{x}(x ${c < 0 ? '−' : '+'} ${Math.abs(c)})|(x ${a < 0 ? '−' : '+'} ${Math.abs(a)})${p}}`, top = a - 1
    const N = (c: number, p = '²') => (c === 0 ? `{xe^{x}|(x ${a < 0 ? '−' : '+'} ${Math.abs(a)})${p}}` : D(c, p))
    return { f: `{e^{x}|x ${a < 0 ? '−' : '+'} ${Math.abs(a)}}`, d: N(top), F: (x) => Math.exp(x) / (x + a), D: (x) => (Math.exp(x) * (x + a - 1)) / (x + a) ** 2,
      wrong: [[N(a + 1), 'The quotient rule subtracts: bottom × top′ − top × bottom′.'], ['e^{x}', 'Use the quotient rule, not the quotient of the derivatives.'], [N(top, ''), 'The quotient rule divides by the bottom squared.'], [`{e^{x}(1 − x ${a < 0 ? '+' : '−'} ${Math.abs(a)})|(x ${a < 0 ? '−' : '+'} ${Math.abs(a)})²}`, 'The order matters: bottom × top′ comes first.']],
      sol: [[`= {(x ${a < 0 ? '−' : '+'} ${Math.abs(a)})e^{x} − e^{x}(1)|(x ${a < 0 ? '−' : '+'} ${Math.abs(a)})²}`, 'quotient rule'], [`= ${N(top)}`, 'factor eˣ out of the numerator']] }
  },
  (rng) => { // e^(x² + bx)
    const a = rng.pick([1, 2, 3, -1]), b = nz(rng, -5, 5), p = poly([a, b, 0]), d = poly([2 * a, b])
    return { f: `e^{${p}}`, d: `(${d})e^{${p}}`, F: (x) => Math.exp(a * x * x + b * x), D: (x) => (2 * a * x + b) * Math.exp(a * x * x + b * x),
      wrong: [[`e^{${p}}`, 'Multiply by the derivative of the exponent.'], [`(${p})e^{${d}}`, 'The exponent stays the same; its derivative goes in front.'], [`e^{${d}}`, 'The exponent doesn’t change when you differentiate.'], [`(${poly([2 * a, -b])})e^{${p}}`, 'Check the derivative of the exponent.']],
      sol: [[`= e^{${p}} · (${p})′`, 'chain rule: the derivative of e to a power is itself times the derivative of the power'], [`= (${d})e^{${p}}`]] }
  },
]
function mixed12(rng: Rng): Problem {
  const m = rng.pick(MIX)(rng)
  return prob(<>Find the derivative:<Eqn s={`f(x) = ${m.f}`} /></>, [ask(rng, 'f′(x) =', m.d, m.wrong)], m.sol, () => ([0.37, 0.81, 1.3].every((x) => near(slope(m.F, x), m.D(x), 1e-4)) ? null : 'derivative wrong'))
}

/* =================== Reading f′ and f″ from graphs =================== */
function fgraph12(rng: Rng): Problem {
  const sg = rng.pick([1, -1]), r = rng.int(-4, 1), s = r + 2 * rng.int(1, 2), mid = (r + s) / 2
  if (rng.chance(0.6)) {
    // the picture shows f′, a parabola through r and s
    const d = fromZeros(sg, [r, s]), f = (x: number) => at(d, x), mode = rng.pick(['inc', 'max', 'min', 'inf', 'up'] as const)
    const inside = `${nm(r)} < x < ${nm(s)}`, outside = `x < ${nm(r)} or x > ${nm(s)}`
    const V = { inc: sg > 0 ? outside : inside, max: `x = ${nm(sg > 0 ? r : s)}`, min: `x = ${nm(sg > 0 ? s : r)}`, inf: `x = ${nm(mid)}`, up: sg > 0 ? `x > ${nm(mid)}` : `x < ${nm(mid)}` }
    const Q = { inc: 'On which interval is f increasing?', max: 'Where does f have a local maximum?', min: 'Where does f have a local minimum?', inf: 'Where does f have a point of inflection?', up: 'On which interval is the graph of f concave up?' }[mode]
    const wrong: [string, string][] = mode === 'inc' ? [[sg > 0 ? inside : outside, 'f increases where f′ is above the x-axis.'], [V.up, 'That is where f′ is increasing, which tells you about concavity.'], ['all real numbers', 'f′ is negative somewhere.']]
      : mode === 'up' ? [[sg > 0 ? `x < ${nm(mid)}` : `x > ${nm(mid)}`, 'f is concave up where f′ is increasing.'], [V.inc, 'That is where f is increasing.'], [sg > 0 ? inside : outside, 'f is concave up where f′ is increasing (f″ > 0).']]
        : [...(['max', 'min', 'inf'] as const).filter((m) => m !== mode).map((m): [string, string] => [V[m], m === 'inf' ? 'f′ has its turning point there, so f changes concavity.' : 'Look at how the sign of f′ changes there.']), ['nowhere', 'Look at where f′ is 0 and how its sign changes.']]
    return prob(<>This is the graph of the <b>derivative</b>, y = f′(x). {Q}</>, [ask(rng, 'Choose one:', V[mode], wrong)], [
      mode === 'inc' ? ['f is increasing where f′ > 0', 'the derivative is the slope of f, so look for where this graph is above the x-axis'] : mode === 'up' ? ['f is concave up where f′ is increasing', 'f″ is the slope of this graph'] : mode === 'inf' ? ['f changes concavity where f′ has a turning point', 'f″ = 0 there and changes sign'] : [`f′ changes from ${mode === 'max' ? 'positive to negative' : 'negative to positive'}`, `so f goes from ${mode === 'max' ? 'rising to falling' : 'falling to rising'}`], [V[mode]],
    ], test((V.max === `x = ${nm(r)}`) === (f(r - 0.1) > 0), 'sign chart wrong'), { visual: () => <Curve x={[-7, 7]} y={[-8, 8]} box={20} f={f} dots={[[r, 0], [s, 0]]} /> })
  }
  // the picture shows f, a cubic; ask for the signs of f′ and f″ at a point
  const a = (3 * sg) / (s - r) ** 1.5, F = (x: number) => (a * ((x - mid) ** 3 - 3 * ((s - r) / 2) ** 2 * (x - mid))) / 2, p = rng.pick([r - 1, mid - 0.5, mid + 0.5, s + 1])
  const s1 = Math.sign(slope(F, p)), s2 = Math.sign(sg * (p - mid)), S = (x: number, y: number) => `f′ is ${x > 0 ? 'positive' : 'negative'} and f″ is ${y > 0 ? 'positive' : 'negative'}`
  return prob(<>This is the graph of y = f(x). What are the signs of f′ and f″ at the marked point?</>, [ask(rng, 'At the marked point:', S(s1, s2), [[S(-s1, s2), 'f′ is positive where the graph is rising.'], [S(s1, -s2), 'f″ is positive where the graph bends upward, like a cup.'], [S(-s1, -s2), 'Rising or falling gives f′; the way it bends gives f″.']])], [[`the graph is ${s1 > 0 ? 'rising, so f′ > 0' : 'falling, so f′ < 0'}`], [`it bends ${s2 > 0 ? 'upward, so f″ > 0' : 'downward, so f″ < 0'}`], [S(s1, s2)]], undefined, { visual: () => <Curve x={[-7, 7]} y={[-8, 8]} box={20} f={F} dots={[[p, F(p)]]} /> })
}

/* =================== Rates in real models =================== */
function appderiv12(rng: Rng): Problem {
  const mode = rng.pick(['pop', 'half', 'cool', 'tide', 'spread'] as const)
  if (mode === 'pop') {
    const P = rng.pick([200, 500, 800, 1200, 5000]), k = rng.pick([0.02, 0.03, 0.05, 0.1, 0.2]), t = rng.int(2, 12), v = P * k * Math.exp(k * t), S = (x: number) => `${nm(x, 1)} bacteria/h`
    return prob(<>A colony of bacteria has {tx(`P(t) = ${P}e^{${k}t}`)} members after t hours. How fast is it growing when t = {t}?</>, [askNum(rng, 'Growth rate:', v, [[P * Math.exp(k * t), 'That is the population. The rate is the derivative.'], [P * k, 'That is the rate at t = 0.'], [P * k * t * Math.exp(k * t), 'The exponent’s derivative is k, not kt.'], [v / k ** 2 / 10, 'Multiply by k once.']], S)], [[`P′(t) = ${P}(${k})e^{${k}t} = ${nm(P * k)}e^{${k}t}`, 'chain rule'], [`P′(${t}) ≈ ${S(v)}`]], test(near(slope((x) => P * Math.exp(k * x), t), v, 1e-4), 'rate wrong'))
  }
  if (mode === 'half') {
    const M = rng.pick([50, 80, 100, 200, 400]), h = rng.pick([2, 4, 5, 8, 10]), t = h * rng.int(1, 3), m = M * 0.5 ** (t / h), v = (m * Math.log(0.5)) / h, S = (x: number) => `${nm(x)} g/day`
    return prob(<>{M === 80 ? 'An' : 'A'} {M} g sample has a half-life of {h} days, so {tx(`M(t) = ${M}⟨{1|2}⟩^{{t|${h}}}`)}. How fast is its mass changing when t = {t}?</>, [askNum(rng, 'Rate of change:', v, [[-v, 'The mass is decreasing, so the rate is negative.'], [v * h, `The chain rule divides by ${h}.`], [m, 'That is the mass left. The rate is the derivative.'], [-m / h, 'The derivative of bˣ has a factor of ln b.']], S)], [[`M′(t) = ${M}⟨{1|2}⟩^{{t|${h}}} · ln ⟨{1|2}⟩ · {1|${h}}`, 'the derivative of bˣ is bˣ ln b, then the chain rule'], [`M′(${t}) = ${nm(m, 3)} × ln ⟨{1|2}⟩ × {1|${h}} ≈ ${S(v)}`]], test(near(slope((x) => M * 0.5 ** (x / h), t), v, 1e-4), 'rate wrong'))
  }
  if (mode === 'cool') {
    const d = rng.int(50, 75), k = rng.pick([0.05, 0.08, 0.1, 0.2]), t = rng.int(2, 15), v = -d * k * Math.exp(-k * t), S = (x: number) => `${nm(x)} °C/min`
    return prob(<>A cup of tea cools so that {tx(`T(t) = 20 + ${d}e^{−${k}t}`)}, in °C after t minutes. How fast is the temperature changing when t = {t}?</>, [askNum(rng, 'Rate of change:', v, [[-v, 'The tea is cooling, so the rate is negative.'], [20 + v, 'The derivative of the constant 20 is 0.'], [20 + d * Math.exp(-k * t), 'That is the temperature.'], [-d * k, 'That is the rate at t = 0.']], S)], [[`T′(t) = −${nm(d * k)}e^{−${k}t}`, 'the 20 is constant, so its derivative is 0'], [`T′(${t}) ≈ ${S(v)}`]], test(near(slope((x) => 20 + d * Math.exp(-k * x), t), v, 1e-4), 'rate wrong'))
  }
  if (mode === 'tide') {
    const A = rng.int(2, 6), t = rng.pick([1, 2, 4, 5, 7, 8, 10, 11]), k = Math.PI / 6, c = A + rng.int(2, 6), v = -A * k * Math.sin(k * t), S = (x: number) => `${nm(x)} m/h`
    return prob(<>The depth of the water in a harbour is {tx(`h(t) = ${A} cos ⟨{π|6}t⟩ + ${c}`)}, in metres after t hours. How fast is the depth changing when t = {t}?</>, [askNum(rng, 'Rate of change:', v, [[-v, 'The derivative of cosine is − sine.'], [(v * 6) / Math.PI, 'The chain rule multiplies by π over 6.'], [A * Math.cos(k * t) + c, 'That is the depth. The rate is the derivative.'], [v + c, 'The derivative of a constant is 0.']], S)], [[`h′(t) = −${A} · {π|6} sin ⟨{π|6}t⟩`, 'chain rule; the constant disappears'], [`h′(${t}) ≈ ${S(v)}`, `radian mode; ${v > 0 ? 'positive: the tide is coming in' : 'negative: the tide is going out'}`]], test(near(slope((x) => A * Math.cos(k * x) + c, t), v, 1e-4), 'rate wrong'))
  }
  const P = rng.pick([100, 200, 500]), k = rng.pick([0.1, 0.2, 0.25, 0.5]), R = rng.pick([20, 50, 100]), t = Math.log(R / (P * k)) / k, S = (x: number) => `${nm(x)} h`
  if (R / (P * k) <= 1.2) return appderiv12(rng)
  return prob(<>A colony of bacteria has {tx(`P(t) = ${P}e^{${k}t}`)} members after t hours. When is it growing at {R} bacteria per hour?</>, [askNum(rng, 'Time:', t, [[(R / (P * k)) / k, 'Take the natural log to solve for the exponent.'], [Math.log(R / (P * k)), 'Divide by k at the end.'], [Math.log10(R / (P * k)) / k, 'Use the natural log, base e.'], [Math.abs(Math.log(R / P)) / k, 'Set the derivative, not the population, equal to the rate.']], S)], [[`P′(t) = ${nm(P * k)}e^{${k}t} = ${R}`], [`e^{${k}t} = ${nm(R / (P * k), 4)}`], [`t = {ln ${nm(R / (P * k), 4)}|${k}} ≈ ${S(t)}`, 'ln undoes e to a power']], test(near(P * k * Math.exp(k * t), R), 'time wrong'))
}

/* =================== Optimizing cost, revenue and exponential models =================== */
function optexp12(rng: Rng): Problem {
  const mode = rng.pick(['dose', 'avg', 'fare', 'fence', 'can'] as const)
  if (mode === 'dose') {
    const a = rng.int(2, 15), k = rng.pick([0.1, 0.2, 0.25, 0.5]), t = 1 / k, C = (a * t) / Math.E
    const which = rng.chance(0.5), S = (x: number) => (which ? `${nm(x)} h` : `${nm(x)} mg/L`)
    return prob(<>The concentration of a medicine in the blood, in mg/L, t hours after it is taken is {tx(`C(t) = ${a}te^{−${k}t}`)}. {which ? 'When is the concentration greatest?' : 'What is the greatest concentration?'}</>, [askNum(rng, which ? 'Time:' : 'max:', which ? t : C, which ? [[k, 'Solve 1 − kt = 0 for t.'], [2 * t, 'Set the derivative equal to 0 again.'], [C, 'That is the greatest concentration, not the time.'], [a, 'Set the derivative equal to 0.']] : [[t, 'That is the time.'], [a * t, 'Multiply by e to the exponent −1 as well.'], [a / Math.E, 'Substitute t in both places.'], [a, 'Substitute the time into C(t).']], S)], [
      [`C′(t) = ${a}e^{−${k}t}(1 − ${k}t)`, 'product rule, then factor'], [`1 − ${k}t = 0, so t = ${nm(t)} h`, 'an exponential is never 0; C′ changes from positive to negative here, so it is a maximum'], ...(which ? [] : [[`C(${nm(t)}) = ${nm(a * t)}e^{−1} ≈ ${nm(C)} mg/L`] as [string]])], test(Math.abs(slope((x) => a * x * Math.exp(-k * x), t)) < 1e-6, 'not a maximum'))
  }
  if (mode === 'avg') {
    const x = rng.pick([10, 20, 25, 30, 40, 50]), a = rng.pick([1, 2, 3, 4, 0.5]), b = a * x * x, S = (v: number) => `${nm(v)} units`
    return prob(<>The average cost of making x units, in dollars, is {tx(`C(x) = ${c1(a)}x + {${nm(b, 0)}|x} + ${rng.int(5, 40)}`)}. How many units give the lowest average cost?</>, [askNum(rng, 'Number of units:', x, [[b / a, 'Take the square root at the end.'], [Math.sqrt(b), 'Divide by the coefficient of x first.'], [2 * x, 'Set the derivative equal to 0 and solve again.'], [x / 2, 'Set the derivative equal to 0 and solve again.']], S)], [[`C′(x) = ${nm(a)} − {${nm(b, 0)}|x²}`, 'write the fraction as a negative exponent to differentiate it'], [`x² = {${nm(b, 0)}|${nm(a)}} = ${nm(x * x)}`, 'set C′(x) = 0'], [`x = ${x}`, 'C′ changes from negative to positive, so this is a minimum']], test(near(a - b / (x * x), 0), 'not a minimum'))
  }
  if (mode === 'fare') {
    const p = rng.int(3, 10), u = rng.pick([10, 20, 25, 50]), n0 = rng.int(1, 5), N = u * (p + 2 * n0), S = (v: number) => `$${v.toFixed(2)}`
    // price p + n, riders N − u n → best n = (N/u − p)/2 = n0
    return prob(<>A shuttle carries {N} riders a day at ${p} each. Every $1 increase in the fare loses {u} riders. What fare gives the greatest revenue?</>, [askNum(rng, 'Best fare:', p + n0, [[n0, 'That is the increase. Add it to the current fare.'], [p, 'Raising the fare a little brings in more money here.'], [p + 2 * n0, 'At that fare nobody rides.'], [p + n0 + 1, 'Set the derivative equal to 0.']], S)], [[`R(x) = (${p} + x)(${N} − ${u}x)`, 'revenue = fare × riders, where x is the increase in dollars'], [`R′(x) = ${nm(N - u * p)} − ${2 * u}x = 0, so x = ${n0}`], [`fare = $${p} + $${n0} = ${S(p + n0)}`]], test(N - u * p - 2 * u * n0 === 0, 'not a maximum'))
  }
  if (mode === 'fence') {
    // area A, front fence costs c1 per m, other three sides c2: cost = (c1 + c2)x + 2c2·A/x
    const c2 = rng.pick([5, 10, 15, 20]), c1 = c2 * rng.pick([2, 3, 5]), x = rng.pick([10, 12, 20, 24, 30]), A = ((c1 + c2) * x * x) / (2 * c2), S = (v: number) => `${nm(v)} m`
    return prob(<>A rectangular yard must have an area of {nm(A)} m². The fence along the front costs ${c1} per metre, and the other three sides cost ${c2} per metre. How long should the front be to make the fence as cheap as possible?</>, [askNum(rng, 'Length of the front:', x, [[A / x, 'That is the depth of the yard.'], [Math.sqrt(A), 'A square is best only when every side costs the same.'], [2 * x, 'Set the derivative equal to 0 and solve again.'], [x + 5, 'Set the derivative equal to 0 and solve again.']], S)], [[`C(x) = ${c1}x + ${c2}x + 2(${c2})⟨{${nm(A)}|x}⟩ = ${c1 + c2}x + {${nm(2 * c2 * A)}|x}`, `the depth is {${nm(A)}|x}`], [`C′(x) = ${c1 + c2} − {${nm(2 * c2 * A)}|x²} = 0`], [`x² = ${nm(x * x)}, so x = ${x} m`]], test(near(c1 + c2 - (2 * c2 * A) / (x * x), 0), 'not a minimum'))
  }
  const V = rng.pick([355, 400, 500, 750, 1000]), r = Math.cbrt(V / (2 * Math.PI)), S = (v: number) => `${nm(v)} cm`
  return prob(<>A closed can must hold {V} cm³. What radius uses the least metal?</>, [askNum(rng, 'Radius:', r, [[Math.cbrt(V / Math.PI), 'The area includes two circles: 2πr².'], [Math.sqrt(V / (2 * Math.PI)), 'Solving r³ = … needs a cube root.'], [2 * r, 'That is the height of the best can.'], [r / 2, 'Set the derivative equal to 0 and solve again.']], S)], [[`h = {${V}|πr²}`, 'from the volume'], [`A = 2πr² + 2πrh = 2πr² + {${2 * V}|r}`, 'top and bottom, plus the side unrolled into a rectangle'], [`A′ = 4πr − {${2 * V}|r²} = 0, so r³ = {${V}|2π}`], [`r ≈ ${S(r)}`, 'the best can is as tall as it is wide']], test(Math.abs(slope((x) => 2 * Math.PI * x * x + (2 * V) / x, r)) < 1e-3, 'not a minimum'))
}

export const derivKinds2: Kind[] = [
  { id: 'slopept12', label: 'Where is the slope m?', group: 'Derivative rules', make: slopept12 },
  { id: 'mixed12', label: 'Mixed rules', group: 'Derivative rules', make: mixed12 },
]
export const appKinds2: Kind[] = [
  { id: 'fgraph12', label: 'Graphs of f, f′ and f″', group: 'Curve sketching', make: fgraph12 },
  { id: 'appderiv12', label: 'Growth, decay & tides', group: 'Applications', make: appderiv12 },
  { id: 'optexp12', label: 'Cost, revenue & medicine', group: 'Applications', make: optexp12 },
]
