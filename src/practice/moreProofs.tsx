/* oxlint-disable react/only-export-components -- a lookup of proof lines */
import type { ReactNode } from 'react'
import { tx } from './kit'

/** Toolbox lines that prove the formulas the newer question types use, in the short notation of kit.tsx. */
const L = (math: string, note: string): { math: ReactNode; note: ReactNode } => ({ math: tx(math), note: tx(note) })
const u = 'u\u20D7', v = 'v\u20D7', n = 'n\u20D7', d = 'd\u20D7', PQ = 'PQ\u20D7'

export const MORE_PROOFS = {
  algebra9: [
    L('direct: y = mx, partial: y = mx + b', 'direct variation starts at 0, so doubling x doubles y; a fixed part b breaks that'),
    L('rate of change = {change in y|change in x} = m', 'on a graph with units, one step to the right costs m units up or down: that is km for each hour, or dollars for each hour'),
    L('x-intercept: y = 0, y-intercept: x = 0', 'every point on the x-axis has height 0, and every point on the y-axis is 0 across'),
    L('parallel: m₁ = m₂', 'the same steepness means the lines never get closer'),
    L('perpendicular: m₁ × m₂ = −1', 'turn a line 90° and its rise and run swap, with one sign flipped'),
    L('solution of a linear system = where the lines cross', 'that point is on both lines, so it fits both equations'),
  ],
  data9: [
    L('random sample: everyone has the same chance', 'when some people can’t be chosen, their answers are missing and the sample is biased'),
    L('line of best fit: as close as it can be to all the points', 'inside the data it interpolates; past the data it extrapolates, which is less certain'),
    L('speed = {change in distance|change in time}', 'the slope of a distance–time graph: steeper is faster, flat is stopped, falling is coming back'),
  ],
  geometry9: [
    L('exterior angle = sum of the two far interior angles', 'both that sum and the exterior angle make 180° with the third interior angle'),
    L('interior angles of a polygon: 180°(n − 2)', 'diagonals from one corner cut it into n − 2 triangles, each with 180°'),
    L('exterior angles: 360°', 'walk once around the polygon and you make one full turn'),
    L('cone: curved area = πrs', 'cut the cone open: it is a slice of a circle of radius s with arc 2πr, so its area is {1|2} × 2πr × s'),
    L('sphere: V = {4πr³|3}', 'a half sphere of radius r has slices π(r² − h²), the same as a cylinder with a cone removed: πr³ − {πr³|3} = {2πr³|3}'),
    L('sphere: SA = 4πr²', 'cut the sphere into thin pyramids from the centre: V = {1|3} × SA × r, so SA = {3V|r} = 4πr²'),
    L('best rectangle: a square', 'sides s + d and s − d have area s² − d², which is largest when d = 0'),
    L('three sides: length = 2 × width', 'reflect the pen across the wall: the two halves together make the best four-sided shape, a square'),
    L('best prism: a cube; best cylinder: h = 2r', 'move the shape away from this in either direction and the surface area grows for the same volume (compare the table of sizes)'),
  ],
  lines10: [
    L('same slope ⟺ parallel', 'equal rise over run means the same direction, so the lines never meet'),
    L('y = mx + b → Ax + By + C = 0', 'multiply by the denominators, then move every term to one side: the same points, written another way'),
    L('PA² = PB² ⟺ P is on the right bisector of AB', 'if M is the midpoint, Pythagoras gives PA² = PM² + MA² and PB² = PM² + MB², and MA = MB'),
    L('the shortest path from a point to a line is perpendicular', 'any other path is the hypotenuse of a right triangle that has the perpendicular as a leg'),
  ],
  quadratics10: [
    L('AB = 0 → A = 0 or B = 0', 'if A isn’t 0, divide both sides by A: then B = 0. This is why factoring solves an equation'),
    L('a(x − r)(x − s) has its axis at x = {r + s|2}', 'a parabola is symmetric, so the axis is halfway between two points at the same height'),
    L('y = a(x − h)² + k has its vertex at (h, k)', 'a square is never less than 0, so y is smallest (a > 0) or largest (a < 0) when x = h'),
    L('[a(x + 1)² + b(x + 1) + c] − [ax² + bx + c] = 2ax + a + b', 'the first differences of a quadratic form a line'),
    L('[2a(x + 1) + a + b] − [2ax + a + b] = 2a', 'so the second differences are constant, and equal 2a'),
    L('b³ → b² → b¹ → b⁰ = 1 → b^{−1} = {1|b} → b^{−2} = {1|b²}', 'each step down divides by b, and the pattern keeps going past 0'),
  ],
  trig10: [
    L('angle of depression = angle of elevation', 'the two horizontal lines are parallel, so the angles are alternate angles'),
    L('a² = b² + c² − 2bc cos A → cos A = {b² + c² − a²|2bc}', 'the same law rearranged, to find an angle from three sides'),
  ],
  functions11: [
    L('one x with two y-values → not a function', 'a vertical line through that x crosses the graph twice'),
    L('y = a𝑓[k(x − d)] + c', 'the point (x, y) of 𝑓 moves to ⟨{x|k} + d, ay + c⟩: solve k(X − d) = x for X, and that is why horizontal changes work backwards'),
    L('zeros r and s → 𝑓(x) = a(x − r)(x − s)', 'each zero gives a factor; a can be anything until a third point fixes it'),
    L('[x − (h + √n)][x − (h − √n)] = (x − h)² − n', 'a difference of squares: (A − B)(A + B) with A = x − h and B = √n'),
    L('line = parabola → one quadratic equation', 'where they meet they share the same y; b² − 4ac tells how many times they meet'),
    L('{ac|bc} = {a|b}, c ≠ 0', '{c|c} = 1 only when c isn’t 0, so a cancelled factor still leaves a restriction'),
  ],
  exponential11: [
    L('{ab^{x + 1}|ab^{x}} = b', 'constant ratio: an exponential function multiplies by b for every step of 1 in x'),
    L('b > 1: b^{x} → 0 as x goes left', 'each step left divides by b, so ab^{x} + c gets closer and closer to c: the horizontal asymptote is y = c'),
  ],
  finance11: [
    L('A = P(1 + i)^{n} → 1 + i = ⟨{A|P}⟩^{{1|n}}', 'each period multiplies by (1 + i); the nth root undoes n multiplications'),
    L('FV = R + R(1 + i) + … + R(1 + i)^{n − 1} = {R[(1 + i)^{n} − 1]|i}', 'each payment earns interest for a different time: a geometric series with ratio 1 + i'),
    L('PV = FV × (1 + i)^{−n} = {R[1 − (1 + i)^{−n}]|i}', 'bring that total back to today: this is what a lender gives you'),
  ],
  polynomials12: [
    L('Δ(axⁿ) = a(x + 1)ⁿ − axⁿ = anxⁿ⁻¹ + …', 'each difference lowers the degree by 1 and multiplies the leading coefficient by the old degree'),
    L('nth difference = a × n × (n − 1) × … × 1 = a × n!', 'after n differences only a constant is left'),
    L('near a zero r of order m: f(x) ≈ C(x − r)^{m}', 'an even power keeps its sign on both sides (touches); an odd power changes sign (crosses)'),
    L('{1|q(x)} has its turning point at the vertex of q', 'the biggest denominator gives the smallest fraction, and the other way around'),
    L('{A|B} = {C|D} → AD = BC, when B and D aren’t 0', 'multiply both sides by BD'),
  ],
  logs12: [
    L('log_{b} m = {log m|log b}', 'if b^{x} = m, take the log of both sides: x log b = log m'),
    L('log_{b} (x − d) needs x − d > 0', 'a power of a positive base is always positive, so the domain is x > d'),
    L('b^{2x} = (b^{x})²', 'so u = b^{x} turns the equation into a quadratic, and u can’t be negative'),
  ],
  trig12: [
    L('2π radians = 360°, so π radians = 180°', 'one radian cuts off an arc as long as the radius, and {2πr|r} = 2π of those arcs fit around a circle'),
    L('a = rθ', 'θ radians means the arc is θ radii long'),
    L('sin [k(x + {2π|k})] = sin (kx + 2π) = sin kx', 'so sin kx repeats every {2π|k}: that is its period'),
    L('tan (x + π) = {−sin x|−cos x} = tan x', 'half a turn flips both signs, so tan and cot repeat every π'),
    L('−1 ≤ sin x ≤ 1 → csc x ≤ −1 or csc x ≥ 1', 'the reciprocal of a number of size 1 or less has size 1 or more'),
  ],
  rates12: [
    L('{f(a + h) − f(a − h)|2h}', 'a centred interval: its secant is nearly parallel to the tangent at a, and for a parabola it is exactly parallel'),
  ],
  applications12: [
    L('f′ changes from + to − → local maximum', 'the graph goes from rising to falling'),
    L('f″ changes sign → point of inflection', 'the slope stops growing and starts shrinking, or the other way around'),
    L('(e^{kt})′ = ke^{kt}', 'chain rule: so a quantity that grows this way changes at a rate proportional to itself'),
    L('(b^{t})′ = (e^{t ln b})′ = b^{t} ln b', 'write b as e^{ln b}, then use the chain rule'),
  ],
  vectors12: [
    L(`${u} = [|${u}| cos θ, |${u}| sin θ]`, 'the vector is the hypotenuse of a right triangle'),
    L(`|${u} + ${v}|² = |${u}|² + |${v}|² − 2|${u}||${v}| cos (180° − θ)`, 'the cosine law on the tip-to-tail triangle; tail to tail the angle is θ'),
    L(`scalar projection = |${u}| cos θ = {${u} · ${v}|∣${v}∣}`, `the shadow of ${u} on ${v}; from ${u} · ${v} = |${u}||${v}| cos θ`),
    L('W = force along the motion × distance = |F\u20D7||d\u20D7| cos θ = F\u20D7 · d\u20D7', 'only the part of the force along the motion does work'),
    L(`V = |a\u20D7 · (b\u20D7 × c\u20D7)|`, 'the cross product is the area of the base; the dot product multiplies it by the height'),
    L('x = x₀ + at → t = {x − x₀|a}', 'solve each parametric equation for t and set them equal: the symmetric form'),
    L(`two directions in a plane: ${n} = ${u} × ${v}`, 'the cross product is perpendicular to both, so it is perpendicular to the whole plane'),
    L(`two planes meet along ${n}₁ × ${n}₂`, 'the line lies in both planes, so it is perpendicular to both normals'),
    L(`d = {∣${n} · ${PQ}∣|∣${n}∣} = {∣Ax₁ + By₁ + Cz₁ + D∣|√(A² + B² + C²)}`, 'point to plane: the projection of a vector from the plane to the point onto the normal'),
    L(`d = {∣${PQ} × ${d}∣|∣${d}∣}`, 'point to line: the area of a parallelogram divided by its base gives its height'),
    L(`d = {∣${PQ} · ${n}∣|∣${n}∣}, ${n} = d\u20D7₁ × d\u20D7₂`, 'skew lines: the shortest segment is perpendicular to both, so project onto that direction'),
  ],
  counting12: [
    L('independent: P(B | A) = P(B) → P(A and B) = P(A) × P(B)', 'knowing A changes nothing, so the “given” rule becomes a plain product'),
    L('mutually exclusive: P(A and B) = 0 → P(A or B) = P(A) + P(B)', 'there is no overlap to take away'),
  ],
  distributions12: [
    L('Σ P(x) = 1', 'one of the outcomes must happen'),
    L('uniform: E(X) = {1 + 2 + … + n|n} = {n(n + 1)|2n} = {n + 1|2}', 'the sum of 1 to n is half of n(n + 1): two copies make a rectangle'),
    L('P(X ≥ 1) = 1 − P(X = 0) = 1 − (1 − p)^{n}', 'the only way to miss “at least one” is to fail every time'),
  ],
  statistics12: [
    L('Q₁, median, Q₃ split the data into four equal quarters', 'the median halves the data, and each quartile halves a half; IQR = Q₃ − Q₁ is the middle 50%'),
    L('variance of a sum of n values = nσ², so the mean has standard deviation {√(nσ²)|n} = {σ|√n}', 'independent values partly cancel, so averages spread out less'),
    L('E = z × {σ|√n}', 'sample means follow a normal curve: 95% of them are within 1.96 of these standard deviations of μ'),
    L('percent: σ = √(np(1 − p)) successes, so {√(np(1 − p))|n} = {√(p(1 − p))|√n}', 'the binomial standard deviation, written as a fraction of the sample'),
  ],
}
