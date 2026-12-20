import { discreteKinds } from './mcr3u/discrete'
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
}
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
const examKinds = STRANDS.flatMap(([strand, kinds]) => topics(kinds).map((k) => ({ ...k, group: `${strand} · ${k.group}` })))

export const PRACTICE_SETS: PracticeSetInfo[] = [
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
    slug: 'trig-12', grade: 'Grade 12', course: 'MHF4U Advanced Functions', title: 'Trigonometry',
    blurb: 'Compound and double angles, proofs, and solving equations in radians.',
    kinds: topics([...trigIdentity12, ...trigEquation12]),
    learn: [{ slug: 'unit-circle', title: 'Unit circle' }],
  },
]
