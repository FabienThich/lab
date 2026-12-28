import type { ProofUnit } from './types'

const u = 'u\u20D7', v = 'v\u20D7', w = 'w\u20D7', n = 'n\u20D7', d = 'd\u20D7', a = 'a\u20D7', b = 'b\u20D7', c = 'c\u20D7', PQ = 'PQ\u20D7', QP = 'QP\u20D7'
/** the length of a vector: these bars are safe inside a fraction */
const len = (x: string) => `∣${x}∣`

export const MCV4U: ProofUnit[] = [
  {
    unit: 'Derivative rules',
    proofs: [
      {
        id: 'product-rule', name: 'Product rule', formula: ['(uv)′ = u′v + uv′'], where: 'u and v are functions of x that have derivatives', pic: 'product', page: 'power-rule',
        idea: 'Draw the product as the area of a rectangle whose sides are both growing. How fast does the area grow?',
        steps: [
          ['Draw a rectangle that is u wide and v tall, so its area is uv. Now let x change by a small amount h. The width grows by Δu and the height grows by Δv.', 'new area = (u + Δu)(v + Δv)'],
          ['The drawing shows the new area in four parts: the old rectangle, a strip on the side, a strip on top, and a small corner.', '(u + Δu)(v + Δv) = uv + ‹aΔu × v› + ‹bu × Δv› + ‹hΔu × Δv›'],
          ['Subtract the old area to get the change.', 'Δ(uv) = ‹aΔu × v› + ‹bu × Δv› + ‹hΔu × Δv›'],
          ['Divide by h to get a rate of change.', '{Δ(uv)|h} = ‹a{Δu|h} × v› + ‹bu × {Δv|h}› + ‹h{Δu|h} × Δv›'],
          ['Let h → 0. The fractions turn into derivatives.', '{Δu|h} → u′ and {Δv|h} → v′'],
          ['The corner is different. It still has a Δv that isn’t divided by h. A function with a derivative is continuous, so Δv goes to 0, and the corner goes with it.', '‹h{Δu|h} × Δv› → u′ × 0 = 0'],
          ['Only the two strips are left.', '(uv)′ = ‹au′v› + ‹buv′›'],
        ],
        example: [
          ['Test it on x² × x³, which is x⁵. The power rule says 5x⁴.', '(x²)′ × x³ + x² × (x³)′ = 2x × x³ + x² × 3x² = 2x⁴ + 3x⁴ = 5x⁴'],
        ],
        note: 'The product of the derivatives, u′v′, is wrong: here it would give 2x × 3x² = 6x³. The drawing assumes that u and v are growing, but the algebra works when they shrink too.',
      },
      {
        id: 'quotient-rule', name: 'Quotient rule', formula: ['⟨{u|v}⟩′ = {u′v − uv′|v²}'], where: 'v ≠ 0', page: 'power-rule',
        idea: 'We can already handle products. So rewrite the division as a multiplication, use the product rule, and solve for the derivative we want.',
        steps: [
          ['Give the quotient a name, and multiply both sides by v.', 'q = {u|v}', 'u = qv'],
          ['Take the derivative of both sides, with the product rule on the right.', 'u′ = q′v + qv′'],
          ['We want q′. Subtract qv′ from both sides, then divide by v.', 'q′v = u′ − qv′', 'q′ = {u′ − qv′|v}'],
          ['Replace q by u over v.', 'q′ = {u′ − {u|v}v′|v}'],
          ['There is a fraction inside a fraction. Multiply the top and the bottom by v to clear it.', 'q′ = {⟨u′ − {u|v}v′⟩ × v|v × v}'],
          ['That gives the rule.', 'q′ = {u′v − uv′|v²}'],
        ],
        example: [
          ['Test it on x⁵ over x², which is x³. The power rule says 3x².', '{5x⁴ × x² − x⁵ × 2x|(x²)²} = {5x⁶ − 2x⁶|x⁴} = {3x⁶|x⁴} = 3x²'],
        ],
        note: 'The order on the top matters, because of the minus sign: the derivative of the top comes first. These steps assume that q has a derivative. It does, whenever u and v do and v isn’t 0.',
      },
      {
        id: 'chain-rule', name: 'Chain rule', formula: ['{dy|dx} = {dy|du} × {du|dx}', '[f(g(x))]′ = f′(g(x)) × g′(x)'], page: 'power-rule',
        idea: 'Think of gears. If y turns 3 times as fast as u, and u turns 2 times as fast as x, then y turns 6 times as fast as x. Rates in a chain multiply.',
        steps: [
          ['Split the function into two stages: x goes into g and gives u, and then u goes into f and gives y.', 'u = g(x), y = f(u)'],
          ['Change x by a small amount Δx. That changes u by Δu, and that changes y by Δy.', 'Δx → Δu → Δy'],
          ['Write the rate of change of y compared with x, and put Δu in the middle. We multiply and divide by the same number, so the value stays the same.', '{Δy|Δx} = {Δy|Δu} × {Δu|Δx}'],
          ['Let Δx → 0. The last fraction becomes the derivative of u.', '{Δu|Δx} → {du|dx} = g′(x)'],
          ['Because g is continuous, Δu goes to 0 too. So the first fraction also becomes a derivative, taken at the point u.', '{Δy|Δu} → {dy|du} = f′(u)'],
          ['Put the two together.', '{dy|dx} = {dy|du} × {du|dx}'],
          ['In function notation, u is g(x). So the outside derivative is taken at the inside function.', '[f(g(x))]′ = f′(g(x)) × g′(x)'],
        ],
        example: [
          ['y = (x² + 1)³ has the inside u = x² + 1 and the outside u³.', 'y′ = 3(x² + 1)² × 2x = 6x(x² + 1)²'],
          ['Check at x = 1 with a small change. The rule gives 6 × 1 × 2² = 24.', '{(1.0001² + 1)³ − 2³|0.0001} ≈ 24.00'],
        ],
        note: 'One step needs care: we divided by Δu, so it can’t be 0. If g is constant, both sides of the rule are 0 and there is nothing to worry about. For the other functions in this course, Δu isn’t 0 when Δx is small enough. A university course fills this gap for every possible function.',
      },
    ],
  },
  {
    unit: 'Derivatives of special functions',
    proofs: [
      {
        id: 'sine-limit', name: 'The limit behind sine', formula: ['lim_{h→0} {sin h|h} = 1'], where: 'h in radians', pic: 'sinelimit', page: 'first-principles',
        idea: 'We can’t put h = 0, because that gives 0 over 0. So trap the fraction between two others that both go to 1.',
        steps: [
          ['Draw a small positive angle h in a circle of radius 1. Look at three shapes: a small triangle inside the sector, the sector itself, and a large right triangle around it. Each one fits inside the next.', '‹asmall triangle› < ‹bsector› < ‹clarge triangle›'],
          ['The small triangle has base 1 (the radius), and its height is sin h.', '‹asmall triangle = {sin h|2}›'],
          ['The area of a sector is r²θ over 2. Here the radius is 1 and the angle is h. This is where radians are needed.', '‹bsector = {h|2}›'],
          ['The large triangle also has base 1. Its height is opposite over adjacent times 1, so it is tan h.', '‹clarge triangle = {tan h|2}›'],
          ['Put the areas in order, and multiply everything by 2.', 'sin h < h < tan h'],
          ['Divide by sin h, which is positive. On the right, tan h over sin h is 1 over cos h.', '1 < {h|sin h} < {1|cos h}'],
          ['Turn each fraction upside down. For positive numbers this reverses the order: a bigger denominator makes a smaller number.', 'cos h < {sin h|h} < 1'],
          ['Let h → 0. On the left, cos h goes to 1. On the right, 1 stays 1. The fraction is squeezed between them, so it has to go to 1 as well.', '{sin h|h} → 1'],
          ['For a negative angle, both the top and the bottom change sign, so the fraction is the same. The limit is 1 from both sides.', '{sin (−h)|−h} = {−sin h|−h} = {sin h|h}'],
        ],
        example: [
          ['Try small angles, with the calculator in radians.', '{sin(0.5)|0.5} ≈ 0.9589', '{sin(0.1)|0.1} ≈ 0.9983', '{sin(0.01)|0.01} ≈ 0.99998'],
        ],
        note: 'In degrees the limit would be π over 180, about 0.017, and every derivative in trig would carry that number along. That is why calculus uses radians.',
      },
      {
        id: 'sine-derivative', name: 'Derivatives of sine and cosine', formula: ['(sin x)′ = cos x', '(cos x)′ = −sin x'], where: 'x in radians', page: 'first-principles',
        idea: 'Use the definition, and open sin (x + h) with the compound angle formula. Two small limits are left, and one of them you know already.',
        steps: [
          ['Start from the definition.', '(sin x)′ = lim_{h→0} {sin (x + h) − sin x|h}'],
          ['Open the first term with the compound angle formula.', '= lim_{h→0} {sin x cos h + cos x sin h − sin x|h}'],
          ['Put the two terms with sin x together and factor. Then split the fraction.', '= lim_{h→0} ⟨sin x × {cos h − 1|h} + cos x × {sin h|h}⟩'],
          ['The second small fraction goes to 1. That was the limit behind sine.', '{sin h|h} → 1'],
          ['For the first one, multiply the top and the bottom by cos h + 1. This makes a difference of squares.', '{cos h − 1|h} = {cos² h − 1|h(cos h + 1)}'],
          ['Since sin² h + cos² h = 1, the top is −sin² h. Split it into two parts.', '= {−sin² h|h(cos h + 1)} = −{sin h|h} × {sin h|cos h + 1}'],
          ['As h → 0, the first part goes to 1 and the second part goes to 0 over 2.', '{cos h − 1|h} → −1 × {0|2} = 0'],
          ['Put both limits back.', '(sin x)′ = sin x × 0 + cos x × 1 = cos x'],
          ['For cosine, use the cofunction identities and the chain rule. The derivative of the inside is −1.', '(cos x)′ = ⟨sin ⟨{π|2} − x⟩⟩′ = cos ⟨{π|2} − x⟩ × (−1) = −sin x'],
        ],
        example: [
          ['Look at the graph of sine. At x = 0 it climbs with slope 1, and at the top, x = π over 2, it is flat. Cosine has these same values.', 'cos(0) = 1', 'cos({π|2}) = 0'],
          ['Check the slope of sine at x = 1 with a small h.', '{sin(1.0001) − sin(1)|0.0001} ≈ 0.5403', 'cos(1) ≈ 0.5403'],
        ],
        note: 'Why the minus sign for cosine? Right after x = 0, cosine goes down while sine is positive. So the slope has to be the opposite of sine.',
      },
      {
        id: 'tangent-derivative', name: 'Derivative of tangent', formula: ['(tan x)′ = sec² x'], where: 'x in radians, cos x ≠ 0', page: 'power-rule',
        idea: 'Tangent is sine over cosine, and we have both of their derivatives. So this is a job for the quotient rule.',
        steps: [
          ['Write tangent as a quotient, with u = sin x and v = cos x.', '(tan x)′ = ⟨{sin x|cos x}⟩′'],
          ['The derivatives of the two parts are:', 'u′ = cos x', 'v′ = −sin x'],
          ['Use the quotient rule.', '= {u′v − uv′|v²} = {cos x × cos x − sin x × (−sin x)|cos² x}'],
          ['Subtracting a negative is adding.', '= {cos² x + sin² x|cos² x}'],
          ['The top is 1, by the Pythagorean identity.', '= {1|cos² x}'],
          ['One over cosine is secant.', '(tan x)′ = sec² x'],
        ],
        example: [
          ['At x = 0 the slope of tangent should be 1, the same as for sine.', '{1|cos(0)²} = 1', '{tan(0.001) − tan(0)|0.001} ≈ 1.000'],
        ],
        note: 'A square is never negative, so the slope of tangent is always positive. That matches the graph: each branch climbs all the way.',
      },
      {
        id: 'exponential-derivative', name: 'Derivatives of exponential functions', formula: ['(e^{x})′ = e^{x}', '(b^{x})′ = b^{x} ln b'], where: 'b > 0', page: 'number-e',
        idea: 'An exponential function grows in proportion to its own height. Find the proportion, and look for the base that makes it exactly 1.',
        steps: [
          ['Use the definition with f(x) = b^{x}.', '(b^{x})′ = lim_{h→0} {b^{x + h} − b^{x}|h}'],
          ['By the product law, b^{x + h} = b^{x} × b^{h}. So b^{x} is in both terms on the top. Factor it out.', '= lim_{h→0} b^{x} × {b^{h} − 1|h}'],
          ['b^{x} doesn’t depend on h, so it waits outside. The fraction that is left has no x in it. Its limit is some fixed number that depends only on the base.', '(b^{x})′ = b^{x} × lim_{h→0} {b^{h} − 1|h}'],
          ['Put x = 0, where b⁰ = 1, and you see what this number is: the slope of the graph at x = 0. So the slope at any x is the height there times the slope at 0.', '(slope at x) = (height at x) × (slope at 0)'],
          ['For b = 2 the slope at 0 is about 0.69, and for b = 3 it is about 1.10. In between there is a base where it is exactly 1. This is a definition of the number e.', 'lim_{h→0} {e^{h} − 1|h} = 1, with e ≈ 2.718'],
          ['So for base e, the slope is equal to the height, everywhere.', '(e^{x})′ = e^{x} × 1 = e^{x}'],
          ['For any other base, write b as a power of e. By the meaning of ln, b = e^{ln b}.', 'b^{x} = (e^{ln b})^{x} = e^{x ln b}'],
          ['Use the chain rule. The inside is x times the constant ln b, so its derivative is ln b.', '(b^{x})′ = e^{x ln b} × ln b = b^{x} ln b'],
        ],
        example: [
          ['For b = 2 the slope at 0 should be ln 2.', '{2^{0.0001} − 1|0.0001} ≈ 0.6932', 'ln 2 ≈ 0.6931'],
        ],
        note: 'We took for granted that the limit exists, and that some base makes it 1. The graphs make both believable. A full proof belongs to a university course.',
      },
      {
        id: 'ln-derivative', name: 'Derivative of ln x', formula: ['(ln x)′ = {1|x}'], where: 'x > 0', page: 'number-e',
        idea: 'ln undoes e^{x}. We know the derivative of e^{x}, so rewrite the equation without ln.',
        steps: [
          ['Give the function a name, and write it as a power of e. This is the meaning of ln.', 'y = ln x', 'e^{y} = x'],
          ['Take the derivative of both sides with respect to x. On the right, the derivative of x is 1.', '(e^{y})′ = 1'],
          ['On the left, y depends on x. So use the chain rule: the outside gives e^{y}, and the inside gives y′.', 'e^{y} × y′ = 1'],
          ['Divide by e^{y}, which is never 0.', 'y′ = {1|e^{y}}'],
          ['We started with e^{y} = x, so replace it.', '(ln x)′ = {1|x}'],
          ['The graphs show it too. The graph of ln x is the graph of e^{x} reflected in the line y = x. A reflection swaps rise and run, so each slope turns into its reciprocal. At the height x, the slope of e^{x} is x, and the reciprocal is 1 over x.'],
        ],
        example: [
          ['At x = 5 the slope should be 0.2.', '{ln 5.001 − ln 5|0.001} ≈ 0.2000'],
        ],
        note: 'This rule fills a gap. The power rule never gives 1 over x as a derivative, because that would need the power x⁰, and its derivative is 0.',
      },
    ],
  },
  {
    unit: 'Using derivatives',
    proofs: [
      {
        id: 'second-derivative-test', name: 'Second derivative test', formula: ['f′(c) = 0 and f″(c) < 0: local maximum', 'f′(c) = 0 and f″(c) > 0: local minimum'], pic: 'hill', page: 'curve-sketching',
        idea: 'f″ tells you how the slope is changing. If the slope is 0 and going down, you were climbing a moment ago and are about to descend: you are at the top.',
        steps: [
          ['f′ is the slope of f. So f″, the derivative of f′, tells you whether the slope is increasing or decreasing.'],
          ['Suppose f′(c) = 0 and f″(c) < 0. Then the slope is decreasing as it passes through 0.'],
          ['Something that decreases through 0 is positive before and negative after.', 'before c: f′ > 0', 'after c: f′ < 0'],
          ['So the graph rises until c and falls after it. That is a local maximum.', '↗ then ↘'],
          ['Now suppose f′(c) = 0 and f″(c) > 0. The slope is increasing through 0, so it is negative before c and positive after it.', 'before c: f′ < 0', 'after c: f′ > 0'],
          ['The graph falls and then rises. That is a local minimum.', '↘ then ↗'],
        ],
        example: [
          ['f(x) = x³ − 3x has f′(x) = 3x² − 3 and f″(x) = 6x. The slope is 0 at x = 1 and x = −1.', 'f″(1) = 6, which is positive: local minimum', 'f″(−1) = −6, which is negative: local maximum'],
        ],
        note: 'If f″(c) = 0, the test says nothing. At x = 0, both x³ and x⁴ have f′ = 0 and f″ = 0, but only x⁴ has a minimum there. In that case, check the sign of f′ on both sides.',
      },
    ],
  },
  {
    unit: 'Vectors',
    proofs: [
      {
        id: 'components', name: 'Components and resultant', formula: [`${u} = [|${u}| cos θ, |${u}| sin θ]`, `|${u} + ${v}|² = |${u}|² + |${v}|² + 2|${u}||${v}| cos θ`], where: 'in the second formula, θ is the angle between the vectors, tail to tail', pic: 'tiptail', page: 'vectors',
        idea: 'To add vectors you can split them into parts across and up, or you can draw a triangle. The first way uses sine and cosine, and the second one uses the cosine law.',
        steps: [
          ['Components. Draw the vector from the origin, at an angle θ from the positive x-axis. It is the hypotenuse of a right triangle with legs x and y.', `cos θ = {x|${len(u)}}`, `sin θ = {y|${len(u)}}`],
          ['Multiply by the length to get each leg.', `x = |${u}| cos θ`, `y = |${u}| sin θ`],
          [`Resultant. To add ${v} to ${u}, move ${v} so that its tail is at the tip of ${u}. The sum goes from the start of ${u} to the end of ${v}, and the three vectors make a triangle.`],
          [`We know the angle θ between the vectors when they start at the same point. In the triangle, the angle at the tip of ${u} is different: it is the angle beside θ on a straight line.`, 'angle in the triangle = 180° − θ'],
          ['Use the cosine law for the side across from this angle.', `|${u} + ${v}|² = |${u}|² + |${v}|² − 2|${u}||${v}| cos (180° − θ)`],
          ['The cosine of 180° − θ is −cos θ, so the minus sign turns into a plus.', `|${u} + ${v}|² = |${u}|² + |${v}|² + 2|${u}||${v}| cos θ`],
        ],
        example: [
          ['Forces of 3 N and 5 N pull with an angle of 60° between them.', '√(3² + 5² + 2 × 3 × 5 × cos 60°) = √49 = 7'],
          ['The resultant is 7 N. That is less than 3 + 5, because they don’t pull in the same direction.'],
        ],
        note: `Check the ends. At θ = 0° the lengths add. At θ = 180° they subtract. At 90° you get the Pythagorean theorem.`,
      },
      {
        id: 'projection', name: 'Projection', formula: [`scalar: {${u} · ${v}|${len(v)}}`, `vector: ⟨{${u} · ${v}|${v} · ${v}}⟩${v}`], where: `${u} projected onto ${v}`, pic: 'projection', page: 'vectors',
        idea: `Shine a light straight down onto ${v}. The projection is the shadow of ${u}. First find how long the shadow is, then give it a direction.`,
        steps: [
          [`Drop a perpendicular from the tip of ${u} onto the line of ${v}. This makes a right triangle. Its hypotenuse is ${u}, and the shadow is the side beside the angle θ.`, `cos θ = {shadow|${len(u)}}`],
          ['Multiply by the length.', `shadow = |${u}| cos θ`],
          [`We would like to find this without knowing θ. The dot product has |${u}| cos θ in it, together with |${v}|. So multiply and divide by |${v}|.`, `shadow = {${len(u)}${len(v)} cos θ|${len(v)}} = {${u} · ${v}|${len(v)}}`],
          [`That is the scalar projection. To make it a vector, we need the direction of ${v} with length 1. Divide ${v} by its own length.`, `unit vector = {1|${len(v)}}${v}`],
          ['Multiply the length of the shadow by this direction.', `vector projection = {${u} · ${v}|${len(v)}} × {1|${len(v)}}${v}`],
          [`Combine the denominators. |${v}|² is the same as ${v} · ${v}, because the angle between ${v} and itself is 0° and cos 0° = 1.`, `vector projection = ⟨{${u} · ${v}|${v} · ${v}}⟩${v}`],
        ],
        example: [
          [`Project ${u} = [3, 4] onto ${v} = [5, 0]. This vector lies along the x-axis, so the shadow should be 3 long.`, '{3 × 5 + 4 × 0|5} = 3'],
          ['The vector projection is {15|25} of [5, 0], which is [3, 0].'],
        ],
        note: `If θ is more than 90°, the scalar projection is negative: the shadow falls on the other side, pointing against ${v}.`,
      },
      {
        id: 'cross-product', name: 'Cross product', formula: [`${u} × ${v} = [u₂v₃ − u₃v₂, u₃v₁ − u₁v₃, u₁v₂ − u₂v₁]`], where: `a vector perpendicular to both ${u} and ${v}`, page: 'vectors',
        idea: 'Where does this strange pattern come from? Ask for a vector that is perpendicular to both, write that as two equations, and solve them.',
        steps: [
          [`We are looking for ${w} = [x, y, z], perpendicular to ${u} and to ${v}. Perpendicular means that the dot product is 0.`, 'u₁x + u₂y + u₃z = 0', 'v₁x + v₂y + v₃z = 0'],
          [`There are two equations and three unknowns, so there are many answers. That makes sense: if ${w} works, then so does any multiple of it. We need only one.`],
          ['Eliminate z. Multiply the first equation by v₃ and the second one by u₃, then subtract.', '(u₁v₃ − u₃v₁)x + (u₂v₃ − u₃v₂)y = 0'],
          ['Move the y-term to the other side.', '(u₂v₃ − u₃v₂)y = (u₃v₁ − u₁v₃)x'],
          ['An easy way to make the two sides equal is to let each variable be the other one’s bracket.', 'x = u₂v₃ − u₃v₂', 'y = u₃v₁ − u₁v₃'],
          ['Put these into the first equation to find z. The terms with u₁u₂v₃ cancel, and u₃ divides out.', 'u₃z = −u₁(u₂v₃ − u₃v₂) − u₂(u₃v₁ − u₁v₃) = u₃(u₁v₂ − u₂v₁)', 'z = u₁v₂ − u₂v₁'],
          ['We divided by u₃, which could be 0. So check the answer directly with a dot product. Every product appears twice, once with + and once with −.', 'u₁(u₂v₃ − u₃v₂) + u₂(u₃v₁ − u₁v₃) + u₃(u₁v₂ − u₂v₁)', '= u₁u₂v₃ − u₁u₃v₂ + u₂u₃v₁ − u₁u₂v₃ + u₁u₃v₂ − u₂u₃v₁ = 0'],
          [`So it is always perpendicular to ${u}. The same check with the v’s in front shows that it is perpendicular to ${v}.`],
        ],
        example: [
          [`${u} = [1, 2, 3] and ${v} = [4, 5, 6]. The components of the cross product are:`, '2 × 6 − 3 × 5 = −3', '3 × 4 − 1 × 6 = 6', '1 × 5 − 2 × 4 = −3'],
          ['Check that [−3, 6, −3] is perpendicular to both.', '1 × (−3) + 2 × 6 + 3 × (−3) = 0', '4 × (−3) + 5 × 6 + 6 × (−3) = 0'],
        ],
        note: `The order matters. ${v} × ${u} points the opposite way, because every difference changes its sign. If the vectors are parallel, the cross product is the zero vector.`,
      },
      {
        id: 'cross-area', name: 'Length of the cross product, and volume', formula: [`|${u} × ${v}| = |${u}||${v}| sin θ`, `V = |${a} · (${b} × ${c})|`], where: 'the area of a parallelogram, and the volume of a slanted box', pic: 'crossarea', page: 'vectors',
        idea: 'The dot product has a cosine in it, so squares and sin² θ + cos² θ = 1 should bring out a sine. Then see what the sine means in the parallelogram.',
        steps: [
          ['Start by comparing two products: the squared lengths multiplied together, and the square of the dot product. Multiply out the first one. It has nine terms.', `|${u}|²|${v}|² = (u₁² + u₂² + u₃²)(v₁² + v₂² + v₃²)`],
          ['Now the square of the dot product. It has three squares and three double terms.', `(${u} · ${v})² = u₁²v₁² + u₂²v₂² + u₃²v₃² + 2u₁v₁u₂v₂ + 2u₁v₁u₃v₃ + 2u₂v₂u₃v₃`],
          ['Subtract. The terms u₁²v₁², u₂²v₂² and u₃²v₃² cancel. Group the six that are left with the double terms.', '(u₂²v₃² − 2u₂v₂u₃v₃ + u₃²v₂²) + (u₃²v₁² − 2u₁v₁u₃v₃ + u₁²v₃²) + (u₁²v₂² − 2u₁v₁u₂v₂ + u₂²v₁²)'],
          ['Each group is a perfect square, and those are the three components of the cross product.', '= (u₂v₃ − u₃v₂)² + (u₃v₁ − u₁v₃)² + (u₁v₂ − u₂v₁)²', `|${u}|²|${v}|² − (${u} · ${v})² = |${u} × ${v}|²`],
          ['Replace the dot product by lengths and the angle, and factor.', `|${u} × ${v}|² = |${u}|²|${v}|² − |${u}|²|${v}|² cos² θ = |${u}|²|${v}|²(1 − cos² θ)`],
          ['The bracket is sin² θ. Take the square root. Between 0° and 180°, sine isn’t negative.', `|${u} × ${v}| = |${u}||${v}| sin θ`],
          [`In the parallelogram, the base is |${u}| and the height is |${v}| sin θ. So this is its area.`, `area = base × height = |${u} × ${v}|`],
          [`Volume. Take a slanted box with edges ${a}, ${b} and ${c}. Its base is the parallelogram on ${b} and ${c}. The vector ${b} × ${c} is perpendicular to this base.`, `base area = |${b} × ${c}|`],
          [`The height is measured along that perpendicular direction. So it is the length of the projection of ${a} onto it.`, `height = {∣${a} · (${b} × ${c})∣|∣${b} × ${c}∣}`],
          ['Multiply base by height. The base area cancels.', `V = |${a} · (${b} × ${c})|`],
        ],
        example: [
          [`Take ${u} = [3, 0, 0] and ${v} = [2, 4, 0]. On the floor this is a parallelogram with base 3 and height 4. The cross product is [0, 0, 12].`, '3 × 4 − 0 × 2 = 12'],
        ],
        note: 'Half of the parallelogram is a triangle, so the area of a triangle with these two sides is half the length of the cross product. If the volume is 0, the three vectors lie in one plane.',
      },
    ],
  },
  {
    unit: 'Lines and planes',
    proofs: [
      {
        id: 'point-plane', name: 'Distance from a point to a plane', formula: ['d = {∣Ax₁ + By₁ + Cz₁ + D∣|√(A² + B² + C²)}'], where: 'P is (x₁, y₁, z₁)', pic: 'pointplane', page: 'lines-planes',
        idea: 'The shortest way to the plane is straight along the normal. So take any arrow from the plane to the point, and find its shadow on the normal.',
        steps: [
          ['The shortest path from P meets the plane at 90°. Any other path would be the hypotenuse of a right triangle that has this one as a leg, so it is longer.'],
          ['Choose any point Q(x₀, y₀, z₀) on the plane, and draw the arrow from Q to P. The distance we want is the length of its shadow on the normal: a scalar projection. The bars make it positive, whichever side P is on.', `d = {∣${n} · ${QP}∣|${len(n)}}`],
          ['Write out the dot product on the top.', `${n} · ${QP} = A(x₁ − x₀) + B(y₁ − y₀) + C(z₁ − z₀)`],
          ['Expand, and collect the parts that come from Q.', '= Ax₁ + By₁ + Cz₁ − (Ax₀ + By₀ + Cz₀)'],
          ['Q is on the plane, so its coordinates fit the equation of the plane.', 'Ax₀ + By₀ + Cz₀ + D = 0, so Ax₀ + By₀ + Cz₀ = −D'],
          ['Replace the bracket. The point Q disappears, which is why any Q was fine.', `${n} · ${QP} = Ax₁ + By₁ + Cz₁ + D`],
          ['Divide by the length of the normal.', 'd = {∣Ax₁ + By₁ + Cz₁ + D∣|√(A² + B² + C²)}'],
        ],
        example: [
          ['How far is (1, 2, 3) from the plane 2x + 2y + z + 3 = 0?', '{2 × 1 + 2 × 2 + 3 + 3|√(2² + 2² + 1²)} = {12|3} = 4'],
        ],
        note: 'The top is what you get when you put the point into the equation of the plane. If it is 0, the point is on the plane. In 2-D the same proof gives the distance from a point to a line, ∣Ax₁ + By₁ + C∣ over √(A² + B²).',
      },
      {
        id: 'point-line', name: 'Distance from a point to a line, and between skew lines', formula: [`point to line: {∣${QP} × ${d}∣|${len(d)}}`, `skew lines: {∣${PQ} · ${n}∣|${len(n)}}, with ${n} = ${d}₁ × ${d}₂`], where: 'skew lines are lines in 3-D that aren’t parallel and never meet', page: 'lines-planes',
        idea: 'For a point and a line, use the area of a parallelogram: if you know the area and the base, you know the height. For two skew lines, use a projection.',
        steps: [
          [`Point to line. Choose any point Q on the line, and draw the arrow from Q to P. Make a parallelogram with this arrow and the direction vector ${d}.`],
          ['The length of a cross product is the area of the parallelogram.', `area = |${QP} × ${d}|`],
          [`The area is also base times height. Use ${d} as the base. It lies along the line, so the height goes straight from the line to P. That is the distance we want.`, `area = |${d}| × distance`],
          ['Set the two equal and divide by the base.', `distance = {∣${QP} × ${d}∣|${len(d)}}`],
          ['Skew lines. The shortest segment between the two lines has to be perpendicular to both of them. If it weren’t, you could slide one end along its line and make the segment shorter.'],
          ['The cross product of the two directions is perpendicular to both.', `${n} = ${d}₁ × ${d}₂`],
          [`Choose any point P on the first line and any point Q on the second. To go from P to Q you can go along the first line, then across the shortest segment, then along the second line. Only the middle part has any length in the direction of ${n}.`],
          [`So the shadow of ${PQ} on ${n} is exactly the shortest segment. Use a scalar projection, with bars to make it positive.`, `distance = {∣${PQ} · ${n}∣|${len(n)}}`],
        ],
        example: [
          ['Point to line: P(3, 4, 0) and the x-axis, with Q at the origin and direction [1, 0, 0]. The cross product is [0, 0, −4], so the distance is 4 over 1. This is right: P is 4 units away from the x-axis.'],
          ['Skew lines: the x-axis, and the line through (0, 0, 5) with direction [0, 1, 0]. The cross product of the directions is [0, 0, 1], and the arrow between the lines is [0, 0, 5].', '{0 × 0 + 0 × 0 + 5 × 1|1} = 5'],
        ],
        note: `If the two lines are parallel, ${n} is the zero vector and the second formula fails. Then take a point on one line and use the point to line formula.`,
      },
    ],
  },
]
