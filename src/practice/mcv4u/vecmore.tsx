/* oxlint-disable react/only-export-components -- question data file */
import { gcd } from '../../lib/math'
import type { Rng } from '../../lib/rng'
import { nm } from '../fmt'
import { ask, askNum, Eqn, near, nz, par, prob, q, terms, test } from '../kit'
import type { Kind, Problem } from '../types'

/* MCV4U vectors: components and directions, resultants, projections, work and torque, volume, and every way lines and
   planes can meet. Vectors are written [x, y, z]; the arrow is a combining character, as in u⃗. */

type V = number[]
const A = (l: string) => `${l}\u20D7`
const show = (v: V) => `[${v.map((x) => nm(x)).join(', ')}]`
const point = (v: V) => `(${v.map((x) => nm(x)).join(', ')})`
const add = (a: V, b: V) => a.map((x, i) => x + b[i]), scale = (k: number, a: V) => a.map((x) => k * x), sub = (a: V, b: V) => a.map((x, i) => x - b[i])
const dot = (a: V, b: V) => a.reduce((s, x, i) => s + x * b[i], 0), mag = (a: V) => Math.sqrt(dot(a, a))
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const rad = (d: number) => (d * Math.PI) / 180, deg = (r: number) => (r * 180) / Math.PI
const vec = (rng: Rng, n: number, lo = -4, hi = 4): V => { const v = Array.from({ length: n }, () => rng.int(lo, hi)); return v.some((x) => x) ? v : vec(rng, n, lo, hi) }
/** smallest whole-number vector in the same direction */
const reduce = (v: V): V => { const g = v.reduce((a, b) => gcd(a, b), 0) || 1; return v.map((x) => x / g + 0) }
const tidy = (v: V): V => { const r = reduce(v), f = r.find((x) => x) ?? 1; return f < 0 ? scale(-1, r).map((x) => x + 0) : r }
const parallel = (a: V, b: V) => (a.length === 2 ? a[0] * b[1] - a[1] * b[0] === 0 : mag(cross(a, b)) === 0)
/** a plane (or a 2-D line) as an equation: 2x − y + 3z − 5 = 0 */
const eqn = (n: V, d: number) => `${terms(...n.map((c, i): [number, string] => [c, 'xyz'[i]]), [d, ''])} = 0`
const line = (p: V, d: V, r = 'r', t = 't') => `${A(r)} = ${show(p)} + ${t}${show(d)}`

/* =================== Components and directions =================== */
function comp12(rng: Rng): Problem {
  const mode = rng.pick(['resolve', 'mag', 'dir', 'bearing', 'unit'] as const)
  if (mode === 'resolve') {
    const F = rng.int(10, 90), t = rng.int(15, 75), h = rng.chance(0.5), v = F * (h ? Math.cos(rad(t)) : Math.sin(rad(t))), N = (x: number) => `${nm(x, 1)} N`
    return prob(<>A force of {F} N acts at {t}° above the horizontal. Find its {h ? 'horizontal' : 'vertical'} component, to one decimal place.</>, [askNum(rng, `${h ? 'Horizontal' : 'Vertical'} component:`, v, [[F * (h ? Math.sin(rad(t)) : Math.cos(rad(t))), `That is the ${h ? 'vertical' : 'horizontal'} component.`], [F * Math.tan(rad(t)), 'The force is the hypotenuse of the right triangle.'], [F, 'A component is only part of the force.']], N)], [[`${A('F')} = [${F} cos ${t}°, ${F} sin ${t}°]`, 'the force is the hypotenuse of a right triangle'], [`${F} ${h ? 'cos' : 'sin'} ${t}° ≈ ${N(v)}`]])
  }
  const x = nz(rng, -9, 9), y = nz(rng, -9, 9), m = Math.hypot(x, y)
  if (mode === 'dir') {
    const t = (deg(Math.atan2(y, x)) + 360) % 360, r = deg(Math.atan(Math.abs(y / x))), D = (a: number) => `${nm(a, 0)}°`
    return prob(<>Find the direction of {A('u')} = {show([x, y])}: the angle it makes with the positive x-axis, measured counterclockwise, to the nearest degree.</>, [askNum(rng, 'θ ≈', t, [[(t + 180) % 360, 'Check the quadrant: look at the signs of both components.'], [(360 - t) % 360, 'Check the quadrant: look at the signs of both components.'], ...(Math.abs(t - r) > 1 ? [[r, 'That is the related angle. Use the quadrant to find θ.'] as [number, string]] : [[90 - r, 'tan θ is y over x.'] as [number, string]])], D, () => rng.int(5, 355))], [[`related angle: tan⁻¹⟨{${Math.abs(y)}|${Math.abs(x)}}⟩ ≈ ${D(r)}`], [`θ ≈ ${D(t)}`, `the vector is in quadrant ${x > 0 ? (y > 0 ? 'I' : 'IV') : y > 0 ? 'II' : 'III'}`]])
  }
  if (mode === 'bearing') {
    const t = rng.int(5, 85), [ns, ew] = [rng.pick(['N', 'S']), rng.pick(['E', 'W'])], b = ns === 'N' ? (ew === 'E' ? t : 360 - t) : ew === 'E' ? 180 - t : 180 + t
    const T = (a: number) => `${String(Math.round(a)).padStart(3, '0')}°`, Q = (n: string, e: string, a: number) => `${n}${a}°${e}`
    if (rng.chance(0.5)) return prob(<>Write the direction {Q(ns, ew, t)} as a true bearing.</>, [ask(rng, 'True bearing:', T(b), [[T((b + 180) % 360), 'That is the opposite direction.'], [T((360 - b) % 360), 'Turn clockwise from north.'], [T(ns === 'N' ? (ew === 'E' ? 90 - t : 270 + t) : ew === 'E' ? 90 + t : 270 - t), 'The angle is measured from the north–south line.'], [T(t === b ? t + 90 : t), 'A true bearing starts at north and turns clockwise.']], () => T(rng.int(0, 359)))], [[`${Q(ns, ew, t)} means start facing ${ns === 'N' ? 'north' : 'south'}, then turn ${t}° toward ${ew === 'E' ? 'east' : 'west'}`], [`true bearing: ${T(b)}`, 'three digits, clockwise from north']])
    return prob(<>Write the true bearing {T(b)} as a quadrant bearing.</>, [ask(rng, 'Quadrant bearing:', Q(ns, ew, t), [[Q(ns, ew, 90 - t), 'Measure from the north–south line, not from east or west.'], [Q(ns === 'N' ? 'S' : 'N', ew, t), 'Check the quadrant: 0° is north and 90° is east.'], [Q(ns, ew === 'E' ? 'W' : 'E', t), 'Clockwise from north goes east first.'], [Q(ns === 'N' ? 'S' : 'N', ew === 'E' ? 'W' : 'E', t), 'That is the opposite direction.']], () => Q(ns, ew, rng.int(5, 85)))], [[`${T(b)} clockwise from north points ${ns === 'N' ? 'north' : 'south'}-${ew === 'E' ? 'east' : 'west'}`], [`it is ${t}° away from ${ns === 'N' ? 'north' : 'south'}: ${Q(ns, ew, t)}`]])
  }
  if (mode === 'unit') {
    const [p, r, l] = rng.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [2, 3, 0], [1, 2, 0], [1, 1, 0]]), u = [p * rng.pick([1, -1]), r * rng.pick([1, -1])], L = l ? `${l}` : `√${p * p + r * r}`
    const W = (a: number, b: number, d: string) => (l && d === L ? `⟨${q(a, l)}, ${q(b, l)}⟩` : `⟨{${nm(a)}|${d}}, {${nm(b)}|${d}}⟩`).replace('⟨', '[').replace(/⟩$/, ']')
    return prob(<>Find the unit vector in the same direction as {A('u')} = {show(u)}.</>, [ask(rng, 'The unit vector:', W(u[0], u[1], L), [[W(-u[0], -u[1], L), 'Keep the same direction: don’t change the signs.'], [W(u[0], u[1], `${p + r}`), 'Divide by the magnitude, from Pythagoras.'], ['[1, 1]', 'That has length √2 and a different direction.'], [W(u[1], u[0], L), 'Keep the components in order.']])], [[`|${A('u')}| = √(${par(u[0])}² + ${par(u[1])}²) = ${L}`], [W(u[0], u[1], L), 'divide the vector by its length, so the new length is 1']])
  }
  return prob(<>Vector {A('v')} goes from P{point([x, y])} to Q{point([y, -x])}. Find |{A('v')}|, to two decimal places.</>, [askNum(rng, `|${A('v')}| ≈`, Math.hypot(y - x, -x - y), [[Math.hypot(x + y, y - x) / 2, 'Subtract the points, then use Pythagoras.'], [Math.abs(y - x) + Math.abs(x + y), 'Square, add, then take the square root.'], [m, 'That is the distance from the origin to P.'], [2 * (x * x + y * y), 'Take the square root at the end.']])], [[`${A('v')} = Q − P = ${show([y - x, -x - y])}`, 'end minus start'], [`|${A('v')}| = √(${par(y - x)}² + ${par(-x - y)}²) ≈ ${nm(Math.hypot(y - x, x + y))}`]])
}

/* =================== Resultants =================== */
function result12(rng: Rng): Problem {
  const mode = rng.pick(['force', 'plane', 'boat', 'equil'] as const)
  if (mode === 'boat') {
    const v = rng.int(4, 20), c = rng.int(2, v - 1), R = Math.hypot(v, c), t = deg(Math.atan(c / v)), ang = rng.chance(0.5)
    if (Math.abs(t - 45) < 3) return result12(rng)
    const I = <>A boat heads straight across a river at {v} km/h in still water. The current flows at {c} km/h along the river.</>
    if (ang) return prob(<>{I} At what angle does it drift downstream from straight across, to the nearest degree?</>, [askNum(rng, 'Angle:', t, [[90 - t, 'That is the angle with the bank.'], [deg(Math.asin(c / v)), 'That is the angle to steer upstream to go straight across.'], [t + 8, 'Use tan of the angle: current over boat speed.'], [t / 2, 'Use tan of the angle: current over boat speed.']], (x) => `${nm(x, 0)}°`)], [[`tan θ = {${c}|${v}}`, 'the two velocities are perpendicular, tip to tail'], [`θ ≈ ${nm(t, 0)}°`]])
    return prob(<>{I} How fast does it move relative to the ground, to one decimal place?</>, [askNum(rng, 'Speed over the ground:', R, [[v + c, 'The velocities aren’t in the same direction.'], [Math.sqrt(v * v - c * c), 'Add the squares: the boat’s heading isn’t the hypotenuse.'], [v, 'The current adds a sideways velocity.'], [v - c, 'The velocities aren’t in opposite directions.']], (x) => `${nm(x, 1)} km/h`)], [[`${v}² + ${c}² = ${v * v + c * c}`, 'perpendicular vectors: Pythagoras'], [`speed ≈ ${nm(R, 1)} km/h`]])
  }
  if (mode === 'plane') {
    const v = rng.int(20, 60) * 10, w = rng.int(3, 10) * 10, b = rng.int(25, 75), dir = rng.pick(['east', 'west']), ns = rng.pick(['north', 'south'])
    // heading: due north; wind blows TOWARD ns b dir
    const n = v + (ns === 'north' ? 1 : -1) * w * Math.cos(rad(b)), e = w * Math.sin(rad(b)), G = Math.hypot(n, e), I = ns === 'north' ? 180 - b : b
    return prob(<>A plane heads due north at an airspeed of {v} km/h. A wind of {w} km/h blows toward {ns === 'north' ? 'N' : 'S'}{b}°{dir === 'east' ? 'E' : 'W'}. Find the ground speed, to the nearest km/h.</>, [askNum(rng, 'Ground speed:', G, [[v + w, 'The wind isn’t blowing in the same direction as the plane.'], [Math.hypot(v, w), 'The wind isn’t perpendicular to the plane.'], [Math.hypot(v - (n - v), e), 'Check whether the wind helps or slows the plane.'], [Math.abs(v - w), 'The wind isn’t blowing straight against the plane.']], (x) => `${nm(x, 0)} km/h`)], [
      ['ground velocity = air velocity + wind velocity', 'draw them tip to tail'], [`|${A('g')}|² = ${v}² + ${w}² − 2(${v})(${w}) cos ${I}°`, `the angle between them, tip to tail, is ${I}°`], [`ground speed ≈ ${nm(G, 0)} km/h`]], test(near(G * G, v * v + w * w - 2 * v * w * Math.cos(rad(I))), 'cosine law wrong'))
  }
  const a = rng.int(8, 60), b = rng.int(8, 60), t = rng.pick([30, 40, 45, 50, 60, 70, 75, 80, 100, 110, 120, 135]), R = Math.sqrt(a * a + b * b + 2 * a * b * Math.cos(rad(t))), N = (x: number) => `${nm(x, 1)} N`
  const w: [number, string][] = [[Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(rad(t))), `Tip to tail, the angle in the triangle is 180° − ${t}°.`], [Math.hypot(a, b), 'The forces aren’t perpendicular.'], [a + b, 'The forces aren’t in the same direction.'], [Math.abs(a - b), 'The forces aren’t in opposite directions.']]
  const sol: [string, string?][] = [[`|${A('R')}|² = ${a}² + ${b}² − 2(${a})(${b}) cos ${180 - t}°`, `tail to tail the angle is ${t}°, so tip to tail it is 180° − ${t}° = ${180 - t}°`], [`|${A('R')}| ≈ ${N(R)}`]]
  if (mode === 'equil') return prob(<>Forces of {a} N and {b} N act on an object, with an angle of {t}° between them. What force, the equilibrant, keeps the object at rest? Find its magnitude to one decimal place.</>, [askNum(rng, 'Magnitude:', R, w, N)], [...sol, [`the equilibrant is ${N(R)}, opposite to the resultant`, 'the two must add to zero']])
  return prob(<>Forces of {a} N and {b} N act on an object, with an angle of {t}° between them. Find the magnitude of the resultant, to one decimal place.</>, [askNum(rng, 'Magnitude:', R, w, N)], sol, test(near(R, Math.hypot(a + b * Math.cos(rad(t)), b * Math.sin(rad(t)))), 'resultant wrong'))
}

/* =================== Projection =================== */
const fv = (v: V, n: number, d: number) => `[${v.map((x) => q(x * n, d)).join(', ')}]`
function proj12(rng: Rng): Problem {
  const n = rng.pick([2, 3, 3]), u = vec(rng, n, -5, 5), v = vec(rng, n, -3, 3), d = dot(u, v), vv = dot(v, v), uu = dot(u, u)
  if (d === 0 || parallel(u, v) || uu === vv) return proj12(rng)
  const given = <>{A('u')} = {show(u)} and {A('v')} = {show(v)}</>
  if (rng.chance(0.4)) return prob(<>Find the scalar projection of {A('u')} on {A('v')}, to two decimal places, for {given}.</>, [askNum(rng, 'Scalar projection:', d / Math.sqrt(vv), [[d / Math.sqrt(uu), `Divide by |${A('v')}|, the vector you project onto.`], [d / vv, `Divide by |${A('v')}| once for the scalar projection.`], [d, `Divide the dot product by |${A('v')}|.`], [-d / Math.sqrt(vv), 'Keep the sign of the dot product.']])], [[`${A('u')} · ${A('v')} = ${nm(d)}`], [`{${A('u')} · ${A('v')}|∣${A('v')}∣} = {${nm(d)}|√${vv}} ≈ ${nm(d / Math.sqrt(vv))}`, `|${A('u')}| cos θ: the length of the shadow of ${A('u')} on ${A('v')}`]])
  return prob(<>Find the vector projection of {A('u')} on {A('v')} for {given}.</>, [ask(rng, 'Vector projection:', fv(v, d, vv), [[fv(u, d, uu), `The projection lies along ${A('v')}, the vector you project onto.`], [fv(v, -d, vv), 'Check the sign of the dot product.'], [fv(v, d, 1), `Divide by ${A('v')} · ${A('v')}.`], [fv(u, d, vv), `Multiply ${A('v')}, not ${A('u')}, by the fraction.`]])], [[`${A('u')} · ${A('v')} = ${nm(d)} and ${A('v')} · ${A('v')} = ${vv}`], [`{${A('u')} · ${A('v')}|${A('v')} · ${A('v')}} ${A('v')} = ${q(d, vv)}${show(v)}`, 'the signed shadow length times the unit vector'], [`= ${fv(v, d, vv)}`]], () => {
    const p = scale(d / vv, v); return near(dot(sub(u, p), v), 0) ? null : 'projection wrong'
  })
}

/* =================== Work and torque =================== */
function work12(rng: Rng): Problem {
  const mode = rng.pick(['angle', 'vectors', 'torque', 'points'] as const), J = (x: number) => `${nm(x, 1)} J`
  if (mode === 'angle') {
    const F = rng.int(20, 200), d = rng.int(3, 40), t = rng.int(10, 70), W = F * d * Math.cos(rad(t)), thing = rng.pick(['sled', 'wagon', 'crate'])
    return prob(<>A {thing} is pulled {d} m along level ground by a force of {F} N at {t}° to the ground. How much work is done, to one decimal place?</>, [askNum(rng, 'Work:', W, [[F * d, 'Only the part of the force along the motion does work.'], [F * d * Math.sin(rad(t)), 'Work is a dot product: use cos.'], [F * Math.cos(rad(t)), 'Multiply by the distance.'], [F * d * Math.tan(rad(t)), 'Work is a dot product: use cos.']], J)], [[`W = ${A('F')} · ${A('d')} = |${A('F')}||${A('d')}| cos θ`], [`W = (${F})(${d}) cos ${t}° ≈ ${J(W)}`]])
  }
  if (mode === 'torque') {
    const F = rng.int(20, 150), cm = rng.int(10, 45), t = rng.int(25, 85), T = (F * cm * Math.sin(rad(t))) / 100, S = (x: number) => `${nm(x, 1)} N·m`
    return prob(<>A {F} N force is applied to the end of a {cm} cm wrench, at an angle of {t}° to the wrench. Find the magnitude of the torque, to one decimal place.</>, [askNum(rng, 'Torque:', T, [[T * 100, 'Change centimetres to metres.'], [(F * cm * Math.cos(rad(t))) / 100, 'Torque is a cross product: use sin.'], [(F * cm) / 100, 'That is only right when the force is perpendicular to the wrench.'], [T / 2, 'Use |r||F| sin θ.']], S)], [[`|${A('τ')}| = |${A('r')} × ${A('F')}| = |${A('r')}||${A('F')}| sin θ`, 'only the part of the force perpendicular to the wrench turns it'], [`= (${cm / 100})(${F}) sin ${t}° ≈ ${S(T)}`]])
  }
  const F = vec(rng, 3, -8, 8), P = mode === 'points' ? vec(rng, 3) : [0, 0, 0], d = vec(rng, 3, -6, 6), Q = add(P, d), W = dot(F, d)
  if (W <= 0) return work12(rng)
  const where = mode === 'points' ? <>from P{point(P)} to Q{point(Q)}</> : <>through the displacement {A('d')} = {show(d)}</>
  return prob(<>A force {A('F')} = {show(F)}, in newtons, moves an object {where}, in metres. How much work is done?</>, [askNum(rng, 'Work:', W, [[mode === 'points' && dot(F, Q) !== W ? dot(F, Q) : W + 2 * Math.abs(F[0] * d[0]) + 1, 'Use the dot product of the force with the displacement, end minus start.'], [mag(F) * mag(d), 'That ignores the angle: use the dot product.'], [W + 4, 'Multiply matching components, then add.'], [W / 2, 'Multiply matching components, then add.']], (x) => `${nm(x, 1)} J`)], [...(mode === 'points' ? [[`${A('d')} = Q − P = ${show(d)}`, 'end minus start'] as [string, string]] : []), [`W = ${A('F')} · ${A('d')} = ${F.map((x, i) => `${par(x)}(${nm(d[i])})`).join(' + ')} = ${W} J`]])
}

/* =================== Volume of a parallelepiped =================== */
function triple12(rng: Rng): Problem {
  const a = vec(rng, 3), b = vec(rng, 3), flat = rng.chance(0.2), c = flat ? add(scale(rng.pick([1, 2, -1]), a), scale(rng.pick([1, -1, 2]), b)) : vec(rng, 3), n = cross(b, c), t = dot(a, n), V = Math.abs(t)
  if (mag(cross(a, b)) === 0 || mag(n) === 0 || (V === 0) !== flat || c.some((x) => Math.abs(x) > 9)) return triple12(rng)
  const G = <>{A('a')} = {show(a)}, {A('b')} = {show(b)} and {A('c')} = {show(c)}</>, sol: [string, string?][] = [[`${A('b')} × ${A('c')} = ${show(n)}`, 'its length is the area of the base; its direction is perpendicular to the base'], [`${A('a')} · (${A('b')} × ${A('c')}) = ${nm(t)}`, 'area of the base × height']]
  if (flat || rng.chance(0.2)) {
    const Y = 'yes, they lie in one plane', N = 'no, they are not coplanar'
    return prob(<>Are {G} coplanar?</>, [ask(rng, 'Choose one:', flat ? Y : N, [[flat ? N : Y, 'Three vectors are coplanar exactly when the box they make has volume 0.'], ['only if they are perpendicular', 'Check the triple scalar product.'], ['any three vectors are coplanar', 'Any two are, but not any three.']])], [...sol, [flat ? Y : N, flat ? 'the box is flat: its volume is 0' : 'the box has a volume, so the vectors don’t lie in one plane']])
  }
  return prob(<>Find the volume of the parallelepiped formed by {G}.</>, [askNum(rng, 'Volume:', V, [[V / 6, 'That is the volume of the tetrahedron.'], [mag(a) * mag(n), `Use the dot product of ${A('a')} with the cross product.`], [mag(n), 'That is the area of the base.'], [mag(a) * mag(b) * mag(c), 'That is only right for a rectangular box.']], (x) => `${nm(x)} units³`)], [...sol, [`volume = |${nm(t)}| = ${V} units³`, 'a volume is never negative']])
}

/* =================== Forms of a line =================== */
const paraF = (P: V, d: V) => P.map((p, i) => `${'xyz'[i]} = ${terms([p, ''], [d[i], 't'])}`).join(', ')
const symF = (P: V, d: V) => P.map((p, i) => `{${terms([1, 'xyz'[i]], [-p, ''])}|${nm(d[i])}}`).join(' = ')
function par12(rng: Rng): Problem {
  const P = Array.from({ length: 3 }, () => nz(rng, -7, 7)), d = reduce(Array.from({ length: 3 }, () => nz(rng, -5, 5)))
  if (parallel(P, d)) return par12(rng)
  const from = rng.pick(['vector', 'points', 'sym', 'para'] as const), to = from === 'sym' ? 'vector' : from === 'para' ? 'sym' : rng.pick(['para', 'sym'] as const), Q = add(P, d)
  const W = { vector: (p: V, m: V) => line(p, m), para: paraF, sym: symF }[to as 'para'], neg = (v: V) => scale(-1, v)
  const S = { vector: line(P, d), points: `P${point(P)}, Q${point(Q)}`, sym: symF(P, d), para: paraF(P, d) }[from], name = { vector: 'a vector equation', para: 'parametric equations', sym: 'symmetric equations' }[to]
  return prob(<>{from === 'points' ? 'A line passes through these two points.' : 'Here is the equation of a line.'} Write {name} for it.<Eqn s={S} /></>, [ask(rng, 'Choose one:', W(P, d), [[W(neg(P), d), 'Check the signs of the point.'], [W(d, P), 'The point and the direction have swapped places.'], [from === 'points' ? W(P, Q) : W(P, [d[0], -d[1], d[2]]), from === 'points' ? 'The direction is Q − P, not Q.' : 'Check each component of the direction.'], [W(neg(P), neg(d)), 'Check the signs of the point.']])], [
    ...(from === 'points' ? [[`direction: Q − P = ${show(d)}`] as [string]] : from === 'sym' ? [[`point ${point(P)}, direction ${show(d)}`, 'the point makes each numerator 0; the denominators are the direction'] as [string, string]] : from === 'para' ? [['solve each equation for t', 'then set the three expressions equal'] as [string, string]] : [[`point ${point(P)}, direction ${show(d)}`] as [string]]),
    [W(P, d), to === 'sym' ? 'each fraction equals t' : to === 'para' ? 'one equation for each coordinate' : undefined] as [string, string?]])
}

/* =================== Planes from points; vector form =================== */
function plane3p12(rng: Rng): Problem {
  const P = vec(rng, 3, -3, 3), a = vec(rng, 3, -3, 3), b = vec(rng, 3, -3, 3), Q = add(P, a), R = add(P, b), n0 = cross(a, b)
  if (mag(n0) === 0) return plane3p12(rng)
  const n = tidy(n0), D = -dot(n, P), form = rng.chance(0.3), three = rng.chance(0.5)
  if (form) {
    const E = (p: V, u: V, v: V) => `${A('r')} = ${show(p)} + s${show(u)} + t${show(v)}`
    if (parallel(P, a) || parallel(P, b) || parallel(Q, a)) return plane3p12(rng)
    return prob(<>Find a vector equation of the plane through P{point(P)}, Q{point(Q)} and R{point(R)}.</>, [ask(rng, 'A vector equation:', E(P, a, b), [[E(P, Q, R), 'The directions are Q − P and R − P, not the points.'], [E(a, P, b), 'The position comes first: a point on the plane.'], [E(P, a, scale(2, a)), 'The two directions must not be parallel.'], [E(P, a, add(b, n)), 'Check that R is on this plane.']])], [[`Q − P = ${show(a)} and R − P = ${show(b)}`, 'two directions in the plane, not parallel'], [E(P, a, b), 'start at a point; s and t reach every other point of the plane']])
  }
  const w: [string, string][] = [[eqn(n, D === 0 ? 1 : -D), 'Substitute a point to find D: the left side must be 0.'], [eqn([n[0], n[1] ? -n[1] : n[1] + 1, n[2]], D), 'Check the middle component of the cross product.'], [eqn(tidy(a), -dot(tidy(a), P)), 'The normal is perpendicular to both directions: use the cross product.'], [eqn(n, D + 2), 'Substitute a point to find D.']]
  const sol: [string, string?][] = [...(three ? [[`Q − P = ${show(a)} and R − P = ${show(b)}`, 'two directions in the plane'] as [string, string]] : []), [`normal: ${show(a)} × ${show(b)} = ${show(n0)}`, 'the cross product is perpendicular to both directions'], ...(n.some((x, i) => x !== n0[i]) ? [[`use ${A('n')} = ${show(n)}`, 'any multiple of the normal works'] as [string, string]] : []), [eqn(n, D), `D = ${nm(D)}, from substituting ${point(P)}`]]
  const ok = test([P, Q, R].every((p) => dot(n, p) + D === 0), 'point not on plane')
  return prob(three ? <>Find the scalar equation of the plane through P{point(P)}, Q{point(Q)} and R{point(R)}.</> : <>Find the scalar equation of this plane:<Eqn s={`${A('r')} = ${show(P)} + s${show(a)} + t${show(b)}`} /></>, [ask(rng, 'Scalar equation:', eqn(n, D), w)], sol, ok)
}

/* =================== Lines in the plane =================== */
function line2d12(rng: Rng): Problem {
  const P = vec(rng, 2, -6, 6), d = reduce([nz(rng, -5, 5), nz(rng, -5, 5)]), n = tidy([d[1], -d[0]]), C = -dot(n, P), mode = rng.pick(['toScalar', 'toVector', 'angle'] as const)
  if (mode === 'angle') {
    const e = reduce([nz(rng, -5, 5), nz(rng, -5, 5)]), t0 = deg(Math.acos(Math.min(1, Math.abs(dot(d, e)) / (mag(d) * mag(e))))), D = (x: number) => `${nm(x, 0)}°`
    if (t0 < 4 || t0 > 86) return line2d12(rng)
    return prob(<>Find the acute angle between these lines, to the nearest degree:<Eqn s={line(P, d)} /><Eqn s={line(vec(rng, 2, -6, 6), e, 'r', 's')} /></>, [askNum(rng, 'Angle:', t0, [[90 - t0, 'Use cos⁻¹, not sin⁻¹.'], [180 - t0, 'The question asks for the acute angle.'], [t0 / 2, 'Use the dot product of the two directions.'], [t0 + 11, 'Use the dot product of the two directions.']], D)], [['use the direction vectors only', 'moving a line doesn’t change its angle'], [`cos θ = {∣${nm(dot(d, e))}∣|√${dot(d, d)} × √${dot(e, e)}}`, 'the absolute value gives the acute angle'], [`θ ≈ ${D(t0)}`]])
  }
  if (mode === 'toScalar') return prob(<>Write the scalar equation of the line<Eqn s={line(P, d)} /></>, [ask(rng, 'Scalar equation:', eqn(n, C), [[eqn(tidy(d), -dot(tidy(d), P)), 'The coefficients come from the normal, which is perpendicular to the direction.'], [eqn(n, C ? -C : 3), 'Substitute the point: the left side must be 0.'], [eqn([n[0], -n[1]], -dot([n[0], -n[1]], P)), 'The normal and the direction must have a dot product of 0.'], [eqn(n, C + 1), 'Substitute the point: the left side must be 0.']])], [[`normal: ${A('n')} = ${show(n)}`, `swap the components of ${show(d)} and change one sign, so the dot product is 0`], [`${eqn(n, 0).replace(' = 0', '')} + C = 0, so C = ${nm(C)}`, `substitute ${point(P)}`], [eqn(n, C)]], test(dot(n, d) === 0 && dot(n, add(P, d)) + C === 0, 'line wrong'))
  return prob(<>Which vector equation is the same line as {eqn(n, C)}?</>, [ask(rng, 'Choose one:', line(P, d), [[line(P, n), `${show(n)} is the normal. The direction is perpendicular to it.`], [line(add(P, [1, 0]), d), 'Check that the point satisfies the equation.'], [line(P, [d[0], -d[1]]), 'The direction must have a dot product of 0 with the normal.'], [line(n, P), 'Start at a point on the line.']])], [[`normal ${show(n)}, so a direction is ${show(d)}`, 'their dot product is 0'], [`${point(P)} is on the line`, 'it satisfies the equation'], [line(P, d)]], test(dot(n, P) + C === 0, 'point not on line'))
}

/* =================== Intersections =================== */
function intll12(rng: Rng): Problem {
  const kind = rng.pick(['point', 'point', 'skew', 'parallel', 'same'] as const), X = vec(rng, 3, -5, 5), d = vec(rng, 3, -3, 3), e = kind === 'parallel' || kind === 'same' ? scale(rng.pick([-1, 2, -2]), d) : vec(rng, 3, -3, 3)
  const s = nz(rng, -2, 2), t = nz(rng, -2, 2), P = sub(X, scale(s, d))
  let Q = sub(X, scale(t, e))
  if ((kind === 'point' || kind === 'skew') && parallel(d, e)) return intll12(rng)
  if (kind === 'skew') Q = add(Q, tidy(cross(d, e)))
  if (kind === 'parallel') { const o = vec(rng, 3, -2, 2); if (parallel(o, d)) return intll12(rng); Q = add(Q, o) }
  const T = { point: `they meet at ${point(X)}`, skew: 'they are skew', parallel: 'they are parallel and never meet', same: 'they are the same line' }
  const why = { skew: 'Solve for s and t from two components, then check the third.', parallel: 'Are the direction vectors multiples of each other?', same: 'Does a point of one line lie on the other?', point: 'Check that this point is on both lines.' }
  const others = (['point', 'skew', 'parallel', 'same'] as const).filter((k) => k !== kind).map((k): [string, string] => [k === 'point' ? `they meet at ${point(P)}` : T[k], why[k]])
  if (kind === 'point') others.unshift([`they meet at ${point(add(X, d))}`, 'Check that this point is on both lines.'])
  return prob(<>How do these two lines meet?<Eqn s={line(P, d)} /><Eqn s={line(Q, e, 'r', 's')} /></>, [ask(rng, 'Choose one:', T[kind], others)], kind === 'point' || kind === 'skew' ? [
    ['the directions are not multiples of each other', 'so the lines are not parallel'], ['set the x-, y- and z-components equal', 'three equations in s and t; solve two of them'], kind === 'point' ? [`t = ${nm(s)} and s = ${nm(t)} satisfy all three`, 'one pair of values works in every component'] : ['the values from two equations fail in the third', 'no point is on both lines'], [T[kind]]]
    : [[`${show(e)} is a multiple of ${show(d)}`, 'so the lines are parallel or the same'], [`${point(Q)} is ${kind === 'same' ? '' : 'not '}on the first line`, 'one point is enough to decide'], [T[kind]]], () => {
    const n = cross(d, e), g = sub(Q, P)
    const real = mag(n) === 0 ? (mag(cross(g, d)) === 0 ? 'same' : 'parallel') : dot(g, n) === 0 ? 'point' : 'skew'
    return real === kind ? null : `is ${real}`
  })
}
function intlp12(rng: Rng): Problem {
  const kind = rng.pick(['point', 'point', 'none', 'in'] as const), d = vec(rng, 3, -3, 3), X = vec(rng, 3, -5, 5), n = kind === 'point' ? vec(rng, 3, -4, 4) : tidy(cross(d, vec(rng, 3, -2, 3)))
  if (!n.some((x) => x) || (kind === 'point' && dot(n, d) === 0) || !n.every(Number.isFinite)) return intlp12(rng)
  const t = nz(rng, -3, 3), P = sub(X, scale(t, d)), D = -dot(n, X) + (kind === 'none' ? nz(rng, -6, 6) : 0), nd = dot(n, d), c = dot(n, P) + D
  const T = { point: `they meet at ${point(X)}`, none: 'they never meet: the line is parallel to the plane', in: 'the whole line lies in the plane' }
  const w = (['none', 'in'] as const).filter((k) => k !== kind).map((k): [string, string] => [T[k], 'Substitute the line into the plane and see what happens to t.'])
  return prob(<>Where does the line meet the plane?<Eqn s={line(P, d)} /><Eqn s={eqn(n, D)} /></>, [ask(rng, 'Choose one:', T[kind], [...(kind === 'point' ? [[`they meet at ${point(sub(P, scale(t, d)))}`, 'Check the sign when you solve for t.'] as [string, string], [`they meet at ${point(P)}`, 'That is the point at t = 0.'] as [string, string]] : [[`they meet at ${point(P)}`, 'Substitute the line into the plane and see what happens to t.'] as [string, string], [`they meet at ${point(add(P, d))}`, 'Substitute the line into the plane and see what happens to t.'] as [string, string]]), ...w])], [
    [`substitute ${paraF(P, d)}`, 'every point of the line, written with t'], [`${terms([nd, 't'], [c, ''])} = 0`, 'collect like terms'], [kind === 'point' ? `t = ${nm(t)}` : kind === 'none' ? 'never true: no value of t works' : 'always true: every value of t works', kind === 'point' ? undefined : `the direction and the normal have a dot product of 0`], [T[kind]]] as [string, string?][], test(kind === 'point' ? nd !== 0 && nd * t + c === 0 : nd === 0 && (c === 0) === (kind === 'in'), 'intersection wrong'))
}
function intpp12(rng: Rng): Problem {
  const n = vec(rng, 3, -3, 3), kind = rng.pick(['line', 'line', 'angle', 'parallel', 'same'] as const), k = rng.pick([2, -1, 3, -2]), m = kind === 'parallel' || kind === 'same' ? scale(k, n) : vec(rng, 3, -3, 3), X = vec(rng, 3, -3, 3)
  if ((kind === 'line' || kind === 'angle') && parallel(n, m)) return intpp12(rng)
  const D = -dot(n, X), E = kind === 'same' ? k * D : -dot(m, X) + (kind === 'parallel' ? nz(rng, -5, 5) : 0), two = <><Eqn s={eqn(n, D)} /><Eqn s={eqn(m, E)} /></>
  if (kind === 'angle') {
    const t = deg(Math.acos(Math.min(1, Math.abs(dot(n, m)) / (mag(n) * mag(m))))), S = (x: number) => `${nm(x, 0)}°`
    if (t < 5 || Math.abs(t - 45) < 1) return intpp12(rng)
    return prob(<>Find the acute angle between these planes, to the nearest degree. (Answer 90° if they are perpendicular.){two}</>, [askNum(rng, 'Angle:', t, [[90 - t, 'The angle between planes equals the angle between their normals: use cos⁻¹.'], [180 - t, 'The question asks for the acute angle.'], [t - 9, 'Use the dot product of the normals.'], [t / 2, 'Use the dot product of the normals.']], S)], [[`${A('n')}₁ = ${show(n)}, ${A('n')}₂ = ${show(m)}`, 'the coefficients'], [`cos θ = {∣${nm(dot(n, m))}∣|√${dot(n, n)} × √${dot(m, m)}}`, 'planes meet at the same angle as their normals'], [`θ ≈ ${S(t)}`]])
  }
  if (kind !== 'line') {
    const T = { same: 'they are the same plane', parallel: 'they are parallel and never meet' }
    return prob(<>How do these planes meet?{two}</>, [ask(rng, 'Choose one:', T[kind], [[kind === 'same' ? T.parallel : T.same, 'Compare the constants too, not only the normals.'], ['they meet in a line', 'The normals are multiples of each other, so the planes are parallel or the same.'], ['they meet at one point', 'Two planes never meet at a single point.']])], [[`${show(m)} = ${nm(k)}${show(n)}`, 'the normals are parallel'], [`${nm(k)} × ${par(D)} = ${nm(k * D)}, and the second constant is ${nm(E)}`, kind === 'same' ? 'the whole equation is a multiple' : 'the constants don’t match'], [T[kind]]])
  }
  const d = tidy(cross(n, m)), w = ([[[d[0], -d[1], d[2]], 'Check the middle component of the cross product.'], [add(n, m), 'Use the cross product of the normals, not their sum.'], [n, 'That is the normal of the first plane.'], [m, 'That is the normal of the second plane.'], [sub(n, m), 'Use the cross product of the normals.'], [[d[2], d[0], d[1]], 'Check the order of the components.']] as [V, string][]).filter(([v]) => v.some((x) => x) && !parallel(v, d)).slice(0, 4)
  return prob(<>These planes meet in a line. Find a direction vector of that line.{two}</>, [ask(rng, 'Direction vector:', show(d), w.map(([v, h]) => [show(tidy(v)), h]))], [[`${show(n)} × ${show(m)} = ${show(cross(n, m))}`, 'the line lies in both planes, so it is perpendicular to both normals'], [show(d), 'any multiple is also a direction vector']], test(dot(d, n) === 0 && dot(d, m) === 0, 'direction wrong'))
}
const det = (a: V, b: V, c: V) => dot(a, cross(b, c))
function int3p12(rng: Rng): Problem {
  const kind = rng.pick(['point', 'point', 'line', 'prism'] as const), X = vec(rng, 3, -4, 4), a = vec(rng, 3, -2, 3), b = vec(rng, 3, -2, 3), c = kind === 'point' ? vec(rng, 3, -2, 3) : add(a, scale(rng.pick([1, -1, 2]), b))
  if (parallel(a, b) || !c.some((x) => x) || parallel(a, c) || parallel(b, c) || (kind === 'point' && det(a, b, c) === 0)) return int3p12(rng)
  const ds = [a, b, c].map((n) => -dot(n, X)); if (kind === 'prism') ds[2] += nz(rng, -5, 5)
  const T = { point: `they meet at ${point(X)}`, line: 'they meet in a line', prism: 'no point is on all three planes' }
  const w: [string, string][] = kind === 'point' ? [[`they meet at ${point(scale(-1, X))}`, 'Substitute into all three equations.'], [`they meet at ${point([X[0] + 1, X[1], X[2] - 1])}`, 'Substitute into all three equations.'], [T.line, 'The three normals are not in one plane, so there is exactly one point.'], [T.prism, 'The three normals are not in one plane, so there is exactly one point.']]
    : [[kind === 'line' ? T.prism : T.line, 'After eliminating, do you get 0 = 0 or a contradiction?'], [`they meet at ${point(X)} only`, 'The three normals lie in one plane, so there is never exactly one point.'], ['they are the same plane', 'Their normals are not multiples of each other.']]
  const D = det(a, b, c)
  return prob(<>How do these three planes meet?{[a, b, c].map((n, i) => <Eqn key={i} s={eqn(n, ds[i])} />)}</>, [ask(rng, 'Choose one:', T[kind], w)], [
    [`${A('n')}₁ · (${A('n')}₂ × ${A('n')}₃) = ${nm(D)}`, D ? 'not 0: the normals are not coplanar, so there is exactly one point' : '0: the normals are coplanar, so there is a line or nothing'], [kind === 'point' ? 'eliminate one variable from two pairs of equations, then solve the 2 × 2 system' : kind === 'line' ? 'eliminating gives 0 = 0' : 'eliminating gives a false statement', kind === 'point' ? 'then substitute back' : kind === 'line' ? 'the third equation is a combination of the other two' : 'the planes cross in pairs, in three parallel lines, like a triangular prism'], [T[kind]],
  ], test(kind === 'point' ? D !== 0 && [a, b, c].every((n, i) => dot(n, X) + ds[i] === 0) : D === 0, 'system wrong'))
}

/* =================== Distances =================== */
function distpl12(rng: Rng): Problem {
  const n = vec(rng, 3, -4, 4), D = rng.int(-12, 12), P = vec(rng, 3, -5, 5), mode = rng.pick(['point', 'point', 'planes'] as const), N = mag(n), U = (x: number) => `${nm(x)} units`
  if (mode === 'planes') {
    const E = D + nz(rng, -14, 14), v = Math.abs(D - E) / N
    return prob(<>Find the distance between these parallel planes, to two decimal places:<Eqn s={eqn(n, D)} /><Eqn s={eqn(n, E)} /></>, [askNum(rng, 'Distance:', v, [[Math.abs(D - E), 'Divide by the length of the normal.'], [Math.abs(D - E) / dot(n, n), 'Divide by the length of the normal once: take the square root.'], [Math.abs(D + E) / N, 'Subtract the constants.'], [Math.abs(D) / N, 'Use a point on one plane and measure to the other.']], U)], [['choose any point on the first plane and measure to the second', 'the planes are parallel, so every point is the same distance away'], [`{∣${nm(E)} − ${par(D)}∣|√${dot(n, n)}} ≈ ${U(v)}`]])
  }
  const top = dot(n, P) + D, v = Math.abs(top) / N
  if (top === 0) return distpl12(rng)
  return prob(<>Find the distance from the point {point(P)} to the plane {eqn(n, D)}, to two decimal places.</>, [askNum(rng, 'Distance:', v, [[Math.abs(top), 'Divide by the length of the normal.'], [Math.abs(top) / dot(n, n), 'Divide by the length of the normal: take the square root.'], [Math.abs(top - D) / N, 'Include the constant term.'], [Math.abs(top - 2 * D) / N, 'Check the sign of the constant term.']], U)], [[`|${n.map((x, i) => `${par(x)}(${nm(P[i])})`).join(' + ')} ${D < 0 ? '−' : '+'} ${Math.abs(D)}| = ${Math.abs(top)}`, 'substitute the point into the plane'], [`{${Math.abs(top)}|√${dot(n, n)}} ≈ ${U(v)}`, 'the projection of a vector from the plane to the point onto the unit normal']], () => {
    const f = sub(P, scale(top / dot(n, n), n)); return near(dot(n, f) + D, 0) && near(mag(sub(P, f)), v) ? null : 'distance wrong'
  })
}
function distskew12(rng: Rng): Problem {
  const P = vec(rng, 3), Q = vec(rng, 3), d = vec(rng, 3, -3, 3), U = (x: number) => `${nm(x)} units`
  if (rng.chance(0.35)) {
    const g = sub(Q, P), c = cross(g, d), v = mag(c) / mag(d)
    if (v === 0) return distskew12(rng)
    return prob(<>Find the distance from the point {point(Q)} to this line, to two decimal places:<Eqn s={line(P, d)} /></>, [askNum(rng, 'Distance:', v, [[mag(g), 'That is the distance to one point of the line, not the shortest distance.'], [mag(c), 'Divide by the length of the direction vector.'], [Math.abs(dot(g, d)) / mag(d), 'That is the distance along the line. Use the cross product.'], [mag(c) / dot(d, d), 'Divide by the length of the direction vector: take the square root.']], U)], [[`${A('PQ')} = ${show(g)}`, 'from a point on the line to the given point'], [`${A('PQ')} × ${A('d')} = ${show(c)}`, 'its length is the area of a parallelogram with the direction vector as base'], [`{√${dot(c, c)}|√${dot(d, d)}} ≈ ${U(v)}`, 'height = area over base']], () => {
      const f = add(P, scale(dot(g, d) / dot(d, d), d)); return near(mag(sub(Q, f)), v) ? null : 'distance wrong'
    })
  }
  const e = vec(rng, 3, -3, 3), n = cross(d, e), g = sub(Q, P), top = dot(g, n), v = Math.abs(top) / mag(n)
  if (mag(n) === 0 || top === 0) return distskew12(rng)
  return prob(<>These lines are skew. Find the distance between them, to two decimal places:<Eqn s={line(P, d)} /><Eqn s={line(Q, e, 'r', 's')} /></>, [askNum(rng, 'Distance:', v, [[mag(g), 'That is the distance between two particular points, not the shortest distance.'], [Math.abs(top), 'Divide by the length of the normal.'], [Math.abs(top) / dot(n, n), 'Divide by the length of the normal: take the square root.'], [mag(n), 'That is the length of the normal.']], U)], [[`${A('n')} = ${show(d)} × ${show(e)} = ${show(n)}`, 'perpendicular to both lines, like the shortest segment between them'], [`${A('PQ')} = ${show(g)}, from a point on one line to a point on the other`], [`{∣${A('PQ')} · ${A('n')}∣|∣${A('n')}∣} = {${Math.abs(top)}|√${dot(n, n)}} ≈ ${U(v)}`, `the projection of ${A('PQ')} on the normal`]])
}

export const vectorKinds2: Kind[] = [
  { id: 'comp12', label: 'Components, direction & bearings', group: 'Vectors', make: comp12 },
  { id: 'result12', label: 'Resultant force & velocity', group: 'Vectors', make: result12 },
  { id: 'proj12', label: 'Projections', group: 'Vectors', make: proj12 },
  { id: 'work12', label: 'Work & torque', group: 'Vectors', make: work12 },
  { id: 'triple12', label: 'Volume & coplanar vectors', group: 'Vectors', make: triple12 },
  { id: 'line2d12', label: 'Lines in 2-space', group: 'Lines & planes', make: line2d12 },
  { id: 'par12', label: 'Vector, parametric & symmetric forms', group: 'Lines & planes', make: par12 },
  { id: 'plane3p12', label: 'Plane from points or directions', group: 'Lines & planes', make: plane3p12 },
  { id: 'intll12', label: 'Two lines', group: 'Lines & planes', make: intll12 },
  { id: 'intlp12', label: 'A line and a plane', group: 'Lines & planes', make: intlp12 },
  { id: 'intpp12', label: 'Two planes', group: 'Lines & planes', make: intpp12 },
  { id: 'int3p12', label: 'Three planes', group: 'Lines & planes', make: int3p12 },
  { id: 'distpl12', label: 'Distance to a plane', group: 'Lines & planes', make: distpl12 },
  { id: 'distskew12', label: 'Distance to a line & skew lines', group: 'Lines & planes', make: distskew12 },
]
