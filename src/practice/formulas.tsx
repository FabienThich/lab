/* oxlint-disable react/only-export-components -- a lookup of formula cards */
import type { ReactNode } from 'react'
import { Frac } from '../components/ui'

/**
 * The "Formula" card on formula-based practice questions: each formula, what every letter means, and a link to the
 * topic page that proves it. Keyed by kind id (ids are unique across the practice sets).
 */
export type FormulaCard = {
  formulas: ReactNode[]
  vars: [ReactNode, ReactNode][]
  /** the topic page that proves it (Grade 9 science has none: its practice stands alone) */
  learn?: { slug: string; title: string }
}

const per = 'per compounding period: the yearly rate ÷ the number of periods in a year (as a decimal)'
const periods = 'the number of compounding periods: years × periods in a year'

const arithmetic: FormulaCard = {
  formulas: [
    <>tₙ = a + (n − 1)d</>,
    <>Sₙ = <Frac n={<>n(a + l)</>} d={2} /> = <Frac n={<>n[2a + (n − 1)d]</>} d={2} /></>,
  ],
  vars: [
    [<>tₙ</>, 'the term in position n (the nth term)'],
    [<>a</>, 'the first term, t₁'],
    [<>d</>, 'the common difference: what you add each time (t₂ − t₁)'],
    [<>n</>, 'the term number, or how many terms are added'],
    [<>l</>, 'the last term added'],
    [<>Sₙ</>, 'the sum of the first n terms'],
  ],
  learn: { slug: 'arithmetic-series', title: 'Arithmetic series' },
}

const geometric: FormulaCard = {
  formulas: [<>tₙ = arⁿ⁻¹</>, <>Sₙ = <Frac n={<>a(rⁿ − 1)</>} d={<>r − 1</>} />, &nbsp;r ≠ 1</>],
  vars: [
    [<>tₙ</>, 'the term in position n (the nth term)'],
    [<>a</>, 'the first term, t₁'],
    [<>r</>, <>the common ratio: what you multiply by each time (<Frac n="t₂" d="t₁" />)</>],
    [<>n</>, 'the term number, or how many terms are added'],
    [<>Sₙ</>, 'the sum of the first n terms'],
  ],
  learn: { slug: 'geometric-series', title: 'Geometric series' },
}

const sinusoid: FormulaCard = {
  formulas: [<>y = a sin[k(x − d)] + c &nbsp;or&nbsp; y = a cos[k(x − d)] + c</>, <>period = <Frac n="360°" d="k" /></>],
  vars: [
    [<>a</>, <>the amplitude: <Frac n="max − min" d={2} /> (negative a flips the graph)</>],
    [<>k</>, <>the horizontal stretch: k = <Frac n="360°" d="period" /></>],
    [<>d</>, 'the phase shift: x − d moves the graph d to the right'],
    [<>c</>, <>the vertical shift: the axis is y = c = <Frac n="max + min" d={2} /></>],
  ],
  learn: { slug: 'sinusoidal', title: 'Sinusoidal functions' },
}

const triangles: FormulaCard = {
  formulas: [
    <><Frac n="a" d="sin A" /> = <Frac n="b" d="sin B" /> = <Frac n="c" d="sin C" /></>,
    <>c² = a² + b² − 2ab cos C</>,
  ],
  vars: [
    [<>a, b, c</>, 'the three side lengths'],
    [<>A, B, C</>, 'the angles opposite those sides (A is across from a)'],
    ['sine law', 'use it with a side and its opposite angle (AAS, ASA, SSA)'],
    ['cosine law', 'use it with two sides and the angle between them (SAS), or all three sides (SSS)'],
  ],
  learn: { slug: 'sine-cosine-law', title: 'Sine and cosine law' },
}

export const FORMULAS: Record<string, FormulaCard> = {
  arules: arithmetic,
  aterm: arithmetic,
  which: arithmetic,
  aseries: arithmetic,
  grules: geometric,
  gterm: geometric,
  gseries: geometric,
  interest: {
    formulas: [<>A = P(1 + i)ⁿ</>, <>PV = <Frac n="A" d={<>(1 + i)ⁿ</>} /></>],
    vars: [
      [<>A</>, 'the amount: what the money grows to (the future value)'],
      [<>P</>, 'the principal: the money invested or borrowed at the start'],
      [<>PV</>, 'the present value: what you must invest today to reach A'],
      [<>i</>, `the interest rate ${per}`],
      [<>n</>, periods],
    ],
    learn: { slug: 'compound-interest', title: 'Compound interest' },
  },
  annuity: {
    formulas: [
      <>FV = <Frac n={<>R[(1 + i)ⁿ − 1]</>} d="i" /></>,
      <>PV = <Frac n={<>R[1 − (1 + i)<sup>−n</sup>]</>} d="i" /></>,
    ],
    vars: [
      [<>FV</>, 'the future value: what all the deposits are worth at the end'],
      [<>PV</>, 'the present value: what all the payments or withdrawals are worth today (the amount needed now)'],
      [<>R</>, 'the regular payment, deposit or withdrawal, made once every compounding period'],
      [<>i</>, `the interest rate ${per}`],
      [<>n</>, 'the number of payments: years × payments in a year'],
    ],
    learn: { slug: 'annuities', title: 'Annuities' },
  },
  growth: {
    formulas: [<>A(t) = A₀(b)<sup><Frac n="t" d="p" /></sup></>, <>A(t) = A₀(1 + r)<sup>t</sup> &nbsp;or&nbsp; A₀(1 − r)<sup>t</sup></>],
    vars: [
      [<>A(t)</>, 'the amount after time t'],
      [<>A₀</>, 'the starting amount (at t = 0)'],
      [<>b</>, <>the growth factor each period: 2 for doubling, <Frac n="1" d="2" /> for halving</>],
      [<>p</>, 'the time for one period: the doubling time or the half-life'],
      [<>r</>, 'the percent growth (+) or decay (−) per unit of time, as a decimal'],
      [<>t</>, 'the time passed, in the same units as p'],
    ],
    learn: { slug: 'exponential', title: 'Exponential growth' },
  },
  laws: triangles,
  ambig: triangles,
  sinprops: sinusoid,
  fourways: sinusoid,
  ferris: sinusoid,
  density: {
    formulas: [<>D = <Frac n="m" d="V" /></>, <>m = D × V</>, <>V = <Frac n="m" d="D" /></>],
    vars: [
      [<>D</>, 'density: the mass in each cubic centimetre (g/cm³, or g/mL for liquids)'],
      [<>m</>, 'mass, in grams (g)'],
      [<>V</>, 'volume, in cubic centimetres (cm³) or millilitres (mL); 1 mL = 1 cm³'],
    ],
  },
  energy10: {
    formulas: [<>energy at level n = energy of the producers × 0.1<sup>n − 1</sup></>],
    vars: [
      [<>0.1</>, 'the 10% rule: about a tenth of the energy passes to the next level'],
      [<>n</>, 'the trophic level: producers 1, primary consumers 2, secondary 3, …'],
    ],
  },
  popchange: {
    formulas: [<>change = (births + immigration) − (deaths + emigration)</>],
    vars: [
      [<>immigration</>, 'individuals moving IN to the area'],
      [<>emigration</>, 'individuals moving OUT of the area'],
    ],
  },
  biomag: {
    formulas: [<>concentration at each level = concentration below × the factor</>],
    vars: [[<>factor</>, 'how many times more concentrated the toxin gets at each step up the food chain']],
  },
  lightyear: {
    formulas: [<>1 light-year = 9.46 × 10¹² km</>, <>1 AU = 1.5 × 10⁸ km</>],
    vars: [
      [<>light-year</>, 'the distance light travels in one year (a distance, not a time)'],
      [<>AU</>, 'astronomical unit: the average distance from Earth to the Sun'],
    ],
  },
  ohm: {
    formulas: [<>V = IR</>, <>I = <Frac n="V" d="R" /></>, <>R = <Frac n="V" d="I" /></>],
    vars: [[<>V</>, 'voltage, in volts (V)'], [<>I</>, 'current, in amperes (A)'], [<>R</>, 'resistance, in ohms (Ω)']],
    learn: { slug: 'ohms-law', title: 'Ohm’s law' },
  },
  rtotal: {
    formulas: [<>series: R<sub>T</sub> = R₁ + R₂ + R₃ + …</>, <>parallel: <Frac n="1" d={<>R<sub>T</sub></>} /> = <Frac n="1" d="R₁" /> + <Frac n="1" d="R₂" /> + …</>],
    vars: [[<>R<sub>T</sub></>, 'the total (equivalent) resistance, in ohms'], [<>R₁, R₂</>, 'the resistance of each resistor']],
    learn: { slug: 'series-parallel', title: 'Series & parallel' },
  },
  power: {
    formulas: [<>P = VI</>],
    vars: [[<>P</>, 'power, in watts (W)'], [<>V</>, 'voltage, in volts (V)'], [<>I</>, 'current, in amperes (A)']],
    learn: { slug: 'electrical-power', title: 'Electrical power' },
  },
  cost: {
    formulas: [<>E = P × t</>, <>cost = E × price per kWh</>],
    vars: [[<>E</>, 'energy, in kilowatt-hours (kWh)'], [<>P</>, 'power, in kilowatts (kW): watts ÷ 1000'], [<>t</>, 'time, in hours (h)']],
    learn: { slug: 'electrical-power', title: 'Electrical power' },
  },
  efficiency: {
    formulas: [<>efficiency = <Frac n="useful energy out" d="total energy in" /> × 100%</>],
    vars: [[<>useful energy out</>, 'the energy in the form you want (light from a bulb, motion from a motor)'], [<>total energy in</>, 'all the electrical energy used']],
  },
  remthm: {
    formulas: [<>remainder of P(x) ÷ (x − a) = P(a)</>],
    vars: [[<>P(x)</>, 'the polynomial being divided'], [<>a</>, 'the value that makes the divisor zero']],
    learn: { slug: 'factor-theorem', title: 'Factor theorem' },
  },
  factthm: {
    formulas: [<>(x − a) is a factor of P(x) exactly when P(a) = 0</>],
    vars: [[<>a</>, 'a zero of P: try factors of the constant term']],
    learn: { slug: 'factor-theorem', title: 'Factor theorem' },
  },
  ratasym: {
    formulas: [<>vertical: denominator = 0</>, <>horizontal (equal degrees): y = <Frac n="leading coefficient of top" d="leading coefficient of bottom" /></>],
    vars: [[<>x = …</>, 'a vertical asymptote, where f is undefined'], [<>y = …</>, 'the value f(x) approaches for huge x']],
    learn: { slug: 'rational-functions', title: 'Rational functions' },
  },
  logeval: {
    formulas: [<>log<sub>b</sub> y = x means b<sup>x</sup> = y</>],
    vars: [[<>b</>, 'the base (positive, not 1)'], [<>y</>, 'the number (must be positive)'], [<>x</>, 'the exponent: the answer of the log']],
    learn: { slug: 'logarithms', title: 'Logarithms' },
  },
  loglaws: {
    formulas: [<>log M + log N = log MN</>, <>log M − log N = log <Frac n="M" d="N" /></>, <>k log M = log M<sup>k</sup></>],
    vars: [[<>M, N</>, 'positive numbers, logs with the same base']],
    learn: { slug: 'logarithms', title: 'Logarithms' },
  },
  expsolve: {
    formulas: [<>b<sup>x</sup> = c → x = <Frac n="log c" d="log b" /></>],
    vars: [[<>b</>, 'the base of the power'], [<>c</>, 'what the power equals, after dividing out any number in front']],
    learn: { slug: 'logarithms', title: 'Logarithms' },
  },
  halflife: {
    formulas: [<>A = A₀(1 + r)<sup>t</sup></>, <>A = A₀(<Frac n="1" d="2" />)<sup><Frac n="t" d="h" /></sup></>],
    vars: [[<>A₀</>, 'the starting amount'], [<>r</>, 'the growth rate as a decimal'], [<>h</>, 'the half-life'], [<>t</>, 'time']],
    learn: { slug: 'exponential', title: 'Exponential growth' },
  },
  aroc: {
    formulas: [<>AROC = <Frac n="f(b) − f(a)" d="b − a" /></>],
    vars: [[<>a, b</>, 'the start and end of the interval'], [<>f(a), f(b)</>, 'the y-values there']],
    learn: { slug: 'rates-of-change', title: 'Rates of change' },
  },
  iroc: {
    formulas: [<>IROC ≈ <Frac n="f(a + h) − f(a)" d="h" />, for a very small h</>],
    vars: [[<>a</>, 'the point where you want the slope of the tangent'], [<>h</>, 'the width of the secant, e.g. 0.001']],
    learn: { slug: 'rates-of-change', title: 'Rates of change' },
  },
  qroots2: {
    formulas: [<>x = <Frac n={<>−b ± √(b² − 4ac)</>} d="2a" /></>],
    vars: [[<>a, b, c</>, 'from ax² + bx + c = 0 (move everything to one side first)']],
    learn: { slug: 'completing-square', title: 'Completing the square' },
  },
  disc2: {
    formulas: [<>D = b² − 4ac</>],
    vars: [[<>D &gt; 0</>, 'two real roots'], [<>D = 0</>, 'one real root (the vertex touches the x-axis)'], [<>D &lt; 0</>, 'no real roots']],
    learn: { slug: 'completing-square', title: 'Completing the square' },
  },
  vform2: {
    formulas: [<>y = a(x − h)² + k</>],
    vars: [[<>(h, k)</>, 'the vertex'], [<>a</>, 'a > 0 opens up (minimum); a < 0 opens down (maximum)']],
    learn: { slug: 'completing-square', title: 'Completing the square' },
  },
  mid2: {
    formulas: [<>M = (<Frac n={<>x₁ + x₂</>} d="2" />, <Frac n={<>y₁ + y₂</>} d="2" />)</>],
    vars: [[<>(x₁, y₁), (x₂, y₂)</>, 'the endpoints']],
  },
  dist2: {
    formulas: [<>d = √((x₂ − x₁)² + (y₂ − y₁)²)</>],
    vars: [[<>x₂ − x₁, y₂ − y₁</>, 'the run and the rise: the legs of a right triangle']],
    learn: { slug: 'pythagoras', title: 'Pythagoras' },
  },
  perp2: {
    formulas: [<>m<sub>⊥</sub> = −<Frac n="1" d="m" /></>, <>y = mx + b</>],
    vars: [[<>m</>, 'the slope of the given line'], [<>b</>, 'the y-intercept: put the point in to find it']],
    learn: { slug: 'slope', title: 'Slope' },
  },
  circle2: {
    formulas: [<>x² + y² = r²</>],
    vars: [[<>r</>, 'the radius; the centre is the origin']],
    learn: { slug: 'pythagoras', title: 'Pythagoras' },
  },
  trigside2: {
    formulas: [<>sin θ = <Frac n="opposite" d="hypotenuse" /></>, <>cos θ = <Frac n="adjacent" d="hypotenuse" /></>, <>tan θ = <Frac n="opposite" d="adjacent" /></>],
    vars: [[<>θ</>, 'the angle you label the sides from'], [<>hypotenuse</>, 'the longest side, across from the right angle']],
    learn: { slug: 'trig-ratios', title: 'Trig ratios' },
  },
  sinelaw2: {
    formulas: [<><Frac n="a" d="sin A" /> = <Frac n="b" d="sin B" /> = <Frac n="c" d="sin C" /></>],
    vars: [[<>a, b, c</>, 'sides'], [<>A, B, C</>, 'the angles opposite them']],
    learn: { slug: 'sine-cosine-law', title: 'Sine & cosine law' },
  },
  coslaw2: {
    formulas: [<>c² = a² + b² − 2ab cos C</>],
    vars: [[<>C</>, 'the angle between sides a and b'], [<>c</>, 'the side opposite C']],
    learn: { slug: 'sine-cosine-law', title: 'Sine & cosine law' },
  },
  explaw9: {
    formulas: [<>a<sup>m</sup> × a<sup>n</sup> = a<sup>m + n</sup></>, <><Frac n={<>a<sup>m</sup></>} d={<>a<sup>n</sup></>} /> = a<sup>m − n</sup></>, <>(a<sup>m</sup>)<sup>n</sup> = a<sup>mn</sup></>, <>a⁰ = 1</>],
    vars: [[<>a</>, 'the base (stays the same)'], [<>m, n</>, 'the exponents: how many factors of a']],
    learn: { slug: 'exponential', title: 'Exponent laws' },
  },
  money9: {
    formulas: [<>unit price = <Frac n="price" d="quantity" /></>, <>I = Prt</>],
    vars: [[<>P</>, 'the principal (amount invested)'], [<>r</>, 'the yearly interest rate as a decimal'], [<>t</>, 'time in years']],
  },
  slope9: {
    formulas: [<>m = <Frac n="rise" d="run" /> = <Frac n={<>y₂ − y₁</>} d={<>x₂ − x₁</>} /></>],
    vars: [[<>(x₁, y₁), (x₂, y₂)</>, 'two points on the line']],
    learn: { slug: 'slope', title: 'Slope' },
  },
  eqline9: {
    formulas: [<>y = mx + b</>],
    vars: [[<>m</>, 'the slope (rate of change)'], [<>b</>, 'the y-intercept (the value when x = 0)']],
    learn: { slug: 'slope', title: 'Slope' },
  },
  variation9: {
    formulas: [<>direct: y = mx</>, <>partial: y = mx + b</>],
    vars: [[<>m</>, 'the rate (cost per unit)'], [<>b</>, 'the fixed part']],
    learn: { slug: 'slope', title: 'Slope' },
  },
  pyth9: {
    formulas: [<>a² + b² = c²</>],
    vars: [[<>a, b</>, 'the legs (the sides that make the right angle)'], [<>c</>, 'the hypotenuse (the longest side)']],
    learn: { slug: 'pythagoras', title: 'Pythagoras' },
  },
  angles9: {
    formulas: [<>triangle: 180°</>, <>straight line: 180°</>, <>polygon: 180°(n − 2)</>],
    vars: [[<>n</>, 'the number of sides'], [<>Z, F, C</>, 'parallel lines: alternate and corresponding angles are equal, co-interior add to 180°']],
    learn: { slug: 'angle-sum', title: 'Triangle angle sum' },
  },
  circle9: {
    formulas: [<>C = 2πr = πd</>, <>A = πr²</>],
    vars: [[<>r</>, 'radius'], [<>d</>, 'diameter = 2r']],
    learn: { slug: 'circle-area', title: 'Area of a circle' },
  },
  vol9: {
    formulas: [<>prism and cylinder: V = (base area)h</>, <>pyramid and cone: V = <Frac n="1" d="3" />(base area)h</>, <>sphere: V = <Frac n="4" d="3" />πr³</>],
    vars: [[<>h</>, 'the height, at right angles to the base'], [<>r</>, 'radius']],
    learn: { slug: 'area-volume', title: 'Area & volume' },
  },
  surf9: {
    formulas: [<>box: SA = 2(lw + lh + wh)</>, <>cylinder: SA = 2πr² + 2πrh</>],
    vars: [[<>l, w, h</>, 'length, width, height'], [<>r, h</>, 'radius and height']],
    learn: { slug: 'area-volume', title: 'Area & volume' },
  },
  fp12: {
    formulas: [<>f′(x) = lim<sub>h→0</sub> <Frac n="f(x + h) − f(x)" d="h" /></>],
    vars: [[<>h</>, 'the width of the secant, shrinking to 0'], [<>f′(x)</>, 'the slope of the tangent at x']],
    learn: { slug: 'power-rule', title: 'Power rule' },
  },
  pow12: {
    formulas: [<><Frac n="d" d="dx" />xⁿ = nxⁿ⁻¹</>, <><Frac n="d" d="dx" />c = 0</>],
    vars: [[<>n</>, 'any real exponent: write √x as x to the one half and c ÷ xⁿ as cx⁻ⁿ first'], [<>c</>, 'a constant']],
    learn: { slug: 'power-rule', title: 'Power rule' },
  },
  prodquot12: {
    formulas: [<>(uv)′ = u′v + uv′</>, <>(<Frac n="u" d="v" />)′ = <Frac n="u′v − uv′" d="v²" /></>],
    vars: [[<>u, v</>, 'the two functions'], [<>u′, v′</>, 'their derivatives']],
  },
  chain12: {
    formulas: [<><Frac n="dy" d="dx" /> = <Frac n="dy" d="du" /> × <Frac n="du" d="dx" /></>, <>[f(g(x))]′ = f′(g(x)) g′(x)</>],
    vars: [[<>u = g(x)</>, 'the inside function'], [<>f</>, 'the outside function']],
  },
  transc12: {
    formulas: [<>(eˣ)′ = eˣ</>, <>(bˣ)′ = bˣ ln b</>, <>(ln x)′ = <Frac n="1" d="x" /></>, <>(sin x)′ = cos x, (cos x)′ = −sin x</>],
    vars: [[<>u</>, 'with an inside function, multiply by u′ (chain rule)']],
  },
  tangent12: {
    formulas: [<>m = f′(a)</>, <>y − f(a) = f′(a)(x − a)</>],
    vars: [[<>a</>, 'the x-value of the point of tangency'], [<>f′(a)</>, 'the slope of the tangent there']],
    learn: { slug: 'power-rule', title: 'Power rule' },
  },
  rr12: {
    formulas: [<>A = πr² → <Frac n="dA" d="dt" /> = 2πr <Frac n="dr" d="dt" /></>, <>V = <Frac n="4" d="3" />πr³ → <Frac n="dV" d="dt" /> = 4πr² <Frac n="dr" d="dt" /></>],
    vars: [[<>t</>, 'time: differentiate both sides with respect to it'], [<>dr/dt</>, 'how fast the radius changes']],
    learn: { slug: 'related-rates', title: 'Related rates' },
  },
  vecops12: {
    formulas: [<>|[x, y, z]| = √(x² + y² + z²)</>, <>k[x, y, z] = [kx, ky, kz]</>],
    vars: [[<>k</>, 'a scalar (a number)']],
  },
  dot12: {
    formulas: [<>u · v = u₁v₁ + u₂v₂ + u₃v₃</>, <>cos θ = <Frac n="u · v" d="|u||v|" /></>],
    vars: [[<>θ</>, 'the angle between the vectors, tail to tail'], [<>u · v = 0</>, 'perpendicular']],
  },
  cross12: {
    formulas: [<>u × v = [u₂v₃ − u₃v₂, u₃v₁ − u₁v₃, u₁v₂ − u₂v₁]</>, <>|u × v| = |u||v| sin θ</>],
    vars: [[<>u × v</>, 'a vector perpendicular to both'], [<>|u × v|</>, 'the area of the parallelogram they make']],
  },
  line12: {
    formulas: [<>r = r₀ + tm</>, <>x = x₀ + tm₁, y = y₀ + tm₂, z = z₀ + tm₃</>],
    vars: [[<>r₀</>, 'a point on the line'], [<>m</>, 'a direction vector'], [<>t</>, 'the parameter (any real number)']],
  },
  plane12: {
    formulas: [<>Ax + By + Cz + D = 0</>],
    vars: [[<>[A, B, C]</>, 'a normal vector (perpendicular to the plane)'], [<>D</>, 'found by substituting a point on the plane']],
  },
}

// the same card serves both right-triangle question types
FORMULAS.trigangle2 = FORMULAS.trigside2
