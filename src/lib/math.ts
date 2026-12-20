export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))
export const round = (v: number, d = 1) => Math.round(v * 10 ** d) / 10 ** d
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)
export const toDeg = (r: number) => (r * 180) / Math.PI
export const toRad = (d: number) => (d * Math.PI) / 180

export function gcd(a: number, b: number): number {
  a = Math.abs(a)
  b = Math.abs(b)
  while (b) [a, b] = [b, a % b]
  return a || 1
}

/** Reduced fraction as text: frac(4, 6) -> "2/3", frac(-3, 1) -> "−3". */
export function frac(n: number, d: number): string {
  if (d === 0) return 'undefined'
  const neg = n * d < 0
  n = Math.abs(n)
  d = Math.abs(d)
  const g = gcd(n, d)
  n /= g
  d /= g
  return `${neg ? '−' : ''}${d === 1 ? n : `${n}/${d}`}`
}

/** "+ 3" / "− 3" for writing terms after another term. */
export const signed = (v: number) => (v < 0 ? `− ${Math.abs(v)}` : `+ ${v}`)

/** Proper minus sign for display. */
export const num = (v: number, d = 1) => {
  const r = round(v, d)
  return r < 0 ? `−${Math.abs(r)}` : `${r}`
}

export type Pt = { x: number; y: number }
export const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y)
export const pts = (list: Pt[]) => list.map((p) => `${p.x},${p.y}`).join(' ')

/* ---------- Counting and probability ---------- */
export const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1))
export const nPr = (n: number, r: number) => fact(n) / fact(n - r)
export function nCr(n: number, r: number) {
  if (r < 0 || r > n) return 0
  let c = 1
  for (let i = 1; i <= r; i++) c = (c * (n - r + i)) / i
  return Math.round(c)
}

/** Standard normal cumulative probability P(Z < z) (Abramowitz–Stegun approximation). */
export function normalCdf(z: number) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z))
  const d = 0.3989423 * Math.exp((-z * z) / 2)
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))))
  return z > 0 ? 1 - p : p
}
export const normalPdf = (x: number, mu: number, sigma: number) =>
  Math.exp(-((x - mu) ** 2) / (2 * sigma * sigma)) / (sigma * Math.sqrt(2 * Math.PI))

/** A friendly box size (1, 2, 5, 10, 20, …) so that `peak` fits in `boxes` boxes, with a little headroom. */
export function niceStep(peak: number, boxes: number) {
  const raw = Math.max(peak * 1.2, 1e-9) / boxes
  const mag = 10 ** Math.floor(Math.log10(raw))
  return [1, 2, 5, 10].map((k) => k * mag).find((v) => v >= raw) ?? 10 * mag
}
