/* oxlint-disable react/only-export-components -- question data file */
import { Frac } from '../../components/ui'
import type { Rng } from '../../lib/rng'
import type { Kind, PStep, Problem } from '../types'
import { big, fact, fracChoices, intChoices, nCr, nPr, prob } from './dmfmt'

/* MDM4U strand A: counting and probability. Every count is built from "fill the slots" (the Permutations &
   Combinations page): n! arrangements, divide out orders that don't matter. */

const C = ({ n, r }: { n: number | string; r: number | string }) => <><sub className="text-[0.7em]">{n}</sub>C<sub className="text-[0.7em]">{r}</sub></>
const P = ({ n, r }: { n: number | string; r: number | string }) => <><sub className="text-[0.7em]">{n}</sub>P<sub className="text-[0.7em]">{r}</sub></>

/* =================== Factorials =================== */
function factdm(rng: Rng): Problem {
  if (rng.chance(0.5)) {
    const n = rng.int(6, 10), k = rng.int(2, 4), m = n - k
    const v = fact(n) / fact(m)
    const steps: PStep[] = [{ ask: 'Value:', choices: intChoices(rng, v, [[fact(k), `You can’t cancel inside the factorial: ${n}! over ${m}! is not ${k}!.`], [v * m, `Stop before ${m}: the ${m}! cancels all of it.`], [fact(n) / m, `Divide by ${m}!, not by ${m}.`]]) }]
    return prob(<>Evaluate <Frac n={`${n}!`} d={`${m}!`} />.</>, steps, [
      { math: <><Frac n={<>{Array.from({ length: k }, (_, i) => n - i).join(' × ')} × {m}!</>} d={`${m}!`} /></>, note: `write ${n}! as far down as ${m}!, then cancel` },
      { math: <>= {big(v)}</>, note: '' },
    ])
  }
  const n = rng.int(5, 14), k = n * (n - 1)
  const steps: PStep[] = [{ ask: 'n =', choices: intChoices(rng, n, [[n - 1, `Check: ${n - 1}(${n - 2}) = ${(n - 1) * (n - 2)}.`], [n + 1, `Check: ${n + 1}(${n}) = ${(n + 1) * n}.`], [k / 2, 'n(n − 1) = k is a quadratic, not n = k over 2.']]) }]
  return prob(<>Solve <Frac n="n!" d="(n − 2)!" /> = {k}.</>, steps, [
    { math: <>n(n − 1) = {k}</>, note: 'n! = n(n − 1)(n − 2)!, and the (n − 2)! cancels' },
    { math: <>n² − n − {k} = 0 ⇒ (n − {n})(n + {n - 1}) = 0</>, note: '' },
    { math: <>n = {n}</>, note: `reject n = −${n - 1}: a factorial needs a whole number` },
  ])
}

/* =================== Permutations =================== */
function permdm(rng: Rng): Problem {
  const mode = rng.pick(['podium', 'repeat', 'together'] as const)
  if (mode === 'podium') {
    const n = rng.int(6, 12), r = rng.int(2, 4)
    const [what, slots] = rng.pick([['runners in a race', 'gold, silver and bronze'], ['students', 'president, vice-president and treasurer'], ['songs', 'the first, second and third spots on a playlist']] as [string, string][])
    const slotTxt = r === 3 ? slots : `${r} different ranked places`
    const v = nPr(n, r)
    const steps: PStep[] = [{ ask: 'Number of ways:', choices: intChoices(rng, v, [[nCr(n, r), 'The places are different (order matters): permutations, not combinations.'], [n ** r, 'The same one can’t fill two places.'], [fact(n), `Only ${r} places are filled, not all ${n}.`]]) }]
    return prob(<>{n} {what} compete for {slotTxt}. In how many ways can the places be filled?</>, steps, [
      { math: <>{Array.from({ length: r }, (_, i) => n - i).join(' × ')}</>, note: 'fill the slots: one fewer choice each time' },
      { math: <><P n={n} r={r} /> = <Frac n={`${n}!`} d={`(${n} − ${r})!`} /> = {big(v)}</>, note: '' },
    ])
  }
  if (mode === 'repeat') {
    const r = rng.int(3, 5), allow = rng.chance(0.5)
    const v = allow ? 10 ** r : nPr(10, r)
    const steps: PStep[] = [{ ask: 'Number of codes:', choices: intChoices(rng, v, allow ? [[nPr(10, r), 'Digits CAN repeat: 10 choices for every slot.'], [9 ** r, 'Every slot can use all 10 digits.'], [nCr(10, r), 'Order matters in a code.']] : [[10 ** r, 'Digits can’t repeat: one fewer choice each slot.'], [nCr(10, r), 'Order matters in a code.'], [9 ** r, 'The first slot has all 10 digits.']]) }]
    return prob(<>How many {r}-digit lock codes (0 to 9) are possible if digits {allow ? 'can' : 'can’t'} repeat?</>, steps, [
      { math: <>{Array.from({ length: r }, (_, i) => (allow ? 10 : 10 - i)).join(' × ')} = {big(v)}</>, note: allow ? 'each slot has 10 choices' : 'each digit used leaves one fewer' },
    ])
  }
  const n = rng.int(5, 8)
  const v = 2 * fact(n - 1)
  const steps: PStep[] = [{ ask: 'Number of arrangements:', choices: intChoices(rng, v, [[fact(n - 1), 'The two books can also swap places inside their block: × 2.'], [fact(n), 'Glue the two books into one block first.'], [fact(n) - v, 'That counts the arrangements where they are NOT together.']]) }]
  return prob(<>In how many ways can {n} different books be arranged on a shelf if two particular books must stay together?</>, steps, [
    { math: <>treat the two books as one block: {n - 1} items, {n - 1}! ways</>, note: '' },
    { math: <>2! × {n - 1}! = {big(v)}</>, note: 'the block itself can be in either order' },
  ])
}

/* =================== Identical items =================== */
const WORDS: [string, number[]][] = [['BANANA', [3, 2]], ['LETTER', [2, 2]], ['COFFEE', [2, 2]], ['OTTAWA', [2, 2]], ['PEPPER', [3, 2]], ['CANADA', [3]], ['TORONTO', [3, 2]], ['ALBERTA', [2]], ['BOOKKEEPER', [2, 2, 3]], ['STATISTICS', [3, 3, 2]], ['MISSISSAUGA', [2, 4, 2]]]
function identdm(rng: Rng): Problem {
  const [w, reps] = rng.pick(WORDS)
  const n = w.length, den = reps.reduce((p, r) => p * fact(r), 1)
  const v = fact(n) / den
  const steps: PStep[] = [{ ask: 'Number of arrangements:', choices: intChoices(rng, v, [[fact(n), 'Swapping identical letters gives the same word: divide out those orders.'], [fact(n) / fact(reps[0]), 'Divide by the factorial of EACH repeated letter.'], [fact(n) / fact(reps.reduce((a, b) => a + b, 0)), 'Divide by each repeat’s factorial separately, then multiply them.']]) }]
  return prob(<>How many different arrangements are there of the letters in {w}?</>, steps, [
    { math: <><Frac n={`${n}!`} d={reps.map((r) => `${r}!`).join(' ')} /> = <Frac n={big(fact(n))} d={big(den)} /> = {big(v)}</>, note: `${n} letters; divide by the orders of each repeated letter` },
  ])
}

/* =================== Combinations =================== */
function combdm(rng: Rng): Problem {
  const mode = rng.pick(['choose', 'mixed', 'least'] as const)
  if (mode === 'choose') {
    const n = rng.int(7, 20), r = rng.int(2, 5)
    const v = nCr(n, r)
    const steps: PStep[] = [{ ask: 'Number of ways:', choices: intChoices(rng, v, [[nPr(n, r), `A committee has no order: divide by ${r}!.`], [n * r, 'Use combinations: n choose r.'], [nCr(n, r - 1), `Choose ${r}, not ${r - 1}.`]]) }]
    return prob(<>In how many ways can a committee of {r} be chosen from {n} students?</>, steps, [
      { math: <><C n={n} r={r} /> = <Frac n={`${n}!`} d={`${r}!(${n - r})!`} /> = {big(v)}</>, note: `the ${r}! orders of the same group count once` },
    ])
  }
  const B = rng.int(5, 10), G = rng.int(5, 10)
  if (mode === 'mixed') {
    const a = rng.int(1, 3), b = rng.int(1, 3)
    const v = nCr(B, a) * nCr(G, b)
    const steps: PStep[] = [{ ask: 'Number of committees:', choices: intChoices(rng, v, [[nCr(B, a) + nCr(G, b), 'Choose the boys AND the girls: multiply.'], [nCr(B + G, a + b), 'That ignores how many must be boys and girls.'], [nPr(B, a) * nPr(G, b), 'Order doesn’t matter: combinations.']]) }]
    return prob(<>A committee of {a} boy{a > 1 ? 's' : ''} and {b} girl{b > 1 ? 's' : ''} is chosen from {B} boys and {G} girls. How many committees are possible?</>, steps, [
      { math: <><C n={B} r={a} /> × <C n={G} r={b} /> = {nCr(B, a)} × {nCr(G, b)} = {big(v)}</>, note: 'the fundamental counting principle: one choice and then another multiply' },
    ])
  }
  const r = rng.int(3, 4)
  const v = nCr(B + G, r) - nCr(B, r)
  const steps: PStep[] = [{ ask: 'Number of committees:', choices: intChoices(rng, v, [[nCr(B + G, r), 'Subtract the committees with no girls.'], [G * nCr(B + G - 1, r - 1), 'Picking “one girl, then anyone” counts some committees twice.'], [nCr(G, r), 'At least one girl means 1, 2, … girls, not all girls.']]) }]
  return prob(<>A committee of {r} is chosen from {B} boys and {G} girls. How many committees have at least one girl?</>, steps, [
    { math: <>total − no girls = <C n={B + G} r={r} /> − <C n={B} r={r} /></>, note: '“at least one”: use the complement' },
    { math: <>= {big(nCr(B + G, r))} − {big(nCr(B, r))} = {big(v)}</>, note: '' },
  ])
}

/* =================== Pascal: paths and binomial coefficients =================== */
function pathdm(rng: Rng): Problem {
  if (rng.chance(0.5)) {
    const a = rng.int(2, 6), b = rng.int(2, 5)
    const v = nCr(a + b, a)
    const steps: PStep[] = [{ ask: 'Number of routes:', choices: intChoices(rng, v, [[fact(a + b), `The ${a} rights are identical, and so are the ${b} downs: divide by ${a}! ${b}!.`], [a * b, 'Count the orders of the moves.'], [2 ** (a + b), 'The route must use exactly the right number of each move.']]) }]
    return prob(<>On a street grid, you walk {a} blocks east and {b} blocks south, moving only east or south. How many different routes are there?</>, steps, [
      { math: <>a route = an arrangement of {a} E’s and {b} S’s</>, note: 'like arranging letters with repeats' },
      { math: <><Frac n={`${a + b}!`} d={`${a}! ${b}!`} /> = <C n={a + b} r={a} /> = {big(v)}</>, note: 'the same number sits in Pascal’s triangle' },
    ])
  }
  const n = rng.int(4, 8), k = rng.int(1, n - 1), c = rng.pick([2, 3])
  const v = nCr(n, k) * c ** (n - k)
  const steps: PStep[] = [{ ask: <>Coefficient of x<sup>{k}</sup>:</>, choices: intChoices(rng, v, [[nCr(n, k), `The ${c} is raised to the power ${n - k} too.`], [nCr(n, k) * c ** k, `x gets power ${k}, so the ${c} gets power ${n - k}.`], [nCr(n, k) * c * (n - k), `Raise ${c} to the power, don’t multiply.`]]) }]
  return prob(<>Find the coefficient of x<sup>{k}</sup> in (x + {c})<sup>{n}</sup>.</>, steps, [
    { math: <>term = <C n={n} r={k} /> x<sup>{k}</sup>({c})<sup>{n - k}</sup></>, note: `choose which ${k} of the ${n} brackets give an x` },
    { math: <>{nCr(n, k)} × {c ** (n - k)} = {big(v)}</>, note: '' },
  ])
}

/* =================== Probability by counting =================== */
function probdm(rng: Rng): Problem {
  if (rng.chance(0.5)) {
    const B = rng.int(4, 9), G = rng.int(4, 9), r = rng.int(2, 4), comp = rng.chance(0.5)
    const fav = nCr(G, r), tot = nCr(B + G, r)
    const [n, d] = comp ? [tot - fav, tot] : [fav, tot]
    const steps: PStep[] = [{ ask: 'Probability:', choices: fracChoices(rng, [n, d], comp ? [[fav, tot, 'That is the chance of ALL girls; use the complement.'], [tot - nCr(B, r), tot, 'At least one BOY: subtract the all-girl groups.'], [B, B + G, 'That is the chance for one pick only.']] : [[G ** r, (B + G) ** r, 'People are chosen without replacement: count combinations.'], [tot - fav, tot, 'That is the complement.'], [G, B + G, 'That is the chance for one pick only.']]) }]
    return prob(<>{r} students are chosen at random from {B} boys and {G} girls. What is the probability that {comp ? 'at least one is a boy' : `all ${r} are girls`}?</>, steps, [
      { math: <>P(all girls) = <Frac n={<C n={G} r={r} />} d={<C n={B + G} r={r} />} /> = <Frac n={fav} d={tot} /></>, note: 'favourable groups over all groups' },
      ...(comp ? [{ math: <>P(at least one boy) = 1 − <Frac n={fav} d={tot} /></>, note: 'the complement' }] : []),
    ])
  }
  const k = rng.pick([2, 3]), suit = rng.pick(['hearts', 'spades', 'diamonds', 'clubs'])
  const fav = nCr(13, k), tot = nCr(52, k)
  const steps: PStep[] = [{ ask: 'Probability:', choices: fracChoices(rng, [fav, tot], [[13 ** k, 52 ** k, 'The cards are dealt without replacement.'], [k, 52, 'Count hands: combinations.'], [nCr(13, k), nPr(52, k), 'Use combinations on the top AND the bottom.']]) }]
  return prob(<>{k} cards are dealt from a standard deck. What is the probability that they are all {suit}?</>, steps, [
    { math: <><Frac n={<C n={13} r={k} />} d={<C n={52} r={k} />} /> = <Frac n={fav} d={big(tot)} /></>, note: 'a hand has no order' },
  ])
}

/* =================== Or, and, given =================== */
function condm(rng: Rng): Problem {
  const mode = rng.pick(['or', 'given', 'draw'] as const)
  if (mode === 'draw') {
    const r = rng.int(3, 8), t = r + rng.int(3, 8), repl = rng.chance(0.4)
    const [n, d] = repl ? [r * r, t * t] : [r * (r - 1), t * (t - 1)]
    const steps: PStep[] = [{ ask: 'P(both red):', choices: fracChoices(rng, [n, d], repl ? [[r * (r - 1), t * (t - 1), 'The marble goes back: the second draw is the same as the first.'], [r, t, 'Multiply the two draws.'], [2 * r, t, 'AND means multiply.']] : [[r * r, t * t, 'Without replacement, one red marble is gone for the second draw.'], [r * (r - 1), t * t, 'The total also drops by one.'], [r, t, 'Multiply the two draws.']]) }]
    return prob(<>A bag has {r} red and {t - r} blue marbles. Two are drawn {repl ? 'with' : 'without'} replacement. Find P(both red).</>, steps, [
      { math: <><Frac n={r} d={t} /> × <Frac n={repl ? r : r - 1} d={repl ? t : t - 1} /> = <Frac n={n} d={d} /></>, note: repl ? 'independent events: multiply' : 'dependent events: the second draw depends on the first' },
    ])
  }
  const N = rng.pick([30, 40, 50, 60]), both = rng.int(3, 8), a = both + rng.int(4, 12), b = both + rng.int(4, 12)
  if (a + b - both > N) return condm(rng)
  if (mode === 'or') {
    const steps: PStep[] = [{ ask: 'P(French or music):', choices: fracChoices(rng, [a + b - both, N], [[a + b, N, 'Students taking both were counted twice.'], [both, N, 'That is French AND music.'], [a + b - 2 * both, N, 'That is exactly one of the two.']]) }]
    return prob(<>Of {N} students, {a} take French, {b} take music, and {both} take both. One student is picked at random. Find P(French or music).</>, steps, [
      { math: <>P(F or M) = P(F) + P(M) − P(F and M)</>, note: 'the overlap is in both circles of the Venn diagram' },
      { math: <>= <Frac n={`${a} + ${b} − ${both}`} d={N} /> = <Frac n={a + b - both} d={N} /></>, note: 'not mutually exclusive' },
    ])
  }
  const steps: PStep[] = [{ ask: 'P(music | French):', choices: fracChoices(rng, [both, a], [[both, N, 'Given French: only the French students count.'], [both, b, 'The condition is French, so divide by the French students.'], [b, N, 'That is P(music) for everyone.']]) }]
  return prob(<>Of {N} students, {a} take French, {b} take music, and {both} take both. A French student is picked at random. Find the probability that they also take music.</>, steps, [
    { math: <>P(M | F) = <Frac n="P(F and M)" d="P(F)" /> = <Frac n={both} d={a} /></>, note: 'the sample space shrinks to the French students' },
  ])
}

export const countingKinds: Kind[] = [
  { id: 'factdm', label: 'Factorials', group: 'Counting', make: factdm },
  { id: 'permdm', label: 'Permutations', group: 'Counting', make: permdm },
  { id: 'identdm', label: 'Arrangements with repeats', group: 'Counting', make: identdm },
  { id: 'combdm', label: 'Combinations', group: 'Counting', make: combdm },
  { id: 'pathdm', label: 'Pascal: routes & binomials', group: 'Counting', make: pathdm },
  { id: 'probdm', label: 'Probability by counting', group: 'Probability', make: probdm },
  { id: 'condm', label: 'Or, and, given', group: 'Probability', make: condm },
]
