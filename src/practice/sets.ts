import { discreteKinds } from './mcr3u/discrete'
import { applicationKinds } from './mcv4u/applications'
import { derivativeKinds } from './mcv4u/derivatives'
import { vectorKinds } from './mcv4u/vectors'
import { countingKinds } from './mdm4u/counting'
import { distributionKinds } from './mdm4u/distributions'
import { statisticsKinds } from './mdm4u/statistics'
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
import { skillsKinds } from './snc1w/skills'
import { spaceKinds } from './snc1w/space'
import { fma8Kinds } from './sph3u/fma8'
import { energyKinds } from './sph3u/energy'
import { forcesKinds } from './sph3u/forces'
import { kinematicsKinds } from './sph3u/kinematics'
import { exponentialKinds } from './mcr3u/exponential'
import { functionKinds } from './mcr3u/functions'
import { trigKinds11 } from './mcr3u/trig'
import { sinusoidKinds11 } from './mcr3u/sinusoids'
import { trigExtraKinds11 } from './mcr3u/trigextra'
import { castKinds11 } from './mcr3u/cast'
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
  cliff3d: '3-D: right triangles first', pole3d: '3-D: right triangles first',
  heli: '3-D: ground triangle first', tower3d: '3-D: ground triangle first',
  pyramid3d: '3-D: solids',
  specper: 'Special angles', castterm: 'Terminal arm', castneg: 'CAST', castangle: 'CAST',
  receq: 'Basic trig equations', shifteq: 'Shifted-angle equations',
  angleinfo: 'Angles in standard position', exactany: 'Angles in standard position', ratiosign: 'Terminal arm',
  signs11: 'Signs & exact expressions', exactexpr: 'Signs & exact expressions', solvecast: 'Solve with CAST', isolate: 'Solve with CAST',
  sinprops: 'Sinusoidal equations', factork: 'Sinusoidal equations',
  graphfeat: 'Sinusoidal graphs', farval: 'Sinusoidal graphs',
  fourways: 'Least phase shift', sincos: 'Least phase shift',
  ferris: 'Sinusoidal models', sinapp: 'Sinusoidal models',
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
  ions: 'Ions & compounds', ionic: 'Ions & compounds', ionname: 'Ions & compounds', formcount: 'Molecules & formulas',
  atomhist: 'Atomic theory', lewis: 'Atoms', molecules: 'Molecules & formulas', uses: 'Uses & impacts',
  // Grade 9 science: biology
  biotic: 'Ecosystems & food chains', roles: 'Ecosystems & food chains',
  energy10: 'Energy flow', cycles: 'Photosynthesis & cycles',
  symbiosis: 'Populations & relationships', popchange: 'Populations & relationships',
  biomag: 'Human impact', terms: 'Human impact', sustain: 'Human impact',
  spheres: 'Ecosystems & food chains', ecohealth: 'Ecosystem health', climate: 'Climate change',
  // Grade 9 science: space
  objects: 'Solar system', planets: 'Solar system',
  stars: 'Stars & the Sun', motions: 'Earth, Moon & Sun', lightyear: 'Distances in space', explore: 'Space exploration',
  lighttime: 'Distances in space', sky: 'Earth, Moon & Sun', origin: 'Origin of the universe', canada: 'Space exploration',
  // Grade 9 science: STEM skills (Strand A)
  scinote: 'Measurement', metric: 'Measurement', inquiry: 'Investigation & safety', safety: 'Investigation & safety',
  // MHF4U: polynomial and rational functions
  endbeh: 'Polynomial graphs', polya: 'Polynomial graphs',
  remthm: 'Remainder & factor theorems', factthm: 'Remainder & factor theorems',
  polyineq: 'Polynomial inequalities', ratasym: 'Rational functions',
  logeval: 'Logarithms', logform: 'Logarithms', loglaws: 'Laws of logarithms',
  expsolve: 'Exponential & log equations', logeq: 'Exponential & log equations', halflife: 'Growth & decay with logs', growthvars: 'Growth & decay with logs', richter: 'Logarithmic scales', decibel: 'Logarithmic scales', phscale: 'Logarithmic scales',
  aroc: 'Rates of change', iroc: 'Rates of change',
  compval: 'Combining functions', compexpr: 'Composite functions', compdom: 'Composite functions', decomp: 'Composite functions', evenodd: 'Even & odd functions',
  // Grade 12 MDM4U
  factdm: 'Permutations', permdm: 'Permutations', identdm: 'Permutations', combdm: 'Combinations', pathdm: 'Combinations',
  probdm: 'Probability', condm: 'Probability',
  evdm: 'Expected value', binomdm: 'Binomial & hypergeometric', hyperdm: 'Binomial & hypergeometric', normdm: 'Normal distribution',
  sampledm: 'Data & sampling', centdm: 'One-variable statistics', sddm: 'One-variable statistics', zdm: 'One-variable statistics',
  corrdm: 'Two-variable statistics', regdm: 'Two-variable statistics',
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
  charging: 'Static electricity', static: 'Static electricity', induction: 'Static electricity',
  circuit: 'Circuits', ohmconv: 'Ohm’s law', etransform: 'Energy & sources', sources: 'Energy & sources',
  ohm: 'Ohm’s law', rtotal: 'Series & parallel', rules: 'Series & parallel',
  power: 'Power & energy cost', cost: 'Power & energy cost', efficiency: 'Power & energy cost',
  // Grade 11 physics (SPH3U): kinematics, in the order of the lessons
  kdist: 'Distance & displacement', kspeed: 'Speed & velocity', kconv: 'Speed & velocity',
  kdt: 'Position–time graphs', kaccel: 'Acceleration & v–t graphs', kvt: 'Acceleration & v–t graphs',
  keq: 'Kinematic equations', kfall: 'Free fall', kvec: 'Vectors in 2-D', kvecob: 'Vectors in 2-D',
  // Grade 11 physics (SPH3U): forces
  fnet: 'Net force & first law', feq: 'Net force & first law', fma: 'Second law', fmany: 'Second law',
  fweight: 'Weight & normal force', felev: 'Weight & normal force', ffric: 'Friction', fthird: 'Third law',
  fa8: 'F = ma', ff8: 'F = ma', fm8: 'F = ma', fcmp8: 'More force, more mass', funit8: 'More force, more mass',
  ework: 'Work', ekin: 'Kinetic & potential energy', ewet: 'Kinetic & potential energy', econs: 'Conservation of energy',
  epower: 'Power & efficiency', ekwh: 'Power & efficiency', eeff: 'Power & efficiency',
  eheat: 'Heat & temperature', eshc: 'Specific & latent heat', elatent: 'Specific & latent heat',
  enuc: 'Nuclear physics', ehalf: 'Nuclear physics', emc2: 'Nuclear physics',
  fconn: 'Connected objects & pulleys', fpulley: 'Connected objects & pulleys', fmotion: 'Forces & motion',
}

/** Grade 9 science exam review: every strand in the teacher's order, topics labelled "Strand · topic" */
const SCIENCE9: [string, Kind[]][] = [['Skills', skillsKinds], ['Chemistry', chemistryKinds], ['Biology', biologyKinds], ['Space', spaceKinds], ['Physics', electricityKinds]]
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
/** short names for the Grade 11 trig picker (the topic heading already says what the group is) */
const TRIG11_NAMES: Record<string, string> = {
  special: 'Exact values', specper: 'Triangle from its perimeter', terminal: 'Point on the terminal arm', castterm: 'One ratio and a quadrant',
  castneg: 'Negative angles', castangle: 'Exact values with CAST', laws: 'Sine & cosine law', ambig: 'Ambiguous case',
  cliff3d: 'Boats from a cliff', pole3d: 'Pole and guy wires', heli: 'Helicopter', tower3d: 'Tower', pyramid3d: 'Pyramid',
  sinprops: 'Properties from the equation', factork: 'Factor out k', graphfeat: 'Equation from a graph', farval: 'Value far along',
  fourways: 'Four equations', sincos: 'Sine ↔ cosine', ferris: 'Ferris wheel', sinapp: 'Tides, seasons, wheels',
  quot: 'Quotient & reciprocal', pyth: 'Pythagorean', conj: 'Conjugate', cd: 'Common denominator', simp: 'Simplify', spot: 'Spot the identity',
  basic: 'Find every angle', lin: 'Two-step equations', receq: 'Reciprocal ratios', quad: 'Factor a quadratic', sq: 'Squared ratio', sub: 'Use sin² + cos² = 1', shifteq: 'Shifted angle',
}
const TRIG11_ORDER = ['special', 'specper', 'angleinfo', 'exactany', 'terminal', 'castterm', 'ratiosign', 'castneg', 'castangle', 'signs11', 'exactexpr', 'laws', 'ambig', 'cliff3d', 'pole3d', 'heli', 'tower3d', 'pyramid3d',
  'sinprops', 'factork', 'graphfeat', 'farval', 'fourways', 'sincos', 'ferris', 'sinapp']
const trig11 = ([
  ...[...trigKinds11, ...sinusoidKinds11, ...castKinds11.filter((k) => !['solvecast', 'isolate'].includes(k.id)), ...trigExtraKinds11.filter((k) => !['receq', 'shifteq'].includes(k.id))].sort((a, b) => TRIG11_ORDER.indexOf(a.id) - TRIG11_ORDER.indexOf(b.id)),
  ...relabel(trigIdentity11, 'Identities'),
  ...relabel(trigEquation11, 'Equations', {
    basic: 'Find every angle',
    lin: 'Find every angle (two steps)',
    quad: 'Factor a quadratic',
    sq: 'Squared ratio: ±',
    sub: 'Use sin² + cos² = 1',
  }),
  ...castKinds11.filter((k) => ['solvecast', 'isolate'].includes(k.id)),
  ...trigExtraKinds11.filter((k) => ['receq', 'shifteq'].includes(k.id)),
]).map((k) => ({ ...k, label: TRIG11_NAMES[k.id] ?? k.label }))

const STRANDS: [string, Kind[]][] = [['Functions', functions11], ['Exponential', exponential11], ['Discrete', discrete11], ['Trigonometry', trig11]]
/** Exam review keeps the specific topics, labelled with their unit: "Discrete · Series" */
/** Grade 12 (MHF4U) exam review: every strand, "Unit · topic" */
const MHF4U: [string, Kind[]][] = [['Polynomials', polynomialKinds], ['Logarithms', logKinds], ['Trigonometry', [...trigIdentity12, ...trigEquation12]], ['Rates & combining', rateKinds]]
/** Grade 12 (MCV4U) exam review */
const MCV4U: [string, Kind[]][] = [['Derivatives', derivativeKinds], ['Applications', applicationKinds], ['Vectors', vectorKinds]]
/** Grade 12 (MDM4U) exam review */
const MDM4U: [string, Kind[]][] = [['Counting & probability', countingKinds], ['Distributions', distributionKinds], ['Statistics', statisticsKinds]]
/** Grade 11 physics (SPH3U) exam review */
const SPH3U: [string, Kind[]][] = [['Kinematics', kinematicsKinds], ['Forces', forcesKinds], ['Energy', energyKinds]]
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
    blurb: 'Evaluating logs, switching forms, the log laws, solving equations with logs, doubling and half-life, and the Richter, decibel and pH scales.',
    kinds: topics(logKinds),
    learn: [{ slug: 'logarithms', title: 'Logarithms' }, { slug: 'log-scales', title: 'Log scales' }, { slug: 'exponential', title: 'Exponential growth' }],
  },
  {
    slug: 'trig-12', grade: 'Grade 12', course: 'MHF4U Advanced Functions', title: 'Trigonometry',
    blurb: 'Compound and double angles, proofs, and solving equations in radians.',
    kinds: topics([...trigIdentity12, ...trigEquation12]),
    learn: [{ slug: 'unit-circle', title: 'Unit circle' }],
  },
  {
    slug: 'rates-12', grade: 'Grade 12', course: 'MHF4U Advanced Functions', title: 'Rates of change & combining functions',
    blurb: 'Average and instantaneous rates of change, sums and products, composite functions and their domains, and even and odd functions.',
    kinds: topics(rateKinds),
    learn: [{ slug: 'rates-of-change', title: 'Rates of change' }, { slug: 'combining-functions', title: 'Combining functions' }, { slug: 'composite-functions', title: 'Composite functions' }],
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
    learn: [{ slug: 'limits', title: 'Limits' }, { slug: 'first-principles', title: 'The definition of the derivative' }, { slug: 'power-rule', title: 'Power rule' }],
  },
  {
    slug: 'applications-12', grade: 'Grade 12', course: 'MCV4U Calculus and Vectors', title: 'Applications of derivatives',
    blurb: 'Critical points, increasing and decreasing, concavity, optimization, related rates, and motion.',
    kinds: topics(applicationKinds),
    learn: [{ slug: 'optimization', title: 'Optimization' }, { slug: 'related-rates', title: 'Related rates' }, { slug: 'curve-sketching', title: 'Curve sketching' }],
  },
  {
    slug: 'vectors-12', grade: 'Grade 12', course: 'MCV4U Calculus and Vectors', title: 'Vectors, lines & planes',
    blurb: 'Vector operations and magnitude, dot and cross products, angles and areas, lines in 3-space, and planes.',
    kinds: topics(vectorKinds),
    learn: [{ slug: 'vectors', title: 'Vectors' }, { slug: 'lines-planes', title: 'Lines and planes in 3-D' }],
  },
  {
    slug: 'exam-12-mdm4u', grade: 'Grade 12', course: 'MDM4U Data Management', title: 'Data Management exam review', featured: true,
    blurb: 'Every MDM4U question type mixed together, like the real exam. Use Focus to narrow it to the units you need.',
    kinds: MDM4U.flatMap(([strand, kinds]) => topics(kinds).map((k) => ({ ...k, group: `${strand} · ${k.group}` }))),
    learn: [],
  },
  {
    slug: 'counting-12', grade: 'Grade 12', course: 'MDM4U Data Management', title: 'Counting & probability',
    blurb: 'Factorials, permutations, arrangements with repeats, combinations, Pascal routes and binomials, probability by counting, and conditional probability.',
    kinds: topics(countingKinds),
    learn: [{ slug: 'permutations-combinations', title: 'Permutations & combinations' }, { slug: 'probability', title: 'Probability' }],
  },
  {
    slug: 'distributions-12', grade: 'Grade 12', course: 'MDM4U Data Management', title: 'Probability distributions',
    blurb: 'Expected value, binomial and hypergeometric distributions, and the normal distribution with z-scores.',
    kinds: topics(distributionKinds),
    learn: [{ slug: 'expected-value', title: 'Expected value' }, { slug: 'binomial-distribution', title: 'Binomial distribution' }, { slug: 'normal-curve', title: 'Normal curve' }],
  },
  {
    slug: 'statistics-12', grade: 'Grade 12', course: 'MDM4U Data Management', title: 'Statistics',
    blurb: 'Sampling and bias, kinds of variables, mean, median and mode, standard deviation, z-scores, correlation and the line of best fit.',
    kinds: topics(statisticsKinds),
    learn: [{ slug: 'standard-deviation', title: 'Standard deviation' }, { slug: 'correlation-regression', title: 'Correlation & regression' }],
  },
  {
    slug: 'forces-8', grade: 'Grade 8 Science', course: 'Grade 8 Science', title: 'Force & motion: F = ma',
    blurb: 'One force, a mass and an acceleration: find the missing one, and see what happens when you push harder or add mass.',
    kinds: topics(fma8Kinds),
    learn: [{ slug: 'newtons-second-law', title: 'Newton’s second law' }],
  },
  {
    slug: 'exam-9-science', grade: 'Grade 9 Science', course: 'SNC1W Science', title: 'Final exam review: everything', featured: true,
    blurb: 'Every SNC1W question type mixed together: Skills, Chemistry, Biology, Space and Physics. Use Focus to narrow it to the units you need.',
    kinds: SCIENCE9.flatMap(([strand, kinds]) => topics(kinds).map((k) => ({ ...k, group: `${strand} · ${k.group}` }))),
    learn: [],
  },
  {
    slug: 'skills-9', grade: 'Grade 9 Science', course: 'SNC1W Science', title: 'STEM skills',
    blurb: 'Used in every unit: scientific notation, metric conversions, variables and hypotheses, observations, and lab safety and WHMIS.',
    kinds: topics(skillsKinds),
    learn: [],
  },
  {
    slug: 'chemistry-9', grade: 'Grade 9 Science', course: 'SNC1W Science', title: 'Chemistry',
    blurb: 'Particle theory, mixtures, physical and chemical changes, density, the history of the atom, Bohr–Rutherford and Lewis diagrams, the periodic table, ions, molecules and formulas, and uses of elements.',
    kinds: topics(chemistryKinds),
    learn: [],
  },
  {
    slug: 'biology-9', grade: 'Grade 9 Science', course: 'SNC1W Science', title: 'Biology',
    blurb: 'Sustainable ecosystems and climate change: the four spheres, food chains and the 10% rule, photosynthesis and cycles, populations, biodiversity and succession, climate change, human impact and sustainable practices.',
    kinds: topics(biologyKinds),
    learn: [],
  },
  {
    slug: 'space-9', grade: 'Grade 9 Science', course: 'SNC1W Science', title: 'Space',
    blurb: 'Objects in space and the planets, stars and the Sun, seasons, phases, eclipses and constellations, AU, light-years and light travel time, the Big Bang, and Canada in space.',
    kinds: topics(spaceKinds),
    learn: [],
  },
  {
    slug: 'exam-11-physics', grade: 'Grade 11 Physics', course: 'SPH3U Physics', title: 'Physics exam review', featured: true,
    blurb: 'Every SPH3U question type from Units 1–3 mixed together, like the real exam. Use Focus to narrow it to the units you need.',
    kinds: SPH3U.flatMap(([strand, kinds]) => topics(kinds).map((k) => ({ ...k, group: `${strand} · ${k.group}` }))),
    learn: [],
  },
  {
    slug: 'kinematics-11', grade: 'Grade 11 Physics', course: 'SPH3U Physics', title: 'Unit 1: Kinematics',
    blurb: 'Distance and displacement, speed and velocity, position–time and velocity–time graphs, acceleration, the five kinematic equations, free fall, and vectors in 2-D.',
    kinds: topics(kinematicsKinds),
    learn: [{ slug: 'motion-graphs', title: 'Motion graphs' }, { slug: 'kinematic-equations', title: 'Kinematic equations' }],
  },
  {
    slug: 'forces-11', grade: 'Grade 11 Physics', course: 'SPH3U Physics', title: 'Unit 2: Forces',
    blurb: 'Free-body diagrams, Newton’s three laws, weight and normal force, elevators, friction, connected objects, pulleys, and forces with motion.',
    kinds: topics(forcesKinds),
    learn: [{ slug: 'newtons-second-law', title: 'Newton’s second law' }, { slug: 'pulleys', title: 'Connected objects & pulleys' }],
  },
  {
    slug: 'energy-11', grade: 'Grade 11 Physics', course: 'SPH3U Physics', title: 'Unit 3: Energy and Society',
    blurb: 'Work, kinetic and potential energy, conservation of energy, power, kW·h and efficiency, heat and specific heat capacity, latent heat, half-life, and E = mc².',
    kinds: topics(energyKinds),
    learn: [{ slug: 'work-energy', title: 'Work & energy' }],
  },
  {
    slug: 'physics-9', grade: 'Grade 9 Science', course: 'SNC1W Science', title: 'Physics: electricity',
    blurb: 'Static electricity and induction, circuits and meters, Ohm’s law (with mA and kΩ), series and parallel, power and cost, efficiency, energy transformations, and producing electricity.',
    kinds: topics(electricityKinds),
    learn: [{ slug: 'static-electricity', title: 'Static electricity' }, { slug: 'ohms-law', title: 'Ohm’s law' }, { slug: 'series-parallel', title: 'Series & parallel' }, { slug: 'electrical-power', title: 'Electrical power' }],
  },
]
