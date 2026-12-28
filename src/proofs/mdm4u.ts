import type { ProofUnit } from './types'

export const MDM4U: ProofUnit[] = [
  {
    unit: 'Counting',
    proofs: [
      {
        id: 'repeats', name: 'Arrangements with repeated items', formula: ['{n!|a! b! c!}'], where: 'n items in all; a, b and c are how many times each repeated item appears', page: 'permutations-combinations',
        idea: 'Pretend that the identical items are different, and count. That count is too big, but it is too big by an amount you can work out.',
        steps: [
          ['Take the word LEVEL. It has 5 letters, with two L’s and two E’s. Paint the letters so that they are all different: one L red and one blue, one E red and one blue.'],
          ['Now there are 5 different items, so there are 5! ways to line them up.', '5! = 120'],
          ['Many of these look the same without the paint. Take one arrangement, and swap the two L’s. Nothing changes except the colours. There are 2! ways to place the coloured L’s, and for each one, 2! ways to place the coloured E’s.', '2! × 2! = 4 painted versions'],
          ['So every real arrangement was counted 4 times. Divide to fix it.', '{5!|2! × 2!} = {120|4} = 30'],
          ['The same reasoning works for any word. Painted, there are n! arrangements. Each real one was counted once for every way to shuffle the identical items among their own places.', 'each one counted a! × b! × c! times'],
          ['Divide by that number.', 'arrangements = {n!|a! b! c!}'],
        ],
        example: [
          ['A tiny case that you can list: AAB. The arrangements are AAB, ABA and BAA.', '{3!|2!} = 3'],
        ],
        note: 'Letters that appear once don’t need to be written, because 1! = 1.',
      },
      {
        id: 'grid-paths', name: 'Paths on a grid', formula: ['routes = _{a + b}C_{a} = {(a + b)!|a! b!}'], where: 'a blocks east and b blocks south, with no backtracking', page: 'pascals-triangle',
        idea: 'Turn each route into a word. Counting words is something we already know how to do.',
        steps: [
          ['Without backtracking, every route has the same number of blocks: a of them go east, and b go south. Only the order is different.', 'length = a + b blocks'],
          ['Write E for a block east and S for a block south. Each route becomes a word, and each word with a E’s and b S’s gives one route.', 'for example, EESES'],
          ['So count the words. There are a + b places. Choose which a of them get an E, and all the others have to be S.', 'routes = _{a + b}C_{a}'],
          ['Write it with factorials. It is also the formula for arrangements with repeated letters.', '_{a + b}C_{a} = {(a + b)!|a! b!}'],
          ['There is a link with Pascal’s triangle. You can reach a corner only from the corner above it or the one to its left. So its number of routes is the sum of those two numbers, and this is how the triangle grows.'],
        ],
        example: [
          ['For 3 blocks east and 2 blocks south:', '{5!|3! × 2!} = {120|12} = 10'],
          ['Pascal’s way: the two corners before it have 6 and 4 routes.', '6 + 4 = 10'],
        ],
      },
    ],
  },
  {
    unit: 'Probability',
    proofs: [
      {
        id: 'union', name: 'A or B', formula: ['P(A or B) = P(A) + P(B) − P(A and B)', 'mutually exclusive: P(A or B) = P(A) + P(B)'], where: '“or” includes both happening', pic: 'venn', page: 'probability',
        idea: 'If you add the two circles, the part where they overlap is counted twice. Take it away once.',
        steps: [
          ['We want to count the outcomes that are in A, in B, or in both. Start by adding the two counts.', '‹an(A)› + ‹bn(B)›'],
          ['An outcome that is only in A was counted once. The same is true for an outcome that is only in B. But an outcome in the overlap was counted with A and again with B.'],
          ['So the overlap is in the total twice. Subtract it once, and every outcome is counted exactly one time.', 'n(A or B) = ‹an(A)› + ‹bn(B)› − ‹hn(A and B)›'],
          ['Divide every term by n(S), the number of all outcomes.', 'P(A or B) = ‹aP(A)› + ‹bP(B)› − ‹hP(A and B)›'],
          ['If A and B can’t both happen, they are mutually exclusive. The circles don’t overlap, and there is nothing to subtract.', 'P(A and B) = 0', 'P(A or B) = P(A) + P(B)'],
        ],
        example: [
          ['Draw one card. What is the chance of a heart or a king? There are 13 hearts and 4 kings, and the king of hearts is in both groups.', '{13|52} + {4|52} − {1|52} = {16|52} = {4|13}'],
        ],
      },
      {
        id: 'conditional', name: 'Conditional probability and independent events', formula: ['P(B | A) = {P(A and B)|P(A)}', 'P(A and B) = P(A) × P(B | A)', 'independent: P(A and B) = P(A) × P(B)'], where: 'P(B | A) is the chance of B when you know that A happened', pic: 'venn', page: 'probability',
        idea: 'Learning that A happened shrinks the world. The outcomes outside A are gone, and circle A is the new “everything”.',
        steps: [
          ['We know that A happened. So the only outcomes that are still possible are the ones in circle A.', 'possible outcomes = ‹an(A)›'],
          ['Of these, the ones where B happens as well are in the overlap.', 'outcomes we want = ‹hn(A and B)›'],
          ['The probability is what we want over what is possible.', 'P(B | A) = {‹hn(A and B)›|‹an(A)›}'],
          ['Divide the top and the bottom by n(S), so that both become probabilities.', 'P(B | A) = {‹hP(A and B)›|‹aP(A)›}'],
          ['Multiply both sides by P(A). In words: first A has to happen, and then B has to happen, given A.', 'P(A and B) = P(A) × P(B | A)'],
          ['Two events are independent when knowing about A tells you nothing about B. That means the chance of B doesn’t change.', 'P(B | A) = P(B)'],
          ['Put this into the line before.', 'P(A and B) = P(A) × P(B)'],
        ],
        example: [
          ['Draw two cards without putting the first one back. What is the chance of two aces? After one ace is gone, 3 aces are left among 51 cards.', '{4|52} × {3|51} = {1|221}'],
          ['If you put the first card back, the draws are independent.', '{4|52} × {4|52} = {1|169}'],
        ],
        note: 'Independent and mutually exclusive are not the same thing. If A and B can’t both happen, then knowing that A happened tells you a lot about B: it is now impossible.',
      },
    ],
  },
  {
    unit: 'Distributions',
    proofs: [
      {
        id: 'hypergeometric', name: 'Hypergeometric distribution', formula: ['P(X = k) = {_{r}C_{k} × _{N − r}C_{n − k}|_{N}C_{n}}', 'E(X) = {nr|N}'], where: 'choose n from N items, r of them successes, without replacement', page: 'binomial-distribution',
        idea: 'Without replacement, the chances change after every pick. Avoid that problem by looking at the whole group at once and counting groups.',
        steps: [
          ['Picture a bag with N marbles, and r of them are red. You take n marbles in one handful. Every handful of n is equally likely.', 'all handfuls = _{N}C_{n}'],
          ['We want exactly k red ones. They have to come from the r red marbles.', 'ways to choose the reds = _{r}C_{k}'],
          ['The rest of the handful, n − k marbles, has to come from the N − r that aren’t red.', 'ways to choose the others = _{N − r}C_{n − k}'],
          ['Any choice of reds can go with any choice of others, so multiply.', 'handfuls with k reds = _{r}C_{k} × _{N − r}C_{n − k}'],
          ['Probability is what you want over what is possible.', 'P(X = k) = {_{r}C_{k} × _{N − r}C_{n − k}|_{N}C_{n}}'],
          ['Now the mean. Imagine that you pick the marbles one at a time, without looking. What is the chance that your third marble is red? Each of the N marbles is equally likely to be the third one, and r of them are red.', 'chance that any one pick is red = {r|N}'],
          ['So each pick adds r over N to the average number of reds. There are n picks.', 'E(X) = n × {r|N} = {nr|N}'],
          ['The picks do affect each other, but the average of a sum is always the sum of the averages, even then.'],
        ],
        example: [
          ['A bag has 10 marbles, 4 of them red. Take 3. What is the chance of exactly 2 reds?', '{6 × 6|120} = 0.3', 'E(X) = {3 × 4|10} = 1.2'],
          ['There are 6 ways to choose 2 reds from 4, 6 ways to choose 1 of the others, and 120 handfuls.'],
        ],
      },
    ],
  },
  {
    unit: 'Statistics',
    proofs: [
      {
        id: 'margin-of-error', name: 'Margin of error', formula: ['mean: E = z × {σ|√n}', 'percent: E = z × √{p(1 − p)|n}'], where: 'a large random sample of size n', page: 'normal-curve',
        idea: 'If you took a different sample, you would get a slightly different mean. Find how much sample means spread out, and you know how far off yours is likely to be.',
        steps: [
          ['Take n values at random. Each one comes from a population with variance σ². The values are independent, so the variance of their sum is the sum of their variances.', 'variance of the sum = nσ²'],
          ['Take the square root to get the standard deviation of the sum.', 'standard deviation of the sum = √(nσ²) = σ√n'],
          ['The sample mean is the sum divided by n. Dividing every possible sum by n also divides their spread by n.', 'standard deviation of the mean = {σ√n|n}'],
          ['Simplify, using n = √n × √n.', '{σ√n|√n × √n} = {σ|√n}'],
          ['For large samples, the sample means follow a normal curve. (This is the central limit theorem. Its proof is beyond high school.) So 95% of all samples have a mean within 1.96 of these standard deviations of μ. In general, use the z for the confidence you want.', 'E = z × {σ|√n}'],
          ['A percent is a mean in disguise: write 1 for each yes and 0 for each no, and the mean is the fraction of yes answers. A single 0 or 1 has variance p(1 − p), as in the binomial distribution.', 'σ = √(p(1 − p))'],
          ['Use this as σ.', 'E = z × {√(p(1 − p))|√n} = z × √{p(1 − p)|n}'],
        ],
        example: [
          ['A poll asks 1000 people, and 50% say yes. Find the margin of error with 95% confidence.', '1.96 × √{0.5 × 0.5|1000} ≈ 0.031'],
          ['That is about 3%: “accurate within 3 percentage points, 19 times out of 20”.'],
        ],
        note: 'The n is under a square root. To cut the margin of error in half, you need 4 times as many people.',
      },
    ],
  },
]
