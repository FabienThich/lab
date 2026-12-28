import { discreteKinds } from './mcr3u/discrete'
import { applicationKinds } from './mcv4u/applications'
import { appKinds2, derivKinds2 } from './mcv4u/calcmore'
import { derivativeKinds } from './mcv4u/derivatives'
import { vectorKinds2 } from './mcv4u/vecmore'
import { vectorKinds } from './mcv4u/vectors'
import { countingKinds } from './mdm4u/counting'
import { distributionKinds } from './mdm4u/distributions'
import { distKinds2, probKinds2, statKinds2 } from './mdm4u/more'
import { statisticsKinds } from './mdm4u/statistics'
import { algebraKinds9 } from './mth1w/algebra'
import { angleKinds9 } from './mth1w/angles'
import { dataKinds9 } from './mth1w/data'
import { expressionKinds9, powerKinds9 } from './mth1w/expressions'
import { geometryKinds9 } from './mth1w/geometry'
import { lineKinds9 } from './mth1w/lines'
import { measureKinds9 } from './mth1w/measure'
import { numberKinds9 } from './mth1w/number'
import { relationKinds9 } from './mth1w/relations'
import { geometryKinds10 } from './mpm2d/geometry'
import { lineKinds10 } from './mpm2d/lines'
import { parabolaKinds10 } from './mpm2d/parabolas'
import { trigAppKinds10 } from './mpm2d/trigapps'
import { quadKinds10 } from './mpm2d/quadratics'
import { trigKinds10 } from './mpm2d/trig'
import { logKinds } from './mhf4u/logs'
import { compositeKinds } from './mhf4u/composites'
import { logKinds2, radianKinds, rateKinds2 } from './mhf4u/logtrig'
import { polyKinds2 } from './mhf4u/polymore'
import { polynomialKinds } from './mhf4u/polynomials'
import { rateKinds } from './mhf4u/rates'
import { biologyKinds } from './snc1w/biology'
import { chemistryKinds2 } from './snc1w/chemmore'
import { chemistryKinds } from './snc1w/chemistry'
import { electricityKinds2 } from './snc1w/circuits'
import { biologyKinds2, spaceKinds2 } from './snc1w/earthmore'
import { electricityKinds } from './snc1w/electricity'
import { moonKinds } from './snc1w/moon'
import { skillsKinds } from './snc1w/skills'
import { skillsKinds2 } from './snc1w/skillsmore'
import { spaceKinds } from './snc1w/space'
import { biologyKinds3, satelliteKinds, skillsKinds3 } from './snc1w/world'
import { fma8Kinds } from './sph3u/fma8'
import { energyKinds } from './sph3u/energy'
import { forcesKinds } from './sph3u/forces'
import { kinematicsKinds } from './sph3u/kinematics'
import { exponentialKinds } from './mcr3u/exponential'
import { functionKinds } from './mcr3u/functions'
import { exponentialKinds2, financeKinds2, functionKinds2 } from './mcr3u/more'
import { trigKinds11 } from './mcr3u/trig'
import { sinusoidKinds11 } from './mcr3u/sinusoids'
import { trigExtraKinds11 } from './mcr3u/trigextra'
import { castKinds11 } from './mcr3u/cast'
import { bearingKinds11 } from './mcr3u/bearings'
import { trapKinds11 } from './mcr3u/traps'
import { algebraTraps9, geometryTraps9, numberTraps9 } from './mth1w/traps'
import { geometryTraps10, quadraticTraps10, trigTraps10 } from './mpm2d/traps'
import { discreteTraps11, exponentialTraps11, functionTraps11, trigTraps11 } from './mcr3u/traps2'
import { logTraps12, polynomialTraps12, rateTraps12, trigTraps12 } from './mhf4u/traps'
import { radicalKinds11 } from './mcr3u/radicals'
import { applicationTraps12, derivativeTraps12, vectorTraps12 } from './mcv4u/traps'
import { countingTraps12, distributionTraps12, statisticsTraps12 } from './mdm4u/traps'
import { sequenceKinds } from './sequences'
import { trigEquation11, trigEquation12 } from './trigEquations'
import { trigIdentity11, trigIdentity12 } from './trigIdentities'
import { trigProofs11 } from './trigProofs'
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
  special: 'Special angles', rationalize: 'Special angles', terminal: 'Terminal arm', terminalrad: 'Terminal arm',
  laws: 'Sine & cosine law', bearing11: 'Sine & cosine law', ambig: 'Ambiguous case',
  cliff3d: '3-D: right triangles first', pole3d: '3-D: right triangles first',
  heli: '3-D: ground triangle first', tower3d: '3-D: ground triangle first',
  pyramid3d: '3-D: solids',
  specper: 'Special angles', castterm: 'Terminal arm', castneg: 'CAST', castangle: 'CAST',
  receq: 'Basic trig equations', shifteq: 'Shifted-angle equations',
  calceq: 'Basic trig equations', cofeq: 'Factoring trig equations',
  trapobt: 'Test traps', traplaw: 'Test traps', trapdiv: 'Test traps', trappm: 'Test traps', trapbig: 'Test traps', traprec: 'Test traps',
  angleinfo: 'Angles in standard position', exactany: 'Angles in standard position', ratiosign: 'Terminal arm',
  signs11: 'Signs & exact expressions', exactexpr: 'Signs & exact expressions', solvecast: 'Solve with CAST', isolate: 'Solve with CAST',
  sinprops: 'Sinusoidal equations', factork: 'Sinusoidal equations',
  graphfeat: 'Sinusoidal graphs', farval: 'Sinusoidal graphs',
  fourways: 'Least phase shift', sincos: 'Least phase shift',
  ferris: 'Sinusoidal models', sinapp: 'Sinusoidal models',
  quot: 'Identity proofs', pyth: 'Identity proofs', conj: 'Identity proofs', cd: 'Identity proofs',
  square: 'Identity proofs', fact: 'Identity proofs', split: 'Identity proofs', both: 'Identity proofs', mix: 'Identity proofs',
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
  particles9: 'Atoms', trends9: 'Periodic table', household: 'Physical & chemical', molpic: 'Molecules & formulas', lifecycle: 'Uses & impacts',
  // Grade 9 science: biology
  biotic: 'Ecosystems & food chains', roles: 'Ecosystems & food chains',
  energy10: 'Energy flow', cycles: 'Photosynthesis & cycles',
  symbiosis: 'Populations & relationships', popchange: 'Populations & relationships',
  biomag: 'Human impact', terms: 'Human impact', sustain: 'Human impact',
  spheres: 'Ecosystems & food chains', ecohealth: 'Ecosystem health', climate: 'Climate change', farming: 'Farming & soil', climcomm: 'Climate change',
  // Grade 9 science: space
  objects: 'Solar system', planets: 'Solar system',
  stars: 'Stars & the Sun', motions: 'Earth, Moon & Sun', lightyear: 'Distances in space', explore: 'Space exploration',
  lighttime: 'Distances in space', sky: 'Earth, Moon & Sun', origin: 'Origin of the universe', canada: 'Space exploration',
  sunpower: 'Stars & the Sun', spacesize: 'Distances in space', moonphase: 'Earth, Moon & Sun', satellites: 'Space exploration',
  // Grade 9 science: STEM skills (Strand A)
  scinote: 'Measurement', metric: 'Measurement', inquiry: 'Investigation & safety', safety: 'Investigation & safety', datasrc: 'Investigation & safety', code9: 'Coding', scipeople: 'People & careers',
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
  vecops12: 'Vectors', dot12: 'Dot & cross products', cross12: 'Dot & cross products', line12: 'Equations of lines', plane12: 'Equations of planes',
  // Grade 9 (MTH1W): broad headings, with the short names of SHORT inside
  order9: 'Exponents', explaw9: 'Exponents', pow9: 'Exponents', lawvar9: 'Exponents',
  ratio9: 'Fractions, ratios & percent', percent9: 'Fractions, ratios & percent',
  money9: 'Financial literacy',
  simplify9: 'Polynomials', poly9: 'Polynomials', like9: 'Polynomials', addpoly9: 'Polynomials', dist9: 'Polynomials',
  solve9: 'Solving equations', eqone9: 'Solving equations', eqmulti9: 'Solving equations', eqfrac9: 'Solving equations',
  rearr9: 'Modelling', formula9: 'Modelling', words9: 'Modelling', wordp9: 'Modelling',
  slope9: 'Slope', slopeg9: 'Slope', rate9: 'Slope',
  eqline9: 'Equations of lines', mb9: 'Equations of lines', stdform9: 'Equations of lines', inter9: 'Equations of lines', parperp9: 'Equations of lines', ptslope9: 'Equations of lines', twopts9: 'Equations of lines', sys9: 'Equations of lines',
  variation9: 'Variation', direct9: 'Variation', partial9: 'Variation', firstdiff9: 'Variation', fd9: 'Variation', connect9: 'Variation',
  hyp9: 'Collecting data', samp9: 'Collecting data',
  scat9: 'Scatter plots', fit9: 'Scatter plots',
  dtg9: 'Distance–time graphs',
  pyth9: 'Pythagorean theorem', pythw9: 'Pythagorean theorem',
  angles9: 'Angles', class9: 'Angles', lines9: 'Angles', tri9: 'Angles', quad9: 'Angles', pgon9: 'Angles',
  circle9: 'Area & perimeter', comp9: 'Area & perimeter',
  vol9: 'Volume & surface area', surf9: 'Volume & surface area', prism9: 'Volume & surface area', cone9: 'Volume & surface area', sphere9: 'Volume & surface area',
  optsq9: 'Optimization', optsolid9: 'Optimization', optcan9: 'Optimization',
  // Grade 10 (MPM2D)
  expand2: 'Expanding & factoring', factor2: 'Expanding & factoring',
  vform2: 'Vertex form', qroots2: 'Solving quadratics', disc2: 'Solving quadratics', proj2: 'Quadratic word problems',
  sys2: 'Linear systems', syswd2: 'Linear systems',
  mid2: 'Midpoint & length', dist2: 'Midpoint & length', perp2: 'Lines & circles', circle2: 'Lines & circles', geoterms: 'Triangle centres',
  similar2: 'Similar triangles', trigside2: 'Right-triangle trig', trigangle2: 'Right-triangle trig', sinelaw2: 'Sine & cosine law', coslaw2: 'Sine & cosine law',
  // Grade 10 (MPM2D): lines.tsx, parabolas.tsx, trigapps.tsx
  sysapp2: 'Linear systems',
  lineeq2: 'Equations of lines', forms2: 'Equations of lines',
  bisect2: 'Triangle centres', median2: 'Triangle centres',
  ptline2: 'Distances & shapes', verify2: 'Distances & shapes',
  comfac2: 'Expanding & factoring',
  facsolve2: 'Solving quadratics',
  csqa2: 'Vertex form', zeros2: 'Vertex form',
  pargraph2: 'Parabola graphs', pareq2: 'Parabola graphs', partrans2: 'Parabola graphs',
  secdiff2: 'Second differences',
  negexp2: 'Zero & negative exponents',
  above2: 'Quadratic word problems', quadwp2: 'Quadratic word problems',
  simapp2: 'Similar triangles',
  elev2: 'Right-triangle problems', twotri2: 'Right-triangle problems',
  cosang2: 'Sine & cosine law', lawwp2: 'Sine & cosine law',
  // Grade 11 (MCR3U): more.tsx
  isfunc: 'Domain, range & notation',
  transeq: 'Transformations',
  quadzeros: 'Quadratic applications', linqpts: 'Quadratic applications',
  ratmul: 'Rational expressions', equivex: 'Rational expressions',
  expeqn: 'Exponential graphs', expmodel: 'Exponential graphs',
  finrate: 'Compound interest & annuities', annpay: 'Compound interest & annuities',
  // MHF4U: polymore.tsx, logtrig.tsx
  polygraph: 'Polynomial graphs', findiff: 'Polynomial graphs',
  polydiv: 'Remainder & factor theorems', findk: 'Remainder & factor theorems',
  polyfac: 'Factor & solve polynomials', polysolve: 'Factor & solve polynomials',
  ineqfac: 'Polynomial inequalities',
  ratfeat: 'Rational functions', reciquad: 'Rational functions', ratgraph: 'Rational functions',
  rateq: 'Rational equations & inequalities', ratineq: 'Rational equations & inequalities',
  loggraph: 'Logarithms', chbase: 'Logarithms',
  expbases: 'Exponential & log equations',
  radconv: 'Radians', arclen: 'Radians', radexact: 'Radians',
  radsin: 'Sinusoids in radians', radgraph: 'Sinusoids in radians', radapp: 'Sinusoids in radians',
  recgraph: 'tan, csc, sec & cot graphs',
  rocctx: 'Rates of change',
  comprat: 'Composite functions', compapp: 'Composite functions', compinv: 'Composite functions', compper: 'Composite functions', compiter: 'Composite functions',
  // MCV4U: calcmore.tsx, vecmore.tsx
  slopept12: 'Tangent lines',
  mixed12: 'Derivative rules',
  fgraph12: 'Curve sketching',
  appderiv12: 'Growth, decay & tides',
  optexp12: 'Optimization',
  comp12: 'Components & resultants', result12: 'Components & resultants',
  proj12: 'Projections, work & torque', work12: 'Projections, work & torque',
  triple12: 'Dot & cross products',
  line2d12: 'Equations of lines', par12: 'Equations of lines',
  plane3p12: 'Equations of planes',
  intll12: 'Where lines & planes meet', intlp12: 'Where lines & planes meet', intpp12: 'Where lines & planes meet', int3p12: 'Where lines & planes meet',
  distpl12: 'Distances', distskew12: 'Distances',
  // MDM4U: more.tsx
  iqrdm: 'Quartiles & percentiles', pctdm: 'Quartiles & percentiles',
  boxdm: 'Box plots & histograms', histdm: 'Box plots & histograms',
  moedm: 'Margin of error',
  misleaddm: 'Data & sampling', expobsdm: 'Data & sampling',
  indepdm: 'Probability', contdm: 'Probability',
  pdistdm: 'Discrete distributions', unifdm: 'Discrete distributions',
  bincumdm: 'Binomial & hypergeometric', whichdm: 'Binomial & hypergeometric',
  // Grade 9 science: physics (electricity)
  charging: 'Static electricity', static: 'Static electricity', induction: 'Static electricity',
  circuit: 'Circuits', ohmconv: 'Ohm’s law', etransform: 'Energy & sources', sources: 'Energy & sources',
  ohm: 'Ohm’s law', rtotal: 'Series & parallel', rules: 'Series & parallel',
  power: 'Power & energy cost', cost: 'Power & energy cost', efficiency: 'Power & energy cost',
  eunits: 'Circuits', vigraph: 'Ohm’s law', circsolve: 'Series & parallel', eenergy: 'Energy & sources', savepower: 'Energy & sources',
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
/** types added later: listed after all the others in the exam review, so its old worksheet codes still open the same sheets */
const SCIENCE9B: [string, Kind[]][] = [['Skills', skillsKinds2], ['Chemistry', chemistryKinds2], ['Biology', biologyKinds2], ['Space', spaceKinds2], ['Physics', electricityKinds2],
  ['Skills', skillsKinds3], ['Biology', biologyKinds3], ['Space', [...moonKinds, ...satelliteKinds]]]
/** short names in the focus picker, where the heading already says the topic (worksheets keep the full label) */
const SHORT: Record<string, string> = {
  order9: 'Order of operations', explaw9: 'Laws with numbers', pow9: 'Evaluate powers', lawvar9: 'Laws with variables',
  simplify9: 'Expand & simplify', poly9: 'Terms & degree', like9: 'Like terms', addpoly9: 'Add & subtract', dist9: 'Distributive law',
  solve9: 'Mixed', eqone9: 'Simple', eqmulti9: 'Multi-step', eqfrac9: 'With fractions',
  rearr9: 'Rearrange formulas', formula9: 'Use formulas', words9: 'Words to algebra', wordp9: 'Word problems',
  slope9: 'From two points', slopeg9: 'Graphs, ramps & roofs', rate9: 'Rate of change',
  eqline9: 'Mixed', mb9: 'Slope & y-intercept', stdform9: 'Standard form', inter9: 'Intercepts', parperp9: 'Parallel & perpendicular', ptslope9: 'From a slope & a point', twopts9: 'From two points', sys9: 'Linear systems',
  variation9: 'Mixed', direct9: 'Direct', partial9: 'Partial', firstdiff9: 'First differences', fd9: 'Growing patterns', connect9: 'Graph, table & equation',
  hyp9: 'Hypotheses', samp9: 'Sampling',
  scat9: 'Trends & outliers', fit9: 'Line of best fit',
  pyth9: 'Find a side', pythw9: 'Word problems',
  angles9: 'Mixed', class9: 'Classify shapes', lines9: 'Parallel lines', tri9: 'Triangles', quad9: 'Quadrilaterals', pgon9: 'Polygons',
  circle9: 'Circles', comp9: 'Composite figures',
  vol9: 'Mixed volume', surf9: 'Mixed surface area', prism9: 'Prisms & pyramids', cone9: 'Cones', sphere9: 'Spheres',
  optsq9: 'Rectangles', optsolid9: 'Prisms', optcan9: 'Cylinders',
}
const topics = (kinds: Kind[]): Kind[] => kinds.map((k) => ({ ...k, group: TOPIC[k.id] ?? k.group, ...(SHORT[k.id] && { short: SHORT[k.id] }) }))

const functions11 = [...functionKinds, ...functionKinds2, ...functionTraps11]
const exponential11 = [...exponentialKinds, ...exponentialKinds2, ...exponentialTraps11]
const discrete11 = [
  ...relabel(sequenceKinds, 'Sequences', {
    arules: 'Arithmetic: all three rules', aterm: 'Arithmetic: far-away term', which: 'Which term is it?',
    grules: 'Geometric: all three rules', gterm: 'Geometric: far-away term',
  }),
  ...discreteKinds,
  ...financeKinds2,
  ...discreteTraps11,
]
// trig equations in degrees, including the factoring ones (strictly MHF4U, kept here because the exam asks for them)
/** short names for the Grade 11 trig picker (the topic heading already says what the group is) */
const TRIG11_NAMES: Record<string, string> = {
  special: 'Exact values', specper: 'Triangle from its perimeter', terminal: 'Point on the terminal arm', castterm: 'One ratio and a quadrant',
  castneg: 'Negative angles', castangle: 'Exact values with CAST', laws: 'Sine & cosine law', ambig: 'Ambiguous case',
  cliff3d: 'Boats from a cliff', pole3d: 'Pole and guy wires', heli: 'Helicopter', tower3d: 'Tower', pyramid3d: 'Pyramid',
  sinprops: 'Properties from the equation', factork: 'Factor out k', graphfeat: 'Equation from a graph', farval: 'Value far along',
  fourways: 'Four equations', sincos: 'Sine ↔ cosine', ferris: 'Ferris wheel', sinapp: 'Tides, seasons, wheels',
  quot: 'Quotient & reciprocal', pyth: 'Pythagorean', conj: 'Conjugate', cd: 'Common denominator',
  square: 'Expanding & perfect squares', fact: 'Factoring', split: 'Splitting a fraction', both: 'Both sides', mix: 'Mixed methods', simp: 'Simplify', spot: 'Spot the identity',
  basic: 'Find every angle', lin: 'Two-step equations', receq: 'Reciprocal ratios', quad: 'Factor a quadratic', sq: 'Squared ratio', sub: 'Use sin² + cos² = 1', shifteq: 'Shifted angle',
}
const TRIG11_ORDER = ['special', 'specper', 'angleinfo', 'exactany', 'terminal', 'castterm', 'ratiosign', 'castneg', 'castangle', 'signs11', 'exactexpr', 'laws', 'ambig', 'cliff3d', 'pole3d', 'heli', 'tower3d', 'pyramid3d',
  'sinprops', 'factork', 'graphfeat', 'farval', 'fourways', 'sincos', 'ferris', 'sinapp']
const trig11 = ([
  ...[...trigKinds11, ...sinusoidKinds11, ...castKinds11.filter((k) => !['solvecast', 'isolate'].includes(k.id)), ...trigExtraKinds11.filter((k) => !['receq', 'shifteq'].includes(k.id))].sort((a, b) => TRIG11_ORDER.indexOf(a.id) - TRIG11_ORDER.indexOf(b.id)),
  ...relabel([...trigIdentity11, ...trigProofs11], 'Identities'),
  ...relabel(trigEquation11, 'Equations', {
    basic: 'Find every angle',
    lin: 'Find every angle (two steps)',
    quad: 'Factor a quadratic',
    sq: 'Squared ratio: ±',
    sub: 'Use sin² + cos² = 1',
  }),
  ...castKinds11.filter((k) => ['solvecast', 'isolate'].includes(k.id)),
  ...trigExtraKinds11.filter((k) => ['receq', 'shifteq'].includes(k.id)),
  ...trapKinds11,
  ...trigTraps11,
  // last, so older worksheet codes keep working: add new types after these
  ...bearingKinds11,
  ...radicalKinds11,
]).map((k) => ({ ...k, label: TRIG11_NAMES[k.id] ?? k.label }))

/* ---------- the other math courses, one list per set ---------- */
const geometry10 = [...geometryKinds10, ...lineKinds10, ...geometryTraps10], quadratics10 = [...quadKinds10, ...parabolaKinds10, ...quadraticTraps10], trig10 = [...trigKinds10, ...trigAppKinds10, ...trigTraps10]
const polynomials12 = [...polynomialKinds, ...polyKinds2, ...polynomialTraps12], logs12 = [...logKinds, ...logKinds2, ...logTraps12], rates12 = [...rateKinds, ...rateKinds2, ...rateTraps12, ...compositeKinds] // composites last, so older worksheet codes keep working
const trig12 = [...radianKinds, ...trigIdentity12, ...trigEquation12, ...trigTraps12]
const derivatives12 = [...derivativeKinds, ...derivKinds2, ...derivativeTraps12], applications12 = [...applicationKinds, ...appKinds2, ...applicationTraps12], vectors12 = [...vectorKinds, ...vectorKinds2, ...vectorTraps12]
const counting12 = [...countingKinds, ...probKinds2, ...countingTraps12], distributions12 = [...distributionKinds, ...distKinds2, ...distributionTraps12], statistics12 = [...statisticsKinds, ...statKinds2, ...statisticsTraps12]

const STRANDS: [string, Kind[]][] = [['Functions', functions11], ['Exponential', exponential11], ['Discrete', discrete11], ['Trigonometry', trig11]]
/** Exam review keeps the specific topics, labelled with their unit: "Discrete · Series" */
/** Grade 12 (MHF4U) exam review: every strand, "Unit · topic" */
const MHF4U: [string, Kind[]][] = [['Polynomials', polynomials12], ['Logarithms', logs12], ['Trigonometry', trig12], ['Rates & combining', rates12]]
/** Grade 12 (MCV4U) exam review */
const MCV4U: [string, Kind[]][] = [['Derivatives', derivatives12], ['Applications', applications12], ['Vectors', vectors12]]
/** Grade 12 (MDM4U) exam review */
const MDM4U: [string, Kind[]][] = [['Counting & probability', counting12], ['Distributions', distributions12], ['Statistics', statistics12]]
/** Grade 11 physics (SPH3U) exam review */
const SPH3U: [string, Kind[]][] = [['Kinematics', kinematicsKinds], ['Forces', forcesKinds], ['Energy', energyKinds]]
/** Grade 9 (MTH1W) exam review */
const number9 = [...numberKinds9, ...numberTraps9], algebra9 = [...algebraKinds9, ...algebraTraps9], geometry9 = [...geometryKinds9, ...geometryTraps9]
/** homework types for each lesson: after the older types in every list, so old worksheet codes still open the same sheets */
const algebraLessons9 = [...expressionKinds9, ...relationKinds9, ...lineKinds9], geometryLessons9 = [...angleKinds9, ...measureKinds9]
const MTH1W: [string, Kind[]][] = [['Number', number9], ['Algebra', algebra9], ['Geometry', geometry9],
  ['Number', powerKinds9], ['Algebra', algebraLessons9], ['Data', dataKinds9], ['Geometry', geometryLessons9]]
/** Grade 10 (MPM2D) exam review */
const MPM2D: [string, Kind[]][] = [['Linear systems & geometry', geometry10], ['Quadratics', quadratics10], ['Trigonometry', trig10]]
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
    kinds: topics([...number9, ...powerKinds9]),
    learn: [{ slug: 'exponential', title: 'Exponent laws' }],
  },
  {
    slug: 'algebra-9', grade: 'Grade 9', course: 'MTH1W Mathematics', title: 'Algebra & linear relations',
    blurb: 'Polynomials, solving equations, word problems, direct and partial variation, slope as a rate of change, equations of lines and linear systems.',
    kinds: topics([...algebra9, ...algebraLessons9]),
    learn: [{ slug: 'slope', title: 'Slope' }, { slug: 'algebra-tiles', title: 'Algebra tiles' }],
  },
  {
    slug: 'data-9', grade: 'Grade 9', course: 'MTH1W Mathematics', title: 'Data & graphs',
    blurb: 'Hypotheses, sampling and bias, scatter plots, lines of best fit, and distance–time graphs.',
    kinds: topics(dataKinds9),
    learn: [{ slug: 'slope', title: 'Slope' }],
  },
  {
    slug: 'geometry-9', grade: 'Grade 9', course: 'MTH1W Mathematics', title: 'Geometry & measurement',
    blurb: 'Angles in triangles and polygons, the Pythagorean theorem, composite figures, circles, volume, surface area and the best shape for a job.',
    kinds: topics([...geometry9, ...geometryLessons9]),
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
    blurb: 'Solving linear systems and word problems, equations of lines, midpoint and length, right bisectors and medians, circles, and classifying shapes.',
    kinds: topics(geometry10),
    learn: [{ slug: 'linear-systems', title: 'Linear systems' }, { slug: 'slope', title: 'Slope' }, { slug: 'pythagoras', title: 'Pythagoras' }],
  },
  {
    slug: 'quadratics-10', grade: 'Grade 10', course: 'MPM2D Principles of Mathematics', title: 'Quadratics',
    blurb: 'Expanding, factoring, completing the square, graphs of parabolas and their equations, solving by factoring or the formula, second differences, and word problems.',
    kinds: topics(quadratics10),
    learn: [{ slug: 'algebra-tiles', title: 'Expanding & factoring' }, { slug: 'completing-square', title: 'Completing the square' }, { slug: 'quadratic-formula', title: 'The quadratic formula' }],
  },
  {
    slug: 'trig-10', grade: 'Grade 10', course: 'MPM2D Principles of Mathematics', title: 'Trigonometry',
    blurb: 'Similar triangles, SOH CAH TOA, angles of elevation and depression, and the sine and cosine laws in acute triangles.',
    kinds: topics(trig10),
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
    blurb: 'Functions and their domain and range, inverses, transformations, quadratics from their zeros, lines meeting parabolas, rational expressions and radicals.',
    kinds: topics(functions11),
    learn: [{ slug: 'functions', title: 'What is a function?' }, { slug: 'transformations', title: 'Transformations' }, { slug: 'inverse-functions', title: 'Inverse functions' }],
  },
  {
    slug: 'exponential-11', grade: 'Grade 11', course: 'MCR3U Functions', title: 'Exponential functions',
    blurb: 'Exponent laws and rational exponents, equations with a common base, growth and decay, equations from graphs, and telling models apart.',
    kinds: topics(exponential11),
    learn: [{ slug: 'exponential', title: 'Exponential growth' }],
  },
  {
    slug: 'discrete-11', grade: 'Grade 11', course: 'MCR3U Functions', title: 'Discrete functions',
    blurb: 'Sequences (including quadratic and recursive ones), series, Pascal’s triangle, compound interest and annuities.',
    kinds: topics(discrete11),
    learn: [{ slug: 'sequences', title: 'Sequences' }, { slug: 'arithmetic-series', title: 'Arithmetic series' }, { slug: 'geometric-series', title: 'Geometric series' }, { slug: 'pascals-triangle', title: 'Pascal’s triangle' }, { slug: 'annuities', title: 'Annuities' }],
  },
  {
    slug: 'trig-11', grade: 'Grade 11', course: 'MCR3U Functions', title: 'Trigonometry',
    blurb: 'Special angles, the sine and cosine laws (with bearings), identities, trig equations, and sinusoidal functions.',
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
    blurb: 'Graphs, finite differences, division, the remainder and factor theorems, solving equations and inequalities, and rational functions and their asymptotes.',
    kinds: topics(polynomials12),
    learn: [{ slug: 'polynomials', title: 'Polynomials' }, { slug: 'factor-theorem', title: 'Factor theorem' }, { slug: 'rational-functions', title: 'Rational functions' }],
  },
  {
    slug: 'logs-12', grade: 'Grade 12', course: 'MHF4U Advanced Functions', title: 'Exponential & logarithmic functions',
    blurb: 'Evaluating logs, switching forms, graphs, the log laws, solving equations with logs, doubling and half-life, and the Richter, decibel and pH scales.',
    kinds: topics(logs12),
    learn: [{ slug: 'logarithms', title: 'Logarithms' }, { slug: 'log-scales', title: 'Log scales' }, { slug: 'exponential', title: 'Exponential growth' }],
  },
  {
    slug: 'trig-12', grade: 'Grade 12', course: 'MHF4U Advanced Functions', title: 'Trigonometry',
    blurb: 'Radians and arc length, exact values, sinusoidal functions in radians, reciprocal graphs, compound and double angles, proofs, and equations.',
    kinds: topics(trig12),
    learn: [{ slug: 'unit-circle', title: 'Unit circle' }],
  },
  {
    slug: 'rates-12', grade: 'Grade 12', course: 'MHF4U Advanced Functions', title: 'Rates of change & combining functions',
    blurb: 'Average and instantaneous rates of change from formulas and tables, sums and products, composite functions (domains, models, inverses, periodic ones, and fⁿ), and even and odd functions.',
    kinds: topics(rates12),
    learn: [{ slug: 'rates-of-change', title: 'Rates of change' }, { slug: 'composite-functions', title: 'Composite functions' }],
  },
  {
    slug: 'exam-12-mcv4u', grade: 'Grade 12', course: 'MCV4U Calculus and Vectors', title: 'Calculus & Vectors exam review', featured: true,
    blurb: 'Every MCV4U question type mixed together, like the real exam. Use Focus to narrow it to the units you need.',
    kinds: MCV4U.flatMap(([strand, kinds]) => topics(kinds).map((k) => ({ ...k, group: `${strand} · ${k.group}` }))),
    learn: [],
  },
  {
    slug: 'derivatives-12', grade: 'Grade 12', course: 'MCV4U Calculus and Vectors', title: 'Limits & derivatives',
    blurb: 'Limits, first principles, the power, product, quotient and chain rules, exponential, log and trig derivatives, mixed rules, and tangent lines.',
    kinds: topics(derivatives12),
    learn: [{ slug: 'limits', title: 'Limits' }, { slug: 'first-principles', title: 'The definition of the derivative' }, { slug: 'power-rule', title: 'Power rule' }],
  },
  {
    slug: 'applications-12', grade: 'Grade 12', course: 'MCV4U Calculus and Vectors', title: 'Applications of derivatives',
    blurb: 'Critical points, concavity, reading f′ and f″ from graphs, optimization, growth and decay rates, related rates, and motion.',
    kinds: topics(applications12),
    learn: [{ slug: 'optimization', title: 'Optimization' }, { slug: 'related-rates', title: 'Related rates' }, { slug: 'curve-sketching', title: 'Curve sketching' }],
  },
  {
    slug: 'vectors-12', grade: 'Grade 12', course: 'MCV4U Calculus and Vectors', title: 'Vectors, lines & planes',
    blurb: 'Components and resultants, dot and cross products, projections, work and torque, equations of lines and planes, where they meet, and distances.',
    kinds: topics(vectors12),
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
    blurb: 'Factorials, permutations, arrangements with repeats, combinations, Pascal routes and binomials, probability by counting, conditional probability, two-way tables, and independent events.',
    kinds: topics(counting12),
    learn: [{ slug: 'permutations-combinations', title: 'Permutations & combinations' }, { slug: 'probability', title: 'Probability' }],
  },
  {
    slug: 'distributions-12', grade: 'Grade 12', course: 'MDM4U Data Management', title: 'Probability distributions',
    blurb: 'Probability distributions, expected value, uniform, binomial and hypergeometric distributions, choosing the right one, and the normal distribution with z-scores.',
    kinds: topics(distributions12),
    learn: [{ slug: 'expected-value', title: 'Expected value' }, { slug: 'binomial-distribution', title: 'Binomial distribution' }, { slug: 'normal-curve', title: 'Normal curve' }],
  },
  {
    slug: 'statistics-12', grade: 'Grade 12', course: 'MDM4U Data Management', title: 'Statistics',
    blurb: 'Sampling and bias, experiments, misleading graphs, centre and spread, quartiles and percentiles, box plots and histograms, z-scores, margin of error, correlation and the line of best fit.',
    kinds: topics(statistics12),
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
    kinds: [...SCIENCE9, ...SCIENCE9B].flatMap(([strand, kinds]) => topics(kinds).map((k) => ({ ...k, group: `${strand} · ${k.group}` }))),
    learn: [],
  },
  {
    slug: 'skills-9', grade: 'Grade 9 Science', course: 'SNC1W Science', title: 'STEM skills',
    blurb: 'Used in every unit: scientific notation, metric conversions, variables and hypotheses, observations, averages, graphs and sources, lab safety and WHMIS, reading a simple program, and people and careers in science.',
    kinds: topics([...skillsKinds, ...skillsKinds2, ...skillsKinds3]),
    learn: [],
  },
  {
    slug: 'chemistry-9', grade: 'Grade 9 Science', course: 'SNC1W Science', title: 'Chemistry',
    blurb: 'Particle theory, mixtures, physical and chemical changes, density, the history of the atom, Bohr–Rutherford and Lewis diagrams, the periodic table, ions, molecules and formulas, household compounds, and product life cycles.',
    kinds: topics([...chemistryKinds, ...chemistryKinds2]),
    learn: [],
  },
  {
    slug: 'biology-9', grade: 'Grade 9 Science', course: 'SNC1W Science', title: 'Biology',
    blurb: 'Sustainable ecosystems and climate change: the four spheres, food chains and the 10% rule, photosynthesis and cycles, populations, biodiversity and succession, climate change, human impact, and sustainable farming.',
    kinds: topics([...biologyKinds, ...biologyKinds2, ...biologyKinds3]),
    learn: [],
  },
  {
    slug: 'space-9', grade: 'Grade 9 Science', course: 'SNC1W Science', title: 'Space',
    blurb: 'Objects in space and the planets, stars and the Sun, seasons, phases, eclipses and constellations, the Sun’s energy on Earth, relative sizes, AU, light-years and light travel time, the Big Bang, and Canada in space.',
    kinds: topics([...spaceKinds, ...spaceKinds2, ...moonKinds, ...satelliteKinds]),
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
    blurb: 'Static electricity and induction, circuits, units and symbols, Ohm’s law and voltage–current graphs, series and parallel circuits, power and cost, saving energy, efficiency, energy transformations, and producing electricity.',
    kinds: topics([...electricityKinds, ...electricityKinds2]),
    learn: [{ slug: 'static-electricity', title: 'Static electricity' }, { slug: 'ohms-law', title: 'Ohm’s law' }, { slug: 'series-parallel', title: 'Series & parallel' }, { slug: 'electrical-power', title: 'Electrical power' }],
  },
]
