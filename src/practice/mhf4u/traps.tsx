/* oxlint-disable react/only-export-components -- question data file */
import { fact } from '../../lib/math'
import type { Rng } from '../../lib/rng'
import { nm, sup } from '../fmt'
import { ask, askNum, at, fac, lin, near, nz, par, piS, poly, q, solvePos, Table, terms, times, tx } from '../kit'
import { RAD, setChoice, SetR, solve, union } from '../trigEquations'
import { Do, draw, rad, rnd, T, trap } from '../trapkit'
import { choose, type Problem } from '../types'

/* MHF4U test traps: see trapkit.tsx */

/* =================== Polynomial & rational functions =================== */
function hiddenNegative(rng: Rng): Problem {
  const [r, s] = draw(() => [rng.int(1, 6), nz(rng, -6, 6)], ([r, s]) => r !== s), k = rng.int(2, 4), m = rng.pick([1, 2]), deg = m + 1
  const S = (d: number, end: string) => `degree: ${d}, ${end}`
  const right = deg % 2 ? 'as x → ∞, y → −∞' : 'as x → ±∞, y → −∞', flip = deg % 2 ? 'as x → ∞, y → ∞' : 'as x → ±∞, y → ∞'
  return T(<Do say="State the degree and the end behaviour of" eq={`y = ${k}${fac(s, m)}(${r} − x)`} />,
    ask(rng, 'Degree and end behaviour:', S(deg, right), [[S(deg, flip), `(${r} − x) hides a negative: the leading coefficient is ${nm(-k)}.`], [S(1, right), 'Add up the degrees of all the factors.'], [S(deg + 1, right), 'Count each factor again.']]),
    [[`degree: ${m} + 1 = ${deg}`, 'add the powers of x in the factors'], [`leading term: ${k} × x${m > 1 ? sup(m) : ''} × (−x) = ${nm(-k)}x${sup(deg)}`, `the x in (${r} − x) is negative`], [right, `${deg % 2 ? 'odd' : 'even'} degree with a negative leading coefficient`]],
    `The ${k} in front is positive, but (${r} − x) contains −x. Multiply the x-parts of every factor: the leading term is ${nm(-k)}x${sup(deg)}.`, k * (1000 - s) ** m * (r - 1000) < 0)
}
function halfRemainder(rng: Rng): Problem {
  const a = rng.pick([2, 3]), b = draw(() => nz(rng, -5, 5), (b) => b % a !== 0), Q = [rng.int(1, 3), rng.int(-4, 4), nz(rng, -5, 5)], R = nz(rng, -9, 9), P = times([a, b], Q)
  P[3] += R
  const z = -b / a
  return T(<>Find the remainder when P(x) = {poly(P)} is divided by {lin(a, b)}.</>,
    askNum(rng, 'Remainder:', R, [[at(P, -b), `Solve ${lin(a, b)} = 0 to find what to substitute.`], [at(P, b), `Solve ${lin(a, b)} = 0 to find what to substitute.`], [at(P, -z), 'Check the sign of the zero.'], [P[3], 'That is P(0).']]),
    [[`${lin(a, b)} = 0 when x = ${q(-b, a)}`, 'the zero of the divisor'], [`P(${q(-b, a)}) = ${nm(R)}`, 'remainder theorem: substitute that value']],
    `Don’t read the number straight off the divisor. Set ${lin(a, b)} = 0 and solve: x = ${q(-b, a)}, so the remainder is P(${q(-b, a)}).`, near(at(P, z), R))
}
function missingPower(rng: Rng): Problem {
  const r = nz(rng, -4, 4), c = rng.int(-6, 6), Q = [1, r, c], R = nz(rng, -9, 9), P = times([1, -r], Q)
  P[3] += R
  if (P[2] === 0 || P[1] !== 0) return missingPower(rng)
  const S = (a: number[], b: number) => `${poly(a)}, remainder: ${nm(b)}`
  // dividing as if the x² column weren't there: 1, P[2], P[3]
  const w1 = P[2] + r, w2 = P[3] + r * w1
  return T(<Do say="Divide, and state the quotient and the remainder:" eq={`(${poly(P)}) divided by (${lin(1, -r)})`} />,
    ask(rng, 'Quotient:', S(Q, R), [[S([1, w1], w2), 'There is no x² term, so write 0x² to hold its place.'], [S([1, -r, c], R), 'Check the sign of the second term.'], [S(Q, -R), 'Check the last step.'], [S([1, 0, c], R), 'The x² column fills up as you divide.']]),
    [[`${poly([1])}x³ + 0x² ${P[2] < 0 ? '−' : '+'} ${Math.abs(P[2])}x ${P[3] < 0 ? '−' : '+'} ${Math.abs(P[3])}`.replace('1x³', 'x³'), 'write 0x² for the missing term'], [`coefficients: 1, ${nm(Q[1])}, ${nm(Q[2])}`, `divide by ${lin(1, -r)}`], [S(Q, R), 'check: the remainder is the value at the zero']],
    `x² is missing, but its column still counts. Without 0x² to hold the place, every later number lands in the wrong column and the quotient has the wrong degree.`, near(at(P, r), R) && near(at(P, 7) - R, at(Q, 7) * (7 - r)))
}
function cubicLostZero(rng: Rng): Problem {
  const k = rng.int(2, 9), a = rng.pick([1, 1, 2, 3])
  return T(<Do say="Solve for all real values of x:" eq={`${a === 1 ? '' : a}x³ = ${a * k * k}x`} />,
    ask(rng, 'The solution:', `x = 0 or x = ±${k}`, [[`x = ±${k}`, 'Dividing by x loses a solution.'], [`x = ${k}`, 'There are three solutions.'], [`x = 0 or x = ${k}`, 'x² = a number has two solutions.'], [`x = 0 or x = ±${k * k}`, 'Take the square root.']]),
    [[`${a === 1 ? '' : a}x³ − ${a * k * k}x = 0`, 'move everything to one side'], [`${a === 1 ? '' : a}x(x − ${k})(x + ${k}) = 0`, 'common factor, then a difference of squares'], [`x = 0 or x = ±${k}`]],
    `Dividing both sides by x loses x = 0. A cubic can have three solutions, so finding fewer is a sign to go back and check.`, [0, k, -k].every((x) => a * x ** 3 === a * k * k * x))
}
function squaredFactor(rng: Rng): Problem {
  const [d, s] = draw(() => [nz(rng, -5, 6), nz(rng, -6, 5)], ([d, s]) => d > s + 1), strict = rng.chance(0.5), f = (x: number) => (x - d) ** 2 * (x - s)
  const o = strict ? '>' : '≥', right = solvePos(f, [d, s], [], strict)
  return T(<Do say="Solve:" eq={`${fac(d, 2)}${fac(s)} ${o} 0`} />,
    ask(rng, 'The solution:', right, [[strict ? `x > ${nm(s)}` : `x ≥ ${nm(d)}`, strict ? `At x = ${nm(d)} the product is 0, which is not greater than 0.` : 'Test a value in each interval.'], [strict ? `x > ${nm(d)}` : `x > ${nm(s)}`, strict ? 'Test a value between the zeros.' : 'The product is allowed to be 0.'], [`${nm(s)} ${strict ? '<' : '≤'} x ${strict ? '<' : '≤'} ${nm(d)}`, 'A squared factor doesn’t change the sign.'], [`x ${strict ? '<' : '≤'} ${nm(s)} or x ${strict ? '>' : '≥'} ${nm(d)}`, 'Test a value in each interval.']]),
    [[`zeros: ${nm(s)} and ${nm(d)}`, 'they cut the number line into three intervals'], [`${fac(d, 2)} is never negative`, `so the sign comes from ${fac(s)}, and the graph only touches the axis at x = ${nm(d)}`], [right, strict ? `leave out x = ${nm(d)}, where the product is 0` : 'zeros are included']],
    strict ? `The sign doesn’t change at x = ${nm(d)}, because that factor is squared. But the product is 0 there, and 0 is not greater than 0, so x = ${nm(d)} has to be left out.` : `The sign doesn’t change at x = ${nm(d)}, because that factor is squared. The graph touches the axis and stays above it, so the solution carries on past ${nm(d)}.`,
    f(d) === 0 && f((d + s) / 2) > 0 && f(s - 1) < 0 && f(d + 1) > 0)
}
function multiplyByX(rng: Rng): Problem {
  const r = nz(rng, -5, 5), k = rng.int(2, 9), m = rng.pick([1, 1, k]), c = r + k / m
  // k over (x − r) < m : true for x < r or x > c
  const S = `x < ${nm(r)} or x > ${nm(c)}`
  return T(<Do say="Solve:" eq={`{${k}|${lin(1, -r)}} < ${m}`} />,
    ask(rng, 'The solution:', S, [[`x > ${nm(c)}`, `${lin(1, -r)} can be negative, so you can’t multiply both sides by it.`], [`${nm(r)} < x < ${nm(c)}`, 'Test a value in each interval.'], [`x < ${nm(c)}`, 'Test a value in each interval.'], [`x < ${nm(r)}`, 'Test a large value of x as well.']]),
    [[`{${k}|${lin(1, -r)}} − ${m} < 0`, 'move everything to one side'], [`{${lin(-m, k + m * r)}|${lin(1, -r)}} < 0`, 'common denominator'], [`critical values: ${nm(r)} and ${nm(c)}`, 'zeros of the top and the bottom'], [S, 'test a value in each interval']],
    `Multiplying by ${lin(1, -r)} is only safe if you know it is positive. When x < ${nm(r)} it is negative and the sign should flip, so that whole piece of the answer gets lost.`, k / (r - 1 - r) < m && k / (c + 1 - r) < m && !(k / ((r + c) / 2 - r) < m))
}
function extraneous(rng: Rng): Problem {
  // x over (x − r) + b over (x + s) … : x²/(x − r) = r x... keep it simple: x² over (x − r) = (p x + q) over (x − r), roots r and s
  const [r, s] = draw(() => [nz(rng, -6, 6), nz(rng, -6, 6)], ([r, s]) => r !== s && r + s !== 0), D = lin(1, -r)
  return T(<Do say="Solve:" eq={`{x²|${D}} = {${lin(r + s, -r * s)}|${D}}`} />,
    ask(rng, 'The solution:', `x = ${nm(s)}`, [[`x = ${[r, s].sort((a, b) => a - b).map((x) => nm(x)).join(' or x = ')}`, `x = ${nm(r)} makes the denominators 0.`], [`x = ${nm(r)}`, 'That one makes the denominators 0.'], [`x = ${nm(-s)}`, 'The factor (x − a) gives the root x = a.'], ['no solution', 'One of the two roots is allowed.']]),
    [[`x² = ${lin(r + s, -r * s)}`, `multiply both sides by ${D}, with x ≠ ${nm(r)}`], [`${fac(r)}${fac(s)} = 0`, 'move everything to one side and factor'], [`x = ${nm(r)} is not allowed`, 'it makes the denominators 0'], [`x = ${nm(s)}`]],
    `Clearing the denominators can add a false solution. State the restriction x ≠ ${nm(r)} first, then cross out any answer that breaks it.`, s * s === (r + s) * s - r * s && s !== r)
}
function holeOrLine(rng: Rng): Problem {
  const [h, v, z] = draw(() => [nz(rng, -5, 5), nz(rng, -5, 5), nz(rng, -5, 5)], ([h, v, z]) => h !== v && v !== z && h !== z), S = (a: number, b: number) => `hole at x = ${nm(a)}, asymptote x = ${nm(b)}`
  const two = [h, v].sort((a, b) => a - b).map((x) => `x = ${nm(x)}`).join(' and ')
  return T(<Do say="Find any holes and vertical asymptotes of" eq={`y = {${poly(times([1, -h], [1, -z]))}|${poly(times([1, -h], [1, -v]))}}`} />,
    ask(rng, 'Holes and vertical asymptotes:', S(h, v), [[`asymptotes ${two}`, 'Factor the top as well: one factor divides out.'], [S(v, h), 'The factor that divides out makes the hole.'], [`holes at ${two}`, 'Only a factor on both the top and the bottom makes a hole.'], [S(h, z), `x = ${nm(z)} is an x-intercept.`]]),
    [[`y = {${fac(h)}${fac(z)}|${fac(h)}${fac(v)}}`, 'factor the top and the bottom'], [`${fac(h)} divides out: hole at x = ${nm(h)}`, 'the graph has one missing point'], [`${fac(v)} stays: asymptote x = ${nm(v)}`]],
    `Both x = ${nm(h)} and x = ${nm(v)} make the denominator 0, but only one is an asymptote. A factor that divides out leaves a hole. Always factor the top too.`, h !== v && h !== z && v !== z)
}
function leadingFromDifferences(rng: Rng): Problem {
  const a = rng.pick([1, 2, 3, -1, -2]), P = [a, rng.int(-3, 3), rng.int(-5, 5), rng.int(-6, 6)], xs = [0, 1, 2, 3, 4, 5]
  const diffs = (v: number[]) => v.slice(1).map((y, i) => y - v[i]), ys = xs.map((x) => at(P, x)), d3 = diffs(diffs(diffs(ys)))
  return T(<>A cubic function has this table of values. What is its leading coefficient?<Table rows={[['x', xs.map((x) => nm(x))], ['y', ys.map((y) => nm(y))]]} /></>,
    askNum(rng, 'Leading coefficient:', a, [[6 * a, 'That is the third difference. Divide it by 3!.'], [2 * a, 'Divide by 3! = 3 × 2 × 1 = 6, not by 3.'], [3 * a, 'Divide by 3! = 6, not by 2.']]),
    [[`third differences: ${nm(d3[0])}`, 'subtract three times, until they are all equal'], [`a × 3! = ${nm(d3[0])}`, 'the constant difference is a times n!'], [`a = {${nm(d3[0])}|6} = ${nm(a)}`]],
    `The constant difference is not the leading coefficient. For degree 3, it is a × 3! = 6a, so divide by 6 (not by 3).`, d3.every((d) => d === a * fact(3)))
}

/* =================== Exponential & logarithmic functions =================== */
const LG = (b: number) => `log_{${b}}`
function logOfSum(rng: Rng): Problem {
  const [b, m, n] = draw(() => [rng.pick([2, 3]), rng.int(1, 5), rng.int(1, 5)], ([b, m, n]) => m !== n && m + n > 3 && b ** Math.max(m, n) < 100 && !Number.isInteger(+(Math.log(b ** m + b ** n) / Math.log(b)).toFixed(6)))
  const A = b ** m, B = b ** n, v = Math.log(A + B) / Math.log(b)
  return T(<Do say="Evaluate, to two decimal places:" eq={`${LG(b)}(${A} + ${B})`} />,
    askNum(rng, 'Value:', rnd(v, 2), [[m + n, 'That is the log of a product, not of a sum.'], [m * n, 'Add inside the bracket first.'], [rnd(Math.log10(A + B), 2), `The base is ${b}: change the base.`]]),
    [[`${LG(b)} ${A + B}`, 'the bracket comes first'], [`{log ${A + B}|log ${b}} ≈ ${nm(v)}`, 'change of base']],
    `${LG(b)}(${A} + ${B}) is not ${LG(b)} ${A} + ${LG(b)} ${B}. The product law turns the log of a product into a sum; there is no law for the log of a sum.`, near(b ** v, A + B))
}
function logNegative(rng: Rng): Problem {
  const [b, k] = rng.pick([[2, 1], [2, 2], [2, 3], [2, 4], [3, 1], [3, 2], [3, 3], [10, 1], [5, 1], [6, 1]]), V = b ** k
  const pairs: [number, number][] = []
  for (let p = 1; p <= 40; p++) if (V % p === 0 && V / p !== p) pairs.push([p, V / p])
  // log x + log(x − c) = k with roots p and −V/p: c = p − V/p > 0
  const ok = pairs.filter(([p, o]) => p > o)
  if (!ok.length) return logNegative(rng)
  const [p, o] = rng.pick(ok), c = p - o, L = b === 10 ? 'log' : LG(b)
  return T(<Do say="Solve:" eq={`${L} x + ${L}(x − ${c}) = ${k}`} />,
    ask(rng, 'The solution:', `x = ${p}`, [[`x = ${nm(-o)} or x = ${p}`, `You can’t take the log of ${nm(-o)}.`], [`x = ${nm(-o)}`, 'You can’t take the log of a negative number.'], [`x = ${nm((V + c) / 2, 2)}`, 'Adding logs means multiplying, not adding, what is inside.'], ['no solution', 'One of the two roots works.']]),
    [[`${L}[x(x − ${c})] = ${k}`, 'product law'], [`x² − ${c === 1 ? '' : c}x = ${b}${sup(k)} = ${V}`, 'exponential form'], [`(x − ${p})(x + ${o}) = 0`, 'move everything to one side and factor'], [`x = ${p}`, `reject x = ${nm(-o)}: you can’t take its log`]],
    `The quadratic gives two roots, but a log only accepts positive numbers. x = ${nm(-o)} would need the log of a negative number, so reject it. Check every answer in the original equation.`, p * (p - c) === V && p > c)
}
function divideFirst(rng: Rng): Problem {
  const a = rng.int(2, 9), b = draw(() => rng.int(2, 7), (b) => b !== a), C = rng.int(20, 400), x = Math.log(C / a) / Math.log(b)
  return T(<Do say="Solve, to two decimal places:" eq={`${a}(${b})^{x} = ${C}`} />,
    askNum(rng, 'x ≈', rnd(x, 2), [[rnd(Math.log(C) / Math.log(a * b), 2), `The exponent belongs to ${b} only, so you can’t multiply ${a} and ${b}.`], [rnd(Math.log(C) / Math.log(b), 2), `Divide both sides by ${a} first.`], [rnd(Math.log(C / a / b), 2), 'x is the exponent: divide by the log of the base.']]),
    [[`${b}^{x} = {${C}|${a}}`, `divide by ${a} first: it isn’t part of the power`], [`x log ${b} = log {${C}|${a}}`, 'take the log of both sides'], [`x = {log(${nm(C / a, 3)})|log ${b}} ≈ ${nm(x)}`]],
    `${a}(${b})^{x} is not ${a * b}^{x}: the exponent belongs to ${b} only. Divide by ${a} before you take logs.`, near(a * b ** x, C))
}
function logQuotient(rng: Rng): Problem {
  const [b, m, n] = draw(() => [rng.pick([2, 3]), rng.int(2, 6), rng.int(1, 4)], ([b, m, n]) => m > n && m - n !== m / n && b ** m < 300), A = b ** m, B = b ** n
  return T(<Do say="Evaluate exactly:" eq={`{${LG(b)} ${A}|${LG(b)} ${B}}`} />,
    ask(rng, 'Value:', q(m, n), [[nm(m - n), 'That is the log of a quotient. Here two logs are divided.'], [q(A, B), 'Logs don’t disappear like a common factor.'], [q(n, m), 'Check the order.'], [nm(m + n), 'Work out each log, then divide.']]),
    [[`${LG(b)} ${A} = ${m}`, `${b}${sup(m)} = ${A}`], [`${LG(b)} ${B} = ${n}`, `${b}${sup(n)} = ${B}`], [q(m, n), 'divide']],
    `One log divided by another is not a subtraction. The quotient law is about the log of a fraction: ${LG(b)} {${A}|${B}} = ${m} − ${n}. Here, work out each log and divide.`, near(Math.log(A) / Math.log(B), m / n))
}
function whatIsLeft(rng: Rng): Problem {
  const p = rng.pick([60, 70, 80, 85, 90, 95]), h = rng.int(4, 40), t = (h * Math.log(1 - p / 100)) / Math.log(0.5)
  return T(<>A substance has a half-life of {h} days. How long does it take for {p}% of it to decay, to one decimal place?</>,
    askNum(rng, 'Time:', rnd(t), [[rnd((h * Math.log(p / 100)) / Math.log(0.5)), `If ${p}% has decayed, ${100 - p}% is left.`], [rnd((h * p) / 50), 'Decay isn’t steady: half of what is left goes each time.'], [rnd(t / h), `That is the number of half-lives. Multiply by ${h}.`]], (x) => `${nm(x, 1)} days`),
    [[`left: 100% − ${p}% = ${100 - p}%`, 'the formula is about what is left'], [`${nm(1 - p / 100)} = ({1|2})^{{t|${h}}}`], [`t = ${h} × {log ${nm(1 - p / 100)}|log 0.5} ≈ ${nm(rnd(t), 1)} days`]],
    `The formula gives the amount left, not the amount gone. If ${p}% has decayed, use ${nm(1 - p / 100)}, not ${nm(p / 100)}.`, near(0.5 ** (t / h), 1 - p / 100))
}
function scaleJump(rng: Rng): Problem {
  const d = rng.int(2, 4), kind = rng.pick(['quake', 'pH', 'dB'] as const)
  if (kind === 'dB') {
    const a = 10 * rng.int(3, 6), b = a + 10 * d
    return T(<>How many times as intense is a {b} dB sound as a {a} dB sound?</>, askNum(rng, 'Times as intense:', 10 ** d, [[10 * d, 'Each 10 dB multiplies the intensity by 10.'], [b / a, 'A log scale can’t be compared by dividing the readings.'], [d, 'Each step multiplies; it doesn’t add.']], (x) => nm(x, 2)),
      [[`${b} − ${a} = ${10 * d} dB`, 'the difference in level'], [`10^{{${10 * d}|10}} = 10${sup(d)} = ${nm(10 ** d)}`, 'every 10 dB is another factor of 10']], `On a log scale, a difference in the readings is a multiplier. ${10 * d} dB is ${d} steps of 10 dB, and each step is 10 times as intense.`, near(10 * Math.log10(10 ** d), b - a))
  }
  const a = rng.int(2, 5) + rng.int(0, 9) / 10, b = Math.round((a + d) * 10) / 10
  return T(kind === 'quake' ? <>One earthquake measures {b} on the Richter scale and another measures {a}. How many times as intense is the stronger one?</> : <>One solution has a pH of {a} and another has a pH of {b}. How many times as acidic (in hydrogen ion concentration) is the first?</>,
    askNum(rng, kind === 'quake' ? 'Times as intense:' : 'Times as acidic:', 10 ** d, [[d, 'Each step of 1 multiplies by 10.'], [10 * d, 'Multiply by 10 again for each step; don’t add the tens.'], [rnd(b / a, 2), 'A log scale can’t be compared by dividing the readings.'], [2 ** d, 'Each step is a factor of 10, not 2.']], (x) => nm(x, 2)),
    [[`${b} − ${a} = ${d}`, 'the difference in the readings'], [`10${sup(d)} = ${nm(10 ** d)}`, 'every step of 1 is another factor of 10']],
    `On a log scale, a difference in the readings is a multiplier. ${d} steps means 10 × itself ${d} times: 10${sup(d)}, not ${10 * d}.`, near(Math.log10(10 ** d), b - a))
}
function logDomain(rng: Rng): Problem {
  const b = rng.int(2, 5), m = nz(rng, -5, 6), a = b * m
  return T(<Do say="Find the domain of" eq={`y = log(${nm(a)} − ${b}x)`} />,
    ask(rng, 'Domain:', `x < ${nm(m)}`, [[`x > ${nm(m)}`, 'Dividing an inequality by a negative number flips it.'], [`x ≤ ${nm(m)}`, 'You can’t take the log of 0.'], ['x > 0', 'What is in the bracket must be positive, not x.'], [`x < ${nm(-m)}`, 'Check the sign when you solve.']]),
    [[`${nm(a)} − ${b}x > 0`, 'a log only accepts positive numbers'], [`−${b}x > ${nm(-a)}`], [`x < ${nm(m)}`, `dividing by −${b} flips the inequality`]],
    `Two traps: the bracket must be greater than 0 (not equal to it), and dividing by −${b} flips the sign. Test x = ${nm(m - 1)}: log ${b} exists.`, a - b * (m - 1) > 0 && a - b * (m + 1) < 0)
}

/* =================== Trigonometry =================== */
function arcDegrees(rng: Rng): Problem {
  const r = rng.int(4, 20), [d, n, k] = rng.pick([[30, 1, 6], [45, 1, 4], [60, 1, 3], [120, 2, 3], [135, 3, 4], [150, 5, 6], [40, 2, 9], [80, 4, 9]]), a = r * rad(d)
  return T(<>A circle has a radius of {r} cm. How long is the arc cut off by a central angle of {d}°, to one decimal place?</>,
    askNum(rng, 'Arc length:', rnd(a), [[r * d, 'a = rθ only works in radians.'], [rnd((r * r * rad(d)) / 2), 'That is the area of the sector.'], [rnd(2 * a), 'The whole circle is 2πr, not 4πr.']], (x) => `${nm(x, 1)} cm`),
    [[`θ = ${d} × {π|180} = ${piS(n, k)}`, 'change to radians first'], [`a = rθ = ${r} × ${piS(n, k)} ≈ ${nm(rnd(a), 1)} cm`]],
    `a = rθ comes from the definition of a radian, so θ must be in radians. Using ${d} gives ${r * d} cm, but the whole circle is only about ${nm(2 * Math.PI * r, 0)} cm around.`, near(a / (2 * Math.PI * r), d / 360))
}
function splitSine(rng: Rng): Problem {
  const [eq, right, wrong, f, lines] = rng.pick<[string, string, [string, string][], () => number, [string, string?][]]>([
    ['sin({π|3} + {π|4})', '{√6 + √2|4}', [['{√3 + √2|2}', 'sin(A + B) is not sin A + sin B.'], ['{√6 − √2|4}', 'Sine of a sum keeps the plus sign.'], ['{√5|2}', 'You can’t add under the root.']], () => Math.sin(Math.PI / 3 + Math.PI / 4), [['sin {π|3} cos {π|4} + cos {π|3} sin {π|4}', 'sine of a sum'], ['{√3|2} × {√2|2} + {1|2} × {√2|2}'], ['{√6 + √2|4}']]],
    ['cos({π|4} + {π|6})', '{√6 − √2|4}', [['{√2 + √3|2}', 'cos(A + B) is not cos A + cos B.'], ['{√6 + √2|4}', 'Cosine of a sum switches to a minus sign.'], ['{√5|2}', 'You can’t add under the root.']], () => Math.cos(Math.PI / 4 + Math.PI / 6), [['cos {π|4} cos {π|6} − sin {π|4} sin {π|6}', 'cosine of a sum: the sign switches'], ['{√2|2} × {√3|2} − {√2|2} × {1|2}'], ['{√6 − √2|4}']]],
    ['cos({π|3} − {π|4})', '{√2 + √6|4}', [['{1 − √2|2}', 'cos(A − B) is not cos A − cos B.'], ['{√2 − √6|4}', 'Cosine of a difference switches to a plus sign.'], ['{√6 − √2|4}', 'Cosine of a difference switches to a plus sign.']], () => Math.cos(Math.PI / 3 - Math.PI / 4), [['cos {π|3} cos {π|4} + sin {π|3} sin {π|4}', 'cosine of a difference: the sign switches'], ['{1|2} × {√2|2} + {√3|2} × {√2|2}'], ['{√2 + √6|4}']]],
    ['sin({π|4} − {π|6})', '{√6 − √2|4}', [['{√2 − 1|2}', 'sin(A − B) is not sin A − sin B.'], ['{√6 + √2|4}', 'Sine of a difference keeps the minus sign.'], ['{√2 − √6|4}', 'Check the order of the two terms.']], () => Math.sin(Math.PI / 4 - Math.PI / 6), [['sin {π|4} cos {π|6} − cos {π|4} sin {π|6}', 'sine of a difference'], ['{√2|2} × {√3|2} − {√2|2} × {1|2}'], ['{√6 − √2|4}']]],
  ])
  const v = right.includes('−') ? (Math.sqrt(6) - Math.SQRT2) / 4 : (Math.sqrt(6) + Math.SQRT2) / 4
  return T(<Do say="Find the exact value of" eq={eq} />, ask(rng, 'Exact value:', right, wrong), lines, 'You can’t hand sine or cosine out to each angle: sin(A + B) is not sin A + sin B. Use the compound angle formula, and remember that cosine switches the sign in the middle while sine keeps it.', near(f(), v))
}
function doubleSine(rng: Rng): Problem {
  const [o, a, h] = rng.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [7, 24, 25]])
  return T(<>sin θ = <EqIn s={`{${o}|${h}}`} />, and θ is in quadrant II. Find the exact value of sin 2θ.</>,
    ask(rng, 'sin 2θ =', q(-2 * o * a, h * h), [[q(2 * o, h), `sin 2θ is not 2 sin θ${(2 * o) / h > 1 ? '; this one is even greater than 1' : ''}.`], [q(2 * o * a, h * h), 'Cosine is negative in quadrant II.'], [q(-o * a, h * h), 'Don’t forget the 2.']]),
    [[`cos θ = −{${a}|${h}}`, 'from the right triangle; cosine is negative in quadrant II'], ['sin 2θ = 2 sin θ cos θ', 'double angle formula'], [`2 × {${o}|${h}} × (−{${a}|${h}}) = ${q(-2 * o * a, h * h)}`]],
    `sin 2θ means the sine of a doubled angle, not double the sine. Use 2 sin θ cos θ, and keep the negative sign that cosine has in quadrant II.`, near(Math.sin(2 * (Math.PI - Math.asin(o / h))), (-2 * o * a) / (h * h)))
}
function twiceAround(rng: Rng): Problem {
  const fn = rng.pick(['sin', 'cos'] as const), [vs, v] = rng.pick([['{1|2}', 0.5], ['−{1|2}', -0.5], ['{√3|2}', Math.sqrt(3) / 2], ['−{√3|2}', -Math.sqrt(3) / 2]] as const), f = Math[fn]
  const base = solve(fn, v), sols = Array.from({ length: 25 }, (_, i) => 15 * i).filter((d) => Math.abs(f(rad(2 * d)) - v) < 1e-9), half = base.map((d) => d / 2)
  return T(<Do say="Solve" eq={`${fn} 2x = ${vs}`} then="for 0 ≤ x ≤ 2π." />,
    { ask: 'All the solutions:', choices: choose(rng, setChoice(sols, RAD), [setChoice(half, RAD, 'If x goes around once, 2x goes around twice: there are more solutions.'), setChoice(base, RAD, 'Those are the values of 2x.'), setChoice(half.map((d) => d + 180), RAD, 'Those are only the ones from the second time around.')]) },
    [[<><i>2x</i> = <SetInline s={[...base, ...base.map((d) => d + 360)]} /></>, '2x runs from 0 to 4π, so go around twice'], [<SetR key="s" s={sols} u={RAD} />, 'divide every one by 2']],
    `Dividing by 2 too early loses half of the answers. When x goes from 0 to 2π, 2x goes from 0 to 4π. List all four values of 2x first, then divide by 2.`, sols.length === 4 && half.every((d) => sols.includes(d)))
}
function lostRadians(rng: Rng): Problem {
  const f = rng.pick(['sin', 'cos'] as const), g = f === 'sin' ? 'cos' : 'sin', zero = solve(f, 0), neg = rng.chance(0.5), v = neg ? -0.5 : 0.5, rest = solve(g, v), sols = union(zero, rest)
  const F = Math[f], o = neg ? '−' : ''
  return T(<Do say="Solve" eq={`sin 2x = ${o}${f} x`} then="for 0 ≤ x ≤ 2π." />,
    { ask: 'All the solutions:', choices: choose(rng, setChoice(sols, RAD), [setChoice(rest, RAD, `Dividing by ${f} x loses the solutions where ${f} x = 0.`), setChoice(zero, RAD, 'That is only one of the two factors.'), setChoice(union(zero, solve(g, -v)), RAD, 'Check the sign in the bracket.')]) },
    [[`2 sin x cos x ${neg ? '+' : '−'} ${f} x = 0`, 'double angle formula, and everything on one side'], [`${f} x (2 ${g} x ${neg ? '+' : '−'} 1) = 0`, 'take out the common factor'], [<>{f} x = 0 → <SetR s={zero} u={RAD} /></>], [<>{g} x = {neg && '−'}<EqIn s="{1|2}" /> → <SetR s={rest} u={RAD} /></>], [<SetR key="s" s={sols} u={RAD} />, 'all the solutions together']],
    `After the double angle formula, both sides have ${f} x. Dividing by it throws away every solution where ${f} x = 0. Factor instead.`, sols.every((d) => Math.abs(Math.sin(2 * rad(d)) - (neg ? -1 : 1) * F(rad(d))) < 1e-9) && Array.from({ length: 25 }, (_, i) => 15 * i).filter((d) => Math.abs(Math.sin(2 * rad(d)) - (neg ? -1 : 1) * F(rad(d))) < 1e-9).length === sols.length)
}
function radianShift(rng: Rng): Problem {
  const k = rng.int(2, 4), den = rng.pick([2, 3, 4, 6]), neg = rng.chance(0.5), say = (n: number, d: number, right: boolean) => `${piS(n, d)} ${right ? 'right' : 'left'}`, a = rng.int(2, 5), fn = rng.pick(['sin', 'cos'])
  return T(<Do say="Find the phase shift of" eq={`y = ${a} ${fn}(${k}x ${neg ? '−' : '+'} ${piS(1, den)})`} />,
    ask(rng, 'Phase shift:', say(1, den * k, neg), [[say(1, den, neg), `Factor out the ${k} first.`], [say(1, den * k, !neg), 'x − c moves right and x + c moves left.'], [say(k, den, neg), `Divide by ${k}; don’t multiply.`]]),
    [[`y = ${a} ${fn}[${k}(x ${neg ? '−' : '+'} ${piS(1, den * k)})]`, `factor ${k} out: divide ${piS(1, den)} by ${k}`], [`phase shift: ${say(1, den * k, neg)}`]],
    `${piS(1, den)} isn’t the phase shift, because the ${k} is still inside. Factor it out: ${piS(1, den)} divided by ${k} is ${piS(1, den * k)}.`, near((k * Math.PI) / (den * k), Math.PI / den))
}
function secantRange(rng: Rng): Problem {
  const a = rng.int(2, 6), c = nz(rng, -5, 5), fn = rng.pick(['sec', 'csc']), S = `y ≤ ${nm(c - a)} or y ≥ ${nm(c + a)}`
  return T(<>What is the range of y = {a} {fn} x {c < 0 ? '−' : '+'} {Math.abs(c)}?</>,
    ask(rng, 'Range:', S, [[`${nm(c - a)} ≤ y ≤ ${nm(c + a)}`, `That is the range of ${a} ${fn === 'sec' ? 'cos' : 'sin'} x ${c < 0 ? '−' : '+'} ${Math.abs(c)}.`], ['all real numbers', 'There is a gap around the middle.'], [`y ≤ ${nm(-a)} or y ≥ ${a}`, 'Move the range up or down as well.']]),
    [[`${fn} x ≤ −1 or ${fn} x ≥ 1`, `it is one over ${fn === 'sec' ? 'cos' : 'sin'} x, which is never bigger than 1`], [`${a} ${fn} x ≤ ${-a} or ${a} ${fn} x ≥ ${a}`.replace('-', '−'), `multiply by ${a}`], [S, `then ${c < 0 ? 'subtract' : 'add'} ${Math.abs(c)}`]],
    `${fn === 'sec' ? 'Secant' : 'Cosecant'} is the reciprocal, so its graph is everywhere that ${fn === 'sec' ? 'cosine' : 'sine'} is not: above the maximum and below the minimum, never in between.`, a / Math.cos(0.4) + c > c + a && a / Math.cos(3) + c < c - a)
}

/* =================== Rates of change & combining functions =================== */
function averageOfWhat(rng: Rng): Problem {
  const [a, b, x1, x2] = [nz(rng, -3, 3), rng.int(-5, 5), rng.int(-4, -1), rng.int(1, 5)], c = rng.int(-6, 6), f = (x: number) => a * x * x + b * x + c, y1 = f(x1), y2 = f(x2), m = (y2 - y1) / (x2 - x1)
  return T(<>Find the average rate of change of f(x) = {poly([a, b, c])} from x = {nm(x1)} to x = {x2}.</>,
    askNum(rng, 'Average rate of change:', m, [[(y1 + y2) / 2, 'That is the average of two values, not a rate of change.'], ...(x2 + x1 ? [[(y2 - y1) / (x2 + x1), `${x2} − (${nm(x1)}) is ${x2} + ${-x1}.`] as [number, string]] : []), [-m, 'Subtract in the same order on the top and the bottom.'], [y2 - y1, 'Divide by the change in x.']]),
    [[`f(${nm(x1)}) = ${nm(y1)} and f(${x2}) = ${nm(y2)}`, 'the two values'], [`{${nm(y2)} − ${par(y1)}|${x2} − (${nm(x1)})} = {${nm(y2 - y1)}|${x2 - x1}}`, 'change in f over change in x'], [nm(m)]],
    `“Average rate of change” is a slope, not an average of two numbers. Watch the bottom too: ${x2} − (${nm(x1)}) = ${x2 - x1}.`, near(m, a * (x1 + x2) + b))
}
function whichFirst(rng: Rng): Problem {
  const a = rng.int(2, 5), b = nz(rng, -6, 6), c = nz(rng, -5, 5), x = nz(rng, -3, 4), f = (t: number) => a * t + b, g = (t: number) => t * t + c
  return T(<>Given f(x) = {lin(a, b)} and g(x) = {poly([1, 0, c])}, find f(g({nm(x)})).</>,
    askNum(rng, 'Value:', f(g(x)), [[g(f(x)), 'That is g(f(x)). Start with the inside function.'], [f(x) * g(x), 'f(g(x)) means one after the other, not multiplied.'], [f(x) + g(x), 'f(g(x)) means one after the other, not added.']]),
    [[`g(${nm(x)}) = ${nm(g(x))}`, 'the inside function goes first'], [`f(${nm(g(x))}) = ${nm(f(g(x)))}`, 'put that answer into f']],
    `Work from the inside out: x goes into g first, even though f is written first. Doing f first gives ${nm(g(f(x)))}, which is g(f(${nm(x)})).`, a * (x * x + c) + b === f(g(x)))
}
function simplifiedDomain(rng: Rng): Problem {
  const h = nz(rng, -6, 6), k = nz(rng, -8, 8), s = (n: number) => `x ≥ ${nm(n)}`, y = terms([1, 'x'], [k - h, ''])
  return T(<>Given f(x) = x² {k < 0 ? '−' : '+'} {Math.abs(k)} and g(x) = √({lin(1, -h)}), find f(g(x)) and its domain.</>,
    ask(rng, 'f(g(x)) and its domain:', `${y}, ${s(h)}`, [[`${y}, all real numbers`, 'x has to get through g first.'], [`${y}, ${s(-h)}`, 'Solve for what is under the root to be 0 or more.'], [`${y}, x ≥ 0`, 'What is under the root must be 0 or more, not x.']]),
    [[`f(g(x)) = (√(${lin(1, -h)}))² ${k < 0 ? '−' : '+'} ${Math.abs(k)}`, 'put g(x) into f'], [y, 'the square undoes the root'], [`${lin(1, -h)} ≥ 0, so ${s(h)}`, 'but g still needs a number it can take']],
    `The answer simplifies to a line, and a line usually accepts every x. But each x has to go through g first, and g only takes ${s(h)}. Find the domain before you simplify.`, near(Math.sqrt(h + 4 - h) ** 2 + k, h + 4 + k - h))
}
function neitherOne(rng: Rng): Problem {
  const [n, k] = [rng.pick([3, 5]), nz(rng, -9, 9)], a = rng.pick([1, 2, 3, -1, -2]), b = nz(rng, -5, 5)
  return T(<>Is f(x) = {terms([a, `x${sup(n)}`], [b, 'x'], [k, ''])} even, odd, or neither?</>,
    ask(rng, 'The function is', 'neither', [['odd', `The ${nm(k)} is x⁰, and 0 is an even exponent.`], ['even', 'f(−x) is not the same as f(x).'], ['both even and odd', 'Work out f(−x) and compare.']]),
    [[`f(−x) = ${terms([-a, `x${sup(n)}`], [-b, 'x'], [k, ''])}`, 'put −x in for x'], [`−f(x) = ${terms([-a, `x${sup(n)}`], [-b, 'x'], [-k, ''])}`, 'every sign flips, even the constant'], ['neither', 'f(−x) matches neither f(x) nor −f(x)']],
    `All the powers you can see are odd, but the constant ${nm(k)} counts as an even power, x⁰. It keeps its sign, so f(−x) is not −f(x). An odd function must go through the origin.`, k !== 0 && 10 ** n * a + 10 * b + k !== -(10 ** n) * a - 10 * b + k)
}

/** short inline math from a string */
const EqIn = ({ s }: { s: string }) => <span className="math">{tx(s)}</span>
/** a list of angles past 2π, as multiples of π */
const SetInline = ({ s }: { s: number[] }) => <>{s.map((d, i) => <span key={i}>{i > 0 && ', '}{tx(piS(d, 180))}</span>)}</>

export const polynomialTraps12 = [
  trap('trend12', 'End behaviour', 'A negative hidden in a factor', ['endbeh', 'polya', 'polygraph'], hiddenNegative),
  trap('trrem12', 'Find the remainder', 'What to substitute for 2x + 1', ['remthm', 'factthm', 'findk'], halfRemainder),
  trap('trdiv12', 'Polynomial division', 'A missing power of x', ['polydiv'], missingPower),
  trap('trcub12', 'Solve a cubic', 'Dividing by x loses a solution', ['polyfac', 'polysolve'], cubicLostZero),
  trap('trdub12', 'Inequality', 'A squared factor in an inequality', ['polyineq', 'ineqfac'], squaredFactor),
  trap('trfdf12', 'Table of a cubic', 'The constant difference is a × n!', ['findiff'], leadingFromDifferences),
  trap('trhole12', 'Holes and asymptotes', 'A hole is not an asymptote', ['ratasym', 'ratfeat', 'reciquad', 'ratgraph'], holeOrLine),
  trap('trext12', 'Rational equation', 'A solution that isn’t allowed', ['rateq'], extraneous),
  trap('trrin12', 'Rational inequality', 'Multiplying an inequality by x', ['ratineq'], multiplyByX),
]
export const logTraps12 = [
  trap('trlsum12', 'Log of a bracket', 'There is no law for the log of a sum', ['loglaws', 'logeval', 'logform'], logOfSum),
  trap('trlquo12', 'Log over log', 'Dividing logs is not subtracting', ['chbase', 'loglaws'], logQuotient),
  trap('trlneg12', 'Log equation', 'Rejecting the log of a negative number', ['logeq'], logNegative),
  trap('trlexp12', 'Solve for the exponent', 'Multiplying the number into the base', ['expsolve', 'expbases'], divideFirst),
  trap('trlhalf12', 'Decay', 'What has decayed, or what is left?', ['halflife', 'growthvars'], whatIsLeft),
  trap('trlscl12', 'Compare on a scale', 'Differences on a log scale multiply', ['richter', 'decibel', 'phscale'], scaleJump),
  trap('trldom12', 'Domain of a log', 'Flipping the inequality in a log’s domain', ['loggraph'], logDomain),
]
export const trigTraps12 = [
  trap('trarc12', 'Arc length', 'Degrees in a radian formula', ['arclen', 'radconv'], arcDegrees),
  trap('trcmp12', 'Exact value', 'sin(A + B) is not sin A + sin B', ['exact', 'cproof', 'spot12', 'radexact'], splitSine),
  trap('trdbl12', 'Double angle', 'sin 2θ is not 2 sin θ', ['dbl', 'dproof'], doubleSine),
  trap('trtwo12', 'Angle 2x', 'Losing the second time around', ['linr', 'sqr', 'dbleq'], twiceAround),
  trap('trlos12', 'Double angle equation', 'Dividing by a trig ratio loses solutions', ['quadr', 'subr', 'dbleq'], lostRadians),
  trap('trpha12', 'Phase shift', 'Reading the phase shift before factoring out k', ['radsin', 'radgraph', 'radapp'], radianShift),
  trap('trsec12', 'Range of sec and csc', 'sec and csc are never in the middle', ['recgraph'], secantRange),
]
export const rateTraps12 = [
  trap('traro12', 'Average rate', 'A rate is not an average of values', ['aroc', 'iroc', 'rocctx'], averageOfWhat),
  trap('trcom12', 'One after the other', 'Which function goes first?', ['compval', 'compexpr', 'decomp', 'comprat', 'compapp', 'compinv', 'compper', 'compiter'], whichFirst),
  trap('trcdm12', 'Domain after composing', 'Simplifying hides the domain', ['compdom'], simplifiedDomain),
  trap('trevn12', 'Even, odd or neither', 'The constant is an even power', ['evenodd'], neitherOne),
]
