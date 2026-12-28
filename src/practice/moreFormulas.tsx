/* oxlint-disable react/only-export-components -- a lookup of formula cards */
import type { FormulaCard } from './formulas'
import { tx } from './kit'

/** Formula cards for the newer question types, written in the short notation of kit.tsx ({a|b} is a stacked fraction). */
const card = (formulas: string[], vars: [string, string][], slug?: string, title?: string): FormulaCard => ({
  formulas: formulas.map((f) => tx(f)), vars: vars.map(([a, b]) => [tx(a), tx(b)]), ...(slug && title ? { learn: { slug, title } } : {}), notProved: true,
})
const u = 'u\u20D7', v = 'v\u20D7', n = 'n\u20D7', r = 'r\u20D7', d = 'd\u20D7', F = 'F\u20D7', PQ = 'PQ\u20D7'

const cosineLaw = card(['c² = a² + b² − 2ab cos C', 'cos C = {a² + b² − c²|2ab}', '{a|sin A} = {b|sin B}'], [['C', 'the angle opposite side c'], ['a, b, c', 'the sides, each opposite the angle with the same letter']], 'sine-cosine-law', 'Sine & cosine law')
const rightTri = card(['sin θ = {opposite|hypotenuse}', 'cos θ = {adjacent|hypotenuse}', 'tan θ = {opposite|adjacent}'], [['θ', 'the angle of elevation (up from the horizontal) or depression (down from the horizontal)'], ['hypotenuse', 'the longest side, across from the right angle']], 'trig-ratios', 'Trig ratios')
const parabola = card(['y = a(x − h)² + k', 'y = a(x − r)(x − s)', 'axis of symmetry: x = {r + s|2}'], [['(h, k)', 'the vertex'], ['r, s', 'the zeros'], ['a', 'opens up when positive, down when negative; stretches when its size is more than 1']], 'completing-square', 'Completing the square')
const zeroProduct = card(['AB = 0 means A = 0 or B = 0'], [['A, B', 'the factors: write the equation as “something = 0” first']], 'algebra-tiles', 'Expanding & factoring')
const line10 = card(['y = mx + b', 'm = {y₂ − y₁|x₂ − x₁}', 'Ax + By + C = 0', 'perpendicular: m₁ × m₂ = −1'], [['m', 'the slope; parallel lines have equal slopes'], ['b', 'the y-intercept'], ['A, B, C', 'whole numbers, with A positive']], 'slope', 'Slope')
const centres = card(['midpoint = ⟨{x₁ + x₂|2}, {y₁ + y₂|2}⟩', 'm = {y₂ − y₁|x₂ − x₁}', 'perpendicular: m₁ × m₂ = −1'], [['median', 'joins a vertex to the midpoint of the opposite side'], ['right bisector', 'crosses a side at its midpoint, at 90°']], 'slope', 'Slope')
const sinRad = card(['y = a sin [k(x − d)] + c', 'period = {2π|k}'], [['a', 'its size is the amplitude: {max − min|2}'], ['k', 'k = {2π|period}'], ['d', 'the phase shift: right when positive'], ['c', 'the axis: {max + min|2}']], 'sinusoidal', 'Sinusoidal functions')
const rational = card(['f(x) = {ax + b|cx + d}', 'vertical asymptote: x = −{d|c}', 'horizontal asymptote: y = {a|c}', 'x-intercept: −{b|a}'], [['numerator = 0', 'gives the x-intercept'], ['denominator = 0', 'gives the vertical asymptote']], 'rational-functions', 'Rational functions')
const signs = card(['sign chart: f(x) can change sign only at a zero or a vertical asymptote'], [['zero of even order', 'the sign stays the same there'], ['zero of odd order', 'the sign changes there']], 'polynomials', 'Polynomials')
const planes = card([`Ax + By + Cz + D = 0, with ${n} = [A, B, C]`, `${n} = ${u} × ${v}`, `${r} = P₀ + s${u} + t${v}`], [[n, 'the normal: perpendicular to the plane'], [`${u}, ${v}`, 'two directions in the plane, not parallel'], ['P₀', 'a point on the plane']], 'lines-planes', 'Lines and planes in 3-D')
const meet = card([`line: ${r} = P₀ + t${d}`, 'plane: Ax + By + Cz + D = 0', `parallel to a plane: ${n} · ${d} = 0`], [[d, 'the direction of the line'], [n, 'the normal [A, B, C] of the plane'], ['t', 'solve for it by substituting the line into the other equation']], 'lines-planes', 'Lines and planes in 3-D')
const binomial = card(['P(X = k) = _{n}C_{k} p^{k}(1 − p)^{n − k}', 'P(at least 1) = 1 − P(0)'], [['n', 'the number of trials'], ['p', 'the chance of success on each trial'], ['k', 'the number of successes']], 'binomial-distribution', 'Binomial distribution')
const powers9 = card(['a^{m} × a^{n} = a^{m + n}', '{a^{m}|a^{n}} = a^{m − n}', '(a^{m})^{n} = a^{mn}', '(ab)^{n} = a^{n}b^{n}'], [['a, b', 'the bases: the first two laws need the same base'], ['m, n', 'the exponents']], 'exponential', 'Exponent laws')
const expand9 = card(['a(b + c) = ab + ac', '−(b + c) = −b − c'], [['a', 'multiplies every term inside the bracket'], ['like terms', 'have the same variables with the same exponents: add their coefficients']], 'algebra-tiles', 'Algebra tiles')
const solve9 = card(['do the same thing to both sides', '{a|b} = {c|d} means ad = bc'], [['brackets and fractions', 'clear them first, then collect like terms']])
const slope9 = card(['m = {rise|run} = {y₂ − y₁|x₂ − x₁}', 'rate of change = {change in y|change in x}'], [['m', 'the slope: how much y changes when x goes up by 1'], ['units', 'the units of y for each unit of x, like km/h']], 'slope', 'Slope')
const line9 = card(['y = mx + b', 'm = {y₂ − y₁|x₂ − x₁}', 'Ax + By + C = 0', 'parallel: m₁ = m₂', 'perpendicular: m₁ × m₂ = −1'], [['m', 'the slope'], ['b', 'the y-intercept: the value of y when x = 0'], ['x-intercept', 'the value of x when y = 0']], 'slope', 'Slope')
const vary9 = card(['direct variation: y = mx', 'partial variation: y = mx + b'], [['m', 'the constant of variation, or rate'], ['b', 'the fixed part: the value of y when x = 0']], 'slope', 'Slope')
const angles9 = card(['angles in a triangle: 180°', 'exterior angle = sum of the two far interior angles', 'exterior angles of any polygon: 360°', 'interior angles of a polygon: 180°(n − 2)'], [['n', 'the number of sides'], ['parallel lines', 'F pattern: equal; Z pattern: equal; C pattern: add to 180°']], 'angle-sum', 'Triangle angle sum')
const solids9 = card(['V = (area of the base) × h', 'pyramid and cone: V = {(area of the base) × h|3}', 'cone: SA = πr² + πrs', 'sphere: V = {4πr³|3}', 'sphere: SA = 4πr²'], [['r', 'the radius'], ['h', 'the height, straight up'], ['s', 'the slant height: s² = r² + h²']], 'area-volume', 'Area & volume')
const best9 = card(['4 sides: a square, side = {P|4}', '3 sides: length = 2 × width', 'square-based prism: a cube, V = s³, SA = 6s²', 'cylinder: h = 2r, SA = 6πr², V = 2πr³'], [['P', 'the perimeter'], ['s', 'the side of the cube'], ['r, h', 'the radius and height of the best cylinder']], 'area-volume', 'Area & volume')

export const MORE_FORMULAS: Record<string, FormulaCard> = {
  // Grade 9, by lesson
  pow9: powers9, lawvar9: powers9, addpoly9: expand9, dist9: expand9, like9: expand9, eqmulti9: solve9, eqfrac9: solve9,
  direct9: vary9, partial9: vary9, connect9: vary9, slopeg9: slope9, rate9: slope9, fd9: slope9, dtg9: card(['speed = {change in distance|change in time}'], [['steeper', 'faster'], ['flat', 'stopped']], 'slope', 'Slope'),
  mb9: line9, stdform9: line9, inter9: line9, parperp9: line9, ptslope9: line9, twopts9: line9,
  lines9: angles9, tri9: angles9, quad9: angles9, pgon9: angles9,
  pythw9: card(['a² + b² = c²'], [['c', 'the hypotenuse, across from the right angle'], ['a, b', 'the legs']], 'pythagoras', 'Pythagoras'),
  comp9: card(['A = {bh|2}', 'A = πr²', 'C = 2πr = πd'], [['b, h', 'the base and height of a triangle'], ['r, d', 'the radius and diameter of a circle']], 'circle-area', 'Area of a circle'),
  prism9: solids9, cone9: solids9, sphere9: solids9, optsq9: best9, optsolid9: best9, optcan9: best9,
  // Grade 10
  sysapp2: card(['distance = speed × time', 'interest = amount × rate', 'amount of pure substance = percent × total'], [['two unknowns', 'write one equation for the totals and one for the values']], 'linear-systems', 'Linear systems'),
  lineeq2: line10, forms2: line10, bisect2: centres, median2: centres,
  ptline2: card(['d = √((x₂ − x₁)² + (y₂ − y₁)²)', 'perpendicular: m₁ × m₂ = −1'], [['d', 'the shortest distance, measured along the perpendicular from the point to the line']], 'pythagoras', 'Pythagoras'),
  verify2: card(['d = √((x₂ − x₁)² + (y₂ − y₁)²)', 'm = {y₂ − y₁|x₂ − x₁}', 'perpendicular: m₁ × m₂ = −1'], [['equal lengths', 'isosceles, rhombus, square'], ['equal slopes', 'parallel sides'], ['slopes that multiply to −1', 'a right angle']], 'slope', 'Slope'),
  facsolve2: zeroProduct, quadwp2: zeroProduct, above2: zeroProduct,
  pargraph2: parabola, pareq2: parabola, partrans2: parabola, zeros2: parabola, csqa2: parabola,
  secdiff2: card(['linear: equal first differences', 'quadratic: equal second differences', 'second difference = 2a'], [['a', 'the coefficient of x² in y = ax² + bx + c, when x goes up by 1']]),
  negexp2: card(['b⁰ = 1, b ≠ 0', 'b^{−n} = {1|b^{n}}', '⟨{a|b}⟩^{−n} = ⟨{b|a}⟩^{n}'], [['b', 'the base'], ['−n', 'a negative exponent means the reciprocal, not a negative number']], 'exponential', 'Exponent laws'),
  simapp2: card(['{a|d} = {b|e} = {c|f}'], [['a, b, c', 'the sides of one triangle'], ['d, e, f', 'the matching sides of the similar triangle']], 'trig-ratios', 'Trig ratios'),
  elev2: rightTri, twotri2: rightTri, cosang2: cosineLaw, lawwp2: cosineLaw,
  // MCR3U
  transeq: card(['y = a𝑓[k(x − d)] + c'], [['a', 'vertical stretch; negative reflects in the x-axis'], ['k', 'horizontal: a compression by {1|2} is k = 2; negative reflects in the y-axis'], ['d', 'right when positive'], ['c', 'up when positive']], 'transformations', 'Transformations'),
  quadzeros: card(['𝑓(x) = a(x − r)(x − s)'], [['r, s', 'the zeros'], ['a', 'found by substituting another point']], 'completing-square', 'Completing the square'),
  linqpts: card(['x = {−b ± √(b² − 4ac)|2a}'], [['set y = y', 'the line and the parabola have the same y-value where they meet']], 'quadratic-formula', 'The quadratic formula'),
  expeqn: card(['y = a(b)^{x} + c'], [['c', 'the horizontal asymptote is y = c'], ['a', 'the y-intercept minus c'], ['b', 'the growth factor: found from a second point']], 'exponential', 'Exponential growth'),
  finrate: card(['A = P⟨1 + {r|n}⟩^{nt}'], [['A', 'the amount at the end'], ['P', 'the principal'], ['r', 'the yearly interest rate, as a decimal'], ['n', 'the number of times interest is compounded per year'], ['t', 'the time in years']], 'compound-interest', 'Compound interest'),
  annpay: card(['FV = {R[(1 + i)^{n} − 1]|i}', 'PV = {R[1 − (1 + i)^{−n}]|i}'], [['R', 'the regular payment'], ['FV', 'the amount saved at the end'], ['PV', 'the amount borrowed today'], ['i', 'the rate for one period, as a decimal'], ['n', 'the number of payments']], 'annuities', 'Annuities'),
  // MHF4U
  findiff: card(['nth difference = a × n!'], [['n', 'the degree'], ['a', 'the leading coefficient'], ['n!', 'n × (n − 1) × … × 1']]),
  polydiv: card(['P(x) = D(x) × Q(x) + R'], [['D(x)', 'the divisor'], ['Q(x)', 'the quotient'], ['R', 'the remainder']], 'factor-theorem', 'Factor theorem'),
  findk: card(['remainder when dividing by x − a: P(a)', 'x − a is a factor when P(a) = 0'], [['a', 'the number that makes the divisor 0']], 'factor-theorem', 'Factor theorem'),
  polyfac: card(['x − a is a factor when P(a) = 0', 'a² − b² = (a + b)(a − b)'], [['a', 'try the factors of the constant term']], 'factor-theorem', 'Factor theorem'),
  polysolve: card(['AB = 0 means A = 0 or B = 0', 'x − a is a factor when P(a) = 0'], [['A, B', 'the factors']], 'factor-theorem', 'Factor theorem'),
  polygraph: card(['y = a(x − r)^{m}(x − s)^{n}'], [['r, s', 'the zeros'], ['m, n', 'the orders: odd crosses the axis, even touches it']], 'polynomials', 'Polynomials'),
  ineqfac: signs, ratineq: signs, ratfeat: rational, ratgraph: rational,
  reciquad: card(['f(x) = {k|(x − r)(x − s)}', 'vertical asymptotes: x = r and x = s', 'turning point at x = {r + s|2}'], [['horizontal asymptote', 'y = 0, because the denominator grows without end']], 'rational-functions', 'Rational functions'),
  rateq: card(['{a|b} = {c|d} means ad = bc'], [['b, d', 'can’t be 0: reject any answer that makes them 0']], 'rational-functions', 'Rational functions'),
  loggraph: card(['y = a log_{b}(x − d) + c'], [['x > d', 'the domain; the vertical asymptote is x = d'], ['a', 'vertical stretch and reflection'], ['c', 'up or down']], 'logarithms', 'Logarithms'),
  chbase: card(['log_{b} m = {log m|log b}'], [['b', 'the base'], ['m', 'the number']], 'logarithms', 'Logarithms'),
  expbases: card(['log M^{k} = k log M', 'b^{x + m} = b^{x} × b^{m}', 'b^{2x} = (b^{x})²'], [['u = b^{x}', 'turns the last kind into a quadratic; u is never negative']], 'logarithms', 'Logarithms'),
  radconv: card(['π radians = 180°'], [['degrees to radians', 'multiply by {π|180°}'], ['radians to degrees', 'multiply by {180°|π}']], 'radians', 'Radians'),
  arclen: card(['a = rθ', 'angular velocity = {angle turned|time}'], [['a', 'the arc length'], ['r', 'the radius'], ['θ', 'the central angle in radians'], ['1 revolution', '2π radians']], 'radians', 'Radians'),
  radsin: sinRad, radgraph: sinRad, radapp: sinRad,
  recgraph: card(['tan x = {sin x|cos x}', 'cot x = {cos x|sin x}', 'csc x = {1|sin x}', 'sec x = {1|cos x}'], [['denominator = 0', 'gives the vertical asymptotes'], ['period', 'π for tan and cot, 2π for csc and sec, divided by k']], 'unit-circle', 'Unit circle'),
  comprat: card(['(f ∘ g)(x) = f(g(x))', '(f ∘ f)(x) = f(f(x))'], [['f(g(x))', 'replace every x in f with all of g(x)'], ['f(f(x))', 'replace every x in f with all of f(x)']], 'composite-functions', 'Composite functions'),
  compapp: card(['P(n(t)): profit as a function of time'], [['n(t)', 'the inside function: time goes in, the number of items comes out'], ['P(n)', 'the outside function: the number of items goes in, the profit comes out']], 'composite-functions', 'Composite functions'),
  compinv: { ...card(['(f ∘ g)⁻¹(x) = g⁻¹(f⁻¹(x))', '(g ∘ f)⁻¹(x) = f⁻¹(g⁻¹(x))'], [['f⁻¹', 'undoes f: swap x and y, then solve for y'], ['the order', 'the function done last is undone first']], 'composite-functions', 'Composite functions'), notProved: false },
  compper: card(['periodic: h(x + p) = h(x) for every x'], [['p', 'the period: the shortest distance before the graph repeats'], ['cos^{3} x', 'means (cos x)³']], 'composite-functions', 'Composite functions'),
  compiter: card(['f²(x) = f(f(x))', 'f³(x) = f(f(f(x)))'], [['fⁿ(x)', 'f used n times in a row, not a power']], 'composite-functions', 'Composite functions'),
  rocctx: card(['average rate = {change in y|change in x}', 'instantaneous rate at a ≈ {f(a + h) − f(a − h)|2h}'], [['h', 'a small step on each side of a']], 'rates-of-change', 'Rates of change'),
  // MCV4U
  slopept12: card(['slope of the tangent at x = f′(x)'], [['f′(x) = m', 'solve this for x, then find y with f(x)']], 'power-rule', 'Power rule'),
  mixed12: card(['(uv)′ = u′v + uv′', '⟨{u|v}⟩′ = {u′v − uv′|v²}', '[f(g(x))]′ = f′(g(x)) g′(x)'], [['(e^{kx})′', 'ke^{kx}'], ['(sin kx)′', 'k cos kx'], ['(cos kx)′', '−k sin kx']], 'power-rule', 'Power rule'),
  fgraph12: card(['f′ > 0: f is increasing', 'f″ > 0: f is concave up'], [['f′ changes sign', 'a local maximum (+ to −) or minimum (− to +)'], ['f″ changes sign', 'a point of inflection']], 'curve-sketching', 'Curve sketching'),
  appderiv12: card(['(e^{kt})′ = ke^{kt}', '(b^{kt})′ = kb^{kt} ln b', '(cos kt)′ = −k sin kt'], [['f′(t)', 'how fast the quantity is changing at time t'], ['negative rate', 'the quantity is decreasing']], 'number-e', 'The number e'),
  optexp12: card(['set f′(x) = 0', '(e^{kx})′ = ke^{kx}', '⟨{1|x}⟩′ = −{1|x²}'], [['check', 'f′ changes from + to − at a maximum, from − to + at a minimum']], 'optimization', 'Optimization'),
  comp12: card([`${u} = [|${u}| cos θ, |${u}| sin θ]`, `|${u}| = √(x² + y²)`, 'tan θ = {y|x}', `unit vector = {1||${u}|}${u}`.replace(`||${u}|`, `|∣${u}∣`)], [['θ', 'the angle from the positive x-axis'], ['true bearing', 'clockwise from north, three digits'], ['quadrant bearing', 'from north or south, toward east or west']], 'vectors', 'Vectors'),
  result12: card([`|R\u20D7|² = |${u}|² + |${v}|² − 2|${u}||${v}| cos (180° − θ)`], [['θ', 'the angle between the vectors, tail to tail'], ['equilibrant', 'the same size as the resultant, in the opposite direction']], 'vectors', 'Vectors'),
  proj12: card([`scalar projection = {${u} · ${v}|∣${v}∣}`, `vector projection = ⟨{${u} · ${v}|${v} · ${v}}⟩${v}`], [[v, 'the vector you project onto']], 'vectors', 'Vectors'),
  work12: card([`W = ${F} · ${d} = |${F}||${d}| cos θ`, `|τ\u20D7| = |${r} × ${F}| = |${r}||${F}| sin θ`], [['W', 'work, in joules'], ['τ', 'torque, in newton-metres'], ['θ', 'the angle between the two vectors']], 'vectors', 'Vectors'),
  triple12: card([`V = |a\u20D7 · (b\u20D7 × c\u20D7)|`], [['V', 'the volume of the parallelepiped; 0 means the vectors are coplanar']], 'vectors', 'Vectors'),
  line2d12: card([`${r} = P₀ + t${d}`, `Ax + By + C = 0, with ${n} = [A, B]`, `${n} · ${d} = 0`, 'cos θ = {∣d\u20D7₁ · d\u20D7₂∣|∣d\u20D7₁∣∣d\u20D7₂∣}'], [[d, 'the direction'], [n, 'the normal'], ['θ', 'the acute angle between two lines']], 'lines-planes', 'Lines and planes in 3-D'),
  par12: card([`${r} = [x₀, y₀, z₀] + t[a, b, c]`, 'x = x₀ + at, y = y₀ + bt, z = z₀ + ct', '{x − x₀|a} = {y − y₀|b} = {z − z₀|c}'], [['(x₀, y₀, z₀)', 'a point on the line'], ['[a, b, c]', 'the direction'], ['t', 'any real number']], 'lines-planes', 'Lines and planes in 3-D'),
  plane3p12: planes, intll12: meet, intlp12: meet,
  intpp12: card([`direction of the line = ${n}₁ × ${n}₂`, `cos θ = {∣${n}₁ · ${n}₂∣|∣${n}₁∣∣${n}₂∣}`], [[`${n}₁, ${n}₂`, 'the normals; if they are parallel, so are the planes'], ['θ', 'the acute angle between the planes']], 'lines-planes', 'Lines and planes in 3-D'),
  int3p12: card([`${n}₁ · (${n}₂ × ${n}₃) ≠ 0: exactly one point`, `${n}₁ · (${n}₂ × ${n}₃) = 0: a line, a plane or nothing`], [['eliminate', '0 = 0 means a line; a false statement means no solution']], 'lines-planes', 'Lines and planes in 3-D'),
  distpl12: card(['d = {∣Ax₁ + By₁ + Cz₁ + D∣|√(A² + B² + C²)}'], [['(x₁, y₁, z₁)', 'the point'], ['A, B, C, D', 'from the equation of the plane']], 'lines-planes', 'Lines and planes in 3-D'),
  distskew12: card([`point to line: {∣${PQ} × ${d}∣|∣${d}∣}`, `skew lines: {∣${PQ} · ${n}∣|∣${n}∣}, with ${n} = d\u20D7₁ × d\u20D7₂`], [[PQ, 'from a point on the line to the point, or from one line to the other'], [d, 'the direction of the line']], 'lines-planes', 'Lines and planes in 3-D'),
  // MDM4U
  iqrdm: card(['IQR = Q₃ − Q₁', 'outlier: below Q₁ − 1.5 × IQR, or above Q₃ + 1.5 × IQR'], [['Q₁, Q₃', 'the medians of the lower and upper halves'], ['median', 'left out of both halves when the number of values is odd']]),
  pctdm: card(['percentile = {number below|total} × 100', 'z = {x − μ|σ}'], [['pth percentile', 'p% of the data is below this value'], ['μ, σ', 'the mean and the standard deviation']], 'normal-curve', 'Normal curve'),
  boxdm: card(['range = max − min', 'IQR = Q₃ − Q₁'], [['each of the four parts', 'holds about 25% of the data'], ['line inside the box', 'the median']]),
  moedm: card(['mean: E = z × {σ|√n}', 'percent: E = z × {√(p(1 − p))|√n}'], [['E', 'the margin of error: the interval is the estimate ± E'], ['z', '1.645 for 90%, 1.96 for 95%, 2.576 for 99%'], ['n', 'the sample size'], ['p', 'the sample percent, as a decimal']], 'normal-curve', 'Normal curve'),
  indepdm: card(['P(A or B) = P(A) + P(B) − P(A and B)', 'independent: P(A and B) = P(A) × P(B)', 'mutually exclusive: P(A and B) = 0'], [['independent', 'one doesn’t change the chance of the other'], ['mutually exclusive', 'they can’t both happen']], 'probability', 'Probability'),
  contdm: card(['P(B | A) = {number in A and B|number in A}', 'independent: P(B | A) = P(B)'], [['P(B | A)', 'the probability of B, looking only at group A']], 'probability', 'Probability'),
  pdistdm: card(['all the probabilities add to 1', 'E(X) = Σ x · P(x)'], [['P(x)', 'between 0 and 1'], ['E(X)', 'the expected value: the long-run average']], 'expected-value', 'Expected value'),
  unifdm: card(['P(x) = {1|n}', 'E(X) = {n + 1|2} for outcomes 1 to n'], [['n', 'the number of equally likely outcomes']], 'expected-value', 'Expected value'),
  bincumdm: binomial,
}
