/* oxlint-disable react/only-export-components -- question data files: small render helpers live beside the generators */
import type { ReactNode } from 'react'
import { Frac, FracNum, Sqrt } from '../components/ui'
import { gcd } from '../lib/math'
import type { Rng } from '../lib/rng'
import { a2x, argConst, argShift, ax, differs, frac, mul, mulB, neg, num, piR, pw, same, sub, sum, add, trig, type Arg, type Ex, type Fn } from './expr'
import { checkChoices, choose, type Choice, type Kind, type Problem } from './types'

/* ---------- shorthand ---------- */
const sin1 = trig('sin'), cos1 = trig('cos'), tan1 = trig('tan')
const sec1 = trig('sec'), csc1 = trig('csc'), cot1 = trig('cot')
const sin2 = trig('sin', 2), cos2 = trig('cos', 2), tan2 = trig('tan', 2)
const sec2 = trig('sec', 2), csc2 = trig('csc', 2), cot2 = trig('cot', 2)
const sin4 = trig('sin', 4), cos4 = trig('cos', 4)
const S2x = trig('sin', 1, a2x), C2x = trig('cos', 1, a2x), T2x = trig('tan', 1, a2x)
const one = num(1), two = num(2), zero = num(0)

const Math_ = ({ children }: { children: ReactNode }) => <span className="math text-xl">{children}</span>

/* ---------- step-by-step proofs ---------- */
type PS = { e: Ex; why: ReactNode; wrong: [Ex, ReactNode][] }
type ProofT = { lhs: Ex; rhs: Ex; steps: PS[] }

function proof(rng: Rng, T: ProofT, v: ReactNode): Problem {
  const steps = T.steps.map((st, i) => {
    const last = i === T.steps.length - 1
    // a "wrong" line must really be wrong (some algebra moves are valid but unhelpful)
    const wrong = st.wrong.filter(([w]) => differs(st.e, w))
    return {
      ask: i === 0 ? 'Start with the left side (L.S.). Which line comes first?' : last ? 'Which line finishes the proof?' : 'Which line comes next?',
      choices: choose(
        rng,
        { key: st.e.s, content: <>= {st.e.r(v)}</> },
        wrong.map(([w, hint]) => ({ key: w.s, content: <>= {w.r(v)}</>, hint })),
      ),
      show: (
        <div className="border-l-2 border-side-c/50 pl-5">
          <Math_>
            = {st.e.r(v)}
            {last && <span className="text-good"> = R.S. ✓</span>}
          </Math_>
          <div className="mt-1 text-sm text-muted">{st.why}</div>
        </div>
      ),
    }
  })
  return {
    prompt: (
      <div className="space-y-5">
        <div>
          Prove: <Math_>{T.lhs.r(v)} = {T.rhs.r(v)}</Math_>
        </div>
        <div className="border-l-2 border-side-a/60 pl-4">
          <Math_>L.S. = {T.lhs.r(v)}</Math_>
        </div>
      </div>
    ),
    steps,
    solution: [
      { math: <>L.S. = {T.lhs.r(v)}</>, note: 'work on one side only' },
      ...T.steps.map((st, i) => ({ math: <>= {st.e.r(v)}{i === T.steps.length - 1 ? ' = R.S.' : ''}</>, note: st.why })),
      { math: <>∴ {T.lhs.r(v)} = {T.rhs.r(v)}</>, note: 'the left side was turned into the right side' },
    ],
    proof: { L: T.lhs, R: T.rhs, lines: T.steps.map((st) => ({ side: 'L', e: st.e, method: '', facts: [], wrong: st.wrong.map(([w]) => w).filter((w) => differs(st.e, w)) })) },
    check: () => {
      const c = checkChoices(steps)
      if (c) return c
      for (const [i, st] of T.steps.entries()) if (!same(T.lhs, st.e)) return `proof line ${i + 1} is not equal to the L.S.`
      if (!same(T.steps[T.steps.length - 1].e, T.rhs)) return 'last line is not the R.S.'
      return null
    },
  }
}

/* ---------- Grade 11 proofs, grouped by method ---------- */
const quotient: ProofT[] = [
  {
    lhs: mul(tan1, cos1), rhs: sin1,
    steps: [
      { e: mul(frac(sin1, cos1), cos1), why: 'tan = sin over cos', wrong: [[mul(frac(cos1, sin1), cos1), 'That fraction is cot. tan is sin over cos.'], [mul(frac(one, cos1), cos1), '1 over cos is sec, not tan.']] },
      { e: sin1, why: 'cos cancels', wrong: [[one, 'Only the cos cancels; sin is left over.'], [frac(sin1, cos2), 'Multiplying by cos cancels the cos underneath. It doesn’t add another one.']] },
    ],
  },
  {
    lhs: mul(sin1, sec1), rhs: tan1,
    steps: [
      { e: mul(sin1, frac(one, cos1)), why: 'sec = 1 over cos', wrong: [[mul(sin1, frac(one, sin1)), 'That’s csc. sec is 1 over cos.'], [mul(sin1, cos1), 'sec is the reciprocal of cos: 1 over cos.']] },
      { e: frac(sin1, cos1), why: 'multiply', wrong: [[frac(cos1, sin1), 'sin stays on top.'], [frac(one, mul(sin1, cos1)), 'sin × 1 = sin, so sin stays on top.']] },
      { e: tan1, why: 'sin over cos is tan', wrong: [[cot1, 'cos over sin is cot; sin over cos is tan.'], [sec1, 'sec is 1 over cos.']] },
    ],
  },
  {
    lhs: mul(csc1, tan1), rhs: sec1,
    steps: [
      { e: mul(frac(one, sin1), frac(sin1, cos1)), why: 'write everything with sin and cos', wrong: [[mul(frac(one, cos1), frac(sin1, cos1)), 'csc = 1 over sin.'], [mul(frac(one, sin1), frac(cos1, sin1)), 'tan = sin over cos.']] },
      { e: frac(one, cos1), why: 'sin cancels', wrong: [[frac(one, mul(sin1, cos1)), 'sin is on the top and the bottom, so it cancels.'], [frac(sin1, cos1), 'The sin on top cancels with the sin underneath.']] },
      { e: sec1, why: '1 over cos is sec', wrong: [[csc1, 'csc goes with sin; sec goes with cos.'], [cos1, '1 over cos is sec, not cos.']] },
    ],
  },
  {
    lhs: mul(cot1, sec1), rhs: csc1,
    steps: [
      { e: mul(frac(cos1, sin1), frac(one, cos1)), why: 'write everything with sin and cos', wrong: [[mul(frac(sin1, cos1), frac(one, cos1)), 'cot = cos over sin.'], [mul(frac(cos1, sin1), frac(one, sin1)), 'sec = 1 over cos.']] },
      { e: frac(one, sin1), why: 'cos cancels', wrong: [[frac(cos1, sin1), 'The cos on top cancels with the cos underneath.'], [frac(one, mul(sin1, cos1)), 'cos is on the top and the bottom, so it cancels.']] },
      { e: csc1, why: '1 over sin is csc', wrong: [[sec1, 'sec goes with cos; csc goes with sin.'], [sin1, '1 over sin is csc, not sin.']] },
    ],
  },
  {
    lhs: frac(tan1, sin1), rhs: sec1,
    steps: [
      { e: frac(frac(sin1, cos1), sin1), why: 'tan = sin over cos', wrong: [[frac(frac(cos1, sin1), sin1), 'tan = sin over cos.'], [frac(frac(sin1, cos1), cos1), 'We are dividing by sin, not cos.']] },
      { e: mul(frac(sin1, cos1), frac(one, sin1)), why: 'dividing by sin = multiplying by 1 over sin', wrong: [[mul(frac(sin1, cos1), sin1), 'Dividing by sin means multiplying by its reciprocal, 1 over sin.'], [mul(frac(cos1, sin1), frac(one, sin1)), 'Flip only the divisor, not the first fraction.']] },
      { e: frac(one, cos1), why: 'sin cancels', wrong: [[frac(one, mul(sin1, cos1)), 'The sin cancels.'], [frac(sin1, cos1), 'The sin on top cancels with the sin underneath.']] },
      { e: sec1, why: '1 over cos is sec', wrong: [[csc1, 'csc goes with sin; sec goes with cos.'], [cos1, '1 over cos is sec, not cos.']] },
    ],
  },
]

const pythagorean: ProofT[] = [
  {
    lhs: mul(sub(one, sin2), add(one, tan2)), rhs: one,
    steps: [
      { e: mul(cos2, sec2), why: '1 − sin² = cos², and 1 + tan² = sec²', wrong: [[mul(sin2, sec2), 'From sin² + cos² = 1: 1 − sin² = cos².'], [mul(cos2, tan2), '1 + tan² = sec², not tan².']] },
      { e: mul(cos2, frac(one, cos2)), why: 'sec² = 1 over cos²', wrong: [[mul(cos2, frac(one, sin2)), 'sec goes with cos.'], [mul(cos2, cos2), 'sec² is 1 over cos².']] },
      { e: one, why: 'they cancel', wrong: [[cos2, 'cos² × 1 over cos² cancels completely.'], [zero, 'Something divided by itself is 1, not 0.']] },
    ],
  },
  {
    lhs: sub(sin4, cos4), rhs: sub(sin2, cos2),
    steps: [
      { e: mul(sub(sin2, cos2), add(sin2, cos2)), why: 'difference of squares: a² − b² = (a − b)(a + b)', wrong: [[pw(sub(sin2, cos2), 2), 'a² − b² = (a − b)(a + b), not (a − b)².'], [mul(add(sin2, cos2), add(sin2, cos2)), 'Check the signs: one bracket has a minus.']] },
      { e: mulB(sub(sin2, cos2), one), why: 'sin² + cos² = 1', wrong: [[mulB(sub(sin2, cos2), zero), 'sin² + cos² = 1, not 0.'], [mulB(sub(sin2, cos2), two), 'sin² + cos² is always exactly 1.']] },
      { e: sub(sin2, cos2), why: 'multiplying by 1 changes nothing', wrong: [[sub(cos2, sin2), 'Keep the order: sin² − cos².'], [one, 'The bracket that became 1 was sin² + cos². This one has a minus.']] },
    ],
  },
  {
    lhs: sub(tan2, sin2), rhs: mul(tan2, sin2),
    steps: [
      { e: sub(frac(sin2, cos2), sin2), why: 'tan² = sin² over cos²', wrong: [[sub(frac(cos2, sin2), sin2), 'That’s cot².'], [sub(frac(sin1, cos2), sin2), 'Square the whole fraction: sin² over cos².']] },
      { e: frac(sub(sin2, mul(sin2, cos2)), cos2), why: 'common denominator cos²', wrong: [[frac(sub(sin2, sin2), cos2), 'Multiply sin² by cos² over cos² first.'], [frac(sub(sin2, cos2), cos2), 'sin² becomes sin² cos² over cos², it doesn’t become cos².']] },
      { e: frac(mul(sin2, sub(one, cos2)), cos2), why: 'factor out sin²', wrong: [[frac(mul(sin2, sub(one, cos1)), cos2), 'sin² cos² = sin² × cos², so 1 − cos² is left.'], [frac(mul(sin2, sub(cos2, one)), cos2), 'Check the order: sin²(1 − cos²).']] },
      { e: frac(mul(sin2, sin2), cos2), why: '1 − cos² = sin²', wrong: [[frac(mul(sin2, cos2), cos2), '1 − cos² is sin², not cos².'], [frac(mul(sin2, one), cos2), '1 − cos² = sin², not 1.']] },
      { e: mul(tan2, sin2), why: 'sin² over cos² is tan²', wrong: [[mul(cot2, sin2), 'sin over cos is tan; cos over sin is cot.'], [mul(tan2, cos2), 'The other factor is still sin².']] },
    ],
  },
  {
    lhs: pw(add(sin1, cos1), 2), rhs: add(one, mul(two, sin1, cos1)),
    steps: [
      { e: add(sin2, mul(two, sin1, cos1), cos2), why: 'expand: (a + b)² = a² + 2ab + b²', wrong: [[add(sin2, cos2), '(a + b)² is not a² + b²: don’t lose the middle term 2ab.'], [add(sin2, mul(sin1, cos1), cos2), 'The middle term is 2ab.']] },
      { e: add(one, mul(two, sin1, cos1)), why: 'sin² + cos² = 1', wrong: [[mul(two, sin1, cos1), 'sin² + cos² = 1, not 0.'], [add(two, mul(two, sin1, cos1)), 'sin² + cos² is 1.']] },
    ],
  },
  {
    lhs: add(sec2, csc2), rhs: mul(sec2, csc2),
    steps: [
      { e: add(frac(one, cos2), frac(one, sin2)), why: 'write with sin and cos', wrong: [[add(frac(one, sin2), frac(one, sin2)), 'sec = 1 over cos.'], [add(cos2, sin2), 'sec² = 1 over cos², not cos².']] },
      { e: frac(add(sin2, cos2), mul(cos2, sin2)), why: 'common denominator cos² sin²', wrong: [[frac(one, add(cos2, sin2)), 'Don’t add the denominators. Use a common denominator.'], [frac(two, mul(cos2, sin2)), 'Each top gets multiplied by the other bottom: sin² + cos².']] },
      { e: frac(one, mul(cos2, sin2)), why: 'sin² + cos² = 1', wrong: [[frac(zero, mul(cos2, sin2)), 'sin² + cos² = 1, not 0.'], [frac(two, mul(cos2, sin2)), 'sin² + cos² = 1.']] },
      { e: mul(sec2, csc2), why: '1 over cos² = sec², 1 over sin² = csc²', wrong: [[mul(cos2, sin2), '1 over cos² is sec², not cos².'], [tan2, 'Split it as (1 over cos²)(1 over sin²).']] },
    ],
  },
  {
    lhs: sub(cos2, sin2), rhs: sub(one, mul(two, sin2)),
    steps: [
      { e: sub(sub(one, sin2), sin2), why: 'cos² = 1 − sin²', wrong: [[sub(add(one, sin2), sin2), 'cos² = 1 − sin².'], [sub(sub(one, cos2), sin2), 'Replace cos², not the 1: cos² = 1 − sin².']] },
      { e: sub(one, mul(two, sin2)), why: 'collect like terms', wrong: [[one, '−sin² − sin² = −2sin², not 0.'], [sub(one, sin2), 'There are two sin² terms.']] },
    ],
  },
]

/** f over (1 ∓ g) = (1 ± g) over f, where f and g are sin and cos. */
function conjugate(f: Fn, sg: 1 | -1): ProofT {
  const g: Fn = f === 'sin' ? 'cos' : 'sin'
  const F = trig(f), G = trig(g), F2 = trig(f, 2), G2 = trig(g, 2)
  const den = sum([1, one], [sg, G])
  const conj = sum([1, one], [sg === 1 ? -1 : 1, G])
  const lhs = frac(F, den)
  return {
    lhs, rhs: frac(conj, F),
    steps: [
      { e: mul(lhs, frac(conj, conj)), why: 'multiply by the conjugate over itself (that’s just 1)', wrong: [[mul(lhs, frac(conj, one)), 'Multiply the top AND the bottom by the same thing, so you’re multiplying by 1.'], [mul(lhs, frac(conj, F)), 'Use the conjugate over itself: switch the sign in the middle of the bottom.']] },
      { e: frac(mul(F, conj), sub(one, G2)), why: 'the bottom is a difference of squares', wrong: [[frac(mul(F, conj), pw(den, 2)), '(1 − a)(1 + a) is a difference of squares: 1 − a².'], [frac(mul(F, conj), add(one, G2)), 'The middle terms cancel, leaving 1 − a².']] },
      { e: frac(mul(F, conj), F2), why: `1 − ${g}² = ${f}²`, wrong: [[frac(mul(F, conj), G2), `From sin² + cos² = 1: 1 − ${g}² = ${f}².`], [frac(mul(F, conj), one), `1 − ${g}² is ${f}², not 1.`]] },
      { e: frac(conj, F), why: `cancel one ${f}`, wrong: [[conj, `Only one ${f} cancels. ${f}² has two.`], [frac(conj, F2), `One ${f} cancels from the top and the bottom.`]] },
    ],
  }
}

/** 1 over (sec − tan) = sec + tan, or the csc − cot version. */
function conjugateRecip(a: Fn, b: Fn): ProofT {
  const A = trig(a), B = trig(b), A2 = trig(a, 2), B2 = trig(b, 2)
  const den = sub(A, B), conj = add(A, B)
  const lhs = frac(one, den)
  const rule = a === 'sec' ? '1 + tan² = sec², so sec² − tan² = 1' : '1 + cot² = csc², so csc² − cot² = 1'
  return {
    lhs, rhs: conj,
    steps: [
      { e: mul(lhs, frac(conj, conj)), why: 'multiply by the conjugate over itself', wrong: [[mul(lhs, frac(conj, one)), 'Multiply the top AND the bottom by the same thing.'], [mul(lhs, frac(den, conj)), 'The conjugate goes on the top and the bottom: switch the sign.']] },
      { e: frac(conj, sub(A2, B2)), why: 'difference of squares', wrong: [[frac(conj, pw(den, 2)), '(a − b)(a + b) = a² − b².'], [frac(conj, add(A2, B2)), 'The middle terms cancel, leaving a² − b².']] },
      { e: frac(conj, one), why: rule, wrong: [[frac(conj, num(-1)), rule + '.'], [frac(conj, A2), rule + '.']] },
      { e: conj, why: 'divide by 1', wrong: [[den, 'The bottom is 1, so the top is the answer.'], [frac(one, conj), 'Dividing by 1 leaves the top as it is.']] },
    ],
  }
}

/** 1 over (1 − g) + 1 over (1 + g) = 2 over f² */
function cdSquares(g: Fn): ProofT {
  const f: Fn = g === 'sin' ? 'cos' : 'sin'
  const G = trig(g), G2 = trig(g, 2), F2 = trig(f, 2)
  const R2 = trig(f === 'cos' ? 'sec' : 'csc', 2), W2 = trig(f === 'cos' ? 'csc' : 'sec', 2)
  const lo = sub(one, G), hi = add(one, G)
  return {
    lhs: add(frac(one, lo), frac(one, hi)), rhs: mul(two, R2),
    steps: [
      { e: frac(add(hi, lo), mul(lo, hi)), why: 'common denominator (1 − a)(1 + a)', wrong: [[frac(two, add(lo, hi)), 'Don’t add the denominators. Use a common denominator.'], [frac(one, mul(lo, hi)), 'Each top gets multiplied by the other bottom.']] },
      { e: frac(two, sub(one, G2)), why: 'top: the middle terms cancel; bottom: difference of squares', wrong: [[frac(mul(two, G), sub(one, G2)), `1 + ${g} + 1 − ${g}: the ${g} terms cancel.`], [frac(two, add(one, G2)), '(1 − a)(1 + a) = 1 − a².']] },
      { e: frac(two, F2), why: `1 − ${g}² = ${f}²`, wrong: [[frac(two, G2), `From sin² + cos² = 1: 1 − ${g}² = ${f}².`], [frac(two, one), `1 − ${g}² is ${f}², not 1.`]] },
      { e: mul(two, R2), why: `1 over ${f}² = ${f === 'cos' ? 'sec' : 'csc'}²`, wrong: [[mul(two, W2), 'sec goes with cos, csc goes with sin.'], [mul(two, F2), `1 over ${f}² is not ${f}².`]] },
    ],
  }
}

/** f over (1 − g) + f over (1 + g) = 2 over f */
function cdPair(f: Fn): ProofT {
  const g: Fn = f === 'sin' ? 'cos' : 'sin'
  const F = trig(f), G = trig(g), F2 = trig(f, 2), G2 = trig(g, 2)
  const R = trig(f === 'sin' ? 'csc' : 'sec'), W = trig(f === 'sin' ? 'sec' : 'csc')
  const lo = sub(one, G), hi = add(one, G)
  return {
    lhs: add(frac(F, lo), frac(F, hi)), rhs: mul(two, R),
    steps: [
      { e: frac(add(mul(F, hi), mul(F, lo)), sub(one, G2)), why: 'common denominator; the bottom (1 − a)(1 + a) = 1 − a²', wrong: [[frac(mul(two, F), num(2)), 'Don’t add the denominators. Use a common denominator.'], [frac(add(mul(F, hi), mul(F, lo)), add(one, G2)), '(1 − a)(1 + a) = 1 − a².']] },
      { e: frac(mul(two, F), sub(one, G2)), why: `expand the top: the ${f} ${g} terms cancel`, wrong: [[frac(mul(two, F, G), sub(one, G2)), `The ${f} ${g} terms cancel, leaving ${f} + ${f}.`], [frac(F, sub(one, G2)), `${f} + ${f} = 2${f}.`]] },
      { e: frac(mul(two, F), F2), why: `1 − ${g}² = ${f}²`, wrong: [[frac(mul(two, F), G2), `1 − ${g}² = ${f}².`], [frac(mul(two, F), one), `1 − ${g}² is ${f}², not 1.`]] },
      { e: frac(two, F), why: `cancel one ${f}`, wrong: [[mul(two, F), `${f} over ${f}² is 1 over ${f}.`], [frac(two, F2), `One ${f} cancels from the top and the bottom.`]] },
      { e: mul(two, R), why: `1 over ${f} = ${f === 'sin' ? 'csc' : 'sec'}`, wrong: [[mul(two, W), 'sec goes with cos, csc goes with sin.'], [mul(two, F), `1 over ${f} is not ${f}.`]] },
    ],
  }
}

const commonDen: ProofT[] = [
  cdSquares('sin'), cdSquares('cos'), cdPair('sin'), cdPair('cos'),
  {
    lhs: add(tan1, cot1), rhs: mul(sec1, csc1),
    steps: [
      { e: add(frac(sin1, cos1), frac(cos1, sin1)), why: 'write with sin and cos', wrong: [[add(frac(sin1, cos1), frac(sin1, cos1)), 'cot = cos over sin.'], [add(frac(cos1, sin1), frac(cos1, sin1)), 'tan = sin over cos.']] },
      { e: frac(add(sin2, cos2), mul(cos1, sin1)), why: 'common denominator cos sin', wrong: [[frac(add(sin1, cos1), add(cos1, sin1)), 'Don’t add the tops and the bottoms.'], [frac(add(sin1, cos1), mul(cos1, sin1)), 'Each top gets multiplied by the other bottom, giving sin² + cos².']] },
      { e: frac(one, mul(cos1, sin1)), why: 'sin² + cos² = 1', wrong: [[frac(two, mul(cos1, sin1)), 'sin² + cos² is 1.'], [frac(zero, mul(cos1, sin1)), 'sin² + cos² = 1, not 0.']] },
      { e: mul(sec1, csc1), why: '1 over cos = sec, 1 over sin = csc', wrong: [[mul(cos1, sin1), '1 over cos is sec, not cos.'], [tan1, 'Split it as (1 over cos)(1 over sin).']] },
    ],
  },
  (() => {
    const hi = add(one, cos1)
    const den = mul(sin1, hi)
    return {
      lhs: add(frac(hi, sin1), frac(sin1, hi)), rhs: mul(two, csc1),
      steps: [
        { e: frac(add(pw(hi, 2), sin2), den), why: 'common denominator sin(1 + cos)', wrong: [[frac(add(hi, sin1), add(sin1, hi)), 'Don’t add the denominators.'], [frac(add(pw(hi, 2), sin2), sin1), 'The common denominator is sin(1 + cos).']] },
        { e: frac(add(one, mul(two, cos1), cos2, sin2), den), why: 'expand (1 + cos)²', wrong: [[frac(add(one, cos2, sin2), den), '(1 + cos)² has a middle term, 2cos.'], [frac(add(one, cos1, cos2, sin2), den), 'The middle term of (1 + cos)² is 2cos.']] },
        { e: frac(add(two, mul(two, cos1)), den), why: 'sin² + cos² = 1', wrong: [[frac(add(one, mul(two, cos1)), den), 'sin² + cos² = 1, and there was already a 1: 1 + 1 = 2.'], [frac(mul(two, cos1), den), 'sin² + cos² = 1, not 0.']] },
        { e: frac(mul(two, hi), den), why: 'factor out 2', wrong: [[frac(mul(two, add(one, mul(two, cos1))), den), '2 + 2cos = 2(1 + cos).'], [frac(mul(two, hi), sin1), 'Keep the whole bottom for now.']] },
        { e: frac(two, sin1), why: 'cancel (1 + cos)', wrong: [[frac(two, den), '(1 + cos) is on the top and the bottom, so it cancels.'], [mul(two, sin1), 'It is 2 over sin, not 2 × sin.']] },
        { e: mul(two, csc1), why: '1 over sin = csc', wrong: [[mul(two, sec1), 'csc goes with sin.'], [mul(two, sin1), '1 over sin is csc, not sin.']] },
      ],
    }
  })(),
]

const conjugates: ProofT[] = [conjugate('sin', -1), conjugate('cos', -1), conjugate('sin', 1), conjugate('cos', 1), conjugateRecip('sec', 'tan'), conjugateRecip('csc', 'cot')]

const V11 = ['θ', 'x', 'A', 'β']

/* ---------- Simplify (one step) ---------- */
const simplifiers: { e: Ex; ans: Ex; wrong: [Ex, ReactNode][] }[] = [
  { e: mul(tan1, cos1), ans: sin1, wrong: [[cos1, 'tan × cos = (sin over cos) × cos.'], [one, 'Only the cos cancels.']] },
  { e: frac(sin1, tan1), ans: cos1, wrong: [[sec1, 'Dividing by sin over cos = multiplying by cos over sin.'], [tan1, 'Write tan as sin over cos first.']] },
  { e: sub(one, cos2), ans: sin2, wrong: [[sin1, 'Keep the square: sin².'], [cos2, 'From sin² + cos² = 1.']] },
  { e: sub(one, sin2), ans: cos2, wrong: [[cos1, 'Keep the square: cos².'], [sin2, 'From sin² + cos² = 1.']] },
  { e: frac(sub(one, cos2), sin1), ans: sin1, wrong: [[cos1, '1 − cos² = sin² first.'], [sin2, 'sin² over sin = sin.']] },
  { e: frac(sub(one, sin2), cos1), ans: cos1, wrong: [[sin1, '1 − sin² = cos² first.'], [cos2, 'cos² over cos = cos.']] },
  { e: add(mul(cos2, tan2), cos2), ans: one, wrong: [[cos2, 'cos² tan² = sin², then sin² + cos² = 1.'], [sin2, 'cos² tan² = sin², and there is still a cos².']] },
  { e: mul(sin1, csc1), ans: one, wrong: [[sin2, 'csc = 1 over sin.'], [zero, 'A number times its reciprocal is 1.']] },
  { e: mul(cos1, sec1), ans: one, wrong: [[cos2, 'sec = 1 over cos.'], [zero, 'A number times its reciprocal is 1.']] },
  { e: sub(pw(add(sin1, cos1), 2), mul(two, sin1, cos1)), ans: one, wrong: [[zero, 'Expand: sin² + 2sin cos + cos².'], [add(one, mul(two, sin1, cos1)), 'The 2sin cos terms cancel.']] },
  { e: sub(csc2, cot2), ans: one, wrong: [[num(-1), '1 + cot² = csc².'], [sec2, '1 + cot² = csc², so csc² − cot² = 1.']] },
  { e: add(one, tan2), ans: sec2, wrong: [[csc2, '1 + tan² = sec² (divide sin² + cos² = 1 by cos²).'], [one, 'tan² is not 0.']] },
  { e: mul(tan1, cot1), ans: one, wrong: [[tan2, 'cot = 1 over tan.'], [zero, 'A number times its reciprocal is 1.']] },
]
const pool = [sin1, cos1, tan1, sin2, cos2, one, sec1, csc1, tan2]

function simplify(rng: Rng): Problem {
  const v = rng.pick(V11)
  const T = rng.pick(simplifiers)
  const wrong = T.wrong.filter(([w]) => differs(T.ans, w))
  const choices = choose(rng, { key: T.ans.s, content: T.ans.r(v) }, wrong.map(([w, hint]) => ({ key: w.s, content: w.r(v), hint })), () => {
    const w = rng.pick(pool)
    return { key: differs(T.ans, w) ? w.s : T.ans.s, content: w.r(v) }
  })
  const steps = [{ ask: 'Simplify:', choices }]
  return {
    prompt: <Math_>{T.e.r(v)}</Math_>,
    steps,
    solution: [
      { math: T.e.r(v), note: 'rewrite using sin² + cos² = 1, tan = sin over cos, and the reciprocals' },
      { math: <>= {T.ans.r(v)}</>, note: 'check: try any angle on both and compare' },
    ],
    check: () => checkChoices(steps) ?? (same(T.e, T.ans) ? null : 'simplified answer is wrong'),
  }
}

/* ---------- Spot the identity ---------- */
type Stmt = { l: Ex; r: Ex; why?: string }
const true11: Stmt[] = [
  { l: add(sin2, cos2), r: one, why: 'Pythagoras on the unit circle: x² + y² = 1' },
  { l: add(one, tan2), r: sec2, why: 'divide sin² + cos² = 1 by cos²' },
  { l: mul(add(one, sin1), sub(one, sin1)), r: cos2, why: 'difference of squares gives 1 − sin², which is cos²' },
  { l: sub(sin4, cos4), r: sub(sin2, cos2), why: 'difference of squares, then sin² + cos² = 1' },
  { l: pw(add(sin1, cos1), 2), r: add(one, mul(two, sin1, cos1)), why: 'expand, then sin² + cos² = 1' },
  { l: add(tan1, cot1), r: mul(sec1, csc1), why: 'common denominator, then sin² + cos² = 1' },
  { l: frac(tan1, sin1), r: sec1, why: 'sin over cos, divided by sin, is 1 over cos' },
]
const false11: Stmt[] = [
  { l: pw(add(sin1, cos1), 2), r: one }, { l: sub(one, sin1), r: cos1 }, { l: frac(cos1, sin1), r: tan1 },
  { l: sub(sin2, cos2), r: one }, { l: mul(sub(one, cos1), add(one, cos1)), r: cos2 }, { l: add(sin1, cos1), r: one },
  { l: frac(one, sin1), r: sec1 }, { l: add(one, cot2), r: sec2 },
]
const true12: Stmt[] = [
  { l: S2x, r: mul(two, sin1, cos1), why: 'the double angle formula: put B = A in sin(A + B)' },
  { l: C2x, r: sub(one, mul(two, sin2)), why: 'cos² − sin², with cos² = 1 − sin²' },
  { l: C2x, r: sub(mul(two, cos2), one), why: 'cos² − sin², with sin² = 1 − cos²' },
  { l: pw(add(sin1, cos1), 2), r: add(one, S2x), why: 'expand, then sin² + cos² = 1 and 2sin cos = sin 2x' },
  { l: trig('sin', 1, argShift(1, 2, 'c-x')), r: cos1, why: 'compound angle formula with sin(π over 2) = 1, cos(π over 2) = 0' },
  { l: trig('cos', 1, argShift(1, 1, 'c-x')), r: neg(cos1), why: 'compound angle formula with cos π = −1, sin π = 0' },
  { l: trig('sin', 1, argShift(1, 1, 'x+c')), r: neg(sin1), why: 'compound angle formula with cos π = −1, sin π = 0' },
]
const false12: Stmt[] = [
  { l: S2x, r: mul(two, sin1) }, { l: C2x, r: mul(two, cos1) }, { l: C2x, r: sub(one, mul(two, cos2)) },
  { l: trig('sin', 1, argShift(1, 1, 'c-x')), r: neg(sin1) }, { l: trig('cos', 1, argShift(1, 2, 'x+c')), r: sin1 },
  { l: T2x, r: mul(two, tan1) }, { l: trig('sin', 1, argShift(1, 2, 'x+c')), r: add(sin1, one) },
]

function spot(rng: Rng, trues: Stmt[], falses: Stmt[], vars: string[], radians: boolean): Problem {
  const v = rng.pick(vars)
  const T = rng.pick(trues)
  const F = rng.shuffle(falses).slice(0, 3)
  const show = (s: Stmt) => <>{s.l.r(v)} = {s.r.r(v)}</>
  const counter = (s: Stmt) => {
    for (const d of [30, 45, 60, 20]) {
      const t = (d * Math.PI) / 180
      const a = s.l.f(t), b = s.r.f(t)
      if (Number.isFinite(a) && Number.isFinite(b) && Math.abs(a) < 1e6 && Math.abs(b) < 1e6 && Math.abs(a - b) > 1e-6)
        return (
          <>
            Try {v} = {radians ? piR(d / gcd(d, 180), 180 / gcd(d, 180)) : `${d}°`}: the left side ≈ {a.toFixed(3).replace('-', '−')}, the right side ≈ {b.toFixed(3).replace('-', '−')}.
          </>
        )
    }
    return 'Try a few angles on both sides.'
  }
  const steps = [
    {
      ask: 'Which one is an identity (true for every angle)?',
      choices: choose(rng, { key: `${T.l.s}=${T.r.s}`, content: show(T) }, F.map((s) => ({ key: `${s.l.s}=${s.r.s}`, content: show(s), hint: <>Not an identity. {counter(s)}</> }))),
    },
  ]
  return {
    prompt: <>One of these equations is true for every angle. The others only look right.</>,
    steps,
    solution: [
      { math: show(T), note: <>an identity: {T.why}</> },
      ...F.map((s) => ({ math: <>{show(s)} ✗</>, note: counter(s) })),
    ],
    check: () => {
      const c = checkChoices(steps)
      if (c) return c
      if (!same(T.l, T.r)) return 'the "true" statement is false'
      for (const s of F) if (!differs(s.l, s.r)) return 'a "false" statement is actually true'
      return null
    },
  }
}

/* ---------- Grade 12: compound angle proofs ---------- */
function compoundProof(rng: Rng): Problem {
  const F = rng.pick<Fn>(['sin', 'cos'])
  const [cn, cd] = rng.pick([[1, 2], [1, 1], [3, 2]] as const)
  const form = rng.pick(['c-x', 'x+c', 'x-c'] as const)
  const arg: Arg = argShift(cn, cd, form)
  const c = (cn * Math.PI) / cd
  const sc = Math.round(Math.sin(c)), cc = Math.round(Math.cos(c))
  const K = argConst(cn, cd)
  const op: 1 | -1 = form === 'x+c' ? 1 : -1
  const [A, B]: [Arg, Arg] = form === 'c-x' ? [K, ax] : [ax, K]
  const t = (fn: Fn, a: Arg) => trig(fn, 1, a)
  const val = (fn: Fn, a: Arg) => (a === K ? num(fn === 'sin' ? sc : cc) : null)
  // the expansion and the same thing with the constants replaced by numbers
  const pair = (f1: Fn, f2: Fn): [Ex, Ex] => {
    const n1 = val(f1, A), n2 = val(f2, B)
    const x1 = t(f1, A), x2 = t(f2, B)
    return [mul(x1, x2), n1 ? mulB(n1, x2) : mulB(n2!, x1)]
  }
  const [p1, q1] = F === 'sin' ? pair('sin', 'cos') : pair('cos', 'cos')
  const [p2, q2] = F === 'sin' ? pair('cos', 'sin') : pair('sin', 'sin')
  const s2: 1 | -1 = F === 'sin' ? op : op === 1 ? -1 : 1
  const expanded = sum([1, p1], [s2, p2])
  const subbed = sum([1, q1], [s2, q2])
  // simplify: coefficient of sin x and of cos x
  const ks = Math.round(subbed.f(Math.PI / 2)) // at x = π/2: sin = 1, cos = 0
  const kc = Math.round(subbed.f(0))
  const result = ks !== 0 ? (ks > 0 ? sin1 : neg(sin1)) : kc > 0 ? cos1 : neg(cos1)
  const flipped = ks !== 0 ? (ks > 0 ? neg(sin1) : sin1) : kc > 0 ? neg(cos1) : cos1
  const other = ks !== 0 ? (ks > 0 ? cos1 : neg(cos1)) : kc > 0 ? sin1 : neg(sin1)
  const lhs = trig(F, 1, arg)
  const naive = sum([1, t(F, A)], [op, t(F, B)])
  const wrongSign = sum([1, p1], [s2 === 1 ? -1 : 1, p2])
  const otherFormula = F === 'sin' ? sum([1, mul(t('cos', A), t('cos', B))], [op === 1 ? -1 : 1, mul(t('sin', A), t('sin', B))]) : sum([1, mul(t('sin', A), t('cos', B))], [op, mul(t('cos', A), t('sin', B))])
  // the same substitution with sin and cos of the constant swapped
  const swapVal = (fn: Fn) => num(fn === 'sin' ? cc : sc)
  const swapPair = (f1: Fn, f2: Fn) => (A === K ? mulB(swapVal(f1), t(f2, B)) : mulB(swapVal(f2), t(f1, A)))
  const swapped = F === 'sin' ? sum([1, swapPair('sin', 'cos')], [s2, swapPair('cos', 'sin')]) : sum([1, swapPair('cos', 'cos')], [s2, swapPair('sin', 'sin')])
  // a sign slip with the exact values
  const negVal = (fn: Fn) => num(-(fn === 'sin' ? sc : cc))
  const negPair = (f1: Fn, f2: Fn) => (A === K ? mulB(negVal(f1), t(f2, B)) : mulB(negVal(f2), t(f1, A)))
  const negated = F === 'sin' ? sum([1, negPair('sin', 'cos')], [s2, negPair('cos', 'sin')]) : sum([1, negPair('cos', 'cos')], [s2, negPair('sin', 'sin')])
  const formula = F === 'sin' ? `sin(A ${op > 0 ? '+' : '−'} B) = sin A cos B ${op > 0 ? '+' : '−'} cos A sin B` : `cos(A ${op > 0 ? '+' : '−'} B) = cos A cos B ${op > 0 ? '−' : '+'} sin A sin B`
  const T: ProofT = {
    lhs, rhs: result,
    steps: [
      { e: expanded, why: formula, wrong: [[naive, `${F}(A ± B) is not ${F} A ± ${F} B. Use the compound angle formula.`], [wrongSign, `Check the sign: ${formula}.`], [otherFormula, `That’s the ${F === 'sin' ? 'cos' : 'sin'} formula.`]] },
      { e: subbed, why: <>exact values: sin({piR(cn, cd)}) = {sc < 0 ? '−1' : sc}, cos({piR(cn, cd)}) = {cc < 0 ? '−1' : cc}</>, wrong: [[swapped, <>On the unit circle, angle {piR(cn, cd)} is the point (cos, sin) = ({cc < 0 ? '−1' : cc}, {sc < 0 ? '−1' : sc}).</>], [negated, <>Check the signs: angle {piR(cn, cd)} is the point ({cc < 0 ? '−1' : cc}, {sc < 0 ? '−1' : sc}) on the unit circle.</>]] },
      { e: result, why: 'multiply out; the zero term disappears', wrong: [[flipped, 'Check the sign.'], [other, 'Which term survives? The one multiplied by 0 disappears.']] },
    ],
  }
  return proof(rng, T, 'x')
}

/* ---------- Grade 12: double angle proofs ---------- */
const doubleProofs: ProofT[] = [
  {
    lhs: pw(add(sin1, cos1), 2), rhs: add(one, S2x),
    steps: [
      { e: add(sin2, mul(two, sin1, cos1), cos2), why: 'expand (a + b)²', wrong: [[add(sin2, cos2), 'Don’t lose the middle term 2ab.'], [add(sin2, mul(sin1, cos1), cos2), 'The middle term is 2ab.']] },
      { e: add(one, mul(two, sin1, cos1)), why: 'sin² + cos² = 1', wrong: [[mul(two, sin1, cos1), 'sin² + cos² = 1, not 0.'], [add(two, mul(two, sin1, cos1)), 'sin² + cos² is 1.']] },
      { e: add(one, S2x), why: '2 sin x cos x = sin 2x', wrong: [[add(one, mul(two, S2x)), '2 sin x cos x is sin 2x, not 2 sin 2x.'], [add(one, C2x), 'sin 2x = 2 sin x cos x.']] },
    ],
  },
  {
    lhs: frac(S2x, add(one, C2x)), rhs: tan1,
    steps: [
      { e: frac(mul(two, sin1, cos1), add(one, sub(mul(two, cos2), one))), why: 'sin 2x = 2 sin x cos x; pick the cos 2x = 2cos² x − 1 form so the 1s cancel', wrong: [[frac(mul(two, sin1, cos1), add(one, mul(two, cos1))), 'cos 2x is not 2 cos x.'], [frac(mul(two, sin1), add(one, sub(mul(two, cos2), one))), 'sin 2x = 2 sin x cos x, not 2 sin x.']] },
      { e: frac(mul(two, sin1, cos1), mul(two, cos2)), why: '1 − 1 = 0', wrong: [[frac(mul(two, sin1, cos1), sub(mul(two, cos2), two)), 'The +1 and −1 cancel.'], [frac(mul(two, sin1, cos1), mul(two, cos1)), 'Keep the square: 2cos² x.']] },
      { e: frac(sin1, cos1), why: 'cancel 2 cos x', wrong: [[frac(sin1, cos2), 'cos x over cos² x leaves one cos x underneath.'], [frac(mul(two, sin1), cos1), 'The 2s cancel too.']] },
      { e: tan1, why: 'sin over cos = tan', wrong: [[cot1, 'cos over sin is cot.'], [sec1, 'sec is 1 over cos.']] },
    ],
  },
  {
    lhs: frac(sub(one, C2x), S2x), rhs: tan1,
    steps: [
      { e: frac(sub(one, sub(one, mul(two, sin2))), mul(two, sin1, cos1)), why: 'use cos 2x = 1 − 2sin² x so the 1s cancel', wrong: [[frac(sub(one, mul(two, cos1)), mul(two, sin1, cos1)), 'cos 2x is not 2 cos x.'], [frac(sub(one, sub(one, mul(two, sin2))), mul(two, sin1)), 'sin 2x = 2 sin x cos x.']] },
      { e: frac(mul(two, sin2), mul(two, sin1, cos1)), why: '1 − 1 = 0, and −(−2sin² x) = +2sin² x', wrong: [[frac(neg(mul(two, sin2)), mul(two, sin1, cos1)), 'Subtracting a negative gives a positive.'], [frac(sub(two, mul(two, sin2)), mul(two, sin1, cos1)), '1 − 1 = 0.']] },
      { e: frac(sin1, cos1), why: 'cancel 2 sin x', wrong: [[frac(sin2, cos1), 'sin² x over sin x leaves one sin x.'], [frac(cos1, sin1), 'sin stays on top.']] },
      { e: tan1, why: 'sin over cos = tan', wrong: [[cot1, 'cos over sin is cot.'], [mul(two, tan1), 'The 2s already cancelled.']] },
    ],
  },
  {
    lhs: sub(cos4, sin4), rhs: C2x,
    steps: [
      { e: mul(sub(cos2, sin2), add(cos2, sin2)), why: 'difference of squares', wrong: [[pw(sub(cos2, sin2), 2), 'a² − b² = (a − b)(a + b).'], [mul(add(cos2, sin2), add(cos2, sin2)), 'One bracket has a minus.']] },
      { e: mulB(sub(cos2, sin2), one), why: 'sin² + cos² = 1', wrong: [[mulB(sub(cos2, sin2), zero), 'sin² + cos² = 1, not 0.'], [mulB(sub(cos2, sin2), two), 'sin² + cos² is 1.']] },
      { e: sub(cos2, sin2), why: 'multiplying by 1 changes nothing', wrong: [[sub(sin2, cos2), 'Keep the order: cos² − sin².'], [one, 'This bracket has a minus; it isn’t 1.']] },
      { e: C2x, why: 'cos² x − sin² x = cos 2x', wrong: [[S2x, 'cos² x − sin² x is cos 2x.'], [neg(C2x), 'Check the order: cos² − sin².']] },
    ],
  },
  {
    lhs: frac(C2x, add(cos1, sin1)), rhs: sub(cos1, sin1),
    steps: [
      { e: frac(sub(cos2, sin2), add(cos1, sin1)), why: 'use cos 2x = cos² x − sin² x', wrong: [[frac(sub(one, mul(two, cos2)), add(cos1, sin1)), 'cos 2x = 2cos² x − 1, not 1 − 2cos² x.'], [frac(mul(two, cos1), add(cos1, sin1)), 'cos 2x is not 2 cos x.']] },
      { e: frac(mul(sub(cos1, sin1), add(cos1, sin1)), add(cos1, sin1)), why: 'difference of squares', wrong: [[frac(pw(sub(cos1, sin1), 2), add(cos1, sin1)), 'a² − b² = (a − b)(a + b), not (a − b)².'], [frac(pw(add(cos1, sin1), 2), add(cos1, sin1)), 'Check the signs.']] },
      { e: sub(cos1, sin1), why: 'cancel (cos x + sin x)', wrong: [[add(cos1, sin1), 'The (cos x + sin x) cancels; (cos x − sin x) is left.'], [sub(sin1, cos1), 'Keep the order: cos x − sin x.']] },
    ],
  },
  {
    lhs: frac(S2x, mul(two, sin1)), rhs: cos1,
    steps: [
      { e: frac(mul(two, sin1, cos1), mul(two, sin1)), why: 'sin 2x = 2 sin x cos x', wrong: [[frac(mul(two, sin1), mul(two, sin1)), 'sin 2x = 2 sin x cos x, not 2 sin x.'], [frac(mul(sin1, cos1), mul(two, sin1)), 'Don’t drop the 2.']] },
      { e: cos1, why: 'cancel 2 sin x', wrong: [[sin1, '2 sin x cancels, leaving cos x.'], [mul(two, cos1), 'The 2s cancel too.']] },
    ],
  },
]

/* ---------- Grade 12: exact values with compound angles ---------- */
type Sp = { s: number; r: number; d: number } // s·√r over d
function special(fn: 'sin' | 'cos', deg: number): Sp {
  const v = Math[fn]((deg * Math.PI) / 180)
  if (Math.abs(v) < 1e-9) return { s: 0, r: 1, d: 1 }
  const s = v > 0 ? 1 : -1
  const m = Math.abs(v)
  if (Math.abs(m - 1) < 1e-9) return { s, r: 1, d: 1 }
  if (Math.abs(m - 0.5) < 1e-9) return { s, r: 1, d: 2 }
  if (Math.abs(m - Math.SQRT2 / 2) < 1e-9) return { s, r: 2, d: 2 }
  return { s, r: 3, d: 2 }
}
const spR = (p: Sp) => (p.s === 0 ? '0' : <>{p.s < 0 && '−'}{p.d === 1 ? '1' : <Frac n={p.r === 1 ? '1' : `√${p.r}`} d={p.d} />}</>)
const angleR = (deg: number, rad: boolean): ReactNode => {
  if (!rad) return `${deg}°`
  const g = gcd(deg, 180)
  return piR(deg / g, 180 / g)
}
/** (p√6 + q√2) over 4 */
function sixTwo(p: number, q: number): ReactNode {
  if (p > 0 && q > 0) return <Frac n="√6 + √2" d={4} />
  if (p > 0 && q < 0) return <Frac n="√6 − √2" d={4} />
  if (p < 0 && q > 0) return <Frac n="√2 − √6" d={4} />
  return <>−<Frac n="√6 + √2" d={4} /></>
}
const vkey = (x: number) => `v:${x.toFixed(6)}`

function exactValue(rng: Rng): Problem {
  const rad = rng.chance(0.5)
  const T = rng.pick([15, 75, 105, 165, 195, 255, 285, 345])
  const fn = rng.pick(['sin', 'cos'] as const)
  // all ways to write T as A ± B with special angles
  const specials = [30, 45, 60, 120, 135, 150, 210, 225, 240, 300, 315, 330]
  const ways: [number, 1 | -1, number][] = []
  for (const A of specials) for (const B of [30, 45, 60]) {
    if (A + B === T && A % 45 !== B % 45) ways.push([A, 1, B])
    if (A - B === T && A % 45 !== B % 45) ways.push([A, -1, B])
  }
  const [A, op, B] = rng.pick(ways)
  const opS = op > 0 ? '+' : '−'
  const value = Math[fn]((T * Math.PI) / 180)
  // (p√6 + q√2)/4
  let p = 1, q = 1
  for (const pp of [1, -1]) for (const qq of [1, -1]) if (Math.abs((pp * Math.sqrt(6) + qq * Math.SQRT2) / 4 - value) < 1e-9) { p = pp; q = qq }
  const sA = special('sin', A), cA = special('cos', A), sB = special('sin', B), cB = special('cos', B)
  const [x1, y1, x2, y2] = fn === 'sin' ? [sA, cB, cA, sB] : [cA, cB, sA, sB]
  const sign2 = fn === 'sin' ? op : -op
  const term = (a: Sp, b: Sp, sg: number) => {
    const s = a.s * b.s * sg
    const r = a.r * b.r
    return { s, rad: r === 6 ? '√6' : r === 2 ? '√2' : r === 3 ? '√3' : '1' }
  }
  const t1 = term(x1, y1, 1), t2 = term(x2, y2, sign2)
  const naive = Math[fn]((A * Math.PI) / 180) + op * Math[fn]((B * Math.PI) / 180)
  const naiveR = (() => {
    const a = special(fn, A), b = special(fn, B)
    const part = (x: Sp) => (x.r === 1 ? '1' : `√${x.r}`)
    const bs = b.s * op
    const top = `${a.s < 0 ? '−' : ''}${part(a)} ${bs < 0 ? '−' : '+'} ${part(b)}`
    return <Frac n={top} d={2} />
  })()
  const other = fn === 'sin' ? Math.cos((T * Math.PI) / 180) : Math.sin((T * Math.PI) / 180)
  let po = 1, qo = 1
  for (const pp of [1, -1]) for (const qq of [1, -1]) if (Math.abs((pp * Math.sqrt(6) + qq * Math.SQRT2) / 4 - other) < 1e-9) { po = pp; qo = qq }

  const decompKey = (a: number, o: number, b: number) => `${a}${o > 0 ? '+' : '-'}${b}`
  const decompR = (a: number, o: number, b: number) => <>{angleR(a, rad)} {o > 0 ? '+' : '−'} {angleR(b, rad)}</>
  const badDecomps: Choice[] = [
    { key: decompKey(T - 15, 1, 15), content: decompR(T - 15, 1, 15), hint: <>{angleR(15, rad)} isn’t a special angle, so we don’t know its exact value yet.</> },
    { key: decompKey(A, -op, B), content: decompR(A, -op, B), hint: 'Check the arithmetic: that doesn’t add up to the angle.' },
    { key: decompKey(T + 30, 1, 30), content: decompR(T + 30, 1, 30), hint: 'Check the arithmetic: that doesn’t add up to the angle.' },
  ]
  const steps = [
    {
      ask: <>Step 1: write {angleR(T, rad)} using special angles.</>,
      choices: choose(rng, { key: decompKey(A, op, B), content: decompR(A, op, B) }, badDecomps),
    },
    {
      ask: 'Step 2: the exact value is…',
      choices: choose(
        rng,
        { key: vkey(value), content: sixTwo(p, q) },
        [
          { key: vkey(-value), content: sixTwo(-p, -q), hint: 'Check the sign. Which quadrant is the angle in? (CAST)' },
          { key: vkey((p * Math.sqrt(6) - q * Math.SQRT2) / 4), content: sixTwo(p, -q), hint: <>Check the sign in the middle of the formula: {fn === 'sin' ? 'sin(A ± B) = sin A cos B ± cos A sin B' : 'cos(A ± B) = cos A cos B ∓ sin A sin B'}.</> },
          { key: vkey(naive), content: naiveR, hint: <>{fn}(A ± B) is not {fn} A ± {fn} B. Use the compound angle formula.</> },
          { key: vkey(other), content: sixTwo(po, qo), hint: <>That’s the value of {fn === 'sin' ? 'cos' : 'sin'} {angleR(T, rad)}.</> },
        ],
      ),
    },
  ]
  const expand =
    fn === 'sin' ? (
      <>sin {angleR(A, rad)} cos {angleR(B, rad)} {opS} cos {angleR(A, rad)} sin {angleR(B, rad)}</>
    ) : (
      <>cos {angleR(A, rad)} cos {angleR(B, rad)} {op > 0 ? '−' : '+'} sin {angleR(A, rad)} sin {angleR(B, rad)}</>
    )
  const part = (t: { s: number; rad: string }, first: boolean) => (
    <>
      {first ? (t.s < 0 ? '−' : '') : t.s < 0 ? ' − ' : ' + '}
      <Frac n={t.rad} d={4} />
    </>
  )
  return {
    prompt: (
      <>
        Find the exact value of <Math_>{fn} {angleR(T, rad)}</Math_>.
      </>
    ),
    steps,
    solution: [
      { math: <>{fn} {angleR(T, rad)} = {fn}({decompR(A, op, B)})</>, note: 'split it into special angles' },
      { math: <>= {expand}</>, note: 'compound angle formula' },
      { math: <>= ({spR(x1)})({spR(y1)}) {sign2 > 0 ? '+' : '−'} ({spR(x2)})({spR(y2)})</>, note: 'exact values from the special triangles' },
      { math: <>= {part(t1, true)}{part(t2, false)}</>, note: 'multiply: √2 × √3 = √6' },
      { math: <>= {sixTwo(p, q)}</>, note: 'combine over 4' },
    ],
    check: () => {
      const c = checkChoices(steps)
      if (c) return c
      if (A + op * B !== T) return 'bad decomposition'
      const recon = (t1.s * Math.sqrt(t1.rad === '√6' ? 6 : 2) + t2.s * Math.sqrt(t2.rad === '√6' ? 6 : 2)) / 4
      if (Math.abs(recon - value) > 1e-9) return `products don't match the value of ${fn} ${T}`
      return null
    },
  }
}

/* ---------- Grade 12: double angle from one ratio ---------- */
const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]] as const
function doubleFromRatio(rng: Rng): Problem {
  const [p, q, h] = rng.pick(TRIPLES)
  const [a, b] = rng.chance(0.5) ? [p, q] : [q, p] // a goes with sin, b with cos
  const Q = rng.int(1, 4)
  const sy = Q <= 2 ? 1 : -1
  const sx = Q === 1 || Q === 4 ? 1 : -1
  const sinv = (sy * a) / h, cosv = (sx * b) / h
  const given = rng.pick(['sin', 'cos'] as const)
  const want = rng.pick(['sin', 'cos', 'tan'] as const)
  const range = [<>0 &lt; θ &lt; {piR(1, 2)}</>, <>{piR(1, 2)} &lt; θ &lt; π</>, <>π &lt; θ &lt; {piR(3, 2)}</>, <>{piR(3, 2)} &lt; θ &lt; 2π</>][Q - 1]
  const F = (n: number, d: number) => <FracNum n={n} d={d} />
  const gv = given === 'sin' ? sinv : cosv
  const ov = given === 'sin' ? cosv : sinv
  const otherFn = given === 'sin' ? 'cos' : 'sin'
  const oNum = given === 'sin' ? sx * b : sy * a
  const gNum = given === 'sin' ? sy * a : sx * b
  const val = want === 'sin' ? 2 * sinv * cosv : want === 'cos' ? cosv * cosv - sinv * sinv : (2 * sinv * cosv) / (cosv * cosv - sinv * sinv)
  const numer = want === 'sin' ? 2 * sy * a * sx * b : want === 'cos' ? b * b - a * a : 2 * sy * a * sx * b
  const denom = want === 'tan' ? b * b - a * a : h * h
  const steps = [
    {
      ask: <>Step 1: find {otherFn} θ.</>,
      choices: choose(
        rng,
        { key: vkey(ov), content: F(oNum, h) },
        [
          { key: vkey(-ov), content: F(-oNum, h), hint: 'Check the sign with CAST: which ratios are positive in this quadrant?' },
          { key: vkey(h / Math.abs(oNum)), content: F(h, Math.abs(oNum)), hint: 'The hypotenuse goes on the bottom for sin and cos.' },
          { key: vkey(gv), content: F(gNum, h), hint: `That’s ${given} θ, which you were given.` },
        ],
      ),
    },
    {
      ask: <>Step 2: {want} 2θ = …</>,
      choices: choose(
        rng,
        { key: vkey(val), content: F(numer, denom) },
        [
          { key: vkey(-val), content: F(-numer, denom), hint: 'Check the signs of sin θ and cos θ in this quadrant.' },
          want === 'sin'
            ? { key: vkey(2 * sinv), content: F(2 * sy * a, h), hint: 'sin 2θ is not 2 sin θ. Use sin 2θ = 2 sin θ cos θ.' }
            : want === 'cos'
              ? { key: vkey(2 * cosv), content: F(2 * sx * b, h), hint: 'cos 2θ is not 2 cos θ. Use cos 2θ = cos² θ − sin² θ.' }
              : { key: vkey((2 * sinv) / cosv), content: F(2 * sy * a * sx * b, b * b), hint: 'tan 2θ is not 2 tan θ. Use tan 2θ = 2 tan θ over (1 − tan² θ).' },
          want === 'sin'
            ? { key: vkey(sinv * cosv), content: F(sy * a * sx * b, h * h), hint: 'Don’t forget the 2 in 2 sin θ cos θ.' }
            : want === 'cos'
              ? { key: vkey(cosv * cosv), content: F(b * b, h * h), hint: 'cos 2θ = cos² θ − sin² θ: don’t forget to subtract sin² θ.' }
              : { key: vkey((2 * sinv * cosv) / (h * h)), content: F(numer, h * h), hint: 'tan 2θ = sin 2θ over cos 2θ: divide by cos 2θ.' },
        ],
      ),
    },
  ]
  const formula = want === 'sin' ? <>sin 2θ = 2 sin θ cos θ = 2({F(sy * a, h)})({F(sx * b, h)})</> : want === 'cos' ? <>cos 2θ = cos² θ − sin² θ = ({F(sx * b, h)})² − ({F(sy * a, h)})²</> : <>tan 2θ = <Frac n="sin 2θ" d="cos 2θ" /> = <Frac n={F(2 * sy * a * sx * b, h * h)} d={F(b * b - a * a, h * h)} /></>
  return {
    prompt: (
      <>
        If <Math_>{given} θ = {F(gNum, h)}</Math_> and <Math_>{range}</Math_>, find <Math_>{want} 2θ</Math_>.
      </>
    ),
    steps,
    solution: [
      { math: <>other side = <Sqrt>{h}² − {given === 'sin' ? a : b}²</Sqrt> = {given === 'sin' ? b : a}</>, note: 'Pythagoras in the reference triangle' },
      { math: <>{otherFn} θ = {F(oNum, h)}</>, note: `CAST: in quadrant ${['I', 'II', 'III', 'IV'][Q - 1]}, ${otherFn} is ${oNum > 0 ? 'positive' : 'negative'}` },
      { math: formula, note: 'double angle formula' },
      { math: <>= {F(numer, denom)}</>, note: 'simplify' },
    ],
    check: () => {
      const c = checkChoices(steps)
      if (c) return c
      const th = Math.atan2(sinv, cosv)
      const real = want === 'sin' ? Math.sin(2 * th) : want === 'cos' ? Math.cos(2 * th) : Math.tan(2 * th)
      if (Math.abs(real - val) > 1e-9 || Math.abs(numer / denom - val) > 1e-9) return 'double angle value is wrong'
      return null
    },
  }
}

/* ---------- the kinds students can focus on ---------- */
export const trigIdentity11: Kind[] = [
  { id: 'quot', test: 'all', label: 'Quotient & reciprocal', group: 'Proofs by method', make: (rng) => proof(rng, rng.pick(quotient), rng.pick(V11)) },
  { id: 'pyth', test: 'all', label: 'Pythagorean substitution', group: 'Proofs by method', make: (rng) => proof(rng, rng.pick(pythagorean), rng.pick(V11)) },
  { id: 'conj', test: 'all', label: 'Multiply by the conjugate', group: 'Proofs by method', make: (rng) => proof(rng, rng.pick(conjugates), rng.pick(V11)) },
  { id: 'cd', test: 'all', label: 'Common denominator', group: 'Proofs by method', make: (rng) => proof(rng, rng.pick(commonDen), rng.pick(V11)) },
  { id: 'simp', label: 'Simplify', group: 'Quick checks', make: simplify },
  { id: 'spot', label: 'Spot the identity', group: 'Quick checks', make: (rng) => spot(rng, true11, false11, V11, false) },
]
export const trigIdentity12: Kind[] = [
  { id: 'exact', label: 'Exact values (compound angles)', group: 'Compound & double angle', make: exactValue },
  { id: 'dbl', label: 'Double angle from one ratio', group: 'Compound & double angle', make: doubleFromRatio },
  { id: 'cproof', test: 'all', label: 'Prove with compound angles', group: 'Proofs', make: compoundProof },
  { id: 'dproof', test: 'all', label: 'Prove with double angles', group: 'Proofs', make: (rng) => proof(rng, rng.pick(doubleProofs), 'x') },
  { id: 'spot12', label: 'Spot the identity', group: 'Proofs', make: (rng) => spot(rng, true12, false12, ['x'], true) },
]

