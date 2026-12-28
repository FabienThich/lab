import type { ProofUnit } from './types'

export const MCR3U: ProofUnit[] = [
  {
    unit: 'Exponential functions',
    proofs: [
      {
        id: 'rational-exponents', name: 'Rational exponents', formula: ['a^{{1|n}} = ⁿ√a', 'a^{{m|n}} = (ⁿ√a)^{m}'], where: 'a > 0, and n is a positive whole number', page: 'exponential',
        idea: 'You can’t write “half a copy” of a number. So, as with zero and negative exponents, ask what the power must be for the exponent laws to keep working.',
        steps: [
          ['Start with an exponent of one half. If the product law works for it, then multiplying two of them adds the exponents.', 'a^{{1|2}} × a^{{1|2}} = a^{{1|2} + {1|2}} = a¹ = a'],
          ['So this is a positive number that gives a when it is multiplied by itself. We already have a name for that number.', 'a^{{1|2}} = √a'],
          ['Do the same with 1 over n, using the power of a power law.', '⟨a^{{1|n}}⟩^{n} = a^{{1|n} × n} = a¹ = a'],
          ['So a to the power 1 over n is the positive number whose nth power is a: the nth root.', 'a^{{1|n}} = ⁿ√a'],
          ['For m over n, write the fraction as 1 over n times m, and use the power law again. Take the root, then the power.', 'a^{{m|n}} = ⟨a^{{1|n}}⟩^{m} = (ⁿ√a)^{m}'],
          ['You can also do it in the other order, because {m|n} is also m × {1|n}.', 'a^{{m|n}} = (a^{m})^{{1|n}} = ⁿ√(a^{m})'],
        ],
        example: [
          ['For 8 to the power 2 over 3, root first keeps the numbers small.', '8^{{2|3}} = 2² = 4'],
          ['Power first gives the same answer: 8² = 64, and the cube root of 64 is 4.', '64^{{1|3}} = 4'],
        ],
        note: 'The denominator of the exponent is the root, and the numerator is the power. We keep a > 0, because an even root of a negative number isn’t real.',
      },
      {
        id: 'growth', name: 'Exponential growth and decay', formula: ['A = A₀(1 + r)^{t}', 'A = A₀(b)^{{t|p}}'], where: 'r is the rate for one step as a decimal (negative for decay); b is the factor for one period of length p', page: 'exponential',
        idea: 'Growing by a percent is the same as multiplying. So growing again and again is multiplying again and again, and that is what an exponent is for.',
        steps: [
          ['Start with A₀. In one step you keep everything you have and add the fraction r of it.', 'A₀ + A₀r'],
          ['Factor out A₀. Growing at the rate r means multiplying by 1 + r.', 'A₀(1 + r)'],
          ['In the second step, the same thing happens to the new, larger amount. So multiply by 1 + r again.', 'A₀(1 + r) × (1 + r) = A₀(1 + r)²'],
          ['Each step brings one more factor of 1 + r. After t steps there are t of them.', 'A = A₀(1 + r)^{t}'],
          ['For decay, you lose a fraction at each step, so r is negative and the factor is less than 1. Losing 20% leaves 80%.', '1 + (−0.20) = 0.80'],
          ['Sometimes you know the factor for a longer period instead: the amount is multiplied by b every p hours. Then ask how many periods fit into t hours.', 'number of periods = {t|p}'],
          ['There is one factor of b for each period.', 'A = A₀(b)^{{t|p}}'],
          ['For doubling, b = 2. For a half-life, b = {1|2}.'],
        ],
        example: [
          ['A colony of 500 bacteria doubles every 3 hours. After 12 hours there have been 12 over 3, or 4, periods.', 'A = 500(2)^{{12|3}} = 500 × 16 = 8000'],
          ['Check by doubling: 500, 1000, 2000, 4000, 8000.'],
        ],
        note: 'The formula also works between whole periods. After 1.5 hours the exponent is {1|2}, so the colony has grown by a factor of √2: half a doubling, and two of those make a full one.',
      },
    ],
  },
  {
    unit: 'Financial math',
    proofs: [
      {
        id: 'annuity-pv', name: 'Present value of an annuity', formula: ['PV = {R[1 − (1 + i)^{−n}]|i}'], where: 'a payment R at the end of each of n periods, at the rate i per period', page: 'annuities',
        idea: 'A loan is paid back with equal payments. What single amount today is worth the same as all of them? Take the future value and move it back to today.',
        steps: [
          ['If you invested the present value today, it would grow to the same amount as all the payments together.', 'PV × (1 + i)ⁿ = FV'],
          ['Solve for PV. Dividing by a power is the same as multiplying by the power with a negative exponent.', 'PV = FV × (1 + i)^{−n}'],
          ['Put in the formula for the future value.', 'PV = {R[(1 + i)ⁿ − 1]|i} × (1 + i)^{−n}'],
          ['Multiply it into the square bracket. It goes to both terms.', 'PV = {R[(1 + i)ⁿ(1 + i)^{−n} − 1 × (1 + i)^{−n}]|i}'],
          ['In the first term, add the exponents: n and −n make 0, and anything to the power 0 is 1.', '(1 + i)ⁿ(1 + i)^{−n} = (1 + i)⁰ = 1'],
          ['That gives the formula.', 'PV = {R[1 − (1 + i)^{−n}]|i}'],
        ],
        example: [
          ['Three yearly payments of $1331 pay off a loan at 10% per year. How big was the loan? Bring each payment back to today.', '{1331|1.1} + {1331|1.1²} + {1331|1.1³} = 1210 + 1100 + 1000 = 3310', 'PV = {1331(1 − 1.1^{−3})|0.1} = 3310'],
          ['You pay $3993 in total, so $683 of it is interest.'],
        ],
      },
    ],
  },
  {
    unit: 'Trigonometry',
    proofs: [
      {
        id: 'pythagorean-identity', name: 'Pythagorean identities', formula: ['sin² θ + cos² θ = 1', 'tan² θ + 1 = sec² θ', '1 + cot² θ = csc² θ'], pic: 'unitcircle', page: 'unit-circle',
        idea: 'Sine and cosine are the legs of a right triangle whose hypotenuse is 1. So this identity is the Pythagorean theorem. The other two come from dividing it.',
        steps: [
          ['The point at angle θ on the unit circle is (x, y) = (cos θ, sin θ). The legs of the triangle have lengths x and y (without their signs), and the hypotenuse is 1.', '‹ax›² + ‹by›² = 1²'],
          ['Replace x and y. In the other quadrants one or both of them are negative, but squaring removes the sign. So this is true for every angle.', '‹bsin² θ› + ‹acos² θ› = 1'],
          ['On the axes there is no triangle, but the identity still works. For example, at 90° the point is (0, 1).', '1² + 0² = 1'],
          ['For the second identity, divide every term by cos² θ, for angles where cos θ isn’t 0.', '{sin² θ|cos² θ} + {cos² θ|cos² θ} = {1|cos² θ}'],
          ['Sine over cosine is tangent, and 1 over cosine is secant.', 'tan² θ + 1 = sec² θ'],
          ['For the third identity, divide the first one by sin² θ instead, where sin θ isn’t 0.', '{sin² θ|sin² θ} + {cos² θ|sin² θ} = {1|sin² θ}'],
          ['Cosine over sine is cotangent, and 1 over sine is cosecant.', '1 + cot² θ = csc² θ'],
        ],
        example: [
          ['If sin θ = 0.6 and θ is in quadrant I, find cos θ without finding θ.', 'cos θ = √(1 − 0.6²) = √0.64 = 0.8'],
        ],
        note: 'sin² θ means (sin θ)²: find the sine, then square it. It isn’t the sine of θ².',
      },
      {
        id: 'cast', name: 'The CAST rule and related angles', formula: ['sin (180° − θ) = sin θ', 'cos (180° − θ) = −cos θ', 'sin (180° + θ) = −sin θ'], where: 'θ is the related angle, between 0° and 90°', pic: 'supplement', page: 'unit-circle',
        idea: 'Take one point in quadrant I and reflect it into the other quadrants. The numbers stay the same. Only the signs change.',
        steps: [
          ['The point at angle θ is (x, y) = (cos θ, sin θ). In quadrant I, x and y are both positive, so sine, cosine and tangent are all positive.', 'quadrant I: A, all positive'],
          ['Reflect the point in the y-axis. It keeps its height, and its x changes sign. Its arm now makes the angle θ with the negative x-axis, so its own angle is 180° − θ.', '(−x, y) is at 180° − θ'],
          ['Read its coordinates.', 'sin (180° − θ) = y = sin θ', 'cos (180° − θ) = −x = −cos θ', 'tan (180° − θ) = {y|−x} = −tan θ'],
          ['So in quadrant II, only sine is positive.', 'quadrant II: S'],
          ['Turn the first point by half a circle. Both coordinates change sign, and the angle is 180° + θ.', 'sin (180° + θ) = −y = −sin θ', 'cos (180° + θ) = −x = −cos θ', 'tan (180° + θ) = {−y|−x} = tan θ'],
          ['A negative over a negative is positive, so in quadrant III only tangent is positive.', 'quadrant III: T'],
          ['Reflect the first point in the x-axis. Its x stays the same, its y changes sign, and the angle is 360° − θ.', 'sin (360° − θ) = −sin θ', 'cos (360° − θ) = cos θ'],
          ['So in quadrant IV only cosine is positive. Start there and go around counterclockwise: the letters spell CAST.', 'quadrant IV: C'],
        ],
        example: [
          ['Solve sin x = 0.5 for 0° ≤ x ≤ 360°. The related angle is 30°. Sine is positive in quadrants I and II.', 'x = 30° or x = 180° − 30° = 150°', 'sin 30° = 0.5', 'sin 150° = 0.5'],
        ],
        note: 'The related angle is always measured to the x-axis, never to the y-axis.',
      },
    ],
  },
]
