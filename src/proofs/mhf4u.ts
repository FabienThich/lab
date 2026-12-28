import type { ProofUnit } from './types'

export const MHF4U: ProofUnit[] = [
  {
    unit: 'Polynomials and rational functions',
    proofs: [
      {
        id: 'cubes', name: 'Sum and difference of cubes', formula: ['a³ + b³ = (a + b)(a² − ab + b²)', 'a³ − b³ = (a − b)(a² + ab + b²)'], page: 'factor-theorem',
        idea: 'Use the factor theorem to discover one factor. Then find the other factor, and check the answer by expanding.',
        steps: [
          ['Think of a³ + b³ as a polynomial in a, with b as a fixed number. Look for a value of a that makes it 0. Try a = −b.', '(−b)³ + b³ = −b³ + b³ = 0'],
          ['By the factor theorem, a − (−b) = a + b is a factor.', 'a³ + b³ = (a + b)(…)'],
          ['Find the other factor one term at a time. To get a³, the bracket must start with a². But a² also multiplies b, which gives an extra a²b that we don’t want.', '(a + b)(a²) = a³ + a²b'],
          ['Cancel it with −ab. That makes an extra −ab², because −ab also multiplies b.', '(a + b)(a² − ab) = a³ − ab²'],
          ['Cancel that with b², which also gives the b³ we need.', '(a + b)(a² − ab + b²) = a³ + b³'],
          ['Check by expanding everything. The two a²b terms are opposites, and so are the two ab² terms.', '= ‹aa³ − a²b + ab²› + ‹ba²b − ab² + b³› = a³ + b³'],
          ['For a difference, write −b³ as (−b)³ and replace b by −b in the result.', 'a³ + (−b)³ = (a + (−b))(a² − a(−b) + (−b)²)'],
          ['Tidy up the signs.', 'a³ − b³ = (a − b)(a² + ab + b²)'],
        ],
        example: [
          ['Factor x³ − 8, which is x³ − 2³.', '(x − 2)(x² + 2x + 4)'],
          ['Test it with x = 5.', '5³ − 8 = 117', '(5 − 2)(5² + 2 × 5 + 4) = 3 × 39 = 117'],
        ],
        note: 'To remember the signs: the first bracket has the same sign as the cubes, the next sign is the opposite, and the last one is always positive. The factor has a negative −3b², so it can’t be factored any further with real numbers.',
      },
      {
        id: 'finite-differences', name: 'Finite differences', formula: ['nth difference = a × n!'], where: 'for a polynomial of degree n with leading coefficient a, when x goes up by 1', page: 'polynomials',
        idea: 'Taking differences lowers the degree by 1 each time. Follow what happens to the leading term, because in the end it is the only one that matters.',
        steps: [
          ['Start with one power. The first difference of xⁿ is its value at x + 1 minus its value at x.', '(x + 1)ⁿ − xⁿ'],
          ['Expand with the binomial theorem. The second coefficient in row n of Pascal’s triangle is n.', '(x + 1)ⁿ = xⁿ + nxⁿ⁻¹ + (lower powers)'],
          ['The xⁿ cancels. So one difference turns xⁿ into n times xⁿ⁻¹, plus lower powers.', '(x + 1)ⁿ − xⁿ = nxⁿ⁻¹ + (lower powers)'],
          ['Now take a whole polynomial, with leading term axⁿ. The other terms have lower degrees, and their differences have even lower ones. They never reach the top.', 'first difference = anxⁿ⁻¹ + (lower powers)'],
          ['The first difference is a polynomial of degree n − 1 with leading coefficient an. Do it again: the old degree, n − 1, comes down in front.', 'second difference = an(n − 1)xⁿ⁻² + (lower powers)'],
          ['Each round lowers the degree by 1 and multiplies the front by the old degree. After n rounds the degree is 0. What is left is a constant.', 'nth difference = a × n × (n − 1) × … × 2 × 1'],
          ['That product is n factorial.', 'nth difference = a × n!'],
        ],
        example: [
          ['y = 2x³ gives 0, 2, 16, 54, 128 for x = 0 to 4. The differences are:', '2, 14, 38, 74', '12, 24, 36', '12, 12'],
          ['The third difference is constant, and it is 2 × 3!.', '2 × 3 × 2 × 1 = 12'],
        ],
        note: 'So a table tells you the degree (how many rounds until the differences are constant) and the leading coefficient (divide the constant by n!). If x goes up by a step w instead of 1, the constant is a × n! × wⁿ.',
      },
    ],
  },
  {
    unit: 'Radians and trigonometry',
    proofs: [
      {
        id: 'compound-sin', name: 'Compound angles: sine', formula: ['sin (A + B) = sin A cos B + cos A sin B', 'sin (A − B) = sin A cos B − cos A sin B'], page: 'compound-angles',
        idea: 'We already have the formula for cosine. The cofunction identity turns a sine into a cosine, so use it, and then turn back.',
        steps: [
          ['In a right triangle, the side opposite one sharp angle is the side adjacent to the other. So the sine of an angle is the cosine of its complement (a cofunction identity). It is true for every angle.', 'sin (A + B) = cos ⟨{π|2} − (A + B)⟩'],
          ['Open the bracket and group it another way. Now it is a difference of two angles: the complement of A, minus B.', '{π|2} − (A + B) = ⟨{π|2} − A⟩ − B'],
          ['Use the formula for the cosine of a difference.', 'cos ⟨⟨{π|2} − A⟩ − B⟩ = cos ⟨{π|2} − A⟩ cos B + sin ⟨{π|2} − A⟩ sin B'],
          ['Turn the complements back with the cofunction identities.', 'cos ⟨{π|2} − A⟩ = sin A', 'sin ⟨{π|2} − A⟩ = cos A'],
          ['Put these in.', 'sin (A + B) = sin A cos B + cos A sin B'],
          ['For a difference, replace B by −B. Cosine keeps its value and sine changes sign.', 'sin (A − B) = sin A cos (−B) + cos A sin (−B)', 'sin (A − B) = sin A cos B − cos A sin B'],
        ],
        example: [
          ['Find the exact value of sin 75° from 45° and 30°.', 'sin (45° + 30°) = sin 45° cos 30° + cos 45° sin 30°', '= {√2|2} × {√3|2} + {√2|2} × {1|2} = {√6 + √2|4} ≈ 0.9659'],
          ['It is the same as cos 15°, because 75° and 15° are complements.'],
        ],
        note: 'The sign in the middle matches for sine (+ gives +) and is the opposite for cosine (+ gives −).',
      },
      {
        id: 'compound-tan', name: 'Compound angles: tangent', formula: ['tan (A + B) = {tan A + tan B|1 − tan A tan B}', 'tan (A − B) = {tan A − tan B|1 + tan A tan B}'], where: 'for angles where every tangent has a value', page: 'compound-angles',
        idea: 'Tangent is sine over cosine, and we have formulas for both. The clever part is to divide so that everything turns into tangents.',
        steps: [
          ['Write the tangent as a quotient.', 'tan (A + B) = {sin (A + B)|cos (A + B)}'],
          ['Use the two compound angle formulas.', '= {sin A cos B + cos A sin B|cos A cos B − sin A sin B}'],
          ['We want only tangents, so we need cosines underneath each sine. Divide every term on the top and on the bottom by cos A cos B. This doesn’t change the value of the fraction.', '= {{sin A cos B|cos A cos B} + {cos A sin B|cos A cos B}|{cos A cos B|cos A cos B} − {sin A sin B|cos A cos B}}'],
          ['Look at the top. In the first term cos B cancels, and in the second term cos A cancels.', '{sin A|cos A} + {sin B|cos B} = tan A + tan B'],
          ['Look at the bottom. The first term is 1. The second one is a product of two tangents.', '1 − {sin A|cos A} × {sin B|cos B} = 1 − tan A tan B'],
          ['Put the top and the bottom together.', 'tan (A + B) = {tan A + tan B|1 − tan A tan B}'],
          ['For a difference, replace B by −B. Tangent changes sign, because sine does and cosine doesn’t.', 'tan (−B) = −tan B', 'tan (A − B) = {tan A − tan B|1 + tan A tan B}'],
        ],
        example: [
          ['Find tan 75° from 45° and 30°.', '{tan 45° + tan 30°|1 − tan 45° × tan 30°} ≈ 3.732', 'tan 75° ≈ 3.732'],
        ],
        note: 'If tan A tan B = 1, the denominator is 0. That happens when A + B is 90°, where tangent has no value, so the formula agrees with the graph.',
      },
      {
        id: 'double-angles', name: 'Double angles', formula: ['sin 2x = 2 sin x cos x', 'cos 2x = cos² x − sin² x = 2 cos² x − 1 = 1 − 2 sin² x', 'tan 2x = {2 tan x|1 − tan² x}'], page: 'compound-angles',
        idea: 'Double an angle by adding it to itself. So these formulas are the compound angle formulas with A and B both equal to x.',
        steps: [
          ['Put A = x and B = x in the formula for the sine of a sum.', 'sin (x + x) = sin x cos x + cos x sin x'],
          ['The two terms are the same.', 'sin 2x = 2 sin x cos x'],
          ['Do the same with cosine.', 'cos (x + x) = cos x cos x − sin x sin x', 'cos 2x = cos² x − sin² x'],
          ['Sometimes you want only cosines. Use sin² x + cos² x = 1 to replace sin² x.', 'cos 2x = cos² x − (1 − cos² x) = 2 cos² x − 1'],
          ['Or you want only sines. Replace cos² x instead.', 'cos 2x = (1 − sin² x) − sin² x = 1 − 2 sin² x'],
          ['And the tangent formula, with A = B = x.', 'tan 2x = {tan x + tan x|1 − tan x tan x} = {2 tan x|1 − tan² x}'],
        ],
        example: [
          ['Use x = 30° to find the values for 60°.', '2 sin 30° cos 30° = 2 × {1|2} × {√3|2} = {√3|2}', '1 − 2(sin 30°)² = 1 − 2 × {1|4} = {1|2}'],
          ['These are sin 60° and cos 60°.'],
        ],
        note: 'sin 2x isn’t 2 sin x. At x = 90°, 2 sin x is 2, but sin 2x = sin 180° = 0.',
      },
    ],
  },
]
