import { discreteKinds } from './mcr3u/discrete'
import { applicationKinds } from './mcv4u/applications'
import { derivativeKinds } from './mcv4u/derivatives'
import { vectorKinds } from './mcv4u/vectors'
import { algebraKinds9 } from './mth1w/algebra'
import { geometryKinds9 } from './mth1w/geometry'
import { numberKinds9 } from './mth1w/number'
import { geometryKinds10 } from './mpm2d/geometry'
import { quadKinds10 } from './mpm2d/quadratics'
import { trigKinds10 } from './mpm2d/trig'
import { logKinds } from './mhf4u/logs'
import { polynomialKinds } from './mhf4u/polynomials'
import { rateKinds } from './mhf4u/rates'
import { biologyKinds } from './snc1w/biology'
import { chemistryKinds } from './snc1w/chemistry'
import { electricityKinds } from './snc1w/electricity'
import { spaceKinds } from './snc1w/space'
import { exponentialKinds } from './mcr3u/exponential'
import { functionKinds } from './mcr3u/functions'
import { trigKinds11 } from './mcr3u/trig'
import { sequenceKinds } from './sequences'
import { trigEquation11, trigEquation12 } from './trigEquations'
import { trigIdentity11, trigIdentity12 } from './trigIdentities'
import type { Kind } from './types'

/** Every unlimited practice set. Each gets its own page at /practice/<slug>, listed on the Practice tab. */
export type PracticeSetInfo = {
  slug: string
  grade: string
  course: string
  title: string
  blurb: string
  kinds: Kind[]
  /** the topic pages that teach this, for a "learn it first" link */
  learn: { slug: string; title: string }[]
  /** shown as the big card at the top of its grade */
  featured?: boolean
}

const relabel = (kinds: Kind[], group: string, labels: Record<string, string> = {}): Kind[] =>
  kinds.map((k) => ({ ...k, group, label: labels[k.id] ?? k.label }))

/* ---------- Grade 11 (MCR3U), one set per strand ---------- */
/**
 * Focus-picker headings: small and specific (1 to 4 closely related types each), so students can find exactly what
 * they want to practice. Kinds keep their own group if they aren't listed here.
 */
const TOPIC: Record<string, string> = {
  // functions
  domrange: 'Domain, range & notation', notation: 'Domain, range & notation',
  inverse: 'Inverses', transform: 'Transformations',
  quadmax: 'Quadratic applications', linepar: 'Quadratic applications',
  rational: 'Rational expressions', radicals: 'Radicals',
  // exponential
  explaws: 'Exponent laws', expeq: 'Exponential equations', growth: 'Growth & decay', expgraph: 'Exponential graphs',
  // discrete
  arules: 'Arithmetic sequences', aterm: 'Arithmetic sequences', which: 'Arithmetic sequences',
  grules: 'Geometric sequences', gterm: 'Geometric sequences',
  r2e: 'Recursive & explicit', e2r: 'Recursive & explicit', classify: 'Recursive & explicit',
  aseries: 'Series', gseries: 'Series',
  qterms: 'Quadratic & other sequences', rterms: 'Quadratic & other sequences', qform: 'Quadratic & other sequences',
  pascal: 'Pascal’s triangle',
  interest: 'Compound interest & annuities', annuity: 'Compound interest & annuities',
  // trigonometry (Grade 11)
  special: 'Special angles', terminal: 'Terminal arm',
  laws: 'Sine & cosine law', ambig: 'Ambiguous case',
  sinprops: 'Sinusoidal graphs', fourways: 'Sinusoidal graphs', ferris: 'Sinusoidal models',
  quot: 'Identity proofs', pyth: 'Identity proofs', conj: 'Identity proofs', cd: 'Identity proofs',
  simp: 'Simplify & spot identities', spot: 'Simplify & spot identities',
  basic: 'Basic trig equations', lin: 'Basic trig equations',
  quad: 'Factoring trig equations', sq: 'Factoring trig equations', sub: 'Factoring trig equations',
  // trigonometry (Grade 12)
  exact: 'Compound & double angle values', dbl: 'Compound & double angle values',
  cproof: 'Identity proofs', dproof: 'Identity proofs', spot12: 'Spot the identity',
  linr: 'Linear equations (radians)',
  quadr: 'Factoring equations (radians)', sqr: 'Factoring equations (radians)', subr: 'Factoring equations (radians)',
  dbleq: 'Double angle equations',
  // Grade 9 science: chemistry
  particle: 'Particle theory & states', states: 'Particle theory & states',
  mixtures: 'Pure substances & mixtures',
  changes: 'Physical & chemical', props: 'Physical & chemical',
  density: 'Density',
  atom: 'Atoms', bohr: 'Atoms',
  family: 'Periodic table', ptable: 'Periodic table',
  ions: 'Ions & compounds', ionic: 'Ions & compounds', ionname: 'Ions & compounds', formcount: 'Ions & compounds',
  // Grade 9 science: biology
  biotic: 'Ecosystems & food chains', roles: 'Ecosystems & food chains',
  energy10: 'Energy flow', cycles: 'Photosynthesis & cycles',
  symbiosis: 'Populations & relationships', popchange: 'Populations & relationships',
  biomag: 'Human impact', terms: 'Human impact',
  // Grade 9 science: space
  objects: 'Solar system', planets: 'Solar system',
  stars: 'Stars & the Sun', motions: 'Earth, Moon & Sun', lightyear: 'Distances in space', explore: 'Space exploration',
  // MHF4U: polynomial and rational functions
  endbeh: 'Polynomial graphs', polya: 'Polynomial graphs',
  remthm: 'Remainder & factor theorems', factthm: 'Remainder & factor theorems',
  polyineq: 'Polynomial inequalities', ratasym: 'Rational functions',
  logeval: 'Logarithms', logform: 'Logarithms', loglaws: 'Laws of logarithms',
  expsolve: 'Exponential & log equations', logeq: 'Exponential & log equations', halflife: 'Growth & decay with logs',
  aroc: 'Rates of change', iroc: 'Rates of change',
  compval: 'Combining functions', compexpr: 'Combining functions', evenodd: 'Even & odd functions',
  // Grade 12 MCV4U
  lim12: 'Limits & first principles', fp12: 'Limits & first principles',
  pow12: 'Derivative rules', prodquot12: 'Derivative rules', chain12: 'Chain rule', transc12: 'Exponential, log & trig derivatives', tangent12: 'Tangent lines',
  crit12: 'Curve sketching', incdec12: 'Curve sketching', concave12: 'Curve sketching',
  opt12: 'Optimization', rr12: 'Related rates', motion12: 'Motion',
  vecops12: 'Vectors', dot12: 'Dot & cross products', cross12: 'Dot & cross products', line12: 'Lines & planes', plane12: 'Lines & planes',
  // Grade 9 (MTH1W)
  order9: 'Integers & exponents', explaw9: 'Integers & exponents', ratio9: 'Fractions, ratios & percent', percent9: 'Fractions, ratios & percent',
  money9: 'Financial literacy',
  simplify9: 'Expressions & equations', solve9: 'Expressions & equations', rearr9: 'Expressions & equations',
  slope9: 'Slope & lines', eqline9: 'Slope & lines', variation9: 'Linear relations', firstdiff9: 'Linear relations',
  pyth9: 'Triangles & angles', angles9: 'Triangles & angles', circle9: 'Circles', vol9: 'Volume & surface area', surf9: 'Volume & surface area',
  // Grade 10 (MPM2D)
  expand2: 'Expanding & factoring', factor2: 'Expanding & factoring',
  vform2: 'Vertex form', qroots2: 'Solving quadratics', disc2: 'Solving quadratics', proj2: 'Quadratic word problems',
  sys2: 'Linear systems', syswd2: 'Linear systems',
  mid2: 'Midpoint & length', dist2: 'Midpoint & length', perp2: 'Lines & circles', circle2: 'Lines & circles', geoterms: 'Triangle centres',
  similar2: 'Similar triangles', trigside2: 'Right-triangle trig', trigangle2: 'Right-triangle trig', sinelaw2: 'Sine & cosine law', coslaw2: 'Sine & cosine law',
  // Grade 9 science: physics (electricity)
  charging: 'Static electricity', static: 'Static electricity',
  ohm: 'Ohm’s law', rtotal: 'Series & parallel', rules: 'Series & parallel',
  power: 'Power & energy cost', cost: 'Power & energy cost', efficiency: 'Power & energy cost',
}

/** Grade 9 science exam review: every strand in the teacher's order, topics labelled "Strand · topic" */
const SCIENCE9: [string, Kind[]][] = [['Chemistry', chemistryKinds], ['Biology', biologyKinds], ['Space', spaceKinds], ['Physics', electricityKinds]]
const topics = (kinds: Kind[]): Kind[] => kinds.map((k) => ({ ...k, group: TOPIC[k.id] ?? k.group }))

const functions11 = functionKinds
const exponential11 = exponentialKinds
const discrete11 = [
  ...relabel(sequenceKinds, 'Sequences', {
    arules: 'Arithmetic: all three rules', aterm: 'Arithmetic: far-away term', which: 'Which term is it?',
    grules: 'Geometric: all three rules', gterm: 'Geometric: far-away term',
  }),
  ...discreteKinds,
]
// trig equations in degrees, including the factoring ones (strictly MHF4U, kept here because the exam asks for them)
const trig11 = [
  ...trigKinds11,
  ...relabel(trigIdentity11, 'Identities'),
  ...relabel(trigEquation11, 'Equations', {
    basic: 'Find every angle',
    lin: 'Find every angle (two steps)',
    quad: 'Factor a quadratic',
    sq: 'Squared ratio: ±',
    sub: 'Use sin² + cos² = 1',
  }),
]

const STRANDS: [string, Kind[]][] = [['Functions', functions11], ['Exponential', exponential11], ['Discrete', discrete11], ['Trigonometry', trig11]]
/** Exam review keeps the specific topics, labelled with their unit: "Discrete · Series" */
/** Grade 12 (MHF4U) exam review: every strand, "Unit · topic" */
const MHF4U: [string, Kind[]][] = [['Polynomials', polynomialKinds], ['Logarithms', logKinds], ['Trigonometry', [...trigIdentity12, ...trigEquation12]], ['Rates & combining', rateKinds]]
/** Grade 12 (MCV4U) exam review */
const MCV4U: [string, Kind[]][] = [['Derivatives', derivativeKinds], ['Applications', applicationKinds], ['Vectors', vectorKinds]]
/** Grade 9 (MTH1W) exam review */
const MTH1W: [string, Kind[]][] = [['Number', numberKinds9], ['Algebra', algebraKinds9], ['Geometry', geometryKinds9]]
/** Grade 10 (MPM2D) exam review */
const MPM2D: [string, Kind[]][] = [['Linear systems & geometry', geometryKinds10], ['Quadratics', quadKinds10], ['Trigonometry', trigKinds10]]
const examKinds = STRANDS.flatMap(([strand, kinds]) => topics(kinds).map((k) => ({ ...k, group: `${strand} · ${k.group}` })))

export const PRACTICE_SETS: PracticeSetInfo[] = [
  {
    slug: 'exam-9', grade: 'Grade 9', course: 'MTH1W Mathematics', title: 'Exam review: everything', featured: true,
    blurb: 'Every MTH1W question type mixed together, like the real exam. Use Focus to narrow it to the units you need.',
    kinds: MTH1W.flatMap(([strand, kinds]) => topics(kinds).map((k) => ({ ...k, group: `${strand} · ${k.group}` }))),
    learn: [],
  },
  {
    slug: 'number-9', grade: 'Grade 9', course: 'MTH1W Mathematics', title: 'Number & financial literacy',
    blurb: 'Integers and order of operations, exponent laws, fractions, ratios, percent, unit prices, interest and budgets.',
    kinds: topics(numberKinds9),
    learn: [{ slug: 'exponential', title: 'Exponent laws' }],
  },
  {
    slug: 'algebra-9', grade: 'Grade 9', course: 'MTH1W Mathematics', title: 'Algebra & linear relations',
    blurb: 'Simplifying, solving equations, rearranging formulas, slope, equations of lines, variation and first differences.',
    kinds: topics(algebraKinds9),
    learn: [{ slug: 'slope', title: 'Slope' }, { slug: 'algebra-tiles', title: 'Algebra tiles' }],
  },
  {
    slug: 'geometry-9', grade: 'Grade 9', course: 'MTH1W Mathematics', title: 'Geometry & measurement',
    blurb: 'The Pythagorean theorem, angle relationships, circles, volume and surface area.',
    kinds: topics(geometryKinds9),
    learn: [{ slug: 'pythagoras', title: 'Pythagoras' }, { slug: 'angle-sum', title: 'Triangle angle sum' }, { slug: 'circle-area', title: 'Area of a circle' }, { slug: 'area-volume', title: 'Area & volume' }],
  },
  {
    slug: 'exam-10', grade: 'Grade 10', course: 'MPM2D Principles of Mathematics', title: 'Exam review: everything', featured: true,
    blurb: 'Every MPM2D question type mixed together, like the real exam. Use Focus to narrow it to the units you need.',
    kinds: MPM2D.flatMap(([strand, kinds]) => topics(kinds).map((k) => ({ ...k, group: `${strand} · ${k.group}` }))),
    learn: [],
  },
  {
    slug: 'geometry-10', grade: 'Grade 10', course: 'MPM2D Principles of Mathematics', title: 'Linear systems & analytic geometry',
    blurb: 'Solving linear systems and word problems, midpoint, length, perpendicular lines, circles, and triangle centres.',
    kinds: topics(geometryKinds10),
    learn: [{ slug: 'linear-systems', title: 'Linear systems' }, { slug: 'slope', title: 'Slope' }, { slug: 'pythagoras', title: 'Pythagoras' }],
  },
  {
    slug: 'quadratics-10', grade: 'Grade 10', course: 'MPM2D Principles of Mathematics', title: 'Quadratics',
    blurb: 'Expanding, factoring, vertex form and completing the square, the quadratic formula, the discriminant, and projectiles.',
    kinds: topics(quadKinds10),
    learn: [{ slug: 'algebra-tiles', title: 'Expanding & factoring' }, { slug: 'completing-square', title: 'Completing the square' }],
  },
  {
    slug: 'trig-10', grade: 'Grade 10', course: 'MPM2D Principles of Mathematics', title: 'Trigonometry',
    blurb: 'Similar triangles, finding sides and angles with SOH CAH TOA, and the sine and cosine laws in acute triangles.',
    kinds: topics(trigKinds10),
    learn: [{ slug: 'trig-ratios', title: 'Trig ratios' }, { slug: 'sine-cosine-law', title: 'Sine & cosine law' }],
  },
  {
    slug: 'exam-11', grade: 'Grade 11', course: 'MCR3U Functions', title: 'Exam review: everything', featured: true,
    blurb: 'Every MCR3U question type mixed together, like the real exam. Use Focus to narrow it to the units you need.',
    kinds: examKinds,
    learn: [],
  },
  {
    slug: 'functions-11', grade: 'Grade 11', course: 'MCR3U Functions', title: 'Functions',
    blurb: 'Domain and range, notation, inverses, transformations, quadratics, rational expressions and radicals.',
    kinds: topics(functions11),
    learn: [{ slug: 'functions', title: 'What is a function?' }, { slug: 'transformations', title: 'Transformations' }, { slug: 'inverse-functions', title: 'Inverse functions' }],
  },
  {
    slug: 'exponential-11', grade: 'Grade 11', course: 'MCR3U Functions', title: 'Exponential functions',
    blurb: 'Exponent laws and rational exponents, equations with a common base, growth and decay problems, and graphs.',
    kinds: topics(exponential11),
    learn: [{ slug: 'exponential', title: 'Exponential growth' }],
  },
  {
    slug: 'discrete-11', grade: 'Grade 11', course: 'MCR3U Functions', title: 'Discrete functions',
    blurb: 'Sequences (including quadratic and recursive ones), series, Pascal’s triangle, compound interest and annuities.',
    kinds: topics(discrete11),
    learn: [{ slug: 'arithmetic-series', title: 'Arithmetic series' }, { slug: 'geometric-series', title: 'Geometric series' }, { slug: 'pascals-triangle', title: 'Pascal’s triangle' }, { slug: 'annuities', title: 'Annuities' }],
  },
  {
    slug: 'trig-11', grade: 'Grade 11', course: 'MCR3U Functions', title: 'Trigonometry',
    blurb: 'Special angles, the sine and cosine laws, identities, trig equations, and sinusoidal functions.',
    kinds: topics(trig11),
    learn: [{ slug: 'unit-circle', title: 'Unit circle' }, { slug: 'sine-cosine-law', title: 'Sine & cosine law' }, { slug: 'sinusoidal', title: 'Sinusoidal functions' }],
  },
  {
    slug: 'exam-12-mhf4u', grade: 'Grade 12', course: 'MHF4U Advanced Functions', title: 'Advanced Functions exam review', featured: true,
    blurb: 'Every MHF4U question type mixed together, like the real exam. Use Focus to narrow it to the units you need.',
    kinds: MHF4U.flatMap(([strand, kinds]) => topics(kinds).map((k) => ({ ...k, group: `${strand} · ${k.group}` }))),
    learn: [],
  },
  {
    slug: 'polynomials-12', grade: 'Grade 12', course: 'MHF4U Advanced Functions', title: 'Polynomial & rational functions',
    blurb: 'End behaviour, equations from zeros, the remainder and factor theorems, inequalities, and asymptotes.',
    kinds: topics(polynomialKinds),
    learn: [{ slug: 'polynomials', title: 'Polynomials' }, { slug: 'factor-theorem', title: 'Factor theorem' }, { slug: 'rational-functions', title: 'Rational functions' }],
  },
  {
    slug: 'logs-12', grade: 'Grade 12', course: 'MHF4U Advanced Functions', title: 'Exponential & logarithmic functions',
    blurb: 'Evaluating logs, switching forms, the log laws, solving equations with logs, and doubling and half-life.',
    kinds: topics(logKinds),
    learn: [{ slug: 'logarithms', title: 'Logarithms' }, { slug: 'exponential', title: 'Exponential growth' }],
  },
  {
    slug: 'trig-12', grade: 'Grade 12', course: 'MHF4U Advanced Functions', title: 'Trigonometry',
    blurb: 'Compound and double angles, proofs, and solving equations in radians.',
    kinds: topics([...trigIdentity12, ...trigEquation12]),
    learn: [{ slug: 'unit-circle', title: 'Unit circle' }],
  },
  {
    slug: 'rates-12', grade: 'Grade 12', course: 'MHF4U Advanced Functions', title: 'Rates of change & combining functions',
    blurb: 'Average and instantaneous rates of change, sums, products and compositions, and even and odd functions.',
    kinds: topics(rateKinds),
    learn: [{ slug: 'rates-of-change', title: 'Rates of change' }, { slug: 'combining-functions', title: 'Combining functions' }],
  },
  {
    slug: 'exam-12-mcv4u', grade: 'Grade 12', course: 'MCV4U Calculus and Vectors', title: 'Calculus & Vectors exam review', featured: true,
    blurb: 'Every MCV4U question type mixed together, like the real exam. Use Focus to narrow it to the units you need.',
    kinds: MCV4U.flatMap(([strand, kinds]) => topics(kinds).map((k) => ({ ...k, group: `${strand} · ${k.group}` }))),
    learn: [],
  },
  {
    slug: 'derivatives-12', grade: 'Grade 12', course: 'MCV4U Calculus and Vectors', title: 'Limits & derivatives',
    blurb: 'Limits, first principles, the power, product, quotient and chain rules, exponential, log and trig derivatives, and tangent lines.',
    kinds: topics(derivativeKinds),
    learn: [{ slug: 'limits', title: 'Limits' }, { slug: 'power-rule', title: 'Power rule' }],
  },
  {
    slug: 'applications-12', grade: 'Grade 12', course: 'MCV4U Calculus and Vectors', title: 'Applications of derivatives',
    blurb: 'Critical points, increasing and decreasing, concavity, optimization, related rates, and motion.',
    kinds: topics(applicationKinds),
    learn: [{ slug: 'optimization', title: 'Optimization' }, { slug: 'related-rates', title: 'Related rates' }],
  },
  {
    slug: 'vectors-12', grade: 'Grade 12', course: 'MCV4U Calculus and Vectors', title: 'Vectors, lines & planes',
    blurb: 'Vector operations and magnitude, dot and cross products, angles and areas, lines in 3-space, and planes.',
    kinds: topics(vectorKinds),
    learn: [],
  },
  {
    slug: 'exam-9-science', grade: 'Grade 9 Science', course: 'SNC1W Science', title: 'Final exam review: everything', featured: true,
    blurb: 'Every SNC1W question type mixed together: Chemistry, Biology, Space and Physics. Use Focus to narrow it to the units you need.',
    kinds: SCIENCE9.flatMap(([strand, kinds]) => topics(kinds).map((k) => ({ ...k, group: `${strand} · ${k.group}` }))),
    learn: [],
  },
  {
    slug: 'chemistry-9', grade: 'Grade 9 Science', course: 'SNC1W Science', title: 'Chemistry',
    blurb: 'Particle theory, mixtures, physical and chemical changes, density, atoms and Bohr–Rutherford diagrams, the periodic table, ions and compounds.',
    kinds: topics(chemistryKinds),
    learn: [],
  },
  {
    slug: 'biology-9', grade: 'Grade 9 Science', course: 'SNC1W Science', title: 'Biology',
    blurb: 'Sustainable ecosystems: food chains, the 10% rule, photosynthesis and nutrient cycles, populations, and human impact.',
    kinds: topics(biologyKinds),
    learn: [],
  },
  {
    slug: 'space-9', grade: 'Grade 9 Science', course: 'SNC1W Science', title: 'Space',
    blurb: 'Objects in space and the planets, stars and the Sun, seasons, phases, eclipses and tides, light-years, and space exploration.',
    kinds: topics(spaceKinds),
    learn: [],
  },
  {
    slug: 'physics-9', grade: 'Grade 9 Science', course: 'SNC1W Science', title: 'Physics: electricity',
    blurb: 'Static electricity, Ohm’s law, series and parallel circuits, power, the cost of electricity, and efficiency.',
    kinds: topics(electricityKinds),
    learn: [{ slug: 'static-electricity', title: 'Static electricity' }, { slug: 'ohms-law', title: 'Ohm’s law' }, { slug: 'series-parallel', title: 'Series & parallel' }, { slug: 'electrical-power', title: 'Electrical power' }],
  },
]
