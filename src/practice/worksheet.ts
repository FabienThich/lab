import { makeRng } from '../lib/rng'
import { questionText } from './qtext'
import type { Kind, Problem } from './types'

/**
 * Printed worksheets: which questions go on one. A sheet number always rebuilds the same worksheet.
 *  - A type with a `methods` list gets one question for every method (its `partOf` companions included).
 *  - A type without one gets two different questions.
 *  - Then come the "Test traps" that go with the chosen types, and after that extra questions to fill more pages.
 */
export type SheetItem = {
  kind: Kind
  /** question code, e.g. quad.53095: typing it on the practice page opens the same question */
  code: string
  problem: Problem
  method?: string
  /** index of its part (one part per chosen type) */
  part: number
  trap: boolean
  /** its place among the types, when `part` is a whole unit (groupByUnit) */
  order?: number
}
export type SheetPart = { label: string; hasMethods: boolean; trap: boolean }
export type SheetPlan = { parts: SheetPart[]; base: SheetItem[]; traps: SheetItem[]; extra: SheetItem[] }

type Slot = { kind: Kind; method?: string }
const slotsOf = (kind: Kind): Slot[] => (kind.methods ? kind.methods.map((method) => ({ kind, method })) : [{ kind }, { kind }])

export function planSheet(kinds: Kind[], picked: string[], sheet: number, extraCount: number): SheetPlan {
  // keep the picker's order: topic headings as they first appear, then the types inside each one
  const groups = [...new Set(kinds.map((k) => k.group))]
  const chosen = kinds.filter((k) => picked.includes(k.id)).sort((a, b) => groups.indexOf(a.group) - groups.indexOf(b.group))
  // a companion type joins its main type's part when that one is on the sheet too
  const roots = chosen.filter((k) => !(k.partOf && picked.includes(k.partOf)))
  const topics = roots.map((k) => [k, ...kinds.filter((c) => c.partOf === k.id)])
  const trapKinds = kinds.filter((k) => k.trapFor?.some((id) => picked.includes(id)) && !picked.includes(k.id))
  const parts: SheetPart[] = topics.map((t) => ({ label: t[0].label, hasMethods: t.some((k) => !!k.methods), trap: false }))
  if (trapKinds.length) parts.push({ label: 'Test traps', hasMethods: true, trap: true })

  const seen = new Set<string>()
  const rngs = new Map<string, ReturnType<typeof makeRng>>()
  /** a new question of this type (and method) that isn't on the sheet yet, or null when there are none left */
  const next = ({ kind, method }: Slot, part: number, trap = false): SheetItem | null => {
    const rng = rngs.get(kind.id) ?? makeRng(`sheet.${sheet}.${kind.id}`)
    rngs.set(kind.id, rng)
    for (let tries = 0; tries < 300; tries++) {
      const code = `${kind.id}.${1000 + Math.floor(rng.next() * 90000)}`
      const problem = kind.make(makeRng(code))
      if (method && problem.method !== method) continue
      const text = questionText(problem)
      if (seen.has(text)) continue
      seen.add(text)
      return { kind, code, problem, method, part, trap }
    }
    return null
  }

  const slots = topics.map((t) => t.flatMap(slotsOf))
  const longest = Math.max(0, ...slots.map((s) => s.length))
  // one from every topic, then a second from every topic, … so a short worksheet still touches them all
  const base: SheetItem[] = []
  for (let i = 0; i < longest; i++) {
    slots.forEach((s, part) => {
      const item = i < s.length ? next(s[i], part) : null
      if (item) base.push(item)
    })
  }
  const traps = trapKinds.flatMap((k) => next(slotsOf(k)[0], parts.length - 1, true) ?? [])
  const extra: SheetItem[] = []
  for (let i = 0, added = true; added && extra.length < extraCount; i++) {
    added = false
    for (let j = 0; j < longest && extra.length < extraCount; j++) {
      slots.forEach((s, part) => {
        const item = j < s.length && extra.length < extraCount ? next(s[j], part) : null
        if (item) {
          extra.push(item)
          added = true
        }
      })
    }
  }
  return { parts, base, traps, extra }
}

/** types whose worked solution is shorter than what a student writes (long division, a table of differences, a drawing …): extra lines */
const MORE_LINES: Record<string, number> = { polydiv: 4, trdiv12: 3, polyfac: 4, polysolve: 3, ineqfac: 2, findiff: 2, cross12: 1, bohr: 3, histdm: 1.5, moedm: 1, int3p12: 1, fgraph12: 1, coslaw2: 6, laws: 7, lin: 1, graphfeat: 6, sq: 1, basic: 1 }
/** about how many lines a student writes: the solution's lines, where a line with several "=" counts for more than one */
export function workLines({ kind, problem }: SheetItem) {
  const equals = problem.solution.reduce((n, l) => n + Math.min(3, Math.max(1, (textOf(l.math).match(/[=≈]/g) ?? []).length)), 0)
  return (problem.solution.length + equals) / 2 + (MORE_LINES[kind.id] ?? 0)
}
/**
 * Exam reviews: one part for each unit ("Functions") instead of one for each of its 80 or so types, which saves pages of
 * headings. The questions and their order in the plan stay the same.
 */
export function groupByUnit(plan: SheetPlan): SheetPlan {
  const all = [...plan.base, ...plan.traps, ...plan.extra]
  const unitOf = plan.parts.map((p, i) => (p.trap ? p.label : (all.find((x) => x.part === i)?.kind.group ?? p.label).split(' · ')[0]))
  const units = [...new Set(unitOf)]
  if (plan.parts.length <= 8 || units.length < 2 || !all.some((x) => x.kind.group?.includes(' · '))) return plan
  const move = (x: SheetItem) => ({ ...x, part: units.indexOf(unitOf[x.part]), order: x.part })
  return {
    parts: units.map((label) => {
      const mine = plan.parts.filter((_, i) => unitOf[i] === label)
      return { label, hasMethods: mine.every((p) => p.hasMethods), trap: mine.every((p) => p.trap) }
    }),
    base: plan.base.map(move), traps: plan.traps.map(move), extra: plan.extra.map(move),
  }
}

/** Blank space for the student's work, in inches: so much for each line, less when the answer is only read off or recalled. */
export function workSpace(item: SheetItem) {
  if (needsChoices(item)) return Math.max(0.25, 0.14 * workLines(item) + 0.1)
  const quick = answerAtEnd(item) && !item.trap
  const sketch = item.problem.visual && item.problem.hint ? (quick ? 1.2 : 1.6) : 0 // the student draws the picture
  const lines = workLines(item)
  return Math.min(6, Math.max(sketch, quick ? Math.max(0.6, 0.25 * lines + 0.2) : Math.max(0.8, 0.28 * lines + 0.25)))
}
/** the space before it depended on the lines: codes from the first version choose their questions by it, so it must not change */
export const oldWorkSpace = (item: SheetItem) => (needsChoices(item) ? 0.25 : Math.min(6, Math.max(1.5, 0.38 * item.problem.solution.length + 0.35)))

/** part letters: A … Z, then AA, AB … */
export const letter = (i: number): string => (i < 26 ? '' : letter(Math.floor(i / 26) - 1)) + String.fromCharCode(65 + (i % 26))

/** the steps a student has to answer (the same ones practice asks for) */
export function askedSteps({ kind, problem }: SheetItem) {
  const n = problem.steps.length
  if (kind.printLast || problem.proof) return [problem.steps[n - 1]]
  if (kind.test === 'all') return problem.steps
  return [...new Set([...(kind.test ?? []).filter((i) => i < n - 1), n - 1])].sort((a, b) => a - b).map((i) => problem.steps[i])
}

/** "Which of these…" questions only make sense with their choices printed */
export function needsChoices(item: SheetItem) {
  const asked = askedSteps(item)
  if (asked.length > 1 || item.problem.proof) return false
  const text = (x: unknown) => (typeof x === 'string' ? x : '')
  if (/which (pair|of these|one)\b/i.test(promptText(item.problem))) return true
  // "Write 8,100 in scientific notation" can be answered on its own, even when practice says "Choose one"
  if (/^(write|convert|find|calculate|solve|evaluate|simplify|factor|expand)\b/i.test(promptText(item.problem).trim())) return false
  return /^(choose|which)\b/i.test(text(asked[0].ask).replace(/^Step \d+:\s*/, '')) || /^(which|one of these)\b|which equation (of|matches)/i.test(promptText(item.problem))
}
/**
 * Math types with no work to show: read off an equation, graph or table, or recalled. An answer under the question would
 * give it away. A pattern means only the questions whose prompt matches it.
 */
export const NO_WORK: Record<string, true | RegExp> = {
  // Grades 9 and 10
  explaw9: true, firstdiff9: true, geoterms: true, vform2: /^For the parabola/, pargraph2: true, partrans2: true, secdiff2: /^Is this relation/,
  // Grade 11
  domrange: true, isfunc: true, transeq: true, expgraph: true, expmodel: true, classify: true,
  special: true, angleinfo: true, exactany: true, castangle: true, signs11: true, spot: true, simp: true, sinprops: true, graphfeat: true,
  // Grade 12
  endbeh: true, polygraph: true, ratasym: true, ratgraph: true, logeval: true, logform: true, loggraph: true,
  radexact: true, radsin: true, radgraph: true, recgraph: true, spot12: true, decomp: true, evenodd: true, fgraph12: true, comp12: /bearing/,
  unifdm: /what kind|each outcome/i, whichdm: true, sampledm: true, misleaddm: true, expobsdm: true, corrdm: true, boxdm: true, histdm: true,
}
/**
 * Types whose question already names everything to find ("Find the domain and range of …"), so a worksheet doesn't list
 * a) the domain b) the range under it. A pattern means only the questions whose prompt matches it. Leave a type out when
 * a part asks for something the question doesn't say.
 */
export const SAYS_PARTS: Record<string, true | RegExp> = {
  domrange: true, quadmax: true, rational: true, arules: true, grules: true, qterms: true, qform: true,
  angleinfo: true, castangle: true, castneg: true, pyramid3d: true, ratasym: true, crit12: true, vform2: true, variation9: true, fp12: true,
  castterm: true, ratiosign: true, heli: true, fourways: true,
  kdist: true, kspeed: /takes [\d.]+ s\./, kconv: true, kdt: true, kaccel: /^(?!.*convert to)/, kvt: true, kfall: true,
  feq: /(friction force and|air resistance and the lift)/, fweight: /^Find the weight/, felev: true, fconn: true,
  fpulley: /acceleration and the tension/, fmotion: /acceleration and its displacement/, ewet: true, eshc: true,
}
const listed = (table: Record<string, true | RegExp>, { kind, problem }: SheetItem) => {
  const rule = table[kind.id]
  return rule === true || (!!rule && rule.test(promptText(problem).trim()))
}
const last = (n: number) => [n - 1]
const notFirst = (n: number) => Array.from({ length: n - 1 }, (_, i) => i + 1)
/** which steps a worksheet asks for, when practice also asks for helper steps the question itself never mentions */
const PRINTED: Record<string, (n: number) => number[]> = {
  exactany: last, exactexpr: last, logeq: last, farval: last, sincos: last, endbeh: last, cliff3d: last, pole3d: last, tower3d: last,
  castterm: notFirst, ratiosign: notFirst, heli: () => [1, 0], // heli: in the order the question names them
}
/** the question names two things to find, though practice only asks for the second */
const ALL_STEPS = new Set(['vform2', 'variation9', 'fp12'])
/** the steps a worksheet asks for and gives answers to */
export function printedSteps(item: SheetItem) {
  if (ALL_STEPS.has(item.kind.id)) return item.problem.steps
  const steps = askedSteps(item)
  return steps.length > 1 && PRINTED[item.kind.id] ? PRINTED[item.kind.id](steps.length).map((i) => steps[i]) : steps
}
/** does this question need its parts written out? */
export const showsParts = (item: SheetItem) => printedSteps(item).length > 1 && !listed(SAYS_PARTS, item)

/** math worksheets: is this answer kept for the end of the sheet? Traps too, where "The traps, explained" gives it. */
export function answerAtEnd(item: SheetItem) {
  if (item.problem.proof) return false
  return item.trap || needsChoices(item) || listed(NO_WORK, item)
}
/** the words of a prompt (its class names and other props left out) */
export const promptText = (p: Problem) => textOf(p.prompt)
export function textOf(node: unknown): string {
  const walk = (n: unknown): string => {
    if (typeof n === 'string' || typeof n === 'number') return String(n)
    if (Array.isArray(n)) return n.map(walk).join('')
    if (n && typeof n === 'object' && 'props' in n) {
      const p = (n as { props: { children?: unknown; say?: unknown; then?: unknown } }).props
      return walk([p.say, p.children, p.then].filter((x) => x !== undefined)) // <Do> keeps its words in say and then
    }
    return ''
  }
  return walk(node)
}

/** Split items into pages, never past a page's height. `cost` is an item's height in inches; a trap part starts a new page. */
export function paginate(items: SheetItem[], cost: (x: SheetItem, first: boolean) => number, firstPage = 8.95, otherPages = 9.3): SheetItem[][] {
  const sorted = [...items].sort((a, b) => a.part - b.part || (a.order ?? 0) - (b.order ?? 0)) // stable: questions keep their order inside a part
  const pages: SheetItem[][] = []
  let left = 0
  sorted.forEach((x, i) => {
    const first = i === 0 || sorted[i - 1].part !== x.part
    const c = cost(x, first)
    if (!pages.length || c > left || (x.trap && first)) {
      left = pages.length ? otherPages : firstPage
      pages.push([])
    }
    pages[pages.length - 1].push(x)
    left -= c
  })
  return pages
}

/**
 * The questions that fit on `pages` pages. Everything in the plan (every method, then the traps) comes first; extra
 * questions fill what is left. `min` is how many pages it takes to cover everything. The sheet is always the first `n`
 * questions of the plan, so a code can name them with one number (`exact`). `old`: codes from before that skipped a
 * question that didn't fit and tried the next ones.
 */
export function fitSheet(plan: SheetPlan, cost: (x: SheetItem, first: boolean) => number, pages?: number, { exact, old }: { exact?: number; old?: boolean } = {}) {
  const full = [...plan.base, ...plan.traps]
  const min = paginate(full, cost).length
  const target = pages ?? min
  if (exact) return { min, pages: paginate([...full, ...plan.extra].slice(0, exact), cost), complete: exact >= full.length }
  const keep: SheetItem[] = target >= min ? [...full] : []
  for (const x of target >= min ? plan.extra : full) {
    if (paginate([...keep, x], cost).length <= target) keep.push(x)
    else if (!old) break
  }
  return { min, pages: paginate(keep, cost), complete: target >= min }
}
