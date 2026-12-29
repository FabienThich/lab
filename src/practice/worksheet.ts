import { Children, createElement, Fragment, isValidElement, type ReactNode } from 'react'
import { makeRng } from '../lib/rng'
import { nodeText, questionText } from './qtext'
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

/** the least height a question can take on paper, in inches: one line of text and its writing space (two drill questions share a row) */
const leastHeight = (x: SheetItem) => (workSpace(x) + 0.4) * (drillOf(x)?.half ? 0.5 : 1)

/**
 * The extra questions go round every topic and method again and again: `rounds` of 1 covers everything a second time, and
 * `room` (inches of paper) stops them once they can't all fit. Neither changes which ones come first.
 */
export function planSheet(kinds: Kind[], picked: string[], sheet: number, extraCount: number, { room = Infinity, rounds = Infinity }: { room?: number; rounds?: number } = {}): SheetPlan {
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
  let left = room - [...base, ...traps].reduce((sum, x) => sum + leastHeight(x), 0)
  const more = () => extra.length < extraCount && left > 0
  for (let added = true, round = 0; added && more() && round < rounds; round++) {
    added = false
    for (let j = 0; j < longest && more(); j++) {
      slots.forEach((s, part) => {
        const item = j < s.length && more() ? next(s[j], part) : null
        if (item) {
          extra.push(item)
          if (room < Infinity) left -= leastHeight(item)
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
  hyp9: true, samp9: /biased|What type of sample|What is the population/, scat9: true, fit9: true, dtg9: /^Which of these/, class9: true, poly9: /^(Classify|State)/,
  partial9: /^(Classify|Does this graph)/, slopeg9: /^Find the slope of this/, sys9: /^What is the solution/, mb9: /^(State|Use the graph)/, optsq9: /^Which of these/,
  explaw9: true, firstdiff9: true, geoterms: true, vform2: /^For the parabola/, pargraph2: true, partrans2: true, secdiff2: /^Is this relation/,
  // Grade 11
  domrange: true, isfunc: true, transeq: true, expgraph: true, expmodel: true, classify: true,
  special: true, angleinfo: true, exactany: true, castangle: true, signs11: true, spot: true, simp: true, sinprops: true, graphfeat: true,
  // Grade 12
  endbeh: true, polygraph: true, ratasym: true, ratgraph: true, logeval: true, logform: true, loggraph: true,
  radexact: true, radsin: true, radgraph: true, recgraph: true, spot12: true, decomp: true, evenodd: true, fgraph12: true, comp12: /bearing/, compper: true, compiter: /what happens/,
  unifdm: /what kind|each outcome/i, whichdm: true, sampledm: true, misleaddm: true, expobsdm: true, corrdm: true, boxdm: true, histdm: true,
}
/**
 * Types whose question already names everything to find ("Find the domain and range of …"), so a worksheet doesn't list
 * a) the domain b) the range under it. A pattern means only the questions whose prompt matches it. Leave a type out when
 * a part asks for something the question doesn't say.
 */
export const SAYS_PARTS: Record<string, true | RegExp> = {
  lines9: /x and y/, tri9: /x and y/, quad9: /x and y/, mb9: /^State/, stdform9: /^Find the slope and/, inter9: /^Find the x-intercept/,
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

/* ---------- drills: questions with the same instruction ("Expand and simplify:") go under it in two columns ---------- */
export type Drill = {
  /** the same for questions that can share the instruction */
  key: string
  /** the instruction, with a colon (or question mark) at the end */
  say: ReactNode
  /** the instruction's length in letters, to know how many lines it takes */
  long: number
  /** what is left of the question: its expression or equation */
  body: ReactNode
  /** short enough, with little enough working, for half the page */
  half: boolean
}
const ORDERS = /^(Evaluate|Simplify|Expand|Factor|Solve|Find|Write|Describe|Convert|Change|Differentiate|Divide|Rearrange|Classify|State|Use the|Is this|Are these|How many|On which|For which)\b/
const drills = new WeakMap<Problem, Drill | null>()
/** splits "Solve [equation] for 0° ≤ θ ≤ 360°." into its instruction and its equation; null when a question isn't like that */
export function drillOf(item: SheetItem): Drill | null {
  const known = drills.get(item.problem)
  if (known !== undefined) return known
  const d = findDrill(item)
  drills.set(item.problem, d)
  return d
}
function findDrill(item: SheetItem): Drill | null {
  const { problem } = item
  if (item.trap || problem.proof || (problem.visual && !problem.hint) || needsChoices(item) || showsParts(item)) return null
  const flat = (n: ReactNode): ReactNode[] =>
    Children.toArray(n).flatMap((k) => (isValidElement<{ children?: ReactNode }>(k) && k.type === Fragment ? flat(k.props.children) : [k]))
  const kids = flat(problem.prompt)
  const at = kids.findIndex((k) => typeof k !== 'string' && typeof k !== 'number')
  if (at < 1 || !isEquation(kids[at])) return null
  const lead = kids.slice(0, at).join('').trim()
  const after = kids.slice(at + 1)
  const tail = after.map(nodeText).join('').trim()
  // after the equation only "for 0° ≤ θ ≤ 360°." can move into the instruction
  if (!ORDERS.test(lead) || !/^(\.?$|for\b)/.test(tail)) return null
  const start = lead.replace(/\s*:$/, '')
  const rest = typeof after[after.length - 1] === 'string' ? [...after.slice(0, -1), (after[after.length - 1] as string).replace(/\.\s*$/, '')] : after
  return {
    key: `${start}|${tail}`,
    say: createElement(Fragment, null, start, tail.length > 1 && ' ', ...rest, /\?$/.test(start) ? '' : ':'),
    long: start.length + tail.length,
    body: kids[at],
    half: printWidth(kids[at]) <= 27 && workLines(item) <= 9,
  }
}
/**
 * About how wide a piece of math prints, in letters. Worked out from the question itself, never measured on the screen,
 * so every device makes the same columns.
 */
function printWidth(n: ReactNode): number {
  if (n == null || typeof n === 'boolean') return 0
  if (typeof n === 'string' || typeof n === 'number') return [...String(n)].reduce((w, c) => w + (c === ' ' ? 0.6 : 1), 0)
  if (Array.isArray(n)) {
    let line = 0, widest = 0
    for (const k of n) {
      if (isValidElement(k) && k.type === 'br') line = 0
      else line += printWidth(k)
      widest = Math.max(widest, line)
    }
    return widest
  }
  if (!isValidElement<{ className?: string; children?: ReactNode; 'data-tall'?: unknown }>(n)) return Infinity
  const { type, props } = n
  if (typeof type === 'function') {
    try {
      return printWidth((type as (p: unknown) => ReactNode)(props))
    } catch {
      return Infinity
    }
  }
  if (type === 'svg') return 1
  if (/\bsr-only\b/.test(props.className ?? '')) return 0
  if (props['data-tall'] !== undefined) return 0.4 + Math.max(...Children.toArray(props.children).map(printWidth))
  // data-full: an exponent that used to be typed (²) keeps its old width, so sheets already printed keep their columns
  return printWidth(props.children) * ((type === 'sup' && !('data-full' in props)) || type === 'sub' ? 0.7 : 1)
}
/** an expression or equation set in the math font (not a table or a picture) */
function isEquation(n: ReactNode): boolean {
  if (!isValidElement<{ className?: string; children?: ReactNode }>(n)) return false
  if (typeof n.type === 'string') return n.type === 'span' && /\bmath\b/.test(n.props.className ?? '')
  try {
    return isEquation((n.type as (p: unknown) => ReactNode)(n.props))
  } catch {
    return false
  }
}

/** one or two questions side by side; `drill` is set when they stand under a shared instruction */
export type SheetRow = { items: SheetItem[]; drill?: Drill; form?: 'half' | 'wide' }
/** how tall an instruction is, in inches */
export const sayHeight = (d: Drill) => 0.12 + 0.215 * Math.ceil(d.long / 80)

/** the questions in the order they are printed, in rows. Without `grid` (sheets printed before there were columns) each has its own row. */
export function rowsOf(items: SheetItem[], grid: boolean): SheetRow[] {
  const sorted = [...items].sort((a, b) => a.part - b.part || (a.order ?? 0) - (b.order ?? 0)) // stable: questions keep their order inside a part
  if (!grid) return sorted.map((x) => ({ items: [x] }))
  const groups = new Map<string, SheetItem[]>()
  sorted.forEach((x, i) => {
    const d = drillOf(x)
    const key = `${x.part}|${x.order ?? ''}|${d ? d.key : `#${i}`}`
    groups.set(key, [...(groups.get(key) ?? []), x])
  })
  // a part's groups stay together: they were met in the order of the parts
  return [...groups.values()].flatMap((group): SheetRow[] => {
    const drill = group.length > 1 ? drillOf(group[0]) : null
    if (!drill) return group.map((x) => ({ items: [x] }))
    const small = group.filter((x) => drillOf(x)!.half)
    const pairs = Array.from({ length: Math.ceil(small.length / 2) }, (_, i): SheetRow => ({ items: small.slice(2 * i, 2 * i + 2), drill, form: 'half' }))
    return [...pairs, ...group.filter((x) => !drillOf(x)!.half).map((x): SheetRow => ({ items: [x], drill, form: 'wide' }))]
  })
}

/** `cost`: a question's height in inches, in the form it has in its row. `heading`: the height of a part's heading. */
export type Cost = { of: (x: SheetItem, form?: 'half' | 'wide') => number; heading: (x: SheetItem) => number }
/** is this row's instruction printed above it? Under a new instruction, and again at the top of a page. */
export const saysIt = (row: SheetRow, before?: SheetRow) => !!row.drill && (!before || before.drill !== row.drill || before.items[0].part !== row.items[0].part)
export const rowHeight = (row: SheetRow, { of }: Cost) => Math.max(...row.items.map((x) => of(x, row.form)))

/** Split rows into pages, never past a page's height; a trap part starts a new page. */
export function paginate(rows: SheetRow[], cost: Cost, firstPage = 8.95, otherPages = 9.3): SheetRow[][] {
  const pages: SheetRow[][] = []
  let left = 0
  rows.forEach((row, i) => {
    const x = row.items[0]
    const first = i === 0 || rows[i - 1].items[0].part !== x.part
    const say = (before?: SheetRow) => (saysIt(row, before) ? sayHeight(row.drill!) : 0)
    const tall = rowHeight(row, cost) + (first ? cost.heading(x) : 0)
    let c = tall + say(rows[i - 1])
    if (!pages.length || c > left || (x.trap && first)) {
      left = pages.length ? otherPages : firstPage
      pages.push([])
      c = tall + say()
    }
    pages[pages.length - 1].push(row)
    left -= c
  })
  return pages
}

/**
 * The questions that fit on `pages` pages. Everything in the plan (every method, then the traps) comes first; extra
 * questions fill what is left. `min` is how many pages it takes to cover everything. The sheet is always the first `n`
 * questions of the plan, so a code can name them with one number (`exact`). `old`: codes from before that skipped a
 * question that didn't fit and tried the next ones. `grid`: drills in two columns.
 */
export function fitSheet(plan: SheetPlan, cost: Cost, pages?: number, { exact, old, grid = false }: { exact?: number; old?: boolean; grid?: boolean } = {}) {
  const lay = (items: SheetItem[]) => paginate(rowsOf(items, grid), cost)
  const full = [...plan.base, ...plan.traps]
  const min = lay(full).length
  const target = pages ?? min
  if (exact) return { min, pages: lay([...full, ...plan.extra].slice(0, exact)), complete: exact >= full.length }
  const complete = target >= min
  if (!old) {
    // the most questions that fit, found by halving: one more question (almost) never takes fewer pages
    const line = complete ? [...full, ...plan.extra] : full
    let lo = complete ? full.length : 0, hi = line.length
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2)
      if (lay(line.slice(0, mid)).length <= target) lo = mid
      else hi = mid - 1
    }
    return { min, pages: lay(line.slice(0, lo)), complete }
  }
  const keep: SheetItem[] = complete ? [...full] : []
  for (const x of complete ? plan.extra : full) if (lay([...keep, x]).length <= target) keep.push(x)
  return { min, pages: lay(keep), complete }
}
