/* oxlint-disable react/only-export-components -- question data file */
import type { Rng } from '../../lib/rng'
import { nm } from '../fmt'
import { ask, askNum, at, lin, near, nz, poly, pt, q, Table, terms, times } from '../kit'
import { deg, Do, draw, rad, rnd, T, trap } from '../trapkit'
import type { Problem } from '../types'

/* MPM2D test traps: see trapkit.tsx */

/* =================== Linear systems & analytic geometry =================== */
function elimination(rng: Rng): Problem {
  const [a, b, d, x, y] = draw(() => [rng.int(2, 5), rng.int(2, 6), rng.int(2, 6), nz(rng, -4, 4), nz(rng, -4, 4)], ([, b, d]) => b !== d)
  const c1 = a * x + b * y, c2 = a * x - d * y, yw = (c1 - c2) / (b - d)
  return T(<Do say="Solve the system by elimination:" eq={`${terms([a, 'x'], [b, 'y'])} = ${nm(c1)},  ${terms([a, 'x'], [-d, 'y'])} = ${nm(c2)}`} />,
    ask(rng, 'The solution:', pt(x, y), [
      [pt((c1 - b * yw) / a, yw), `${b}y − (−${d}y) is ${b}y + ${d}y.`], [pt(y, x), 'Write the point as (x, y).'], [pt(x, -y), 'Check the point in both equations.'], [pt(-x, y), 'Check the point in both equations.'],
    ]),
    [[`${b}y − (−${d}y) = ${nm(c1)} − ${c2 < 0 ? `(${nm(c2)})` : nm(c2)}`, 'subtract the equations: the x-terms are gone'], [`${b + d}y = ${nm(c1 - c2)}, so y = ${nm(y)}`, 'subtracting a negative adds'], [`${a}x = ${nm(c1 - b * y)}, so x = ${nm(x)}`, 'substitute y back in'], [pt(x, y), 'check it in both equations']],
    `Subtracting −${d}y means adding ${d}y, so the y-terms give ${b + d}y, not ${nm(b - d)}y. The right side changes sign the same way.`, a * x + b * y === c1 && a * x - d * y === c2)
}
function otherUnknown(rng: Rng): Problem {
  const [m, n] = draw(() => [rng.int(20, 90), rng.int(20, 90)], ([m, n]) => m !== n), [p, r] = rng.pick([[12, 8], [15, 9], [10, 6], [20, 12]])
  const total = p * m + r * n
  return T(<>A school play sells {m + n} tickets for a total of ${nm(total)}. Adult tickets cost ${p} and student tickets cost ${r}. How many student tickets were sold?</>,
    askNum(rng, 'Student tickets:', n, [[m, 'That is the number of adult tickets. Read what the question asks for.'], [m + n - Math.round(total / p), 'Write one equation for the tickets and one for the money.'], [(m + n) / 2, 'Nothing says the two numbers are equal.']], (v) => nm(v, 0)),
    [[`a + s = ${m + n},  ${p}a + ${r}s = ${nm(total)}`, 'a = adult tickets, s = student tickets'], [`${p}a + ${r}(${m + n} − a) = ${nm(total)}, so a = ${m}`, 'substitute s, then solve'], [`s = ${m + n} − ${m} = ${n}`, 'the question asks for student tickets']],
    `Solving for the first letter gives ${m}, but that is the number of adult tickets. The question asks for student tickets: ${n}. Reread the last sentence before you write your answer.`, p * m + r * n === total)
}
function distanceSigns(rng: Rng): Problem {
  const [u, v, k] = rng.pick([[3, 4, 1], [3, 4, 2], [5, 12, 1], [8, 6, 1]]), dx = u * k, dy = v * k
  const x1 = -rng.int(1, dx - 1), y1 = rng.int(1, 5), x2 = x1 + dx, y2 = y1 - dy
  const d = Math.hypot(dx, dy)
  return T(<>Find the length of the line segment from A{pt(x1, y1)} to B{pt(x2, y2)}.</>,
    askNum(rng, 'Length:', d, [[Math.hypot(x2 + x1, y2 - y1), `${nm(x2)} − (${nm(x1)}) is ${nm(x2)} + ${nm(-x1)}.`], [dx + dy, 'Add the squares, then take the square root.'], [Math.hypot(x2 + x1, y2 + y1), 'Subtract the coordinates; watch the double negatives.']], (x) => `${nm(x)} units`),
    [[`d = √((${nm(x2)} − (${nm(x1)}))² + (${nm(y2)} − ${nm(y1)})²)`, 'negative coordinates go in brackets'], [`d = √(${dx}² + (${nm(-dy)})²)`, 'subtracting a negative adds'], [`d = √${dx * dx + dy * dy} = ${nm(d)}`, 'both squares are positive']],
    `x₂ − x₁ is ${nm(x2)} − (${nm(x1)}) = ${dx}. Dropping the double negative gives ${nm(x2 + x1)} instead. Put every negative coordinate in brackets.`, near((x2 - x1) ** 2 + (y2 - y1) ** 2, d * d))
}
function perpStandard(rng: Rng): Problem {
  const [a, b] = draw(() => [rng.int(2, 7), rng.int(2, 7)], ([a, b]) => a !== b), minus = rng.chance(0.5), c = rng.int(1, 12), B = minus ? -b : b
  const m = -a / B, perp = B / a
  return T(<>What is the slope of a line perpendicular to {terms([a, 'x'], [B, 'y'])} = {c}?</>,
    ask(rng, 'Slope:', q(B, a), [[q(-a, B), 'That is the slope of the line itself, so it is parallel.'], [q(-1, a), 'The coefficient of x is only the slope when the line is written as y = mx + b.'], [q(-B, a), 'Perpendicular slopes multiply to −1: check the sign.'], [q(a, B), 'Flip the slope and change its sign.']]),
    [[`y = ${terms([[-a, B], 'x'], [[c, B], ''])}`, 'rearrange to y = mx + b first'], [`m = ${q(-a, B)}`, 'the slope of the given line'], [`perpendicular slope: ${q(B, a)}`, 'the negative reciprocal']],
    `In standard form, the number in front of x is not the slope. Rearrange to y = mx + b to get m = ${q(-a, B)}, and only then take the negative reciprocal.`, near(m * perp, -1))
}
function circleRadius(rng: Rng): Problem {
  const r2 = draw(() => rng.int(10, 95), (n) => !Number.isInteger(Math.sqrt(n))), r = Math.sqrt(r2)
  return T(<>A circle has the equation x² + y² = {r2}. How long is its diameter, to one decimal place?</>,
    askNum(rng, 'Diameter:', rnd(2 * r), [[r2, 'The right side is r², not the diameter.'], [2 * r2, 'The right side is r². Take the square root first.'], [rnd(r), 'That is the radius.']], (x) => `${nm(x, 1)} units`),
    [[`r² = ${r2}`, 'the right side is the radius squared'], [`r = √${r2} ≈ ${nm(r, 3)}`, 'take the square root'], [`d = 2r ≈ ${nm(2 * r, 1)}`, 'the diameter is twice the radius']],
    `x² + y² = r², so ${r2} is the radius squared. The radius is √${r2} ≈ ${nm(r, 1)}, and the diameter is twice that.`, near((2 * r) ** 2, 4 * r2))
}
function altitudeSlope(rng: Rng): Problem {
  const [A, B, C] = draw(() => [0, 1, 2].map(() => [rng.int(-6, 6), rng.int(-6, 6)]), ([a, b, c]) => b[0] !== c[0] && b[1] !== c[1] && Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) > 6 && a[0] !== (b[0] + c[0]) / 2
    && (a[1] - (b[1] + c[1]) / 2) * (c[1] - b[1]) !== -(a[0] - (b[0] + c[0]) / 2) * (c[0] - b[0])) // not isosceles: the median is not the altitude
  const dx = C[0] - B[0], dy = C[1] - B[1], mx = B[0] + C[0], my = B[1] + C[1]
  return T(<>△ABC has vertices A{pt(A[0], A[1])}, B{pt(B[0], B[1])} and C{pt(C[0], C[1])}. Find the slope of the altitude from A.</>,
    ask(rng, 'Slope of the altitude:', q(-dx, dy), [[q(2 * A[1] - my, 2 * A[0] - mx), 'That is the median: it goes to the midpoint of BC.'], [q(dy, dx), 'That is the slope of BC. The altitude is perpendicular to it.'], [q(dx, dy), 'Perpendicular slopes multiply to −1: change the sign too.']]),
    [[`slope of BC = {${nm(C[1])} − ${B[1] < 0 ? `(${nm(B[1])})` : nm(B[1])}|${nm(C[0])} − ${B[0] < 0 ? `(${nm(B[0])})` : nm(B[0])}} = ${q(dy, dx)}`, 'the side across from A'], [`slope of the altitude = ${q(-dx, dy)}`, 'perpendicular to BC: the negative reciprocal']],
    `An altitude is perpendicular to the opposite side; it usually misses the midpoint. Going to the midpoint of BC gives the median, with slope ${q(2 * A[1] - my, 2 * A[0] - mx)}.`, dx * dy !== 0 && near((dy / dx) * (-dx / dy), -1))
}

/* =================== Quadratics =================== */
function squareBinomial(rng: Rng): Problem {
  const a = rng.int(1, 5), b = nz(rng, -7, 7), P = times([a, b], [a, b])
  return T(<Do say="Expand and simplify:" eq={`(${lin(a, b)})²`} />,
    ask(rng, 'Expanded:', poly(P), [[poly([a * a, 0, b * b]), 'Write it as two brackets: there are four products.'], [poly([a * a, a * b, b * b]), 'There are two middle terms.'], [poly([a * a, 0, -b * b]), 'A squared number is positive, and a middle term is missing.'], [poly([a * a, -2 * a * b, b * b]), 'Check the sign of the middle term.']]),
    [[`(${lin(a, b)})(${lin(a, b)})`, 'squaring means multiplying the bracket by itself'], [terms([a * a, 'x²'], [a * b, 'x'], [a * b, 'x'], [b * b, '']), 'four products'], [poly(P), 'collect the middle terms']],
    `(${lin(a, b)})² is not ${poly([a * a, 0, b * b])}. The two middle products add up to ${terms([2 * a * b, 'x'])}, and that term is the one people lose.`, [2, -3].every((x) => at(P, x) === (a * x + b) ** 2))
}
function factorFully(rng: Rng): Problem {
  const [k, m] = [rng.int(2, 6), rng.int(2, 7)]
  return T(<Do say="Factor fully:" eq={poly([k, 0, -k * m * m])} />,
    ask(rng, 'Fully factored:', `${k}(x − ${m})(x + ${m})`, [[`${k}(x² − ${m * m})`, 'Not finished: what is in the bracket is a difference of squares.'], [`${k}(x − ${m})²`, 'Expand it: that has a middle term.'], [`(${k}x − ${k * m})(${k}x + ${k * m})`, `Expand it: the first term would be ${k * k}x².`], [`(x − ${m})(x + ${m})`, `The common factor ${k} can’t disappear.`]]),
    [[`${k}(x² − ${m * m})`, 'common factor first'], [`${k}(x − ${m})(x + ${m})`, 'then the difference of squares']],
    `Taking out ${k} is only the first step. “Fully” means checking every bracket again: x² − ${m * m} is a difference of squares.`, [1, 5].every((x) => k * (x - m) * (x + m) === k * x * x - k * m * m))
}
function lostZero(rng: Rng): Problem {
  const a = rng.int(1, 4), r = nz(rng, -7, 7), b = a * r
  return T(<Do say="Solve:" eq={`${terms([a, 'x²'])} = ${terms([b, 'x'])}`} />,
    ask(rng, 'The solution:', `x = 0 or x = ${nm(r)}`, [[`x = ${nm(r)}`, 'Dividing both sides by x loses a solution.'], [`x = 0 or x = ${nm(-r)}`, 'Check the sign in the bracket.'], ['x = 0', 'There is a second factor.'], [`x = ${nm(r)} or x = ${nm(-r)}`, 'Move everything to one side, then factor.']]),
    [[`${poly([a, -b, 0])} = 0`, 'move everything to one side'], [`${a === 1 ? '' : a}x(${lin(1, -r)}) = 0`, 'take out the common factor'], [`x = 0 or x = ${nm(r)}`, 'either factor can be 0']],
    `Dividing both sides by x throws away x = 0, because you can’t divide by 0. Move everything to one side and factor instead.`, a * r * r === b * r)
}
function productNotZero(rng: Rng): Problem {
  const [r, s] = draw(() => [nz(rng, -7, 7), nz(rng, -7, 7)], ([r, s]) => r < s && r + s !== 0), d = rng.int(1, 5)
  // (x − p)(x − t) = k with roots r and s: p + t = r + s
  const p = r + d, t = s - d, k = p * t - r * s
  if (k === 0 || p === 0 || t === 0) return productNotZero(rng)
  const both = (u: number, v: number) => { const [a, b] = [u, v].sort((x, y) => x - y); return a === b ? `x = ${nm(a)}` : `x = ${nm(a)} or x = ${nm(b)}` }
  return T(<Do say="Solve:" eq={`(${lin(1, -p)})(${lin(1, -t)}) = ${nm(k)}`} />,
    ask(rng, 'The solution:', both(r, s), [[both(p, t), `The brackets multiply to ${nm(k)}, not 0.`], [both(p + k, t + k), `Two numbers can multiply to ${nm(k)} in many ways, so you can’t set each bracket equal to ${nm(k)}.`], [both(-r, -s), 'The factor (x − a) gives the root x = a.'], [both(r, -s), 'Check each root in the original equation.']]),
    [[`${poly([1, -(p + t), p * t])} = ${nm(k)}`, 'expand'], [`${poly([1, -(r + s), r * s])} = 0`, 'make one side 0'], [`(${lin(1, -r)})(${lin(1, -s)}) = 0`, 'factor again'], [both(r, s), 'now each bracket can be 0']],
    `It looks ready to solve, but setting each bracket equal to 0 only works when the product is 0. Here it is ${nm(k)}: expand, move ${nm(k)} over, and factor again.`, [r, s].every((x) => (x - p) * (x - t) === k))
}
function discriminantSigns(rng: Rng): Problem {
  const [a, b, c] = draw(() => [rng.int(1, 4), -rng.int(2, 9), -rng.int(1, 6)], ([a, b, c]) => !Number.isInteger(Math.sqrt(b * b - 4 * a * c))), D = b * b - 4 * a * c
  const roots = (B: number, d: number) => { const s = Math.sqrt(d); return `x ≈ ${nm((-B - s) / (2 * a))} or x ≈ ${nm((-B + s) / (2 * a))}` }
  const D2 = b * b + 4 * a * c, x1 = (-b + Math.sqrt(D)) / (2 * a)
  return T(<Do say="Solve with the quadratic formula, to two decimal places:" eq={`${poly([a, b, c])} = 0`} />,
    ask(rng, 'The solution:', roots(b, D), [[roots(-b, D), `−b is −(${nm(b)}) = ${-b}.`], [D2 >= 0 ? roots(b, D2) : 'no real solution', `−4ac is −4(${a})(${nm(c)}), which is positive.`], [`x ≈ ${nm(-b - Math.sqrt(D) / (2 * a))} or x ≈ ${nm(-b + Math.sqrt(D) / (2 * a))}`, 'The whole top is divided by 2a, −b as well.'], [`x ≈ ${nm(x1)}`, '± gives two roots.']]),
    [[`x = {−(${nm(b)}) ± √((${nm(b)})² − 4(${a})(${nm(c)}))|2(${a})}`, 'negative numbers go in brackets'], [`x = {${-b} ± √${D}|${2 * a}}`, `(${nm(b)})² = ${b * b}, and −4(${a})(${nm(c)}) = +${-4 * a * c}`], [roots(b, D), 'one root for +, one for −']],
    `There are two sign traps: −b is −(${nm(b)}) = ${-b}, and −4ac is positive because c is negative, so you add: ${b * b} + ${-4 * a * c} = ${D}.`, Math.abs(at([a, b, c], x1)) < 1e-9)
}
function squareWithA(rng: Rng): Problem {
  const a = rng.pick([2, 3, 4, -2, -3]), h = nz(rng, -5, 5), k = nz(rng, -9, 9), b = -2 * a * h, c = a * h * h + k
  if (c === 0) return squareWithA(rng)
  const V = (h2: number, k2: number) => `y = ${nm(a)}(${lin(1, -h2)})²${k2 ? ` ${k2 < 0 ? '−' : '+'} ${nm(Math.abs(k2))}` : ''}`
  return T(<Do say="Write in vertex form by completing the square:" eq={`y = ${poly([a, b, c])}`} />,
    ask(rng, 'Vertex form:', V(h, k), [[V(h, c - h * h), `The ${h * h} is inside a bracket that is multiplied by ${nm(a)}.`], [V(-h, k), 'Expand to check the sign of the middle term.'], [V(h, c + a * h * h), 'Take away what you added.'], [V(2 * h, k), 'Use half of the coefficient of x.']]),
    [[`y = ${nm(a)}(${poly([1, -2 * h, 0])}) ${c < 0 ? '−' : '+'} ${Math.abs(c)}`, `take ${nm(a)} out of the x-terms`], [`y = ${nm(a)}(${poly([1, -2 * h, h * h])} − ${h * h}) ${c < 0 ? '−' : '+'} ${Math.abs(c)}`, 'add and subtract the square'], [`y = ${nm(a)}(${lin(1, -h)})² ${a > 0 ? '−' : '+'} ${Math.abs(a) * h * h} ${c < 0 ? '−' : '+'} ${Math.abs(c)}`, `−${h * h} leaves the bracket multiplied by ${nm(a)}`], [V(h, k), 'collect the constants']],
    `When −${h * h} leaves the bracket, it gets multiplied by the ${nm(a)} in front: it becomes ${nm(-a * h * h)}, not −${h * h}.`, [0, 3].every((x) => a * (x - h) ** 2 + k === at([a, b, c], x)))
}
function vertexSign(rng: Rng): Problem {
  const a = rng.pick([2, 3, -1, -2, -3]), h = -rng.int(1, 7), k = nz(rng, -8, 8), up = a > 0
  return T(<>For the parabola y = {terms([a, `(${lin(1, -h)})²`], [k, ''])}, find the vertex and state whether y has a maximum or a minimum.</>,
    ask(rng, 'Vertex:', `${pt(h, k)}, ${up ? 'minimum' : 'maximum'}`, [[`${pt(-h, k)}, ${up ? 'minimum' : 'maximum'}`, `The bracket is 0 when x = ${nm(h)}.`], [`${pt(h, k)}, ${up ? 'maximum' : 'minimum'}`, `a = ${nm(a)} tells you which way it opens.`], [`${pt(-h, -k)}, ${up ? 'minimum' : 'maximum'}`, 'Only the number in the bracket changes sign.']]),
    [[`${lin(1, -h)} = 0 when x = ${nm(h)}`, 'the vertex is where the bracket is 0'], [`vertex: ${pt(h, k)}`, `y = ${nm(k)} there`], [up ? 'opens up: minimum' : 'opens down: maximum', `a = ${nm(a)}`]],
    `The form is a(x − h)² + k, so ${lin(1, -h)} is x − (${nm(h)}) and h = ${nm(h)}. The number in the bracket has the opposite sign; k does not.`, a * (h - h) ** 2 + k === k)
}
function heightNotTime(rng: Rng): Problem {
  const t = rng.int(1, 5), h0 = rng.int(1, 12), v = 10 * t, H = h0 + 5 * t * t
  return T(<>A ball is thrown upward. Its height in metres after t seconds is h = −5t² + {v}t + {h0}. What is its maximum height?</>,
    askNum(rng, 'Maximum height:', H, [[t, 'That is the time when it reaches the top.'], [H - h0, `Don’t forget the starting height, ${h0} m.`], [h0 + v * t, 'Substitute into the whole formula.']], (x) => `${nm(x)} m`),
    [[`t = −{b|2a} = −{${v}|2(−5)} = ${t}`, 'the time at the vertex'], [`h = −5(${t})² + ${v}(${t}) + ${h0}`, 'substitute the time to get the height'], [`h = ${H} m`, 'the maximum height']],
    `The x-coordinate of the vertex, ${t}, is the time in seconds. The height is the other coordinate: substitute t = ${t} to get ${H} m.`, [t - 0.1, t + 0.1].every((s) => -5 * s * s + v * s + h0 < H) && -5 * t * t + v * t + h0 === H)
}
function negativeBase(rng: Rng): Problem {
  const b = rng.int(2, 6), n = b < 4 ? rng.pick([2, 4]) : 2, neg = rng.chance(0.5), v = b ** n
  return neg
    ? T(<Do say="Evaluate as a fraction:" eq={`(−${b})^{−${n}}`} />, ask(rng, 'Value:', q(1, v), [[q(-1, v), `(−${b}) is multiplied by itself ${n} times: an even number of negatives.`], [nm(v), 'A negative exponent means one over the power.'], [nm(-v), 'A negative exponent doesn’t make the answer negative.'], [q(-1, b * n), 'It is a power, not a multiplication.']]),
      [[`{1|(−${b})^{${n}}}`, 'negative exponent: one over the power'], [q(1, v), 'an even number of negatives is positive']], `The two negatives do different jobs. The negative exponent means “one over”; it doesn’t change the sign. The base −${b} is in brackets, so it is squared along with its sign.`, near((-b) ** -n, 1 / v))
    : T(<Do say="Evaluate as a fraction:" eq={`−${b}^{−${n}}`} />, ask(rng, 'Value:', q(-1, v), [[q(1, v), `There are no brackets, so the exponent belongs to ${b} only.`], [nm(v), 'A negative exponent means one over the power.'], [nm(-v), 'A negative exponent means one over the power.'], [q(-1, b * n), 'It is a power, not a multiplication.']]),
      [[`−{1|${b}^{${n}}}`, `the exponent belongs to ${b}, not to the minus sign`], [q(-1, v), 'the minus sign stays in front']], `Without brackets, the exponent belongs only to the ${b}. The minus sign waits in front: −${b}^{−${n}} is negative, but (−${b})^{−${n}} is positive.`, near(-(b ** -n), -1 / v))
}
function unevenTable(rng: Rng): Problem {
  const xs = rng.pick([[0, 1, 3, 4, 6], [1, 2, 4, 7, 8], [0, 2, 3, 5, 6]]), m = rng.pick([2, 3, 4, -2, -3]), b = rng.int(-6, 9), ys = xs.map((x) => m * x + b)
  return T(<>Is this relation linear, quadratic, or neither? Explain how you know.<Table rows={[['x', xs.map((x) => nm(x))], ['y', ys.map((y) => nm(y))]]} /></>,
    ask(rng, 'The relation is', 'linear', [['quadratic', 'Look at the x-values: they don’t go up by the same amount.'], ['neither', 'The y-changes differ, but so do the x-changes. Compare them.'], ['exponential', 'Compare the change in y with the change in x.']]),
    [[`change in y: ${ys.slice(1).map((y, i) => nm(y - ys[i])).join(', ')}`, 'these are not equal …'], [`change in x: ${xs.slice(1).map((x, i) => nm(x - xs[i])).join(', ')}`, '… but the x-values don’t go up evenly'], [`slope = ${nm(m)} every time`, 'change in y divided by change in x'], ['linear', 'a constant slope']],
    `First differences only work when x goes up by the same amount each time. Here it doesn’t, so work out the slope between points instead: it is always ${nm(m)}.`, ys.slice(1).every((y, i) => (y - ys[i]) / (xs[i + 1] - xs[i]) === m))
}

/* =================== Trigonometry =================== */
function similarWhole(rng: Rng): Problem {
  const [ad, db, k] = [rng.int(2, 8), rng.int(2, 8), rng.int(2, 5)], bc = (ad + db) * k, de = ad * k
  return T(<>In △ABC, D is on AB and E is on AC, with DE parallel to BC. AD = {ad} cm, DB = {db} cm and BC = {bc} cm. Find DE.</>,
    askNum(rng, 'DE =', de, [[(ad / db) * bc, 'DB is not a side of either triangle. Use the whole side AB.'], [(db / (ad + db)) * bc, 'AD is the side of the small triangle.'], [bc - db, 'Similar triangles use multiplying, not subtracting.']], (x) => `${nm(x, 1)} cm`),
    [[`△ADE ~ △ABC`, 'they share ∠A, and the parallel lines make equal angles'], [`AB = ${ad} + ${db} = ${ad + db}`, 'the whole side of the big triangle'], [`{DE|${bc}} = {${ad}|${ad + db}}`, 'small over big, both times'], [`DE = ${de} cm`, `multiply both sides by ${bc}`]],
    `The big triangle’s side is all of AB = ${ad + db}, not DB = ${db}. DB is only the leftover piece: it isn’t a side of either triangle.`, near(de / bc, ad / (ad + db)))
}
function unknownBelow(rng: Rng): Problem {
  const A = rng.int(25, 65), o = rng.int(6, 30), [fn, name] = rng.pick([['tan', 'adjacent'], ['sin', 'hypotenuse']] as const)
  const f = fn === 'tan' ? Math.tan(rad(A)) : Math.sin(rad(A)), x = o / f
  return T(<>In a right triangle, ∠A = {A}° and the side opposite ∠A is {o} cm. Find the {name === 'adjacent' ? 'side adjacent to ∠A' : 'hypotenuse'}, to one decimal place.</>,
    askNum(rng, 'Length:', rnd(x), [[rnd(o * f), 'The unknown is on the bottom of the fraction, so you divide.'], [rnd(o / (fn === 'tan' ? Math.sin(rad(A)) : Math.tan(rad(A)))), `Which ratio uses the opposite side and the ${name}?`], [rnd(o / Math.cos(rad(A))), `Which ratio uses the opposite side and the ${name}?`]], (v) => `${nm(v, 1)} cm`),
    [[`${fn} ${A}° = {${o}|x}`, `opposite over ${name}`], [`x ${fn} ${A}° = ${o}`, 'multiply both sides by x'], [`x = {${o}|${fn} ${A}°} ≈ ${nm(rnd(x), 1)} cm`, `divide by ${fn} ${A}°`]],
    `The unknown is on the bottom, so the last step is to divide: ${o} divided by ${fn} ${A}°. Multiplying gives ${nm(rnd(o * f), 1)}. ${fn === 'sin' ? 'A hypotenuse can’t be shorter than another side.' : `Check: the ${A > 45 ? 'opposite side should be longer, because ∠A is more than 45°' : A < 45 ? 'adjacent side should be longer, because ∠A is less than 45°' : 'two sides should be equal'}.`}`, near(x * f, o))
}
function depression(rng: Rng): Problem {
  const A = draw(() => rng.int(18, 60), (a) => Math.abs(a - 45) > 3), h = 5 * rng.int(6, 24), d = h / Math.tan(rad(A))
  return T(<>From the top of a cliff {h} m high, the angle of depression to a boat is {A}°. How far is the boat from the base of the cliff, to the nearest metre?</>,
    askNum(rng, 'Distance:', Math.round(d), [[Math.round(h * Math.tan(rad(A))), 'The angle of depression is measured down from the horizontal, not from the cliff.'], [Math.round(h / Math.sin(rad(A))), 'That is the distance straight from the top of the cliff.'], [Math.round(h * Math.cos(rad(A))), 'Which ratio uses the opposite and adjacent sides?']], (v) => `${nm(v, 0)} m`),
    [[`angle at the boat = ${A}°`, 'the horizontal line and the water are parallel: a Z-pattern'], [`tan ${A}° = {${h}|d}`, 'the cliff is across from that angle'], [`d = {${h}|tan ${A}°} ≈ ${nm(d, 0)} m`, 'solve for d']],
    `The angle of depression is between the horizontal and the line of sight, so it goes outside the triangle at the top. Inside the triangle, ${A}° is the angle at the boat, and the angle at the top is ${90 - A}°.`, near(deg(Math.atan(h / d)), A))
}
function whichAngle(rng: Rng): Problem {
  const [a, c] = draw(() => [rng.int(4, 15), rng.int(8, 25)], ([a, c]) => a < c - 1 && Math.abs(a / c - Math.SQRT1_2) > 0.03), B = deg(Math.acos(a / c))
  return T(<>In △ABC, ∠C = 90°, BC = {a} cm and AB = {c} cm. Find ∠B, to the nearest degree.</>,
    askNum(rng, '∠B =', Math.round(B), [[Math.round(90 - B), 'That is ∠A: BC is beside ∠B, not across from it.'], [Math.round(deg(Math.atan(a / c))), 'AB is the hypotenuse, across from the right angle.'], [Math.round(90 - deg(Math.atan(a / c))), 'AB is the hypotenuse, across from the right angle.']], (v) => `${nm(v, 0)}°`),
    [[`AB = ${c} is the hypotenuse`, 'across from the right angle at C'], [`BC = ${a} is adjacent to ∠B`, 'both have the letter B'], [`cos B = {${a}|${c}}`, 'adjacent over hypotenuse'], [`∠B = cos⁻¹(${nm(a / c, 4)}) ≈ ${nm(B, 0)}°`]],
    `Opposite and adjacent depend on which angle you look from. BC touches B, so it is adjacent to ∠B. Using sine gives ∠A = ${nm(90 - B, 0)}° instead. Draw and label the triangle first.`, near(Math.cos(rad(B)) * c, a))
}
function matchPairs(rng: Rng): Problem {
  const [A, B] = draw(() => [rng.int(40, 75), rng.int(40, 75)], ([A, B]) => 180 - A - B < 88 && 180 - A - B > 35 && Math.abs(A - B) > 4 && Math.abs(180 - A - 2 * B) > 4), c = rng.int(8, 25), C = 180 - A - B
  const a = (c * Math.sin(rad(A))) / Math.sin(rad(C))
  return T(<>In △ABC, ∠A = {A}°, ∠B = {B}° and c = {c} cm. Find a, to one decimal place.</>,
    askNum(rng, 'a =', rnd(a), [[rnd((c * Math.sin(rad(A))) / Math.sin(rad(B))), 'Side c is across from ∠C, not ∠B. Find ∠C first.'], [rnd((c * Math.sin(rad(C))) / Math.sin(rad(A))), 'Check which side goes with which angle.'], [rnd((c * Math.sin(rad(B))) / Math.sin(rad(C))), 'That is side b.']], (v) => `${nm(v, 1)} cm`),
    [[`∠C = 180° − ${A}° − ${B}° = ${C}°`, 'c is across from ∠C, so find ∠C first'], [`{a|sin ${A}°} = {${c}|sin ${C}°}`, 'each side over the sine of its own angle'], [`a = {${c} sin ${A}°|sin ${C}°} ≈ ${nm(rnd(a), 1)} cm`]],
    `The sine law needs each side with the angle across from it. You are given ∠B and side c, which don’t match. Find ∠C = ${C}° first.`, near(a / Math.sin(rad(A)), c / Math.sin(rad(C))))
}
function cosineOrder(rng: Rng): Problem {
  const [b, c] = [rng.int(6, 16), rng.int(6, 16)], A = rng.int(40, 80), a2 = b * b + c * c - 2 * b * c * Math.cos(rad(A)), a = Math.sqrt(a2)
  const wrong = Math.sqrt((b * b + c * c - 2 * b * c) * Math.cos(rad(A)))
  return T(<>In △ABC, b = {b} cm, c = {c} cm and ∠A = {A}°. Find a, to one decimal place.</>,
    askNum(rng, 'a =', rnd(a), [[rnd(wrong), 'Work out 2bc cos A before you subtract.'], [rnd(a2), 'That is a². Take the square root.'], [rnd(Math.hypot(b, c)), 'That only works for a right angle.'], [rnd(Math.sqrt(b * b + c * c + 2 * b * c * Math.cos(rad(A)))), 'The last term is subtracted.']], (v) => `${nm(v, 1)} cm`),
    [[`a² = ${b}² + ${c}² − 2(${b})(${c}) cos ${A}°`, 'cosine law: the angle is between the two sides'], [`a² = ${b * b + c * c} − ${nm(2 * b * c * Math.cos(rad(A)))}`, 'the multiplying comes before the subtracting'], [`a = √${nm(a2)} ≈ ${nm(rnd(a), 1)} cm`, 'don’t forget the square root']],
    `The cosine belongs only to the 2bc: ${2 * b * c} cos ${A}° is one term. Working out ${b * b + c * c} − ${2 * b * c} first and then multiplying by the cosine breaks the order of operations.`, near((b - c * Math.cos(rad(A))) ** 2 + (c * Math.sin(rad(A))) ** 2, a2))
}

export const geometryTraps10 = [
  trap('trsys2', 'Elimination', 'Subtracting a negative in elimination', ['sys2'], elimination),
  trap('trask2', 'Ticket sales', 'Solving for the wrong unknown', ['syswd2', 'sysapp2'], otherUnknown),
  trap('trdist2', 'Length with negatives', 'Dropping a double negative', ['dist2', 'mid2', 'ptline2', 'verify2'], distanceSigns),
  trap('trperp2', 'Slope from standard form', 'Reading the slope from standard form', ['perp2', 'lineeq2', 'forms2', 'ptline2', 'bisect2'], perpStandard),
  trap('trcirc2', 'Size of a circle', 'r² is not r', ['circle2'], circleRadius),
  trap('tralt2', 'Lines in a triangle', 'Mixing up the altitude and the median', ['median2', 'geoterms', 'bisect2'], altitudeSlope),
]
export const quadraticTraps10 = [
  trap('trsqr2', 'Square a binomial', 'Losing the middle term of a square', ['expand2'], squareBinomial),
  trap('trfac2', 'Factor fully', 'Stopping before it is fully factored', ['factor2', 'comfac2'], factorFully),
  trap('trzero2', 'x on both sides', 'Dividing by x loses a solution', ['facsolve2'], lostZero),
  trap('trprod2', 'Brackets with a number', 'The product isn’t 0', ['facsolve2', 'qroots2'], productNotZero),
  trap('trdisc2', 'Quadratic formula', 'Signs in the quadratic formula', ['qroots2', 'disc2'], discriminantSigns),
  trap('trcsq2', 'Complete the square', 'Forgetting to multiply by a', ['vform2', 'csqa2'], squareWithA),
  trap('trvert2', 'Read the vertex', 'The sign of the vertex', ['vform2', 'zeros2', 'pargraph2', 'pareq2', 'partrans2'], vertexSign),
  trap('trmax2', 'Highest point', 'Giving the time instead of the height', ['proj2', 'above2', 'quadwp2'], heightNotTime),
  trap('trneg2', 'Negative powers', 'Negative bases and negative exponents', ['negexp2'], negativeBase),
  trap('trdiff2', 'Read the table', 'First differences with uneven x-values', ['secdiff2'], unevenTable),
]
export const trigTraps10 = [
  trap('trsim2', 'Triangle in a triangle', 'Using the leftover piece of a side', ['similar2', 'simapp2'], similarWhole),
  trap('trside2', 'Find the side', 'The unknown is on the bottom', ['trigside2', 'twotri2'], unknownBelow),
  trap('trang2', 'Find the angle', 'Opposite or adjacent?', ['trigangle2'], whichAngle),
  trap('trdep2', 'Boat from a cliff', 'Where the angle of depression goes', ['elev2', 'twotri2'], depression),
  trap('trsin2', 'Sine law', 'A side and an angle that don’t match', ['sinelaw2', 'lawwp2'], matchPairs),
  trap('trcos2', 'Cosine law', 'Order of operations in the cosine law', ['coslaw2', 'cosang2', 'lawwp2'], cosineOrder),
]
