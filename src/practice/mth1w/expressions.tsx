/* oxlint-disable react/only-export-components -- question data file */
import type { Rng } from '../../lib/rng'
import { nm, sup } from '../fmt'
import { ask, askNum, lin, near, nz, par, poly, q, Table, terms, tx } from '../kit'
import type { Problem, PStep } from '../types'
import { cash, draw, Fig, lesson, NAMES, people, Poly, Qn, say, Side, Tick, Tri, type Pt } from './lessonkit'

/* Grade 9 lessons on powers, polynomials, equations, formulas and word problems. */

const pm = (x: number, d = 2) => `${x < 0 ? '−' : '+'} ${nm(Math.abs(x), d)}`
/** a number times powers of letters: mono(−3, 'x', 2, 'y', 1) = −3x²y */
function mono(c: number, ...vs: (string | number)[]) {
  let body = ''
  for (let i = 0; i < vs.length; i += 2) if (vs[i + 1]) body += `${vs[i]}${vs[i + 1] === 1 ? '' : sup(vs[i + 1])}`
  return !body ? nm(c) : `${c === 1 ? '' : c === -1 ? '−' : nm(c)}${body}`
}
const XY = [['x', 'y'], ['a', 'b'], ['m', 'n'], ['p', 'q']]

/* =================== 3.2 Powers =================== */
export const powers = lesson('pow9', 'Evaluate powers', 'Powers', {
  'A negative base': (rng) => {
    const b = rng.int(2, 6), n = b > 4 ? rng.int(2, 3) : rng.int(2, 4), v = (-b) ** n
    return Qn(say('Evaluate:', `(−${b})${sup(n)}`), askNum(rng, 'Value:', v, [[-v, 'Count the negative signs: an even number of them makes a positive.'], [-b * n, 'The exponent counts factors; it doesn’t multiply the base.'], [b * n, 'Multiply the base by itself.']]),
      [[Array(n).fill(`(−${b})`).join(' × '), `${n} factors of −${b}`], [nm(v), n % 2 ? 'an odd number of negatives gives a negative' : 'an even number of negatives gives a positive']], v === Array(n).fill(-b).reduce((x, y) => x * y, 1))
  },
  'A minus sign outside': (rng) => {
    const b = rng.int(2, 6), n = b > 4 ? 2 : rng.pick([2, 4]), v = -(b ** n)
    return Qn(say('Evaluate:', `−${b}${sup(n)}`), askNum(rng, 'Value:', v, [[-v, 'There are no brackets, so the minus sign is not part of the base.'], [-b * n, 'The exponent counts factors.'], [b * n, 'The exponent counts factors.']]),
      [[`−(${Array(n).fill(b).join(' × ')})`, `only the ${b} is raised to the power`], [nm(v)]], v + b ** n === 0)
  },
  'A fraction base': (rng) => {
    const [a, b] = draw(() => [rng.int(1, 5), rng.int(2, 6)], ([a, b]) => a < b && (a === 1 || b % a !== 0) && !(a === 4 && b === 6)), n = rng.int(2, 3), neg = rng.chance(0.4), s = neg && n % 2 ? '−' : ''
    return Qn(say('Evaluate:', `⟨${neg ? '−' : ''}{${a}|${b}}⟩${sup(n)}`), ask(rng, 'Value:', `${s}${q(a ** n, b ** n)}`, [[`${s}{${a * n}|${b * n}}`, 'Multiply the fraction by itself; don’t multiply by the exponent.'], [`${s}{${a ** n}|${b}}`, 'The power applies to the bottom too.'], [`${s ? '' : '−'}${q(a ** n, b ** n)}`, 'Count the negative signs.'], [`${s}{${a}|${b ** n}}${a === 1 ? ' + 1' : ''}`, 'The power applies to the top too.']]),
      [[`${s}{${a}${sup(n)}|${b}${sup(n)}}`, 'the top and the bottom are both multiplied by themselves'], [`${s}${q(a ** n, b ** n)}`]], near((a / b) ** n, a ** n / b ** n))
  },
  'Order of operations': (rng) => {
    const a = rng.int(2, 7), b = rng.int(2, 5), c = rng.int(2, 6), f = rng.int(0, 3)
    const [eq, v, w1, w2, mid] = [
      [`${a}² − ${b}³ + ${c}`, a * a - b ** 3 + c, 2 * a - 3 * b + c, a * a - (b ** 3 + c), `${a * a} − ${b ** 3} + ${c}`],
      [`${a} × ${b}² − ${c}`, a * b * b - c, (a * b) ** 2 - c, a * (b * b - c), `${a} × ${b * b} − ${c}`],
      [`(${a} − ${a + b})³ + ${c}²`, -(b ** 3) + c * c, b ** 3 + c * c, a ** 3 - (a + b) ** 3 + c * c, `(−${b})³ + ${c * c} = −${b ** 3} + ${c * c}`],
      [`${a}(${b}² − ${c}) + 2³`, a * (b * b - c) + 8, a * b * b - c + 8, a * (b * b - c) + 6, `${a}(${nm(b * b - c)}) + 8`],
    ][f] as [string, number, number, number, string]
    return Qn(say('Evaluate:', eq), askNum(rng, 'Value:', v, [[w1, 'Work out the powers before you multiply, add or subtract.'], [w2, 'Follow the order: brackets, exponents, × and ÷, then + and − from left to right.'], [-v, 'Check the signs.']]),
      [[mid, 'brackets, then powers'], [nm(v), 'then × and ÷, then + and −']], Number.isInteger(v) && v === [a * a - b * b * b + c, a * b * b - c, c * c - b * b * b, a * b * b - a * c + 8][f])
  },
  'Substitute into an expression': (rng) => {
    const a = rng.int(2, 5), x = -rng.int(2, 5), y = rng.int(2, 6), v = a * x * x - y
    return Qn(say('Evaluate', `${a}x² − y`, `for x = ${nm(x)} and y = ${y}.`), askNum(rng, 'Value:', v, [[-a * x * x - y, `(${nm(x)})² is positive.`], [(a * x) ** 2 - y, 'Only x is squared, not the number in front.'], [2 * a * x - y, 'x² means x × x.']]),
      [[`${a}(${nm(x)})² − ${y}`, 'put each number in brackets'], [`${a}(${x * x}) − ${y}`, 'square first'], [nm(v)]], v + y === a * x * x)
  },
  'Substitute into a formula': (rng) => {
    const f = rng.int(0, 2), s = rng.int(2, 9), h = rng.int(3, 12)
    const it = [
      { p: `The area of a square is A = s². Find the area when s = ${s} cm.`, v: s * s, u: 'cm²', w: [2 * s, 4 * s], l: `A = ${s}²` },
      { p: `The volume of a cube is V = s³. Find the volume when s = ${s} cm.`, v: s ** 3, u: 'cm³', w: [3 * s, s * s], l: `V = ${s}³ = ${s} × ${s} × ${s}` },
      { p: `The volume of a box with a square base is V = b²h. Find the volume when b = ${s} m and h = ${h} m.`, v: s * s * h, u: 'm³', w: [2 * s * h, (s * h) ** 2], l: `V = ${s}²(${h}) = ${s * s} × ${h}` },
    ][f]
    return Qn(it.p, askNum(rng, 'Value:', it.v, [[it.w[0], 'The exponent counts how many times the base is a factor.'], [it.w[1], 'Only the base with the exponent is raised to the power.'], [it.v * 2, 'Substitute, then work out the power first.']], (x) => `${nm(x)} ${it.u}`), [[it.l, 'substitute'], [`${it.v} ${it.u}`]], it.v === [s * s, s * s * s, s * s * h][f])
  },
})

/* =================== 3.3 Exponent laws =================== */
export const exponentLaws = lesson('lawvar9', 'Exponent laws with coefficients & variables', 'Exponent laws', {
  'Simplify, then evaluate': (rng) => {
    const b = rng.pick([2, 3, 4, 5, 10, -2, -3]), e = rng.int(2, 3), m = rng.int(3, 8), n = rng.int(2, 7), k = m + n - e, B = b < 0 ? `(${nm(b)})` : `${b}`, v = b ** e
    return Qn(say('Write as a single power, then evaluate:', `{${B}${sup(m)} × ${B}${sup(n)}|${B}${sup(k)}}`), askNum(rng, 'Value:', v, [[b * e, `${B}${sup(e)} means ${e} factors, multiplied.`], [b ** (e + 1), 'Add the exponents on top, then subtract the one on the bottom.'], [-v, 'Check the sign.']]),
      [[`{${B}${sup(m + n)}|${B}${sup(k)}}`, 'multiply: add the exponents'], [`${B}${sup(e)}`, 'divide: subtract the exponents'], [nm(v)]], m + n - k === e)
  },
  'Multiply with coefficients': (rng) => {
    const [x] = rng.pick(XY), a = nz(rng, -6, 7, [1, -1]), b = nz(rng, -6, 7, [1, -1]), m = rng.int(1, 6), n = rng.int(2, 6), R = mono(a * b, x, m + n)
    return Qn(say('Simplify:', `(${mono(a, x, m)})(${mono(b, x, n)})`), ask(rng, 'Simplified:', R, [[mono(a + b || 1, x, m + n), 'Multiply the numbers; add only the exponents.'], [mono(a * b, x, m * n === m + n ? m + n + 1 : m * n), 'Multiplying powers: add the exponents.'], [mono(-a * b, x, m + n), 'Check the sign of the product.']]),
      [[`(${nm(a)})(${nm(b)}) × ${x}${sup(m)} × ${x}${sup(n)}`, 'numbers together, letters together'], [R, 'multiply the numbers, add the exponents']], near(a * 1.3 ** m * b * 1.3 ** n, a * b * 1.3 ** (m + n)))
  },
  'Multiply with two variables': (rng) => {
    const [x, y] = rng.pick(XY), a = nz(rng, -5, 6, [1, -1]), b = rng.int(2, 6), [m, n, r, s] = [rng.int(1, 5), rng.int(1, 5), rng.int(1, 5), rng.int(1, 5)], R = mono(a * b, x, m + r, y, n + s)
    return Qn(say('Simplify:', `(${mono(a, x, m, y, n)})(${mono(b, x, r, y, s)})`), ask(rng, 'Simplified:', R, [[mono(a + b || 1, x, m + r, y, n + s), 'Multiply the numbers in front.'], [mono(a * b, x, m + r + n + s), 'Different letters can’t be combined.'], [mono(a * b, x, m + r, y, n + s + 1), 'A letter with no exponent has exponent 1.'], [mono(a * b, x, m * r, y, n * s), 'Add the exponents; don’t multiply them.']]),
      [[`(${nm(a)} × ${b})(${mono(1, x, m)} × ${mono(1, x, r)})(${mono(1, y, n)} × ${mono(1, y, s)})`, 'group the numbers and each letter'], [R]], true)
  },
  'Divide with coefficients': (rng) => {
    const [x, y] = rng.pick(XY), c = nz(rng, -6, 7, [1, -1]), d = rng.int(2, 6), [m, n] = [rng.int(2, 6), rng.int(1, 5)], [r, s] = [rng.int(1, 5), rng.int(1, 4)], R = mono(c, x, m, y, n)
    return Qn(say('Simplify:', `{${mono(c * d, x, m + r, y, n + s)}|${mono(d, x, r, y, s)}}`), ask(rng, 'Simplified:', R, [[mono(c * d - d || 1, x, m, y, n), 'Divide the numbers in front; subtract only the exponents.'], [mono(c, x, m + 2 * r, y, n + 2 * s), 'Dividing powers: subtract the exponents.'], [mono(-c, x, m, y, n), 'Check the sign.']]),
      [[`{${nm(c * d)}|${d}} × {${mono(1, x, m + r)}|${mono(1, x, r)}} × {${mono(1, y, n + s)}|${mono(1, y, s)}}`, 'split it into numbers and each letter'], [R, 'divide the numbers, subtract the exponents']], c * d / d === c)
  },
  'A power of a product': (rng) => {
    const [x, y] = rng.pick(XY), a = nz(rng, -4, 5, [1, -1]), n = rng.int(2, 3), [m, r] = [rng.int(1, 4), rng.int(2, 5)], R = mono(a ** n, x, m * n, y, r * n)
    return Qn(say('Simplify:', `(${mono(a, x, m, y, r)})${sup(n)}`), ask(rng, 'Simplified:', R, [[mono(a, x, m * n, y, r * n), 'The number in front is raised to the power too.'], [mono(a * n, x, m * n, y, r * n), `${par(a)}${sup(n)} means ${n} factors of ${par(a)}.`], [mono(a ** n, x, m + n, y, r + n), 'A power of a power: multiply the exponents.'], [mono(-(a ** n), x, m * n, y, r * n), 'Count the negative signs.']]),
      [[`${par(a)}${sup(n)} × (${mono(1, x, m)})${sup(n)} × (${mono(1, y, r)})${sup(n)}`, 'the power applies to every factor in the brackets'], [R]], near((a * 1.1 ** m * 0.9 ** r) ** n, a ** n * 1.1 ** (m * n) * 0.9 ** (r * n)))
  },
  'Several laws at once': (rng) => {
    const [x] = rng.pick(XY), a = rng.int(2, 4), m = rng.int(2, 4), b = rng.int(2, 5), n = rng.int(1, 4), k = rng.int(1, 5), top = 2 * m + n, R = mono(a * b, x, top - k)
    return Qn(say('Simplify:', `{(${mono(a, x, m)})²(${mono(b, x, n)})|${mono(a, x, k)}}`), ask(rng, 'Simplified:', R, [[mono(b, x, top - k), `Square the ${a} as well.`], [mono(a * b, x, top + k), 'Dividing: subtract the exponent on the bottom.'], [mono(a * b, x, m + 2 + n - k), 'A power of a power: multiply the exponents.'], [mono(2 * b, x, top - k), `${a}² is ${a * a}.`], [mono(a * a * b, x, top - k), 'Divide the numbers too.']]),
      [[`{(${mono(a * a, x, 2 * m)})(${mono(b, x, n)})|${mono(a, x, k)}}`, 'power of a product first'], [`{${mono(a * a * b, x, top)}|${mono(a, x, k)}}`, 'multiply on top'], [R, 'then divide']], near((a * 1.2 ** m) ** 2 * b * 1.2 ** n / (a * 1.2 ** k), a * b * 1.2 ** (top - k)))
  },
})

/* =================== 3.4 Polynomials =================== */
export const polynomials = lesson('poly9', 'Terms, degree & type of polynomial', 'Polynomials', {
  'Name it by its terms': (rng) => {
    const [x, y] = rng.pick(XY), n = rng.int(1, 4), all = rng.shuffle([mono(rng.int(2, 9), x, 2), mono(rng.int(2, 9), x, 1, y, 1), mono(rng.int(2, 9), y, 3), `${rng.int(1, 9)}`]).slice(0, n), T = ['monomial', 'binomial', 'trinomial', 'four-term polynomial']
    return Qn(say('Classify by its number of terms:', all.join(rng.pick([' + ', ' − ']))), ask(rng, 'Type:', T[n - 1], T.filter((_, i) => i !== n - 1).map((t) => [t, 'Terms are separated by + and − signs.'])), [[`${n} term${n > 1 ? 's' : ''}`, '+ and − signs separate the terms'], [T[n - 1]]], all.length === n)
  },
  'Degree of a term': (rng) => {
    const [x, y] = rng.pick(XY), m = rng.int(1, 6), n = rng.int(0, 5), c = nz(rng, -9, 9, [1, -1])
    return Qn(say('State the degree of the term:', mono(c, x, m, y, n)), askNum(rng, 'Degree:', m + n, [[Math.max(m, n), 'Add the exponents of all the letters.'], [m * n || c, 'Add the exponents; don’t multiply.'], [m + n + 1, 'The number in front doesn’t count.']], undefined, () => m + n + rng.int(1, 4)), [[n ? `${m} + ${n}` : `${m}`, 'add the exponents of the letters'], [`${m + n}`]], m + n > 0)
  },
  'Degree of a polynomial': (rng) => {
    const [x, y] = rng.pick(XY), ts = rng.shuffle([[rng.int(1, 4), rng.int(1, 4)], [rng.int(2, 5), 0], [0, rng.int(1, 3)]]), D = Math.max(...ts.map(([a, b]) => a + b)), sum = ts.reduce((s, [a, b]) => s + a + b, 0)
    return Qn(say('State the degree of the polynomial:', ts.map(([a, b]) => mono(rng.int(2, 9), x, a, y, b)).join(rng.pick([' + ', ' − ']))), askNum(rng, 'Degree:', D, [[sum, 'Use the highest degree of any one term, not the total.'], [3, 'That is the number of terms.'], [Math.max(...ts.flat()), 'In a term with two letters, add their exponents.']], undefined, () => D + rng.int(1, 5)), [[ts.map(([a, b]) => a + b).join(', '), 'the degree of each term'], [`${D}`, 'the highest one']], ts.every(([a, b]) => a + b <= D))
  },
  'Coefficient and variable part': (rng) => {
    const [x, y] = rng.pick(XY), c = nz(rng, -9, 9), m = rng.int(1, 5), n = rng.int(1, 4), v = mono(1, x, m, y, n)
    return Qn(say('State the coefficient and the variable part of:', mono(c, x, m, y, n)), [
      askNum(rng, 'Coefficient:', c, [[-c, 'The sign belongs to the coefficient.'], [m + n, 'That is the degree.'], [m, 'That is an exponent.']]),
      ask(rng, 'Variable part:', v, [[mono(1, x, m), 'Include every letter.'], [mono(1, x, 1, y, 1) === v ? mono(1, x, 2, y, 2) : mono(1, x, 1, y, 1), 'Keep the exponents.'], [mono(1, x, n, y, m) === v ? mono(1, x, m + 1, y, n) : mono(1, x, n, y, m), 'Match each exponent to its letter.'], [mono(1, y, n), 'Include every letter.']]),
    ], [[`${mono(c, x, m, y, n)} = ${nm(c)} × ${v}`, 'the number, and the letters with their exponents']], c !== 0)
  },
  'Write an expression from a story': (rng) => {
    const [who, A, a, x, B, b, y] = rng.pick([
      ['A hockey team gets', 'win', 2, 'w', 'tie', 1, 't'], ['A school store charges, in dollars,', 'hoodie', 35, 'h', 'water bottle', 12, 'b'],
      ['A quiz gives', 'long question', 5, 'l', 'short question', 2, 's'], ['A theatre charges, in dollars,', 'adult', 14, 'a', 'child', 9, 'c'],
      ['A farm stand charges, in dollars,', 'pumpkin', 8, 'p', 'corn cob', 2, 'c'], ['A game gives', 'gold coin', 10, 'g', 'silver coin', 4, 's'],
    ] as [string, string, number, string, string, number, string][]), m = rng.int(3, 12), n = rng.int(2, 9), E = terms([a, x], [b, y])
    const s = (w: string, k: number) => `${k} ${w.endsWith('child') ? 'children' : `${w}s`}`
    return Qn(<>{who} {a} for each {A} and {b} for each {B}.</>, [
      ask(rng, `Write an expression for the total from ${x} ${s(A, 2).slice(2)} and ${y} ${s(B, 2).slice(2)}.`, E, [[terms([b, x], [a, y]), 'Match each number to its letter.'], [`${a + b}${x}${y}`, 'Unlike terms can’t be combined.'], [`${x} + ${y} + ${a + b}`, 'Multiply each count by its value.']]),
      askNum(rng, `Find the total for ${s(A, m)} and ${s(B, n)}.`, a * m + b * n, [[b * m + a * n, 'Match each number to its letter.'], [(a + b) * (m + n), 'Multiply each count by its own value.'], [a + b + m + n, 'Multiply, then add.']]),
    ], [[E, 'each count times its value'], [`${a}(${m}) + ${b}(${n}) = ${a * m + b * n}`, 'substitute']], a * m + b * n - a * m === b * n)
  },
})

/* =================== 3.5 Like terms =================== */
const box = (l: string, w: string) => <Fig pts={[[0, 0], [2.1, 0], [0, 1]]}>{(s) => { const P = ([[0, 0], [1.7, 0], [1.7, 1], [0, 1]] as Pt[]).map(s), c = s([0.85, 0.5]); return <><Poly at={P} /><Side a={P[0]} b={P[1]} from={c} s={l} /><Side a={P[1]} b={P[2]} from={c} s={w} /></> }}</Fig>
export const likeTerms = lesson('like9', 'Collect like terms', 'Like terms', {
  'One variable': (rng) => {
    const a = nz(rng, -9, 9), b = nz(rng, -9, 9), c = nz(rng, -9, 9, [-a]), d = nz(rng, -9, 9), R = lin(a + c, b + d)
    return Qn(say('Simplify:', terms([a, 'x'], [b, ''], [c, 'x'], [d, ''])), ask(rng, 'Simplified:', R, [[lin(a - c || 1, b - d), 'Keep the sign in front of each term.'], [lin(a + c, b - d), 'Check the signs of the numbers.'], [mono(a + b + c + d || 1, 'x', 1), 'Numbers and x-terms aren’t like terms.'], [lin(a + c + 1, b + d), 'Add the coefficients again.']]), [[terms([a, 'x'], [c, 'x'], [b, ''], [d, '']), 'group like terms, each with its sign'], [R]], [2, 5].every((x) => a * x + b + c * x + d === (a + c) * x + b + d))
  },
  'Two variables': (rng) => {
    const [x, y] = rng.pick(XY), a = nz(rng, -9, 9), b = nz(rng, -9, 9), c = nz(rng, -9, 9, [-a]), d = nz(rng, -9, 9, [-b]), R = terms([a + c, x], [b + d, y])
    return Qn(say('Simplify:', terms([a, x], [b, y], [c, x], [d, y])), ask(rng, 'Simplified:', R, [[terms([a - c, x], [b - d, y]), 'Keep the sign in front of each term.'], [mono(a + b + c + d || 1, x, 1, y, 1), `${x} and ${y} aren’t like terms.`], [terms([a + c, x], [b - d, y]), `Check the signs of the ${y}-terms.`], [terms([a + c, x], [b + d + 1, y]), 'Add the coefficients again.']]), [[terms([a, x], [c, x], [b, y], [d, y]), 'group like terms, each with its sign'], [R]], true)
  },
  'With squares': (rng) => {
    const a = nz(rng, -7, 8), b = nz(rng, -9, 9), c = nz(rng, -7, 8, [-a]), d = nz(rng, -9, 9, [-b]), e = nz(rng, -9, 9), R = poly([a + c, b + d, e])
    return Qn(say('Simplify:', terms([a, 'x²'], [b, 'x'], [e, ''], [c, 'x²'], [d, 'x'])), ask(rng, 'Simplified:', R, [[terms([a + c, 'x⁴'], [b + d, 'x²'], [e, '']), 'Adding like terms doesn’t change the exponent.'], [terms([a + b + c + d || 1, 'x³'], [e, '']), 'x² and x aren’t like terms.'], [poly([a + c, b - d, e]), 'Check the signs of the x-terms.'], [poly([a + c, b + d, -e]), 'Keep the sign of the number.']]), [[terms([a, 'x²'], [c, 'x²'], [b, 'x'], [d, 'x'], [e, '']), 'group like terms'], [R]], [2, 3].every((x) => a * x * x + b * x + e + c * x * x + d * x === (a + c) * x * x + (b + d) * x + e))
  },
  'Perimeter with a diagram': (rng) => {
    const a = rng.int(2, 5), b = rng.int(1, 7), c = rng.int(1, 4), x = rng.int(3, 12), tri = rng.chance(0.4), d = rng.int(1, 6)
    const [L, W] = [lin(a, b), lin(c, d)], P = tri ? [2 * a + c, 2 * b + d] : [2 * (a + c), 2 * (b + d)], R = lin(P[0], P[1])
    return Qn(<>The {tri ? 'triangle has two equal sides' : 'figure is a rectangle'}. Its sides are in centimetres.</>, [
      ask(rng, 'Write a simplified expression for the perimeter.', R, [[lin(a + c, b + d), tri ? 'Count both equal sides.' : 'A rectangle has four sides.'], [mono(P[0] + P[1], 'x', 1), 'Numbers and x-terms aren’t like terms.'], [lin(P[0], b + d + (P[1] === b + d ? 1 : 0)), 'Add the numbers from every side.']]),
      askNum(rng, `Find the perimeter when x = ${x}.`, P[0] * x + P[1], [[P[0] + x + P[1], 'The number in front of x multiplies it.'], [(P[0] + P[1]) * x, 'Only the x-term is multiplied by x.'], [(a + c) * x + b + d, 'Add every side.']], (v) => `${nm(v)} cm`),
    ], [[tri ? `P = 2(${L}) + ${W}` : `P = 2(${L}) + 2(${W})`, 'add all the sides'], [`P = ${R}`, 'collect like terms'], [`P = ${P[0]}(${x}) + ${P[1]} = ${P[0] * x + P[1]} cm`, 'substitute']], (tri ? 2 * (a * x + b) + c * x + d : 2 * (a * x + b + c * x + d)) === P[0] * x + P[1],
    tri ? <Tri A={50} B={65} C={65} equal sides={[L, '', W]} /> : box(L, W))
  },
})

/* =================== 3.6 Add and subtract polynomials =================== */
export const addPolynomials = lesson('addpoly9', 'Add & subtract polynomials', 'Add & subtract polynomials', {
  Add: (rng) => {
    const [a, b, c, d] = [nz(rng, -7, 8), nz(rng, -9, 9), nz(rng, -7, 8), nz(rng, -9, 9)]
    if (a + c === 0) return Qn(say('Simplify:', `(${lin(a, b)}) + (${lin(c, d)})`), askNum(rng, 'Simplified:', b + d, [[b - d, 'Adding: the signs in the second bracket stay the same.'], [2 * a, 'The x-terms add to 0.'], [b + d + 1, 'Add the numbers again.']]), [[terms([a, 'x'], [b, ''], [c, 'x'], [d, '']), 'drop the brackets'], [nm(b + d)]], true)
    const R = lin(a + c, b + d)
    return Qn(say('Simplify:', `(${lin(a, b)}) + (${lin(c, d)})`), ask(rng, 'Simplified:', R, [[lin(a - c || 1, b - d), 'Adding: the signs in the second bracket stay the same.'], [lin(a + c, b - d), 'Check the signs of the numbers.'], [lin(a + c, b * d), 'Add the numbers; don’t multiply.'], [lin(a + c, b + d + 2), 'Add the numbers again.']]), [[terms([a, 'x'], [b, ''], [c, 'x'], [d, '']), 'adding: drop the brackets'], [R, 'collect like terms']], a * 3 + b + c * 3 + d === (a + c) * 3 + b + d)
  },
  Subtract: (rng) => {
    const a = nz(rng, -7, 8), b = nz(rng, -9, 9), c = nz(rng, -7, 8, [a]), d = nz(rng, -9, 9), R = lin(a - c, b - d)
    return Qn(say('Simplify:', `(${lin(a, b)}) − (${lin(c, d)})`), ask(rng, 'Simplified:', R, [[lin(a - c, b + d), 'Subtract EVERY term in the second bracket.'], [lin(a + c || 1, b + d), 'Add the opposite of the second bracket.'], [lin(c - a, d - b), 'Keep the order: first minus second.'], [lin(a - c, b - d + 2), 'Combine the numbers again.']]), [[`(${lin(a, b)}) + (${lin(-c, -d)})`, 'add the opposite: change every sign in the second bracket'], [R, 'collect like terms']], a * 3 + b - (c * 3 + d) === (a - c) * 3 + b - d)
  },
  'With squares': (rng) => {
    const f = () => [nz(rng, -6, 7), nz(rng, -9, 9), nz(rng, -9, 9)], [p, r] = draw(() => [f(), f()], ([p, r]) => p[0] !== r[0] && p[1] !== r[1]), R = poly(p.map((k, i) => k - r[i]))
    return Qn(say('Simplify:', `(${poly(p)}) − (${poly(r)})`), ask(rng, 'Simplified:', R, [[poly([p[0] - r[0], p[1] + r[1], p[2] + r[2]]), 'Change the sign of EVERY term in the second bracket.'], [poly(p.map((k, i) => k + r[i])), 'This is a subtraction.'], [poly(r.map((k, i) => k - p[i])), 'Keep the order: first minus second.']]), [[terms([p[0], 'x²'], [p[1], 'x'], [p[2], ''], [-r[0], 'x²'], [-r[1], 'x'], [-r[2], '']), 'change every sign in the second bracket'], [R, 'collect like terms']], true)
  },
  'Three brackets': (rng) => {
    const [x, y] = rng.pick(XY), k = Array.from({ length: 6 }, () => nz(rng, -8, 9)), A = k[0] + k[2] - k[4], B = k[1] + k[3] - k[5], w = (i: number) => terms([k[i], x], [k[i + 1], y])
    if (!A || !B) return null
    const R = terms([A, x], [B, y])
    return Qn(say('Simplify:', `(${w(0)}) + (${w(2)}) − (${w(4)})`), ask(rng, 'Simplified:', R, [[terms([A, x], [B + 2 * k[5], y]), 'The minus sign changes both terms in the last bracket.'], [terms([A + 2 * k[4], x], [B + 2 * k[5], y]), 'Subtract the last bracket.'], [terms([A, x], [-B, y]), `Check the signs of the ${y}-terms.`]]), [[terms([k[0], x], [k[1], y], [k[2], x], [k[3], y], [-k[4], x], [-k[5], y]), 'drop the brackets; change the signs after the minus'], [R]], true)
  },
  'Total pay for a team': (rng) => {
    const who = people(rng, 3), base = who.map(() => 50 * rng.int(6, 16)), bonus = who.map(() => rng.int(2, 9)), n = 10 * rng.int(2, 12), S = base[0] + base[1] + base[2], T = bonus[0] + bonus[1] + bonus[2], R = `${S} + ${T}n`
    return Qn(<>Three people sell phone cases. Each gets base pay, plus a bonus for each of the n cases the team sells.<Table rows={[['Name', who], ['Base pay ($)', base.map(String)], ['Bonus per case ($)', bonus.map(String)]]} /></>, [
      ask(rng, 'Write a simplified expression for the team’s total pay.', R, [[`${S + T}n`, 'The base pay doesn’t depend on n.'], [`${T} + ${S}n`, 'The bonus is the part that is multiplied by n.'], [`${S} + ${T + 1}n`, 'Add the three bonuses again.']]),
      askNum(rng, `Find the total pay when the team sells ${n} cases.`, S + T * n, [[(S + T) * n, 'Only the bonus is multiplied by n.'], [S + T + n, 'Multiply the bonus by n.'], [T * n, 'Add the base pay.']], cash),
    ], [[who.map((_, i) => `(${base[i]} + ${bonus[i]}n)`).join(' + '), 'add the three people’s pay'], [R, 'collect like terms'], [`${S} + ${T}(${n}) = ${cash(S + T * n)}`]], base.reduce((s, v, i) => s + v + bonus[i] * n, 0) === S + T * n)
  },
})

/* =================== 3.7 Distributive law =================== */
export const distributive = lesson('dist9', 'Distributive law', 'Distributive law', {
  'One bracket': (rng) => {
    const k = nz(rng, -9, 9, [1, -1]), a = nz(rng, -6, 6), b = nz(rng, -9, 9), R = lin(k * a, k * b)
    return Qn(say('Expand:', `${nm(k)}(${lin(a, b)})`), ask(rng, 'Expanded:', R, [[lin(k * a, b), 'Multiply BOTH terms in the bracket.'], [lin(k * a, -k * b), 'Check the sign of the second product.'], [lin(k + a || 1, k + b), 'Multiply; don’t add.'], [lin(-k * a, k * b), 'Check the sign of the first product.']]), [[`(${nm(k)})(${mono(a, 'x', 1)}) + (${nm(k)})(${nm(b)})`, 'multiply every term by the number outside'], [R]], k * (a * 2 + b) === k * a * 2 + k * b)
  },
  'A variable outside': (rng) => {
    const k = nz(rng, -5, 6, [1, -1]), a = nz(rng, -5, 5), b = nz(rng, -7, 7), c = nz(rng, -7, 7), R = poly([k * a, k * b, k * c, 0])
    return Qn(say('Expand:', `${mono(k, 'x', 1)}(${poly([a, b, c])})`), ask(rng, 'Expanded:', R, [[poly([k * a, k * b, k * c]), `Multiply by x as well as by ${nm(k)}.`], [terms([k * a, 'x³'], [b, 'x'], [c, '']), 'Multiply EVERY term in the bracket.'], [poly([k * a, k * b, -k * c, 0]), 'Check the sign of the last product.']]), [[`(${mono(k, 'x', 1)})(${mono(a, 'x', 2)}) + (${mono(k, 'x', 1)})(${mono(b, 'x', 1)}) + (${mono(k, 'x', 1)})(${nm(c)})`, 'multiply every term'], [R, 'x × x² = x³ and x × x = x²']], true)
  },
  'Expand two brackets, then simplify': (rng) => {
    const k = rng.int(2, 6), a = rng.int(1, 4), b = nz(rng, -7, 7), m = -rng.int(2, 6), c = nz(rng, -7, 7), A = k * a + m, B = k * b + m * c
    if (!A) return null
    const R = poly([A, B, 0])
    return Qn(say('Expand and simplify:', `${k}x(${lin(a, b)}) − ${-m}x(${lin(1, c)})`), ask(rng, 'Simplified:', R, [[poly([A, k * b - m * c, 0]), 'The minus sign multiplies both terms of the second bracket.'], [lin(A, B), 'x × x = x².'], [poly([A, k * b, c * m === 0 ? 1 : 0]), 'Multiply both terms of each bracket.'], [poly([A - 2 * m, B, 0]), 'The second bracket is subtracted.']]), [[terms([k * a, 'x²'], [k * b, 'x'], [m, 'x²'], [m * c, 'x']), 'expand both brackets'], [R, 'collect like terms']], [2, 3].every((x) => k * x * (a * x + b) + m * x * (x + c) === A * x * x + B * x))
  },
  'Brackets inside brackets': (rng) => {
    const k = rng.int(2, 4), a = rng.int(1, 6), b = rng.int(2, 5), c = nz(rng, -5, 5), R = lin(k * b, k * (a + b * c))
    return Qn(say('Expand and simplify:', `${k}[${a} + ${b}(${lin(1, c)})]`), ask(rng, 'Simplified:', R, [[lin(k * b, k * a + b * c), `Multiply everything in the square brackets by ${k}.`], [lin(k * (a + b), k * (a + b) * c), `Multiply ${b} into the bracket before you add the ${a}.`], [lin(b, a + b * c), `Now multiply by ${k}.`], [lin(k * b, k * (a + c)), `Multiply both terms of the round brackets by ${b}.`]]), [[`${k}[${a} + ${b}x ${pm(b * c)}]`, 'inside brackets first'], [`${k}[${lin(b, a + b * c)}]`, 'collect like terms inside'], [R]], [2, 3].every((x) => k * (a + b * (x + c)) === k * b * x + k * (a + b * c)))
  },
  'A fraction outside': (rng) => {
    const [p, d] = rng.pick([[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5]]), a = nz(rng, -4, 5), b = nz(rng, -5, 5), R = lin(p * a, p * b)
    return Qn(say('Expand:', `{${p}|${d}}(${lin(d * a, d * b)})`), ask(rng, 'Expanded:', R, [[lin(p * a, d * b), 'Multiply BOTH terms by the fraction.'], [lin(p * d * a, p * d * b), `Divide by ${d} as well.`], [lin(p * a, -p * b), 'Check the sign.'], [lin(a * (p + 1), b * p), `Take {${p}|${d}} of each coefficient.`]]), [[`{${p}|${d}}(${mono(d * a, 'x', 1)}) + {${p}|${d}}(${nm(d * b)})`, 'multiply every term'], [R]], near((p / d) * (d * a * 2 + d * b), p * a * 2 + p * b))
  },
  'Perimeter and area of a rectangle': (rng) => {
    const k = rng.int(2, 6), a = rng.int(1, 4), b = rng.int(1, 9), P = lin(2 * a + 2 * k, 2 * b), A = poly([k * a, k * b, 0])
    return Qn('The figure is a rectangle.', [
      ask(rng, 'Write a simplified expression for the perimeter.', P, [[lin(a + k, b), 'Add all four sides.'], [A, 'That is the area.'], [lin(2 * a + 2 * k, b), 'There are two of each side.']]),
      ask(rng, 'Write an expanded expression for the area.', A, [[lin(k * a, k * b), 'x × x = x².'], [poly([k * a, b, 0]), 'Multiply both terms.'], [P, 'That is the perimeter.']]),
    ], [[`P = 2(${k}x) + 2(${lin(a, b)}) = ${P}`, 'add the sides'], [`A = ${k}x(${lin(a, b)}) = ${A}`, 'length × width']], 2 * (k * 3 + a * 3 + b) === (2 * a + 2 * k) * 3 + 2 * b, box(lin(a, b), `${k}x`))
  },
})

/* =================== 4.1–4.3 Equations =================== */
type L = [string, string?][]
const root = (rng: Rng, eq: string, x: number, wrong: [number, string][], lines: L, ok: boolean) =>
  Qn(say('Solve:', eq), askNum(rng, 'x =', x, wrong, undefined, () => x + nz(rng, -5, 5)), [...lines, [`x = ${nm(x)}`]], ok && Number.isInteger(x))
export const simpleEquations = lesson('eqone9', 'One- and two-step equations', 'Simple equations', {
  'One step': (rng) => {
    const x = nz(rng, -12, 12), a = rng.int(2, 9), f = rng.int(0, 2), b = nz(rng, -12, 12)
    if (f === 0) return root(rng, `x ${pm(b)} = ${nm(x + b)}`, x, [[x + 2 * b, `Do the opposite of ${pm(b)}.`], [-x, 'Check the sign.']], [[`x = ${nm(x + b)} ${pm(-b)}`, 'do the opposite on both sides']], true)
    if (f === 1) return root(rng, `${nm(-a)}x = ${nm(-a * x)}`, x, [[-x, 'A negative divided by a negative is positive.'], [-a * x + a, 'Divide; don’t add.']], [[`x = {${nm(-a * x)}|${nm(-a)}}`, `divide both sides by ${nm(-a)}`]], true)
    return root(rng, `{x|${a}} = ${nm(x)}`, a * x, [[x / a, `Multiply to undo dividing by ${a}.`], [x + a, 'Multiply; don’t add.']], [[`x = ${par(x)} × ${a}`, `multiply both sides by ${a}`]], true)
  },
  'Two steps': (rng) => {
    const x = nz(rng, -9, 9), a = nz(rng, -9, 9, [1, -1]), b = nz(rng, -15, 15), c = a * x + b
    return root(rng, `${lin(a, b)} = ${nm(c)}`, x, [[(c + b) / a, `Do the opposite of ${pm(b)}.`], [-x, 'Check the sign when you divide.'], [c - b - a, `Divide by ${nm(a)}; don’t subtract.`]], [[`${lin(a, 0)} = ${nm(c - b)}`, `${b < 0 ? 'add' : 'subtract'} ${Math.abs(b)} on both sides`]], a * x + b === c)
  },
  'A variable over a number': (rng) => {
    const k = rng.int(2, 8), t = nz(rng, -6, 7), b = nz(rng, -9, 9), x = k * t
    return root(rng, `{x|${k}} ${pm(b)} = ${nm(t + b)}`, x, [[(t + b) * k - b, `${b < 0 ? 'Add' : 'Subtract'} ${Math.abs(b)} before you multiply.`], [t, `Now multiply by ${k}.`], [(t + 2 * b) * k, `Do the opposite of ${pm(b)}.`]], [[`{x|${k}} = ${nm(t)}`, `${b < 0 ? 'add' : 'subtract'} ${Math.abs(b)} on both sides`]], x / k + b === t + b)
  },
  'The variable on the right': (rng) => {
    const x = nz(rng, -9, 9), a = rng.int(2, 8), b = rng.int(2, 15), c = b - a * x
    return root(rng, `${nm(c)} = ${b} − ${a}x`, x, [[-x, `The coefficient of x is −${a}.`], [(c + b) / a, `${b} is added, so subtract it.`], [c - b + a, 'Divide by the coefficient of x.']], [[`${nm(c - b)} = −${a}x`, `subtract ${b} on both sides`]], b - a * x === c)
  },
})
export const multiStep = lesson('eqmulti9', 'Multi-step equations', 'Multi-step equations', {
  'Collect like terms first': (rng) => {
    const x = nz(rng, -8, 8), a = nz(rng, -7, 9), b = nz(rng, -9, 9), c = nz(rng, -7, 9, [-a]), d = nz(rng, -9, 9), r = (a + c) * x + b + d
    return root(rng, `${terms([a, 'x'], [b, ''], [c, 'x'], [d, ''])} = ${nm(r)}`, x, [[(r - b + d) / (a + c), 'Keep the sign in front of each number.'], [-x, 'Check the signs.'], [(r - b - d) / (a - c || 1), 'Keep the sign in front of each x-term.']], [[`${lin(a + c, b + d)} = ${nm(r)}`, 'collect like terms'], [`${lin(a + c, 0)} = ${nm(r - b - d)}`, 'get the x-term alone']], a * x + b + c * x + d === r)
  },
  'Variables on both sides': (rng) => {
    const x = nz(rng, -9, 9), a = nz(rng, -6, 9), c = nz(rng, -6, 9, [a]), b = nz(rng, -12, 12), d = (a - c) * x + b
    return root(rng, `${lin(a, b)} = ${lin(c, d)}`, x, [[(d - b) / (a + c || 1), 'Do the opposite to move the x-term.'], [(d + b) / (a - c), 'Do the opposite to move the number.'], [-x, 'Check the signs.']], [[`${lin(a - c, 0)} = ${nm(d - b)}`, 'x-terms on one side, numbers on the other']], a * x + b === c * x + d)
  },
  'Brackets on both sides': (rng) => {
    const [x, a, b, c, d] = draw(() => { const x = nz(rng, -8, 8), a = rng.int(2, 6), b = nz(rng, -7, 7), c = nz(rng, -5, 6); return [x, a, b, c, (a * (x + b)) / c - x] }, ([, a, , c, d]) => a !== c && Math.abs(c) > 1 && Number.isInteger(d) && d !== 0 && Math.abs(d) < 13)
    return root(rng, `${a}(${lin(1, b)}) = ${nm(c)}(${lin(1, d)})`, x, [[(d - b) / (a - c), 'Multiply both terms in each bracket.'], [(c * d + a * b) / (a - c), 'Do the opposite to move the number.'], [-x, 'Check the signs.']], [[`${lin(a, a * b)} = ${lin(c, c * d)}`, 'expand both sides'], [`${lin(a - c, 0)} = ${nm(c * d - a * b)}`, 'x-terms on one side, numbers on the other']], a * (x + b) === c * (x + d))
  },
  'Brackets and extra terms': (rng) => {
    const x = nz(rng, -7, 7), a = rng.int(2, 5), b = nz(rng, -6, 6), c = rng.int(2, 5), e = nz(rng, -6, 6), k = a - c
    if (!k) return null
    const r = a * (x + b) - c * (x + e)
    return root(rng, `${a}(${lin(1, b)}) − ${c}(${lin(1, e)}) = ${nm(r)}`, x, [[(r - a * b - c * e) / k, `−${c} multiplies both terms in the second bracket.`], [-x, 'Check the signs.'], [(r - b + e) / k, 'Multiply both terms in each bracket.']], [[`${terms([a, 'x'], [a * b, ''], [-c, 'x'], [-c * e, ''])} = ${nm(r)}`, 'expand'], [`${lin(k, a * b - c * e)} = ${nm(r)}`, 'collect like terms'], [`${lin(k, 0)} = ${nm(r - a * b + c * e)}`, 'get the x-term alone']], true)
  },
  'Two shapes with equal perimeters': (rng) => {
    const [a, b, x] = draw(() => { const a = rng.int(5, 14), b = rng.int(1, 6); return [a, b, 3 * a - 4 * b] }, ([, , x]) => x > 1 && x < 30), P = 3 * (x + a)
    return Qn('The triangle has three equal sides and the other shape is a square. Their perimeters are equal.', [
      askNum(rng, 'Find x.', x, [[a - b, 'The shapes have different numbers of sides: 3 and 4.'], [3 * a - b, 'Multiply both terms by the number of sides.'], [3 * a + 4 * b, 'Do the opposite to move the number.']]),
      askNum(rng, 'Find the perimeter of each shape.', P, [[x + a, 'That is one side of the triangle.'], [4 * (x + a), 'The triangle has 3 sides.'], [x + b, 'That is one side of the square.']]),
    ], [[`3(x + ${a}) = 4(x + ${b})`, 'equal perimeters'], [`3x + ${3 * a} = 4x + ${4 * b}`, 'expand'], [`x = ${x}`, 'collect x on one side'], [`3(${x} + ${a}) = ${P} and 4(${x} + ${b}) = ${4 * (x + b)}`, 'check: the same']], P === 4 * (x + b),
    <Fig pts={[[0, 0], [2.7, 0], [0, 1]]} pad={30}>{(s) => { const T = ([[0, 0], [1.15, 0], [0.575, 1]] as Pt[]).map(s), S = ([[1.85, 0], [2.75, 0], [2.75, 0.9], [1.85, 0.9]] as Pt[]).map(s); return <><Poly at={T} /><Poly at={S} />{[0, 1, 2].map((i) => <Tick key={i} a={T[i]} b={T[(i + 1) % 3]} />)}{[0, 1, 2, 3].map((i) => <Tick key={i} a={S[i]} b={S[(i + 1) % 4]} />)}<Side a={T[0]} b={T[1]} from={T[2]} s={`x + ${a}`} /><Side a={S[0]} b={S[1]} from={S[2]} s={`x + ${b}`} /></> }}</Fig>)
  },
  'Angles in a triangle': (rng) => {
    const [x, a, b, c, p] = draw(() => { const a = rng.int(1, 4), b = rng.int(1, 4), c = rng.int(1, 3), x = rng.int(12, 30); return [x, a, b, c, 180 - (a + b + c) * x] }, ([x, a, b, , p]) => p !== 0 && Math.abs(p) < 60 && b * x + p > 25 && b * x + p < 110 && a * x > 25 && a * x < 110 && x * 3 > 60), A = [a * x, b * x + p, c * x]
    if (A.some((v) => v < 36 || v > 105)) return null
    const big = Math.max(...A)
    return Qn('Use the angles in the triangle.', [
      askNum(rng, 'Find x.', x, [[(360 - p) / (a + b + c), 'The angles of a triangle add to 180°.'], [(180 + p) / (a + b + c), 'Do the opposite to move the number.'], [180 / (a + b + c), 'Include the number in the expression.']], (v) => nm(v, 1)),
      askNum(rng, 'Find the largest angle.', big, [[A.find((v) => v !== big)!, 'Work out all three, then compare.'], [180 - big, 'That is the other two together.'], [x, 'That is x, not the angle.']], (v) => `${nm(v, 1)}°`),
    ], [[`${mono(a, 'x', 1)} + (${lin(b, p)}) + ${mono(c, 'x', 1)} = 180`, 'the angles add to 180°'], [`${a + b + c}x = ${180 - p}`, 'collect like terms'], [`x = ${x}`], [`${A.map((v) => `${v}°`).join(', ')}`, 'the three angles']], A[0] + A[1] + A[2] === 180,
    <Tri A={A[0]} B={A[1]} C={A[2]} a={mono(a, 'x', 1)} b={lin(b, p)} c={mono(c, 'x', 1)} />)
  },
})
export const fractionEquations = lesson('eqfrac9', 'Equations with fractions', 'Equations with fractions', {
  'A fraction times a bracket': (rng) => {
    const [p, d] = rng.pick([[1, 2], [1, 3], [1, 4], [2, 3], [3, 4], [2, 5], [3, 5], [5, 2]]), t = nz(rng, -5, 6), a = nz(rng, -9, 9), x = d * t - a, c = p * t
    return root(rng, `{${p}|${d}}(${lin(1, a)}) = ${nm(c)}`, x, [[c * d - a * p, 'Multiply both sides by the denominator first.'], [d * t + a, `Do the opposite of ${pm(a)}.`], [c * d - a, `Divide by ${p} too.`]], [[p === 1 ? `${lin(1, a)} = ${nm(c * d)}` : `${p}(${lin(1, a)}) = ${nm(c * d)}`, `multiply both sides by ${d}`], ...(p > 1 ? [[`${lin(1, a)} = ${nm(d * t)}`, `divide both sides by ${p}`] as [string, string]] : [])], near((p / d) * (x + a), c))
  },
  'A fraction and a number': (rng) => {
    const [p, d] = rng.pick([[2, 3], [3, 4], [2, 5], [3, 5], [5, 6], [4, 7]]), t = nz(rng, -4, 5), b = nz(rng, -9, 9), x = d * t, c = p * t + b
    return root(rng, `{${p}x|${d}} ${pm(b)} = ${nm(c)}`, x, [[((c + b) * d) / p, `Do the opposite of ${pm(b)}.`], [p * t * d, `Divide by ${p} too.`], [(c * d - b) / p, `Move the ${Math.abs(b)} first, or multiply it by ${d} too.`]], [[`{${p}x|${d}} = ${nm(p * t)}`, `${b < 0 ? 'add' : 'subtract'} ${Math.abs(b)} on both sides`], [`${p}x = ${nm(p * t * d)}`, `multiply both sides by ${d}`]], near((p * x) / d + b, c))
  },
  'Fraction equals fraction': (rng) => {
    const [x, a, p, b, d] = draw(() => { const x = nz(rng, -9, 12), a = nz(rng, -7, 7), p = rng.int(2, 6), d = rng.int(2, 6); return [x, a, p, (d * (x + a)) / p - x, d] }, ([x, a, p, b, d]) => p !== d && Number.isInteger(b) && b !== 0 && Math.abs(b) < 15 && x + a !== 0)
    return root(rng, `{${lin(1, a)}|${p}} = {${lin(1, b)}|${d}}`, x, [[(b - a) / (d - p), 'Multiply both terms on each side.'], [-x, 'Check the signs.'], [(p * b + d * a) / (d - p), 'Do the opposite to move the number.']], [[`${d}(${lin(1, a)}) = ${p}(${lin(1, b)})`, `multiply both sides by ${p} and by ${d}`], [`${lin(d, d * a)} = ${lin(p, p * b)}`, 'expand'], [`${lin(d - p, 0)} = ${nm(p * b - d * a)}`, 'x-terms on one side']], near((x + a) / p, (x + b) / d))
  },
  'Fraction equals fraction, with coefficients': (rng) => {
    const [x, a, b, p, c, e, d] = draw(() => { const x = nz(rng, -7, 8), a = rng.int(2, 5), b = nz(rng, -9, 9), p = rng.int(2, 5), c = rng.int(1, 4), d = rng.int(2, 5); return [x, a, b, p, c, (d * (a * x + b)) / p - c * x, d] }, ([x, a, b, p, c, e, d]) => p !== d && a * d !== c * p && Number.isInteger(e) && e !== 0 && Math.abs(e) < 20 && a * x + b !== 0)
    return root(rng, `{${lin(a, b)}|${p}} = {${lin(c, e)}|${d}}`, x, [[(e - b) / (a * d - c * p), 'Multiply both terms on each side.'], [-x, 'Check the signs.'], [(p * e + d * b) / (a * d - c * p), 'Do the opposite to move the number.']], [[`${d}(${lin(a, b)}) = ${p}(${lin(c, e)})`, `multiply both sides by ${p} and by ${d}`], [`${lin(a * d, b * d)} = ${lin(c * p, e * p)}`, 'expand'], [`${lin(a * d - c * p, 0)} = ${nm(p * e - d * b)}`, 'x-terms on one side']], near((a * x + b) / p, (c * x + e) / d))
  },
  'Add two fractions': (rng) => {
    const [p, d] = rng.pick([[2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [3, 2], [5, 2]]), t = nz(rng, -3, 4), a = rng.int(-6, 6), x = p * d * t - a, c = (d + p) * t
    // (x + a)/p + (x + a)/d would be too special: use x/p + (x + b)/d
    const b = d * rng.int(-3, 3), X = p * d * t, r = c + b / d
    if (!b) return root(rng, `{x|${p}} + {x|${d}} = ${nm(c)}`, X, [[c * (p + d), 'Don’t add the denominators.'], [c, 'Clear the fractions first.'], [c * p * d, `Then divide by ${p + d}.`]], [[`${d}x + ${p}x = ${nm(c * p * d)}`, `multiply every term by ${p * d}`], [`${p + d}x = ${nm(c * p * d)}`, 'collect like terms']], near(X / p + X / d, c) && x + a === X)
    return root(rng, `{x|${p}} + {${lin(1, b)}|${d}} = ${nm(r)}`, X, [[(r * p * d + b * p) / (p + d), 'Do the opposite to move the number.'], [(r - b) / (p + d), `Multiply every term by ${p * d}, on both sides.`], [r * (p + d) - b, 'Don’t add the denominators.']], [[`${d}x + ${p}(${lin(1, b)}) = ${nm(r * p * d)}`, `multiply every term by ${p * d}`], [`${lin(p + d, p * b)} = ${nm(r * p * d)}`, 'expand and collect like terms'], [`${p + d}x = ${nm(r * p * d - p * b)}`]], near(X / p + (X + b) / d, r))
  },
  'Find the mistake': (rng) => {
    const p = rng.int(2, 6), a = rng.int(2, 9), t = nz(rng, -4, 6), k = rng.pick([2, 3, 5]), x = p * t, bad = rng.int(1, 3), who = rng.pick(NAMES), c = k * t + a
    if (p === k) return null
    const l1 = bad === 1 ? c + a : c - a, l2 = bad === 2 ? l1 + p : l1 * p, l3 = bad === 3 ? l2 - k : l2 / k
    if ((bad === 2 && l1 + p === l1 * p) || (bad === 3 && l2 - k === l2 / k)) return null
    const why = [`subtract ${a} on both sides; ${who} added it`, `multiply both sides by ${p}; ${who} added ${p}`, `divide both sides by ${k}; ${who} subtracted ${k}`][bad - 1]
    return Qn(<>{who} solved this equation.{([['', `{${k}x|${p}} + ${a} = ${nm(c)}`], ['Line 1:', `{${k}x|${p}} = ${nm(l1)}`], ['Line 2:', `${k}x = ${nm(l2)}`], ['Line 3:', `x = ${nm(l3)}`]] as const).map(([l, e]) => <span key={l} className="math block text-xl leading-loose">{l} {tx(e)}</span>)}</>, [
      ask(rng, 'In which line is the first mistake?', `Line ${bad}`, [1, 2, 3].filter((i) => i !== bad).map((i) => [`Line ${i}`, 'Do the opposite operation, one line at a time.'])),
      askNum(rng, 'What is the correct value of x?', x, [[l3, 'That is the answer with the mistake in it.'], [(c * p - a) / k, `Subtract ${a} first.`], [k * t * p, `Now divide by ${k}.`]]),
    ], [[`{${k}x|${p}} = ${nm(c)} − ${a} = ${nm(c - a)}`, bad === 1 ? why : undefined], [`${k}x = ${par(c - a)} × ${p} = ${nm(k * x)}`, bad === 2 ? why : undefined], [`x = ${nm(x)}`, bad === 3 ? why : undefined]], (k * x) / p + a === c)
  },
})

/* =================== 4.4 Formulas =================== */
export const formulas = lesson('formula9', 'Use & rearrange formulas', 'Modelling with formulas', {
  'Rearrange for a letter': (rng) => {
    const it = rng.pick([
      ['I = Prt', 'r', 'r = {I|Pt}', 'r = I − Pt', 'r = {Pt|I}', 'r = IPt', 'divide both sides by Pt', 'P and t'], ['v = u + at', 'a', 'a = {v − u|t}', 'a = {v|t} − u', 'a = {v + u|t}', 'a = t(v − u)', 'subtract u, then divide by t', 'P'],
      ['A = {bh|2}', 'h', 'h = {2A|b}', 'h = {A|2b}', 'h = 2A − b', 'h = {b|2A}', 'multiply by 2, then divide by b', ''], ['PV = nRT', 'T', 'T = {PV|nR}', 'T = PV − nR', 'T = {nR|PV}', 'T = PVnR', 'divide both sides by nR', ''],
      ['y = mx + b', 'm', 'm = {y − b|x}', 'm = {y|x} − b', 'm = {y + b|x}', 'm = x(y − b)', 'subtract b, then divide by x', ''], ['P = a + b + c', 'c', 'c = P − a − b', 'c = P + a + b', 'c = P − a + b', 'c = {P|a + b}', 'subtract a and b', ''],
      ['A = {(a + b)h|2}', 'h', 'h = {2A|a + b}', 'h = {A|2(a + b)}', 'h = 2A − a − b', 'h = {a + b|2A}', 'multiply by 2, then divide by a + b', ''], ['d = vt + {1|2}at²', 'v', 'v = {d − {1|2}at²|t}', 'v = {d|t} − {1|2}at²', 'v = {d + {1|2}at²|t}', 'v = t(d − {1|2}at²)', 'subtract the last term, then divide by t', ''],
      ['V = πr²h', 'h', 'h = {V|πr²}', 'h = V − πr²', 'h = {πr²|V}', 'h = Vπr²', 'divide both sides by πr²', ''], ['3x + y = 12', 'y', 'y = 12 − 3x', 'y = 12 + 3x', 'y = 4 − x', 'y = 3x − 12', 'subtract 3x', ''],
    ])
    return Qn(say(`Rearrange to solve for ${it[1]}:`, it[0]), ask(rng, `${it[1]} =`, it[2], [[it[3], 'Do the opposite operation to EVERYTHING on the other side.'], [it[4], 'Check which operation undoes each step.'], [it[5], 'Do the opposite operation.']]), [[it[2], it[6]], ['do the opposite operations, in reverse order', 'the same steps as solving an equation']], true)
  },
  'Substitute, then solve': (rng) => {
    const f = rng.int(0, 4), a = rng.int(3, 12), b = rng.int(3, 12), c = rng.int(2, 9)
    const it = [
      { p: `A rectangle has perimeter ${2 * (a + b)} cm and length ${a} cm. Use P = 2l + 2w to find its width.`, v: b, u: 'cm', w: [2 * (a + b) - a, a + b], l: [`${2 * (a + b)} = 2(${a}) + 2w`, `${2 * b} = 2w`] },
      { p: `A triangle has area ${a * b} m² and base ${2 * a} m. Use the area formula to find its height.`, v: b, u: 'm', w: [b / 2, 2 * b], l: [`${a * b} = {${2 * a} × h|2}`, `${a * b} = ${a}h`] },
      { p: `A cyclist rides ${a * c} km at ${a} km/h. Use d = vt to find the time.`, v: c, u: 'h', w: [a * a * c, a * c - a], l: [`${a * c} = ${a}t`, `t = {${a * c}|${a}}`] },
      { p: `A box has volume ${a * b * c} cm³, length ${a} cm and width ${b} cm. Use V = lwh to find its height.`, v: c, u: 'cm', w: [a * b * c - a * b, b * c], l: [`${a * b * c} = ${a} × ${b} × h`, `${a * b * c} = ${a * b}h`] },
      { p: `You earn $${a * b * c} simple interest on $${100 * a} at ${b}% per year. Use I = Prt to find the number of years.`, v: c, u: 'years', w: [c / 100, b * c], l: [`${a * b * c} = ${100 * a} × ${nm(b / 100)} × t`, `${a * b * c} = ${nm(a * b)}t`] },
    ][f]
    return Qn(it.p, askNum(rng, 'Answer:', it.v, [[it.w[0], 'Divide by everything that multiplies the letter.'], [it.w[1], 'Put the numbers in the formula, then solve like any equation.'], [it.v + 1, 'Check the division.']], (x) => `${nm(x)} ${it.u}`), [[it.l[0], 'substitute what you know'], [it.l[1], 'simplify'], [`${it.v} ${it.u}`]], [2 * (a + it.v) === 2 * (a + b), (2 * a * it.v) / 2 === a * b, a * it.v === a * c, a * b * it.v === a * b * c, near(100 * a * (b / 100) * it.v, a * b * c)][f])
  },
  'A cost formula, both ways': (rng) => {
    const [what, unit, v] = rng.pick([['A hall', 'guests', 'n'], ['A bus company', 'kilometres', 'k'], ['A T-shirt printer', 'shirts', 's'], ['A skating rink', 'hours', 'h']]), f = 25 * rng.int(4, 24), r = rng.int(6, 45), n = rng.int(4, 40), m = rng.int(5, 60)
    return Qn(<>{what} charges C = {f} + {r}{v}, where C is the cost in dollars and {v} is the number of {unit}.</>, [
      askNum(rng, `Find the cost for ${n} ${unit}.`, f + r * n, [[(f + r) * n, `Only ${r} is multiplied by ${n}.`], [r * n, 'Add the fixed cost.'], [f + r + n, 'Multiply first.']], cash),
      ask(rng, `Rearrange the formula to solve for ${v}.`, `${v} = {C − ${f}|${r}}`, [[`${v} = {C|${r}} − ${f}`, `Subtract ${f} before you divide.`], [`${v} = {C + ${f}|${r}}`, `Subtract ${f}.`], [`${v} = ${r}(C − ${f})`, `Divide by ${r}.`]]),
      askNum(rng, `How many ${unit} cost ${cash(f + r * m)}?`, m, [[(f + r * m) / r, `Subtract the ${cash(f)} first.`], [m + 1, 'Check the division.'], [(f + r * m) / (f + r), 'The fixed cost is only paid once.']], (x) => nm(x, 1)),
    ], [[`C = ${f} + ${r}(${n}) = ${cash(f + r * n)}`, 'substitute'], [`C − ${f} = ${r}${v}, so ${v} = {C − ${f}|${r}}`, 'subtract, then divide'], [`${v} = {${f + r * m} − ${f}|${r}} = ${m}`]], (f + r * m - f) / r === m)
  },
  'Change units both ways': (rng) => {
    const [A, B, k, a, b] = rng.pick([['inches', 'centimetres', 2.54, 'i', 'c'], ['kilograms', 'pounds', 2.2, 'k', 'p'], ['miles', 'kilometres', 1.61, 'm', 'k'], ['feet', 'centimetres', 30.48, 'f', 'c']] as [string, string, number, string, string][]), n = rng.int(3, 40), t = Math.round(k * rng.int(5, 40))
    return Qn(<>The formula {b} = {k}{a} changes {A} into {B}.</>, [
      askNum(rng, `Change ${n} ${A} into ${B}, to one decimal place.`, k * n, [[n / k, 'Substitute for the letter on the right.'], [k + n, 'The number multiplies the letter.'], [k * n * 10, 'Check the decimal point.']], (x) => nm(x, 1)),
      askNum(rng, `Rearrange the formula, then change ${t} ${B} into ${A}, to one decimal place.`, t / k, [[t * k, `Divide by ${k} to go back.`], [t - k, 'Undo multiplying by dividing.'], [t / k / 10, 'Check the decimal point.']], (x) => nm(x, 1)),
    ], [[`${b} = ${k}(${n}) ≈ ${nm(k * n, 1)}`], [`${a} = {${b}|${k}}`, `divide both sides by ${k}`], [`${a} = {${t}|${k}} ≈ ${nm(t / k, 1)}`]], near((t / k) * k, t))
  },
  'Area of a square from its perimeter': (rng) => {
    const s = rng.int(3, 15), P = 4 * s, k = rng.int(2, 4)
    return Qn(<>The area of a square with perimeter P is{say('', 'A = {P²|16}', '.')}</>, [
      askNum(rng, `Find the area when the perimeter is ${P} cm.`, s * s, [[P * P, 'Divide by 16.'], [(2 * P) / 16, 'P² means P × P.'], [P / 4, 'That is the side length.']], (x) => `${nm(x, 1)} cm²`),
      askNum(rng, `A second square has ${k} times the perimeter. How many times as big is its area?`, k * k, [[k, 'Work out the second area and compare.'], [2 * k, 'The perimeter is squared.'], [4 * k, 'Compare the two areas.']], (x) => `${nm(x)} times`, () => k * k + rng.int(1, 5)),
    ], [[`A = {${P}²|16} = ${s * s} cm²`], [`A = {${k * P}²|16} = ${k * k * s * s} cm²`, 'the second square'], [`{${k * k * s * s}|${s * s}} = ${k * k}`, 'compare']], (P * P) / 16 === s * s)
  },
})

/* =================== 4.5 Words to equations =================== */
export const wordsToAlgebra = lesson('words9', 'Words to algebra', 'Words to algebra', {
  'Phrase to expression': (rng) => {
    const a = rng.int(2, 9), b = rng.int(2, 12), v = rng.pick(['n', 'x'])
    const it = rng.pick([
      [`${b} less than ${a} times a number`, `${a}${v} − ${b}`, `${b} − ${a}${v}`, `${a}(${v} − ${b})`, `${a}${v} + ${b}`], [`${a} times the sum of a number and ${b}`, `${a}(${v} + ${b})`, `${a}${v} + ${b}`, `${v} + ${a * b}`, `${a}(${v} − ${b})`],
      [`half of a number, increased by ${b}`, `{${v}|2} + ${b}`, `{${v} + ${b}|2}`, `2${v} + ${b}`, `{${v}|2} − ${b}`], [`a number decreased by ${b}, then divided by ${a}`, `{${v} − ${b}|${a}}`, `{${v}|${a}} − ${b}`, `{${b} − ${v}|${a}}`, `${a}(${v} − ${b})`],
      [`${b} more than triple a number`, `3${v} + ${b}`, `3(${v} + ${b})`, `{${v}|3} + ${b}`, `${b}${v} + 3`], [`${b} decreased by ${a} times a number`, `${b} − ${a}${v}`, `${a}${v} − ${b}`, `${b - a || 1}${v}`, `${b}${v} − ${a}`],
    ])
    return Qn(<>Write as an algebraic expression, using {v} for the number: {it[0]}.</>, ask(rng, 'Expression:', it[1], it.slice(2).map((w): [string, string] => [w, 'Read it one piece at a time: what happens to the number first?'])), [[it[1], 'one piece at a time']], new Set(it.slice(1)).size >= 3)
  },
  'Sentence to equation': (rng) => {
    const a = rng.int(2, 9), b = rng.int(2, 12), n = rng.int(b + 1, b + 14), f = rng.int(0, 2)
    const [s, r, w1, w2, w3] = [
      [`${a} times a number, increased by ${b}, is ${a * n + b}`, `${a}n + ${b} = ${a * n + b}`, `${a}(n + ${b}) = ${a * n + b}`, `${b}n + ${a} = ${a * n + b}`, `${a}n − ${b} = ${a * n + b}`],
      [`${b} less than a number is ${n - b}`, `n − ${b} = ${n - b}`, `${b} − n = ${n - b}`, `n + ${b} = ${n - b}`, `n − ${n - b} = ${b + 1}`],
      [`A number and its double add to ${3 * n}`, `n + 2n = ${3 * n}`, `n + 2 = ${3 * n}`, `2n = ${3 * n}`, `n × 2n = ${3 * n}`],
    ][f]
    return Qn(<>Write an equation, using n for the number: {s}. Then find the number.</>, [
      ask(rng, 'The equation:', r, [[w1, 'Check what is multiplied.'], [w2, 'Match each number to its word.'], [w3, 'Check the operation.']]),
      askNum(rng, 'The number:', n, [[n + 1, 'Check it in the sentence.'], [n - b, 'Undo each operation.'], [a * n, 'Divide at the end.']]),
    ], [[r], [`n = ${n}`, 'solve']], [a * n + b - b === a * n, n - b > 0, n + 2 * n === 3 * n][f])
  },
  'Story to equation': (rng) => {
    const [what, fee, per] = rng.pick([['A gym', 'to join', 'month'], ['A bike rental', 'for the helmet and lock', 'hour'], ['A music lesson plan', 'for the books', 'lesson'], ['A tutor', 'for materials', 'session']]), a = 5 * rng.int(2, 12), r = rng.int(6, 40), n = rng.int(3, 14), T = a + r * n
    return Qn(<>{what} costs ${a} {fee}, plus ${r} per {per}. The total is ${T}.</>, [
      ask(rng, `Write an equation for the number of ${per}s, n.`, `${a} + ${r}n = ${T}`, [[`${r} + ${a}n = ${T}`, `The $${a} is paid once.`], [`${a + r}n = ${T}`, `The $${a} is paid once.`], [`${a}n + ${r}n = ${T}`, `Only the price per ${per} is multiplied.`]]),
      askNum(rng, `How many ${per}s is it?`, n, [[T / r, `Take away the $${a} first.`], [n + 1, 'Check it in the equation.'], [T / (a + r), `The $${a} is paid once.`]], (x) => nm(x, 1)),
    ], [[`${a} + ${r}n = ${T}`, 'fixed part + rate × number'], [`${r}n = ${T - a}`, `subtract ${a}`], [`n = ${n}`, `divide by ${r}`]], a + r * n === T)
  },
})

/** a word problem: write the equation, then answer */
const wp = (rng: Rng, prompt: string, eqAsk: string, eq: string, bad: [string, string][], q2: PStep, lines: L, ok: boolean, pic?: React.ReactNode): Problem => Qn(prompt, [ask(rng, eqAsk, eq, bad), q2], [[eq, 'the equation'], ...lines], ok, pic)
export const wordProblems = lesson('wordp9', 'Word problems with one variable', 'Word problems', {
  'Two people compared': (rng) => {
    const [A, B] = people(rng, 2), d = rng.int(2, 9), x = rng.int(8, 30), T = 2 * x + d, [verb, u] = rng.pick([['is', 'years older than'], ['scored', 'more points than'], ['read', 'more books than']]), what = verb === 'is' ? 'Their ages add to' : verb === 'scored' ? 'Together they scored' : 'Together they read'
    return wp(rng, `${A} ${verb} ${d} ${u} ${B}. ${what} ${T}.`, `Write an equation. Let x stand for ${B}.`, `x + (x + ${d}) = ${T}`, [[`x + ${d}x = ${T}`, `“${d} more” means + ${d}.`], [`x + ${d} = ${T}`, 'Add both people.'], [`x + (x − ${d}) = ${T}`, `${A} has more, not less.`]],
      ask(rng, 'Find the number for each person.', `${B}: ${x}, ${A}: ${x + d}`, [[`${B}: ${x + d}, ${A}: ${x}`, `${A} has more.`], [`${B}: ${T / 2}, ${A}: ${T / 2 + d}`, 'Check that they add to the total.'], [`${B}: ${x + 1}, ${A}: ${x + d + 1}`, 'Check that they add to the total.']]), [[`2x + ${d} = ${T}`, 'collect like terms'], [`x = ${x}`], [`${B}: ${x}, ${A}: ${x + d}`]], x + x + d === T)
  },
  'Three people': (rng) => {
    const [A, B, C] = people(rng, 3), d = rng.int(3, 12), k = rng.int(2, 3), x = rng.int(6, 25), T = x + k * x + x + d
    return wp(rng, `In a basketball season, ${B} scored ${k === 2 ? 'twice' : 'three times'} as many points as ${A}, and ${C} scored ${d} more than ${A}. Together they scored ${T} points.`, `Write an equation. Let x be ${A}’s points.`, `x + ${k}x + (x + ${d}) = ${T}`, [[`x + ${k}x + ${d} = ${T}`, `${C} has ${A}’s points plus ${d}.`], [`x + (x + ${k}) + (x + ${d}) = ${T}`, `“${k} times” means multiply.`], [`x + ${k}x + ${d}x = ${T}`, `“${d} more” means + ${d}.`]],
      ask(rng, 'How many points did each person score?', `${A}: ${x}, ${B}: ${k * x}, ${C}: ${x + d}`, [[`${A}: ${x + d}, ${B}: ${k * x}, ${C}: ${x}`, 'Match each amount to its person.'], [`${A}: ${x}, ${B}: ${x + k}, ${C}: ${x + d}`, `“${k} times” means multiply.`], [`${A}: ${x + 1}, ${B}: ${k * x + k}, ${C}: ${x + d + 1}`, 'Check the total.']]), [[`${k + 2}x + ${d} = ${T}`, 'collect like terms'], [`x = ${x}`], [`${A}: ${x}, ${B}: ${k * x}, ${C}: ${x + d}`]], (T - d) / (k + 2) === x)
  },
  'Numbers in a row': (rng) => {
    const f = rng.int(0, 2), st = f === 0 ? 1 : 2, x = f === 0 ? rng.int(5, 60) : 2 * rng.int(3, 30) + (f === 2 ? 1 : 0), k = [x, x + st, x + 2 * st], T = k[0] + k[1] + k[2], name = ['consecutive integers', 'consecutive even integers', 'consecutive odd integers'][f]
    return wp(rng, `The sum of three ${name} is ${T}.`, 'Write an equation. Let x be the smallest number.', `x + (x + ${st}) + (x + ${2 * st}) = ${T}`, [[f ? `x + (x + 1) + (x + 2) = ${T}` : `x + (x + 2) + (x + 4) = ${T}`, f ? 'Even (or odd) numbers in a row are 2 apart.' : 'Integers in a row are 1 apart.'], [`3x = ${T}`, 'The three numbers are different.'], [`x + ${st}x + ${2 * st + 1}x = ${T}`, 'Add to get the next number; don’t multiply.']],
      ask(rng, 'Find the three numbers.', k.join(', '), [[k.map((v) => v + st).join(', '), 'Check their sum.'], [k.map((v) => v - st).join(', '), 'Check their sum.'], [[x + 1, x + 1 + st, x + 1 + 2 * st].map((v) => v + 2).join(', '), 'Check their sum.']]), [[`3x + ${3 * st} = ${T}`, 'collect like terms'], [`x = ${x}`], [k.join(', ')]], (T - 3 * st) / 3 === x)
  },
  'Pay plus commission': (rng) => {
    const A = rng.pick(NAMES), b = 50 * rng.int(6, 14), p = rng.pick([2, 4, 5, 8, 10]), s = 100 * rng.int(8, 60), T = b + (p * s) / 100
    return wp(rng, `${A} earns $${b} a week plus ${p}% of sales. Last week ${A} earned ${cash(T)}.`, 'Write an equation. Let s be the sales in dollars.', `${b} + ${nm(p / 100)}s = ${nm(T)}`, [[`${b} + ${p}s = ${nm(T)}`, `${p}% is ${nm(p / 100)}.`], [`${nm(p / 100)}(${b} + s) = ${nm(T)}`, 'The commission is on the sales only.'], [`${b}s + ${nm(p / 100)} = ${nm(T)}`, 'The base pay doesn’t depend on sales.']],
      askNum(rng, 'Find the sales for the week.', s, [[T / (p / 100), 'Subtract the base pay first.'], [((T - b) * p) / 100, `Divide by ${nm(p / 100)}.`], [T - b, 'That is the commission.']], (x) => cash(Math.round(x))), [[`${nm(p / 100)}s = ${nm(T - b)}`, 'subtract the base pay'], [`s = ${cash(s)}`, `divide by ${nm(p / 100)}`]], near(b + (p / 100) * s, T))
  },
  'Two kinds of tickets': (rng) => {
    const a = rng.int(9, 20), c = rng.int(4, a - 2), N = rng.int(40, 200), x = rng.int(12, N - 12), T = a * x + c * (N - x)
    return wp(rng, `A play sold ${N} tickets for $${T.toLocaleString('en-CA')}. Adult tickets cost $${a} and student tickets cost $${c}.`, 'Write an equation. Let x be the number of adult tickets.', `${a}x + ${c}(${N} − x) = ${T}`, [[`${a}x + ${c}x = ${T}`, `If x are adults, ${N} − x are students.`], [`${a}x + ${c}(x − ${N}) = ${T}`, `The rest is ${N} − x.`], [`${a}(${N} − x) + ${c}x = ${T}`, 'x is the number of adult tickets.']],
      ask(rng, 'How many of each were sold?', `${x} adult, ${N - x} student`, [[`${N - x} adult, ${x} student`, 'x is the number of adult tickets.'].map(String) as [string, string], [`${x + 1} adult, ${N - x - 1} student`, 'Check the total money.'], [`${x + 5} adult, ${N - x - 5} student`, 'Check the total money.']]), [[`${a}x + ${c * N} − ${c}x = ${T}`, 'expand'], [`${a - c}x = ${T - c * N}`, 'collect like terms'], [`x = ${x}`], [`${x} adult, ${N - x} student`]], (T - c * N) / (a - c) === x)
  },
  Coins: (rng) => {
    const [n1, v1, n2, v2] = rng.pick([['quarters', 25, 'dimes', 10], ['dimes', 10, 'nickels', 5], ['quarters', 25, 'nickels', 5], ['toonies', 200, 'loonies', 100]] as [string, number, string, number][]), N = rng.int(14, 45), x = rng.int(4, N - 4), T = v1 * x + v2 * (N - x)
    return wp(rng, `A jar holds ${N} coins, all ${n1} and ${n2}. They are worth $${(T / 100).toFixed(2)}.`, `Write an equation in cents. Let x be the number of ${n1}.`, `${v1}x + ${v2}(${N} − x) = ${T}`, [[`${v1}x + ${v2}x = ${T}`, `The rest is ${N} − x.`], [`x + (${N} − x) = ${T}`, 'Multiply each number of coins by its value.'], [`${v2}x + ${v1}(${N} − x) = ${T}`, `x is the number of ${n1}.`]],
      askNum(rng, `How many ${n1} are there?`, x, [[N - x, `That is the number of ${n2}.`], [T / v1, 'Some of the money is in the other coin.'], [x + 1, 'Check the total value.']], (v) => nm(v, 0)), [[`${v1 - v2}x + ${v2 * N} = ${T}`, 'expand and collect like terms'], [`x = ${x}`]], (T - v2 * N) / (v1 - v2) === x)
  },
  'Rectangle and its perimeter': (rng) => {
    const k = rng.int(2, 3), d = rng.int(1, 9), w = rng.int(4, 20), l = k * w + d, P = 2 * (l + w)
    return wp(rng, `The length of a garden is ${d} m more than ${k === 2 ? 'twice' : 'three times'} its width. Its perimeter is ${P} m.`, 'Write an equation. Let w be the width.', `2(${k}w + ${d}) + 2w = ${P}`, [[`(${k}w + ${d}) + w = ${P}`, 'The perimeter has two lengths and two widths.'], [`2(w + ${d}) + 2w = ${P}`, `The length is ${k} times the width, plus ${d}.`], [`w(${k}w + ${d}) = ${P}`, 'That is the area.']],
      ask(rng, 'Find the width and the length.', `${w} m by ${l} m`, [[`${w + 1} m by ${k * (w + 1) + d} m`, 'Check the perimeter.'], [`${w} m by ${k * w} m`, `Add the ${d} m.`], [`${2 * w} m by ${2 * l} m`, 'Check the perimeter.']]), [[`${2 * k + 2}w + ${2 * d} = ${P}`, 'expand and collect like terms'], [`w = ${w}`], [`length: ${k}(${w}) + ${d} = ${l} m`]], (P - 2 * d) / (2 * k + 2) === w, box(`${k}w + ${d}`, 'w'))
  },
  'Cut a rope in pieces': (rng) => {
    const d = rng.int(2, 15), k = rng.int(2, 3), x = rng.int(5, 30), T = x + k * x + (k * x - d)
    if (k * x - d < 3) return null
    return wp(rng, `A ${T} cm rope is cut into three pieces. The second is ${k === 2 ? 'twice' : 'three times'} as long as the first. The third is ${d} cm shorter than the second.`, 'Write an equation. Let x be the length of the first piece.', `x + ${k}x + (${k}x − ${d}) = ${T}`, [[`x + ${k}x + (x − ${d}) = ${T}`, 'The third piece is compared to the second.'], [`x + ${k}x − ${d} = ${T}`, 'There are three pieces.'], [`x + (x + ${k}) + (x + ${k} − ${d}) = ${T}`, `“${k} times” means multiply.`]],
      ask(rng, 'Find the three lengths.', `${x} cm, ${k * x} cm, ${k * x - d} cm`, [[`${x + 1} cm, ${k * (x + 1)} cm, ${k * (x + 1) - d} cm`, 'Check the total.'], [`${x} cm, ${k * x} cm, ${k * x + d} cm`, 'The third piece is shorter.'], [`${x} cm, ${x + k} cm, ${T - 2 * x - k} cm`, 'Multiply for the second piece.']]), [[`${2 * k + 1}x − ${d} = ${T}`, 'collect like terms'], [`x = ${x}`], [`${x} cm, ${k * x} cm, ${k * x - d} cm`]], (T + d) / (2 * k + 1) === x)
  },
  'Two savings accounts': (rng) => {
    const r1 = rng.int(2, 4), r2 = r1 + rng.int(1, 3), N = 1000 * rng.int(4, 12), x = 500 * rng.int(2, N / 500 - 2), I = (r1 * x + r2 * (N - x)) / 100, A = rng.pick(NAMES)
    return wp(rng, `${A} invests ${cash(N)}: part at ${r1}% per year and the rest at ${r2}% per year. After one year the interest is ${cash(I)}.`, `Write an equation. Let x be the amount at ${r1}%.`, `${nm(r1 / 100)}x + ${nm(r2 / 100)}(${N} − x) = ${nm(I)}`, [[`${r1}x + ${r2}(${N} − x) = ${nm(I)}`, 'Write the percents as decimals.'], [`${nm(r1 / 100)}x + ${nm(r2 / 100)}x = ${nm(I)}`, `The rest is ${N} − x.`], [`${nm(r2 / 100)}x + ${nm(r1 / 100)}(${N} − x) = ${nm(I)}`, `x is the amount at ${r1}%.`]],
      ask(rng, 'How much is in each account?', `${cash(x)} at ${r1}%, ${cash(N - x)} at ${r2}%`, [[`${cash(x + 250)} at ${r1}%, ${cash(N - x - 250)} at ${r2}%`, 'Check the interest.'], [`${cash(x - 500)} at ${r1}%, ${cash(N - x + 500)} at ${r2}%`, 'Check the interest.'], [`${cash(x + 500)} at ${r1}%, ${cash(N - x - 500)} at ${r2}%`, 'Check the interest.']]), [[`${nm((r1 - r2) / 100)}x + ${nm((r2 * N) / 100)} = ${nm(I)}`, 'expand and collect like terms'], [`x = ${x}`], [`${cash(x)} at ${r1}%, ${cash(N - x)} at ${r2}%`]], near((r1 / 100) * x + (r2 / 100) * (N - x), I))
  },
})

export const powerKinds9 = [powers, exponentLaws]
export const expressionKinds9 = [polynomials, likeTerms, addPolynomials, distributive, simpleEquations, multiStep, fractionEquations, formulas, wordsToAlgebra, wordProblems]
