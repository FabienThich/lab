import type { Entry } from '../lib/search'
import { TOPICS } from '../topics'
import { PROOFS } from './index'

/** Formulas proved in a page's own Reveal, so search finds them by name: [page, name, other words students use]. */
const ON_PAGE: [page: string, name: string, also?: string][] = [
  ['pythagoras', 'Pythagorean theorem', 'missing side hypotenuse'],
  ['angle-sum', 'Angles in a triangle', 'sum 180 degrees'],
  ['circle-area', 'Area of a circle', 'pi r squared'], ['circle-area', 'Circumference of a circle', 'perimeter around 2 pi r'],
  ['area-volume', 'Surface area of a cylinder', 'net can'], ['area-volume', 'Volume of a cylinder', 'prism can'],
  ['linear-systems', 'Point of intersection', 'solving a linear system two lines cross meet'],
  ['algebra-tiles', 'Factoring a trinomial', 'product sum foil binomials'],
  ['completing-square', 'Vertex form', 'completing the square standard form'],
  ['quadratic-formula', 'Discriminant', 'number of roots b² − 4ac'],
  ['transformations', 'Mapping rule', 'a k d c transformed function points'],
  ['inverse-functions', 'Reflection in y = x', 'inverse swap'],
  ['composite-functions', 'Inverse of a composite function', 'undo f of g reverse order'],
  ['exponential', 'Zero and negative exponents', 'power of 0'], ['exponential', 'Product law of exponents', 'add exponents'],
  ['sequences', 'General term of an arithmetic sequence', 'nth term common difference'], ['sequences', 'General term of a geometric sequence', 'nth term common ratio'],
  ['arithmetic-series', 'Sum of an arithmetic series', 'sn add terms gauss'],
  ['geometric-series', 'Sum of a geometric series', 'sn add terms'], ['geometric-series', 'Infinite geometric series', 'sum to infinity converge'],
  ['compound-interest', 'Compound interest formula', 'amount principal rate compounded monthly money'],
  ['annuities', 'Future value of an annuity', 'regular deposits savings'],
  ['pascals-triangle', 'Binomial theorem', 'expansion expand (a + b)ⁿ'],
  ['unit-circle', 'Special angles', 'exact values triangles 30 45 60'],
  ['sine-cosine-law', 'Sine law', 'law of sines'], ['sine-cosine-law', 'Cosine law', 'law of cosines'], ['sine-cosine-law', 'Ambiguous case', 'sine law two triangles ssa'],
  ['sinusoidal', 'Amplitude, axis and period', 'equation of a sinusoidal function k 360'],
  ['polynomials', 'End behaviour and zeros', 'multiplicity bounce cross'],
  ['factor-theorem', 'Remainder theorem', 'dividing polynomials division'], ['factor-theorem', 'Integral zero theorem', 'rational root which values to try'],
  ['rational-functions', 'Vertical and horizontal asymptotes', 'hole'],
  ['radians', 'Arc length', 's = rθ radian'], ['radians', 'Area of a sector', 'sector area radian'], ['radians', 'Degrees to radians', 'convert conversion'],
  ['compound-angles', 'Compound angles: cosine', 'cos(A + B) sum difference identity'],
  ['logarithms', 'Log laws', 'product quotient power law of logarithms'], ['logarithms', 'Change of base', 'log different base'],
  ['log-scales', 'Richter scale', 'earthquake magnitude'], ['log-scales', 'Decibel scale', 'sound level loudness'], ['log-scales', 'pH scale', 'acid base'],
  ['rates-of-change', 'Average and instantaneous rate of change', 'aroc iroc secant tangent slope'],
  ['permutations-combinations', 'Permutations', 'npr order matters arrange'], ['permutations-combinations', 'Combinations', 'ncr choose order'], ['permutations-combinations', 'Why 0! = 1', 'zero factorial'],
  ['expected-value', 'Expected value', 'fair game e(x)'],
  ['binomial-distribution', 'Binomial probability', 'successes trials'],
  ['normal-curve', 'z-scores', 'standard score percentile'], ['normal-curve', 'Mean and standard deviation of a binomial distribution', 'np'],
  ['standard-deviation', 'Mean and variance', 'average spread sigma'],
  ['correlation-regression', 'Line of best fit', 'least squares regression'], ['correlation-regression', 'Correlation coefficient', 'r'],
  ['first-principles', 'Definition of the derivative', 'difference quotient first principles limit'],
  ['curve-sketching', 'First derivative test', 'critical points local maximum minimum increasing decreasing'], ['curve-sketching', 'Points of inflection', 'concavity second derivative'],
  ['number-e', 'The number e', 'continuous compounding limit'],
  ['vectors', 'Dot product', 'angle between vectors'], ['vectors', 'Length of a vector', 'magnitude norm'],
  ['lines-planes', 'Equation of a line in 3-D', 'vector parametric symmetric equations'], ['lines-planes', 'Equation of a plane', 'scalar cartesian normal'], ['lines-planes', 'Where a line meets a plane', 'intersection'],
]

/** other names students use for the written proofs, by id */
const ALSO: Record<string, string> = {
  distance: 'distance between two points distance formula line segment', midpoint: 'middle halfway between two points', 'right-bisector': 'perpendicular bisector', midsegment: 'midsegment',
  'circle-equation': 'radius centre origin', slope: 'rise over run steepness', 'line-equation': 'y = mx + b slope y-intercept point-slope', 'perpendicular-slopes': 'negative reciprocal right angle slopes',
  elimination: 'solving a linear system add equations', vertex: 'maximum minimum quadratic', 'perfect-square': 'squaring a binomial trinomial', 'difference-of-squares': 'factoring',
  'parallel-angles': 'alternate corresponding interior z f c transversal', 'polygon-angles': 'interior exterior sum quadrilateral pentagon hexagon', 'trig-ratios': 'soh cah toa sin cos tan',
  'pythagorean-identity': 'sin² + cos² = 1 trig identity', cast: 'quadrants reference angle', growth: 'half life doubling time', 'rational-exponents': 'fraction exponents roots radicals',
  'annuity-pv': 'loan mortgage payments', cubes: 'factoring', 'compound-sin': 'sin(A + B) sum difference identity', 'compound-tan': 'tan(A + B) sum difference identity', 'double-angles': 'sin 2x cos 2x identity',
  'sine-derivative': 'trig sin cos', 'exponential-derivative': 'e to the x', 'ln-derivative': 'natural log logarithm', 'second-derivative-test': 'local maximum minimum concavity',
  union: 'addition rule mutually exclusive or', conditional: 'given that multiplication rule', repeats: 'permutations identical letters', 'margin-of-error': 'confidence interval',
  components: 'adding vectors magnitude direction', 'cross-area': 'parallelogram area triple scalar product parallelepiped', hypergeometric: 'without replacement',
}

/** Everything the search box lists under Formulas. "?proof=main" goes to the page's Reveal. */
export const FORMULA_ENTRIES: Entry[] = [
  ...ON_PAGE.map(([page, name, also = '']) => {
    const t = TOPICS.find((x) => x.slug === page)!
    return { path: `/${page}?proof=main`, title: name, where: `${t.grade} · ${t.title}`, course: '', words: [name, also, `formula proof prove ${t.title} ${t.grade} ${t.course ?? ''}`] }
  }),
  ...PROOFS.map((p) => {
    const t = TOPICS.find((x) => x.slug === p.page)!
    return { path: `/${p.page}?proof=${p.id}`, title: p.name, where: `${p.course} · ${t.title}`, course: '', words: [p.name, ALSO[p.id] ?? '', `formula proof prove ${t.title} ${p.unit} ${p.course}`] }
  }),
]
