/* oxlint-disable react/only-export-components -- a lookup of formula cards */
import type { ReactNode } from 'react'
import { Frac, Par } from '../components/ui'
import { MORE_FORMULAS } from './moreFormulas'

/**
 * The "Formula" card on formula-based practice questions: each formula, what every letter means, and a link to the
 * topic page that proves it. Keyed by kind id (ids are unique across the practice sets).
 */
export type FormulaCard = {
  formulas: ReactNode[]
  vars: [ReactNode, ReactNode][]
  /** the topic page that proves it (Grade 9 science has none: its practice stands alone) */
  learn?: { slug: string; title: string }
  /** that page teaches the idea but doesn't prove this formula (its own proof, if there is one, is in PROOF_OF) */
  notProved?: boolean
}

const per = 'per compounding period: the yearly rate divided by the number of periods in a year (as a decimal)'
/** compound interest, and the same formula solved for P */
const COMPOUND = [
  <>A = P(1 + <Frac n="r" d="n" />)<sup>nt</sup></>,
  <>P = <Frac n="A" d={<>(1 + <Frac n="r" d="n" />)<sup>nt</sup></>} /></>,
]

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
    [<>r</>, <>the common ratio: what you multiply by each time <Par><Frac n="t₂" d="t₁" /></Par></>],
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
  ...MORE_FORMULAS,
  arules: arithmetic,
  aterm: arithmetic,
  which: arithmetic,
  aseries: arithmetic,
  grules: geometric,
  gterm: geometric,
  gseries: geometric,
  interest: {
    formulas: COMPOUND,
    vars: [
      [<>A</>, 'the amount: what the money grows to (the future value)'],
      [<>P</>, 'the principal: the money invested or borrowed at the start (use the second formula to find it)'],
      [<>r</>, 'the yearly interest rate, as a decimal'],
      [<>n</>, 'the number of times interest is compounded per year'],
      [<>t</>, 'the time in years'],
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
  bearing11: {
    ...triangles,
    vars: [
      ...triangles.vars,
      ['N40°E', 'face north, then turn 40° toward the east'],
      ['the way back', 'switch both letters and keep the angle: the way back along N40°E is S40°W'],
    ],
  },
  ambig: triangles,
  trapobt: triangles,
  traplaw: triangles,
  heli: triangles,
  cliff3d: triangles,
  pole3d: triangles,
  tower3d: triangles,
  pyramid3d: triangles,
  sinprops: sinusoid,
  fourways: sinusoid,
  ferris: sinusoid,
  sinapp: sinusoid,
  graphfeat: sinusoid,
  farval: sinusoid,
  sincos: sinusoid,
  factork: sinusoid,
  vigraph: {
    formulas: [<>R = slope = <Frac n="V" d="I" /></>, <>V = IR</>],
    vars: [[<>V</>, 'voltage, up the side of the graph, in volts (V)'], [<>I</>, 'current, along the bottom, in amperes (A)'], [<>R</>, 'resistance, in ohms (Ω): the steeper the line, the greater the resistance']],
    learn: { slug: 'ohms-law', title: 'Ohm’s law' },
  },
  circsolve: {
    formulas: [<>series: R<sub>T</sub> = R₁ + R₂ + …, and I is the same everywhere</>, <>parallel: V is the same in every branch, and I<sub>T</sub> = I₁ + I₂ + …</>, <>V = IR</>],
    vars: [[<>R<sub>T</sub></>, 'total resistance, in ohms (Ω)'], [<>I<sub>T</sub></>, 'total current from the battery, in amperes (A)'], [<>V</>, 'voltage, in volts (V)']],
    learn: { slug: 'series-parallel', title: 'Series & parallel' },
  },
  savepower: {
    formulas: [<>E = P × t</>],
    vars: [[<>E</>, 'energy saved, in kilowatt-hours (kWh)'], [<>P</>, 'power saved (old − new), in kilowatts (kW): watts divided by 1000'], [<>t</>, 'time, in hours (h)']],
    learn: { slug: 'electrical-power', title: 'Electrical power' },
  },
  datasrc: {
    formulas: [<>mean = <Frac n="sum of the values" d="number of values" /></>],
    vars: [[<>outlier</>, 'a value far from the others; leave it out only if you know it was a mistake, and say so']],
  },
  spacesize: {
    formulas: [<>times wider = <Frac n="bigger width" d="smaller width" /></>],
    vars: [[<>AU</>, 'astronomical unit: the distance from Earth to the Sun, about 1.5 × 10⁸ km'], [<>ly</>, 'light-year: the distance light travels in one year, about 9.46 × 10¹² km']],
  },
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
  kspeed: {
    formulas: [<>v = <Frac n="d" d="Δt" /> (speed)</>, <>v = <Frac n="Δd" d="Δt" /> (velocity)</>],
    vars: [[<>d</>, 'distance: the whole path'], [<>Δd</>, 'displacement: straight from start to finish, with a direction'], [<>Δt</>, 'the time, in seconds']],
  },
  kconv: {
    formulas: [<><Frac n="1000 m" d="1 km" /> = 1, <Frac n="60 min" d="1 h" /> = 1, <Frac n="60 s" d="1 min" /> = 1</>, <><Frac n="1 km" d="1 h" /> × <Frac n="1000 m" d="1 km" /> × <Frac n="1 h" d="60 min" /> × <Frac n="1 min" d="60 s" /> = <Frac n="1000 m" d="3600 s" /></>, <>Δd = vΔt</>],
    vars: [[<>each fraction</>, 'equals 1, so multiplying by it changes the units, not the speed'], [<>cancel</>, 'a unit on the top and the same unit on the bottom cancel']],
  },
  kdt: {
    formulas: [<>v = slope = <Frac n="Δd" d="Δt" /></>],
    vars: [[<>Δd</>, 'the change in position (the rise)'], [<>Δt</>, 'the change in time (the run)']],
    learn: { slug: 'motion-graphs', title: 'Motion graphs' },
  },
  fa8: {
    formulas: [<>F = m × a</>, <>a = <Frac n="F" d="m" /></>, <>m = <Frac n="F" d="a" /></>],
    vars: [[<>F</>, 'force, in newtons (N)'], [<>m</>, 'mass, in kilograms (kg)'], [<>a</>, 'acceleration, in m/s²']],
    learn: { slug: 'newtons-second-law', title: 'Newton’s second law' },
  },
  ff8: {
    formulas: [<>F = m × a</>, <>a = <Frac n="F" d="m" /></>, <>m = <Frac n="F" d="a" /></>],
    vars: [[<>F</>, 'force, in newtons (N)'], [<>m</>, 'mass, in kilograms (kg)'], [<>a</>, 'acceleration, in m/s²']],
    learn: { slug: 'newtons-second-law', title: 'Newton’s second law' },
  },
  fm8: {
    formulas: [<>F = m × a</>, <>a = <Frac n="F" d="m" /></>, <>m = <Frac n="F" d="a" /></>],
    vars: [[<>F</>, 'force, in newtons (N)'], [<>m</>, 'mass, in kilograms (kg)'], [<>a</>, 'acceleration, in m/s²']],
    learn: { slug: 'newtons-second-law', title: 'Newton’s second law' },
  },
  fcmp8: {
    formulas: [<>F = m × a</>, <>a = <Frac n="F" d="m" /></>, <>m = <Frac n="F" d="a" /></>],
    vars: [[<>F</>, 'force, in newtons (N)'], [<>m</>, 'mass, in kilograms (kg)'], [<>a</>, 'acceleration, in m/s²']],
    learn: { slug: 'newtons-second-law', title: 'Newton’s second law' },
  },
  factdm: { formulas: [<>n! = n(n − 1)(n − 2) × … × 1</>, <>0! = 1</>], vars: [[<>n!</>, 'n factorial: the number of ways to arrange n different items']], learn: { slug: 'permutations-combinations', title: 'Permutations & combinations' } },
  permdm: { formulas: [<><sub>n</sub>P<sub>r</sub> = <Frac n="n!" d="(n − r)!" /></>], vars: [[<>n</>, 'items to choose from'], [<>r</>, 'slots to fill, where order matters']], learn: { slug: 'permutations-combinations', title: 'Permutations & combinations' } },
  identdm: { formulas: [<><Frac n="n!" d="a! b! c!" /></>], vars: [[<>a, b, c</>, 'how many times each repeated item appears']], learn: { slug: 'permutations-combinations', title: 'Permutations & combinations' } },
  combdm: { formulas: [<><sub>n</sub>C<sub>r</sub> = <Frac n="n!" d="r!(n − r)!" /></>, <>at least one = total − none</>], vars: [[<>r</>, 'how many are chosen, order doesn’t matter']], learn: { slug: 'permutations-combinations', title: 'Permutations & combinations' } },
  pathdm: { formulas: [<>routes = <sub>a + b</sub>C<sub>a</sub></>, <>(x + y)<sup>n</sup> term: <sub>n</sub>C<sub>k</sub> x<sup>k</sup>y<sup>n − k</sup></>], vars: [[<>a, b</>, 'blocks in each direction']], learn: { slug: 'pascals-triangle', title: 'Pascal’s triangle' } },
  probdm: { formulas: [<>P(A) = <Frac n="n(A)" d="n(S)" /></>, <>P(not A) = 1 − P(A)</>], vars: [[<>n(A)</>, 'favourable outcomes'], [<>n(S)</>, 'all outcomes']], learn: { slug: 'probability', title: 'Probability' }, notProved: true },
  condm: { formulas: [<>P(A or B) = P(A) + P(B) − P(A and B)</>, <>P(B | A) = <Frac n="P(A and B)" d="P(A)" /></>], vars: [[<>P(B | A)</>, 'the probability of B, given that A happened']] },
  evdm: { formulas: [<>E(X) = Σ x · P(x)</>], vars: [[<>x</>, 'each payout'], [<>P(x)</>, 'its probability']], learn: { slug: 'expected-value', title: 'Expected value' } },
  binomdm: { formulas: [<>P(X = k) = <sub>n</sub>C<sub>k</sub> p<sup>k</sup>q<sup>n − k</sup></>, <>E(X) = np</>], vars: [[<>p</>, 'the chance of success on one trial'], [<>q</>, '1 − p'], [<>n</>, 'number of trials']], learn: { slug: 'binomial-distribution', title: 'Binomial distribution' } },
  hyperdm: { formulas: [<>P(X = k) = <Frac n={<><sub>r</sub>C<sub>k</sub> × <sub>N − r</sub>C<sub>n − k</sub></>} d={<><sub>N</sub>C<sub>n</sub></>} /></>, <>E(X) = <Frac n="nr" d="N" /></>], vars: [[<>N</>, 'the whole group'], [<>r</>, 'successes in the group'], [<>n</>, 'number chosen']] },
  normdm: { formulas: [<>z = <Frac n="x − μ" d="σ" /></>, <>68% / 95% / 99.7% within 1σ / 2σ / 3σ</>], vars: [[<>μ</>, 'the mean'], [<>σ</>, 'the standard deviation']], learn: { slug: 'normal-curve', title: 'Normal curve' } },
  centdm: { formulas: [<>mean = <Frac n="Σx" d="n" /></>], vars: [[<>median</>, 'the middle value once sorted'], [<>mode</>, 'the most frequent value']] },
  sddm: { formulas: [<>σ = √<span className="inline-flex items-center">(<Frac n="Σ(x − μ)²" d="n" />)</span></>], vars: [[<>σ</>, 'population standard deviation (a sample divides by n − 1)']], learn: { slug: 'standard-deviation', title: 'Standard deviation' } },
  zdm: { formulas: [<>z = <Frac n="x − μ" d="σ" /></>], vars: [[<>z</>, 'standard deviations above (+) or below (−) the mean']], learn: { slug: 'normal-curve', title: 'Normal curve' } },
  regdm: { formulas: [<>y = mx + b</>, <>residual = actual − predicted</>], vars: [[<>interpolation</>, 'predicting inside the data'], [<>extrapolation</>, 'predicting outside it: unreliable']], learn: { slug: 'correlation-regression', title: 'Correlation & regression' } },
  ework: {
    formulas: [<>W = FΔd cos θ</>, <>W = area under the F–Δd graph</>],
    vars: [[<>θ</>, 'the angle between the force and the displacement'], [<>W</>, 'work, in joules (J); a scalar']],
    learn: { slug: 'work-energy', title: 'Work & energy' },
  },
  ekin: {
    formulas: [<>E<sub>k</sub> = <Frac n="1" d="2" />mv²</>, <>E<sub>g</sub> = mgΔh</>],
    vars: [[<>Δh</>, 'height above the reference level'], [<>g</>, '9.8 N/kg']],
    learn: { slug: 'work-energy', title: 'Work & energy' },
  },
  ewet: {
    formulas: [<>W<sub>net</sub> = ΔE<sub>k</sub> = <Frac n="1" d="2" />mv<sub>2</sub>² − <Frac n="1" d="2" />mv<sub>1</sub>²</>, <>F<sub>net</sub> = <Frac n={<>W<sub>net</sub></>} d="Δd" /></>],
    vars: [[<>W<sub>net</sub></>, 'the work done by the net force']],
    learn: { slug: 'work-energy', title: 'Work & energy' },
  },
  econs: {
    formulas: [<>E<sub>k1</sub> + E<sub>g1</sub> = E<sub>k2</sub> + E<sub>g2</sub></>, <>v = √(2gΔh) · h = <Frac n="v²" d="2g" /></>],
    vars: [[<>with friction</>, <>E<sub>m1</sub> = E<sub>m2</sub> + thermal energy</>]],
    learn: { slug: 'work-energy', title: 'Work & energy' },
  },
  epower: {
    formulas: [<>P = <Frac n="W" d="Δt" /> = <Frac n="ΔE" d="Δt" /></>, <>P = Fv</>],
    vars: [[<>P</>, 'power, in watts (1 W = 1 J/s)'], [<>Δt</>, 'in seconds']],
  },
  ekwh: {
    formulas: [<>E = PΔt (kW and h)</>, <>cost = energy (kW·h) × price</>],
    vars: [[<>1 kW·h</>, '3.6 × 10⁶ J']],
  },
  eeff: {
    formulas: [<>efficiency = <Frac n={<>E<sub>out</sub></>} d={<>E<sub>in</sub></>} /> × 100% = <Frac n={<>P<sub>out</sub></>} d={<>P<sub>in</sub></>} /> × 100%</>],
    vars: [[<>E<sub>out</sub></>, 'the useful output'], [<>E<sub>in</sub></>, 'the total input']],
  },
  eheat: {
    formulas: [<>T<sub>K</sub> = T<sub>C</sub> + 273</>],
    vars: [[<>temperature</>, 'average kinetic energy of the particles'], [<>thermal energy</>, 'total kinetic energy of the particles'], [<>heat</>, 'thermal energy moving from hot to cold']],
  },
  eshc: {
    formulas: [<>Q = mcΔT</>, <>c = <Frac n="Q" d="mΔT" /></>],
    vars: [[<>c</>, 'specific heat capacity, J/(kg·°C): water 4180, ice 2100, aluminum 900, glass 840, iron 450, copper 385']],
  },
  elatent: {
    formulas: [<>Q = mL</>, <>m<sub>h</sub>c<sub>h</sub>(T<sub>h</sub> − T<sub>f</sub>) = m<sub>c</sub>c<sub>c</sub>(T<sub>f</sub> − T<sub>c</sub>)</>],
    vars: [[<>L<sub>f</sub></>, '3.34 × 10⁵ J/kg (melting)'], [<>L<sub>v</sub></>, '2.26 × 10⁶ J/kg (boiling)']],
  },
  enuc: {
    formulas: [<>neutrons = A − Z</>, <>alpha: A − 4, Z − 2 · beta: A same, Z + 1</>],
    vars: [[<>A</>, 'mass number (top)'], [<>Z</>, 'atomic number (bottom)']],
  },
  ehalf: {
    formulas: [<>N = N<sub>0</sub><span className="inline-flex items-center">(<Frac n="1" d="2" />)</span><sup>n</sup></>],
    vars: [[<>n</>, 'the number of half-lives passed: elapsed time over the half-life']],
  },
  emc2: {
    formulas: [<>E = mc²</>, <>m = <Frac n="E" d="c²" /></>],
    vars: [[<>c</>, '3.00 × 10⁸ m/s, so c² = 9.0 × 10¹⁶ m²/s²'], [<>m</>, 'in kilograms']],
  },
  fnet: {
    formulas: [<>F<sub>net</sub> = F<sub>1</sub> + F<sub>2</sub> + ⋯</>],
    vars: [[<>F<sub>g</sub>, F<sub>N</sub></>, 'gravity (down), normal force (away from the surface)'], [<>F<sub>a</sub>, F<sub>T</sub>, F<sub>f</sub></>, 'applied force, tension, friction'], [<>F<sub>net</sub> = 0</>, 'balanced: at rest or constant velocity']],
    learn: { slug: 'newtons-second-law', title: 'Newton’s second law' },
  },
  feq: {
    formulas: [<>F<sub>net</sub> = 0 along each axis</>, <>μ<sub>k</sub> = <Frac n={<>F<sub>f</sub></>} d={<>F<sub>N</sub></>} /></>],
    vars: [[<>equilibrium</>, 'at rest or moving at constant velocity']],
    learn: { slug: 'newtons-second-law', title: 'Newton’s second law' },
  },
  fma: {
    formulas: [<>F<sub>net</sub> = ma</>, <>a = <Frac n={<>F<sub>net</sub></>} d="m" /></>, <>m = <Frac n={<>F<sub>net</sub></>} d="a" /></>],
    vars: [[<>F<sub>net</sub></>, 'net force, in N'], [<>m</>, 'mass, in kg'], [<>a</>, 'acceleration, in m/s²']],
    learn: { slug: 'newtons-second-law', title: 'Newton’s second law' },
  },
  fmany: {
    formulas: [<>F<sub>net</sub> = ma, with F<sub>net</sub> the sum of all the forces, with signs</>],
    vars: [[<>F<sub>g</sub></>, 'mg, with g = 9.8 N/kg']],
    learn: { slug: 'newtons-second-law', title: 'Newton’s second law' },
  },
  fweight: {
    formulas: [<>F<sub>g</sub> = mg</>, <>vertical forces balance: F<sub>N</sub> + (other vertical forces) = F<sub>g</sub></>],
    vars: [[<>g</>, '9.8 N/kg on Earth, 1.6 on the Moon, 3.7 on Mars'], [<>F<sub>N</sub></>, 'the normal force, perpendicular to the surface']],
    learn: { slug: 'newtons-second-law', title: 'Newton’s second law' },
  },
  felev: {
    formulas: [<>F<sub>N</sub> − mg = ma</>, <>F<sub>N</sub> = m(g + a)</>],
    vars: [[<>F<sub>N</sub></>, 'what the scale reads'], [<>a</>, 'positive going up faster, negative going down faster; −9.8 in free fall']],
    learn: { slug: 'newtons-second-law', title: 'Newton’s second law' },
  },
  ffric: {
    formulas: [<>F<sub>k</sub> = μ<sub>k</sub>F<sub>N</sub></>, <>F<sub>s,max</sub> = μ<sub>s</sub>F<sub>N</sub></>, <>sliding alone: a = μ<sub>k</sub>g</>],
    vars: [[<>μ<sub>k</sub>, μ<sub>s</sub></>, 'coefficients of kinetic and static friction (no units)'], [<>F<sub>N</sub></>, 'the normal force']],
    learn: { slug: 'newtons-second-law', title: 'Newton’s second law' },
  },
  fthird: {
    formulas: [<>F<sub>A on B</sub> = −F<sub>B on A</sub></>, <>a = <Frac n="F" d="m" /> for each object</>],
    vars: [[<>pair</>, 'equal size, opposite direction, two different objects, same type of force']],
  },
  fconn: {
    formulas: [<>a = <Frac n={<>F<sub>net, external</sub></>} d={<>m<sub>total</sub></>} /></>, <>F<sub>T</sub> = m<sub>behind</sub>a (+ friction on those objects)</>],
    vars: [[<>F<sub>T</sub></>, 'tension: an internal force, left out of the system equation']],
    learn: { slug: 'pulleys', title: 'Connected objects & pulleys' },
  },
  fpulley: {
    formulas: [<>Atwood: a = <Frac n={<>(m<sub>2</sub> − m<sub>1</sub>)g</>} d={<>m<sub>1</sub> + m<sub>2</sub></>} /></>, <>table: a = <Frac n={<>m<sub>hang</sub>g − μ<sub>k</sub>m<sub>table</sub>g</>} d={<>m<sub>table</sub> + m<sub>hang</sub></>} /></>],
    vars: [[<>F<sub>T</sub></>, <>from one mass: F<sub>T</sub> − m<sub>1</sub>g = m<sub>1</sub>a</>]],
    learn: { slug: 'pulleys', title: 'Connected objects & pulleys' },
  },
  fmotion: {
    formulas: [<>F<sub>net</sub> = ma</>, <>a = <Frac n={<>v<sub>2</sub> − v<sub>1</sub></>} d="Δt" /></>, <>v<sub>2</sub>² = v<sub>1</sub>² + 2aΔd</>],
    vars: [[<>a</>, 'the bridge between forces and motion']],
    learn: { slug: 'newtons-second-law', title: 'Newton’s second law' },
  },
  kfall: {
    formulas: [<>a = 9.8 m/s² [down]</>, <>the five kinematic equations</>],
    vars: [[<>dropped</>, 'v₁ = 0'], [<>maximum height</>, 'v₂ = 0 at the top']],
    learn: { slug: 'kinematic-equations', title: 'Kinematic equations' },
  },
  kaccel: {
    formulas: [<>a = <Frac n={<>v<sub>2</sub> − v<sub>1</sub></>} d="Δt" /></>],
    vars: [[<>v<sub>1</sub></>, 'the initial velocity'], [<>v<sub>2</sub></>, 'the final velocity'], [<>a</>, 'the acceleration, in m/s²']],
    learn: { slug: 'motion-graphs', title: 'Motion graphs' },
  },
  kvt: {
    formulas: [<>a = slope of v–t</>, <>Δd = area under v–t</>, <>triangle: <Frac n="1" d="2" />bh · trapezoid: <Frac n="1" d="2" />(b<sub>1</sub> + b<sub>2</sub>)h</>],
    vars: [[<>area below the axis</>, 'counts as negative displacement']],
    learn: { slug: 'motion-graphs', title: 'Motion graphs' },
  },
  keq: {
    formulas: [<>v<sub>2</sub> = v<sub>1</sub> + aΔt</>, <>Δd = <Frac n="1" d="2" />(v<sub>1</sub> + v<sub>2</sub>)Δt</>, <>Δd = v<sub>1</sub>Δt + <Frac n="1" d="2" />aΔt²</>, <>Δd = v<sub>2</sub>Δt − <Frac n="1" d="2" />aΔt²</>, <>v<sub>2</sub>² = v<sub>1</sub>² + 2aΔd</>],
    vars: [[<>v<sub>1</sub></>, 'initial velocity (“from rest”: 0)'], [<>v<sub>2</sub></>, 'final velocity (“comes to a stop”: 0)'], [<>a</>, 'acceleration (constant)'], [<>Δd</>, 'displacement'], [<>Δt</>, 'time']],
    learn: { slug: 'kinematic-equations', title: 'Kinematic equations' },
  },
  kvec: {
    formulas: [<>R = √(a² + b²)</>, <>θ = tan⁻¹(<Frac n="opposite" d="adjacent" />)</>],
    vars: [[<>[E θ N]</>, 'face east, then turn θ toward north']],
  },
  kvecob: {
    formulas: [<>R² = a² + b² − 2ab cos C</>, <><Frac n="sin θ" d="b" /> = <Frac n="sin C" d="R" /></>],
    vars: [[<>C</>, 'the angle inside the triangle, between the two legs drawn tip-to-tail']],
    learn: { slug: 'sine-cosine-law', title: 'Sine & cosine law' },
  },
  ohmconv: {
    formulas: [<>V = IR</>, <>1 A = 1000 mA</>, <>1 kΩ = 1000 Ω</>],
    vars: [[<>mA</>, 'milliamps: multiply by 1 A over 1000 mA'], [<>kΩ</>, 'kilohms: multiply by 1000 Ω over 1 kΩ']],
    learn: { slug: 'ohms-law', title: 'Ohm’s law' },
  },
  lighttime: {
    formulas: [<>t = <Frac n="d" d="v" /></>, <>1 AU = 1.5 × 10⁸ km</>],
    vars: [[<>v</>, 'the speed of light, 3.0 × 10⁵ km/s'], [<>t</>, 'in seconds; multiply by 1 min over 60 s for minutes']],
  },
  scinote: {
    formulas: [<>a × 10<sup>n</sup>, with a from 1 to 10</>],
    vars: [[<>n &gt; 0</>, 'a big number'], [<>n &lt; 0</>, 'a number less than 1']],
  },
  metric: {
    formulas: [<>kilo = 1000 · centi: <Frac n="1" d="100" /> · milli: <Frac n="1" d="1000" /></>],
    vars: [[<>to a smaller unit</>, 'the number gets bigger'], [<>to a bigger unit</>, 'the number gets smaller']],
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
    vars: [[<>E</>, 'energy, in kilowatt-hours (kWh)'], [<>P</>, 'power, in kilowatts (kW): watts divided by 1000'], [<>t</>, 'time, in hours (h)']],
    learn: { slug: 'electrical-power', title: 'Electrical power' },
  },
  efficiency: {
    formulas: [<>efficiency = <Frac n="useful energy out" d="total energy in" /> × 100%</>],
    vars: [[<>useful energy out</>, 'the energy in the form you want (light from a bulb, motion from a motor)'], [<>total energy in</>, 'all the electrical energy used']],
  },
  remthm: {
    formulas: [<>when P(x) is divided by (x − a), remainder = P(a)</>],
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
  growthvars: {
    formulas: [<>A = A₀(1 + r)<sup>t</sup></>, <>A = A₀(<Frac n="1" d="2" />)<sup><Frac n="t" d="h" /></sup></>],
    vars: [[<>A</>, 'the amount at time t'], [<>A₀</>, 'the starting amount'], [<>r</>, 'the growth rate as a decimal'], [<>h</>, 'the half-life'], [<>t</>, 'time']],
    learn: { slug: 'exponential', title: 'Exponential growth' },
  },
  richter: {
    formulas: [<>M = log <Par><Frac n="I" d="I₀" /></Par></>, <>M₂ − M₁ = log <Par><Frac n="I₂" d="I₁" /></Par></>, <><Frac n="I₂" d="I₁" /> = 10<sup>M₂ − M₁</sup></>],
    vars: [[<>M</>, 'the magnitude'], [<>I</>, 'the intensity of the earthquake'], [<>I₀</>, 'the intensity of a standard, barely measurable earthquake']],
    learn: { slug: 'log-scales', title: 'Log scales' },
  },
  decibel: {
    formulas: [<>β = 10 log <Par><Frac n="I" d="I₀" /></Par></>, <>β₂ − β₁ = 10 log <Par><Frac n="I₂" d="I₁" /></Par></>, <><Frac n="I₂" d="I₁" /> = 10<sup><Frac n="β₂ − β₁" d="10" /></sup></>],
    vars: [[<>β</>, 'the sound level in decibels (dB)'], [<>I</>, 'the intensity of the sound, in W/m²'], [<>I₀</>, '10⁻¹² W/m², about the quietest sound you can hear']],
    learn: { slug: 'log-scales', title: 'Log scales' },
  },
  phscale: {
    formulas: [<>pH = −log [H⁺]</>, <>[H⁺] = 10<sup>−pH</sup></>, <>pH₁ − pH₂ = log <Par><Frac n="[H⁺]₂" d="[H⁺]₁" /></Par></>],
    vars: [[<>[H⁺]</>, 'the concentration of hydrogen ions, in mol/L']],
    learn: { slug: 'log-scales', title: 'Log scales' },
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
  compexpr: {
    formulas: [<>(f ∘ g)(x) = f(g(x))</>],
    vars: [[<>g</>, 'the inside function: it goes first'], [<>f</>, 'the outside function: replace every x in it with all of g(x)']],
    learn: { slug: 'composite-functions', title: 'Composite functions' },
  },
  compdom: {
    formulas: [<>domain of f(g(x)): every x allowed in g, with g(x) allowed in f</>],
    vars: [[<>√u</>, 'needs u ≥ 0'], [<Frac key="r" n="1" d="u" />, 'needs u ≠ 0']],
    learn: { slug: 'composite-functions', title: 'Composite functions' },
  },
  iroc: {
    formulas: [<>IROC ≈ <Frac n="f(a + h) − f(a)" d="h" />, for a very small h</>],
    vars: [[<>a</>, 'the point where you want the slope of the tangent'], [<>h</>, 'the width of the secant, e.g. 0.001']],
    learn: { slug: 'rates-of-change', title: 'Rates of change' },
  },
  qroots2: {
    formulas: [<>x = <Frac n={<>−b ± √(b² − 4ac)</>} d="2a" /></>],
    vars: [[<>a, b, c</>, 'from ax² + bx + c = 0 (move everything to one side first)']],
    learn: { slug: 'quadratic-formula', title: 'The quadratic formula' },
  },
  disc2: {
    formulas: [<>D = b² − 4ac</>],
    vars: [[<>D &gt; 0</>, 'two real roots'], [<>D = 0</>, 'one real root (the vertex touches the x-axis)'], [<>D &lt; 0</>, 'no real roots']],
    learn: { slug: 'quadratic-formula', title: 'The quadratic formula' },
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
    learn: { slug: 'first-principles', title: 'The definition of the derivative' },
  },
  pow12: {
    formulas: [<><Frac n="d" d="dx" />xⁿ = nxⁿ⁻¹</>, <><Frac n="d" d="dx" />c = 0</>],
    vars: [[<>n</>, <>any real exponent: write √x as x to the one half and <Frac n="c" d="xⁿ" /> as cx⁻ⁿ first</>], [<>c</>, 'a constant']],
    learn: { slug: 'power-rule', title: 'Power rule' },
  },
  prodquot12: {
    formulas: [<>(uv)′ = u′v + uv′</>, <><Par><Frac n="u" d="v" /></Par>′ = <Frac n="u′v − uv′" d="v²" /></>],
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
