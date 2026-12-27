/* oxlint-disable react/only-export-components -- question data file: the diagram lives beside the generators */
import { Frac } from '../../components/ui'
import type { Rng } from '../../lib/rng'
import { deg, one, prob, rad, showLine } from '../common'
import { close, nm, numChoices } from '../fmt'
import type { Kind, Problem } from '../types'

/* Grade 11 trig: bearings (N40°E means face north, then turn 40° toward the east) with the sine and cosine laws. */

type NS = 'N' | 'S'
type EW = 'E' | 'W'
type Dir = { ns: NS; ew: EW; t: number }
type Pt = [number, number] // [east, north]

const name = ({ ns, ew, t }: Dir) => `${ns}${nm(t, 0)}°${ew}`
const back = ({ ns, ew, t }: Dir): Dir => ({ ns: ns === 'N' ? 'S' : 'N', ew: ew === 'E' ? 'W' : 'E', t })
/** degrees clockwise from north */
const az = ({ ns, ew, t }: Dir) => (ns === 'N' ? (ew === 'E' ? t : 360 - t) : ew === 'E' ? 180 - t : 180 + t)
const fromAz = (a: number): Dir => {
  const z = ((a % 360) + 360) % 360
  return z < 90 ? { ns: 'N', ew: 'E', t: z } : z < 180 ? { ns: 'S', ew: 'E', t: 180 - z } : z < 270 ? { ns: 'S', ew: 'W', t: z - 180 } : { ns: 'N', ew: 'W', t: 360 - z }
}
const go = ([x, y]: Pt, d: Dir, r: number): Pt => [x + r * Math.sin(rad(az(d))), y + r * Math.cos(rad(az(d)))]
const dist = (p: Pt, q: Pt) => Math.hypot(p[0] - q[0], p[1] - q[1])
const azOf = (p: Pt, q: Pt) => (deg(Math.atan2(q[0] - p[0], q[1] - p[1])) + 360) % 360
const side = (x: number) => `${x.toFixed(1)} km` // asked "to one decimal place", so 11.0 stays 11.0
const WORD = { N: 'north', S: 'south', E: 'east', W: 'west' }

/** the angle between two bearings from the same point, and how to work it out */
function between(p: Dir, q: Dir): [number, string] {
  const [hi, lo] = p.t > q.t ? [p.t, q.t] : [q.t, p.t]
  if (p.ns === q.ns) return p.ew === q.ew ? [hi - lo, `${hi}° − ${lo}°`] : [p.t + q.t, `${p.t}° + ${q.t}°`]
  return p.ew === q.ew ? [180 - p.t - q.t, `180° − ${p.t}° − ${q.t}°`] : [180 - (hi - lo), `180° − (${hi}° − ${lo}°)`]
}

/* ---------- the diagram, drawn to scale from the real positions ---------- */
type Mark = { at: string; ns: NS; to: string; text: string }
type Draw = { pts: Record<string, Pt>; edges: [string, string, string, string][]; marks: Mark[]; inner?: { at: string; text: string } }
function Picture({ pts, edges, marks, inner }: Draw) {
  const names = Object.keys(pts), P = Object.values(pts)
  const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), W = 340, H = 300, pad = 62
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  const k = Math.min((W - 2 * pad) / (x1 - x0), (H - 2 * pad) / (y1 - y0))
  const at = (n: string): Pt => [W / 2 + (pts[n][0] - (x0 + x1) / 2) * k, H / 2 - (pts[n][1] - (y0 + y1) / 2) * k]
  const unit = (p: Pt, q: Pt): Pt => { const d = dist(p, q) || 1; return [(q[0] - p[0]) / d, (q[1] - p[1]) / d] }
  const move = (p: Pt, a: number, r: number): Pt => [p[0] + r * Math.cos(a), p[1] + r * Math.sin(a)]
  const mid: Pt = [names.reduce((t, n) => t + at(n)[0], 0) / 3, names.reduce((t, n) => t + at(n)[1], 0) / 3]
  const north = marks.map((m): [Pt, Pt] => [at(m.at), [at(m.at)[0], at(m.at)[1] + (m.ns === 'N' ? -46 : 46)]])
  const lines = [...edges.map(([a, b]): [Pt, Pt] => [at(a), at(b)]), ...north]
  const dots = lines.flatMap(([p, q]) => Array.from({ length: 61 }, (_, i): Pt => [p[0] + ((q[0] - p[0]) * i) / 60, p[1] + ((q[1] - p[1]) * i) / 60]))

  /* every label takes the first clear spot from its list: off the lines, off the other labels, inside the picture */
  type Label = { x: number; y: number; w: number; h: number; t: string; color: string; size: number }
  const placed: Label[] = []
  const place = (t: string, color: string, size: number, spots: Pt[]) => {
    const w = t.length * size * 0.6 + 4, h = size + 3
    const cost = ([x, y]: Pt, i: number) => i * 0.7
      + 400 * placed.filter((o) => Math.abs(o.x - x) < (o.w + w) / 2 && Math.abs(o.y - y) < (o.h + h) / 2).length
      + 3 * dots.filter((d) => Math.abs(d[0] - x) < w / 2 && Math.abs(d[1] - y) < h / 2).length
      + (x < w / 2 || x > W - w / 2 || y < h / 2 || y > H - h / 2 ? 100 : 0)
    const best = spots.map((p, i): [Pt, number] => [p, cost(p, i)]).reduce((a, b) => (b[1] < a[1] ? b : a))[0]
    placed.push({ x: best[0], y: best[1], w, h, t, color, size })
  }
  /** an arc at p from direction u to direction v (the smaller way), with its label near the middle of the angle */
  const arcs: { d: string; color: string }[] = []
  const angle = (p: Pt, u: Pt, v: Pt, r: number, t: string, color: string) => {
    const cross = u[0] * v[1] - u[1] * v[0], b = Math.atan2(u[1] + v[1], u[0] + v[0])
    arcs.push({ d: `M${p[0] + r * u[0]} ${p[1] + r * u[1]}A${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${p[0] + r * v[0]} ${p[1] + r * v[1]}`, color })
    place(t, color, 12, [0, 0.2, -0.2, 0.4, -0.4, 0.6, -0.6].flatMap((turn) => [14, 20, 26, 34, 42].map((more) => move(p, b + turn, r + more))))
  }
  marks.forEach((m, i) => place(m.ns, 'var(--color-muted)', 12, [[north[i][1][0], north[i][1][1] + (m.ns === 'N' ? -8 : 8)]]))
  names.forEach((n) => {
    const p = at(n), out = Math.atan2(p[1] - mid[1], p[0] - mid[0])
    place(n, 'var(--color-ink)', 14, [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.6, -1.6].map((turn) => move(p, out + turn, 15)))
  })
  marks.forEach((m) => angle(at(m.at), [0, m.ns === 'N' ? -1 : 1], unit(at(m.at), at(m.to)), 24, m.text, 'var(--color-ink)'))
  if (inner) {
    const [p, q] = names.filter((n) => n !== inner.at)
    angle(at(inner.at), unit(at(inner.at), at(p)), unit(at(inner.at), at(q)), 15, inner.text, 'var(--color-hi)')
  }
  edges.filter((e) => e[2]).forEach(([a, b, t, color]) => {
    const p = at(a), q = at(b), u = unit(p, q), c: Pt = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
    const away = (c[0] - mid[0]) * -u[1] + (c[1] - mid[1]) * u[0] > 0 ? 1 : -1
    place(t, color, 13, [1, -1].flatMap((way) => [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74].flatMap((f) => [0, 8, 18, 30].map((more): Pt => {
      const n: Pt = [-u[1] * away * way, u[0] * away * way], gap = 11 + (t.length * 3.6) * Math.abs(n[0]) + more
      return [p[0] + (q[0] - p[0]) * f + n[0] * gap, p[1] + (q[1] - p[1]) * f + n[1] * gap]
    }))))
  })
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto w-full max-w-md" role="img" aria-label="the path, with a north–south line at each point">
      {north.map(([p, q], i) => <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="var(--color-muted)" strokeWidth={1.5} strokeDasharray="4 4" />)}
      {edges.map(([a, b, , color]) => <line key={a + b} x1={at(a)[0]} y1={at(a)[1]} x2={at(b)[0]} y2={at(b)[1]} stroke={color} strokeWidth={3} />)}
      {arcs.map((a) => <path key={a.d} d={a.d} fill="none" stroke={a.color} strokeWidth={1.5} />)}
      {names.map((n) => <circle key={n} cx={at(n)[0]} cy={at(n)[1]} r={4} fill="var(--color-ink)" />)}
      {placed.map((l, i) => <text key={i} x={l.x} y={l.y + l.size * 0.35} textAnchor="middle" fontSize={l.size} fontWeight={600} fill={l.color} paintOrder="stroke" stroke="var(--color-panel)" strokeWidth={3}>{l.t}</text>)}
    </svg>
  )
}

const TRIPS = [
  { who: 'ship', from: 'a harbour', the: 'the harbour', first: 'sails', legs: [6, 30] },
  { who: 'hiker', from: 'a campsite', the: 'the campsite', first: 'walks', legs: [2, 9] },
  { who: 'plane', from: 'an airport', the: 'the airport', first: 'flies', legs: [60, 200] },
] as const
const METHODS = ['Two legs: the distance back (cosine law)', 'Two legs: the bearing back', 'Two lookouts sight the same point (sine law)', 'A ship sights a lighthouse twice (sine law)']
const A = 'var(--color-side-a)', B = 'var(--color-side-b)', C = 'var(--color-side-c)'

/* ---------- two legs: how far from the start, or which bearing leads straight back ---------- */
function twoLegs(rng: Rng, home: boolean): Problem {
  for (;;) {
    const T = rng.pick(TRIPS), big = T.legs[1] > 100 ? 10 : 1, leg = () => rng.int(T.legs[0] / big, T.legs[1] / big) * big
    const dir = (): Dir => ({ ns: rng.pick(['N', 'S'] as const), ew: rng.pick(['E', 'W'] as const), t: rng.int(4, 16) * 5 })
    const a = leg(), b = leg(), d1 = dir(), d2 = dir(), home1 = back(d1), [ang, how] = between(home1, d2)
    if (ang < 40 || ang > 150 || ang === 90 || a / b > 2.5 || b / a > 2.5) continue
    const c = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(rad(ang)))
    const P: Pt = [0, 0], Q = go(P, d1, a), R = go(Q, d2, b)
    const pts = { A: P, B: Q, C: R }
    const intro = <>A {T.who} leaves {T.from} and {T.first} {a} km on a bearing of {name(d1)}. The {T.who} then turns and {T.first} {b} km on a bearing of {name(d2)}.</>
    const visual = (done: boolean) => <Picture pts={pts} edges={[['A', 'B', `${a} km`, A], ['B', 'C', `${b} km`, B], ['A', 'C', done ? side(c) : '?', C]]} marks={[{ at: 'A', ns: d1.ns, to: 'B', text: `${d1.t}°` }, { at: 'B', ns: d2.ns, to: 'C', text: `${d2.t}°` }]} inner={done ? { at: 'B', text: `${ang}°` } : undefined} />
    const s1 = { math: <>from B, the way back to A is {name(home1)}</>, note: `the north–south lines are parallel, so the angle stays ${d1.t}°; A is ${T.the}, B is the turn, C is the end` }
    const s2 = { math: <>∠B = {how} = {ang}°</>, note: `the angle at B between ${name(home1)} and ${name(d2)}` }
    const s3 = { math: <>AC² = {a}² + {b}² − 2({a})({b}) cos {ang}° → AC ≈ {side(c)}</>, note: 'cosine law: two sides and the angle between them' }
    const angleStep = one(rng, 'Step 1: the angle inside the triangle at the turn', `${ang}°`, [
      [`${180 - ang}°`, 'That is how far it turns. The angle inside the triangle is measured from the way BACK to the start.'], [`${d1.t + d2.t}°`, 'Draw a north–south line at the turn, and mark the way back to the start.'],
      [`${Math.abs(d1.t - d2.t) || 90}°`, 'Draw a north–south line at the turn, and mark the way back to the start.'], [`${180 - d1.t}°`, 'Use both bearings.'], [`${180 - d2.t}°`, 'Use both bearings.'],
    ], showLine(<>∠B = {how} = {ang}°</>))
    const cosine = (x: number) => Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(rad(x)))
    const distStep = (ask: string) => ({ ask, choices: numChoices(rng, c, [
      [cosine(180 - ang), `The angle inside the triangle is ${ang}°, not ${180 - ang}°.`], [Math.hypot(a, b), `The angle at the turn is ${ang}°, not 90°: use the cosine law.`], [a + b, 'That is how far it travelled, not how far away it is.'],
    ], side), show: showLine(<>AC ≈ {side(c)}</>) })
    const right = () => (close(dist(P, R), c, 1e-9) ? null : 'cosine law and coordinates disagree')
    if (!home) return { ...prob(<>{intro} How far is the {T.who} from {T.the}, to one decimal place?</>, [angleStep, distStep('Step 2: the distance:')], [s1, s2, s3], right, visual), hint: 'diagram', method: METHODS[0] }

    // the angle at the end, C, is across from the first leg: keep it acute and safe to round
    const end = deg(Math.acos((b * b + c * c - a * a) / (2 * b * c))), rough = deg(Math.asin(Math.min(1, (a * Math.sin(rad(ang))) / (Math.round(c * 10) / 10))))
    const home2 = back(d2), final = azOf(R, P), F = fromAz(final), turned = (final - az(home2) + 540) % 360 - 180
    const whole = (x: number) => Math.round(x), safe = Math.abs((F.t % 1) - 0.5) > 0.12 && whole(rough) === whole(end)
    if (a >= Math.max(b, c) || end > 80 || end < 12 || F.t < 4 || F.t > 86 || !safe || Math.abs(rough - end) > 0.3) continue
    const e = `${nm(end, 1)}°`, u = `${home2.t}°`
    const calc = F.ns !== home2.ns ? `180° − ${u} − ${e}` : F.ew !== home2.ew ? `${e} − ${u}` : F.t > home2.t ? `${u} + ${e}` : `${u} − ${e}`
    const sure = () => right() ?? (close(Math.abs(turned), end, 1e-6) ? null : 'angle at the end is wrong')
    return { ...prob(<>{intro} What bearing leads straight back to {T.the}? Give the angle to the nearest degree.</>, [
      angleStep, distStep('Step 2: the distance back'),
      { ask: 'Step 3: the angle at the end of the trip', choices: numChoices(rng, end, [[180 - ang - end, 'That is the angle at the start.'], [ang, 'That is the angle at the turn.'], [90 - end, 'Use the sine law: match each side with the angle across from it.']], (x) => `${nm(x, 1)}°`), show: showLine(<>∠C ≈ {e}</>) },
      one(rng, 'Step 4: the bearing:', name(F), [
        [name(back(F)), `That is the direction from ${T.the} to the end of the trip.`], [name({ ...F, t: 90 - whole(F.t) }), 'Measure from the north–south line.'], [name(home2), 'That leads back to the turn, not to the start.'],
        [name({ ...F, t: whole(end) }), 'That is the angle inside the triangle. Measure from the north–south line.'], [name({ ...F, ew: F.ew === 'E' ? 'W' : 'E' }), 'Check east and west on your diagram.'],
      ]),
    ], [s1, s2, s3,
      { math: <><Frac n="sin C" d={a} /> = <Frac n={<>sin {ang}°</>} d={c.toFixed(1)} /> → ∠C ≈ {e}</>, note: 'sine law, with the unrounded distance; C is acute because AB is not the longest side' },
      { math: <>from C, the way back to B is {name(home2)}</>, note: `turn ${e} from there to face A` },
      { math: <>{calc} ≈ {whole(F.t)}°, so the bearing is {name(F)}</>, note: `measured from ${WORD[F.ns]} toward ${WORD[F.ew]}` },
    ], sure, visual), hint: 'diagram', method: METHODS[1] }
  }
}

/* ---------- two lookouts on an east–west line see the same thing ---------- */
function lookouts(rng: Rng): Problem {
  for (;;) {
    const p = rng.int(18, 72), q = rng.int(18, 72), d = rng.int(4, 30), ns = rng.pick(['N', 'N', 'S'] as const), fromA = rng.chance(0.5)
    if (p + q < 35 || p + q > 150 || p + q === 90 || Math.abs(p - q) < 5) continue
    const top = p + q, a = 90 - p, b = 90 - q, S = (x: number) => Math.sin(rad(x))
    const [mine, other] = fromA ? [b, a] : [a, b], x = (d * S(mine)) / S(top), you = fromA ? 'A' : 'B'
    const P: Pt = [0, 0], Q: Pt = [d, 0], F = go(P, { ns, ew: 'E', t: p }, x * (fromA ? 1 : S(b) / S(a)))
    const dA: Dir = { ns, ew: 'E', t: p }, dB: Dir = { ns, ew: 'W', t: q }
    const visual = (done: boolean) => <Picture pts={{ A: P, B: Q, F }} edges={[['A', 'B', `${d} km`, A], [you, 'F', done ? side(x) : '?', C], [fromA ? 'B' : 'A', 'F', '', B]]} marks={[{ at: 'A', ns, to: 'F', text: `${p}°` }, { at: 'B', ns, to: 'F', text: `${q}°` }]} inner={done ? { at: 'F', text: `${top}°` } : undefined} />
    return { ...prob(
      <>Lookout tower B is {d} km due east of tower A. The ranger at A sees a forest fire on a bearing of {name(dA)}. The ranger at B sees it on a bearing of {name(dB)}. How far is the fire from tower {you}, to one decimal place?</>,
      [
        one(rng, 'Step 1: the angles inside the triangle at A and B', `∠A = ${a}°, ∠B = ${b}°`, [[`∠A = ${p}°, ∠B = ${q}°`, 'Those are measured from the north–south line. The towers are on an east–west line.'], [`∠A = ${b}°, ∠B = ${a}°`, 'You switched the towers.'], [`∠A = ${180 - p}°, ∠B = ${180 - q}°`, `Subtract from 90°: that is the angle between ${WORD[ns]} and the line joining the towers.`]]),
        { ask: 'Step 2: the distance:', choices: numChoices(rng, x, [[(d * S(other)) / S(top), `That is the distance from tower ${fromA ? 'B' : 'A'}.`], [(d * S(fromA ? q : p)) / S(top), 'The bearing is not the angle inside the triangle: subtract it from 90°.'], [(d * S(top)) / S(mine), 'The sine law is upside down.']], side) },
      ],
      [
        { math: <>∠A = 90° − {p}° = {a}°, ∠B = 90° − {q}° = {b}°</>, note: 'the line joining the towers runs east–west, at 90° to the north–south lines' },
        { math: <>∠F = 180° − {a}° − {b}° = {top}°</>, note: 'F is the fire; the angles add to 180°' },
        { math: <><Frac n={<>{you}F</>} d={<>sin {mine}°</>} /> = <Frac n={d} d={<>sin {top}°</>} /></>, note: `sine law: side ${you}F is across from ∠${fromA ? 'B' : 'A'}` },
        { math: <>{you}F = <Frac n={<>{d} sin {mine}°</>} d={<>sin {top}°</>} /> ≈ {side(x)}</> },
      ],
      () => (close(dist(fromA ? P : Q, F), x, 1e-9) && close(azOf(Q, F), az(dB), 1e-6) ? null : 'the sightings do not meet at F'), visual,
    ), hint: 'diagram', method: METHODS[2] }
  }
}

/* ---------- one ship, two sightings ---------- */
function sightings(rng: Rng): Problem {
  for (;;) {
    const p = rng.int(18, 50), q = rng.int(p + 15, 80), d = rng.int(3, 20), ns = rng.pick(['N', 'S'] as const), ew = rng.pick(['E', 'W'] as const)
    const S = (x: number) => Math.sin(rad(x)), top = q - p, x = (d * S(p)) / S(top)
    if (x > 40 || Math.abs(p + q - 90) < 3) continue
    const P: Pt = [0, 0], Q: Pt = [0, ns === 'N' ? d : -d], L = go(Q, { ns, ew, t: q }, x), way = WORD[ns]
    const visual = (done: boolean) => <Picture pts={{ A: P, B: Q, L }} edges={[['A', 'B', `${d} km`, A], ['A', 'L', '', B], ['B', 'L', done ? side(x) : '?', C]]} marks={[{ at: 'A', ns, to: 'L', text: `${p}°` }, { at: 'B', ns, to: 'L', text: `${q}°` }]} inner={done ? { at: 'B', text: `${180 - q}°` } : undefined} />
    return { ...prob(
      <>A ship is sailing due {way}. It sees a lighthouse on a bearing of {name({ ns, ew, t: p })}. After {d} km, the lighthouse is on a bearing of {name({ ns, ew, t: q })}. How far is the ship from the lighthouse at the second sighting, to one decimal place?</>,
      [
        one(rng, 'Step 1: the angle inside the triangle at the second sighting', `${180 - q}°`, [[`${q}°`, `That is measured from ${way}, ahead of the ship. The triangle is behind it.`], [`${90 - q}°`, 'The ship’s path is a straight line: subtract from 180°.'], [`${top}°`, 'That is the angle at the lighthouse.']], showLine(<>180° − {q}° = {180 - q}°</>)),
        { ask: 'Step 2: the distance:', choices: numChoices(rng, x, [[(d * S(q)) / S(top), 'That is the distance at the first sighting.'], [(d * S(p)) / S(q), `The ${d} km side is across from the angle at the lighthouse.`], [(d * S(top)) / S(p), 'The sine law is upside down.']], side) },
      ],
      [
        { math: <>∠B = 180° − {q}° = {180 - q}°</>, note: 'A is the first sighting, B is the second; the path is a straight line' },
        { math: <>∠L = 180° − {p}° − {180 - q}° = {top}°</>, note: 'L is the lighthouse; the angles add to 180°' },
        { math: <><Frac n="BL" d={<>sin {p}°</>} /> = <Frac n={d} d={<>sin {top}°</>} /></>, note: 'sine law: BL is across from ∠A' },
        { math: <>BL = <Frac n={<>{d} sin {p}°</>} d={<>sin {top}°</>} /> ≈ {side(x)}</> },
      ],
      () => (close(azOf(P, L), az({ ns, ew, t: p }), 1e-6) ? null : 'the first sighting misses the lighthouse'), visual,
    ), hint: 'diagram', method: METHODS[3] }
  }
}

function bearings(rng: Rng): Problem {
  const mode = rng.pick(['dist', 'home', 'towers', 'ship'] as const)
  return mode === 'towers' ? lookouts(rng) : mode === 'ship' ? sightings(rng) : twoLegs(rng, mode === 'home')
}

export const bearingKinds11: Kind[] = [{ id: 'bearing11', label: 'Bearings', group: 'Triangles', methods: METHODS, make: bearings }]
