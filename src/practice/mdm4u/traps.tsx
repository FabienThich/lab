/* oxlint-disable react/only-export-components -- question data file */
import type { Rng } from '../../lib/rng'
import { nm, sup } from '../fmt'
import { ask, askNum, near, q } from '../kit'
import { Do, draw, rnd, T, trap } from '../trapkit'
import type { Problem, PStep } from '../types'
import { big, decChoices, fact, money, nCr, nPr, phi } from './dmfmt'

/* MDM4U test traps: see trapkit.tsx */
const pr = (x: number) => x.toFixed(4)
const prob4 = (rng: Rng, v: number, wrong: [number, string][]): PStep => ({ ask: 'Probability, to 4 decimal places:', choices: decChoices(rng, v, wrong) })
const pct = (x: number) => `${nm(x, 1)}%`

/* =================== Counting & probability =================== */
function factorialOver(rng: Rng): Problem {
  const [a, b] = rng.pick([[6, 3], [8, 4], [6, 2], [9, 3], [10, 5], [8, 2]]), v = fact(a) / fact(b), list = Array.from({ length: a - b }, (_, i) => a - i)
  return T(<Do say="Evaluate:" eq={`{${a}!|${b}!}`} />,
    askNum(rng, 'Value:', v, [[fact(a / b), 'Factorials don’t divide like ordinary numbers. Write them out.'], [fact(a - b), 'You can’t subtract the numbers under the factorial.'], [a / b, 'The factorial signs don’t divide out.']], big),
    [[`{${list.join(' × ')} × ${b}!|${b}!}`, `write ${a}! down to ${b}!`], [`${list.join(' × ')} = ${big(v)}`, `${b}! divides out`]],
    `{${a}!|${b}!} is not ${a / b}! and not ${a - b}!. Write ${a}! as a list and stop at ${b}!. Then ${b}! divides out and the other factors stay.`, v === list.reduce((x, y) => x * y, 1))
}
function orderMatters(rng: Rng): Problem {
  const n = rng.int(8, 14), jobs = rng.chance(0.5), r = 3, P = nPr(n, r), C = nCr(n, r)
  return T(jobs ? <>A club has {n} members. In how many ways can it choose a president, a treasurer and a secretary?</> : <>A club has {n} members. In how many ways can it choose 3 of them to clean up after a party?</>,
    askNum(rng, 'Number of ways:', jobs ? P : C, [[jobs ? C : P, jobs ? 'The three jobs are different, so order matters.' : 'All three do the same thing, so order doesn’t matter.'], [n ** 3, 'Nobody can be picked twice.'], [n * 3, 'Multiply the choices for each spot.']], big),
    jobs ? [['the 3 jobs are different', 'swapping two people gives a different result'], [`${n} × ${n - 1} × ${n - 2} = ${big(P)}`]] : [['all 3 people do the same thing', 'swapping two people changes nothing'], [`{${n} × ${n - 1} × ${n - 2}|3!} = ${big(C)}`, 'divide by the 3! orders of the same group']],
    `The word “choose” doesn’t decide it. Ask: if two of the people swap, is it a different result? ${jobs ? 'With three different jobs, yes, so order matters.' : 'Here it is still the same group, so divide by 3!.'}`, C * 6 === P)
}
function sameLetters(rng: Rng): Problem {
  const w = rng.pick(['BANANA', 'LETTER', 'COFFEE', 'PEPPER', 'CANADA', 'BALLOON', 'SUCCESS', 'TORONTO', 'ALGEBRA'])
  const reps = [...new Set(w)].map((c) => [c, [...w].filter((x) => x === c).length] as const).filter(([, k]) => k > 1), n = w.length, d = reps.reduce((x, [, k]) => x * fact(k), 1), v = fact(n) / d, sum = reps.reduce((x, [, k]) => x + k, 0)
  return T(<>How many different arrangements are there of the letters in {w}?</>,
    askNum(rng, 'Number of arrangements:', v, [[fact(n), 'Swapping two identical letters changes nothing.'], [fact(n) / fact(sum), 'Divide by a factorial for each repeated letter.'], [fact(n) / reps.reduce((x, [, k]) => x * k, 1), 'Divide by the factorial of each count.'], [fact(new Set(w).size), 'Use all the letters, then divide.']], big),
    [[`${n} letters: ${reps.map(([c, k]) => `${k} ${c}’s`).join(', ')}`, 'count the repeats'], [`{${n}!|${reps.map(([, k]) => `${k}!`).join(' × ')}} = ${big(v)}`, 'one factorial for each repeated letter']],
    `${n}! counts every swap of two identical letters as new. Check for repeats first, then divide by the factorial of each one separately.`, v * d === fact(n) && Number.isInteger(v))
}
function atLeastOne(rng: Rng): Problem {
  const n = rng.int(2, 5), [thing, a, b] = rng.pick<[string, number, number]>([['a die is rolled {n} times. What is the probability of at least one six', 1, 6], ['a player who makes 3 out of 4 free throws takes {n} shots. What is the probability of missing at least one', 1, 4], ['a spinner with 5 equal parts, one of them red, is spun {n} times. What is the probability of at least one red', 1, 5]])
  const p = a / b, v = 1 - (1 - p) ** n, s = thing.replace('{n}', `${n}`)
  return T(<>{s[0].toUpperCase() + s.slice(1)}?</>,
    prob4(rng, rnd(v, 4), [[rnd(n * p, 4), 'Adding counts some outcomes more than once.'], [rnd(p ** n, 4), 'That is the chance of it happening every time.'], [rnd((1 - p) ** n, 4), 'That is the chance of none. Subtract it from 1.'], [rnd(n * p * (1 - p) ** (n - 1), 4), 'That is exactly one.']]),
    [[`P(none) = ({${b - a}|${b}})${sup(n)} ≈ ${pr((1 - p) ** n)}`, 'the opposite of “at least one” is “none”'], [`1 − ${pr((1 - p) ** n)} ≈ ${pr(v)}`]],
    `You can’t add the chances: ${n} × {${a}|${b}} counts it twice when it happens twice, and with enough tries it would go past 1. Find the chance of none and subtract from 1.`, near(Array.from({ length: n }, (_, i) => nCr(n, i + 1) * p ** (i + 1) * (1 - p) ** (n - i - 1)).reduce((x, y) => x + y, 0), v))
}
function givenWhat(rng: Rng): Problem {
  const [both, s, m] = draw(() => [rng.int(4, 12), rng.int(15, 40), rng.int(15, 40)], ([b, s, m]) => s !== m && b < Math.min(s, m)), N = s + m - both + rng.int(10, 40)
  return T(<>In a group of {N} students, {s} play a sport, {m} play an instrument, and {both} do both. Given that a student plays a sport, what is the probability that they play an instrument?</>,
    ask(rng, 'Probability:', q(both, s), [[q(both, m), `“Given that a student plays a sport” makes the ${s} sport players the whole group.`], [q(both, N), 'You already know that the student plays a sport.'], [q(m, N), 'You already know that the student plays a sport.']]),
    [[`P(instrument ∣ sport) = {both|sport}`, 'what comes after “given” goes on the bottom'], [`{${both}|${s}}${q(both, s) === `{${both}|${s}}` ? '' : ` = ${q(both, s)}`}`]],
    `“Given” shrinks the group. Only the ${s} sport players count now, so ${s} goes on the bottom. Turning it around gives a different question with a different answer.`, near(both / N / (s / N), both / s))
}
function countedTwice(rng: Rng): Problem {
  const both = rng.int(4, 12), a = both + rng.int(6, 25), b = both + draw(() => rng.int(6, 25), (x) => x + both !== a), [x, y] = rng.pick([['a dog', 'a cat'], ['Spanish', 'French'], ['tea', 'coffee']]), verb = x === 'a dog' ? 'have' : x === 'tea' ? 'like' : 'study'
  return T(<>In a survey, {a} people {verb} {x}, {b} {verb} {y}, and {both} of those {verb} both. How many {verb} {x} or {y}?</>,
    askNum(rng, `Number of people:`, a + b - both, [[a + b, `The ${both} who ${verb} both were counted twice.`], [a + b - 2 * both, 'Take the overlap away only once.'], [a + b + both, 'Take the overlap away.']]),
    [[`${a} + ${b} = ${a + b}`, `this counts the ${both} in both groups twice`], [`${a + b} − ${both} = ${a + b - both}`, 'take the overlap away once']],
    `Adding the groups counts everyone in the overlap twice. In math, “or” includes the people who ${verb} both, so subtract the overlap once, not twice.`, a - both + (b - both) + both === a + b - both)
}

/* =================== Distributions =================== */
function ticketCost(rng: Rng): Problem {
  const N = rng.pick([100, 200, 500]), c = rng.pick([2, 3, 5]), P = N * rng.pick([0.5, 0.8, 1, 1.5]), v = P / N - c
  return T(<>A raffle sells {N} tickets at ${c} each. One ticket wins ${P}. What is the expected profit for someone who buys one ticket?</>,
    askNum(rng, 'Expected profit:', v, [[P / N, `Take away the $${c} that the ticket cost.`], [(P - c) / N, 'The losing tickets cost money too.'], [-v, 'Is the player ahead or behind?'], [-c, 'There is a small chance of winning.']], money),
    [[`expected winnings: $${P} × {1|${N}} = ${money(P / N)}`], [`${money(P / N)} − ${money(c)} = ${money(v)}`, `every player pays the $${c}, win or lose`]],
    `${money(P / N)} is what a ticket pays back on average, not the profit. The price is paid every time, even on the winning ticket, so subtract it.`, near(((P - c) * 1 + -c * (N - 1)) / N, v))
}
function missingWays(rng: Rng): Problem {
  const n = rng.int(5, 8), k = rng.int(2, n - 2), p = rng.pick([0.2, 0.3, 0.4, 0.6, 0.7]), z = 1 - p, one = p ** k * z ** (n - k), v = nCr(n, k) * one
  return T(<>A player makes {Math.round(p * 100)}% of their shots. What is the probability that they make exactly {k} of their next {n} shots?</>,
    prob4(rng, rnd(v, 4), [[rnd(one, 4), `The ${k} shots can be any ${k} of the ${n}.`], [rnd(p ** k, 4), 'The other shots have to miss.'], [rnd(nCr(n, k) * p ** (n - k) * z ** k, 4), 'Check which exponent goes with which probability.'], [rnd(nCr(n, k) * p ** k, 4), 'The other shots have to miss.']]),
    [[`_{${n}}C_{${k}} = ${nCr(n, k)}`, `which ${k} of the ${n} shots go in`], [`${nCr(n, k)}(${p})${sup(k)}(${nm(z)})${sup(n - k)} ≈ ${pr(v)}`]],
    `(${p})${sup(k)}(${nm(z)})${sup(n - k)} is the chance of one particular order. There are ${nCr(n, k)} orders that give ${k} shots made, so multiply by _{${n}}C_{${k}}.`, near(Array.from({ length: 2 ** n }, (_, i) => i.toString(2).split('1').length - 1).filter((o) => o === k).length * one, v))
}
function atLeastTwo(rng: Rng): Problem {
  const n = rng.int(5, 9), p = rng.pick([0.1, 0.2, 0.25, 0.3]), f = (k: number) => nCr(n, k) * p ** k * (1 - p) ** (n - k), v = 1 - f(0) - f(1)
  return T(<>Each seed in a packet has a {Math.round(p * 100)}% chance of not sprouting. If {n} seeds are planted, what is the probability that at least 2 don’t sprout?</>,
    prob4(rng, rnd(v, 4), [[rnd(1 - f(0), 4), 'That is at least 1. Take away exactly 1 as well.'], [rnd(f(2), 4), 'That is exactly 2. “At least 2” goes all the way up.'], [rnd(v - f(2), 4), 'At least 2 includes 2 itself.'], [rnd(f(0) + f(1), 4), 'That is the opposite. Subtract it from 1.']]),
    [[`P(0) = (${nm(1 - p)})${sup(n)} ≈ ${pr(f(0))}`], [`P(1) = ${n}(${p})(${nm(1 - p)})${sup(n - 1)} ≈ ${pr(f(1))}`], [`1 − P(0) − P(1) ≈ ${pr(v)}`, 'everything except 0 and 1']],
    `“At least 2” means 2 or more. The opposite is 0 or 1, so take both away from 1. Writing out the list 0, 1, 2, 3, … and circling the ones you want helps.`, near(Array.from({ length: n - 1 }, (_, i) => f(i + 2)).reduce((x, y) => x + y, 0), v))
}
function noReplacement(rng: Rng): Problem {
  const [r, b] = draw(() => [rng.int(3, 8), rng.int(2, 7)], ([r, b]) => r !== b), n = r + b
  return T(<>A bag holds {r} red marbles and {b} blue marbles. Two marbles are taken out together. What is the probability that both are red?</>,
    ask(rng, 'Probability:', q(r * (r - 1), n * (n - 1)), [[q(r * r, n * n), 'The first marble isn’t put back.'], [q(2 * r, n), 'Multiply the two probabilities; don’t add them.'], [q(r * (r - 1), n * n), 'There is one marble fewer in the bag as well.'], [q(r, n), 'That is for one marble.']]),
    [[`{${r}|${n}} × {${r - 1}|${n - 1}}`, 'after one red is out, there is one fewer red and one fewer marble'], [q(r * (r - 1), n * (n - 1))]],
    `“Together” means nothing is put back, so the second chance is different: ${r - 1} reds left out of ${n - 1}. Because the chance changes, this is not a binomial question.`, near(nCr(r, 2) / nCr(n, 2), (r * (r - 1)) / (n * (n - 1))))
}
function areaRight(rng: Rng): Problem {
  const m = 10 * rng.int(5, 9), s = rng.int(4, 10), z = rng.pick([-1.5, -1, -0.5, 0.5, 1, 1.5, 2]), x = m + z * s, L = phi(z) * 100
  return T(<>Test marks are normally distributed with a mean of {m} and a standard deviation of {s}. What percent of the marks are above {nm(x)}, to one decimal place?</>,
    askNum(rng, 'Percent above:', rnd(100 - L), [[rnd(L), 'The z-table gives the percent below.'], [rnd(Math.abs(L - 50)), 'That is only the part between the mean and the mark.'], [rnd(100 - L / 2), 'Subtract the whole area from 100%.']], pct),
    [[`z = {${nm(x)} − ${m}|${s}} = ${nm(z)}`], [`percent below: ${pct(rnd(L))}`, 'from the z-table'], [`100% − ${pct(rnd(L))} = ${pct(rnd(100 - L))}`, 'the question asks for above']],
    `A z-table always gives the area to the left. For “above”, subtract from 100%. A quick sketch helps: ${nm(x)} is ${z > 0 ? 'above' : 'below'} the mean, so the answer must be ${z > 0 ? 'less' : 'more'} than 50%.`, z > 0 === 100 - L < 50)
}
function equallyLikely(rng: Rng): Problem {
  const s = rng.pick([3, 4, 5, 6, 8, 9, 10, 11]), c = 6 - Math.abs(s - 7)
  return T(<>Two dice are rolled. What is the probability that the sum is {s}?</>,
    ask(rng, 'Probability:', q(c, 36), [['{1|11}', 'The 11 possible sums are not equally likely.'], ['{1|12}', 'The sums are not equally likely, and 1 isn’t a possible sum.'], [q(Math.ceil(c / 2), 36), 'A 1 then a 2 is different from a 2 then a 1.'], [q(c, 12), 'There are 6 × 6 outcomes, not 6 + 6.']]),
    [['6 × 6 = 36 outcomes', 'every pair of dice is equally likely'], [`${c} pairs add to ${s}`, 'count each order separately'], [`{${c}|36}${q(c, 36) === `{${c}|36}` ? '' : ` = ${q(c, 36)}`}`]],
    `There are 11 possible sums, but they are not equally likely: 7 can happen in 6 ways and 2 in only one. Count the 36 pairs instead.`, Array.from({ length: 36 }, (_, i) => Math.floor(i / 6) + (i % 6) + 2).filter((x) => x === s).length === c)
}

/* =================== Statistics =================== */
function sortFirst(rng: Rng): Problem {
  const v = draw(() => Array.from({ length: 7 }, () => rng.int(4, 40)), (v) => new Set(v).size === 7 && [...v].sort((a, b) => a - b)[3] !== v[3]), o = [...v].sort((a, b) => a - b), mean = v.reduce((x, y) => x + y, 0) / 7
  return T(<>Find the median: {v.join(', ')}</>,
    askNum(rng, 'Median:', o[3], [[v[3], 'Put the numbers in order first.'], [rnd(mean), 'That is the mean.'], [(o[0] + o[6]) / 2, 'That is halfway between the smallest and the largest.']], (x) => nm(x, 1)),
    [[o.join(', '), 'in order from smallest to largest'], [`median: ${o[3]}`, 'the 4th of 7 numbers']],
    `${v[3]} is in the middle of the list as it was written, but the median is the middle of the ordered list. Sort first, every time.`, v.filter((x) => x < o[3]).length === 3)
}
function shiftedData(rng: Rng): Problem {
  const m = rng.int(55, 75), s = rng.int(5, 12), c = rng.int(3, 9), S = (a: number, b: number) => `mean: ${a}, standard deviation: ${b}`
  return T(<>A set of test marks has a mean of {m} and a standard deviation of {s}. The teacher adds {c} marks to every test. What are the new mean and standard deviation?</>,
    ask(rng, 'The new values:', S(m + c, s), [[S(m + c, s + c), 'The marks move together, so the spread stays the same.'], [S(m, s + c), 'The centre moves up with the marks.'], [S(m, s), 'Every mark went up, so the mean does too.']]),
    [[`mean: ${m} + ${c} = ${m + c}`, 'the whole set slides up'], [`standard deviation: ${s}`, 'the distances from the mean don’t change'], [S(m + c, s)]],
    `Standard deviation measures how far the marks are from their mean. When every mark moves up by ${c}, the mean moves too, and all the distances stay the same.`, near(Math.sqrt((((m - s + c - (m + c)) ** 2) + ((m + s + c - (m + c)) ** 2)) / 2), s))
}
function fairCompare(rng: Rng): Problem {
  const [m1, s1, z1, m2, s2, z2] = draw(() => [rng.int(55, 75), rng.int(4, 12), rng.int(2, 8) / 4, rng.int(55, 75), rng.int(4, 12), rng.int(2, 8) / 4], ([a, b, c, d, e, f]) => [b * c, e * f].every(Number.isInteger) && Math.abs(c - f) >= 0.5 && c > f && a + b * c < d + e * f && b * c !== e * f)
  const x1 = m1 + s1 * z1, x2 = m2 + s2 * z2, swap = rng.chance(0.5), A = { t: 'math', m: m1, s: s1, z: z1, x: x1 }, B = { t: 'math', m: m2, s: s2, z: z2, x: x2 }, [M, E] = swap ? [B, { ...A, t: 'English' }] : [A, { ...B, t: 'English' }], win = M.z > E.z ? 'math' : 'English', lose = win === 'math' ? 'English' : 'math'
  return T(<>Kai got {M.x} in math, where the mean was {M.m} and the standard deviation was {M.s}, and {E.x} in English, where the mean was {E.m} and the standard deviation was {E.s}. Compared with the class, which mark was better?</>,
    ask(rng, 'The better mark:', win, [[lose, 'Compare z-scores, not the marks.'], ['they are equally good', 'Work out how many standard deviations each is above its mean.'], ['there isn’t enough information', 'A z-score needs only the mark, the mean and the standard deviation.']]),
    [[`math: z = {${M.x} − ${M.m}|${M.s}} = ${nm(M.z)}`], [`English: z = {${E.x} − ${E.m}|${E.s}} = ${nm(E.z)}`], [win, 'the higher z-score']],
    `The higher mark isn’t always the better one: the classes had different means and spreads. A z-score puts both on the same scale, in standard deviations above the mean.`, (M.x - M.m) / M.s > (E.x - E.m) / E.s === (win === 'math'))
}
function percentileMeaning(rng: Rng): Problem {
  const p = rng.pick([60, 65, 70, 75, 80, 85, 90]), n = rng.pick([20, 40, 50])
  return T(<>A student scores at the {p}th percentile on a test with {n} questions. What does that tell you?</>,
    ask(rng, 'It means that:', `about ${p}% of students scored at or below this mark`, [[`the student got ${p}% of the questions right`, 'A percentile compares people; it isn’t a mark.'], [`the student got ${(p * n) / 100} questions right`, 'A percentile compares people; it doesn’t count questions.'], [`about ${p}% of students scored higher`, 'A high percentile is a good result.']]),
    [[`about ${p}% of students scored at or below this mark`, 'a percentile is a position in the group']],
    `“${p}th percentile” sounds like ${p}%, but it is a place in line, not a mark. On a hard test, half marks could be the ${p}th percentile.`, p > 0 && p < 100)
}
function boxLength(rng: Rng): Problem {
  const a = rng.int(5, 20), w = draw(() => [rng.int(2, 15), rng.int(2, 15), rng.int(2, 15), rng.int(2, 15)], (w) => Math.abs(w[1] - w[2]) >= 4), v = w.reduce((l, x) => [...l, l[l.length - 1] + x], [a]), hi = w[1] > w[2]
  const A = `between ${v[1]} and ${v[2]}`, B = `between ${v[2]} and ${v[3]}`
  return T(<>A box plot has a minimum of {v[0]}, Q₁ = {v[1]}, a median of {v[2]}, Q₃ = {v[3]} and a maximum of {v[4]}. Which part holds more of the data: {A}, or {B}?</>,
    ask(rng, 'More data is:', 'neither: each part holds about 25%', [[hi ? A : B, 'A longer part is more spread out, not more full.'], [hi ? B : A, 'Each of the four parts holds the same amount of data.'], ['impossible to tell without the data', 'Think about what a quartile means.']]),
    [['quartiles cut the data into 4 equal groups', 'about 25% of the values in each'], ['neither: each part holds about 25%', 'only the spread is different']],
    `A long section of a box plot looks as if it holds more data, but every section holds about a quarter. Long means spread out; short means packed together.`, v.every((x, i) => i === 0 || x > v[i - 1]))
}
function strongest(rng: Rng): Problem {
  const s = rng.int(85, 97) / 100, m = rng.int(60, 80) / 100, w = rng.int(20, 40) / 100, t = rng.int(5, 15) / 100, S = (x: number) => `r = ${x < 0 ? '−' : ''}${Math.abs(x).toFixed(2)}`
  return T(<>Which correlation coefficient shows the strongest linear relationship: {[m, -s, w, -t].map((x) => S(x).slice(4)).join(', ')}?</>,
    ask(rng, 'The strongest:', S(-s), [[S(m), 'Look at the distance from 0. The sign only gives the direction.'], [S(-t), 'That is the closest to 0, so it is the weakest.'], [S(w), 'Look for the value closest to 1 or −1.']]),
    [[`distances from 0: ${[m, s, w, t].map((x) => x.toFixed(2)).join(', ')}`, 'ignore the signs'], [S(-s), 'the closest to 1 or −1']],
    `A negative r isn’t weak. The sign says whether the line goes up or down; the distance from 0 says how tightly the points follow it.`, Math.abs(-s) > Math.max(m, w, t))
}
function causes(rng: Rng): Problem {
  const [a, b, c] = rng.pick([['ice cream sales', 'the number of drownings', 'hot weather brings more of both'], ['a child’s shoe size', 'their reading level', 'older children have more of both'], ['the number of firefighters at a fire', 'the damage it causes', 'a bigger fire brings more of both'], ['the number of storks in a town', 'the number of babies born there', 'a bigger town has more of both'], ['the number of churches in a city', 'the number of crimes', 'a bigger city has more of both']])
  const cap = c[0].toUpperCase() + c.slice(1)
  return T(<>A study finds a strong positive correlation between {a} and {b}. Which conclusion is best?</>,
    ask(rng, 'Best conclusion:', `The two rise together, but there may be another cause. ${cap}.`, [[`More of the first causes more of the second.`, 'Correlation alone doesn’t show what causes what.'], [`More of the second causes more of the first.`, 'Correlation alone doesn’t show what causes what.'], ['There is no real relationship, so the study must be wrong.', 'The correlation is real. The question is what causes it.']]),
    [[`Common cause: ${c}.`, 'a third variable drives both'], ['Correlation isn’t causation.', 'only a controlled experiment can show a cause']],
    `A strong r shows that two things move together, not that one makes the other happen. Look for a third variable: here, ${c}.`, true)
}
function quarterMargin(rng: Rng): Problem {
  const n = 100 * rng.int(2, 9), k = rng.pick([2, 3]), e = k * rng.int(1, 3)
  return T(<>A poll of {n} people has a margin of error of ±{e}%. About how many people must be asked to bring it down to ±{e / k}%?</>,
    askNum(rng, 'Number of people:', n * k * k, [[n * k, `${k} times the people doesn’t cut the margin to {1|${k}}.`.replace(`{1|${k}}`, k === 2 ? 'a half' : 'a third')], [n * k ** 3, 'The margin depends on the square root of n.'], [Math.round(n / k), 'A smaller margin needs more people.']], big),
    [['margin of error is proportional to {1|√n}'], [`to divide the margin by ${k}, multiply n by ${k}² = ${k * k}`], [`${big(n)} × ${k * k} = ${big(n * k * k)}`]],
    `n is under a square root, so ${k} times the people only divides the margin by √${k}. To divide it by ${k}, you need ${k}² = ${k * k} times as many people.`, near(Math.sqrt((n * k * k) / n), k))
}

export const countingTraps12 = [
  trap('trfacdm', 'Factorials', 'Factorials don’t divide like numbers', ['factdm'], factorialOver),
  trap('trorddm', 'Choosing people', 'Does order matter?', ['permdm', 'combdm'], orderMatters),
  trap('tridndm', 'Arranging letters', 'Repeated letters', ['identdm', 'pathdm'], sameLetters),
  trap('trone1dm', 'More than one try', '“At least one”', ['probdm', 'indepdm'], atLeastOne),
  trap('trgivdm', 'Sport and music', 'What comes after “given” goes on the bottom', ['condm'], givenWhat),
  trap('trovrdm', 'This or that', 'Counting the overlap twice', ['contdm', 'probdm'], countedTwice),
]
export const distributionTraps12 = [
  trap('trcstdm', 'Raffle', 'Subtracting the price of the ticket', ['evdm', 'pdistdm'], ticketCost),
  trap('trsumdm', 'Two dice', 'Outcomes that aren’t equally likely', ['unifdm', 'pdistdm'], equallyLikely),
  trap('trbindm', 'Shots made', 'Forgetting the number of orders', ['binomdm'], missingWays),
  trap('trcumdm', 'Seeds', '“At least 2” leaves out 0 and 1', ['bincumdm'], atLeastTwo),
  trap('trhypdm', 'Marbles', 'Nothing is put back', ['hyperdm', 'whichdm'], noReplacement),
  trap('trnrmdm', 'Marks above', 'The z-table gives the area below', ['normdm'], areaRight),
]
export const statisticsTraps12 = [
  trap('trmeddm', 'Median', 'Putting the numbers in order first', ['centdm'], sortFirst),
  trap('trsdvdm', 'Adding marks', 'Moving the data doesn’t change its spread', ['sddm'], shiftedData),
  trap('trzscdm', 'Comparing marks', 'The higher mark isn’t always better', ['zdm'], fairCompare),
  trap('trpctdm', 'Reading a percentile', 'A percentile is not a percent', ['pctdm'], percentileMeaning),
  trap('trboxdm', 'Reading a box plot', 'A longer box isn’t more data', ['boxdm', 'iqrdm', 'histdm'], boxLength),
  trap('trcordm', 'Strongest correlation', 'A negative r can be the strongest', ['corrdm', 'regdm'], strongest),
  trap('trcaudm', 'Drawing a conclusion', 'Correlation isn’t causation', ['corrdm', 'expobsdm', 'misleaddm', 'sampledm'], causes),
  trap('trmoedm', 'A smaller margin', '4 times the people for half the margin', ['moedm'], quarterMargin),
]
