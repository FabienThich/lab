/**
 * Where each practice question type's formula is proved: kind id → a topic page ('slope', proved in its Reveal), or one of
 * the page's extra proofs ('slope?proof=midpoint'). The Formula card links there. Only names here, so the practice page
 * doesn't load the proofs. `npm run test:proofs` checks every one.
 */
const to = (proof: string, kinds: string) => kinds.split(' ').map((k): [string, string] => [k, proof])

export const PROOF_OF: Record<string, string> = Object.fromEntries([
  // Grade 9
  ...to('slope?proof=slope', 'slope9 slopeg9 rate9 fd9'), ...to('slope?proof=line-equation', 'eqline9 mb9 stdform9 inter9 ptslope9 twopts9 variation9 direct9 partial9 connect9'),
  ...to('slope?proof=perpendicular-slopes', 'parperp9'), ...to('pythagoras', 'pyth9 pythw9'), ...to('angle-sum', 'angles9'),
  ...to('angle-sum?proof=exterior-angle', 'tri9'), ...to('angle-sum?proof=parallel-angles', 'lines9'), ...to('angle-sum?proof=polygon-angles', 'pgon9 quad9'),
  ...to('circle-area', 'circle9'), ...to('area-volume?proof=triangle-area', 'comp9'), ...to('area-volume', 'prism9'),
  ...to('area-volume?proof=pyramid-volume', 'vol9 cone9'), ...to('area-volume', 'surf9'), ...to('area-volume?proof=sphere-volume', 'sphere9'), ...to('area-volume?proof=best-rectangle', 'optsq9'),
  // Grade 10
  ...to('quadratic-formula', 'qroots2'), ...to('quadratic-formula', 'disc2'), ...to('completing-square', 'vform2 csqa2'),
  ...to('completing-square?proof=vertex', 'pargraph2 pareq2 partrans2'), ...to('completing-square?proof=second-differences', 'secdiff2'), ...to('exponential', 'negexp2'),
  ...to('slope?proof=midpoint', 'mid2 median2'), ...to('pythagoras?proof=distance', 'dist2 verify2'), ...to('slope?proof=perpendicular-slopes', 'perp2 lineeq2 forms2 ptline2'),
  ...to('pythagoras?proof=circle-equation', 'circle2'), ...to('slope?proof=right-bisector', 'bisect2'), ...to('trig-ratios?proof=trig-ratios', 'trigside2 trigangle2 elev2 twotri2 simapp2'),
  ...to('sine-cosine-law', 'sinelaw2'), ...to('sine-cosine-law', 'coslaw2 cosang2 lawwp2'),
  // Grade 11
  ...to('arithmetic-series', 'aseries'), ...to('geometric-series', 'gseries'),
  ...to('annuities', 'annuity'), ...to('annuities?proof=annuity-pv', 'annpay'), ...to('exponential?proof=growth', 'growth'),
  ...to('sine-cosine-law', 'laws ambig'), ...to('sinusoidal', 'sinprops fourways ferris sinapp graphfeat farval sincos factork'),
  ...to('transformations', 'transeq'), ...to('quadratic-formula', 'linqpts'),
  // Advanced Functions
  ...to('factor-theorem', 'remthm factthm findk polyfac polysolve'), ...to('polynomials?proof=finite-differences', 'findiff'), ...to('rational-functions', 'ratasym ratfeat ratgraph'),
  ...to('logarithms', 'loglaws expsolve expbases'), ...to('logarithms', 'chbase'), ...to('log-scales', 'richter decibel phscale'),
  ...to('radians', 'radconv arclen'), ...to('sinusoidal', 'radsin radgraph radapp'), ...to('rates-of-change', 'aroc iroc rocctx'), ...to('composite-functions', 'compinv'),
  // Calculus and Vectors
  ...to('first-principles', 'fp12 tangent12 slopept12'), ...to('power-rule', 'pow12'), ...to('power-rule?proof=product-rule', 'prodquot12 mixed12'), ...to('power-rule?proof=chain-rule', 'chain12 rr12'),
  ...to('number-e?proof=exponential-derivative', 'transc12 appderiv12'), ...to('curve-sketching', 'optexp12'), ...to('curve-sketching?proof=second-derivative-test', 'fgraph12'),
  ...to('vectors', 'vecops12'), ...to('vectors?proof=components', 'comp12 result12'), ...to('vectors', 'dot12 work12'), ...to('vectors?proof=projection', 'proj12'),
  ...to('vectors?proof=cross-product', 'cross12'), ...to('vectors?proof=cross-area', 'triple12'), ...to('lines-planes', 'line12 line2d12 par12'),
  ...to('lines-planes', 'plane12 plane3p12 intlp12'), ...to('lines-planes?proof=point-plane', 'distpl12'), ...to('lines-planes?proof=point-line', 'distskew12'),
  // Data Management
  ...to('permutations-combinations', 'factdm permdm'), ...to('permutations-combinations?proof=repeats', 'identdm'), ...to('permutations-combinations', 'combdm'), ...to('pascals-triangle?proof=grid-paths', 'pathdm'),
  ...to('probability?proof=union', 'condm'), ...to('probability?proof=conditional', 'indepdm contdm'), ...to('expected-value', 'evdm pdistdm unifdm'),
  ...to('binomial-distribution', 'binomdm bincumdm'), ...to('binomial-distribution?proof=hypergeometric', 'hyperdm'), ...to('standard-deviation', 'centdm'), ...to('standard-deviation', 'sddm'),
  ...to('normal-curve', 'normdm zdm pctdm'), ...to('correlation-regression', 'regdm'), ...to('normal-curve?proof=margin-of-error', 'moedm'),
])
