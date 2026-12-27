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

/** Blank space for the student's work, in inches: the longer the worked solution, the more room. */
export const workSpace = (item: SheetItem) => (needsChoices(item) ? 0.25 : Math.min(6, Math.max(1.5, 0.38 * item.problem.solution.length + 0.35)))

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
/** the words of a prompt (its class names and other props left out) */
export function promptText(p: Problem): string {
  const walk = (n: unknown): string => {
    if (typeof n === 'string' || typeof n === 'number') return String(n)
    if (Array.isArray(n)) return n.map(walk).join('')
    if (n && typeof n === 'object' && 'props' in n) {
      const p = (n as { props: { children?: unknown; say?: unknown; then?: unknown } }).props
      return walk([p.say, p.children, p.then].filter((x) => x !== undefined)) // <Do> keeps its words in say and then
    }
    return ''
  }
  return walk(p.prompt)
}

/** Split items into pages, never past a page's height. `cost` is an item's height in inches; a trap part starts a new page. */
export function paginate(items: SheetItem[], cost: (x: SheetItem, first: boolean) => number, firstPage = 8.95, otherPages = 9.3): SheetItem[][] {
  const sorted = [...items].sort((a, b) => a.part - b.part) // stable: questions keep their order inside a part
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
