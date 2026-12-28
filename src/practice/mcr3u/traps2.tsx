/* oxlint-disable react/only-export-components -- question data file */
import type { Rng } from '../../lib/rng'
import { money, nm, sup } from '../fmt'
import { ask, askNum, at, fac, lin, near, nz, par, poly, pt, q, terms } from '../kit'
import { DEG, setChoice, SetR } from '../trigEquations'
import { deg, Do, draw, rad, rnd, T, trap } from '../trapkit'
import { choose, type Problem } from '../types'

/* MCR3U test traps for every unit (the trig-equation traps are in traps.tsx): see trapkit.tsx */

/* =================== Functions =================== */
function inverseNotReciprocal(rng: Rng): Problem {
  const a = nz(rng, -5, 6), b = nz(rng, -9, 9), x = nz(rng, -6, 6), v = a * x + b
  if (Math.abs(a) === 1 || v === 0 || a * v + b === 0) return inverseNotReciprocal(rng)
  return T(<>Given 𝑓(x) = {lin(a, b)}, find 𝑓⁻¹({nm(v)}).</>,
    ask(rng, 'Value:', nm(x), [[q(1, a * v + b), 'The −1 is not an exponent here: it means the inverse function.'], [nm(a * v + b), `That is 𝑓(${nm(v)}). The inverse undoes 𝑓.`], [nm(-x), 'Check by putting your answer into 𝑓.']], () => nm(x + rng.pick([-2, -1, 1, 2]))),
    [[`${lin(a, b)} = ${nm(v)}`, `𝑓⁻¹(${nm(v)}) is the input that gives ${nm(v)}`], [`${terms([a, 'x'])} = ${nm(v - b)}`], [`x = ${nm(x)}`, `check: 𝑓(${nm(x)}) = ${nm(v)}`]],
    `𝑓⁻¹ is the inverse function, not “one over 𝑓”. It answers the question “which input gives ${nm(v)}?”`, a * x + b === v)
}
function factorTheK(rng: Rng): Problem {
  const k = rng.int(2, 4), c = nz(rng, -5, 5), say = (n: number) => `${nm(Math.abs(n))} ${n < 0 ? 'right' : 'left'}`
  return T(<>The graph of y = 𝑓(x) is compressed horizontally and then translated to give y = 𝑓({lin(k, k * c)}). What is the horizontal translation?</>,
    ask(rng, 'Horizontal translation:', say(c), [[say(k * c), `Factor out the ${k} first.`], [say(-c), 'x + 3 moves left and x − 3 moves right.'], [say(-k * c), `Factor out the ${k} first, then check the direction.`]]),
    [[`y = 𝑓(${k}(${lin(1, c)}))`, `factor ${k} out of both terms`], [`translation: ${say(c)}`, `${lin(1, c)} is x − (${nm(-c)})`]],
    `The translation only shows after you factor out k. ${lin(k, k * c)} = ${k}(${lin(1, c)}), so the graph moves ${say(c)}, not ${say(k * c)}.`, k * -c + k * c === 0)
}
function rootDomain(rng: Rng): Problem {
  const b = rng.int(2, 5), m = nz(rng, -5, 6), a = b * m
  return T(<Do say="Find the domain of" eq={`𝑓(x) = √(${nm(a)} − ${b}x)`} />,
    ask(rng, 'Domain:', `x ≤ ${nm(m)}`, [[`x ≥ ${nm(m)}`, 'Dividing an inequality by a negative number flips it.'], [`x ≥ ${nm(-m)}`, 'Solve for what is under the root to be 0 or more.'], ['x ≥ 0', 'The whole expression under the root must be 0 or more, not x.'], [`x < ${nm(m)}`, 'The square root of 0 is allowed.']]),
    [[`${nm(a)} − ${b}x ≥ 0`, 'what is under the root can’t be negative'], [`−${b}x ≥ ${nm(-a)}`], [`x ≤ ${nm(m)}`, `dividing by −${b} flips the inequality`]],
    `Dividing by −${b} flips the sign, so it is x ≤ ${nm(m)}. Test a number to be sure: x = ${nm(m - 1)} gives √${b}, which is fine, but x = ${nm(m + 1)} gives the root of a negative.`, a - b * (m - 1) > 0 && a - b * (m + 1) < 0)
}
function insideNotOutside(rng: Rng): Problem {
  const b = nz(rng, -6, 6), h = rng.int(1, 5), R = [1, -2 * h + b, h * h - b * h]
  if (R[1] === 0 || R[2] === 0) return insideNotOutside(rng)
  return T(<>Given 𝑓(x) = {poly([1, b, 0])}, simplify 𝑓(x − {h}).</>,
    ask(rng, `𝑓(x − ${h}) =`, poly(R), [[poly([1, b, -h]), `Replace every x with (x − ${h}); don’t subtract ${h} at the end.`], [poly([1, b, h * h - b * h]), `(x − ${h})² has a middle term.`], [poly([1, -2 * h + b, h * h]), `The second x is replaced as well.`], [poly([1, -2 * h + b, -h * h - b * h]), `(−${h})² is positive.`]]),
    [[`(x − ${h})² ${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}(x − ${h})`, `put (x − ${h}) in for every x`], [`${poly([1, -2 * h, h * h])} ${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}x ${b < 0 ? '+' : '−'} ${Math.abs(b) * h}`, 'expand'], [poly(R), 'collect like terms']],
    `𝑓(x − ${h}) is not 𝑓(x) − ${h}. Put brackets around x − ${h} and use it everywhere there was an x.`, [0, 4].every((x) => at([1, b, 0], x - h) === at(R, x)))
}
function hiddenRestriction(rng: Rng): Problem {
  const [r, s, t] = draw(() => [nz(rng, -6, 6), nz(rng, -6, 6), nz(rng, -6, 6)], ([r, s, t]) => r !== s && s !== t && r !== t)
  const S = (a: number, b: number, res: number[]) => `{${lin(1, -a)}|${lin(1, -b)}}, x ≠ ${[...res].sort((x, y) => x - y).map((x) => nm(x)).join(', ')}`
  return T(<Do say="Simplify and state the restrictions:" eq={`{${poly([1, -r - s, r * s])}|${poly([1, -r - t, r * t])}}`} />,
    ask(rng, 'Simplified, with restrictions:', S(s, t, [r, t]), [[S(s, t, [t]), 'Restrictions come from the original denominator, before you divide out a factor.'], [S(s, t, [-r, -t]), 'The factor (x − a) is 0 when x = a.'], [S(s, t, [r, s, t]), 'A zero in the numerator is allowed.']]),
    [[`{${fac(r)}${fac(s)}|${fac(r)}${fac(t)}}`, 'factor the top and the bottom'], [`x ≠ ${[r, t].sort((x, y) => x - y).map((x) => nm(x)).join(', ')}`, 'set the original denominator equal to 0 before dividing anything out'], [S(s, t, [r, t]), `then divide out ${fac(r)}`]],
    `${fac(r)} disappears when you simplify, but x = ${nm(r)} still made the original denominator 0. State restrictions before you divide out a factor.`, near(at([1, -r - s, r * s], 9.5) / at([1, -r - t, r * t], 9.5), (9.5 - s) / (9.5 - t)))
}
function subtractAll(rng: Rng): Problem {
  const [a, b, c, d, r] = draw(() => [rng.int(4, 9), rng.int(1, 9), rng.int(1, 3), rng.int(1, 9), nz(rng, -6, 6)], ([a, b, c, d, r]) => (a - c) * r + b + d !== 0 && b !== d && Math.abs(a - c) > 1 && (b + d) % (a - c) !== 0)
  const S = (m: number, n: number) => `{${lin(m, n)}|${lin(1, -r)}}`
  return T(<Do say="Simplify:" eq={`${S(a, b)} − ${S(c, -d)}`} />,
    ask(rng, 'Simplified:', S(a - c, b + d), [[S(a - c, b - d), 'The minus sign applies to the whole second numerator.'], [S(a + c, b - d), 'Subtract the x-terms.'], [S(a + c, b + d), 'Subtract the x-terms.']]),
    [[`{${lin(a, b)} − (${lin(c, -d)})|${lin(1, -r)}}`, 'same denominator: put brackets around the second numerator'], [`{${lin(a, b)} − ${c === 1 ? '' : c}x + ${d}|${lin(1, -r)}}`, 'the minus sign changes both signs'], [S(a - c, b + d), 'collect like terms']],
    `The minus sign in front of a fraction applies to its whole numerator. −(${lin(c, -d)}) is −${c === 1 ? '' : c}x + ${d}. Brackets keep you from losing that sign.`, near((a * 9.5 + b) / (9.5 - r) - (c * 9.5 - d) / (9.5 - r), ((a - c) * 9.5 + b + d) / (9.5 - r)))
}
function addRoots(rng: Rng): Problem {
  const n = rng.pick([2, 3, 5, 6, 7]), [a, b] = draw(() => [rng.int(2, 6), rng.int(2, 6)], ([a, b]) => a !== b), A = a * a * n, B = b * b * n
  return T(<Do say="Simplify:" eq={`√${A} + √${B}`} />,
    ask(rng, 'Simplified:', `${a + b}√${n}`, [[`√${A + B}`, 'Roots don’t add like that. Simplify each one first.'], [`${a + b}√${2 * n}`, 'Collect like roots the way you collect like terms.'], [`${a * b}√${n}`, 'Add the numbers in front.'], [`${a * a + b * b}√${n}`, `√${a * a} is ${a}.`]]),
    [[`√${A} = √${a * a} × √${n} = ${a}√${n}`, 'take out the perfect square'], [`√${B} = √${b * b} × √${n} = ${b}√${n}`], [`${a}√${n} + ${b}√${n} = ${a + b}√${n}`, 'like roots add like like terms']],
    `√${A} + √${B} is not √${A + B}. Roots multiply together, but they don’t add together. Try √9 + √16 = 7, while √25 = 5.`, near(Math.sqrt(A) + Math.sqrt(B), (a + b) * Math.sqrt(n)))
}
function priceNotIncreases(rng: Rng): Problem {
  const x = rng.int(2, 9), P = rng.int(10, 30), m = rng.int(2, 6), N = m * (P + 2 * x)
  return T(<>A shop sells {N} shirts a week at ${P} each. For every $1 the price goes up, it sells {m} fewer shirts. What price gives the most revenue?</>,
    askNum(rng, 'Best price:', P + x, [[x, 'That is how many dollars to raise the price by.'], [(P + x) * (N - m * x), 'That is the maximum revenue.'], [P + 2 * x, 'The best price is halfway between the zeros.']], (v) => `$${nm(v)}`),
    [[`R = (${P} + x)(${N} − ${m}x)`, 'x = the number of $1 increases'], [`zeros: x = −${P} and x = ${N / m}`, 'the maximum is halfway between them'], [`x = {−${P} + ${N / m}|2} = ${x}`], [`price = ${P} + ${x} = $${P + x}`, 'the question asks for the price']],
    `x = ${x} is the number of $1 increases, not the price. Write down what x stands for, then go back to the question: the price is ${P} + ${x} = $${P + x}.`, [x - 1, x + 1].every((y) => (P + y) * (N - m * y) < (P + x) * (N - m * x)))
}
function missingA(rng: Rng): Problem {
  const [r, s] = draw(() => [nz(rng, -5, 5), nz(rng, -5, 5)], ([r, s]) => r < s), a = rng.pick([2, 3, -1, -2, -3]), x = draw(() => rng.int(-4, 5), (x) => x !== r && x !== s), y = a * (x - r) * (x - s)
  const S = (k: number, u: number, v: number) => `𝑓(x) = ${k === 1 ? '' : k === -1 ? '−' : nm(k)}${fac(u)}${fac(v)}`
  return T(<>A quadratic function has zeros {nm(r)} and {nm(s)}, and its graph passes through {pt(x, y)}. Find its equation in factored form.</>,
    ask(rng, 'The equation:', S(a, r, s), [[S(1, r, s), `Check the point ${pt(x, y)}: there is a number a in front.`], [S(a, -r, -s), 'The zero r gives the factor (x − r).'], [S(-a, r, s), 'Check the sign of a with the point.']], () => S(a + rng.pick([1, 2, -4]), r, s)),
    [[`𝑓(x) = a${fac(r)}${fac(s)}`, 'the zeros give the factors, but not a'], [`${nm(y)} = a(${nm(x - r)})(${nm(x - s)})`, `substitute ${pt(x, y)}`], [`a = ${nm(a)}`], [S(a, r, s)]],
    `Many parabolas have the zeros ${nm(r)} and ${nm(s)}. The extra point is there to find a, the number in front. Always write the a first.`, a * (x - r) * (x - s) === y)
}
function bothKs(rng: Rng): Problem {
  const n = rng.int(2, 9), a = rng.pick([1, 1, 4, 9]), K = 2 * Math.sqrt(a) * n
  return T(<>For which values of k does the parabola y = {a === 1 ? '' : a}x² + kx + {n * n} touch the x-axis at exactly one point?</>,
    ask(rng, 'k =', `k = ±${K}`, [[`k = ${K}`, 'k² has two square roots.'], [`k = ±${K * K}`, 'Take the square root.'], [`k = ±${K / 2}`, 'D = b² − 4ac: don’t forget the 4.']]),
    [['b² − 4ac = 0', 'exactly one zero means the discriminant is 0'], [`k² − 4(${a})(${n * n}) = 0`], [`k² = ${K * K}`], [`k = ±${K}`, 'a square root equation has two answers']],
    `k² = ${K * K} has two solutions, ${K} and −${K}. One parabola touches the axis on the left and the other on the right.`, K * K - 4 * a * n * n === 0)
}
function lostPoint(rng: Rng): Problem {
  const [b, m] = draw(() => [rng.int(-5, 5), nz(rng, -5, 5)], ([b, m]) => b !== m), c = nz(rng, -6, 6), x = m - b, y = m * x + c
  const S = (...p: [number, number][]) => p.sort((u, v) => u[0] - v[0]).map(([u, v]) => pt(u, v)).join(' and ')
  return T(<>Find the points where the parabola y = {poly([1, b, c])} and the line y = {lin(m, c)} meet.</>,
    ask(rng, 'They meet at', S([0, c], [x, y]), [[S([x, y]), 'Dividing both sides by x loses a solution.'], [S([0, 0], [x, y]), `When x = 0, y is ${nm(c)}.`], [S([0, c], [-x, -m * x + c]), 'Check the sign when you factor.']]),
    [[`${poly([1, b, c])} = ${lin(m, c)}`, 'at a meeting point, the y-values are equal'], [`${poly([1, b - m, 0])} = 0`, 'move everything to one side'], [`x(${lin(1, b - m)}) = 0, so x = 0 or x = ${nm(x)}`, 'factor; don’t divide by x'], [S([0, c], [x, y]), 'substitute to find each y']],
    `Dividing by x throws away x = 0, and with it the point ${pt(0, c)}. Move everything to one side and factor.`, at([1, b, c], x) === y)
}

/* =================== Exponential =================== */
function negativeExponent(rng: Rng): Problem {
  const [base, r, root] = rng.pick([[4, 2, 2], [9, 2, 3], [16, 2, 4], [25, 2, 5], [8, 3, 2], [27, 3, 3], [64, 3, 4], [16, 4, 2], [81, 4, 3], [32, 5, 2]]), p = draw(() => rng.int(1, 3), (p) => p % r !== 0), v = root ** p
  return T(<Do say="Evaluate without a calculator:" eq={`${base}^{−${p}/${r}}`.replace(`${p}/${r}`, `{${p}|${r}}`)} />,
    ask(rng, 'Value:', q(1, v), [[nm(-v), 'A negative exponent doesn’t make the answer negative.'], [nm(v), 'The negative exponent means one over the power.'], [q(-1, v), 'The answer is positive.'], [q(-base * p, r), 'It is a power, not a multiplication.']]),
    [[`{1|${base}^{{${p}|${r}}}}`, 'a negative exponent means one over the power'], [`{1|${root}${sup(p)}}`, `the ${['', '', 'square', 'cube', 'fourth', 'fifth'][r]} root of ${base} is ${root}`], [q(1, v)]],
    `A negative exponent never makes the answer negative. It means “one over”: the answer is ${q(1, v)}, not ${nm(-v)}.`, near(base ** (-p / r), 1 / v))
}
function powerOfAll(rng: Rng): Problem {
  const k = rng.int(2, 5), m = rng.int(3, 5), n = rng.int(2, k < 4 ? 4 : 3), S = (c: number, e: number) => `${c}x${sup(e)}`
  return T(<Do say="Simplify:" eq={`(${k}x${sup(m)})${sup(n)}`} />,
    ask(rng, 'Simplified:', S(k ** n, m * n), [[S(k, m * n), `The exponent ${n} applies to the ${k} as well.`], [S(k * n, m * n), `${k}${sup(n)} is a power, not ${k} × ${n}.`], [S(k ** n, m + n), 'A power of a power: multiply the exponents.'], [S(k ** n, m ** n), 'Multiply the exponents.'], [S(k, m + n), `Raise the ${k} to the power as well, and multiply the exponents.`]]),
    [[`${k}${sup(n)} × (x${sup(m)})${sup(n)}`, 'everything in the bracket gets the exponent'], [S(k ** n, m * n), `multiply the exponents: ${m} × ${n} = ${m * n}`]],
    `The exponent outside applies to everything in the bracket, the ${k} included. ${k}${sup(n)} = ${k ** n}.`, near((k * 1.3 ** m) ** n, k ** n * 1.3 ** (m * n)))
}
function wholeExponent(rng: Rng): Problem {
  const p = rng.pick([2, 3, 5]), [a, c] = p === 5 ? [2, 3] : rng.pick([[2, 3], [1, 2], [1, 3], [2, 4], [3, 4]]), b = nz(rng, -4, 4), d = c - a
  if (a === 1) return wholeExponent(rng)
  return T(<Do say="Solve:" eq={`${p ** a}^{${lin(1, b)}} = ${p ** c}^{x}`} />,
    ask(rng, 'x =', q(a * b, d), [[q(b, d), `Multiply the whole exponent by ${a}: use brackets.`], [q(-a * b, d), 'Check the sign when you collect the x-terms.'], [q(a * b, a + c), 'Subtract the x-terms.'], [nm(b), 'The bases are different, so the exponents aren’t equal yet.']], () => q(a * b + rng.pick([1, 2, -1, -2]), d)),
    [[`${p}^{${a}(${lin(1, b)})} = ${p}^{${c}x}`, `write both sides as powers of ${p}`], [`${lin(a, a * b)} = ${c}x`, 'same base, so the exponents are equal'], [`x = ${q(a * b, d)}`, `collect the x-terms`]],
    `${p ** a} = ${p}${sup(a)}, so the whole exponent gets multiplied by ${a}: ${a}(${lin(1, b)}) = ${lin(a, a * b)}, not ${lin(a, b)}. Put brackets around it.`, near(a * ((a * b) / d + b), c * ((a * b) / d)))
}
function keepsNotLoses(rng: Rng): Problem {
  const r = rng.pick([8, 12, 15, 18, 20, 25]), P = 1000 * rng.int(12, 40), n = rng.int(2, 4), v = P * (1 - r / 100) ** n
  return T(<>A car bought for {money(P)} loses {r}% of its value each year. What is it worth after {n} years?</>,
    askNum(rng, 'Value:', rnd(v, 2), [[rnd(P * (r / 100) ** n, 2), `It loses ${r}%, so it keeps ${100 - r}%.`], [rnd(P * (1 + r / 100) ** n, 2), 'The value goes down.'], [rnd(Math.max(0, P * (1 - (r * n) / 100)), 2), `Each year it loses ${r}% of what is left, not of the first price.`]], money),
    [[`100% − ${r}% = ${100 - r}%`, 'the part it keeps each year'], [`V = ${P}(${nm(1 - r / 100)})${sup(n)}`, 'multiply by that once a year'], [`V ≈ ${money(v)}`]],
    `Losing ${r}% means keeping ${100 - r}%, so the base is ${nm(1 - r / 100)}. A base of ${nm(r / 100)} would mean only ${r}% is left after a single year.`, near(v / (1 - r / 100) ** n, P))
}
function expIntercept(rng: Rng): Problem {
  const a = rng.int(2, 6), b = rng.int(2, 5), c = draw(() => nz(rng, -9, 9), (c) => a + c !== 0)
  return T(<>Find the y-intercept of y = {a}({b})<sup>x</sup> {c < 0 ? '−' : '+'} {Math.abs(c)}.</>,
    askNum(rng, 'y-intercept:', a + c, [[a, `Don’t forget the ${nm(c)} at the end.`], [c, 'That is the horizontal asymptote.'], [a * b + c, `${b}⁰ is 1, not ${b}.`], [1 + c, `Multiply by ${a} as well.`]]),
    [[`y = ${a}(${b})⁰ ${c < 0 ? '−' : '+'} ${Math.abs(c)}`, 'the y-intercept is where x = 0'], [`y = ${a}(1) ${c < 0 ? '−' : '+'} ${Math.abs(c)}`, `${b}⁰ = 1`], [`y = ${nm(a + c)}`]],
    `The ${a} in front is only the y-intercept when nothing is added at the end. Put x = 0 in: ${b}⁰ = 1, so y = ${a} ${c < 0 ? '−' : '+'} ${Math.abs(c)}.`, a * b ** 0 + c === a + c)
}

/* =================== Discrete =================== */
function nMinusOne(rng: Rng): Problem {
  const a = rng.int(-9, 20), d = nz(rng, -7, 9), n = rng.int(20, 60), v = a + (n - 1) * d
  return T(<>For the arithmetic sequence {[0, 1, 2, 3].map((i) => nm(a + i * d)).join(', ')}, … find t{String(n).split('').map((c) => '₀₁₂₃₄₅₆₇₈₉'[Number(c)]).join('')}.</>,
    askNum(rng, 'Term:', v, [[a + n * d, `From term 1 to term ${n} there are ${n - 1} steps.`], [n * a + d, 'The common difference is what repeats.'], [a + (n - 1) * -d, 'Check the sign of the common difference.']], (x) => nm(x)),
    [[`a = ${nm(a)}, d = ${nm(d)}`, 'the first term and the common difference'], [`tₙ = ${nm(a)} + (n − 1)${par(d)}`, 'n − 1 steps from the first term'], [`${nm(a)} + ${n - 1}${d < 0 ? `(${nm(d)})` : ` × ${d}`} = ${nm(v)}`]],
    `You add d one time fewer than the number of terms: term 2 is one step from term 1. So term ${n} is ${n - 1} steps away, not ${n}.`, Array.from({ length: n - 1 }).reduce((s: number) => s + d, a) === v)
}
function countTerms(rng: Rng): Problem {
  const a = rng.int(1, 15), d = rng.int(2, 8), n = rng.int(10, 40), l = a + (n - 1) * d, S = (n * (a + l)) / 2
  return T(<>Find the sum: {a} + {a + d} + {a + 2 * d} + … + {l}</>,
    askNum(rng, 'Sum:', S, [[((n - 1) * (a + l)) / 2, 'Count the terms again: add 1 for the first term.'], [n * (a + l), 'Pairing up counts every term twice, so halve it.'], [(l * (a + l)) / 2, `${l} is the last term, not the number of terms.`]], (x) => nm(x, 1)),
    [[`n = {${l} − ${a}|${d}} + 1 = ${n}`, 'the number of steps, plus 1 for the first term'], [`S = {${n}(${a} + ${l})|2}`, 'number of terms times first plus last, halved'], [`S = ${nm(S)}`]],
    `Dividing ${l} − ${a} by ${d} gives ${n - 1}, but that counts the steps, not the terms. There is one more term than steps, like fence posts and gaps.`, Array.from({ length: n }).reduce((s: number, _, i) => s + a + i * d, 0) === S)
}
function negativeRatio(rng: Rng): Problem {
  const a = rng.int(1, 7), r = -rng.int(2, 3), n = rng.int(6, 9), v = a * r ** (n - 1)
  return T(<>For the geometric sequence {[0, 1, 2, 3].map((i) => nm(a * r ** i)).join(', ')}, … find the {n}th term.</>,
    askNum(rng, 'Term:', v, [[-v, `Put ${nm(r)} in brackets and count the negatives.`], [a * r ** n, `From term 1 to term ${n} there are ${n - 1} steps.`], [(a * r) ** (n - 1), 'Only the ratio is raised to the power.']], (x) => nm(x, 0)),
    [[`a = ${a}, r = ${nm(r)}`, 'the signs switch, so the ratio is negative'], [`tₙ = ${a}(${nm(r)})ⁿ⁻¹`, 'keep the ratio in brackets'], [`${a}(${nm(r)})${sup(n - 1)} = ${nm(v)}`, `${(n - 1) % 2 ? 'an odd number of negatives is negative' : 'an even number of negatives is positive'}`]],
    `Without brackets, a calculator reads ${nm(r)}${sup(n - 1)} as −(${-r}${sup(n - 1)}), which is always negative. With brackets, the sign depends on the exponent: here ${n - 1} is ${(n - 1) % 2 ? 'odd' : 'even'}.`, Array.from({ length: n - 1 }).reduce((s: number) => s * r, a) === v)
}
function firstTermExplicit(rng: Rng): Problem {
  const m = nz(rng, -6, 7), b = nz(rng, -9, 9), S = (a: number, d: number) => `t₁ = ${nm(a)},  tₙ = tₙ₋₁ ${d < 0 ? '−' : '+'} ${Math.abs(d)}`
  return T(<Do say="Find the recursive formula of the sequence with explicit formula" eq={`tₙ = ${lin(m, b, 'n')}`} />,
    ask(rng, 'The recursive formula:', S(m + b, m), [[S(b, m), `${nm(b)} is what you get for n = 0. The first term is n = 1.`], [S(m, b), `The ${nm(m)} in front of n is the common difference.`], [S(m + b, b), 'The common difference is the number in front of n.'], [S(m + b, -m), 'Check the sign of the common difference.']]),
    [[`t₁ = ${terms([m, '(1)'], [b, ''])} = ${nm(m + b)}`, 'put n = 1 in'], [`d = ${nm(m)}`, 'the number in front of n is added each time'], [S(m + b, m)]],
    `The ${nm(b)} at the end is not the first term. It is what you get when n = 0, and sequences start at n = 1: t₁ = ${nm(m + b)}.`, m * 2 + b - (m + b) === m)
}
function halfSecond(rng: Rng): Problem {
  const a = rng.pick([1, 2, 3, -1, -2]), b = nz(rng, -4, 5), c = nz(rng, -6, 6), t = (n: number) => a * n * n + b * n + c
  const D = t(2) - t(1)
  return T(<>Find the explicit formula of the quadratic sequence {[1, 2, 3, 4, 5].map((n) => nm(t(n))).join(', ')}, …</>,
    ask(rng, 'tₙ =', poly([a, b, c], 'n'), [[poly([2 * a, D - 6 * a, t(1) - 2 * a - D + 6 * a], 'n'), `The second difference is 2a, so a is half of ${nm(2 * a)}.`], [poly([a, D, t(1)], 'n'), 'Use n = 1 and n = 2 to find b and c.'], [poly([a, -b, c], 'n'), 'Check the second term.'], [poly([a, b, t(1)], 'n'), 'The first term is n = 1, not n = 0.']]),
    [[`second difference = ${nm(2 * a)}, so a = ${nm(a)}`, 'the second difference is 2a'], [`n = 1: ${nm(a)} + b + c = ${nm(t(1))}`], [`n = 2: ${nm(4 * a)} + 2b + c = ${nm(t(2))}`], [`b = ${nm(b)}, c = ${nm(c)}`, 'solve the two equations'], [`tₙ = ${poly([a, b, c], 'n')}`]],
    `The second difference, ${nm(2 * a)}, is twice a. Halve it to get a = ${nm(a)}. Then check your formula with the third term, not only the first.`, t(3) - 2 * t(2) + t(1) === 2 * a)
}
function coefficientInside(rng: Rng): Problem {
  const k = rng.int(2, 4), c = nz(rng, -3, 3), n = rng.int(3, 5), choose_ = n // coefficient of xⁿ⁻¹: n · k^(n−1) · c
  const v = choose_ * k ** (n - 1) * c
  return T(<>Find the coefficient of x{sup(n - 1)} in the expansion of ({lin(k, c)}){sup(n)}.</>,
    askNum(rng, 'Coefficient:', v, [[n * k * c, `The ${k} is raised to the power ${n - 1} as well.`], [-v, 'Check the sign of the second term.'], [k ** (n - 1) * c, 'Multiply by the number from Pascal’s triangle.'], [n * c, `The ${k} belongs to the x, so it gets the exponent.`]], (x) => nm(x)),
    [[`${n}(${k}x)${sup(n - 1)}(${nm(c)})`, `row ${n} of Pascal’s triangle starts 1, ${n}`], [`${n} × ${k ** (n - 1)}x${sup(n - 1)} × (${nm(c)})`, `(${k}x)${sup(n - 1)} = ${k ** (n - 1)}x${sup(n - 1)}`], [nm(v)]],
    `Keep ${k}x in brackets: (${k}x)${sup(n - 1)} is ${k ** (n - 1)}x${sup(n - 1)}, not ${k}x${sup(n - 1)}. The exponent applies to the ${k} too.`, near((() => { let P = [1]; for (let i = 0; i < n; i++) P = [...P.map((x) => x * k), 0].map((x, j) => x + (j ? P[j - 1] * c : 0)); return P[1] })(), v))
}
function ratePerPeriod(rng: Rng): Problem {
  const [word, m] = rng.pick([['monthly', 12], ['quarterly', 4], ['semi-annually', 2]] as const), r = rng.pick([3, 4, 6, 8, 9]), P = 500 * rng.int(2, 16), y = rng.int(3, 9), A = P * (1 + r / 100 / m) ** (m * y)
  return T(<>{money(P)} is invested at {r}% a year, compounded {word}, for {y} years. Find the amount at the end.</>,
    askNum(rng, 'Amount:', rnd(A, 2), [[rnd(P * (1 + r / 100) ** y, 2), `That is compounded once a year, not ${word}.`], [rnd(P * (1 + r / 100 / m) ** y, 2), `The exponent is nt: ${m} times every year, for ${y} years.`], [rnd(P * (1 + (r / 100) * y), 2), 'That is simple interest.']], money),
    [[`{r|n} = {${nm(r / 100)}|${m}} = ${nm(r / 100 / m, 5)}`, 'the rate for one period'], [`nt = ${m} × ${y} = ${m * y}`, 'the number of periods'], [`A = ${P}(${nm(1 + r / 100 / m, 5)})${sup(m * y)} ≈ ${money(A)}`]],
    `“Compounded ${word}” changes two numbers, not one. Divide the yearly rate by ${m} and multiply the years by ${m}.`, near(Math.log(A / P) / Math.log(1 + r / 100 / m), m * y))
}
function interestNotAmount(rng: Rng): Problem {
  const m = rng.pick([12, 4]), r = rng.pick([3, 4, 6]), R = 50 * rng.int(1, 6), y = rng.int(3, 10), n = m * y, i = r / 100 / m, F = (R * ((1 + i) ** n - 1)) / i
  return T(<>You deposit {money(R)} at the end of every {m === 12 ? 'month' : '3 months'} into an account paying {r}% a year, compounded {m === 12 ? 'monthly' : 'quarterly'}, for {y} years. How much interest do you earn?</>,
    askNum(rng, 'Interest earned:', rnd(F - R * n, 2), [[rnd(F, 2), 'That is the total in the account. Take away what you put in.'], [rnd(F - R, 2), `You made ${n} deposits, not one.`], [rnd(R * n, 2), 'That is what you put in.']], money),
    [[`A = {${R}[(1 + ${nm(i, 5)})${sup(n)} − 1]|${nm(i, 5)}} ≈ ${money(F)}`, 'the amount of the annuity'], [`deposits: ${n} × ${money(R)} = ${money(R * n)}`, 'your own money'], [`interest = ${money(F)} − ${money(R * n)} = ${money(F - R * n)}`]],
    `The formula gives everything in the account, your own deposits included. Interest is only the extra: subtract all ${n} deposits.`, near(Array.from({ length: n }).reduce((s: number) => s * (1 + i) + R, 0), F))
}

/* =================== Trigonometry =================== */
function signOfRatio(rng: Rng): Problem {
  const [u, v, r] = rng.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25], [24, 7, 25]]), [sx, sy] = rng.pick([[-1, 1], [-1, -1], [1, -1]]), fn = sx < 0 ? 'cos' : 'sin'
  const [x, y] = [sx * u, sy * v], val = fn === 'cos' ? x : y
  return T(<>The point P{pt(x, y)} is on the terminal arm of angle θ. Find the exact value of {fn} θ.</>,
    ask(rng, `${fn} θ =`, q(val, r), [[q(-val, r), `r is always positive, so ${fn} θ takes its sign from ${fn === 'cos' ? 'x' : 'y'}.`], [q(fn === 'cos' ? y : x, r), `${fn} θ uses ${fn === 'cos' ? 'x' : 'y'}.`], [q(r, val), `Put r on the bottom.`]]),
    [[`r = √((${nm(x)})² + (${nm(y)})²) = ${r}`, 'a distance is always positive'], [`${fn} θ = {${fn === 'cos' ? 'x' : 'y'}|r} = ${q(val, r)}`, `${fn === 'cos' ? 'x' : 'y'} keeps its sign`]],
    `In the triangle the side looks like ${Math.abs(val)}, but the coordinate is ${nm(val)}. Keep the sign of the coordinate; r is always positive.`, near(Math.hypot(x, y), r))
}
function calculatorQuadrant(rng: Rng): Problem {
  const cos = rng.chance(0.5), s = draw(() => rng.int(15, 90) / 100, (s) => s !== 0.5), ref = deg(cos ? Math.acos(s) : Math.asin(s)), ans = cos ? 180 + ref : 180 + ref, fn = cos ? 'cos' : 'sin'
  const calc = cos ? 180 - ref : -ref
  return T(<>{fn} θ = −{nm(s)}, and θ is in quadrant III. Find θ to the nearest degree, for 0° ≤ θ ≤ 360°.</>,
    askNum(rng, 'θ ≈', Math.round(ans), [[Math.round(calc), 'That is what the calculator gives, but it is not in quadrant III.'], [Math.round(360 - ref), 'That is in quadrant IV.'], [Math.round(ref), 'That is the related acute angle.']], (x) => `${nm(x, 0)}°`),
    [[`α = ${fn}⁻¹(${nm(s)}) ≈ ${nm(ref, 0)}°`, 'the related acute angle: leave the sign out'], [`θ = 180° + ${nm(ref, 0)}°`, 'quadrant III'], [`θ ≈ ${nm(ans, 0)}°`]],
    `${fn}⁻¹(−${nm(s)}) gives ${nm(calc, 0)}°, which is in quadrant ${cos ? 'II' : 'IV'}. A calculator only gives one angle and doesn’t know which quadrant you want. Find the related acute angle and place it yourself.`, near(cos ? Math.cos(rad(ans)) : Math.sin(rad(ans)), -s) && ans > 180 && ans < 270)
}
function phaseShift(rng: Rng): Problem {
  const k = rng.int(2, 4), s = 15 * nz(rng, -4, 4), fn = rng.pick(['sin', 'cos']), a = rng.int(2, 5), say = (d: number) => `${Math.abs(d)}° ${d < 0 ? 'right' : 'left'}`
  return T(<>What is the phase shift of y = {a} {fn}({k}x {s < 0 ? '−' : '+'} {Math.abs(k * s)}°)?</>,
    ask(rng, 'Phase shift:', say(s), [[say(k * s), `Factor out the ${k} first.`], [say(-s), 'x + 30° moves left, and x − 30° moves right.'], [say(-k * s), `Factor out the ${k} first, then check the direction.`]]),
    [[`y = ${a} ${fn}[${k}(x ${s < 0 ? '−' : '+'} ${Math.abs(s)}°)]`, `factor ${k} out of both terms`], [`phase shift: ${say(s)}`]],
    `${Math.abs(k * s)}° is not the shift, because k = ${k} is still inside. Factor it out first: the shift is ${say(s)}.`, near(k * -s + k * s, 0))
}
function wheelAxis(rng: Rng): Problem {
  const r = rng.int(5, 25), b = rng.int(1, 4), S = (a: number, c: number) => `amplitude: ${a}, axis: y = ${c}`
  return T(<>A Ferris wheel has a diameter of {2 * r} m. Its lowest point is {b} m above the ground. A sinusoidal function models a rider’s height. What are its amplitude and the equation of its axis?</>,
    ask(rng, 'Amplitude and axis:', S(r, r + b), [[S(2 * r, r + b), 'The amplitude is the radius, not the diameter.'], [S(r, b), 'The axis is at the middle of the wheel.'], [S(r, r), `The wheel starts ${b} m above the ground.`], [S(2 * r, 2 * r + b), 'That is the diameter and the maximum height.']]),
    [[`minimum: ${b}, maximum: ${2 * r} + ${b} = ${2 * r + b}`, 'the bottom and the top of the wheel'], [`amplitude = {${2 * r + b} − ${b}|2} = ${r}`, 'half the difference'], [`axis: y = {${2 * r + b} + ${b}|2} = ${r + b}`, 'halfway between them']],
    `Two traps: the ${2 * r} m is the diameter, so the amplitude is half of it, and the wheel’s centre is a radius above its lowest point, not above the ground: ${b} + ${r} = ${r + b}.`, r + b + r === 2 * r + b && r + b - r === b)
}
function sumOfAngles(rng: Rng): Problem {
  const [eq, right, wrong, wrongText, v, lines, rest] = rng.pick<[string, string, string, string, number, [string, string?][], [string, string][]]>([
    ['sin 30° + sin 60°', '{1 + √3|2}', '1', 'sin 90°', (1 + Math.sqrt(3)) / 2, [['{1|2} + {√3|2}', 'find each value first'], ['{1 + √3|2}', 'then add']], [['{√3|4}', 'That is the product.'], ['{√4|2}', 'You can’t add under the root.']]],
    ['cos 30° + cos 60°', '{√3 + 1|2}', '0', 'cos 90°', (1 + Math.sqrt(3)) / 2, [['{√3|2} + {1|2}', 'find each value first'], ['{√3 + 1|2}', 'then add']], [['{√3|4}', 'That is the product.'], ['{√4|2}', 'You can’t add under the root.']]],
    ['2 sin 30°', '1', '{√3|2}', 'sin 60°', 1, [['2 × {1|2}', 'find sin 30° first'], ['1', 'then double it']], [['{1|4}', 'Multiply by 2.'], ['√3', 'sin 30° is one half.']]],
    ['2 cos 30°', '√3', '{1|2}', 'cos 60°', Math.sqrt(3), [['2 × {√3|2}', 'find cos 30° first'], ['√3', 'then double it']], [['1', 'cos 30° is not one half.'], ['{√3|4}', 'Multiply by 2.']]],
    ['2 tan 30°', '{2|√3}', '√3', 'tan 60°', 2 / Math.sqrt(3), [['2 × {1|√3}', 'find tan 30° first'], ['{2|√3}', 'then double it']], [['2√3', 'tan 30° is one over √3.'], ['{1|2√3}', 'Multiply by 2.']]],
    ['cos 45° + cos 45°', '√2', '0', 'cos 90°', Math.SQRT2, [['{√2|2} + {√2|2}', 'find each value first'], ['√2', 'two halves of √2']], [['{√2|4}', 'Add the two values.'], ['{√4|2}', 'You can’t add under the root.']]],
    ['sin 60° − sin 30°', '{√3 − 1|2}', '{1|2}', 'sin 30°', (Math.sqrt(3) - 1) / 2, [['{√3|2} − {1|2}', 'find each value first'], ['{√3 − 1|2}', 'then subtract']], [['{√2|2}', 'You can’t subtract under the root.'], ['{1 − √3|2}', 'Check the order.']]],
  ])
  const D: Record<string, number> = { 'sin 30° + sin 60°': Math.sin(rad(30)) + Math.sin(rad(60)), 'cos 30° + cos 60°': Math.cos(rad(30)) + Math.cos(rad(60)), '2 sin 30°': 2 * Math.sin(rad(30)), '2 cos 30°': 2 * Math.cos(rad(30)), '2 tan 30°': 2 * Math.tan(rad(30)), 'cos 45° + cos 45°': 2 * Math.cos(rad(45)), 'sin 60° − sin 30°': Math.sin(rad(60)) - Math.sin(rad(30)) }
  return T(<Do say="Find the exact value of" eq={eq} />, ask(rng, 'Exact value:', right, [[wrong, `That is ${wrongText}. Find each ratio first, then combine.`], ...rest]), lines,
    `It isn’t ${wrongText}. Sine, cosine and tangent are not multiplication, so you can’t combine the angles. Work out each ratio first.`, near(D[eq], v))
}
function squareOfSum(rng: Rng): Problem {
  const v = rng.pick(['θ', 'x', 'α', 'A']), minus = rng.chance(0.5), o = minus ? '−' : '+', flip = minus ? '+' : '−', first = rng.chance(0.5), [f, g] = first ? ['sin', 'cos'] : ['cos', 'sin']
  const right = `1 ${o} 2 sin ${v} cos ${v}`
  return T(<Do say="Expand and simplify:" eq={`(${f} ${v} ${o} ${g} ${v})²`} />,
    ask(rng, 'Simplified:', right, [['1', 'Squaring a bracket gives a middle term.'], [`${f}² ${v} − ${g}² ${v}`, 'Write it as two brackets and multiply.'], [`1 ${flip} 2 sin ${v} cos ${v}`, 'Check the sign of the middle term.']]),
    [[`${f}² ${v} ${o} 2 ${f} ${v} ${g} ${v} + ${g}² ${v}`, 'square the bracket: there is a middle term'], [right, `sin² ${v} + cos² ${v} = 1`]],
    `sin² ${v} + cos² ${v} = 1, but (sin ${v} + cos ${v})² is not 1. Squaring a bracket always gives a middle term. Try ${v} = 45° to see it.`, near((Math.sin(0.7) + (minus ? -1 : 1) * Math.cos(0.7)) ** 2, 1 + (minus ? -1 : 1) * 2 * Math.sin(0.7) * Math.cos(0.7)))
}
function obtuseCosine(rng: Rng): Problem {
  const b = rng.int(5, 20), c = rng.int(5, 20), A = rng.int(100, 150), C = Math.cos(rad(A)), a = Math.sqrt(b * b + c * c - 2 * b * c * C)
  return T(<>From a point, two paths of {b} m and {c} m leave at an angle of {A}° to each other. How far apart are their ends, to one decimal place?</>,
    askNum(rng, 'Distance:', rnd(a), [[rnd(Math.sqrt(b * b + c * c + 2 * b * c * C)), `cos ${A}° is negative, so subtracting it adds.`], [rnd(Math.hypot(b, c)), 'That only works for a right angle.'], [rnd(a * a), 'Take the square root.']], (x) => `${nm(x, 1)} m`),
    [[`d² = ${b}² + ${c}² − 2(${b})(${c}) cos ${A}°`, 'cosine law: two sides and the angle between them'], [`d² = ${b * b + c * c} − (${nm(2 * b * c * C)})`, `cos ${A}° is negative`], [`d = √${nm(a * a)} ≈ ${nm(rnd(a), 1)} m`, 'subtracting a negative adds']],
    `The cosine of an obtuse angle is negative, so the last term is subtracting a negative: the distance gets longer. Check: across from an obtuse angle, the side must be longer than √(${b}² + ${c}²) ≈ ${nm(rnd(Math.hypot(b, c)), 1)}.`, near((c - b * C) ** 2 + (b * Math.sin(rad(A))) ** 2, a * a) && a > Math.hypot(b, c))
}
function shiftWindow(rng: Rng): Problem {
  const s = rng.pick([30, 45, 60, 90]), [fn, f] = rng.pick([['sin', Math.sin], ['cos', Math.cos]] as const), [vs, v] = rng.pick([['{1|2}', 0.5], ['−{1|2}', -0.5], ['{√3|2}', Math.sqrt(3) / 2], ['{√2|2}', Math.SQRT1_2]] as const)
  const all = (t: (x: number) => number) => Array.from({ length: 25 }, (_, i) => 15 * i).filter((x) => Math.abs(f(rad(t(x))) - v) < 1e-9)
  const sols = all((x) => x + s), base = all((x) => x), kept = base.map((x) => x - s).filter((x) => x >= 0)
  if (kept.length !== 1 || sols.length !== 2) return shiftWindow(rng)
  const minusOne = base.map((x) => x - s).find((x) => x < 0)!
  return T(<Do say="Solve" eq={`${fn}(θ + ${s}°) = ${vs}`} then="for 0° ≤ θ ≤ 360°." />,
    { ask: 'All the solutions:', choices: choose(rng, setChoice(sols, DEG), [setChoice(kept, DEG, 'One solution fell below 0°. Add 360° to it.'), setChoice(base, DEG, `Those are the values of θ + ${s}°.`), setChoice(base.map((x) => (x + s) % 360).sort((a, b) => a - b), DEG, `Subtract ${s}° at the end.`)]) },
    [[`θ + ${s}° = ${base.map((x) => `${x}°`).join(' or ')}`, 'solve for the whole angle first'], [`θ = ${base.map((x) => `${nm(x - s)}°`).join(' or ')}`, `subtract ${s}°`], [`${nm(minusOne)}° + 360° = ${minusOne + 360}°`, 'this one is out of the domain, so go around once'], [<SetR key="s" s={sols} u={DEG} />, 'both solutions']],
    `θ = ${nm(minusOne)}° is outside the domain, but don’t throw it away. Add a full turn to get ${minusOne + 360}°, which is inside.`, sols.includes(minusOne + 360) && sols.includes(kept[0]))
}

export const functionTraps11 = [
  trap('trinv11', 'Inverse notation', 'The −1 in 𝑓⁻¹ is not an exponent', ['inverse'], inverseNotReciprocal),
  trap('trtran11', 'Horizontal translation', 'Reading the shift before factoring out k', ['transform', 'transeq'], factorTheK),
  trap('trdom11', 'Domain of a root', 'Flipping the inequality', ['domrange', 'isfunc'], rootDomain),
  trap('trnot11', 'Replace x', '𝑓(x − h) is not 𝑓(x) − h', ['notation'], insideNotOutside),
  trap('trres11', 'Restrictions', 'A restriction that disappears', ['rational', 'ratmul', 'equivex'], hiddenRestriction),
  trap('trsub11', 'Subtract fractions', 'Subtracting only the first term', ['rational'], subtractAll),
  trap('trrad11', 'Add roots', 'Adding under the root', ['radicals'], addRoots),
  trap('trrev11', 'Best price', 'Giving x instead of the price', ['quadmax'], priceNotIncreases),
  trap('trzer11', 'Zeros and a point', 'Forgetting the a', ['quadzeros'], missingA),
  trap('trkay11', 'Find k', 'Two values of k', ['linepar'], bothKs),
  trap('trmeet11', 'Where they meet', 'Dividing by x loses a point', ['linqpts'], lostPoint),
]
export const exponentialTraps11 = [
  trap('trnexp11', 'Rational powers', 'A negative exponent isn’t a negative answer', ['explaws'], negativeExponent),
  trap('trpow11', 'Power of a product', 'Forgetting to raise the number', ['explaws'], powerOfAll),
  trap('trbase11', 'Match the bases', 'Multiplying only part of the exponent', ['expeq'], wholeExponent),
  trap('trdec11', 'Losing value', 'What it loses, or what it keeps?', ['growth', 'expmodel'], keepsNotLoses),
  trap('tryint11', 'y-intercept', 'a is not always the y-intercept', ['expgraph', 'expeqn'], expIntercept),
]
export const discreteTraps11 = [
  trap('trterm11', 'Far-away term', 'n steps, or n − 1?', ['arules', 'aterm', 'which'], nMinusOne),
  trap('trgeo11', 'Geometric term', 'Brackets around a negative ratio', ['grules', 'gterm'], negativeRatio),
  trap('trrec11', 'Explicit to recursive', 'The number at the end isn’t the first term', ['r2e', 'e2r', 'classify', 'rterms'], firstTermExplicit),
  trap('trser11', 'Add them up', 'Counting the terms in a series', ['aseries', 'gseries'], countTerms),
  trap('trqseq11', 'Quadratic sequence', 'The second difference is 2a', ['qterms', 'qform'], halfSecond),
  trap('trpas11', 'One coefficient', 'The number in front of x gets the exponent', ['pascal'], coefficientInside),
  trap('trint11', 'Compound interest', 'Changing the rate but not the exponent', ['interest', 'finrate'], ratePerPeriod),
  trap('trann11', 'Interest earned', 'Interest is not the whole amount', ['annuity', 'annpay'], interestNotAmount),
]
export const trigTraps11 = [
  trap('trarm11', 'Ratio from a point', 'Losing the sign of a coordinate', ['terminal', 'terminalrad', 'castterm', 'ratiosign', 'signs11'], signOfRatio),
  trap('trcal11', 'Find the angle', 'The calculator picks the wrong quadrant', ['castneg', 'castangle', 'angleinfo', 'exactany', 'solvecast', 'isolate', 'lin'], calculatorQuadrant),
  trap('trsum11', 'Exact value', 'Combining the angles', ['special', 'specper', 'exactexpr', 'rationalize'], sumOfAngles),
  trap('trobt11', 'Two paths', 'The cosine of an obtuse angle', ['laws', 'bearing11', 'cliff3d', 'pole3d', 'heli', 'tower3d', 'pyramid3d'], obtuseCosine),
  trap('trpha11', 'Phase shift', 'Reading the phase shift before factoring out k', ['sinprops', 'factork', 'fourways', 'sincos'], phaseShift),
  trap('trwhl11', 'Amplitude and axis', 'Diameter, radius and the axis', ['ferris', 'sinapp', 'graphfeat', 'farval'], wheelAxis),
  trap('trsqr11', 'Square a bracket', '(sin θ + cos θ)² is not 1', ['simp', 'spot', 'quot', 'pyth', 'conj', 'cd', 'square', 'fact', 'split', 'both', 'mix'], squareOfSum),
  trap('trwin11', 'Shifted angle', 'Throwing away a solution below 0°', ['shifteq'], shiftWindow),
]
