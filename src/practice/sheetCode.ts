import { PRACTICE_SETS } from './sets'

/**
 * Worksheet codes, printed at the bottom of every page: TRIG-11-12345-9-3KF0-QX is
 * set - sheet number - question pages (0 = as many as needed) - ticked topics - check letters.
 * The topics are one bit per type in the set's list, so the check letters also catch a code from before the list
 * changed (as well as typing mistakes) instead of quietly opening a different sheet.
 */
export type SheetRef = { slug: string; topics: string[]; pages: number; sheet: number }

const DIGITS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ' // no I, L, O or U: easy to mix up on paper
const clean = (s: string) => s.replace(/[IL]/g, '1').replace(/O/g, '0')

const checkOf = ({ slug, topics, pages, sheet }: SheetRef) => {
  let h = 2166136261
  for (const c of [slug, sheet, pages, ...[...topics].sort()].join('|')) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  h ^= h >>> 15
  return DIGITS[h & 31] + DIGITS[(h >>> 5) & 31]
}

export function sheetCode(ref: SheetRef): string {
  const kinds = PRACTICE_SETS.find((s) => s.slug === ref.slug)!.kinds
  let bits = 0n
  kinds.forEach((k, i) => {
    if (ref.topics.includes(k.id)) bits |= 1n << BigInt(i)
  })
  let mask = ''
  for (; bits > 0n; bits >>= 5n) mask = DIGITS[Number(bits & 31n)] + mask
  return [ref.slug.toUpperCase(), ref.sheet, ref.pages, mask || '0', checkOf(ref)].join('-')
}

/** The worksheet a typed code stands for, or null if it isn't a worksheet code that works. */
export function readSheetCode(typed: string): SheetRef | null {
  const m = typed.toUpperCase().replace(/\s+/g, '').replace(/[‐-―−]/g, '-').match(/^(.+)-([0-9OIL]+)-([0-9OIL]+)-([0-9A-Z]+)-([0-9A-Z]{2})$/)
  const set = m && PRACTICE_SETS.find((s) => s.slug === m[1].toLowerCase())
  if (!m || !set) return null
  let bits = 0n
  for (const c of clean(m[4])) {
    const d = DIGITS.indexOf(c)
    if (d < 0) return null
    bits = (bits << 5n) | BigInt(d)
  }
  if (bits >> BigInt(set.kinds.length)) return null
  const topics = set.kinds.filter((_, i) => (bits >> BigInt(i)) & 1n).map((k) => k.id)
  const ref = { slug: set.slug, topics, pages: Number(clean(m[3])), sheet: Number(clean(m[2])) }
  return topics.length && checkOf(ref) === clean(m[5]) ? ref : null
}

export const sheetPath = ({ slug, topics, pages, sheet }: SheetRef) => `/worksheet/${slug}?topics=${topics.join(',')}&sheet=${sheet}${pages ? `&pages=${pages}` : ''}`
