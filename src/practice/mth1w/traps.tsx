/* oxlint-disable react/only-export-components -- question data file */
import type { Rng } from '../../lib/rng'
import { nm, sup } from '../fmt'
import { ask, askNum, lin, near, nz, pt, q, Table, terms } from '../kit'
import { Do, draw, rnd, T, trap } from '../trapkit'
import type { Problem } from '../types'

/* MTH1W test traps: see trapkit.tsx */
const cash = (x: number) => `$${x.toFixed(2)}`

/* =================== Number =================== */
function minusSquare(rng: Rng): Problem {
  const b = rng.int(3, 9), c = rng.int(1, 20)
  return T(<Do say="Evaluate:" eq={`−${b}² + ${c}`} />,
    askNum(rng, 'Value:', c - b * b, [[b * b + c, `There are no brackets, so only the ${b} is squared.`], [-2 * b + c, 'Squaring means multiplying the number by itself.'], [-(b * b + c), 'Add last.']]),
    [[`−${b * b} + ${c}`, `square the ${b} first; the minus sign waits in front`], [nm(c - b * b), 'then add']],
    `−${b}² means “the opposite of ${b}²”, which is −${b * b}. Only (−${b})², with brackets, is +${b * b}.`, c - b * b === c + -(b ** 2))
}
function sameBase(rng: Rng): Problem {
  const b = rng.int(2, 9), m = rng.int(2, 7), n = rng.int(2, 7)
  return T(<Do say="Write as a single power:" eq={`${b}${sup(m)} × ${b}${sup(n)}`} />,
    ask(rng, 'As a single power:', `${b}${sup(m + n)}`, [[`${b * b}${sup(m + n)}`, 'Count the factors: the base stays the same.'], [`${b}${sup(m * n)}`, 'Write out the factors and count them.'], [`${b * b}${sup(m * n)}`, 'The base stays the same.'], [`${b}${sup(m + n + 1)}`, 'Add the exponents again.']]),
    [[`${m} factors of ${b}, then ${n} more`, 'what the powers mean'], [`${b}${sup(m + n)}`, `${m + n} factors of ${b} altogether`]],
    `Multiplying powers with the same base doesn’t change the base. There are ${m} + ${n} = ${m + n} factors, and each one is still ${b}, not ${b * b}.`, near(b ** m * b ** n, b ** (m + n)))
}
function addFractions(rng: Rng): Problem {
  const [b, d] = draw(() => [rng.int(2, 9), rng.int(2, 9)], ([b, d]) => b !== d), a = rng.int(1, b - 1), c = rng.int(1, d - 1), n = a * d + c * b
  return T(<Do say="Evaluate, in lowest terms:" eq={`{${a}|${b}} + {${c}|${d}}`} />,
    ask(rng, 'In lowest terms:', q(n, b * d), [[q(a + c, b + d), 'You can’t add the bottoms: they say what size the pieces are.'], [q(a + c, b * d), 'Change the tops too when you change the bottoms.'], [q(a * c, b * d), 'That is multiplying.'], [q(n + 1, b * d), 'Add the tops again.']]),
    [[`{${a * d}|${b * d}} + {${c * b}|${b * d}}`, 'write both with the same denominator'], [`{${n}|${b * d}}`, 'add the tops only'], [q(n, b * d), 'lowest terms']],
    `Adding tops and bottoms gives ${q(a + c, b + d)}, which isn’t even as big as the larger fraction. The pieces must be the same size first, so use a common denominator.`, near(a / b + c / d, n / (b * d)))
}
function partOfWhole(rng: Rng): Problem {
  const [a, b] = draw(() => [rng.int(2, 7), rng.int(2, 7)], ([a, b]) => a !== b && !(a % 2 === 0 && b % 2 === 0) && !(a % 3 === 0 && b % 3 === 0)), k = rng.int(3, 12), total = (a + b) * k
  return T(<>In a club, the ratio of Grade 9 to Grade 10 students is {a} : {b}. The club has {total} students. How many are in Grade 9?</>,
    askNum(rng, 'Grade 9 students:', a * k, [[b * k, 'That is the number in Grade 10.'], [(a / b) * total, `The whole club is ${a} + ${b} parts, not ${b}.`], [total / a, 'Find the size of one part first.'], [total / (a + b), 'That is only one part.']], (x) => nm(x, 0)),
    [[`${a} + ${b} = ${a + b} parts`, 'the whole club'], [`one part = {${total}|${a + b}} = ${k}`, 'students in each part'], [`${a} × ${k} = ${a * k}`, 'Grade 9 has this many parts']],
    `The ratio compares part to part. Grade 9 is {${a}|${a + b}} of the club, not {${a}|${b}}: add the parts to get the whole.`, a * k + b * k === total)
}
function upThenDown(rng: Rng): Problem {
  const p = rng.pick([10, 20, 25, 30, 40, 50]), P = 20 * rng.int(2, 15), v = P * (1 - (p / 100) ** 2)
  return T(<>A {cash(P)} jacket goes up by {p}%. Later, the new price is cut by {p}%. What is the final price?</>,
    askNum(rng, 'Final price:', v, [[P, `The ${p}% cut is taken from a bigger number than the ${p}% rise.`], [P * (1 + p / 100), 'That is before the cut.'], [P * (1 - p / 100), 'The price went up first.']], cash),
    [[`${cash(P)} × ${nm(1 + p / 100)} = ${cash(P * (1 + p / 100))}`, `up by ${p}%`], [`${cash(P * (1 + p / 100))} × ${nm(1 - p / 100)} = ${cash(v)}`, `then down by ${p}% of the new price`]],
    `Up ${p}% and down ${p}% don’t cancel. The cut is ${p}% of the higher price, so it takes off more than the rise added.`, near(P + (P * p) / 100 - ((P + (P * p) / 100) * p) / 100, v))
}
function monthsNotYears(rng: Rng): Problem {
  const P = 100 * rng.int(3, 20), r = rng.int(2, 8), m = rng.pick([3, 4, 6, 8, 9, 18]), I = (P * r * m) / 1200
  return T(<>You put {cash(P)} in an account that pays {r}% simple interest per year. How much interest do you earn in {m} months?</>,
    askNum(rng, 'Interest earned:', I, [[(P * r * m) / 100, `The rate is per year, so ${m} months must be in years.`], [(P * r) / 100, 'That is the interest for a full year.'], [P + I, 'That is the total in the account, not the interest.']], cash),
    [[`t = {${m}|12} = ${nm(m / 12)} years`, 'the rate is per year, so the time must be too'], [`I = Prt = ${P} × ${nm(r / 100)} × ${nm(m / 12, 4)}`, 'simple interest'], [`I = ${cash(I)}`]],
    `The rate is for a year, so the time has to be in years as well. Using t = ${m} would mean ${m} years.`, near(I, P * (r / 100) * (m / 12)))
}

/* =================== Algebra & linear relations =================== */
function minusBracket(rng: Rng): Problem {
  const a = rng.int(5, 9), b = rng.int(2, 4), c = rng.int(2, 8)
  return T(<Do say="Expand and simplify:" eq={`${a}x − ${b}(x − ${c})`} />,
    ask(rng, 'Simplified:', lin(a - b, b * c), [[lin(a - b, -b * c), `−${b} × (−${c}) is positive.`], [lin(a - b, -c), `Multiply both terms in the bracket by −${b}.`], [lin(a + b, b * c), `−${b} × x is −${b}x.`], [lin(a - b, c), `Multiply both terms in the bracket by −${b}.`]]),
    [[`${a}x − ${b}x + ${b * c}`, `multiply both terms by −${b}: a negative times a negative is positive`], [lin(a - b, b * c), 'collect like terms']],
    `The minus sign goes with the ${b}, so −${b} multiplies both terms. −${b} × (−${c}) = +${b * c}, not −${b * c}.`, [1, 6].every((x) => a * x - b * (x - c) === (a - b) * x + b * c))
}
function bracketEquation(rng: Rng): Problem {
  const [a, c, x] = draw(() => [rng.int(3, 8), rng.int(2, 7), nz(rng, -6, 8)], ([a, c]) => a > c), b = rng.int(2, 6), d = a * (x + b) - c * x
  return T(<Do say="Solve:" eq={`${a}(x + ${b}) = ${lin(c, d)}`} />,
    askNum(rng, 'x =', x, [[(d - b) / (a - c), `Multiply both terms in the bracket by ${a}.`], [(d - a * b) / (a + c), `Take ${c}x away from both sides.`], [(d + a * b) / (a - c), `Take ${a * b} away from both sides.`], [-x, 'Check by substituting.']]),
    [[`${a}x + ${a * b} = ${lin(c, d)}`, `multiply both terms by ${a}`], [`${lin(a - c, a * b)} = ${nm(d)}`, `take ${c}x from both sides`], [`${terms([a - c, 'x'])} = ${nm(d - a * b)}`, `take ${a * b} from both sides`], [`x = ${nm(x)}`]],
    `The ${a} multiplies everything in the bracket: ${a}(x + ${b}) is ${a}x + ${a * b}, not ${a}x + ${b}.`, a * (x + b) === c * x + d)
}
function rearrangeAll(rng: Rng): Problem {
  const k = rng.int(2, 6), m = draw(() => rng.int(2, 6), (m) => m !== k), [P, l, w] = rng.pick([['P', 'l', 'w'], ['C', 'a', 'b'], ['T', 'x', 'y']])
  return T(<Do say={`Rearrange to solve for ${w}:`} eq={`${P} = ${m}${l} + ${k}${w}`} />,
    ask(rng, `${w} =`, `{${P} − ${m}${l}|${k}}`, [[`{${P}|${k}} − ${m}${l}`, `Divide the whole side by ${k}, ${m}${l} included.`], [`${P} − ${m}${l} − ${k}`, `${k}${w} means ${k} times ${w}, so divide.`], [`{${P} + ${m}${l}|${k}}`, `Take ${m}${l} from both sides.`]]),
    [[`${P} − ${m}${l} = ${k}${w}`, `take ${m}${l} from both sides`], [`{${P} − ${m}${l}|${k}} = ${w}`, `divide the whole side by ${k}`]],
    `When you divide by ${k}, everything on the other side gets divided, not only ${P}. The fraction bar goes under ${P} − ${m}${l}.`, near((m * 7 + k * 5 - m * 7) / k, 5))
}
function riseOverRun(rng: Rng): Problem {
  const [x1, y1, x2, y2] = draw(() => [rng.int(-6, 6), rng.int(-6, 6), rng.int(-6, 6), rng.int(-6, 6)], ([a, b, c, d]) => a !== c && b !== d && Math.abs(a - c) !== Math.abs(b - d) && (a < 0 || c < 0))
  const n = y2 - y1, d = x2 - x1, br = (v: number) => (v < 0 ? `(${nm(v)})` : nm(v)), run = x2 + x1
  return T(<>Find the slope of the line through {pt(x1, y1)} and {pt(x2, y2)}.</>,
    ask(rng, 'Slope:', q(n, d), [[q(d, n), 'Slope is rise over run: the change in y goes on top.'], [q(-n, d), 'Start from the same point on the top and on the bottom.'], ...(run ? [[q(n, run), 'Subtracting a negative means adding.'] as [string, string]] : []), [q(-d, n), 'Rise goes over run, and check the sign.']]),
    [[`m = {${nm(y2)} − ${br(y1)}|${nm(x2)} − ${br(x1)}}`, 'change in y over change in x, starting from the same point'], [`m = {${nm(n)}|${nm(d)}}${q(n, d) === `{${n}|${d}}` ? '' : ` = ${q(n, d)}`}`, 'negative coordinates go in brackets']],
    `y goes on top, and both subtractions must start from the same point. Put negative coordinates in brackets, because subtracting a negative adds.`, near(y1 + (n / d) * (x2 - x1), y2))
}
function verticalLine(rng: Rng): Problem {
  const [a, b] = draw(() => [nz(rng, -8, 8), nz(rng, -8, 8)], ([a, b]) => a !== b), vert = rng.chance(0.5), [v, h] = [`x = ${nm(a)}`, `y = ${nm(b)}`]
  return T(<>Write the equation of the {vert ? 'vertical' : 'horizontal'} line through {pt(a, b)}.</>,
    ask(rng, 'The equation:', vert ? v : h, [[vert ? h : v, `That line is ${vert ? 'horizontal' : 'vertical'}. Which coordinate stays the same?`], [vert ? `x = ${nm(b)}` : `y = ${nm(a)}`, 'Check which coordinate is which.'], [`y = ${terms([a, 'x'], [b, ''])}`, 'That line is slanted.']]),
    [[vert ? `every point has x = ${nm(a)}` : `every point has y = ${nm(b)}`, vert ? 'moving straight up or down doesn’t change x' : 'moving left or right doesn’t change y'], [vert ? v : h]],
    `A vertical line is “x =”, even though the x-axis is horizontal. Ask which coordinate never changes: on a ${vert ? `vertical line it is x` : `horizontal line it is y`}.`, true)
}
function notDouble(rng: Rng): Problem {
  const f = rng.int(3, 12), r = rng.int(2, 6), n = rng.int(3, 12), c = f + r * n
  return T(<>A taxi charges ${f} plus ${r} per kilometre. {[8, 11, 18].includes(n) ? 'An' : 'A'} {n} km trip costs {`$${c}`}. How much does a trip twice as long cost?</>,
    askNum(rng, 'Cost:', f + 2 * r * n, [[2 * c, `The $${f} is only charged once.`], [2 * r * n, `Don’t forget the $${f} to start.`], [c + f + r, 'Work out the new distance first.']], (x) => `$${nm(x)}`),
    [[`C = ${f} + ${r}d`, 'the fixed cost plus the cost per kilometre'], [`C = ${f} + ${r}(${2 * n}) = ${f + 2 * r * n}`, `twice as long is ${2 * n} km`]],
    `Doubling the distance only doubles the cost when the line starts at 0 (direct variation). Here the $${f} is paid once, so twice $${c} is too much.`, near((f + 2 * r * n - c) / n, r))
}
function stepOfTwo(rng: Rng): Problem {
  const s = rng.pick([2, 5, 10]), m = nz(rng, -5, 6), b = rng.int(-5, 12), x0 = rng.pick([0, s]), xs = [0, 1, 2, 3, 4].map((i) => x0 + s * i), ys = xs.map((x) => m * x + b)
  return T(<>This relation is linear. What is its rate of change (slope)?<Table rows={[['x', xs.map((x) => nm(x))], ['y', ys.map((y) => nm(y))]]} /></>,
    askNum(rng, 'Rate of change:', m, [[m * s, `That is the change in y when x goes up by ${s}.`], [-m, 'Check whether y goes up or down.'], [ys[0], 'That is the first y-value.']]),
    [[`y changes by ${nm(m * s)}`, 'the first difference'], [`x changes by ${s}`, 'look at the x-row too'], [`{${nm(m * s)}|${s}} = ${nm(m)}`, 'change in y over change in x']],
    `The first difference, ${nm(m * s)}, is only the slope when x goes up by 1. Here x goes up by ${s}, so divide by ${s}.`, near((ys[4] - ys[0]) / (xs[4] - xs[0]), m))
}

/* =================== Geometry & measurement =================== */
function findLeg(rng: Rng): Problem {
  const [a, c] = draw(() => [rng.int(3, 14), rng.int(6, 20)], ([a, c]) => a < c - 1), b = Math.sqrt(c * c - a * a)
  return T(<>A right triangle has a hypotenuse of {c} cm and one leg of {a} cm. Find the other leg, to one decimal place.</>,
    askNum(rng, 'Other leg:', rnd(b), [[rnd(Math.hypot(a, c)), 'That is longer than the hypotenuse. Subtract the squares.'], [c - a, 'Square the sides before you subtract.'], [c * c - a * a, 'Take the square root.']], (x) => `${nm(x, 1)} cm`),
    [[`a² + ${a}² = ${c}²`, 'the hypotenuse is alone on one side'], [`a² = ${c * c} − ${a * a} = ${c * c - a * a}`, 'subtract to find a leg'], [`a = √${c * c - a * a} ≈ ${nm(rnd(b), 1)} cm`]],
    `You only add the squares to find the hypotenuse. To find a leg, subtract. Adding gives ${nm(rnd(Math.hypot(a, c)), 1)} cm, which can’t be right: no side is longer than the hypotenuse.`, near(b * b + a * a, c * c))
}
function isosceles(rng: Rng): Problem {
  const v = 2 * draw(() => rng.int(10, 70), (n) => n !== 30)
  return T(<>In isosceles △ABC, AB = AC and ∠A = {v}°. Find ∠B.</>,
    askNum(rng, '∠B =', (180 - v) / 2, [[v, 'The equal angles are across from the equal sides.'], [180 - 2 * v, '∠A is not one of the equal angles.'], [180 - v, 'That is ∠B and ∠C together.']].filter(([x]) => (x as number) > 0) as [number, string][], (x) => `${nm(x)}°`),
    [['∠B = ∠C', 'they are across from the equal sides AC and AB'], [`∠B + ∠C = 180° − ${v}° = ${180 - v}°`, 'angles in a triangle add to 180°'], [`∠B = ${nm((180 - v) / 2)}°`, 'share it equally']],
    `The equal angles are across from the equal sides. ∠A sits between the two equal sides, so it is the odd one out: ∠B and ∠C are the equal pair.`, v + 2 * ((180 - v) / 2) === 180)
}
function diameterArea(rng: Rng): Problem {
  const d = rng.int(5, 30), A = Math.PI * (d / 2) ** 2
  return T(<>A circular pool has a diameter of {d} m. Find its area, to one decimal place.</>,
    askNum(rng, 'Area:', rnd(A), [[rnd(Math.PI * d * d), 'The formula needs the radius: halve the diameter.'], [rnd(Math.PI * d), 'That is the circumference.'], [rnd((Math.PI * d * d) / 2), 'Halve the diameter before you square it.']], (x) => `${nm(x, 1)} m²`),
    [[`r = {${d}|2} = ${nm(d / 2)}`, 'the radius is half the diameter'], [`A = π(${nm(d / 2)})² ≈ ${nm(rnd(A), 1)} m²`, 'A = πr²']],
    `A = πr² needs the radius, and the question gives the diameter. Halve it before squaring: using ${d} makes the area 4 times too big.`, near(A * 4, Math.PI * d * d))
}
function slantHeight(rng: Rng): Problem {
  const [r, h, s] = rng.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [4, 3, 5], [12, 5, 13], [8, 6, 10], [12, 16, 20], [7, 24, 25]]), V = (Math.PI * r * r * h) / 3
  return T(<>A cone has a radius of {r} cm and a slant height of {s} cm. Find its volume, to one decimal place.</>,
    askNum(rng, 'Volume:', rnd(V), [[rnd((Math.PI * r * r * s) / 3), 'The volume needs the straight-up height, not the slant height.'], [rnd(Math.PI * r * r * h), 'A cone is one third of the cylinder.'], [rnd(Math.PI * r * r * s), 'Use the straight-up height, and take one third.']], (x) => `${nm(x, 1)} cm³`),
    [[`h² = ${s}² − ${r}² = ${h * h}, so h = ${h}`, 'the radius, height and slant height make a right triangle'], [`V = {π(${r})²(${h})|3} ≈ ${nm(rnd(V), 1)} cm³`, 'one third of the cylinder']],
    `The slant height runs along the side of the cone. The volume formula needs the height straight up the middle, so use the Pythagorean theorem first: h = ${h}, not ${s}.`, near(h * h + r * r, s * s))
}
function openBox(rng: Rng): Problem {
  const [l, w, h] = draw(() => [rng.int(4, 12), rng.int(3, 10), rng.int(2, 9)], ([l, w, h]) => l > w && w !== h && l !== h), S = l * w + 2 * l * h + 2 * w * h
  return T(<>An open-topped box (no lid) is {l} cm long, {w} cm wide and {h} cm high. How much cardboard does it need?</>,
    askNum(rng, 'Cardboard:', S, [[S + l * w, 'There is no lid: count the faces that are really there.'], [l * w * h, 'That is the volume.'], [l * w + l * h + w * h, 'The sides come in pairs.']], (x) => `${nm(x)} cm²`),
    [[`base: ${l} × ${w} = ${l * w}`, 'only one of these: there is no lid'], [`front and back: 2 × ${l} × ${h} = ${2 * l * h}`], [`two ends: 2 × ${w} × ${h} = ${2 * w * h}`], [`${l * w} + ${2 * l * h} + ${2 * w * h} = ${S} cm²`, 'five faces']],
    `The surface area formula counts six faces, but this box has no lid, so it has five. Picture the object and list its faces before using a formula.`, S === 2 * (l * w + l * h + w * h) - l * w)
}

export const numberTraps9 = [
  trap('trsqr9', 'Powers and signs', 'A minus sign in front of a square', ['order9', 'pow9'], minusSquare),
  trap('trexp9', 'Multiply powers', 'Changing the base', ['explaw9', 'lawvar9'], sameBase),
  trap('trfrac9', 'Add fractions', 'Adding the denominators', ['ratio9'], addFractions),
  trap('trrat9', 'Share in a ratio', 'Part to part, or part to whole?', ['ratio9'], partOfWhole),
  trap('trpct9', 'Two price changes', 'Percent of which number?', ['percent9'], upThenDown),
  trap('trint9', 'Interest for some months', 'A yearly rate with a time in months', ['money9'], monthsNotYears),
]
export const algebraTraps9 = [
  trap('trneg9', 'Expand with a minus', 'A minus sign in front of a bracket', ['simplify9', 'addpoly9', 'dist9'], minusBracket),
  trap('trbrk9', 'Equation with a bracket', 'Multiplying only the first term', ['solve9', 'eqmulti9'], bracketEquation),
  trap('trrea9', 'Rearrange a formula', 'Dividing only one term', ['rearr9', 'formula9'], rearrangeAll),
  trap('trslp9', 'Slope from two points', 'Rise over run, in the same order', ['slope9', 'eqline9', 'slopeg9', 'rate9', 'twopts9'], riseOverRun),
  trap('trver9', 'Horizontal or vertical', 'x = or y =?', ['eqline9', 'mb9'], verticalLine),
  trap('trvar9', 'Twice as far', 'Doubling when there is a fixed cost', ['variation9', 'partial9'], notDouble),
  trap('trfd9', 'Slope from a table', 'First differences when x doesn’t go up by 1', ['firstdiff9', 'fd9'], stepOfTwo),
]
export const geometryTraps9 = [
  trap('trleg9', 'Find a side', 'Adding when you should subtract', ['pyth9', 'pythw9'], findLeg),
  trap('triso9', 'Isosceles triangle', 'Which angles are equal?', ['angles9', 'tri9'], isosceles),
  trap('trdia9', 'Area of a pool', 'Using the diameter as the radius', ['circle9', 'comp9'], diameterArea),
  trap('trcone9', 'Volume of a cone', 'Slant height is not the height', ['vol9', 'cone9'], slantHeight),
  trap('trbox9', 'Cardboard box', 'Counting a face that isn’t there', ['surf9', 'prism9'], openBox),
]
