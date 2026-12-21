/* oxlint-disable react/only-export-components -- question data file */
import { Frac } from '../../components/ui'
import type { Rng } from '../../lib/rng'
import { nm, numChoices } from '../fmt'
import type { Kind, PStep, Problem } from '../types'
import { decChoices, fracChoices, money, nCr, phi, prob } from './dmfmt'

/* MDM4U strand B: probability distributions. Expected value, binomial, hypergeometric and normal. */

const C = ({ n, r }: { n: number | string; r: number | string }) => <><sub className="text-[0.7em]">{n}</sub>C<sub className="text-[0.7em]">{r}</sub></>

/* =================== Expected value =================== */
function evdm(rng: Rng): Problem {
  const big = rng.pick([10, 12, 15, 20]), small = rng.pick([2, 3, 4, 5]), cost = rng.pick([2, 3, 4, 5])
  // roll a die: a 6 wins `big`, a 4 or 5 wins `small`, otherwise nothing
  const ev = big / 6 + (2 * small) / 6 - cost
  const steps: PStep[] = [{ ask: 'Expected gain per game:', choices: numChoices(rng, ev, [[ev + cost, 'Subtract the cost of playing.'], [(big + small) / 2 - cost, 'Weight each prize by its probability.'], [big / 6 + small / 6 - cost, 'A 4 OR a 5 wins: that prize has probability 2 over 6.']], money, () => ev + rng.pick([-1, -0.5, 0.5, 1])) }]
  return prob(<>A game costs {money(cost)}. You roll a die: a 6 wins {money(big)}, a 4 or 5 wins {money(small)}, anything else wins nothing. What is your expected gain per game?</>, steps, [
    { math: <>E = <Frac n="1" d="6" />({big}) + <Frac n="2" d="6" />({small}) + <Frac n="3" d="6" />(0) = {money(ev + cost)}</>, note: 'each prize times its probability' },
    { math: <>expected gain = {money(ev + cost)} − {money(cost)} = {money(ev)}</>, note: ev < 0 ? 'negative: over many games you lose money (it favours the house)' : ev === 0 ? 'zero: a fair game' : 'positive: it favours the player' },
  ])
}

/* =================== Binomial =================== */
const BIN: [string, number, string][] = [
  ['A student guesses on a multiple-choice quiz with 4 options per question', 0.25, 'correct answers'],
  ['A basketball player makes 70% of her free throws. She shoots', 0.7, 'baskets'],
  ['A coin is flipped', 0.5, 'heads'],
  ['20% of light bulbs in a batch are defective. A sample of bulbs is tested:', 0.2, 'defective bulbs'],
  ['A spinner lands on red 40% of the time. It is spun', 0.4, 'reds'],
]
function binomdm(rng: Rng): Problem {
  const [ctx, p, what] = rng.pick(BIN)
  const n = rng.int(5, 10), k = rng.int(1, n - 1)
  if (rng.chance(0.3)) {
    const steps: PStep[] = [{ ask: 'Expected number:', choices: numChoices(rng, n * p, [[n * (1 - p), `p is the chance of ${what}, not the other outcome.`], [n * p * (1 - p), 'That is the variance, npq.'], [p, 'Multiply by the number of trials.']], (x) => nm(x, 2), () => n * p + rng.pick([-1, 1, 2])) }]
    return prob(<>{ctx} {n} times. What is the expected number of {what}?</>, steps, [
      { math: <>E(X) = np = {n}({p}) = {nm(n * p, 2)}</>, note: 'like the expected value of one trial, p, added n times' },
    ])
  }
  const v = nCr(n, k) * p ** k * (1 - p) ** (n - k)
  if (v < 0.005) return binomdm(rng)
  const steps: PStep[] = [{ ask: `P(exactly ${k}):`, choices: decChoices(rng, v, [[p ** k * (1 - p) ** (n - k), `That is one order; multiply by the ${nCr(n, k)} orders.`], [nCr(n, k) * p ** k, 'Include the failures: (1 − p) to the power n − k.'], [nCr(n, k) * p ** (n - k) * (1 - p) ** k, 'p goes with the successes, k of them.']]) }]
  return prob(<>{ctx} {n} times. Find the probability of exactly {k} {what}, to 4 decimal places.</>, steps, [
    { math: <>P(X = {k}) = <C n={n} r={k} />({p})<sup>{k}</sup>({nm(1 - p, 2)})<sup>{n - k}</sup></>, note: 'one order of successes and failures, times the number of orders' },
    { math: <>= {nCr(n, k)} × {(p ** k * (1 - p) ** (n - k)).toPrecision(4)} ≈ {v.toFixed(4)}</>, note: '' },
  ])
}

/* =================== Hypergeometric =================== */
function hyperdm(rng: Rng): Problem {
  const r = rng.int(4, 8), b = rng.int(4, 9), n = rng.int(3, 4), k = rng.int(1, Math.min(n - 1, r))
  const t = r + b
  if (rng.chance(0.3)) {
    const steps: PStep[] = [{ ask: 'Expected number of women:', choices: numChoices(rng, (n * r) / t, [[n / 2, 'Weight by the share of women in the group.'], [(n * b) / t, 'That is the expected number of men.'], [r / t, 'Multiply by the number chosen.']], (x) => nm(x, 2), () => (n * r) / t + rng.pick([-1, 1])) }]
    return prob(<>A jury of {n} is chosen at random from {r} women and {b} men. What is the expected number of women?</>, steps, [
      { math: <>E(X) = <Frac n="nr" d="N" /> = <Frac n={`${n}(${r})`} d={t} /> ≈ {nm((n * r) / t, 2)}</>, note: 'the number chosen times the share of successes' },
    ])
  }
  const fav = nCr(r, k) * nCr(b, n - k), tot = nCr(t, n)
  const steps: PStep[] = [{ ask: `P(exactly ${k} women):`, choices: fracChoices(rng, [fav, tot], [[nCr(r, k), tot, `The other ${n - k} must be men: multiply by the ways to choose them.`], [nCr(n, k) * r ** k * b ** (n - k), t ** n, 'People are chosen without replacement: hypergeometric, not binomial.'], [nCr(r, k) + nCr(b, n - k), tot, 'Women AND men: multiply.']]) }]
  return prob(<>A jury of {n} is chosen at random from {r} women and {b} men. What is the probability that exactly {k} are women?</>, steps, [
    { math: <>P(X = {k}) = <Frac n={<><C n={r} r={k} /> × <C n={b} r={n - k} /></>} d={<C n={t} r={n} />} /></>, note: 'choose the women, choose the men, over all juries' },
    { math: <>= <Frac n={`${nCr(r, k)} × ${nCr(b, n - k)}`} d={tot} /> = <Frac n={fav} d={tot} /></>, note: 'reduce the fraction' },
  ])
}

/* =================== Normal distribution =================== */
const RULE: Record<number, [number, number, number]> = { 1: [68, 34, 16], 2: [95, 47.5, 2.5], 3: [99.7, 49.85, 0.15] }
function normdm(rng: Rng): Problem {
  const [thing, mu, sd, unit] = rng.pick([['Test marks', 70, 8, '%'], ['Heights of Grade 12 students', 170, 9, ' cm'], ['Battery lives', 500, 40, ' h'], ['Cereal box masses', 750, 12, ' g'], ['Commute times', 30, 6, ' min']] as [string, number, number, string][])
  if (rng.chance(0.5)) {
    const k = rng.pick([1, 2, 3]), mode = rng.pick(['between', 'half', 'above'] as const)
    const [all, half, tail] = RULE[k]
    const v = mode === 'between' ? all : mode === 'half' ? half : tail
    const q = mode === 'between' ? `between ${mu - k * sd}${unit} and ${mu + k * sd}${unit}` : mode === 'half' ? `between ${mu}${unit} and ${mu + k * sd}${unit}` : `above ${mu + k * sd}${unit}`
    const others: [number, string][] = [[all, 'That is the whole band on both sides of the mean.'], [half, 'Half of the band: from the mean to one side.'], [tail, 'That is the tail beyond the band.'], [100 - all, 'The tails on BOTH sides together.']]
    const steps: PStep[] = [{ ask: 'About what percent?', choices: numChoices(rng, v, others.filter(([x]) => x !== v), (x) => `${nm(x, 2)}%`) }]
    return prob(<>{thing} are normally distributed with mean {mu}{unit} and standard deviation {sd}{unit}. About what percent are {q}?</>, steps, [
      { math: <>{mu + k * sd} = μ + {k}σ</>, note: 'count standard deviations from the mean' },
      { math: <>{k === 1 ? 68 : k === 2 ? 95 : 99.7}% lie within {k}σ of the mean</>, note: 'the 68–95–99.7 rule; the curve is symmetric, so halve for one side' },
      { math: <>answer: {nm(v, 2)}%</>, note: '' },
    ])
  }
  const z = rng.pick([-1.5, -1.25, -1, -0.75, -0.5, 0.5, 0.75, 1.25, 1.5, 1.75, 2.25])
  const x = mu + z * sd, below = 100 * phi(z), askAbove = rng.chance(0.4)
  const v = askAbove ? 100 - below : below
  const steps: PStep[] = [{ ask: `Percent ${askAbove ? 'above' : 'below'} ${nm(x, 2)}${unit}:`, choices: numChoices(rng, v, [[100 - v, askAbove ? 'The table gives the area BELOW z: subtract from 100%.' : 'The table gives the area below z directly.'], [100 * phi(-z) === 100 - v ? 100 * phi(z / 2) : 100 * phi(-z), 'Check the sign of z.'], [100 * phi((x - mu) / (sd * sd)), 'z = (x − μ) over σ, not σ².']], (p) => `${nm(p, 1)}%`, () => v + rng.pick([-8, -4, 4, 8])) }]
  return prob(<>{thing} are normally distributed with mean {mu}{unit} and standard deviation {sd}{unit}. What percent are {askAbove ? 'above' : 'below'} {nm(x, 2)}{unit}?</>, steps, [
    { math: <>z = <Frac n="x − μ" d="σ" /> = <Frac n={`${nm(x, 2)} − ${mu}`} d={sd} /> = {nm(z, 2)}</>, note: 'how many standard deviations from the mean' },
    { math: <>P(Z &lt; {nm(z, 2)}) ≈ {(below / 100).toFixed(4)}</>, note: 'from the z-score table (area to the left)' },
    { math: <>{askAbove ? `100% − ${nm(below, 1)}% = ` : ''}{nm(v, 1)}%</>, note: '' },
  ])
}

export const distributionKinds: Kind[] = [
  { id: 'evdm', label: 'Expected value', group: 'Expected value', make: evdm },
  { id: 'binomdm', label: 'Binomial distribution', group: 'Discrete distributions', make: binomdm },
  { id: 'hyperdm', label: 'Hypergeometric distribution', group: 'Discrete distributions', make: hyperdm },
  { id: 'normdm', label: 'Normal distribution & z-scores', group: 'Normal distribution', make: normdm },
]
