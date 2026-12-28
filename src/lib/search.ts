import { TOPICS } from '../topics'

/** One thing search can find. `words` are the texts to look in, most important first. */
export type Entry = { path: string; title: string; where: string; course: string; words: string[]; trap?: boolean }

/** other names students use for a lesson */
const ALSO: Record<string, string> = {
  pythagoras: 'pythagoras a² + b² = c² hypotenuse right triangle', 'angle-sum': '180 degrees', slope: 'rise run gradient y = mx + b line',
  'circle-area': 'pi radius', 'area-volume': 'cone sphere cylinder prism pyramid', 'linear-systems': 'substitution elimination solve two equations',
  'algebra-tiles': 'foil trinomial distribute quadratic', 'completing-square': 'vertex form quadratic parabola', 'quadratic-formula': 'discriminant roots solve quadratic equation b² − 4ac proof', 'trig-ratios': 'sohcahtoa soh cah toa sin cos tan trigonometry',
  functions: 'vertical line test domain range', transformations: 'shift stretch reflect translate', 'inverse-functions': 'f−1 reverse swap x y',
  exponential: 'exponent laws growth decay half life powers', sequences: 'nth term common difference ratio', 'compound-interest': 'money finance bank',
  annuities: 'money finance payments savings', 'pascals-triangle': 'binomial expansion', 'unit-circle': 'cast rule special angles sin cos trigonometry', 'sine-cosine-law': 'triangle ambiguous case trigonometry',
  sinusoidal: 'amplitude period phase shift ferris wheel trigonometry', polynomials: 'zeros end behaviour degree', 'factor-theorem': 'synthetic division long division', 'rational-functions': 'asymptote hole',
  radians: 'arc length pi', 'compound-angles': 'sin(a + b) double angle identities trigonometry', logarithms: 'log ln', 'log-scales': 'earthquake sound acid',
  'rates-of-change': 'aroc iroc secant tangent', 'composite-functions': 'fog f(g(x)) composition iteration inverse of a composite', 'permutations-combinations': 'factorial npr ncr choose counting',
  'normal-curve': 'bell curve z score', 'standard-deviation': 'spread variance sigma', 'correlation-regression': 'line of best fit scatter plot r',
  'first-principles': 'first principles derivative', 'power-rule': 'derivative differentiate', 'related-rates': 'derivative ladder', optimization: 'derivative maximum minimum', 'curve-sketching': 'derivative inflection concavity',
  'number-e': 'euler natural log', vectors: 'dot product cross product', 'ohms-law': 'v = ir voltage current resistance', 'electrical-power': 'watts p = vi kwh',
  'kinematic-equations': 'acceleration suvat free fall', 'motion-graphs': 'velocity distance time', 'newtons-second-law': 'f = ma force', pulleys: 'tension atwood', 'work-energy': 'kinetic potential joules',
}

export const LESSONS: Entry[] = TOPICS.map((t) => ({
  path: `/${t.slug}`, title: t.title, where: `${t.grade} · ${t.course ?? t.tag}`, course: '', words: [t.title, `${t.short} ${ALSO[t.slug] ?? ''}`, `${t.tag} ${t.blurb} ${t.grade} ${t.course ?? ''}`],
}))

/** plain lowercase words: no accents, apostrophes or symbols */
const clean = (s: string) =>
  s.normalize('NFKD').replace(/[\u0300-\u036f’'‘]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

/** "fact" finds "factor"; "factoring" finds "factor" too */
const hit = (q: string, w: string) => w.startsWith(q) || (q.length >= 5 && w.length >= 4 && q.startsWith(w))

/** little words that say nothing about the topic: "how to find the length of a line segment" */
const FILLER = new Set('a an the of to for in on is how do does you i find get what whats formula'.split(' '))

/** the entries that have every word typed, best first */
export function find(entries: Entry[], query: string, limit: number): Entry[] {
  const typed = clean(query).split(' ').filter(Boolean)
  const useful = typed.filter((w) => !FILLER.has(w))
  const qs = useful.length ? useful : typed
  if (!qs.length) return []
  return entries
    .map((e) => {
      const fields = e.words.map((w) => clean(w).split(' '))
      let score = e.trap ? -4 : 0
      for (const q of qs) {
        const at = fields.findIndex((f) => f.some((w) => hit(q, w)))
        if (at < 0) return { e, score: -Infinity }
        score += [6, 4, 1][at] ?? 1
      }
      if (clean(e.title).startsWith(typed.join(' '))) score += 3
      return { e, score }
    })
    .filter((x) => x.score > -Infinity)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.e)
}
