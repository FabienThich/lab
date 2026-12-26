/* oxlint-disable react/only-export-components -- question data file */
import type { Rng } from '../../lib/rng'
import { nm, sup } from '../fmt'
import { ask, askNum, at, fac, lin, near, nz, par, poly, q, times, tx } from '../kit'
import { Do, draw, rad, rnd, T, trap } from '../trapkit'
import type { Problem } from '../types'

/* MCV4U test traps: see trapkit.tsx */
const slope = (f: (x: number) => number, x: number) => (f(x + 1e-5) - f(x - 1e-5)) / 2e-5
const vec = (v: number[]) => `(${v.map((x) => nm(x)).join(', ')})`
const dot = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * b[i], 0)

/* =================== Derivatives =================== */
function zeroOverZero(rng: Rng): Problem {
  const [r, s] = draw(() => [nz(rng, -6, 6), nz(rng, -6, 6)], ([r, s]) => r !== s && r + s !== 0)
  return T(<Do say="Evaluate the limit:" eq={`lim_{x → ${nm(r)}} {${poly(times([1, -r], [1, -s]))}|${lin(1, -r)}}`} />,
    ask(rng, 'The limit:', nm(r - s), [['does not exist', '0 over 0 means there is more work to do. Factor the top.'], ['0', 'The bottom is heading to 0 as well.'], [nm(r + s), 'Check the sign of the factor that is left.'], [nm(s - r), 'Substitute carefully after you simplify.']]),
    [[`{${fac(r)}${fac(s)}|${lin(1, -r)}}`, 'substituting gives 0 over 0, so factor'], [lin(1, -s), 'divide out the common factor'], [`${nm(r)} ${s < 0 ? '+' : '−'} ${Math.abs(s)} = ${nm(r - s)}`, `substitute x = ${nm(r)}`]],
    `Getting 0 over 0 doesn’t mean the limit does not exist. It means a factor of ${lin(1, -r)} is hiding on the top and the bottom. Divide it out, then substitute.`, Math.abs(((r + 1e-6 - r) * (r + 1e-6 - s)) / 1e-6 - (r - s)) < 1e-3)
}
function productTrap(rng: Rng): Problem {
  const [f, df, g, dg] = draw(() => [nz(rng, -5, 6), nz(rng, -5, 6), nz(rng, -5, 6), nz(rng, -5, 6)], ([f, df, g, dg]) => new Set([df * g + f * dg, df * dg, f * df + g * dg, df * g - f * dg]).size === 4), a = rng.int(1, 5), v = df * g + f * dg
  return T(<>Given h(x) = f(x) × g(x), with f({a}) = {nm(f)}, f′({a}) = {nm(df)}, g({a}) = {nm(g)} and g′({a}) = {nm(dg)}, find h′({a}).</>,
    askNum(rng, `h′(${a}) =`, v, [[df * dg, 'You can’t multiply the two derivatives.'], [f * df + g * dg, 'Each derivative is multiplied by the other function.'], [df * g - f * dg, 'The product rule adds. The quotient rule subtracts.']]),
    [['h′(x) = f′(x) g(x) + f(x) g′(x)', 'product rule'], [`(${nm(df)})(${nm(g)}) + (${nm(f)})(${nm(dg)})`, `substitute x = ${a}`], [`h′(${a}) = ${nm(v)}`]],
    `The derivative of a product is not the product of the derivatives, which would give ${nm(df * dg)}. Take turns: derivative of the first times the second, plus the first times the derivative of the second.`, near(slope((x) => (f + df * x) * (g + dg * x), 0), v))
}
function innerDerivative(rng: Rng): Problem {
  const a = rng.int(2, 6), b = nz(rng, -7, 7), n = rng.int(3, 6), L = lin(a, b), S = (k: number, p: number, l = L) => `${k}(${l})${sup(p)}`
  return T(<Do say="Differentiate:" eq={`y = (${L})${sup(n)}`} />,
    ask(rng, 'y′ =', S(n * a, n - 1), [[S(n, n - 1), `Multiply by the derivative of the inside, ${a}.`], [S(n * a, n), 'The exponent goes down by 1.'], [`${n}(${a})${sup(n - 1)}`, 'Keep the inside as it is.']]),
    [[`y′ = ${n}(${L})${sup(n - 1)} × ${a}`, `outside first, then multiply by the derivative of ${L}`], [`y′ = ${S(n * a, n - 1)}`]],
    `The power rule by itself gives ${S(n, n - 1)}. The inside is not x, so the chain rule multiplies by its derivative, ${a}.`, near(slope((x) => (a * x + b) ** n, (1 - b) / a), n * a))
}
function notPowerRule(rng: Rng): Problem {
  const b = rng.int(2, 9), k = rng.pick([1, 2, 3, 4, 5]), c = k === 1 ? '' : `${k}`, P = k === 1 ? `${b}^{x}` : `${k}(${b}^{x})`
  return T(<Do say="Differentiate:" eq={`y = ${P}`} />,
    ask(rng, 'y′ =', `${P} ln ${b}`, [[`${c}x(${b}^{x − 1})`, 'The power rule needs x in the base. Here x is the exponent.'], [P, `Only e^{x} is its own derivative.`.replace('^{x}', 'ˣ')], [`{${P}|ln ${b}}`, `Multiply by ln ${b}; don’t divide.`]]),
    [[`y′ = ${P} ln ${b}`, `the derivative of ${b}^{x} is ${b}^{x} times ln ${b}`]],
    `The power rule is for x to a number, like x${sup(b)}. In ${b}^{x} the x is the exponent, so the function keeps its shape and gets multiplied by ln ${b}.`, near(slope((x) => k * b ** x, 1), k * b * Math.log(b)))
}
function tangentLine(rng: Rng): Problem {
  const [a, b, c, p] = draw(() => [nz(rng, -3, 3), rng.int(-5, 5), rng.int(-6, 6), nz(rng, -3, 3)], ([a, b, c, p]) => 2 * a * p + b !== 0 && a * p * p + b * p + c !== 0 && 2 * a * p + b !== a * p * p + b * p + c)
  const y = a * p * p + b * p + c, m = 2 * a * p + b, L = (s: number, k: number) => `y = ${lin(s, k)}`
  return T(<>Find the equation of the tangent to y = {poly([a, b, c])} at x = {nm(p)}.</>,
    ask(rng, 'The tangent:', L(m, y - m * p), [[L(y, m - y * p), 'The slope comes from y′ and the point comes from y.'], [L(m, y), `The point is at x = ${nm(p)}, not on the y-axis.`], [L(m, y + m * p), 'Check the sign when you solve for b.'], [L(m, -m * p), 'The y-value of the point comes from the original function.']]),
    [[`y = ${nm(y)} when x = ${nm(p)}`, 'the point comes from the original function'], [`y′ = ${lin(2 * a, b)} = ${nm(m)}`, 'the slope comes from the derivative'], [`y − ${par(y)} = ${nm(m)}(${lin(1, -p)})`], [L(m, y - m * p)]],
    `Two different numbers are needed, from two different places: the point from y (${nm(y)}) and the slope from y′ (${nm(m)}). Label them before you build the line.`, near(m * p + y - m * p, y) && near(slope((x) => at([a, b, c], x), p), m))
}
function rewriteFirst(rng: Rng): Problem {
  const k = rng.int(2, 9), n = rng.int(2, 5), x = (p: number) => (p === 1 ? 'x' : `x${sup(p)}`)
  return T(<Do say="Differentiate:" eq={`y = {${k}|${x(n)}}`} />,
    ask(rng, 'y′ =', `−{${k * n}|${x(n + 1)}}`, [[`{${k}|${n === 2 ? '2x' : `${n}${x(n - 1)}`}}`, 'You can’t differentiate only the bottom.'], [`−{${k * n}|${x(n - 1)}}`, `${nm(-n)} − 1 is ${nm(-n - 1)}, not ${nm(-n + 1)}.`], [`{${k * n}|${x(n + 1)}}`, 'The negative exponent comes down to the front.']]),
    [[`y = ${k}x^{−${n}}`, 'rewrite with a negative exponent'], [`y′ = −${k * n}x^{−${n + 1}}`, 'power rule: subtract 1 from the exponent'], [`y′ = −{${k * n}|${x(n + 1)}}`]],
    `Don’t differentiate the bottom on its own. Write y = ${k}x^{−${n}} first. Then watch the exponent: one less than −${n} is −${n + 1}.`, near(slope((t) => k / t ** n, 1), -k * n))
}

/* =================== Applications =================== */
const twoRoots = (rng: Rng) => draw(() => [nz(rng, -6, 6), nz(rng, -6, 6)], ([d, s]) => d !== s)
const both = (d: number, s: number) => [d, s].sort((a, b) => a - b).map((x) => `x = ${nm(x)}`).join(' and ')
function inflection(rng: Rng): Problem {
  const [d, s] = twoRoots(rng), f = (x: number) => (x - d) ** 2 * (x - s)
  return T(<>The second derivative of a function is f″(x) = {fac(d, 2)}{fac(s)}. Where does f have a point of inflection?</>,
    ask(rng, 'Point of inflection at:', `x = ${nm(s)} only`, [[both(d, s), 'Check that f″ changes sign at each one.'], [`x = ${nm(d)} only`, 'A squared factor never changes sign.'], ['nowhere', `Test f″ on both sides of x = ${nm(s)}.`]]),
    [[`f″(x) = 0 at ${both(d, s)}`, 'the possible points'], [`at x = ${nm(d)}: no sign change`, 'the factor is squared, so the graph keeps bending the same way'], [`at x = ${nm(s)}: sign changes`, 'the concavity switches'], [`x = ${nm(s)} only`]],
    `f″ = 0 only makes a point possible. The concavity has to switch there. The squared factor doesn’t change sign at x = ${nm(d)}, so that one is not an inflection point.`, f(s - 1e-3) * f(s + 1e-3) < 0 && f(d - 1e-3) * f(d + 1e-3) > 0)
}
function notAnExtreme(rng: Rng): Problem {
  const [d, s] = twoRoots(rng), neg = rng.chance(0.5), f = (x: number) => (neg ? -1 : 1) * (x - d) ** 2 * (x - s), k = neg ? 'maximum' : 'minimum', o = neg ? 'minimum' : 'maximum'
  return T(<>A function has the derivative f′(x) = {neg ? '−' : ''}{fac(d, 2)}{fac(s)}. Find all of its local maximums and minimums.</>,
    ask(rng, 'Local maximums and minimums:', `local ${k} at x = ${nm(s)}`, [[`local ${k} at ${both(d, s)}`, 'Check the sign of f′ on both sides of each one.'], [`local ${o} at x = ${nm(s)}`, 'Test f′ on each side: is f going up or down?'], [`local ${o} at x = ${nm(d)}, local ${k} at x = ${nm(s)}`, `f′ has the same sign on both sides of x = ${nm(d)}.`]]),
    [[`f′(x) = 0 at ${both(d, s)}`, 'the critical numbers'], [`at x = ${nm(d)}: no sign change`, 'the squared factor is never negative, so f levels off and carries on'], [`at x = ${nm(s)}: f′ goes from ${neg ? 'positive to negative' : 'negative to positive'}`], [`local ${k} at x = ${nm(s)}`]],
    `f′ = 0 is not enough: the graph can level off and then keep going the same way, as x³ does at 0. A maximum or minimum needs f′ to change sign, and it doesn’t at x = ${nm(d)}.`, f(s - 1e-3) * (neg ? -1 : 1) < 0 && f(s + 1e-3) * (neg ? -1 : 1) > 0 && f(d - 1e-3) * f(d + 1e-3) > 0)
}
function endpoints(rng: Rng): Problem {
  const a = rng.int(1, 3), c = rng.int(-9, 9), L = 2 * a + rng.int(1, 2), f = (x: number) => x ** 3 - 3 * a * a * x + c, lo = -a - 1
  return T(<>Find the absolute maximum value of f(x) = {poly([1, 0, -3 * a * a, c])} on the interval {nm(lo)} ≤ x ≤ {L}.</>,
    askNum(rng, 'Absolute maximum:', f(L), [[f(-a), 'That is the local maximum. Check the endpoints too.'], [f(a), 'That is the local minimum.'], [f(lo), 'Check both endpoints.'], [L, 'That is where it happens. Find the value of f there.']]),
    [[`f′(x) = 3x² − ${3 * a * a} = 0 when x = ±${a}`, 'critical numbers'], [`f(${nm(-a)}) = ${nm(f(-a))}, f(${a}) = ${nm(f(a))}`], [`f(${nm(lo)}) = ${nm(f(lo))}, f(${L}) = ${nm(f(L))}`, 'the endpoints'], [`absolute maximum: ${nm(f(L))}`, `at x = ${L}`]],
    `On a closed interval the biggest value can be at an end, where f′ isn’t 0. Make a table with the critical numbers and both endpoints, then compare.`, Array.from({ length: 201 }, (_, i) => lo + ((L - lo) * i) / 200).every((x) => f(x) <= f(L) + 1e-9))
}
function ladderSign(rng: Rng): Problem {
  const [x, y, h] = rng.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [2.5, 6, 6.5], [1.5, 2, 2.5], [4.5, 6, 7.5]]), r = rng.int(2, 9) / 10, v = (-x * r) / y, V = -rnd(-v, 2)
  return T(<>A {h} m ladder leans against a wall. Its foot slides away from the wall at {r} m/s. How fast is the height of the top changing when the foot is {x} m from the wall?</>,
    askNum(rng, 'Rate of change of the height:', V, [[-V, 'The height is getting smaller.'], [rnd((-y * r) / x, 2), 'Check which side goes on the bottom.'], [-r, 'The two ends don’t move at the same speed.']], (n) => `${nm(n, 2)} m/s`),
    [[`x² + y² = ${h}²`, 'x is the distance to the wall and y is the height'], ['2x {dx|dt} + 2y {dy|dt} = 0', 'differentiate before substituting: x and y are both changing'], [`y = √(${h}² − ${x}²) = ${y}`], [`{dy|dt} = −{(${x})(${r})|${y}} ≈ ${nm(V)} m/s`, 'negative: the top is sliding down']],
    `Two traps: put x = ${x} in only after you differentiate, and give a shrinking quantity a negative rate. The height is dropping, so its rate is ${nm(V)} m/s.`, near(slope((t) => Math.sqrt(h * h - (x + r * t) ** 2), 0), v))
}
function distanceTravelled(rng: Rng): Problem {
  const a = rng.int(2, 5), n = a + draw(() => rng.int(1, 6), (k) => k !== a), s = (t: number) => t * t - 2 * a * t, D = a * a + (n - a) ** 2
  return T(<>A particle moves along a line with position s(t) = t² − {2 * a}t, in metres, where t is in seconds. What total distance does it travel in the first {n} seconds?</>,
    askNum(rng, 'Total distance:', D, [[Math.abs(s(n)), 'That is how far it ends up from the start.'], [a * a, 'It keeps moving after it turns around.'], [(n - a) ** 2, 'Add the part before it turns around.']], (x) => `${nm(x)} m`),
    [[`v(t) = 2t − ${2 * a} = 0 when t = ${a}`, 'it stops and turns around here'], [`s(0) = 0, s(${a}) = ${nm(-a * a)}, s(${n}) = ${nm(s(n))}`, 'positions at the start, the turn and the end'], [`${a * a} + ${(n - a) ** 2} = ${D} m`, 'add the length of each part']],
    `s(${n}) − s(0) = ${nm(s(n))} m is the displacement. The particle turns around at t = ${a}, so split the trip there and add both lengths.`, near(Array.from({ length: 4000 }, (_, i) => Math.abs(s(((i + 1) * n) / 4000) - s((i * n) / 4000))).reduce((x, y) => x + y, 0), D, 1e-3))
}
function rateOrAmount(rng: Rng): Problem {
  const A = 100 * rng.int(2, 9), k = rng.pick([0.1, 0.2, 0.3, 0.4, 0.5]), t = rng.int(2, 6), P = A * Math.exp(k * t), v = Math.round(k * P)
  return T(<>The number of bacteria after t hours is P(t) = {A}{tx(`e^{${k}t}`)}. How fast is the population growing after {t} hours, to the nearest whole number?</>,
    askNum(rng, 'Growth rate:', v, [[Math.round(P), 'That is how many bacteria there are.'], [Math.round((P - A) / t), 'That is the average rate since the start.'], [Math.round(k * A), `That is the rate at t = 0.`]], (x) => `${nm(x)} bacteria/h`),
    [[`P′(t) = ${A}(${k})e^{${k}t} = ${nm(A * k)}e^{${k}t}`, '“how fast” asks for the derivative'], [`P′(${t}) = ${nm(A * k)}e^{${nm(rnd(k * t, 1))}} ≈ ${nm(v)} bacteria/h`]],
    `“How many” asks for P(t); “how fast” asks for P′(t). Here P(${t}) ≈ ${nm(Math.round(P))} is the amount, and the rate is ${k} of that. The units tell you which is which.`, Math.abs(slope((x) => A * Math.exp(k * x), t) - v) <= 0.51)
}

/* =================== Vectors =================== */
function sumLength(rng: Rng): Problem {
  const [a, b] = draw(() => [rng.int(4, 15), rng.int(4, 15)], ([a, b]) => a !== b), t = rng.pick([40, 50, 60, 70, 110, 120, 130]), R = (d: number) => Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(rad(d)))
  return T(<>|u⃗| = {a}, |v⃗| = {b}, and the angle between u⃗ and v⃗ (tail to tail) is {t}°. Find |u⃗ + v⃗|, to one decimal place.</>,
    askNum(rng, 'Magnitude of the sum:', rnd(R(180 - t)), [[a + b, 'Lengths only add when the vectors point the same way.'], [rnd(R(t)), `The angle inside the triangle is 180° − ${t}°.`], [rnd(Math.hypot(a, b)), 'Pythagoras needs a 90° angle.']], (x) => nm(x, 1)),
    [[`180° − ${t}° = ${180 - t}°`, 'moving v⃗ to the tip of u⃗ changes the angle in the triangle'], [`|u⃗ + v⃗|² = ${a}² + ${b}² − 2(${a})(${b}) cos ${180 - t}°`, 'cosine law'], [`|u⃗ + v⃗| ≈ ${nm(rnd(R(180 - t)), 1)}`]],
    `${t}° is the angle tail to tail. When you add tip to tail, the angle inside the triangle is ${180 - t}°. Using ${t}° gives the length of u⃗ − v⃗ instead.`, near(Math.hypot(a + b * Math.cos(rad(t)), b * Math.sin(rad(t))), R(180 - t)))
}
function tailToTail(rng: Rng): Problem {
  const a = rng.int(3, 12), b = rng.int(3, 12), t = rng.pick([30, 40, 50, 60, 70, 110, 120, 130]), v = a * b * Math.cos(rad(180 - t))
  return T(<>Two vectors are drawn tip to tail: the tail of v⃗ is at the tip of u⃗. The angle inside the corner where they join is {t}°. If |u⃗| = {a} and |v⃗| = {b}, find u⃗ · v⃗, to one decimal place.</>,
    askNum(rng, 'Dot product:', rnd(v), [[rnd(-v), 'Slide the vectors so that they are tail to tail first.'], [a * b, 'Multiply by the cosine of the angle.'], [rnd(a * b * Math.sin(rad(t))), 'Sine goes with the cross product.']], (x) => nm(x, 1)),
    [[`θ = 180° − ${t}° = ${180 - t}°`, 'the angle when the tails are together'], [`u⃗ · v⃗ = (${a})(${b}) cos ${180 - t}° ≈ ${nm(rnd(v), 1)}`]],
    `θ in the dot product is always measured tail to tail. Drawn tip to tail, the corner shows the supplementary angle, so using ${t}° gives the wrong sign.`, near(v, -a * b * Math.cos(rad(t))))
}
function crossOrder(rng: Rng): Problem {
  const w = draw(() => [nz(rng, -6, 6), nz(rng, -6, 6), nz(rng, -6, 6)], (w) => new Set(w.map(Math.abs)).size > 1), k = rng.int(2, 4), S = (m: number) => vec(w.map((x) => x * m))
  return T(<>Given u⃗ × v⃗ = {vec(w)}, find v⃗ × ({k}u⃗).</>,
    ask(rng, 'The cross product:', S(-k), [[S(k), 'Switching the order switches the direction.'], [S(-1), `Multiply by ${k} as well.`], [S(-k * k), `The ${k} multiplies only once.`]]),
    [[`v⃗ × ${k}u⃗ = ${k}(v⃗ × u⃗)`, 'a number comes out to the front'], ['v⃗ × u⃗ = −(u⃗ × v⃗)', 'right-hand rule: switching the order flips the direction'], [`−${k}${vec(w)} = ${S(-k)}`]],
    `The dot product doesn’t care about order, but the cross product does: v⃗ × u⃗ points the opposite way from u⃗ × v⃗.`, w.every((x) => -k * x === k * -x))
}
function projection(rng: Rng): Problem {
  const [x, y, h] = rng.pick([[3, 4, 5], [4, 3, 5], [4, -3, 5], [-3, 4, 5]]), m = nz(rng, -3, 3), n = nz(rng, -2, 2), v = [x, y], u = [m * x - n * y, m * y + n * x], S = (k: number) => vec([k * x, k * y])
  return T(<>Find the vector projection of u⃗ = {vec(u)} onto v⃗ = {vec(v)}.</>,
    ask(rng, 'The projection of u⃗ onto v⃗:', S(m), [[S(m * h), `Divide by |v⃗|² = ${h * h}, not by |v⃗| = ${h}.`], [nm(m * h), 'That is the scalar projection. The vector one needs a direction.'], [S(m * h * h), 'Divide by |v⃗|².']]),
    [[`u⃗ · v⃗ = ${nm(dot(u, v))}`], [`v⃗ · v⃗ = |v⃗|² = ${h * h}`], [`{${nm(dot(u, v))}|${h * h}}${vec(v)} = ${S(m)}`, 'multiply v⃗ by that number']],
    `Divide by |v⃗| twice: once to get the length of the shadow, and once to turn v⃗ into a unit vector. That is why |v⃗|² is on the bottom. Leaving out one of them makes the answer ${h} times too long.`, near(dot(u, v) / dot(v, v), m))
}
function twoParameters(rng: Rng): Problem {
  const [I, d1, d2, s, t] = draw((): [number[], number[], number[], number, number] => [[rng.int(-6, 6), rng.int(-6, 6)], [nz(rng, -3, 3), nz(rng, -3, 3)], [nz(rng, -3, 3), nz(rng, -3, 3)], nz(rng, -3, 3), nz(rng, -3, 3)],
    ([, a, b, s, t]) => s !== t && a[0] * b[1] !== a[1] * b[0])
  const P = I.map((c, i) => c - s * d1[i]), Q = I.map((c, i) => c - t * d2[i]), L = (p: number[], d: number[], k: string) => `${vec(p)} + ${k}${vec(d)}`, at2 = (p: number[], d: number[], k: number) => vec(p.map((c, i) => c + k * d[i]))
  return T(<>Where do these two lines meet?<br /><span className="math">L₁: r⃗ = {L(P, d1, 't')}</span><br /><span className="math">L₂: r⃗ = {L(Q, d2, 't')}</span></>,
    ask(rng, 'Point of intersection:', vec(I), [['they don’t meet', 'The two t’s don’t have to be equal. Rename one of them.'], [at2(P, d1, t), 'That is the parameter for L₂. Put it into L₂.'], [vec([s, t]), 'Those are the parameters. Put one back into its line.']]),
    [[`L₁: r⃗ = ${L(P, d1, 's')}`, 'use a different letter for each line'], [`${nm(P[0])} + ${par(d1[0])}s = ${nm(Q[0])} + ${par(d2[0])}t and ${nm(P[1])} + ${par(d1[1])}s = ${nm(Q[1])} + ${par(d2[1])}t`, 'match x with x and y with y'], [`s = ${nm(s)}, t = ${nm(t)}`], [vec(I), 'put s into L₁, then check with t in L₂']],
    `Both lines use the letter t, but they are two separate numbers. Two walkers can cross the same spot at different times. With one shared t there is no solution, and it looks as if the lines never meet.`, P.every((p, i) => p + s * d1[i] === Q[i] + t * d2[i]))
}
function normalOrDirection(rng: Rng): Problem {
  const n = [rng.int(1, 5), nz(rng, -5, 5), nz(rng, -5, 5)], perp = rng.chance(0.5), k = rng.pick([1, 2, -1]), d = perp ? n.map((x) => x * k) : [n[1], -n[0], 0], D = nz(rng, -12, 12)
  const co = (c: number, x: string, first = false) => `${c < 0 ? (first ? '−' : ' − ') : first ? '' : ' + '}${Math.abs(c) === 1 ? '' : Math.abs(c)}${x}`
  const right = perp ? 'perpendicular' : 'parallel', other = perp ? 'parallel' : 'perpendicular'
  return T(<>A line has direction vector {vec(d)}, and a plane has the equation {co(n[0], 'x', true)}{co(n[1], 'y')}{co(n[2], 'z')} = {nm(D)}. How are the line and the plane related?</>,
    ask(rng, 'The line and the plane are:', right, [[other, 'The coefficients of a plane give its normal, which sticks straight out of it.'], ['neither parallel nor perpendicular', 'Compare the direction vector with the normal.']]),
    [[`n⃗ = ${vec(n)}`, 'the coefficients give the normal, at 90° to the plane'], perp ? [`d⃗ = ${k === 1 ? '' : nm(k)}n⃗`.replace('−1n', '−n'), 'the line runs along the normal'] : [`d⃗ · n⃗ = ${nm(dot(d, n))}`, 'the line is at 90° to the normal, so it runs along the plane'], [right]],
    perp ? `Matching numbers look “parallel”, but the plane’s numbers are its normal, not a direction inside it. A line along the normal goes straight through the plane at 90°.` : `d⃗ · n⃗ = 0 looks “perpendicular”, but it only says the line is perpendicular to the normal. That makes the line parallel to the plane.`, perp ? d.every((x, i) => x === k * n[i]) : dot(d, n) === 0)
}
function matchPlanes(rng: Rng): Problem {
  const [n, m] = rng.pick<[number[], number]>([[[1, 2, 2], 3], [[2, 1, 2], 3], [[2, 2, 1], 3], [[2, 3, 6], 7], [[1, -2, 2], 3], [[2, -1, 2], 3]]), k = rng.int(2, 4)
  const [a, b] = draw(() => [rng.int(-9, 9), rng.int(-9, 9)], ([a, b]) => a !== b && k * b !== a), D = Math.abs(a - b), E = (c: number[], d: number) => `${c.map((x, i) => `${i ? (x < 0 ? ' − ' : ' + ') : x < 0 ? '−' : ''}${Math.abs(x) === 1 ? '' : Math.abs(x)}${'xyz'[i]}`).join('')} = ${nm(d)}`
  return T(<>Find the distance between the parallel planes {E(n, a)} and {E(n.map((x) => x * k), k * b)}.</>,
    ask(rng, 'The distance:', q(D, m), [[q(Math.abs(k * b - a), m), `Divide the second equation by ${k} first, so that the left sides match.`], [q(D, m * m), 'Divide by the length of the normal, not its square.'], [nm(D), 'Divide by the length of the normal.'], [q(D, m * k), 'Use the normal that matches your equations.']]),
    [[E(n, b), `divide the second equation by ${k}`], [`|n⃗| = √(${n.map((x) => `${par(x)}²`).join(' + ')}) = ${m}`], [`{∣${nm(a)} − ${par(b)}∣|${m}} = ${q(D, m)}`]],
    `The two left sides must be identical before you subtract. The second equation is ${k} times too big, so divide it by ${k} first.`, near(Math.abs(a / m - (k * b) / (m * k)), D / m))
}

export const derivativeTraps12 = [
  trap('trlim12', 'Limit', '0 over 0 doesn’t mean “does not exist”', ['lim12', 'fp12'], zeroOverZero),
  trap('trprd12', 'Derivative at a point', 'Derivative of a product', ['prodquot12', 'mixed12'], productTrap),
  trap('trchn12', 'Derivative of a power', 'Forgetting the derivative of the inside', ['chain12', 'mixed12'], innerDerivative),
  trap('trexd12', 'Derivative of an exponential', 'The power rule on an exponential', ['transc12'], notPowerRule),
  trap('trtan12', 'Tangent line', 'Point from y, slope from y′', ['tangent12', 'slopept12'], tangentLine),
  trap('trrew12', 'Derivative of a fraction', 'Rewrite before you differentiate', ['pow12'], rewriteFirst),
]
export const applicationTraps12 = [
  trap('trinf12', 'Points of inflection', 'f″ = 0 isn’t always an inflection point', ['concave12', 'fgraph12'], inflection),
  trap('trcrt12', 'Local maximums and minimums', 'f′ = 0 isn’t always a maximum or minimum', ['crit12', 'incdec12', 'fgraph12'], notAnExtreme),
  trap('trabs12', 'Absolute maximum', 'Checking the endpoints', ['opt12'], endpoints),
  trap('trrel12', 'Sliding ladder', 'The sign of a shrinking quantity', ['rr12'], ladderSign),
  trap('trdst12', 'Distance travelled', 'Distance is not displacement', ['motion12'], distanceTravelled),
  trap('trrat12', 'Growing population', 'How many, or how fast?', ['optexp12', 'appderiv12'], rateOrAmount),
]
export const vectorTraps12 = [
  trap('trmag12', 'Length of a sum', 'The angle inside the triangle', ['vecops12', 'result12'], sumLength),
  trap('trdot12', 'Dot product from a drawing', 'Tail to tail, not tip to tail', ['dot12', 'work12'], tailToTail),
  trap('trcrs12', 'Cross product', 'Order matters in a cross product', ['cross12', 'triple12'], crossOrder),
  trap('trprj12', 'Projection', 'Divide by |v|² for a vector projection', ['proj12', 'comp12'], projection),
  trap('trtwp12', 'Two lines', 'Two lines need two parameters', ['intll12', 'line12', 'line2d12', 'par12'], twoParameters),
  trap('trnor12', 'Line and plane', 'A plane’s numbers are its normal', ['plane12', 'plane3p12', 'intlp12', 'intpp12', 'int3p12'], normalOrDirection),
  trap('trdpl12', 'Parallel planes', 'Match the equations before subtracting', ['distpl12', 'distskew12'], matchPlanes),
]
