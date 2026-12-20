import { PRACTICE_SETS } from './sets'
import type { Kind } from './types'

/** Every practice set, for the automatic test (scripts/check-practice.mjs). */
export const ALL_SETS: Record<string, Kind[]> = Object.fromEntries(PRACTICE_SETS.map((s) => [s.slug, s.kinds]))
