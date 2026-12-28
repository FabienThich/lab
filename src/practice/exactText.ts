/**
 * Works out the value of exact math written in the short notation of kit.tsx: {2√3|3}, √2 + 2, sec(−30°), 3² − (√3)².
 * The exact-radical questions use it to check the very text a student sees, not the numbers it was made from.
 * `vars` gives letters a value: θ in degrees, r.
 */
const TRIG: Record<string, (r: number) => number> = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan,
  csc: (r) => 1 / Math.sin(r), sec: (r) => 1 / Math.cos(r), cot: (r) => 1 / Math.tan(r),
}
export function exactValue(s: string, vars: Record<string, number> = {}): number {
  let i = 0
  const space = () => { while (s[i] === ' ') i++ }
  const eat = (c: string) => { space(); if (s[i] !== c) throw new Error(`expected ${c} at ${i} in ${s}`); i++ }
  const sum = (): number => {
    let v = product()
    for (space(); s[i] === '+' || s[i] === '−'; space()) v = s[i++] === '+' ? v + product() : v - product()
    return v
  }
  const product = (): number => {
    let v = factor()
    for (space(); i < s.length && !'+−|})⟩'.includes(s[i]); space()) {
      if (s[i] === '×') i++
      v *= factor()
    }
    return v
  }
  const factor = (): number => {
    space()
    if (s[i] === '−') { i++; return -factor() }
    let v = atom()
    while (s[i] === '²') { v *= v; i++ }
    return v
  }
  const atom = (): number => {
    space()
    const num = s.slice(i).match(/^\d+(\.\d+)?/)
    if (num) { i += num[0].length; return Number(num[0]) }
    if (s[i] === '√') { i++; return Math.sqrt(atom()) }
    if (s[i] === '{') { i++; const n = sum(); eat('|'); const d = sum(); eat('}'); return n / d }
    if (s[i] === '(' || s[i] === '⟨') { const shut = s[i++] === '(' ? ')' : '⟩', v = sum(); eat(shut); return v }
    const trig = s.slice(i).match(/^(sin|cos|tan|csc|sec|cot) ?(?:(\d+)°|\(−(\d+)°\)|(θ))/)
    if (trig) { i += trig[0].length; return TRIG[trig[1]](((trig[2] ? Number(trig[2]) : trig[3] ? -Number(trig[3]) : vars.θ) * Math.PI) / 180) }
    if (s[i] in vars) return vars[s[i++]]
    throw new Error(`can't read "${s.slice(i)}" in ${s}`)
  }
  const v = sum()
  space()
  if (i < s.length) throw new Error(`stopped at "${s.slice(i)}" in ${s}`)
  return v
}

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)
/** Is an exact answer finished? No root in a denominator, no square left under a root, and nothing left to cancel. */
export function isSimplest(s: string): boolean {
  const roots = [...s.matchAll(/√(\d+)/g)].map((m) => Number(m[1]))
  if (roots.some((n) => n < 2 || [4, 9, 25, 49, 121, 169].some((f) => n % f === 0))) return false
  if (!s.includes('{')) return !s.includes('×')
  const m = s.match(/^−?\{([^{}|]+)\|(\d+)\}$/) // one fraction, whole number on the bottom
  if (!m || Number(m[2]) < 2) return false
  const tops = m[1].split(/[+−]/).map((t) => t.trim()).filter(Boolean).map((t) => Number(t.match(/^\d+/)?.[0] ?? 1))
  return tops.reduce(gcd, Number(m[2])) === 1
}
export const sameValue = (a: number, b: number) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a), Math.abs(b))
/** every side of "a = b = c" is worth the same; lines with words in them are skipped */
export function lineError(line: string, vars?: Record<string, number>): string | null {
  if (!line.includes('=') || /[≈→β]|^θ/.test(line)) return null
  const v = line.split('=').map((x) => exactValue(x, vars))
  return v.every((x) => sameValue(x, v[0])) ? null : `the sides of "${line}" differ: ${v.join(', ')}`
}
