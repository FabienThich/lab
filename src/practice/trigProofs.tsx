/* oxlint-disable react/only-export-components -- question data file: small render helpers live beside the generators */
import type { ReactNode } from 'react'
import type { Rng } from '../lib/rng'
import { add, brackets, differs, frac, mul, neg, num, pw, same, sub, sum, trig, type Ex, type Fn } from './expr'
import { checkChoices, choose, type Kind, type Problem, type ProofLine } from './types'

/**
 * Identity proofs, part 2 (MCR3U): expanding, factoring, splitting a fraction, working both sides, mixed methods.
 * The first four proof types live in trigIdentities.tsx. They are kept apart so that adding or changing a template here
 * can never change what an old code there (quot, pyth, conj, cd) rebuilds.
 *
 * A template is written once and drawn many ways: sin ↔ cos swapped (with tan ↔ cot, sec ↔ csc), a + or − sign where the
 * identity has both, the two sides exchanged, and the letter. Terms never cross the equals sign: every line belongs to
 * one side and equals that side. `npm run test:identities` checks every line at random angles.
 */

/* ---------- the six ratios, with sin and cos possibly swapped ---------- */
type G = 1 | -1
/** a ratio that never breaks across two lines on a phone ("cos" at the end of one line, "x" on the next) */
const ratio = (fn: Fn, p = 1): Ex => {
  const e = trig(fn, p)
  return { ...e, r: (v) => <span className="whitespace-nowrap">{e.r(v)}</span> }
}
const ratios = (swap: boolean) => {
  const name = (a: Fn, b: Fn) => (swap ? b : a)
  const S = name('sin', 'cos'), C = name('cos', 'sin'), T = name('tan', 'cot'), K = name('cot', 'tan'), E = name('sec', 'csc'), O = name('csc', 'sec')
  const s = ratio(S), c = ratio(C), t = ratio(T), k = ratio(K), e = ratio(E), o = ratio(O)
  const s2 = ratio(S, 2), c2 = ratio(C, 2), t2 = ratio(T, 2), k2 = ratio(K, 2), e2 = ratio(E, 2), o2 = ratio(O, 2)
  return {
    S, C, T, K, E, O, s, c, t, k, e, o, s2, c2, t2, k2, e2, o2,
    s3: ratio(S, 3), s4: ratio(S, 4), c4: ratio(C, 4), t4: ratio(T, 4), e4: ratio(E, 4),
    sc: mul(s, c), sc2: mul(two, s, c), one2: add(s2, c2),
    // the facts used on a line: [left, right], shown in the note and checked numerically too
    pyth: [add(s2, c2), one] as Fact, isS2: [sub(one, c2), s2] as Fact, isC2: [sub(one, s2), c2] as Fact,
    pythT: [add(one, t2), e2] as Fact, pythK: [add(one, k2), o2] as Fact, isT2: [sub(e2, one), t2] as Fact, isK2: [sub(o2, one), k2] as Fact,
    qT: [t, frac(s, c)] as Fact, qK: [k, frac(c, s)] as Fact, qT2: [t2, frac(s2, c2)] as Fact, qK2: [k2, frac(c2, s2)] as Fact,
    rE: [e, frac(one, c)] as Fact, rO: [o, frac(one, s)] as Fact, rE2: [e2, frac(one, c2)] as Fact, rO2: [o2, frac(one, s2)] as Fact,
  }
}
const zero = num(0), one = num(1), two = num(2), four = num(4)
/** always in brackets, e.g. (sin² x − cos² x)(1) */
const br = (x: Ex): Ex => ({ ...x, r: (v) => brackets(x, v), k: 'atom' })
const mult = (n: number, x: Ex) => (n === 1 ? x : mul(num(n), x))

type Fact = [Ex, Ex]
type Why = { method: string; text?: string; facts?: Fact[] }
/** by('Pythagorean', fact) is shown as "1 − sin² x = cos² x (Pythagorean)" */
const by = (method: string, ...facts: Fact[]): Why => ({ method, facts })
const how = (method: string, text: string): Why => ({ method, text })
type Row = { e: Ex; why: Why; wrong: [Ex, string][] }
const row = (e: Ex, why: Why, ...wrong: [Ex, string][]): Row => ({ e, why, wrong })

/** l is the side worked on; with `right`, the other side is worked on too, and both end on the same line */
type Tpl = { l: Ex; r: Ex; left: Row[]; right?: Row[] }
type Make = (F: ReturnType<typeof ratios>, g: G, rng: Rng) => Tpl

const EXPAND = 'expand the perfect square', PYTH = 'Pythagorean', QUOT = 'quotient', RECIP = 'reciprocal', FACTOR = 'common factor'
const DIFF = 'difference of squares', SPLIT = 'split the fraction', CANCEL = 'cancel a common factor', CD = 'common denominator', CONJ = 'conjugate', LIKE = 'collect like terms'

/* ---------- 1. expanding and perfect squares ---------- */
const squares: Make[] = [
  ({ s, c, s2, c2, sc, sc2, pyth }, g) => ({
    l: pw(sum([1, s], [g, c]), 2), r: sum([1, one], [g, sc2]),
    left: [
      row(sum([1, s2], [g, sc2], [1, c2]), how(EXPAND, '(a ± b)² = a² ± 2ab + b²'), [sum([1, s2], [g, c2]), 'Squaring a bracket is not squaring each term: the middle term 2ab is missing.'], [sum([1, s2], [g, sc], [1, c2]), 'The middle term is 2ab, not ab.']),
      row(sum([1, one], [g, sc2]), by(PYTH, pyth), [sum([g, sc2]), 'sin² + cos² is 1, not 0.'], [sum([1, two], [g, sc2]), 'sin² + cos² is 1 altogether, not 1 each.']),
    ],
  }),
  ({ s, c, s2, c2, sc2 }, g) => {
    const d = sum([1, s], [g, c]), other = sum([1, s], [-g as G, c])
    return {
      l: frac(sum([1, one], [g, sc2]), d), r: d,
      left: [
        row(frac(sum([1, s2], [g, sc2], [1, c2]), d), by(PYTH, [one, add(s2, c2)]), [frac(sum([1, s2], [g, sc2], [-1, c2]), d), 'Wrong form: 1 = sin² + cos², with a plus.'], [sum([1, frac(one, s)], [g, frac(sc2, c)]), 'You can’t split up a denominator that is a sum.']),
        row(frac(pw(d, 2), d), how('perfect square', 'a² ± 2ab + b² = (a ± b)²'), [frac(pw(other, 2), d), 'The sign in the bracket matches the sign of the middle term.'], [frac(mul(d, other), d), '(a + b)(a − b) gives a² − b², with no middle term.']),
        row(d, how(CANCEL, 'one bracket cancels from the top and the bottom'), [one, 'The top has two of these brackets, so one is left.'], [other, 'The bracket that is left keeps its sign.']),
      ],
    }
  },
  ({ s, c, s2, c2, sc2, one2, pyth }) => ({
    l: add(pw(sub(s, c), 2), pw(add(s, c), 2)), r: two,
    left: [
      row(sum([1, s2], [-1, sc2], [1, c2], [1, s2], [1, sc2], [1, c2]), how(EXPAND, '(a ± b)² = a² ± 2ab + b²'), [sum([1, s2], [-1, c2], [1, s2], [1, c2]), 'Both middle terms 2ab are missing.'], [sum([1, s2], [-1, sc2], [-1, c2], [1, s2], [1, sc2], [1, c2]), 'The last term is (−b)² = +b², even when the bracket has a minus.']),
      row(add(mul(two, s2), mul(two, c2)), how(LIKE, 'the middle terms add to 0'), [sum([1, mul(two, s2)], [1, mul(four, s, c)], [1, mul(two, c2)]), 'The middle terms have opposite signs, so they cancel.'], [add(s2, c2), 'There are two of each square.']),
      row(mul(two, one2), how(FACTOR, 'take out 2'), [mul(four, one2), 'Take out one 2: both terms share it.'], [mul(two, sub(s2, c2)), 'Keep the plus sign.']),
      row(two, by(PYTH, pyth), [one, 'The bracket is 1, and there is still a 2 in front.'], [zero, 'sin² + cos² is 1, not 0.']),
    ],
  }),
  ({ s, c, s2, c2, sc2 }) => ({
    l: sub(pw(add(s, c), 2), pw(sub(s, c), 2)), r: mul(four, s, c),
    left: [
      row(sub(add(s2, sc2, c2), sum([1, s2], [-1, sc2], [1, c2])), how(EXPAND, '(a ± b)² = a² ± 2ab + b²'), [sum([1, s2], [1, sc2], [1, c2], [-1, s2], [-1, sc2], [1, c2]), 'Keep brackets: the minus applies to the whole second square.'], [sub(add(s2, c2), sub(s2, c2)), 'Both middle terms 2ab are missing.']),
      row(sum([1, s2], [1, sc2], [1, c2], [-1, s2], [1, sc2], [-1, c2]), how('distribute the minus', 'every sign in the second bracket changes'), [sum([1, s2], [1, sc2], [1, c2], [-1, s2], [-1, sc2], [-1, c2]), '−(−2ab) = +2ab.'], [sum([1, s2], [1, sc2], [1, c2], [-1, s2], [1, sc2], [1, c2]), 'The minus changes the last term too.']),
      row(mul(four, s, c), how(LIKE, 'the squares cancel, and 2ab + 2ab = 4ab'), [sc2, 'There are two middle terms: 2ab + 2ab.'], [zero, 'Only the squares cancel. The middle terms add.']),
    ],
  }),
  ({ s, s2, c2, pyth }, g) => ({
    l: add(pw(sum([1, one], [g, s]), 2), c2), r: mul(two, sum([1, one], [g, s])),
    left: [
      row(sum([1, one], [g, mul(two, s)], [1, s2], [1, c2]), how(EXPAND, '(1 ± b)² = 1 ± 2b + b²'), [add(one, s2, c2), 'The middle term is missing.'], [sum([1, one], [g, s], [1, s2], [1, c2]), 'The middle term is 2ab, not ab.']),
      row(sum([1, one], [g, mul(two, s)], [1, one]), by(PYTH, pyth), [sum([1, one], [g, mul(two, s)], [1, mul(two, s2)]), 'These are two different squares, so they don’t add up like that.'], [sum([1, one], [g, mul(two, s)], [-1, one]), 'sin² + cos² = +1.']),
      row(sum([1, two], [g, mul(two, s)]), how(LIKE, '1 + 1 = 2'), [sum([1, one], [g, mul(two, s)]), '1 + 1 = 2, not 1.'], [mul(four, s), '2 and 2 sin x are not like terms.']),
      row(mul(two, sum([1, one], [g, s])), how(FACTOR, 'take out 2'), [mul(two, sum([1, one], [g, mul(two, s)])), 'Divide both terms by 2.'], [mul(two, sum([1, two], [g, s])), 'Divide both terms by 2.']),
    ],
  }),
  ({ t, k, t2, k2, e2, o2, pythT, pythK }) => ({
    l: pw(add(t, k), 2), r: add(e2, o2),
    left: [
      row(add(t2, mul(two, t, k), k2), how(EXPAND, '(a + b)² = a² + 2ab + b²'), [add(t2, k2), 'The middle term 2ab is missing.'], [add(t2, mul(t, k), k2), 'The middle term is 2ab, not ab.']),
      row(add(t2, two, k2), by(RECIP, [mul(t, k), one]), [add(t2, k2), 'A number times its reciprocal is 1, not 0.'], [add(t2, one, k2), 'It is 2 × 1 = 2.']),
      row(add(br(add(one, t2)), br(add(one, k2))), how('regroup', 'share the 2 between the squares: 2 = 1 + 1'), [add(br(add(two, t2)), br(add(two, k2))), 'Share the 2: one each, not two each.'], [add(br(sub(one, t2)), br(sub(one, k2))), 'Both squares are added, so they stay positive.']),
      row(add(e2, o2), by(PYTH, pythT, pythK), [add(o2, o2), 'Wrong form: 1 + tan² = sec², and 1 + cot² = csc².'], [add(t2, k2), 'The 1s don’t disappear.']),
    ],
  }),
  ({ t, k, t2, k2, e2, o2 }) => ({
    l: pw(sub(t, k), 2), r: sub(add(e2, o2), four),
    left: [
      row(sum([1, t2], [-1, mul(two, t, k)], [1, k2]), how(EXPAND, '(a − b)² = a² − 2ab + b²'), [sub(t2, k2), '(a − b)² is not a² − b².'], [sum([1, t2], [-1, mul(two, t, k)], [-1, k2]), 'The last term is (−b)² = +b².']),
      row(sum([1, t2], [-1, two], [1, k2]), by(RECIP, [mul(t, k), one]), [add(t2, k2), 'A number times its reciprocal is 1, not 0.'], [sum([1, t2], [-1, one], [1, k2]), 'It is 2 × 1 = 2.']),
      row(sum([1, br(sub(e2, one))], [-1, two], [1, br(sub(o2, one))]), by(PYTH, [t2, sub(e2, one)], [k2, sub(o2, one)]), [sum([1, br(add(e2, one))], [-1, two], [1, br(add(o2, one))]), 'Wrong form: 1 + tan² = sec², so tan² = sec² − 1.'], [sum([1, br(sub(one, e2))], [-1, two], [1, br(sub(one, o2))]), 'Check the order: tan² = sec² − 1.']),
      row(sub(add(e2, o2), four), how(LIKE, '−1 − 2 − 1 = −4'), [add(e2, o2), 'The numbers don’t cancel: −1 − 2 − 1.'], [sub(add(e2, o2), two), 'Count both −1s as well.']),
    ],
  }),
  ({ e, t, e2, t2, pythT }) => ({
    l: mul(sub(e, t), add(e, t)), r: one,
    left: [
      row(sub(e2, t2), how(DIFF, '(a − b)(a + b) = a² − b²'), [add(e2, t2), 'The last term is (−b)(+b) = −b².'], [sum([1, e2], [-1, mul(two, e, t)], [1, t2]), 'That is (a − b)². Here the signs are different, so the middle terms cancel.']),
      row(sub(br(add(one, t2)), t2), by(PYTH, [pythT[1], pythT[0]]), [sub(br(sub(one, t2)), t2), 'Wrong form: sec² = 1 + tan².'], [sub(br(sub(t2, one)), t2), 'Wrong form: sec² = 1 + tan².']),
      row(one, how(LIKE, 'the squares cancel'), [zero, 'Only the squares cancel. The 1 is left.'], [add(one, mul(two, t2)), 'One square is added and the other is subtracted.']),
    ],
  }),
  ({ s, c, s2, c2, sc, sc2, pyth }) => ({
    l: frac(sub(pw(add(s, c), 2), one), sc), r: two,
    left: [
      row(frac(sub(add(s2, sc2, c2), one), sc), how(EXPAND, '(a + b)² = a² + 2ab + b²'), [frac(sub(add(s2, c2), one), sc), 'The middle term 2ab is missing.'], [frac(sub(add(s2, sc, c2), one), sc), 'The middle term is 2ab, not ab.']),
      row(frac(sub(add(one, sc2), one), sc), by(PYTH, pyth), [frac(sub(sc2, one), sc), 'sin² + cos² is 1, not 0.'], [frac(sub(add(two, sc2), one), sc), 'sin² + cos² is 1 altogether, not 1 each.']),
      row(frac(sc2, sc), how(LIKE, '1 − 1 = 0'), [frac(add(two, sc2), sc), 'It is 1 − 1, not 1 + 1.'], [frac(sub(sc2, two), sc), '1 − 1 = 0.']),
      row(two, how(CANCEL, 'the same product is on the top and the bottom'), [sc2, 'The product cancels.'], [one, 'The 2 is still there.']),
    ],
  }),
  ({ s, c, s2, c2, one2, pyth }, g, rng) => {
    const [a, b] = rng.pick([[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2], [3, 4], [4, 3], [1, 4], [2, 5], [5, 2]] as const)
    const A = a * a, B = b * b, N = A + B
    const mid = mult(2 * a * b, mul(s, c)), as = mult(a, s), bc = mult(b, c), bs = mult(b, s), ac = mult(a, c)
    const m = -g as G
    return {
      l: add(pw(sum([1, as], [g, bc]), 2), pw(sum([1, bs], [m, ac]), 2)), r: num(N),
      left: [
        row(sum([1, mult(A, s2)], [g, mid], [1, mult(B, c2)], [1, mult(B, s2)], [m, mid], [1, mult(A, c2)]), how(EXPAND, '(a ± b)² = a² ± 2ab + b²'), [sum([1, mult(A, s2)], [g, mult(B, c2)], [1, mult(B, s2)], [m, mult(A, c2)]), 'Both middle terms 2ab are missing.'], [sum([1, mult(a, s2)], [g, mid], [1, mult(b, c2)], [1, mult(b, s2)], [m, mid], [1, mult(a, c2)]), 'Square the numbers too.']),
        row(add(mult(N, s2), mult(N, c2)), how(LIKE, 'the middle terms add to 0'), [sum([1, mult(N, s2)], [1, mult(4 * a * b, mul(s, c))], [1, mult(N, c2)]), 'The middle terms have opposite signs, so they cancel.'], [sum([1, mult(N, s2)], [-1, mult(N, c2)]), 'All four squares are added.']),
        row(mul(num(N), one2), how(FACTOR, `take out ${N}`), [mul(num(2 * N), one2), `Both terms share one ${N}: take it out once.`], [mul(num(N), sub(s2, c2)), 'Keep the plus sign.']),
        row(num(N), by(PYTH, pyth), [num(2 * N), 'The bracket is 1, not 2.'], [zero, 'The bracket is 1, not 0.']),
      ],
    }
  },
  ({ t, t2, e2, o2, pythT }, g) => ({
    l: pw(sum([1, one], [g, t]), 2), r: sum([1, e2], [g, mul(two, t)]),
    left: [
      row(sum([1, one], [g, mul(two, t)], [1, t2]), how(EXPAND, '(1 ± b)² = 1 ± 2b + b²'), [sum([1, one], [g, t2]), 'The middle term is missing.'], [sum([1, one], [g, t], [1, t2]), 'The middle term is 2ab, not ab.']),
      row(sum([1, e2], [g, mul(two, t)]), by(PYTH, pythT), [sum([1, o2], [g, mul(two, t)]), 'Wrong form: tan goes with sec, and cot goes with csc.'], [sum([1, one], [g, mul(two, t)]), '1 + tan² is sec², not 1.']),
    ],
  }),
]

/* ---------- 2. factoring ---------- */
const factoring: Make[] = [
  ({ s, c, s2, s4, c2, isC2 }) => ({
    l: sub(s2, s4), r: mul(s2, c2),
    left: [
      row(mul(s2, sub(one, s2)), how(FACTOR, 'take out the square both terms share'), [mul(s2, sub(one, s)), 'The fourth power is the square times the square.'], [mul(s2, sub(s2, one)), 'Check the order: 1 comes first.']),
      row(mul(s2, c2), by(PYTH, isC2), [mul(s2, s2), 'Wrong form: 1 − sin² = cos², and 1 − cos² = sin².'], [mul(s2, c), 'Keep the square.']),
    ],
  }),
  ({ s2, c2, s4, c4, pyth }) => ({
    l: sub(s4, c4), r: sub(s2, c2),
    left: [
      row(mul(sub(s2, c2), add(s2, c2)), how(DIFF, 'a² − b² = (a − b)(a + b)'), [pw(sub(s2, c2), 2), 'That is (a − b)². One bracket needs a plus.'], [mul(add(s2, c2), add(s2, c2)), 'One bracket needs a minus.']),
      row(mul(sub(s2, c2), br(one)), by(PYTH, pyth), [mul(sub(s2, c2), br(zero)), 'sin² + cos² is 1, not 0.'], [br(one), 'Only the bracket with the plus is 1.']),
      row(sub(s2, c2), how('multiply by 1', 'nothing changes'), [sub(c2, s2), 'Keep the order.'], [one, 'This bracket has a minus, so it is not 1.']),
    ],
  }),
  ({ s, k2, s2, c2, o, o2, e, pythK, rO, rO2 }) => ({
    l: add(s, mul(s, k2)), r: o,
    left: [
      row(mul(s, add(one, k2)), how(FACTOR, 'take out the ratio both terms share'), [mul(s, k2), 'Taking it out of the first term leaves 1, not 0.'], [mul(s2, add(one, k2)), 'Take it out once, not twice.']),
      row(mul(s, o2), by(PYTH, pythK), [mul(s, c2), 'Wrong form: 1 + cot² = csc², and 1 + tan² = sec².'], [mul(s, br(sub(o2, one))), 'That is cot² on its own. 1 + cot² is csc².']),
      row(mul(s, frac(one, s2)), by(RECIP, rO2), [mul(s, frac(one, c2)), 'csc goes with sin, and sec goes with cos.'], [mul(s, s2), 'The reciprocal goes underneath.']),
      row(frac(one, s), how(CANCEL, 'one factor cancels'), [frac(one, s2), 'One factor cancels from the bottom.'], [s, 'What is left is underneath.']),
      row(o, by(RECIP, [rO[1], rO[0]]), [e, 'csc goes with sin, and sec goes with cos.'], [s, '1 over sin is csc, not sin.']),
    ],
  }),
  ({ c2, t2, e2, s2, o2, pythT, rE2 }) => ({
    l: add(c2, mul(c2, t2)), r: one,
    left: [
      row(mul(c2, add(one, t2)), how(FACTOR, 'take out the square both terms share'), [mul(c2, t2), 'Taking it out of the first term leaves 1, not 0.'], [mul(two, c2, add(one, t2)), 'Take it out once: there is no 2.']),
      row(mul(c2, e2), by(PYTH, pythT), [mul(c2, o2), 'Wrong form: 1 + tan² = sec², and 1 + cot² = csc².'], [mul(c2, s2), 'Wrong form: 1 + tan² = sec².']),
      row(mul(c2, frac(one, c2)), by(RECIP, rE2), [mul(c2, frac(one, s2)), 'sec goes with cos, and csc goes with sin.'], [mul(c2, c2), 'The reciprocal goes underneath.']),
      row(one, how(CANCEL, 'the top and the bottom are the same'), [zero, 'Something divided by itself is 1, not 0.'], [c2, 'Both squares cancel.']),
    ],
  }),
  ({ e4, t4, e2, t2, pythT }) => ({
    l: sub(e4, t4), r: add(e2, t2),
    left: [
      row(mul(sub(e2, t2), add(e2, t2)), how(DIFF, 'a² − b² = (a − b)(a + b)'), [pw(sub(e2, t2), 2), 'That is (a − b)². One bracket needs a plus.'], [mul(add(e2, t2), add(e2, t2)), 'One bracket needs a minus.']),
      row(mul(br(one), add(e2, t2)), by(PYTH, [sub(e2, t2), one], pythT), [mul(br(num(-1)), add(e2, t2)), 'Wrong form: sec² − tan² = +1.'], [mul(br(zero), add(e2, t2)), 'sec² − tan² is 1, not 0.']),
      row(add(e2, t2), how('multiply by 1', 'nothing changes'), [sub(e2, t2), 'The bracket that is left has a plus.'], [one, 'Only the other bracket was 1.']),
    ],
  }),
  ({ e, e2, s2, c2, o2, t2, isC2, rE2 }) => ({
    l: sub(e2, mul(e2, s2)), r: one,
    left: [
      row(mul(e2, sub(one, s2)), how(FACTOR, 'take out the square both terms share'), [mul(e2, sub(s2, one)), 'Check the order: 1 comes first.'], [mul(e, sub(one, s2)), 'Take out the whole square.']),
      row(mul(e2, c2), by(PYTH, isC2), [mul(e2, s2), 'Wrong form: 1 − sin² = cos², and 1 − cos² = sin².'], [mul(e2, t2), '1 − sin² is cos².']),
      row(mul(frac(one, c2), c2), by(RECIP, rE2), [mul(frac(one, s2), c2), 'sec goes with cos, and csc goes with sin.'], [mul(o2, c2), 'sec² is 1 over cos².']),
      row(one, how(CANCEL, 'the top and the bottom are the same'), [zero, 'Something divided by itself is 1, not 0.'], [c2, 'Both squares cancel.']),
    ],
  }),
  ({ s, c, c2, s2, isC2 }, g) => {
    const d = sum([1, one], [g, s]), other = sum([1, one], [-g as G, s])
    return {
      l: frac(c2, d), r: other,
      left: [
        row(frac(sub(one, s2), d), by(PYTH, [isC2[1], isC2[0]]), [frac(add(one, s2), d), 'Wrong form: cos² = 1 − sin², with a minus.'], [sum([1, c2], [g, frac(c2, s)]), 'You can’t split up a denominator that is a sum.']),
        row(frac(mul(sub(one, s), add(one, s)), d), how(DIFF, '1 − b² = (1 − b)(1 + b)'), [frac(pw(other, 2), d), 'That is (a − b)² or (a + b)². The two brackets need different signs.'], [frac(mul(sub(one, s), add(one, c)), d), 'Both brackets use the same ratio.']),
        row(other, how(CANCEL, 'the bracket on the bottom cancels'), [d, 'That is the bracket that cancels.'], [one, 'Only one bracket cancels.']),
      ],
    }
  },
  ({ s, s3, c2, s2, pyth }) => ({
    l: add(s3, mul(s, c2)), r: s,
    left: [
      row(mul(s, add(s2, c2)), how(FACTOR, 'take out the ratio both terms share'), [mul(s, add(s, c2)), 'The cube is the ratio times its square.'], [mul(s2, add(s, c2)), 'The second term has only one of these to take out.']),
      row(mul(s, br(one)), by(PYTH, pyth), [mul(s, br(zero)), 'sin² + cos² is 1, not 0.'], [mul(s, br(two)), 'sin² + cos² is 1 altogether, not 1 each.']),
      row(s, how('multiply by 1', 'nothing changes'), [one, 'The factor in front is still there.'], [s3, 'Multiplying by 1 changes nothing.']),
    ],
  }),
  ({ s, c, s2, c2 }, g) => {
    const d = sum([1, s], [g, c]), other = sum([1, s], [-g as G, c])
    return {
      l: frac(sub(s2, c2), d), r: other,
      left: [
        row(frac(mul(sub(s, c), add(s, c)), d), how(DIFF, 'a² − b² = (a − b)(a + b)'), [frac(pw(other, 2), d), 'The two brackets need different signs.'], [frac(one, d), 'sin² + cos² is 1. This one has a minus.']),
        row(other, how(CANCEL, 'the bracket on the bottom cancels'), [d, 'That is the bracket that cancels.'], [frac(other, d), 'The bracket on the bottom cancels too.']),
      ],
    }
  },
  ({ e2, t2, t4, o2, isT2 }) => ({
    l: sub(mul(e2, t2), t2), r: t4,
    left: [
      row(mul(t2, sub(e2, one)), how(FACTOR, 'take out the square both terms share'), [mul(t2, e2), 'Taking it out of the last term leaves 1, not 0.'], [mul(t2, sub(one, e2)), 'Check the order: the 1 is subtracted.']),
      row(mul(t2, t2), by(PYTH, isT2), [mul(t2, o2), 'Wrong form: sec² − 1 = tan², and csc² − 1 = cot².'], [mul(t2, br(one)), 'sec² − 1 is not 1.']),
      row(t4, how('exponent law', 'a² × a² = a⁴'), [mul(two, t2), 'Multiplying adds the exponents. It doesn’t double the term.'], [t2, 'There are two factors: add the exponents.']),
    ],
  }),
  ({ s, s2, s4, c, c2, c4, isC2 }) => ({
    l: add(sub(one, mul(two, s2)), s4), r: c4,
    left: [
      row(pw(sub(one, s2), 2), how('perfect square', 'a² − 2ab + b² = (a − b)²'), [mul(sub(one, s2), add(one, s2)), 'That gives a² − b², with no middle term.'], [pw(sub(one, s), 2), 'b² is the fourth power, so b is the square.']),
      row(pw(c2, 2), by(PYTH, isC2), [pw(s2, 2), 'Wrong form: 1 − sin² = cos², and 1 − cos² = sin².'], [pw(c, 2), 'Keep the square inside the bracket.']),
      row(c4, how('exponent law', '(a²)² = a⁴'), [c2, 'Multiply the exponents: 2 × 2 = 4.'], [mul(two, c2), 'Squaring a square gives a fourth power, not a double.']),
    ],
  }),
  ({ s2, c2, c4, isS2 }) => ({
    l: frac(sub(one, c4), s2), r: add(one, c2),
    left: [
      row(frac(mul(sub(one, c2), add(one, c2)), s2), how(DIFF, '1 − b² = (1 − b)(1 + b)'), [frac(pw(sub(one, c2), 2), s2), 'The two brackets need different signs.'], [frac(s2, s2), 'That works for 1 − cos², not for a fourth power.']),
      row(frac(mul(s2, add(one, c2)), s2), by(PYTH, isS2), [frac(mul(c2, add(one, c2)), s2), 'Wrong form: 1 − cos² = sin², and 1 − sin² = cos².'], [frac(mul(s2, s2), s2), '1 + cos² is not sin². The sign matters.']),
      row(add(one, c2), how(CANCEL, 'the square on the bottom cancels'), [sub(one, c2), 'Keep the plus sign.'], [c2, 'Cancel the factor, not the 1.']),
    ],
  }),
  ({ s, s2, s3, c2, isS2 }) => ({
    l: sub(s, mul(s, c2)), r: s3,
    left: [
      row(mul(s, sub(one, c2)), how(FACTOR, 'take out the ratio both terms share'), [mul(s, sub(c2, one)), 'Check the order: 1 comes first.'], [mul(s, c2), 'Taking it out of the first term leaves 1, not 0.']),
      row(mul(s, s2), by(PYTH, isS2), [mul(s, c2), 'Wrong form: 1 − cos² = sin², and 1 − sin² = cos².'], [mul(s, s), 'Keep the square.']),
      row(s3, how('exponent law', 'a × a² = a³'), [s2, 'Add the exponents: 1 + 2 = 3.'], [mul(two, s), 'Multiplying adds the exponents. It doesn’t add the terms.']),
    ],
  }),
]

/* ---------- 3. splitting a fraction ---------- */
const splitting: Make[] = [
  ({ s, c, t, k, e, qT }, g) => ({
    l: frac(sum([1, s], [g, c]), c), r: sum([1, t], [g, one]),
    left: [
      row(sum([1, frac(s, c)], [g, frac(c, c)]), how(SPLIT, 'each term on the top goes over the bottom'), [sum([1, frac(s, c)], [g, c]), 'Both terms get divided, not only the first.'], [s, 'You can only cancel factors. Here it is a term being added or subtracted.']),
      row(sum([1, frac(s, c)], [g, one]), how(CANCEL, 'something over itself is 1'), [frac(s, c), 'Something over itself is 1, not 0.'], [sum([1, frac(s, c)], [g, c]), 'Something over itself is 1.']),
      row(sum([1, t], [g, one]), by(QUOT, [qT[1], qT[0]]), [sum([1, k], [g, one]), 'sin over cos is tan. cos over sin is cot.'], [sum([1, e], [g, one]), 'The top is not 1, so it is not a reciprocal ratio.']),
    ],
  }),
  ({ t, k, c }, g) => ({
    l: frac(sum([1, one], [g, t]), t), r: sum([1, k], [g, one]),
    left: [
      row(sum([1, frac(one, t)], [g, frac(t, t)]), how(SPLIT, 'each term on the top goes over the bottom'), [sum([1, frac(one, t)], [g, t]), 'Both terms get divided, not only the first.'], [one, 'You can only cancel factors. Here it is a term being added or subtracted.']),
      row(sum([1, frac(one, t)], [g, one]), how(CANCEL, 'something over itself is 1'), [frac(one, t), 'Something over itself is 1, not 0.'], [sum([1, frac(one, t)], [g, t]), 'Something over itself is 1.']),
      row(sum([1, k], [g, one]), by(RECIP, [frac(one, t), k]), [sum([1, t], [g, one]), 'The reciprocal of tan is cot.'], [sum([1, c], [g, one]), '1 over tan is cot.']),
    ],
  }),
  ({ e, c, c2, s2, isS2 }) => ({
    l: frac(sub(e, c), e), r: s2,
    left: [
      row(sub(frac(e, e), frac(c, e)), how(SPLIT, 'each term on the top goes over the bottom'), [sub(frac(e, e), c), 'Both terms get divided, not only the first.'], [sub(e, frac(c, e)), 'Both terms get divided, not only the second.']),
      row(sub(one, mul(c, c)), by(RECIP, [frac(one, e), c]), [sub(one, frac(c, c)), 'Dividing by sec is the same as multiplying by cos.'], [sub(zero, mul(c, c)), 'Something over itself is 1, not 0.']),
      row(sub(one, c2), how('exponent law', 'a × a = a²'), [sub(one, mul(two, c)), 'a × a is a², not 2a.'], [sub(one, c), 'There are two factors, so it is squared.']),
      row(s2, by(PYTH, isS2), [c2, 'Wrong form: 1 − cos² = sin², and 1 − sin² = cos².'], [add(one, s2), 'Wrong form: 1 − cos² = sin².']),
    ],
  }),
  ({ s, c, e, o, t, k, rE, qT }, g) => ({
    l: frac(sum([1, one], [g, s]), c), r: sum([1, e], [g, t]),
    left: [
      row(sum([1, frac(one, c)], [g, frac(s, c)]), how(SPLIT, 'each term on the top goes over the bottom'), [sum([1, frac(one, c)], [g, s]), 'Both terms get divided, not only the first.'], [sum([1, one], [g, frac(s, c)]), 'Both terms get divided, not only the second.']),
      row(sum([1, e], [g, t]), by(`${RECIP} and ${QUOT}`, [rE[1], rE[0]], [qT[1], qT[0]]), [sum([1, o], [g, t]), 'sec goes with cos, and csc goes with sin.'], [sum([1, e], [g, k]), 'sin over cos is tan. cos over sin is cot.']),
    ],
  }),
  ({ s, c, sc, e, o, rE, rO }, g) => ({
    l: frac(sum([1, s], [g, c]), sc), r: sum([1, e], [g, o]),
    left: [
      row(sum([1, frac(s, sc)], [g, frac(c, sc)]), how(SPLIT, 'each term on the top goes over the whole bottom'), [sum([1, frac(s, s)], [g, frac(c, c)]), 'Each term goes over the whole bottom, not part of it.'], [sum([1, frac(s, sc)], [g, c]), 'Both terms get divided, not only the first.']),
      row(sum([1, frac(one, c)], [g, frac(one, s)]), how(CANCEL, 'one factor cancels in each fraction'), [sum([1, c], [g, s]), 'What is left stays underneath, with 1 on top.'], [sum([1, frac(one, c)], [g, frac(one, c)]), 'In the second fraction, the other factor is left.']),
      row(sum([1, e], [g, o]), by(RECIP, [rE[1], rE[0]], [rO[1], rO[0]]), [sum([1, c], [g, s]), '1 over cos is sec, not cos.'], [sum([1, e], [g, e]), 'sec goes with cos, and csc goes with sin.']),
    ],
  }),
  ({ s, c, c2, t, k, e, qT }, g) => ({
    l: frac(sum([1, c2], [g, s]), c), r: sum([1, c], [g, t]),
    left: [
      row(sum([1, frac(c2, c)], [g, frac(s, c)]), how(SPLIT, 'each term on the top goes over the bottom'), [sum([1, frac(c2, c)], [g, s]), 'You can only cancel factors of the whole top. Both terms get divided.'], [sum([1, c2], [g, frac(s, c)]), 'Both terms get divided, not only the second.']),
      row(sum([1, c], [g, frac(s, c)]), how(CANCEL, 'one factor cancels in the first fraction'), [sum([1, one], [g, frac(s, c)]), 'The top has two factors, so one is left.'], [sum([1, frac(one, c)], [g, frac(s, c)]), 'The factor that is left stays on the top.']),
      row(sum([1, c], [g, t]), by(QUOT, [qT[1], qT[0]]), [sum([1, c], [g, k]), 'sin over cos is tan. cos over sin is cot.'], [sum([1, c], [g, e]), 'The top is not 1, so it is not a reciprocal ratio.']),
    ],
  }),
  ({ s, s2, c2, o, o2, k2, e2, t2, rO, rO2, isK2 }) => ({
    l: frac(sub(o, s), s), r: k2,
    left: [
      row(sub(frac(o, s), frac(s, s)), how(SPLIT, 'each term on the top goes over the bottom'), [sub(frac(o, s), s), 'Both terms get divided, not only the first.'], [o, 'You can only cancel factors. Here it is a term being subtracted.']),
      row(sub(frac(one, s2), one), by(RECIP, rO, [frac(o, s), frac(one, s2)]), [sub(one, one), 'csc is 1 over sin, so dividing by sin puts another sin underneath.'], [frac(one, s2), 'Something over itself is 1, not 0.']),
      row(sub(o2, one), by(RECIP, [rO2[1], rO2[0]]), [sub(e2, one), 'csc goes with sin, and sec goes with cos.'], [sub(s2, one), '1 over sin² is csc², not sin².']),
      row(k2, by(PYTH, isK2), [t2, 'Wrong form: csc² − 1 = cot², and sec² − 1 = tan².'], [c2, 'Wrong form: 1 − sin² = cos². This one uses csc².']),
    ],
  }),
  ({ t, k, k2, o2, e2, c2, pythK }) => ({
    l: frac(add(t, k), t), r: o2,
    left: [
      row(add(frac(t, t), frac(k, t)), how(SPLIT, 'each term on the top goes over the bottom'), [k, 'You can only cancel factors. Here it is a term being added.'], [add(frac(t, t), k), 'Both terms get divided, not only the first.']),
      row(add(one, mul(k, k)), by(RECIP, [frac(one, t), k]), [add(one, one), 'cot over tan is not 1: they are different ratios.'], [mul(k, k), 'Something over itself is 1, not 0.']),
      row(add(one, k2), how('exponent law', 'a × a = a²'), [add(one, mul(two, k)), 'a × a is a², not 2a.'], [add(one, k), 'There are two factors, so it is squared.']),
      row(o2, by(PYTH, pythK), [e2, 'Wrong form: 1 + cot² = csc², and 1 + tan² = sec².'], [c2, 'Wrong form: 1 + cot² = csc².']),
    ],
  }),
  ({ s, c, s2, sc, t, k, e, qT }, g) => ({
    l: frac(sum([1, s2], [g, sc]), sc), r: sum([1, t], [g, one]),
    left: [
      row(sum([1, frac(s2, sc)], [g, frac(sc, sc)]), how(SPLIT, 'each term on the top goes over the whole bottom'), [s2, 'You can only cancel factors. Here it is a term being added or subtracted.'], [sum([1, frac(s2, sc)], [g, sc]), 'Both terms get divided, not only the first.']),
      row(sum([1, frac(s, c)], [g, one]), how(CANCEL, 'one factor cancels first, and the second fraction is 1'), [sum([1, frac(one, c)], [g, one]), 'The top has two factors, so one is left.'], [frac(s, c), 'Something over itself is 1, not 0.']),
      row(sum([1, t], [g, one]), by(QUOT, [qT[1], qT[0]]), [sum([1, k], [g, one]), 'sin over cos is tan. cos over sin is cot.'], [sum([1, e], [g, one]), 'The top is not 1, so it is not a reciprocal ratio.']),
    ],
  }),
  ({ e2, c2, s2, isS2 }) => ({
    l: frac(sub(e2, one), e2), r: s2,
    left: [
      row(sub(frac(e2, e2), frac(one, e2)), how(SPLIT, 'each term on the top goes over the bottom'), [sub(frac(e2, e2), one), 'Both terms get divided, not only the first.'], [sub(e2, frac(one, e2)), 'Both terms get divided, not only the second.']),
      row(sub(one, c2), by(RECIP, [frac(one, e2), c2]), [sub(one, s2), 'sec goes with cos, and csc goes with sin.'], [sub(zero, c2), 'Something over itself is 1, not 0.']),
      row(s2, by(PYTH, isS2), [c2, 'Wrong form: 1 − cos² = sin², and 1 − sin² = cos².'], [add(one, s2), 'Wrong form: 1 − cos² = sin².']),
    ],
  }),
  ({ e, o, s, c }, g) => ({
    l: frac(sum([1, e], [g, o]), mul(e, o)), r: sum([1, s], [g, c]),
    left: [
      row(sum([1, frac(e, mul(e, o))], [g, frac(o, mul(e, o))]), how(SPLIT, 'each term on the top goes over the whole bottom'), [sum([1, frac(e, e)], [g, frac(o, o)]), 'Each term goes over the whole bottom, not part of it.'], [sum([1, frac(e, mul(e, o))], [g, o]), 'Both terms get divided, not only the first.']),
      row(sum([1, frac(one, o)], [g, frac(one, e)]), how(CANCEL, 'one factor cancels in each fraction'), [sum([1, o], [g, e]), 'What is left stays underneath, with 1 on top.'], [sum([1, frac(one, o)], [g, frac(one, o)]), 'In the second fraction, the other factor is left.']),
      row(sum([1, s], [g, c]), by(RECIP, [frac(one, o), s], [frac(one, e), c]), [sum([1, s], [g, s]), 'csc goes with sin, and sec goes with cos.'], [sum([1, o], [g, e]), '1 over csc is sin, not csc.']),
    ],
  }),
]

/* ---------- 4. working both sides ---------- */
const pythOne = (F: ReturnType<typeof ratios>): Row => row(one, by(PYTH, F.pyth), [zero, 'sin² + cos² is 1, not 0.'], [two, 'sin² + cos² is 1 altogether, not 1 each.'])
const bothSides: Make[] = [
  (F) => {
    const { s2, c2, t2, e2, isC2, pythT, rE2 } = F
    return {
      l: mul(sub(one, s2), add(one, t2)), r: add(s2, c2),
      left: [
        row(mul(c2, e2), by(PYTH, isC2, pythT), [mul(s2, e2), 'Wrong form: 1 − sin² = cos², and 1 − cos² = sin².'], [mul(c2, t2), '1 + tan² is sec², not tan².']),
        row(mul(c2, frac(one, c2)), by(RECIP, rE2), [mul(c2, frac(one, s2)), 'sec goes with cos, and csc goes with sin.'], [mul(c2, c2), 'The reciprocal goes underneath.']),
        row(one, how(CANCEL, 'the top and the bottom are the same'), [zero, 'Something divided by itself is 1, not 0.'], [c2, 'Both squares cancel.']),
      ],
      right: [pythOne(F)],
    }
  },
  ({ s2, s4, c2, t2, isS2, qT2, qK2 }) => ({
    l: sub(t2, s2), r: mul(t2, s2),
    left: [
      row(sub(frac(s2, c2), s2), by(QUOT, qT2), [sub(qK2[1], s2), 'tan is sin over cos, and cot is cos over sin.'], [sub(frac(one, c2), s2), 'That is a reciprocal ratio, with 1 on top.']),
      row(frac(sub(s2, mul(s2, c2)), c2), how(CD, 'multiply the second term by the bottom over itself'), [frac(sub(s2, s2), c2), 'Multiply the top of the second term as well.'], [frac(sub(s2, c2), c2), 'The second top is the product, not only the new bottom.']),
      row(frac(mul(s2, sub(one, c2)), c2), how(FACTOR, 'take out the square both terms share'), [frac(mul(s2, sub(c2, one)), c2), 'Check the order: 1 comes first.'], [sub(s2, s2), 'You can only cancel factors of the whole top.']),
      row(frac(mul(s2, s2), c2), by(PYTH, isS2), [frac(mul(s2, c2), c2), 'Wrong form: 1 − cos² = sin², and 1 − sin² = cos².'], [frac(s2, c2), '1 − cos² is sin², not 1.']),
      row(frac(s4, c2), how('exponent law', 'a² × a² = a⁴'), [frac(s2, c2), 'Add the exponents: 2 + 2 = 4.'], [frac(mul(two, s2), c2), 'Multiplying adds the exponents. It doesn’t double the term.']),
    ],
    right: [
      row(mul(frac(s2, c2), s2), by(QUOT, qT2), [mul(qK2[1], s2), 'tan is sin over cos, and cot is cos over sin.'], [mul(frac(one, c2), s2), 'That is a reciprocal ratio, with 1 on top.']),
      row(frac(s4, c2), how('exponent law', 'a² × a² = a⁴'), [frac(s4, mul(c2, s2)), 'The second factor goes on the top only.'], [frac(mul(two, s2), c2), 'Multiplying adds the exponents. It doesn’t double the term.']),
    ],
  }),
  ({ s, c, s2, c2, sc, t, k, e, o, qT, qK, rE, rO, pyth }) => ({
    l: add(t, k), r: mul(e, o),
    left: [
      row(add(frac(s, c), frac(c, s)), by(QUOT, qT, qK), [add(frac(s, c), frac(s, c)), 'The second ratio is the other way up.'], [add(frac(one, c), frac(one, s)), 'Those are reciprocal ratios, with 1 on top.']),
      row(frac(add(s2, c2), sc), how(CD, 'multiply each top by the other bottom'), [frac(add(s, c), add(c, s)), 'Don’t add the tops and the bottoms.'], [frac(add(s, c), sc), 'Multiply each top by the other bottom as well.']),
      row(frac(one, sc), by(PYTH, pyth), [frac(zero, sc), 'sin² + cos² is 1, not 0.'], [frac(two, sc), 'sin² + cos² is 1 altogether, not 1 each.']),
    ],
    right: [
      row(mul(frac(one, c), frac(one, s)), by(RECIP, rE, rO), [mul(frac(one, c), frac(one, c)), 'sec goes with cos, and csc goes with sin.'], [mul(c, s), 'The reciprocals go underneath, with 1 on top.']),
      row(frac(one, sc), how('multiply the fractions', 'top × top, bottom × bottom'), [frac(one, add(s, c)), 'Multiply the bottoms. Don’t add them.'], [frac(two, sc), '1 × 1 = 1, not 2.']),
    ],
  }),
  ({ s2, c2, e2, o2, rE2, rO2, pyth }) => ({
    l: add(e2, o2), r: mul(e2, o2),
    left: [
      row(add(frac(one, c2), frac(one, s2)), by(RECIP, rE2, rO2), [add(frac(one, c2), frac(one, c2)), 'sec goes with cos, and csc goes with sin.'], [add(c2, s2), 'The reciprocals go underneath, with 1 on top.']),
      row(frac(add(s2, c2), mul(s2, c2)), how(CD, 'multiply each top by the other bottom'), [frac(two, add(s2, c2)), 'Don’t add the tops and the bottoms.'], [frac(two, mul(s2, c2)), 'Multiply each top by the other bottom as well.']),
      row(frac(one, mul(s2, c2)), by(PYTH, pyth), [frac(zero, mul(s2, c2)), 'sin² + cos² is 1, not 0.'], [one, 'Only the top is 1. The bottom is a product.']),
    ],
    right: [
      row(mul(frac(one, c2), frac(one, s2)), by(RECIP, rE2, rO2), [mul(frac(one, c2), frac(one, c2)), 'sec goes with cos, and csc goes with sin.'], [mul(c2, s2), 'The reciprocals go underneath, with 1 on top.']),
      row(frac(one, mul(s2, c2)), how('multiply the fractions', 'top × top, bottom × bottom'), [frac(one, add(s2, c2)), 'Multiply the bottoms. Don’t add them.'], [frac(two, mul(s2, c2)), '1 × 1 = 1, not 2.']),
    ],
  }),
  ({ s, c, s2, c2, t, e, qT, rE, isS2 }) => ({
    l: mul(s, t), r: sub(e, c),
    left: [
      row(mul(s, frac(s, c)), by(QUOT, qT), [mul(s, frac(c, s)), 'tan is sin over cos, and cot is cos over sin.'], [mul(s, frac(one, c)), 'That is a reciprocal ratio, with 1 on top.']),
      row(frac(s2, c), how('multiply', 'a × a = a²'), [frac(mul(two, s), c), 'a × a is a², not 2a.'], [frac(s2, mul(s, c)), 'The first factor multiplies the top only.']),
    ],
    right: [
      row(sub(frac(one, c), c), by(RECIP, rE), [sub(frac(one, s), c), 'sec goes with cos, and csc goes with sin.'], [sub(frac(s, c), c), 'That is tan or cot. A reciprocal ratio has 1 on top.']),
      row(frac(sub(one, c2), c), how(CD, 'multiply the second term by the bottom over itself'), [frac(sub(one, c), c), 'Multiply the top of the second term as well.'], [sub(one, c2), 'Keep the denominator.']),
      row(frac(s2, c), by(PYTH, isS2), [frac(c2, c), 'Wrong form: 1 − cos² = sin², and 1 − sin² = cos².'], [frac(s, c), 'Keep the square.']),
    ],
  }),
  ({ s, c, s2, c2, sc, t, k, e, o, rE, rO, qT, qK, isS2, isC2, pyth }) => ({
    l: mul(sub(e, c), sub(o, s)), r: frac(one, add(t, k)),
    left: [
      row(mul(sub(frac(one, c), c), sub(frac(one, s), s)), by(RECIP, rE, rO), [mul(sub(frac(one, s), c), sub(frac(one, c), s)), 'sec goes with cos, and csc goes with sin.'], [mul(sub(frac(s, c), c), sub(frac(c, s), s)), 'Those are tan and cot. Reciprocal ratios have 1 on top.']),
      row(mul(frac(sub(one, c2), c), frac(sub(one, s2), s)), how(CD, 'in each bracket'), [mul(frac(sub(one, c), c), frac(sub(one, s), s)), 'Multiply the top of the second term as well.'], [mul(sub(one, c2), sub(one, s2)), 'Keep the denominators.']),
      row(mul(frac(s2, c), frac(c2, s)), by(PYTH, isS2, isC2), [mul(frac(add(one, s2), c), frac(add(one, c2), s)), 'Wrong form: 1 − cos² = sin².'], [mul(frac(s, c), frac(c, s)), 'Keep the squares.']),
      row(sc, how(CANCEL, 'one of each cancels'), [one, 'The tops are squared, so one of each is left.'], [mul(s2, c2), 'One of each cancels with the bottoms.']),
    ],
    right: [
      row(frac(one, add(frac(s, c), frac(c, s))), by(QUOT, qT, qK), [add(frac(c, s), frac(s, c)), 'You can’t flip each term of a sum separately.'], [frac(one, add(frac(s, c), frac(s, c))), 'The second ratio is the other way up.']),
      row(frac(one, frac(add(s2, c2), sc)), how(CD, 'multiply each top by the other bottom'), [frac(one, frac(add(s, c), sc)), 'Multiply each top by the other bottom as well.'], [frac(one, frac(two, sc)), 'Multiply each top by the other bottom as well.']),
      row(frac(one, frac(one, sc)), by(PYTH, pyth), [frac(one, frac(two, sc)), 'sin² + cos² is 1 altogether, not 1 each.'], [frac(one, sc), 'The bottom of the big fraction is itself a fraction.']),
      row(sc, how(RECIP, 'dividing by a fraction flips it'), [frac(one, sc), 'Dividing by a fraction flips it.'], [one, 'The product is left after flipping.']),
    ],
  }),
  ({ s, c, s2, c2, sc, sc2, e, o, rE, rO, pyth }, g) => {
    const end = frac(sum([1, one], [g, sc2]), sc)
    return {
      l: frac(pw(sum([1, s], [g, c]), 2), sc), r: sum([1, mul(e, o)], [g, two]),
      left: [
        row(frac(sum([1, s2], [g, sc2], [1, c2]), sc), how(EXPAND, '(a ± b)² = a² ± 2ab + b²'), [frac(sum([1, s2], [g, c2]), sc), 'The middle term 2ab is missing.'], [frac(sum([1, s2], [g, sc], [1, c2]), sc), 'The middle term is 2ab, not ab.']),
        row(end, by(PYTH, pyth), [frac(sum([1, two], [g, sc2]), sc), 'sin² + cos² is 1 altogether, not 1 each.'], [frac(sum([g, sc2]), sc), 'sin² + cos² is 1, not 0.']),
      ],
      right: [
        row(sum([1, mul(frac(one, c), frac(one, s))], [g, two]), by(RECIP, rE, rO), [sum([1, mul(frac(one, c), frac(one, c))], [g, two]), 'sec goes with cos, and csc goes with sin.'], [sum([1, mul(c, s)], [g, two]), 'The reciprocals go underneath, with 1 on top.']),
        row(sum([1, frac(one, sc)], [g, two]), how('multiply the fractions', 'top × top, bottom × bottom'), [sum([1, frac(one, add(s, c))], [g, two]), 'Multiply the bottoms. Don’t add them.'], [sum([1, frac(two, sc)], [g, two]), '1 × 1 = 1, not 2.']),
        row(end, how(CD, 'multiply the 2 by the bottom over itself'), [frac(sum([1, one], [g, two]), sc), 'Multiply the top of the second term as well.'], [sum([1, one], [g, sc2]), 'Keep the denominator.']),
      ],
    }
  },
  ({ s2, c2, t2, e2, pythT, qT2, rE2, pyth }) => {
    const tw = mul(two, s2), end = sub(c2, s2)
    return {
      l: sub(one, tw), r: frac(sub(one, t2), add(one, t2)),
      left: [
        row(sub(add(s2, c2), tw), by(PYTH, [pyth[1], pyth[0]]), [sub(sub(s2, c2), tw), 'Wrong form: 1 = sin² + cos², with a plus.'], [sub(sub(c2, s2), tw), 'Wrong form: 1 = sin² + cos², with a plus.']),
        row(end, by(LIKE, [sub(s2, tw), neg(s2)]), [add(c2, s2), 'One minus two is negative.'], [sub(c2, mul(two, s2)), 'Take the first square into account too.']),
      ],
      right: [
        row(frac(sub(one, t2), e2), by(PYTH, pythT), [sub(one, one), 'You can’t cancel terms that are added or subtracted.'], [frac(e2, e2), 'Wrong form: 1 + tan² = sec². The top has a minus.']),
        row(mul(c2, sub(one, t2)), by(RECIP, rE2), [mul(e2, sub(one, t2)), 'Dividing by sec² is the same as multiplying by cos².'], [mul(s2, sub(one, t2)), 'sec goes with cos, and csc goes with sin.']),
        row(sub(c2, mul(c2, frac(s2, c2))), by(`expand, then ${QUOT}`, qT2), [sub(c2, frac(s2, c2)), 'Multiply both terms in the bracket.'], [sub(c2, mul(c2, frac(c2, s2))), 'tan is sin over cos, and cot is cos over sin.']),
        row(end, how(CANCEL, 'the square on the bottom cancels'), [sub(c2, one), 'The top of that fraction is left.'], [add(c2, s2), 'Keep the minus sign.']),
      ],
    }
  },
  ({ s2, c2, s4, c4, pyth }) => {
    const end = sub(s2, c2), tw = mul(two, c2)
    return {
      l: sub(s4, c4), r: sub(one, tw),
      left: [
        row(mul(sub(s2, c2), add(s2, c2)), how(DIFF, 'a² − b² = (a − b)(a + b)'), [pw(sub(s2, c2), 2), 'That is (a − b)². One bracket needs a plus.'], [mul(add(s2, c2), add(s2, c2)), 'One bracket needs a minus.']),
        row(end, by(PYTH, pyth), [zero, 'sin² + cos² is 1, not 0.'], [mul(two, sub(s2, c2)), 'sin² + cos² is 1 altogether, not 1 each.']),
      ],
      right: [
        row(sub(add(s2, c2), tw), by(PYTH, [pyth[1], pyth[0]]), [sub(sub(s2, c2), tw), 'Wrong form: 1 = sin² + cos², with a plus.'], [sub(sub(c2, s2), tw), 'Wrong form: 1 = sin² + cos², with a plus.']),
        row(end, by(LIKE, [sub(c2, tw), neg(c2)]), [add(s2, c2), 'One minus two is negative.'], [sub(s2, mul(two, c2)), 'Take the first square into account too.']),
      ],
    }
  },
  ({ s2, c2, t2, k2, e2, o2, pythT, pythK, rE2, rO2, isT2, qT2 }) => {
    const end = frac(s2, c2)
    return {
      l: frac(add(one, t2), add(one, k2)), r: sub(e2, one),
      left: [
        row(frac(e2, o2), by(PYTH, pythT, pythK), [frac(o2, e2), 'Wrong form: 1 + tan² = sec², and 1 + cot² = csc².'], [add(one, frac(t2, k2)), 'You can’t cancel or split terms on the bottom.']),
        row(frac(frac(one, c2), frac(one, s2)), by(RECIP, rE2, rO2), [frac(frac(one, s2), frac(one, c2)), 'sec goes with cos, and csc goes with sin.'], [frac(c2, s2), 'The reciprocals go underneath, with 1 on top.']),
        row(end, how('divide the fractions', 'multiply by the reciprocal of the bottom fraction'), [frac(one, mul(s2, c2)), 'Flip the bottom fraction before multiplying.'], [frac(c2, s2), 'Flip the bottom fraction, not the top one.']),
      ],
      right: [
        row(t2, by(PYTH, isT2), [k2, 'Wrong form: sec² − 1 = tan², and csc² − 1 = cot².'], [add(one, t2), 'That is sec² itself. Take away the 1.']),
        row(end, by(QUOT, qT2), [frac(c2, s2), 'tan is sin over cos, and cot is cos over sin.'], [frac(one, c2), 'That is a reciprocal ratio, with 1 on top.']),
      ],
    }
  },
  (F) => {
    const { s2, c2, t2, k2, o2, qT2, qK2, pythK } = F
    return {
      l: add(mul(t2, c2), mul(k2, s2)), r: sub(o2, k2),
      left: [
        row(add(mul(frac(s2, c2), c2), mul(frac(c2, s2), s2)), by(QUOT, qT2, qK2), [add(mul(frac(c2, s2), c2), mul(frac(s2, c2), s2)), 'tan is sin over cos, and cot is cos over sin.'], [add(mul(frac(one, c2), c2), mul(frac(one, s2), s2)), 'Those are reciprocal ratios, with 1 on top.']),
        row(add(s2, c2), how(CANCEL, 'one square cancels in each term'), [add(one, one), 'The tops are left.'], [mul(s2, c2), 'The two terms are added, not multiplied.']),
        pythOne(F),
      ],
      right: [
        row(sub(br(add(one, k2)), k2), by(PYTH, [pythK[1], pythK[0]]), [sub(br(sub(one, k2)), k2), 'Wrong form: csc² = 1 + cot², with a plus.'], [sub(br(add(one, t2)), k2), 'Wrong form: csc goes with cot, and sec goes with tan.']),
        row(one, how(LIKE, 'the squares cancel'), [zero, 'Only the squares cancel. The 1 is left.'], [add(one, mul(two, k2)), 'One square is added and the other is subtracted.']),
      ],
    }
  },
]

/* ---------- 5. mixed methods ---------- */
const mixed: Make[] = [
  ({ s, c, s2, c2, sc, t, k, isC2, qT }) => {
    const lo = sub(one, s), hi = add(one, s)
    return {
      l: sub(frac(c, lo), frac(c, hi)), r: mul(two, t),
      left: [
        row(frac(sub(mul(c, hi), mul(c, lo)), mul(lo, hi)), how(CD, 'multiply each top by the other bottom'), [frac(sub(c, c), sub(lo, hi)), 'Don’t subtract the tops and the bottoms.'], [frac(sub(c, c), mul(lo, hi)), 'Multiply each top by the other bottom as well.']),
        row(frac(sum([1, c], [1, sc], [-1, c], [1, sc]), sub(one, s2)), how(`expand, ${DIFF}`, '(1 − b)(1 + b) = 1 − b²'), [frac(sum([1, c], [1, sc], [-1, c], [-1, sc]), sub(one, s2)), 'The minus changes both signs in the second bracket.'], [frac(sum([1, c], [1, sc], [-1, c], [1, sc]), add(one, s2)), '(1 − b)(1 + b) = 1 − b², with a minus.']),
        row(frac(mul(two, s, c), c2), by(`${LIKE}, ${PYTH}`, isC2), [frac(mul(two, s, c), s2), 'Wrong form: 1 − sin² = cos², and 1 − cos² = sin².'], [frac(mul(two, c), c2), 'The single terms cancel. The products are what is left.']),
        row(frac(mul(two, s), c), how(CANCEL, 'one factor cancels'), [mul(two, s), 'The bottom is squared, so one factor is left.'], [frac(mul(two, s), c2), 'One factor cancels from the bottom too.']),
        row(mul(two, t), by(QUOT, [qT[1], qT[0]]), [mul(two, k), 'sin over cos is tan. cos over sin is cot.'], [t, 'The 2 is still there.']),
      ],
    }
  },
  ({ s, c, s2, c2, o, k, e, isS2, rO, qK, t }, g) => {
    const up = sum([1, one], [g, c]), down = sum([1, one], [-g as G, c])
    return {
      l: frac(up, down), r: pw(sum([1, o], [g, k]), 2),
      left: [
        row(mul(frac(up, down), frac(up, up)), how(CONJ, 'multiply by the conjugate over itself, which is 1'), [mul(frac(up, down), frac(one, up)), 'Multiply the top by the conjugate too.'], [frac(one, num(-1)), 'You can’t cancel terms that are added or subtracted.']),
        row(frac(pw(up, 2), sub(one, c2)), how(DIFF, '(1 − b)(1 + b) = 1 − b²'), [frac(pw(up, 2), add(one, c2)), '(1 − b)(1 + b) = 1 − b², with a minus.'], [frac(sum([1, one], [g, c2]), sub(one, c2)), 'The top is a bracket squared: keep it as (…)².']),
        row(frac(pw(up, 2), s2), by(PYTH, isS2), [frac(pw(up, 2), c2), 'Wrong form: 1 − cos² = sin², and 1 − sin² = cos².'], [frac(pw(up, 2), s), 'Keep the square.']),
        row(pw(frac(up, s), 2), how('exponent law', 'a square over a square is the fraction squared'), [frac(up, s), 'The whole fraction is still squared.'], [pw(sum([1, frac(one, s)], [g, c]), 2), 'The whole top goes over the bottom.']),
        row(pw(sum([1, frac(one, s)], [g, frac(c, s)]), 2), how(SPLIT, 'each term on the top goes over the bottom'), [pw(sum([1, frac(one, s)], [g, c]), 2), 'Both terms get divided, not only the first.'], [sum([1, frac(one, s2)], [g, frac(c2, s2)]), 'Squaring a bracket is not squaring each term.']),
        row(pw(sum([1, o], [g, k]), 2), by(`${RECIP} and ${QUOT}`, [rO[1], rO[0]], [qK[1], qK[0]]), [pw(sum([1, e], [g, k]), 2), 'csc goes with sin, and sec goes with cos.'], [pw(sum([1, o], [g, t]), 2), 'cos over sin is cot. sin over cos is tan.']),
      ],
    }
  },
  ({ s, c, sc, t, k, e, qT }) => {
    const d = add(one, c)
    return {
      l: frac(add(t, s), d), r: t,
      left: [
        row(frac(add(frac(s, c), s), d), by(QUOT, qT), [frac(add(frac(c, s), s), d), 'tan is sin over cos, and cot is cos over sin.'], [add(frac(t, one), frac(s, c)), 'You can’t split up a denominator that is a sum.']),
        row(frac(frac(add(s, sc), c), d), how(CD, 'multiply the second term by the bottom over itself'), [frac(frac(add(s, s), c), d), 'Multiply the top of the second term as well.'], [frac(frac(add(s, c), c), d), 'The second top is the product, not only the new bottom.']),
        row(frac(frac(mul(s, d), c), d), how(FACTOR, 'take out the ratio both terms share'), [frac(frac(mul(s, c), c), d), 'Taking it out of the first term leaves 1, not 0.'], [frac(frac(mul(two, s, d), c), d), 'Take it out once: there is no 2.']),
        row(frac(s, c), how(CANCEL, 'the bracket cancels'), [s, 'The other denominator is still there.'], [frac(s, mul(c, d)), 'The bracket is on the top and the bottom, so it cancels.']),
        row(t, by(QUOT, [qT[1], qT[0]]), [k, 'sin over cos is tan. cos over sin is cot.'], [e, 'The top is not 1, so it is not a reciprocal ratio.']),
      ],
    }
  },
  ({ s, c, s2, c2, k, o, e, qK, rO, pyth }, g) => {
    const d = sum([1, one], [g, c]), den = mul(s, d)
    return {
      l: sum([1, frac(s, d)], [g, k]), r: o,
      left: [
        row(sum([1, frac(s, d)], [g, frac(c, s)]), by(QUOT, qK), [sum([1, frac(s, d)], [g, frac(s, c)]), 'cot is cos over sin, and tan is sin over cos.'], [sum([1, s], [g, frac(s, c)], [g, frac(c, s)]), 'You can’t split up a denominator that is a sum.']),
        row(frac(sum([1, s2], [g, mul(c, d)]), den), how(CD, 'multiply each top by the other bottom'), [frac(sum([1, s], [g, c]), den), 'Multiply each top by the other bottom as well.'], [frac(sum([1, s2], [g, c]), den), 'Multiply the second top by the bracket too.']),
        row(frac(sum([1, s2], [g, c], [1, c2]), den), how('expand', 'multiply both terms in the bracket'), [frac(sum([1, s2], [g, c], [-1, c2]), den), 'Check the sign of the last term: + × + and − × − both give +.'], [frac(sum([1, s2], [g, mul(two, c)], [1, c2]), den), 'This is not a perfect square, so there is no 2.']),
        row(frac(d, den), by(PYTH, pyth), [frac(sum([1, two], [g, c]), den), 'sin² + cos² is 1 altogether, not 1 each.'], [frac(sum([g, c]), den), 'sin² + cos² is 1, not 0.']),
        row(frac(one, s), how(CANCEL, 'the bracket cancels'), [s, 'What is left is underneath, with 1 on top.'], [frac(one, den), 'The bracket is on the top and the bottom, so it cancels.']),
        row(o, by(RECIP, [rO[1], rO[0]]), [e, 'csc goes with sin, and sec goes with cos.'], [s, '1 over sin is csc, not sin.']),
      ],
    }
  },
  ({ s2, c2, t2, k2, e2, o2, s, pythT, rE2, rO2, qT2 }) => ({
    l: frac(add(one, t2), o2), r: t2,
    left: [
      row(frac(e2, o2), by(PYTH, pythT), [frac(o2, o2), 'Wrong form: 1 + tan² = sec², and 1 + cot² = csc².'], [frac(t2, o2), 'The 1 doesn’t disappear.']),
      row(frac(frac(one, c2), frac(one, s2)), by(RECIP, rE2, rO2), [frac(frac(one, s2), frac(one, c2)), 'sec goes with cos, and csc goes with sin.'], [frac(c2, s2), 'The reciprocals go underneath, with 1 on top.']),
      row(mul(frac(one, c2), s2), how('divide the fractions', 'multiply by the reciprocal of the bottom fraction'), [mul(frac(one, c2), frac(one, s2)), 'Flip the bottom fraction before multiplying.'], [mul(c2, frac(one, s2)), 'Flip the bottom fraction, not the top one.']),
      row(frac(s2, c2), how('multiply', '1 × a² = a²'), [frac(one, mul(s2, c2)), 'The second factor multiplies the top.'], [frac(s, c2), 'Keep the square.']),
      row(t2, by(QUOT, [qT2[1], qT2[0]]), [k2, 'sin over cos is tan. cos over sin is cot.'], [e2, 'The top is not 1, so it is not a reciprocal ratio.']),
    ],
  }),
  ({ s, c, s2, c2, e, t, k, rE, isS2, qT }) => ({
    l: sub(e, c), r: mul(s, t),
    left: [
      row(sub(frac(one, c), c), by(RECIP, rE), [sub(frac(one, s), c), 'sec goes with cos, and csc goes with sin.'], [sub(frac(s, c), c), 'That is tan or cot. A reciprocal ratio has 1 on top.']),
      row(frac(sub(one, c2), c), how(CD, 'multiply the second term by the bottom over itself'), [frac(sub(one, c), c), 'Multiply the top of the second term as well.'], [sub(one, c2), 'Keep the denominator.']),
      row(frac(s2, c), by(PYTH, isS2), [frac(c2, c), 'Wrong form: 1 − cos² = sin², and 1 − sin² = cos².'], [frac(s, c), 'Keep the square.']),
      row(mul(s, frac(s, c)), how('separate the factors', 'a² = a × a'), [mul(two, frac(s, c)), 'a² is a × a, not 2a.'], [mul(frac(s, c), frac(s, c)), 'The bottom has only one factor.']),
      row(mul(s, t), by(QUOT, [qT[1], qT[0]]), [mul(s, k), 'sin over cos is tan. cos over sin is cot.'], [mul(s, e), 'The top is not 1, so it is not a reciprocal ratio.']),
    ],
  }),
  ({ s, c, s2, c2, t, k, e, o, isC2, qT, rE }) => {
    const lo = sub(one, s), hi = add(one, s)
    return {
      l: sub(frac(one, lo), frac(one, hi)), r: mul(two, t, e),
      left: [
        row(frac(sub(hi, lo), mul(lo, hi)), how(CD, 'multiply each top by the other bottom'), [frac(one, sub(lo, hi)), 'Don’t subtract the denominators. Use a common denominator.'], [frac(sub(one, one), mul(lo, hi)), 'Multiply each top by the other bottom as well.']),
        row(frac(mul(two, s), sub(one, s2)), how(`${LIKE}, ${DIFF}`, 'the 1s cancel, and (1 − b)(1 + b) = 1 − b²'), [frac(two, sub(one, s2)), 'The minus changes both signs, so the 1s are what cancel.'], [frac(mul(two, s), add(one, s2)), '(1 − b)(1 + b) = 1 − b², with a minus.']),
        row(frac(mul(two, s), c2), by(PYTH, isC2), [frac(mul(two, s), s2), 'Wrong form: 1 − sin² = cos², and 1 − cos² = sin².'], [frac(mul(two, s), c), 'Keep the square.']),
        row(mul(two, frac(s, c), frac(one, c)), how('separate the factors', 'the bottom is a × a'), [mul(two, frac(s, c), frac(s, c)), 'There is only one factor on the top.'], [mul(two, frac(s, c), c), 'The second factor is underneath.']),
        row(mul(two, t, e), by(`${QUOT} and ${RECIP}`, [qT[1], qT[0]], [rE[1], rE[0]]), [mul(two, k, e), 'sin over cos is tan. cos over sin is cot.'], [mul(two, t, o), 'sec goes with cos, and csc goes with sin.']),
      ],
    }
  },
  ({ s, c, s2, c2, sc, t, t2, e2, o2, pythT, qT, rE2 }) => ({
    l: frac(t, add(one, t2)), r: sc,
    left: [
      row(frac(t, e2), by(PYTH, pythT), [frac(t, o2), 'Wrong form: 1 + tan² = sec², and 1 + cot² = csc².'], [add(t, frac(one, t)), 'You can’t split up a denominator that is a sum.']),
      row(frac(frac(s, c), frac(one, c2)), by(`${QUOT} and ${RECIP}`, qT, rE2), [frac(frac(c, s), frac(one, c2)), 'tan is sin over cos, and cot is cos over sin.'], [frac(frac(s, c), frac(one, s2)), 'sec goes with cos, and csc goes with sin.']),
      row(mul(frac(s, c), c2), how('divide the fractions', 'multiply by the reciprocal of the bottom fraction'), [mul(frac(s, c), frac(one, c2)), 'Flip the bottom fraction before multiplying.'], [mul(frac(c, s), c2), 'Flip the bottom fraction, not the top one.']),
      row(sc, how(CANCEL, 'one factor cancels'), [s, 'The factor is squared, so one is left.'], [mul(s, c2), 'One factor cancels with the bottom.']),
    ],
  }),
  ({ s, c, s2, c2, s4, c4, sc, t, k, qT, qK, pyth }) => ({
    l: frac(sub(s4, c4), sc), r: sub(t, k),
    left: [
      row(frac(mul(sub(s2, c2), add(s2, c2)), sc), how(DIFF, 'a² − b² = (a − b)(a + b)'), [frac(pw(sub(s2, c2), 2), sc), 'That is (a − b)². One bracket needs a plus.'], [frac(mul(add(s2, c2), add(s2, c2)), sc), 'One bracket needs a minus.']),
      row(frac(sub(s2, c2), sc), by(PYTH, pyth), [frac(one, sc), 'The bracket with the minus is not 1.'], [frac(zero, sc), 'sin² + cos² is 1, not 0.']),
      row(sub(frac(s2, sc), frac(c2, sc)), how(SPLIT, 'each term on the top goes over the whole bottom'), [sub(frac(s2, s), frac(c2, c)), 'Each term goes over the whole bottom, not part of it.'], [sub(frac(s2, sc), c2), 'Both terms get divided, not only the first.']),
      row(sub(frac(s, c), frac(c, s)), how(CANCEL, 'one factor cancels in each fraction'), [sub(s, c), 'The other factor is still underneath.'], [sub(frac(one, c), frac(one, s)), 'The tops are squared, so one factor is left.']),
      row(sub(t, k), by(QUOT, [qT[1], qT[0]], [qK[1], qK[0]]), [sub(k, t), 'sin over cos is tan. cos over sin is cot.'], [add(t, k), 'Keep the minus sign.']),
    ],
  }),
  ({ s, c, c2, s2, isC2 }) => {
    const d = add(one, s), lo = sub(one, s)
    return {
      l: sub(one, frac(c2, d)), r: s,
      left: [
        row(sub(one, frac(sub(one, s2), d)), by(PYTH, [isC2[1], isC2[0]]), [sub(one, frac(add(one, s2), d)), 'Wrong form: cos² = 1 − sin², with a minus.'], [sub(one, add(c2, frac(c2, s))), 'You can’t split up a denominator that is a sum.']),
        row(sub(one, frac(mul(lo, d), d)), how(DIFF, '1 − b² = (1 − b)(1 + b)'), [sub(one, frac(pw(lo, 2), d)), 'The two brackets need different signs.'], [sub(one, frac(mul(sub(one, c), d), d)), 'Both brackets use the same ratio.']),
        row(sub(one, br(lo)), how(CANCEL, 'the bracket on the bottom cancels'), [sub(one, br(d)), 'That is the bracket that cancels.'], [sub(one, one), 'Only one bracket cancels.']),
        row(s, how(LIKE, '1 − 1 = 0, and −(−b) = +b'), [sum([-1, s]), 'The minus changes both signs in the bracket.'], [sub(two, s), 'The minus changes both signs in the bracket.']),
      ],
    }
  },
  ({ s, c, s2, c2, sc, t, k, e, o, rE, rO, qT, qK, isS2, isC2, pyth }) => ({
    l: mul(sub(o, s), sub(e, c), add(t, k)), r: one,
    left: [
      row(mul(sub(frac(one, s), s), sub(frac(one, c), c), add(frac(s, c), frac(c, s))), by(`${RECIP} and ${QUOT}`, rO, rE, qT, qK), [mul(sub(frac(one, c), s), sub(frac(one, s), c), add(frac(s, c), frac(c, s))), 'sec goes with cos, and csc goes with sin.'], [mul(sub(frac(one, s), s), sub(frac(one, c), c), add(frac(s, c), frac(s, c))), 'tan and cot are not the same ratio.']),
      row(mul(frac(sub(one, s2), s), frac(sub(one, c2), c), frac(add(s2, c2), sc)), how(CD, 'in each bracket'), [mul(frac(sub(one, s), s), frac(sub(one, c), c), frac(add(s2, c2), sc)), 'Multiply the top of the second term as well.'], [mul(frac(sub(one, s2), s), frac(sub(one, c2), c), frac(add(s, c), sc)), 'In the last bracket, multiply each top by the other bottom.']),
      row(mul(frac(c2, s), frac(s2, c), frac(one, sc)), by(PYTH, isC2, isS2, pyth), [mul(frac(c2, s), frac(s2, c), frac(two, sc)), 'sin² + cos² is 1 altogether, not 1 each.'], [mul(frac(c, s), frac(s, c), frac(one, sc)), 'Keep the squares.']),
      row(one, how(CANCEL, 'everything on the top cancels with the bottom'), [zero, 'Something divided by itself is 1, not 0.'], [sc, 'The last fraction cancels these too.']),
    ],
  }),
]

/* ---------- building the question ---------- */
const V11 = ['θ', 'x', 'A', 'β']
type Side = 'L' | 'R'
const NAME: Record<Side, string> = { L: 'L.S.', R: 'R.S.' }
const Math_ = ({ children }: { children: ReactNode }) => <span className="math text-xl">{children}</span>

function whyR(w: Why, v: ReactNode): ReactNode {
  return (
    <>
      {w.facts
        ? w.facts.map(([a, b], i) => (
            <span key={i}>
              {i > 0 && ', '}
              <span className="whitespace-nowrap">{a.r(v)} = {b.r(v)}</span>
            </span>
          ))
        : w.text}{' '}
      ({w.method})
    </>
  )
}

function build(rng: Rng, list: Make[]): Problem {
  const make = rng.pick(list)
  const F = ratios(rng.chance(0.5))
  const T = make(F, rng.chance(0.5) ? 1 : -1, rng)
  const flip = rng.chance(T.right ? 0.5 : 0.35)
  const v = rng.pick(V11)
  const both = !!T.right
  // the side worked on first in the template can be printed on either side of the equals sign
  const main: Side = flip ? 'R' : 'L', other: Side = flip ? 'L' : 'R'
  const sides: Record<Side, Ex> = flip ? { L: T.r, R: T.l } : { L: T.l, R: T.r }
  const parts: { side: Side; rows: Row[] }[] = both
    ? [{ side: 'L', rows: flip ? T.right! : T.left }, { side: 'R', rows: flip ? T.left : T.right! }]
    : [{ side: main, rows: T.left }]
  const lines = parts.flatMap(({ side, rows }) => rows.map((st, i) => ({ side, st, first: i === 0, last: i === rows.length - 1 })))
  const bar: Record<Side, string> = { L: 'border-side-a/60', R: both ? 'border-side-b/70' : 'border-side-a/60' }
  const start = (side: Side) => (
    <div className={`border-l-2 pl-4 ${bar[side]}`}>
      <Math_>{NAME[side]} = {sides[side].r(v)}</Math_>
    </div>
  )
  const steps = lines.map(({ side, st, first, last }, n) => {
    const end = n === lines.length - 1
    const wrong = st.wrong.filter(([w]) => differs(st.e, w))
    return {
      ask: both
        ? `${side === 'L' ? 'Left side (L.S.)' : 'Right side (R.S.)'}: which line comes ${first ? 'first' : 'next'}?`
        : first
          ? `Start with the ${main === 'L' ? 'left side (L.S.)' : 'right side (R.S.)'}. Which line comes first?`
          : last ? 'Which line finishes the proof?' : 'Which line comes next?',
      choices: choose(
        rng,
        { key: st.e.s, content: <>= {st.e.r(v)}</> },
        wrong.map(([w, hint]) => ({ key: w.s, content: <>= {w.r(v)}</>, hint })),
      ),
      show: (
        <div className="space-y-4">
          <div className={`border-l-2 pl-5 ${both ? bar[side] : 'border-side-c/50'}`}>
            <Math_>
              {both && <span className="text-muted">{NAME[side]} </span>}= {st.e.r(v)}
              {!both && last && <span className="text-good"> = {NAME[other]} ✓</span>}
            </Math_>
            <div className="mt-1 text-sm text-muted">{whyR(st.why, v)}</div>
          </div>
          {both && last && !end && (
            <div>
              <div className="mb-2 text-sm font-semibold text-muted">The left side is as simple as it gets. Now the right side, on its own:</div>
              {start('R')}
            </div>
          )}
          {end && <div className="font-semibold text-good"><Math_>∴ L.S. = R.S.</Math_></div>}
        </div>
      ),
    }
  })
  const proof: Problem['proof'] = {
    L: sides.L, R: sides.R,
    lines: lines.map(({ side, st }): ProofLine => ({ side, e: st.e, method: st.why.method, facts: st.why.facts ?? [], wrong: st.wrong.map(([w]) => w) })),
  }
  return {
    prompt: (
      <div className="space-y-5">
        <div>
          Prove: <Math_>{sides.L.r(v)} = {sides.R.r(v)}</Math_>
        </div>
        {both && <div className="text-base text-muted">Simplify each side on its own until they match.</div>}
        {start(both ? 'L' : main)}
      </div>
    ),
    steps,
    solution: [
      ...lines.flatMap(({ side, st, first, last }) => [
        ...(first ? [{ math: <>{NAME[side]} = {sides[side].r(v)}</>, note: both ? `the ${side === 'L' ? 'left' : 'right'} side, on its own` : 'work on one side only' }] : []),
        { math: <>{both && <span className="text-muted">{NAME[side]} </span>}= {st.e.r(v)}{!both && last ? ` = ${NAME[other]}` : ''}</>, note: whyR(st.why, v) },
      ]),
      { math: <>∴ L.S. = R.S.</>, note: both ? 'both sides simplify to the same expression' : `the ${main === 'L' ? 'left' : 'right'} side was turned into the ${main === 'L' ? 'right' : 'left'} side` },
    ],
    proof,
    check: () => {
      const c = checkChoices(steps)
      if (c) return c
      for (const [i, l] of proof.lines.entries()) {
        if (!same(proof[l.side], l.e)) return `proof line ${i + 1} is not equal to the ${NAME[l.side]}`
        if (l.wrong.some((w) => !differs(l.e, w))) return `proof line ${i + 1}: a "wrong" choice is actually right`
      }
      const ends = parts.map((p) => p.rows[p.rows.length - 1].e.s)
      if (both ? ends[0] !== ends[1] : ends[0] !== sides[other].s) return 'the proof does not finish on the other side'
      return null
    },
  }
}

export const trigProofs11: Kind[] = [
  { id: 'square', test: 'all', label: 'Expanding & perfect squares', group: 'Proofs by method', make: (rng) => build(rng, squares) },
  { id: 'fact', test: 'all', label: 'Factoring', group: 'Proofs by method', make: (rng) => build(rng, factoring) },
  { id: 'split', test: 'all', label: 'Splitting a fraction', group: 'Proofs by method', make: (rng) => build(rng, splitting) },
  { id: 'both', test: 'all', label: 'Working both sides', group: 'Proofs by method', make: (rng) => build(rng, bothSides) },
  { id: 'mix', test: 'all', label: 'Mixed methods', group: 'Proofs by method', make: (rng) => build(rng, mixed) },
]
