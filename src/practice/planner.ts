import type { Results } from '../lib/progress'
import { PRACTICE_SETS } from './sets'
import type { Kind } from './types'

/** the unit sets (every set but the exam reviews, which repeat them) */
export const UNITS = PRACTICE_SETS.filter((s) => !s.featured)
export const unitsOf = (course: string) => UNITS.filter((s) => s.course.startsWith(course))
/** every question type once */
export const ALL_KINDS: Kind[] = UNITS.flatMap((s) => s.kinds)
const BY_ID = new Map(ALL_KINDS.map((k) => [k.id, k]))
export const kindById = (id: string) => BY_ID.get(id)
export const unitOfKind = (id: string) => UNITS.find((s) => s.kinds.some((k) => k.id === id))

export const newCode = (kind: string) => `${kind}.${1000 + Math.floor(Math.random() * 90000)}`

const shuffled = <T,>(xs: T[], rand: () => number) => {
  const a = [...xs]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/**
 * One day's question types for a test: up to half are types the student missed, then types not tried yet, then the ones
 * practised longest ago. Fewer types than questions: go around again.
 */
export function pickForTest(kinds: string[], results: Results, size: number, rand: () => number = Math.random): string[] {
  const ids = shuffled(kinds, rand)
  if (!ids.length) return []
  const missed = ids.filter((k) => results[k]?.due).sort((a, b) => results[b].missed - results[a].missed)
  const fresh = ids.filter((k) => !results[k])
  const known = ids.filter((k) => results[k] && !results[k].due).sort((a, b) => results[a].at.localeCompare(results[b].at))
  const half = Math.ceil(size / 2)
  const order = [...missed.slice(0, half), ...fresh, ...known, ...missed.slice(half)]
  const out: string[] = []
  while (out.length < size) out.push(...shuffled(order.slice(0, size - out.length), rand))
  return out
}
