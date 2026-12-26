/* oxlint-disable react/only-export-components -- question data file */
import { Frac } from '../../components/ui'
import type { Rng } from '../../lib/rng'
import { nm, numChoices } from '../fmt'
import type { Kind, PStep, Problem } from '../types'
import { bank, prob, type Fact } from '../common'
import { textChoices } from '../sph3u/pfmt'

/* MDM4U strands C and D: organizing data and statistical analysis. */

/* =================== Mean, median, mode =================== */
function centdm(rng: Rng): Problem {
  const n = rng.pick([7, 8, 9])
  const xs = Array.from({ length: n }, () => rng.int(2, 30))
  const what = rng.pick(['mean', 'median', 'mode'] as const)
  if (what === 'mode') { xs[1] = xs[0]; xs[4] = xs[0] }
  const sorted = [...xs].sort((a, b) => a - b)
  const mean = xs.reduce((a, b) => a + b, 0) / n
  const med = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2
  const counts = new Map<number, number>()
  xs.forEach((x) => counts.set(x, (counts.get(x) ?? 0) + 1))
  const top = Math.max(...counts.values())
  if (what === 'mode' && [...counts.values()].filter((c) => c === top).length > 1) return centdm(rng)
  const mode = [...counts.entries()].find(([, c]) => c === top)![0]
  const rawMid = n % 2 ? xs[(n - 1) / 2] : (xs[n / 2 - 1] + xs[n / 2]) / 2
  const v = what === 'mean' ? mean : what === 'median' ? med : mode
  const wrong: [number, string][] = what === 'mean'
    ? [[med, 'That is the median.'], [xs.reduce((a, b) => a + b, 0) / (n - 1), `Divide by all ${n} values.`], [(sorted[0] + sorted[n - 1]) / 2, 'That is the middle of the range.']]
    : what === 'median' ? [[rawMid, 'Sort the data first.'], [mean, 'That is the mean.'], [sorted[Math.floor(n / 2) + 1], 'Count to the middle position again.']]
    : [[med, 'The mode is the most frequent value.'], [mean, 'That is the mean.'], [sorted[n - 1], 'The mode is the most frequent, not the largest.']]
  const steps: PStep[] = [{ ask: `The ${what}:`, choices: numChoices(rng, v, wrong, (x) => nm(x, 2), () => v + rng.pick([-3, -2, -1, 1, 2, 3])) }]
  return prob(<>Find the {what} of: {xs.join(', ')}</>, steps, [
    { math: <>sorted: {sorted.join(', ')}</>, note: '' },
    what === 'mean' ? { math: <>mean = <Frac n={`${xs.reduce((a, b) => a + b, 0)}`} d={n} /> = {nm(mean, 2)}</>, note: 'the balance point' }
      : what === 'median' ? { math: <>median = {nm(med, 2)}</>, note: n % 2 ? 'the middle value' : 'the average of the two middle values' }
      : { math: <>mode = {mode}</>, note: `it appears ${top} times` },
  ])
}

/* =================== Standard deviation =================== */
function sddm(rng: Rng): Problem {
  const n = rng.pick([4, 5, 6])
  const mu = rng.int(5, 15)
  let xs = Array.from({ length: n - 1 }, () => mu + rng.int(-5, 5))
  const last = mu * n - xs.reduce((a, b) => a + b, 0)
  if (last < 0 || Math.abs(last - mu) > 8) return sddm(rng)
  xs = [...xs, last]
  const ss = xs.reduce((s, x) => s + (x - mu) ** 2, 0)
  if (ss === 0) return sddm(rng)
  const sd = Math.sqrt(ss / n)
  const steps: PStep[] = [{ ask: 'Population standard deviation σ:', choices: numChoices(rng, sd, [[Math.sqrt(ss / (n - 1)), 'Population: divide by n (n − 1 is for a sample).'], [ss / n, 'That is the variance: take the square root.'], [xs.reduce((s, x) => s + Math.abs(x - mu), 0) / n, 'Square the deviations before averaging.']], (x) => nm(x, 2), () => sd + rng.pick([-1, -0.5, 0.5, 1])) }]
  return prob(<>Find the population standard deviation of: {xs.join(', ')}</>, steps, [
    { math: <>μ = <Frac n={`${mu * n}`} d={n} /> = {mu}</>, note: '' },
    { math: <>Σ(x − μ)² = {xs.map((x) => `${(x - mu) ** 2}`).join(' + ')} = {ss}</>, note: 'square each distance from the mean' },
    { math: <>σ = √<span className="inline-flex items-center">(<Frac n={ss} d={n} />)</span> ≈ {nm(sd, 2)}</>, note: 'the side of the average square' },
  ])
}

/* =================== z-scores =================== */
function zdm(rng: Rng): Problem {
  const m1 = rng.pick([60, 65, 70, 72]), s1 = rng.pick([5, 6, 8, 10]), m2 = rng.pick([55, 62, 68, 75]), s2 = rng.pick([4, 5, 7, 12])
  const z1 = rng.pick([-1, -0.5, 0.5, 1, 1.5, 2]), z2 = rng.pick([-1, -0.5, 0.25, 0.75, 1.25, 1.75])
  if (z1 === z2) return zdm(rng)
  const x1 = m1 + z1 * s1, x2 = m2 + z2 * s2
  if (rng.chance(0.5)) {
    const steps: PStep[] = [{ ask: 'z =', choices: numChoices(rng, z1, [[-z1, 'z = (x − μ) over σ: keep the order.'], [(x1 - m1) / (s1 * s1), 'Divide by σ, not σ².'], [x1 / s1, 'Subtract the mean first.']], (x) => nm(x, 2), () => z1 + rng.pick([-0.5, 0.5, 1])) }]
    return prob(<>A test has mean {m1} and standard deviation {s1}. Find the z-score of a mark of {nm(x1, 2)}.</>, steps, [
      { math: <>z = <Frac n="x − μ" d="σ" /> = <Frac n={`${nm(x1, 2)} − ${m1}`} d={s1} /> = {nm(z1, 2)}</>, note: z1 > 0 ? 'above the mean' : 'below the mean' },
    ])
  }
  const better = z1 > z2 ? 'History' : 'Chemistry'
  const steps: PStep[] = [{ ask: 'Better compared with the class:', choices: textChoices(rng, better, [[better === 'History' ? 'Chemistry' : 'History', 'Compare z-scores, not raw marks.'], ['They are equally good', 'The z-scores are different.']]) }]
  return prob(<>A student got {nm(x1, 2)} in History (class mean {m1}, σ = {s1}) and {nm(x2, 2)} in Chemistry (class mean {m2}, σ = {s2}). In which course did the student do better compared with the class?</>, steps, [
    { math: <>History: z = <Frac n={`${nm(x1, 2)} − ${m1}`} d={s1} /> = {nm(z1, 2)}</>, note: '' },
    { math: <>Chemistry: z = <Frac n={`${nm(x2, 2)} − ${m2}`} d={s2} /> = {nm(z2, 2)}</>, note: '' },
    { math: <>{better}: the higher z-score</>, note: 'z-scores put different tests on the same scale' },
  ])
}

/* =================== Correlation =================== */
const CORR: Fact[] = [
  { q: 'Which value of r shows the strongest linear relationship?', a: 'r = −0.94', wrong: [['r = 0.81', 'Strength is how close |r| is to 1.'], ['r = 0.12', 'That is very weak.'], ['r = −0.50', 'That is moderate.']], why: 'the sign only gives the direction; |r| gives the strength' },
  { q: 'r = −0.85 describes…', a: 'a strong negative linear correlation', wrong: [['a weak negative linear correlation', '|r| = 0.85 is close to 1.'], ['a strong positive linear correlation', 'The sign is negative.'], ['no correlation', 'r far from 0 means a relationship.']], why: 'as one variable rises, the other falls' },
  { q: 'Ice-cream sales and drownings both rise in summer. The relationship is…', a: 'common cause', wrong: [['cause and effect', 'Ice cream doesn’t cause drowning.'], ['reverse cause and effect', 'Drowning doesn’t cause ice-cream sales either.'], ['accidental', 'A real third variable (hot weather) links them.']], why: 'a hidden variable drives both' },
  { q: 'The number of storks and the number of births in a town both fell over 20 years. Most likely…', a: 'accidental relationship', wrong: [['cause and effect', 'Storks don’t deliver babies.'], ['reverse cause and effect', 'Neither causes the other.'], ['presumed relationship', 'There is no logical link at all.']], why: 'a coincidence in the data' },
  { q: 'People who own fire extinguishers have fewer house fires, so a study concludes the extinguishers prevent fires. But careful people buy extinguishers. This is…', a: 'common cause', wrong: [['cause and effect', 'Careful habits explain both.'], ['accidental', 'There is a real link through carefulness.'], ['reverse cause and effect', 'Fires don’t cause the buying.']], why: 'carefulness is the hidden variable' },
  { q: 'Hours of practice and points scored by a basketball player: more practice makes a better shooter. This is…', a: 'cause and effect', wrong: [['common cause', 'Practice directly improves skill.'], ['accidental', 'There is a logical reason.'], ['reverse cause and effect', 'Scoring doesn’t cause practice.']], why: 'one variable directly changes the other' },
  { q: 'r = 0.8. What fraction of the variation in y is explained by the line?', a: '64%', wrong: [['80%', 'Use r², the coefficient of determination.'], ['40%', 'Square r, don’t halve it.'], ['89%', 'Square r, don’t take the root.']], why: 'r² = 0.64' },
  { q: 'An outlier far from the line of best fit usually…', a: 'weakens the correlation', wrong: [['strengthens the correlation', 'It moves the points away from a line.'], ['has no effect on r', 'Every point affects r.'], ['changes the sign of r every time', 'Only a very extreme point could.']], why: 'it adds scatter around the line' },
]
function corrdm(rng: Rng): Problem {
  return bank(CORR)(rng)
}

/* =================== Line of best fit =================== */
function regdm(rng: Rng): Problem {
  const m = rng.pick([2.5, 3, 3.5, 4, 4.5, 5]), b = rng.pick([40, 45, 50, 52, 55])
  const lo = 2, hi = 10
  const mode = rng.pick(['predict', 'residual', 'extra'] as const)
  const eq = <>y = {m}x + {b}</>
  const ctx = <>For a class, the line of best fit for mark y (%) against hours studied x (from {lo} to {hi} h) is {eq}.</>
  if (mode === 'predict') {
    const x = rng.int(lo + 1, hi - 1), y = m * x + b
    const steps: PStep[] = [{ ask: 'Predicted mark:', choices: numChoices(rng, y, [[m + b * x, 'Multiply the slope by x.'], [m * x, 'Add the y-intercept.'], [(x - b) / m, 'Substitute x, don’t solve for it.']], (v) => `${nm(v, 1)}%`, () => y + rng.pick([-5, 5, 10])) }]
    return prob(<>{ctx} Predict the mark of a student who studied {x} h.</>, steps, [
      { math: <>y = {m}({x}) + {b} = {nm(y, 1)}</>, note: `interpolation: ${x} h is inside the data` },
    ])
  }
  if (mode === 'residual') {
    const x = rng.int(lo, hi), pred = m * x + b, actual = Math.round(pred + rng.pick([-9, -6, -4, 3, 5, 8]))
    const res = actual - pred
    const steps: PStep[] = [{ ask: 'Residual:', choices: numChoices(rng, res, [[-res, 'Residual = actual − predicted.'], [actual, 'Subtract the predicted mark.'], [pred, 'That is the predicted mark.']], (v) => nm(v, 1), () => res + rng.pick([-3, 3])) }]
    return prob(<>{ctx} A student studied {x} h and got {actual}%. Find the residual.</>, steps, [
      { math: <>predicted = {m}({x}) + {b} = {nm(pred, 1)}</>, note: '' },
      { math: <>residual = {actual} − {nm(pred, 1)} = {nm(res, 1)}</>, note: res > 0 ? 'positive: the point is above the line' : 'negative: the point is below the line' },
    ])
  }
  const x = rng.pick([15, 20, 25])
  const steps: PStep[] = [{ ask: 'Is the prediction reliable?', choices: textChoices(rng, 'No: it is extrapolation beyond the data', [['Yes: the line works for every x', 'The data only cover 2 to 10 h.'], ['Yes: it is interpolation', `${x} h is outside the data.`], [`Yes: the answer is ${nm(m * x + b, 1)}%`, 'Look at the answer: is that a possible mark?']]) }]
  return prob(<>{ctx} Is it reliable to use the line to predict the mark for {x} h of studying?</>, steps, [
    { math: <>y = {m}({x}) + {b} = {nm(m * x + b, 1)}</>, note: m * x + b > 100 ? 'over 100%: impossible' : 'far outside the data' },
    { math: <>extrapolation: unreliable</>, note: 'the pattern may not continue outside the data' },
  ])
}

/* =================== Sampling, bias and variables =================== */
const SAMPLE: Fact[] = [
  { q: 'A principal lists every student alphabetically and surveys every 10th one, starting at a random student. This is a…', a: 'systematic sample', wrong: [['simple random sample', 'The picks follow a fixed interval.'], ['stratified sample', 'The school isn’t split into groups first.'], ['cluster sample', 'No whole groups are chosen.']], why: 'every kth member after a random start' },
  { q: 'A school surveys a random 10% of each grade. This is a…', a: 'stratified sample', wrong: [['cluster sample', 'Members are chosen from every group, not whole groups.'], ['systematic sample', 'No fixed interval.'], ['convenience sample', 'The picks are random.']], why: 'the population is split into groups and each is sampled in proportion' },
  { q: 'Three homerooms are picked at random and every student in them is surveyed. This is a…', a: 'cluster sample', wrong: [['stratified sample', 'Whole groups are surveyed, not a share of each.'], ['simple random sample', 'Students aren’t picked one by one.'], ['multi-stage sample', 'There is only one stage of picking.']], why: 'random whole groups' },
  { q: 'A radio show asks listeners to call in with their opinion. This is a…', a: 'voluntary-response sample', wrong: [['simple random sample', 'People choose themselves.'], ['convenience sample', 'The listeners decide to take part.'], ['systematic sample', 'There is no interval.']], why: 'usually biased: people with strong opinions call' },
  { q: '“Don’t you agree that the cafeteria food is terrible?” This question shows…', a: 'response bias (a leading question)', wrong: [['sampling bias', 'The problem is the wording, not who is asked.'], ['non-response bias', 'It isn’t about who didn’t answer.'], ['measurement bias from a broken tool', 'The question itself pushes the answer.']], why: 'the wording leads people to an answer' },
  { q: 'A survey on sports funding is handed out only at a hockey game. This causes…', a: 'sampling bias', wrong: [['response bias', 'The wording isn’t the problem.'], ['non-response bias', 'It is about who is asked.'], ['no bias', 'Hockey fans don’t represent everyone.']], why: 'the sample doesn’t represent the population' },
  { q: 'Only 15% of mailed surveys come back. This can cause…', a: 'non-response bias', wrong: [['sampling bias', 'The sample was chosen fine; people didn’t answer.'], ['response bias', 'It is about who answered.'], ['measurement bias', 'Nothing was measured wrongly.']], why: 'the people who answer may differ from those who don’t' },
  { q: 'Shoe size (like 7, 7.5, 8) is what kind of variable?', a: 'quantitative, discrete', wrong: [['quantitative, continuous', 'Shoe sizes come in set steps.'], ['categorical, ordinal', 'It is a measured number.'], ['categorical, nominal', 'It is a number.']], why: 'countable set values' },
  { q: 'Favourite colour is what kind of variable?', a: 'categorical, nominal', wrong: [['categorical, ordinal', 'Colours have no natural order.'], ['quantitative, discrete', 'It isn’t a number.'], ['quantitative, continuous', 'It isn’t measured.']], why: 'names with no order' },
  { q: 'A rating of poor / fair / good / excellent is what kind of variable?', a: 'categorical, ordinal', wrong: [['categorical, nominal', 'The ratings have an order.'], ['quantitative, continuous', 'They aren’t numbers.'], ['quantitative, discrete', 'They aren’t counts.']], why: 'categories with a natural order' },
  { q: 'The time to run 100 m is what kind of variable?', a: 'quantitative, continuous', wrong: [['quantitative, discrete', 'Time can take any value in a range.'], ['categorical, ordinal', 'It is measured.'], ['categorical, nominal', 'It is a number.']], why: 'measured, any value in an interval' },
]
function sampledm(rng: Rng): Problem {
  return bank(SAMPLE)(rng)
}

export const statisticsKinds: Kind[] = [
  { id: 'sampledm', label: 'Sampling, bias & variables', group: 'Data & sampling', make: sampledm },
  { id: 'centdm', label: 'Mean, median & mode', group: 'One-variable statistics', make: centdm },
  { id: 'sddm', label: 'Standard deviation', group: 'One-variable statistics', make: sddm },
  { id: 'zdm', label: 'z-scores', group: 'One-variable statistics', make: zdm },
  { id: 'corrdm', label: 'Correlation & cause', group: 'Two-variable statistics', make: corrdm },
  { id: 'regdm', label: 'Line of best fit', group: 'Two-variable statistics', make: regdm },
]
