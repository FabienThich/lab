import type { Pt } from './math'

/** Direction from v to p in "math" degrees (counter-clockwise, y up) for SVG's y-down screen. */
export const dirDeg = (v: Pt, p: Pt) => (Math.atan2(-(p.y - v.y), p.x - v.x) * 180) / Math.PI

const norm360 = (d: number) => ((d % 360) + 360) % 360

/** Interior angle at v between rays to p and q: returns start direction and sweep (both degrees, CCW). */
export function interiorWedge(v: Pt, p: Pt, q: Pt) {
  const a = dirDeg(v, p)
  const b = dirDeg(v, q)
  const diff = norm360(b - a)
  return diff <= 180 ? { start: a, sweep: diff } : { start: b, sweep: 360 - diff }
}

/** SVG path for a filled pie wedge, angles in math degrees (CCW from +x). */
export function sectorPath(cx: number, cy: number, r: number, startDeg: number, sweepDeg: number) {
  const s = (startDeg * Math.PI) / 180
  const e = ((startDeg + sweepDeg) * Math.PI) / 180
  const x1 = cx + r * Math.cos(s)
  const y1 = cy - r * Math.sin(s)
  const x2 = cx + r * Math.cos(e)
  const y2 = cy - r * Math.sin(e)
  const large = sweepDeg > 180 ? 1 : 0
  return `M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${large} 0 ${x2},${y2} Z`
}

/** Shortest signed difference from angle a to angle b, in degrees. */
export const angleDelta = (a: number, b: number) => ((((b - a) % 360) + 540) % 360) - 180
