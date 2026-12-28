/* oxlint-disable react/only-export-components -- question data file */
import { gcd, niceStep } from '../../lib/math'
import type { Rng } from '../../lib/rng'
import { nm } from '../fmt'
import { ask, Curve, lin, near, nz, par, piS, poly, prob, q, tx } from '../kit'
import { draw } from '../trapkit'
import type { Kind, Problem } from '../types'
import { piLab } from './logtrig'

/* MHF4U: more composites (composite-functions): with fractions and f(f(x)), as models, with inverses, with sine and cosine,
   and one function used over and over. The first composite types are in rates.tsx. */

type Fn = (x: number) => number
/** " + 3", " − 3", or nothing */
const plus = (b: number) => (b === 0 ? '' : b > 0 ? ` + ${nm(b)}` : ` − ${nm(-b)}`)
const same = (f: Fn, g: Fn, xs = [0.37, 1.3, 2.9, 7.1]) => xs.every((x) => near(f(x), g(x)))
/** makes one question for each method, so a worksheet can ask for them by name */
const byMethod = (list: Record<string, (rng: Rng) => Problem>) => ({
  methods: Object.keys(list),
  make: (rng: Rng): Problem => { const method = rng.pick(Object.keys(list)); return { ...list[method](rng), method } },
})

/* =================== Fractions, and a function put into itself =================== */
/** f(x) = ax + b and g(x) = A over x, with nothing left to reduce in A over (ax + b) */
const linRecip = (rng: Rng) => draw(() => [rng.pick([2, 3, 4, 5, -2, -3]), nz(rng, -6, 6), rng.int(2, 9)], ([a, b, A]) => gcd(gcd(a, b), A) === 1)
const defs = (a: number, b: number, A: number) => `f(x) = ${lin(a, b)} and g(x) = {${A}|x}`

function ratFg(rng: Rng): Problem {
  const [a, b, A] = linRecip(rng), f: Fn = (x) => a * x + b, g: Fn = (x) => A / x
  const fg = `${a < 0 ? '−' : ''}{${Math.abs(a * A)}|x}${plus(b)}`, gf = `{${A}|${lin(a, b)}}`
  if (rng.chance(0.5)) {
    return prob(tx(`Given ${defs(a, b, A)}, find f(g(x)) in simplest form.`), [ask(rng, 'f(g(x)) =', fg, [[gf, 'That is g(f(x)). Here g goes inside f.'], [`{${A}|x}${plus(b)}`, `Multiply the whole fraction by ${nm(a)}.`], [`{${nm(a * A + b)}|x}`, `The ${nm(b)} is not over x: it is added after the fraction.`], [`{${nm(a * A)}|x${plus(b)}}`, `The ${nm(b)} is added after the fraction, not on the bottom.`]])],
      [[`f(g(x)) = ${nm(a)}⟨{${A}|x}⟩${plus(b)}`, 'replace the x in f with all of g(x)'], [`= ${fg}`, `${nm(a)} multiplies only the numerator`]],
      () => (same((x) => (a * A) / x + b, (x) => f(g(x))) ? null : 'f(g(x)) wrong'))
  }
  return prob(tx(`Given ${defs(a, b, A)}, find g(f(x)) in simplest form.`), [ask(rng, 'g(f(x)) =', gf, [[fg, 'That is f(g(x)). Here f goes inside g.'], [`{${A}|${lin(a, 0)}}${plus(b)}`, 'All of f(x) goes on the bottom.'], [`{${A}|x${plus(b)}}`, `Keep the ${nm(a)} in front of x.`], [`{${lin(a, b)}|${A}}`, 'g divides by its input, so f(x) goes on the bottom.']])],
    [[`g(f(x)) = {${A}|f(x)}`, 'replace the x in g with all of f(x)'], [`= ${gf}`, 'the whole rule for f goes on the bottom']],
    () => (same((x) => A / (a * x + b), (x) => g(f(x))) ? null : 'g(f(x)) wrong'))
}
function ratSelf(rng: Rng): Problem {
  const [a, b, A] = linRecip(rng), f: Fn = (x) => a * x + b, g: Fn = (x) => A / x
  if (rng.chance(0.3)) {
    return prob(tx(`Given g(x) = {${A}|x}, find g(g(x)) in simplest form.`), [ask(rng, 'g(g(x)) =', 'x', [[`{${A * A}|x}`, 'Dividing by a fraction means multiplying by its reciprocal.'], [`{${A * A}|x²}`, 'That is g(x) × g(x). Put g(x) into g instead.'], ['{1|x}', 'Dividing by a fraction means multiplying by its reciprocal, so x ends up on top.']])],
      [[`g(g(x)) = ${A} × ⟨{x|${A}}⟩`, 'g divides by its input, and dividing by a fraction means multiplying by its reciprocal'], ['= x', 'the second g undoes the first, so g is its own inverse (x ≠ 0)']],
      () => (same((x) => x, (x) => g(g(x))) ? null : 'g(g(x)) wrong'))
  }
  const right = lin(a * a, a * b + b)
  return prob(tx(`Given f(x) = ${lin(a, b)}, find f(f(x)) in simplest form.`), [ask(rng, 'f(f(x)) =', right, [[poly([a * a, 2 * a * b, b * b]), 'That is f(x) × f(x). Put f(x) into f instead.'], [lin(2 * a, 2 * b), 'That is f(x) + f(x). Put f(x) into f instead.'], [lin(a * a, b), `Multiply every term of f(x) by ${nm(a)}, including the ${nm(b)}.`], [lin(a * a, a * b), `Add the ${nm(b)} from the outside f too.`]])],
    [[`f(f(x)) = ${nm(a)}(${lin(a, b)})${plus(b)}`, 'replace the x in f with all of f(x)'], [`= ${lin(a * a, a * b)}${plus(b)}`, 'expand'], [`= ${right}`, 'collect like terms']],
    () => (same((x) => a * a * x + a * b + b, (x) => f(f(x))) ? null : 'f(f(x)) wrong'))
}
function ratValue(rng: Rng): Problem {
  const [a, b, A] = linRecip(rng), k = draw(() => nz(rng, -4, 6), (k) => a * k + b !== 0), y = a * k + b
  const ff = q(a * y + b), gf = q(A, y), fg = q(a * A + b * k, k), prod = q(y * A, k)
  const fill = () => q(rng.int(-20, 20), rng.pick([1, 2, 3, 5]))
  const which = rng.pick(['ff', 'gf', 'gf', 'fg'] as const), say = (s: string) => tx(`Given ${defs(a, b, A)}, evaluate ${s}(${nm(k)})).`)
  if (which === 'ff') {
    return prob(tx(`Given f(x) = ${lin(a, b)}, evaluate f(f(${nm(k)})).`), [ask(rng, 'Value:', ff, [[q(y), 'That is f used once. Put this answer back into f.'], [q(y * y), 'That is f multiplied by itself. Put the first answer back into f.'], [q(2 * y), 'That is f added to itself. Put the first answer back into f.']], fill)],
      [[`f(${nm(k)}) = ${nm(a)}${k < 0 ? par(k) : `(${k})`}${plus(b)} = ${nm(y)}`, 'the inside f first'], [`f(${nm(y)}) = ${nm(a)}(${nm(y)})${plus(b)} = ${ff}`, 'put that answer back into f']],
      () => (a * (a * k + b) + b === a * a * k + a * b + b ? null : 'value wrong'))
  }
  if (which === 'gf') {
    return prob(say('g(f'), [ask(rng, 'Value:', gf, [[fg, 'That is the other order. Start with the inside function, f.'], [prod, 'g(f(x)) is not a product: put the output of f into g.'], [q(y, A), 'g divides by its input: the output of f goes on the bottom.']], fill)],
      [[`f(${nm(k)}) = ${nm(a)}(${nm(k)})${plus(b)} = ${nm(y)}`, 'the inside function first'], [`g(${nm(y)}) = ${y === 1 ? A : gf}`, 'put that answer into g']],
      () => (Number.isFinite(A / y) ? null : 'divides by 0'))
  }
  return prob(say('f(g'), [ask(rng, 'Value:', fg, [[gf, 'That is the other order. Start with the inside function, g.'], [prod, 'f(g(x)) is not a product: put the output of g into f.'], [q(a * A, k), `Add the ${nm(b)} at the end.`]], fill)],
    [[`g(${nm(k)}) = ${q(A, k)}`, 'the inside function first'], [`f⟨${q(A, k)}⟩ = ${nm(a)}⟨${q(A, k)}⟩${plus(b)} = ${fg}`, 'put that answer into f']],
    () => (near((a * A + b * k) / k, a * (A / k) + b) ? null : 'value wrong'))
}

/* =================== Composites as models =================== */
const thousands = (n: number) => (n * 1000).toLocaleString('en-CA')
/** items made each week n(t) = N + rt, profit P(n) = k√(n − c) in thousands of dollars, so P = k√(rt + D) */
function company(rng: Rng) {
  return draw(() => {
    const k = rng.int(2, 5), r = rng.pick([20, 25, 40, 50]), N = rng.int(3, 7) * 500, c = rng.int(1, N / 500 - 1) * 500, R = rng.int(3, 8) * 10
    return { k, r, N, c, D: N - c, R, t: (R * R - (N - c)) / r }
  }, ({ t }) => Number.isInteger(t) && t >= 5 && t <= 100)
}
type Company = ReturnType<typeof company>
const story = ({ k, r, N, c }: Company) => `The number of items a company makes each week is n(t) = ${N} + ${r}t, where t is the time in weeks. Its weekly profit, in thousands of dollars, is P(n) = ${k}√(n − ${c}).`
const model = (k: number, r: number, D: number) => `${k}√(${r}t${plus(D)})`
/** the weekly profit for two years */
function ProfitGraph({ k, r, D }: Company) {
  const f: Fn = (t) => (r * t + D < 0 ? NaN : k * Math.sqrt(r * t + D)), step = niceStep(f(104), 8)
  return <Curve f={f} x={[0, 110]} y={[0, 8 * step]} xs={10} ys={step} />
}
/** a circle whose radius grows: r(t) = vt, so A = πv²t² */
const ripple = (v: number) => `A stone lands in a pond. The radius of the ripple, in centimetres, is r(t) = ${v}t after t seconds, and its area is A(r) = πr².`

function appModel(rng: Rng): Problem {
  if (rng.chance(0.3)) {
    const v = rng.int(3, 12)
    return prob(tx(`${ripple(v)} Write the area as a function of time.`), [ask(rng, 'A(r(t)) =', `${v * v}πt²`, [[`${v}πt²`, `Square all of ${v}t, including the ${v}.`], [`${v * v}πt`, `Square the t in ${v}t too.`], [`${v}πr²t`, 'Put r(t) in place of r; don’t multiply by it.'], [`${2 * v}πt²`, `Squaring ${v} is not doubling it.`]])],
      [[`A(r(t)) = π(${v}t)²`, 'replace r with all of r(t)'], [`= ${v * v}πt²`, 'square both the number and t']], () => (same((t) => v * v * t * t, (t) => (v * t) ** 2) ? null : 'model wrong'))
  }
  const c = company(rng), { k, r, N, D } = c, f: Fn = (t) => k * Math.sqrt(N + r * t - c.c)
  return prob(tx(`${story(c)} Write the weekly profit as a function of time, in simplest form.`), [ask(rng, 'P(n(t)) =', model(k, r, D), [[model(k, r, N + c.c), `The ${c.c} is subtracted inside the root.`], [`${model(k, r, N)} − ${c.c}`, `The ${c.c} is under the root too.`], [model(k, r, N), `Don’t lose the − ${c.c}.`], [`${N} + ${r * k}√(t − ${c.c})`, 'That is the other order. The number of items goes into the profit.']])],
    [[`P(n(t)) = ${k}√(${N} + ${r}t − ${c.c})`, 'replace n with all of n(t)'], [`= ${model(k, r, D)}`, 'collect the numbers under the root']],
    () => (same((t) => k * Math.sqrt(r * t + D), f) ? null : 'model wrong'), { graph: () => <ProfitGraph {...c} /> })
}
function appValue(rng: Rng): Problem {
  if (rng.chance(0.3)) {
    const v = rng.int(3, 12), t = rng.int(2, 6), S = (n: number) => `${n}π cm²`
    return prob(tx(`${ripple(v)} Find the exact area after ${t} seconds.`), [ask(rng, 'Area:', S((v * t) ** 2), [[S(v * t * t), `Find the radius first, then square all of it.`], [S(v * t), 'That is the radius. Square it for the area.'], [S(2 * v * t), 'That is the circumference.'], [S(v * v * t), 'Square the time too.']])],
      [[`r(${t}) = ${v}(${t}) = ${v * t}`, 'the radius first'], [`A(${v * t}) = π(${v * t})² = ${(v * t) ** 2}π`, 'put the radius into the area']], () => ((v * t) ** 2 === v * v * t * t ? null : 'area wrong'))
  }
  const c = company(rng), { k, r, N, t, R } = c, S = (n: number) => `$${thousands(n)}`
  return prob(tx(`${story(c)} Find the weekly profit when t = ${t}.`), [ask(rng, 'Weekly profit:', S(k * R), [[S(R), `Multiply the root by ${k}.`], [`$${k * R}`, 'The profit is in thousands of dollars.'], [S(k * R * 2), 'Work out the number of items first, then put it into P.'], [S(k + R), `The ${k} multiplies the root.`]])],
    [[`n(${t}) = ${N} + ${r}(${t}) = ${N + r * t}`, 'the number of items first'], [`P(${N + r * t}) = ${k}√(${N + r * t} − ${c.c}) = ${k}√${R * R} = ${k * R}`, 'put it into the profit'], [S(k * R), 'the profit is in thousands of dollars']],
    () => (near(k * Math.sqrt(N + r * t - c.c), k * R) ? null : 'profit wrong'))
}
function appWhen(rng: Rng): Problem {
  if (rng.chance(0.3)) {
    const v = rng.int(3, 12), t = rng.int(2, 9), S = (n: number) => `t = ${nm(n)} s`
    return prob(tx(`${ripple(v)} When does the area reach ${(v * t) ** 2}π cm²?`), [ask(rng, 'Time:', S(t), [[S(v * t), `That is the radius. Divide by ${v} for the time.`], [S(t * t), 'Take the square root at the end.'], [S(v * t * t), `Square the ${v} as well: (${v}t)² = ${v * v}t².`]], () => S(rng.int(2, 60)))],
      [[`${v * v}πt² = ${(v * t) ** 2}π`, 'the area as a function of time'], [`t² = ${t * t}`, `divide both sides by ${v * v}π`], [S(t), 'time can’t be negative']], () => ((v * t) ** 2 / (v * v) === t * t ? null : 'time wrong'))
  }
  const c = company(rng), { k, r, D, t, R } = c, S = (n: number) => `t = ${nm(n, 1)}`
  return prob(tx(`${story(c)} When does the weekly profit first reach $${thousands(k * R)}?`), [ask(rng, 'Time, in weeks:', S(t), [[S((R * R + D) / r), `Subtract ${D} from both sides.`], [S((R * R) / r), `Don’t forget the ${D} under the root.`], [S(((k * R) ** 2 - D) / r), `Divide by ${k} before you square.`], [S(R), 'Square both sides to undo the root, then solve for t.']], () => S(rng.int(2, 104)))],
    [[`${model(k, r, D)} = ${k * R}`, `put n(t) into P; the profit is in thousands, so $${thousands(k * R)} is ${k * R}`], [`√(${r}t${plus(D)}) = ${R}`, `divide both sides by ${k}`], [`${r}t${plus(D)} = ${R * R}`, 'square both sides'], [`t = {${R * R} − ${D}|${r}} = ${t}`, 'the graph agrees: read across from this profit, then down to the time']],
    () => (near(k * Math.sqrt(r * t + D), k * R) ? null : 'time wrong'), { graph: () => <ProfitGraph {...c} /> })
}

/* =================== Composites and inverses =================== */
/** f(x) = A over (x + p) or ax + b, with g(x) = x + q. `inv(d, c)`: f⁻¹ with x − d put in, then c subtracted at the end. */
function pairOf(rng: Rng) {
  const Q = nz(rng, -6, 6)
  const g: Fn = (x) => x + Q, gi: Fn = (x) => x - Q, gs = lin(1, Q), gis = lin(1, -Q)
  if (rng.chance(0.65)) {
    const A = rng.int(2, 9), p = nz(rng, -6, 6)
    const E = (d: number, c: number) => `{${A}|${lin(1, -d)}}${plus(-c)}`
    return {
      f: ((x) => A / (x + p)) as Fn, fi: ((x) => A / x - p) as Fn, g, gi, gs, gis, fs: `{${A}|${lin(1, p)}}`, fis: E(0, p),
      fThenG: E(0, p + Q), gThenF: E(Q, p), work: [[`x = {${A}|y${plus(p)}}`, 'for f, swap x and y'], [`y${plus(p)} = {${A}|x}`, 'multiply by the bottom, then divide by x']] as [string, string][],
      wrongInv: [[E(0, -p), `Solve for y: move the ${nm(p)} to the other side.`], [E(p, 0), 'Swap x and y, then solve for y.'], [`{${lin(1, p)}|${A}}`, 'That is the reciprocal of f. The inverse undoes f.']] as [string, string][],
      slips: [[E(-Q, p), `g⁻¹ subtracts what g adds: g⁻¹(x) = ${gis}.`], [E(0, p - Q), 'Check the signs of both inverses.'], [E(Q, -p), 'Check the sign in f⁻¹.']] as [string, string][],
      forward: `{${A}|${lin(1, p + Q)}}`,
    }
  }
  const a = rng.int(2, 5), b = nz(rng, -7, 7), L = (k: number) => `{${lin(1, -k)}|${a}}`
  return {
    f: ((x) => a * x + b) as Fn, fi: ((x) => (x - b) / a) as Fn, g, gi, gs, gis, fs: lin(a, b), fis: L(b),
    fThenG: L(b + a * Q), gThenF: L(b + Q), work: [[`x = ${lin(a, b, 'y')}`, 'for f, swap x and y'], [`${lin(1, -b)} = ${a}y`, 'undo the last step first']] as [string, string][],
    wrongInv: [[L(-b), `Undo the ${nm(b)} by doing the opposite.`], [`{x|${a}}${plus(-b)}`, 'Undo the last step of f first.'], [`{1|${lin(a, b)}}`, 'That is the reciprocal of f. The inverse undoes f.']] as [string, string][],
    slips: [[L(b - Q), 'Check the signs of both inverses.'], [L(b - a * Q), `g⁻¹ subtracts what g adds: g⁻¹(x) = ${gis}.`], [L(-b - Q), 'Check the sign in f⁻¹.']] as [string, string][],
    forward: lin(a, a * Q + b),
  }
}
type Pair = ReturnType<typeof pairOf>
const given = (p: Pair) => `f(x) = ${p.fs} and g(x) = ${p.gs}`
/** f⁻¹(g⁻¹(x)) or g⁻¹(f⁻¹(x)), worked out from the two inverses */
const chain = (p: Pair, gLast: boolean): [string, string][] => gLast
  ? [[`f⁻¹(x) = ${p.fis} and g⁻¹(x) = ${p.gis}`, 'the inverse of each function'], ['g⁻¹(f⁻¹(x)) = f⁻¹(x)' + (p.gis.slice(1) || ''), 'put f⁻¹(x) into g⁻¹'], [`= ${p.fThenG}`, 'simplify']]
  : [[`f⁻¹(x) = ${p.fis} and g⁻¹(x) = ${p.gis}`, 'the inverse of each function'], [`f⁻¹(g⁻¹(x)) = f⁻¹(${p.gis})`, 'g⁻¹(x) goes into f⁻¹'], [`= ${p.gThenF}`, `replace x in f⁻¹ with ${p.gis}`]]

function invEach(rng: Rng): Problem {
  const p = pairOf(rng), S = (a: string, b: string) => `f⁻¹(x) = ${a}, g⁻¹(x) = ${b}`
  return prob(tx(`Given ${given(p)}, find f⁻¹(x) and g⁻¹(x).`), [ask(rng, 'The inverses:', S(p.fis, p.gis), [[S(p.fis, p.gs), 'g⁻¹ has to undo g.'], ...p.wrongInv.map(([w, h]): [string, string] => [S(w, p.gis), h])])],
    [...p.work, [`f⁻¹(x) = ${p.fis}`, 'solve for y'], [`g⁻¹(x) = ${p.gis}`, 'undo what g adds or subtracts']],
    () => (same((x) => p.f(p.fi(x)), (x) => x) && same((x) => p.g(p.gi(x)), (x) => x) ? null : 'inverse wrong'))
}
function invCompose(rng: Rng): Problem {
  const p = pairOf(rng), gLast = rng.chance(0.5), right = gLast ? p.fThenG : p.gThenF, name = gLast ? '(g⁻¹ ∘ f⁻¹)(x)' : '(f⁻¹ ∘ g⁻¹)(x)'
  return prob(tx(`Given ${given(p)}, find ${name} in simplest form.`), [ask(rng, `${name} =`, right, [[gLast ? p.gThenF : p.fThenG, 'That is the other order. The function on the right goes first.'], ...p.slips, [p.forward, 'That is f(g(x)). Find the inverses first.']])], chain(p, gLast),
    () => checkPair(p))
}
/** both written answers, worked out from the functions themselves: undoing f ∘ g and g ∘ f gives back x */
function checkPair(p: Pair) {
  if (!same((x) => p.f(p.g(p.gi(p.fi(x)))), (x) => x) || !same((x) => p.g(p.f(p.fi(p.gi(x)))), (x) => x)) return 'the inverse of a composite is wrong'
  return p.fThenG === p.gThenF ? 'the two orders look the same' : null
}
function invOfComposite(rng: Rng): Problem {
  const p = pairOf(rng), fg = rng.chance(0.5), right = fg ? p.fThenG : p.gThenF, name = fg ? '(f ∘ g)⁻¹(x)' : '(g ∘ f)⁻¹(x)'
  return prob(tx(`Given ${given(p)}, find ${name} in simplest form.`), [ask(rng, `${name} =`, right, [[fg ? p.gThenF : p.fThenG, 'Undo the last function first.'], [p.forward, 'That is f(g(x)) itself, not its inverse.'], ...p.slips])],
    [[`${name} = ${fg ? 'g⁻¹(f⁻¹(x))' : 'f⁻¹(g⁻¹(x))'}`, `${fg ? 'f' : 'g'} was done last, so it is undone first`], ...chain(p, fg)], () => checkPair(p))
}
function invSame(rng: Rng): Problem {
  const p = pairOf(rng), fg = rng.chance(0.5), [o, i] = fg ? ['f', 'g'] : ['g', 'f']
  return prob(tx(`Let ${given(p)}. Which of these is the same function as (${o} ∘ ${i})⁻¹(x)?`), [ask(rng, 'The same function:', `(${i}⁻¹ ∘ ${o}⁻¹)(x)`, [[`(${o}⁻¹ ∘ ${i}⁻¹)(x)`, 'Undo the last function first, like taking off shoes before socks.'], [`(${i} ∘ ${o})(x)`, 'Switching the order doesn’t undo anything.'], [`{1|(${o} ∘ ${i})(x)}`, 'That is a reciprocal. The −1 here means the inverse.']])],
    [[`(${o} ∘ ${i})(x) = ${o}(${i}(x))`, `${i} goes first, ${o} goes last`], [`(${o} ∘ ${i})⁻¹(x) = ${i}⁻¹(${o}⁻¹(x))`, `undo ${o} first, then undo ${i}`], [`= ${fg ? p.fThenG : p.gThenF}`, 'both give this']],
    () => checkPair(p) ?? (same((x) => p.gi(p.fi(x)), (x) => p.fi(p.gi(x))) ? 'both orders are equal' : null))
}

/* =================== Composites with sine and cosine =================== */
type Mix = { id: string; f: string; F: Fn; /** f(trig x) and trig(f(x)) */ out: string; in: string; per: [number, number]; why: string; perIn?: [number, number]; times: string }
const mixes = (T: string, k: number): Mix[] => [
  { id: 'sq', f: 'x²', F: (x) => x * x, out: `${T}^{2} x`, in: `${T}(x²)`, per: [1, 1], why: `${T} x only changes sign after π, and squaring removes the sign`, times: `x² ${T} x` },
  { id: 'cube', f: 'x³', F: (x) => x ** 3, out: `${T}^{3} x`, in: `${T}(x³)`, per: [2, 1], why: `${T} x repeats every 2π, so its cube does too`, times: `x³ ${T} x` },
  { id: 'pow', f: '2^{x}', F: (x) => 2 ** x, out: `2^{${T} x}`, in: `${T}(2^{x})`, per: [2, 1], why: `the exponent ${T} x repeats every 2π, so the power does too`, times: `2^{x} ${T} x` },
  { id: 'lin', f: `${k}x`, F: (x) => k * x, out: `${k} ${T} x`, in: `${T}(${k}x)`, per: [2, 1], why: `${T} x repeats every 2π, and so does ${k} times it`, perIn: [2, k], times: `${k}x ${T} x` },
]
const trigOf = (rng: Rng): [string, Fn] => rng.pick([['cos', Math.cos], ['sin', Math.sin]] as [string, Fn][])

function trigWrite(rng: Rng): Problem {
  const [T] = trigOf(rng), m = rng.pick(mixes(T, rng.int(3, 6))), fg = rng.chance(0.5), right = fg ? m.out : m.in
  return prob(tx(`Given f(x) = ${m.f} and g(x) = ${T} x, write the equation of y = ${fg ? 'f(g(x))' : 'g(f(x))'}.`), [ask(rng, 'y =', right, [[fg ? m.in : m.out, 'That is the other order. Start with the inside function.'], [m.times, 'A composite is not a product.'], [`${m.f} + ${T} x`, 'A composite is not a sum.']])],
    [[fg ? `f(g(x)) = f(${T} x)` : `g(f(x)) = g(${m.f})`, 'the inside function goes in first'], [`y = ${right}`, fg ? `replace x in f with ${T} x` : `take the ${T === 'cos' ? 'cosine' : 'sine'} of all of ${m.f.includes('{') ? 'f(x)' : m.f}`]])
}
function trigPeriodic(rng: Rng): Problem {
  const [T, t] = trigOf(rng), k = rng.int(3, 6), m = rng.pick(mixes(T, k)), fg = rng.chance(0.5), eq = fg ? m.out : m.in
  const per = fg ? m.per : m.perIn, h: Fn = fg ? (x) => m.F(t(x)) : (x) => t(m.F(x)), S = (a: number, b: number) => `yes, period = ${piS(a, b)}`, no = 'no, it never repeats'
  const right = per ? S(...per) : no, slip = (a: number, b: number): [string, string] => [S(a, b), per ? 'Check it: does the graph repeat after this distance, and not sooner?' : 'The inside grows faster and faster, so the waves get closer and closer together.']
  const xs = [-2.3, -0.4, 0.3, 1.1, 2.7], repeats = (d: number) => same(h, (x) => h(x + d), xs)
  return prob(tx(`Is y = ${eq} periodic? If it is, state its period.`), [ask(rng, 'Periodic?', right, [[no, m.perIn && !fg ? 'Multiplying x by a number only squeezes the wave.' : 'The sine or cosine repeats, so whatever is done to it afterward repeats too.'], slip(2, 1), slip(1, 1), slip(k, 1), slip(1, 2)])],
    [[right, fg ? m.why : m.perIn ? `${k}x goes up by 2π each time x goes up by ${m.perIn[1] === 4 ? 'a quarter' : m.perIn[1] === 3 ? 'a third' : m.perIn[1] === 5 ? 'a fifth' : 'a sixth'} of 2π` : `the wave needs f(x) to go up by 2π each time, and that takes a different distance along x every time`]],
    () => {
      if (!per) return [0.5, 1, 1.5, 2, 3, 4, 6].some((n) => repeats(n * Math.PI)) ? 'it repeats after all' : null
      const p = (per[0] / per[1]) * Math.PI
      return repeats(p) && !repeats(p / 2) && !repeats(p / 3) ? null : 'period wrong'
    })
}
function trigGraph(rng: Rng): Problem {
  const [T, t] = trigOf(rng), list = mixes(T, 3).slice(0, 3), m = rng.pick(list), fg = rng.chance(0.5), right = fg ? m.out : m.in
  const others = list.flatMap((o) => [o.out, o.in]).filter((s) => s !== right)
  const hint = (s: string): [string, string] => [`y = ${s}`, 'Does the graph repeat? How high and how low does it go? What is y when x = 0?']
  // the partner in the other order is always one of the choices
  const wrong = [fg ? m.in : m.out, ...rng.shuffle(others.filter((s) => s !== (fg ? m.in : m.out)))].map(hint)
  const half = Math.PI / 2, y: [number, number] = [-2, 2.5]
  const h: Fn = fg ? (x) => m.F(t(x)) : (x) => t(m.F(x))
  const note = fg ? (m.id === 'pow' ? 'it repeats, and it is never 0 or negative' : m.id === 'sq' ? 'it repeats, and it never goes below 0' : `it repeats every 2π, and it lies flat where it crosses the x-axis`) : m.id === 'pow' ? 'the waves get closer together on the right, and flatten out on the left' : `the waves get closer together on both sides, and ${m.id === 'sq' ? 'the left side mirrors the right' : T === 'sin' ? 'turning the graph half a turn gives the same graph' : 'the middle is very flat because x³ is tiny there'}`
  return prob(<>Which equation matches this graph?</>, [ask(rng, 'Equation:', `y = ${right}`, wrong)], [[`y = ${right}`, note]], undefined, {
    visual: () => (fg
      ? <Curve f={h} x={[-4 * half, 4 * half]} y={y} xs={half} ys={0.5} xe={2} ye={2} xLabel={piLab} />
      : <Curve f={h} x={m.id === 'pow' ? [-4, 4] : [-3, 3]} y={y} xs={0.5} ys={0.5} xe={2} ye={2} />),
  })
}

/* =================== One function, over and over =================== */
const SUPS = ['', '', '²', '³', '⁴', '⁵', '⁶']
const REPEAT = 'Let fⁿ(x) mean f used n times in a row, so f³(x) = f(f(f(x))).'
const big = (n: number) => (n >= 10000 ? n.toLocaleString('en-CA') : String(n))
function iterSmall(rng: Rng): Problem {
  const type = rng.pick(['root', 'root', 'square', 'line'] as const)
  if (type === 'root') {
    const [b, n] = rng.pick([[2, 3], [2, 4], [3, 2], [3, 3], [5, 2], [10, 2], [10, 3], [4, 2], [6, 2], [7, 2]]), row = Array.from({ length: n + 1 }, (_, i) => b ** 2 ** (n - i))
    return prob(tx(`${REPEAT} If f(x) = √x, find f${SUPS[n]}(${big(row[0])}).`), [ask(rng, 'Value:', big(b), [[big(b * b), `Take the square root ${n} times.`], [big(b ** 4), `Take the square root ${n} times.`], row[0] % n === 0 ? [big(row[0] / n), 'Take square roots; don’t divide.'] : [big(b + 1), 'Check the last square root.'], ['1', 'It gets close to 1 only after many more roots.']])],
      row.slice(1).map((v, i): [string, string?] => [`√(${big(row[i])}) = ${big(v)}`, i === 0 ? 'the first time' : i === n - 1 ? `${n} times: stop here` : 'put the answer back in']),
      () => { let x = row[0]; for (let i = 0; i < n; i++) x = Math.sqrt(x); return near(x, b) ? null : 'root wrong' })
  }
  const [a, b, n, k] = type === 'square' ? [0, 0, rng.pick([2, 3]), rng.pick([2, 3, -2])] : [rng.pick([2, 3]), nz(rng, -3, 3), 3, rng.int(1, 5)]
  const f: Fn = type === 'square' ? (x) => x * x : (x) => a * x + b, rule = type === 'square' ? 'x²' : lin(a, b), row = [k]
  for (let i = 0; i < n; i++) row.push(f(row[i]))
  const v = row[n]
  return prob(tx(`${REPEAT} If f(x) = ${rule}, find f${SUPS[n]}(${nm(k)}).`), [ask(rng, 'Value:', nm(v), [[nm(row[n - 1]), `Use f ${n} times.`], [nm(f(k) ** n), `f${SUPS[n]} means f used ${n} times, not f(x) to the power ${n}.`], [nm(n * f(k)), `f${SUPS[n]} means f used ${n} times, not f(x) multiplied by ${n}.`], [nm(f(v)), `That is one time too many: use f ${n} times.`]], () => nm(v + nz(rng, -6, 6)))],
    row.slice(1).map((y, i): [string, string?] => [`f(${nm(row[i])}) = ${nm(y)}`, i === 0 ? 'the first time' : 'put the answer back in']))
}
function iterBig(rng: Rng): Problem {
  const type = rng.pick(['one', 'over', 'minus'] as const), k = rng.int(2, 9), A = type === 'one' ? 1 : draw(() => rng.int(2, 20), (A) => A !== k * k && A !== 2 * k), n = rng.pick([rng.int(4, 9), rng.int(20, 60), rng.int(100, 300), rng.int(1000, 1100)])
  const f: Fn = type === 'minus' ? (x) => A - x : (x) => A / x, once = type === 'minus' ? q(A - k) : q(A, k), rule = type === 'minus' ? `${A} − x` : `{${A}|x}`, even = n % 2 === 0, right = even ? String(k) : once
  return prob(tx(`${REPEAT} If f(x) = ${rule}, find f^{${n}}(${k}).`), [ask(rng, 'Value:', right, [[even ? once : String(k), `Work out f(${k}), then f²(${k}). Is ${n} even or odd?`], type === 'minus' ? [nm(A - n * k), 'Use f on each answer; don’t multiply by n.'] : [`{${A}|${k}^{${n}}}`, 'fⁿ means f used n times, not a power.'], ['0', 'The values switch back and forth; they never settle.'], ['1', 'The values switch back and forth; they never settle.']])],
    [[`f(${k}) = ${once}`, 'once'], [type === 'minus' ? `f²(${k}) = ${A} − ${par(A - k)} = ${k}` : `f²(${k}) = ${A === 1 ? '' : `${A} × {${k}|${A}} = `}${k}`, 'twice: back to the start, so f undoes itself'], [`${n} is ${even ? 'even' : 'odd'}, so f^{${n}}(${k}) = ${right}`, even ? 'an even number of times ends back at the start' : 'an odd number of times ends one step past the start']],
    () => { let x = k; for (let i = 0; i < n; i++) x = f(x); return near(x, even ? k : f(k)) ? null : 'value wrong' })
}
function iterLimit(rng: Rng): Problem {
  const small = rng.int(1, 9) / 10, large = rng.int(2, 9)
  const cases: { rule: string; f: Fn; from: string; xs: number[]; to: string; why: string }[] = [
    { rule: '√x', f: Math.sqrt, from: 'x > 0', xs: [0.2, 9], to: '1', why: 'roots of numbers above 1 shrink toward 1, and roots of numbers between 0 and 1 grow toward 1' },
    { rule: '√x', f: Math.sqrt, from: `x = ${large}`, xs: [large], to: '1', why: 'each root is closer to 1, but it stays above 1' },
    { rule: '√x', f: Math.sqrt, from: `x = ${small}`, xs: [small], to: '1', why: 'the root of a number between 0 and 1 is bigger, so the values climb toward 1' },
    { rule: 'x²', f: (x) => x * x, from: '0 < x < 1', xs: [0.2, 0.9], to: '0', why: 'multiplying by a number less than 1 makes it smaller every time' },
    { rule: 'x²', f: (x) => x * x, from: `x = ${small}`, xs: [small], to: '0', why: 'multiplying by a number less than 1 makes it smaller every time' },
    { rule: 'x²', f: (x) => x * x, from: 'x = 1', xs: [1], to: '1', why: '1² = 1, so it never changes' },
    { rule: 'x²', f: (x) => x * x, from: 'x > 1', xs: [1.1, 4], to: '∞', why: 'multiplying by a number greater than 1 makes it bigger every time, without end' },
    { rule: 'x²', f: (x) => x * x, from: `x = ${large}`, xs: [large], to: '∞', why: 'multiplying by a number greater than 1 makes it bigger every time, without end' },
    { rule: '{x|2}', f: (x) => x / 2, from: 'x > 0', xs: [0.3, 8], to: '0', why: 'half of what is left, every time' },
    { rule: '{1|x}', f: (x) => 1 / x, from: 'x > 1', xs: [1.5, 6], to: 'swap', why: 'f(f(x)) = x, so it goes back and forth between x and its reciprocal' },
  ]
  const c = rng.pick(cases), S = (to: string) => (to === 'swap' ? 'it keeps switching between two values' : `fⁿ(x) → ${to}`)
  return prob(tx(`${REPEAT} If f(x) = ${c.rule} and ${c.from}, what happens to fⁿ(x) as n → ∞?`), [ask(rng, 'As n → ∞:', S(c.to), ['1', '0', '∞', 'swap'].filter((t) => t !== c.to).map((t): [string, string] => [S(t), 'Pick a starting value and press the button on your calculator a few times. Where do the answers go?']))], [[S(c.to), c.why]],
    () => {
      for (const start of c.xs) {
        let x = start
        for (let i = 0; i < 80; i++) x = c.f(x)
        const y = c.f(x), got = x > 1e9 ? '∞' : near(x, y, 1e-6) || Math.abs(x - y) < 1e-9 ? (Math.abs(x) < 1e-6 ? '0' : near(x, 1) ? '1' : '?') : 'swap'
        if (got !== c.to) return `from ${start} it goes to ${got}`
      }
      return null
    })
}

export const compositeKinds: Kind[] = [
  { id: 'comprat', label: 'Composition: fractions & f(f(x))', group: 'Composite functions', ...byMethod({ 'With a fraction': ratFg, 'A function into itself': ratSelf, 'Find a value': ratValue }) },
  { id: 'compapp', label: 'Composite models: profit & ripples', group: 'Composite functions', ...byMethod({ 'Write the model': appModel, 'Value at a time': appValue, 'When it reaches a value': appWhen }) },
  { id: 'compinv', label: 'Composites & inverses', group: 'Composite functions', ...byMethod({ 'Inverse of each function': invEach, 'Compose the inverses': invCompose, 'Inverse of a composite': invOfComposite, 'Which are the same?': invSame }) },
  { id: 'compper', label: 'Composites with sine & cosine', group: 'Composite functions', ...byMethod({ 'Write the equation': trigWrite, 'Is it periodic?': trigPeriodic, 'Match the graph': trigGraph }) },
  { id: 'compiter', label: 'Repeated composition: fⁿ(x)', group: 'Composite functions', ...byMethod({ 'Use f a few times': iterSmall, 'Use f many times': iterBig, 'As n → ∞': iterLimit }) },
]
