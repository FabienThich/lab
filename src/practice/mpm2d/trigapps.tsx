/* oxlint-disable react/only-export-components -- question data file */
import type { Rng } from '../../lib/rng'
import { nm } from '../fmt'
import { askNum, near, prob, test } from '../kit'
import type { Kind, Problem } from '../types'

/* Grade 10 (MPM2D): similar-triangle, right-triangle and acute-triangle problems in real settings. */

const rad = (d: number) => (d * Math.PI) / 180, deg = (r: number) => (r * 180) / Math.PI
const m1 = (x: number) => `${nm(x, 1)} m`, dg = (x: number) => `${nm(x, 0)}°`

type P = [number, number]
/** a labelled sketch (not to scale): line segments, text, and an angle arc's letter */
function Sketch({ lines, labels, dashed = [] }: { lines: [P, P][]; labels: [P, string, string?][]; dashed?: [P, P][] }) {
  return (
    <svg viewBox="0 0 320 210" className="w-full">
      {dashed.map(([a, b], i) => <line key={`d${i}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="var(--color-muted)" strokeWidth={1.5} strokeDasharray="5 4" />)}
      {lines.map(([a, b], i) => <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="var(--color-ink)" strokeWidth={2} strokeLinecap="round" />)}
      {labels.map(([p, t, c], i) => <text key={i} x={p[0]} y={p[1]} textAnchor="middle" fontSize={15} fill={`var(--color-${c ?? 'ink'})`}>{t}</text>)}
    </svg>
  )
}
/** right triangle with the right angle at the bottom right */
const Right = ({ base, height, hyp, angle }: { base?: string; height?: string; hyp?: string; angle: string }) => (
  <Sketch lines={[[[40, 170], [270, 170]], [[270, 170], [270, 40]], [[40, 170], [270, 40]], [[258, 170], [258, 158]], [[258, 158], [270, 158]]]}
    labels={[[[88, 163], angle, 'hi'], ...(base ? [[[155, 192], base, 'side-a'] as [P, string, string]] : []), ...(height ? [[[294, 110], height, 'side-b'] as [P, string, string]] : []), ...(hyp ? [[[140, 92], hyp, 'side-c'] as [P, string, string]] : [])]} />
)

/* =================== Elevation and depression =================== */
function elev2(rng: Rng): Problem {
  const mode = rng.pick(['height', 'depression', 'angle', 'kite', 'ramp'] as const)
  if (mode === 'height') {
    const d = rng.int(15, 80), a = rng.int(20, 65), eye = rng.pick([0, 1.5, 1.6]), h = d * Math.tan(rad(a)), H = h + eye, thing = rng.pick(['tree', 'flagpole', 'building'])
    return prob(<>From a point {d} m from the base of a {thing}, the angle of elevation of the top is {a}°.{eye ? ` The angle is measured from eye level, ${eye} m above the ground.` : ''} How tall is the {thing}, to one decimal place?</>, [askNum(rng, 'Height:', H, [[d * Math.sin(rad(a)) + eye, 'The distance is the adjacent side, not the hypotenuse: use tan.'], [d / Math.tan(rad(a)) + eye, 'tan = opposite over adjacent, so multiply by the distance.'], ...(eye ? [[h, 'Add the eye height.'] as [number, string]] : []), [d * Math.cos(rad(a)) + eye, 'Use tan: you have the adjacent side and want the opposite side.']], m1)], [
      [`tan ${a}° = {h|${d}}`, 'opposite over adjacent'], [`h = ${d} tan ${a}° ≈ ${nm(h, 1)} m`], ...(eye ? [[`${nm(h, 1)} + ${eye} = ${nm(H, 1)} m`, 'add the height of the eye'] as [string, string]] : [])], undefined, { hint: 'diagram', visual: () => <Right base={`${d} m`} height="h" angle={`${a}°`} /> })
  }
  if (mode === 'depression') {
    const h = rng.int(25, 120), a = rng.int(12, 50), d = h / Math.tan(rad(a))
    return prob(<>From the top of a cliff {h} m high, the angle of depression of a boat is {a}°. How far is the boat from the base of the cliff, to one decimal place?</>, [askNum(rng, 'Distance:', d, [[h * Math.tan(rad(a)), 'The height is opposite the angle at the boat: divide by tan.'], [h / Math.sin(rad(a)), 'That is the straight-line distance from the top of the cliff to the boat.'], [h * Math.cos(rad(a)), 'Use tan: you have the opposite side and want the adjacent side.']], m1)], [
      ['the angle at the boat is also ' + a + '°', 'the angle of depression is measured from the horizontal, so it matches the angle of elevation (parallel lines)'], [`tan ${a}° = {${h}|d}`], [`d = {${h}|tan ${a}°} ≈ ${nm(d, 1)} m`]], test(near(Math.tan(rad(a)) * d, h), 'distance wrong'), { hint: 'diagram', visual: () => <Right base="d" height={`${h} m`} angle={`${a}°`} /> })
  }
  if (mode === 'angle') {
    const d = rng.int(8, 60), h = rng.int(6, 50), t = deg(Math.atan(h / d))
    if (h === d) return elev2(rng)
    return prob(<>A {h} m tower casts a shadow {d} m long on level ground. What is the angle of elevation of the Sun, to the nearest degree?</>, [askNum(rng, 'Angle of elevation:', t, [[90 - t, 'The height is opposite the angle on the ground.'], [h < d ? deg(Math.asin(h / d)) : deg(Math.asin(d / h)), 'You have the opposite and adjacent sides: use tan.'], [t + 7, 'Use tan⁻¹ of the height over the shadow.'], [t - 6, 'Use tan⁻¹ of the height over the shadow.']], dg)], [
      [`tan θ = {${h}|${d}}`, 'opposite over adjacent'], [`θ = tan⁻¹⟨{${h}|${d}}⟩ ≈ ${dg(t)}`]], undefined, { hint: 'diagram', visual: () => <Right base={`${d} m`} height={`${h} m`} angle="θ" /> })
  }
  if (mode === 'kite') {
    const L = rng.int(20, 90), a = rng.int(25, 70), h = L * Math.sin(rad(a))
    return prob(<>A kite is on a tight string {L} m long that makes an angle of {a}° with the ground. How high is the kite, to one decimal place?</>, [askNum(rng, 'Height:', h, [[L * Math.cos(rad(a)), 'cos gives the distance along the ground.'], [L * Math.tan(rad(a)), 'The string is the hypotenuse: use sin.'], [L / Math.sin(rad(a)), 'The height must be shorter than the string.']], m1)], [[`sin ${a}° = {h|${L}}`, 'opposite over hypotenuse'], [`h = ${L} sin ${a}° ≈ ${nm(h, 1)} m`]], undefined, { hint: 'diagram', visual: () => <Right hyp={`${L} m`} height="h" angle={`${a}°`} /> })
  }
  const h = rng.pick([0.5, 0.6, 0.8, 1, 1.2]), a = rng.int(4, 12), L = h / Math.sin(rad(a))
  return prob(<>A wheelchair ramp rises {h} m and makes an angle of {a}° with the ground. How long is the ramp, to one decimal place?</>, [askNum(rng, 'Length of the ramp:', L, [[h * Math.sin(rad(a)), 'The ramp is the hypotenuse: divide by sin.'], [h / Math.cos(rad(a)), 'The rise is opposite the angle: use sin.'], [h / Math.tan(rad(2 * a)), 'Use sin with the given angle.'], [L * 1.3, 'Divide the rise by sin of the angle.']], m1)], [[`sin ${a}° = {${h}|L}`, 'opposite over hypotenuse'], [`L = {${h}|sin ${a}°} ≈ ${nm(L, 1)} m`]], undefined, { hint: 'diagram', visual: () => <Right hyp="L" height={`${h} m`} angle={`${a}°`} /> })
}

/* =================== Two right triangles =================== */
function twotri2(rng: Rng): Problem {
  if (rng.chance(0.5)) {
    const d = rng.int(20, 60), up = rng.int(20, 50), dn = rng.int(15, 45), h1 = d * Math.tan(rad(up)), h2 = d * Math.tan(rad(dn))
    return prob(<>From a window, the angle of elevation of the top of a building {d} m away is {up}°, and the angle of depression of its base is {dn}°. How tall is that building, to one decimal place?</>, [askNum(rng, 'Height:', h1 + h2, [[h1, 'That is only the part above window level.'], [h2, 'That is only the part below window level.'], [d * Math.tan(rad(up + dn)), 'Find each part separately: tan doesn’t add like that.'], [Math.abs(h1 - h2), 'Add the two parts.']], m1)], [
      [`above the window: ${d} tan ${up}° ≈ ${nm(h1, 1)} m`, 'two right triangles share the horizontal distance'], [`below the window: ${d} tan ${dn}° ≈ ${nm(h2, 1)} m`], [`total ≈ ${nm(h1 + h2, 1)} m`]], undefined, { hint: 'diagram', visual: () => <Sketch lines={[[[50, 120], [260, 30]], [[50, 120], [260, 190]], [[260, 30], [260, 190]]]} dashed={[[[50, 120], [260, 120]]]} labels={[[[128, 111], `${up}°`, 'hi'], [[128, 136], `${dn}°`, 'hi'], [[195, 115], `${d} m`, 'side-a'], [[285, 115], 'h', 'side-b']]} /> })
  }
  const h = rng.int(30, 90), a = rng.int(35, 65), b = rng.int(15, a - 10), d1 = h / Math.tan(rad(a)), d2 = h / Math.tan(rad(b))
  return prob(<>From the top of a {h} m lighthouse, the angles of depression of two boats in the same direction are {a}° and {b}°. How far apart are the boats, to one decimal place?</>, [askNum(rng, 'Distance apart:', d2 - d1, [[d2, 'That is the distance from the lighthouse to the farther boat.'], [d1, 'That is the distance to the nearer boat.'], [d1 + d2, 'The boats are on the same side: subtract.'], [h / Math.tan(rad(a - b)), 'Find each distance separately, then subtract.']], m1)], [
    [`nearer boat: {${h}|tan ${a}°} ≈ ${nm(d1, 1)} m`, 'the bigger angle of depression is the nearer boat'], [`farther boat: {${h}|tan ${b}°} ≈ ${nm(d2, 1)} m`], [`${nm(d2, 1)} − ${nm(d1, 1)} ≈ ${nm(d2 - d1, 1)} m`]], undefined, { hint: 'diagram', visual: () => <Sketch lines={[[[270, 40], [270, 180]], [[270, 180], [30, 180]], [[270, 40], [160, 180]], [[270, 40], [30, 180]]]} labels={[[[294, 115], `${h} m`, 'side-b'], [[197, 173], `${a}°`, 'hi'], [[92, 174], `${b}°`, 'hi'], [[95, 199], '?', 'side-c']]} /> })
}

/* =================== Similar triangles in real settings =================== */
function simapp2(rng: Rng): Problem {
  const mode = rng.pick(['shadow', 'mirror', 'scale', 'river'] as const)
  if (mode === 'shadow') {
    const s = rng.pick([1, 1.5, 2]), sh = rng.pick([0.5, 0.8, 1.2, 2.5, 3]), S = sh * rng.int(4, 15), H = (s * S) / sh
    if (s === sh) return simapp2(rng)
    const t = rng.pick(['tree', 'building', 'flagpole'])
    return prob(<>A {s} m stick casts a shadow {sh} m long. At the same time, a {t} casts a shadow {nm(S)} m long. How tall is the {t}?</>, [askNum(rng, 'Height:', H, [[(S * sh) / s, 'Match height to height and shadow to shadow.'], [S + (s - sh), 'Similar triangles multiply; they don’t add the same amount.'], [S, 'That is the length of the shadow.'], [H / 2, 'Set up a proportion with matching sides.']], (x) => `${nm(x)} m`)], [[`{H|${s}} = {${nm(S)}|${sh}}`, 'the Sun’s rays are parallel, so the triangles are similar'], [`H = ${s} × ${nm(S / sh)} = ${nm(H)} m`]], test(near(H / S, s / sh), 'ratio wrong'))
  }
  if (mode === 'mirror') {
    const e = rng.pick([1.5, 1.6, 1.8]), a = rng.pick([1, 1.2, 1.5, 2]), k = rng.int(4, 12), D = a * k, H = e * k
    return prob(<>A mirror lies flat on the ground {nm(D)} m from the base of a wall. A student whose eyes are {e} m above the ground stands {a} m from the mirror and sees the top of the wall in it. How high is the wall?</>, [askNum(rng, 'Height:', H, [[(a * D) / e, 'Match eye height with wall height, and the two ground distances with each other.'], [H + e, 'The proportion already gives the full height.'], [e + D - a, 'Similar triangles multiply; they don’t add.'], [D, 'That is the distance to the wall.']], (x) => `${nm(x)} m`)], [['the two triangles are similar', 'light reflects at equal angles, and both triangles have a right angle'], [`{H|${e}} = {${nm(D)}|${a}}`], [`H = ${e} × ${nm(k)} = ${nm(H)} m`]])
  }
  if (mode === 'scale') {
    const s = rng.pick([50, 100, 200, 250]), cm = rng.int(3, 24), R = (cm * s) / 100
    return prob(<>A model is built to a scale of 1 : {s}. A wall on the model is {cm} cm long. How long is the real wall, in metres?</>, [askNum(rng, 'Real length:', R, [[cm * s, 'That is in centimetres: change it to metres.'], [R * 10, '100 cm = 1 m.'], [R / 10, '100 cm = 1 m.'], [s / cm, 'Multiply by the scale factor.']], (x) => `${nm(x)} m`)], [[`${cm} × ${s} = ${cm * s} cm`, 'every real length is the scale factor times the model length'], [`= ${nm(R)} m`, '100 cm = 1 m']])
  }
  const a = rng.int(4, 12), b = rng.int(3, 9), k = rng.int(3, 8), D = b * k, w = a * k
  return prob(<>To find the width of a river, a surveyor walks {D} m along the bank from the point opposite a tree, then {b} m farther. From there, walking {a} m straight away from the river lines the surveyor up with the first marker and the tree. How wide is the river?</>, [askNum(rng, 'Width:', w, [[(D * b) / a, 'Match the sides opposite equal angles.'], [w + a, 'That includes the walk away from the river.'], [D + a - b, 'Similar triangles multiply; they don’t add.'], [D, 'That is the distance walked along the bank.']], (x) => `${nm(x)} m`)], [['the two right triangles are similar', 'opposite angles at the marker are equal, and both have a right angle'], [`{w|${a}} = {${D}|${b}}`, 'matching sides are in the same ratio'], [`w = ${a} × ${k} = ${w} m`]], undefined, { hint: 'diagram', visual: () => <Sketch lines={[[[60, 30], [60, 130]], [[60, 130], [260, 130]], [[60, 30], [260, 180]], [[260, 130], [260, 180]]]} labels={[[[44, 85], 'w', 'side-c'], [[120, 148], `${D} m`, 'side-a'], [[226, 122], `${b} m`, 'side-a'], [[284, 160], `${a} m`, 'side-b'], [[60, 22], 'tree']]} /> })
}

/* =================== Cosine law for an angle, and acute-triangle problems =================== */
const acute = (a: number, b: number, c: number) => { const [x, y, z] = [a, b, c].sort((p, r) => p - r); return x + y > z && x * x + y * y > z * z * 1.02 }
function cosang2(rng: Rng): Problem {
  const a = rng.int(6, 20), b = rng.int(6, 20), c = rng.int(6, 20)
  if (!acute(a, b, c) || a === c) return cosang2(rng)
  const cos = (b * b + c * c - a * a) / (2 * b * c), A = deg(Math.acos(cos)), C = deg(Math.acos((a * a + b * b - c * c) / (2 * a * b)))
  return prob(<>In acute △ABC, a = {a}, b = {b} and c = {c}. Find ∠A to the nearest degree.</>, [askNum(rng, '∠A =', A, [[C, 'That is ∠C. The side opposite ∠A, which is a, goes on its own.'], [180 - A - C, 'That is ∠B.'], [A + 9, 'Substitute again: a² = b² + c² − 2bc cos A.'], [A - 7, 'Substitute again: a² = b² + c² − 2bc cos A.']], dg)], [
    [`${a}² = ${b}² + ${c}² − 2(${b})(${c}) cos A`, 'the side opposite the angle goes alone on the left'], [`cos A = {${b}² + ${c}² − ${a}²|2(${b})(${c})} = {${b * b + c * c - a * a}|${2 * b * c}}`, 'rearrange for cos A'], [`∠A ≈ ${dg(A)}`]], test(near(b * b + c * c - 2 * b * c * Math.cos(rad(A)), a * a), 'cosine law wrong'))
}
function lawwp2(rng: Rng): Problem {
  if (rng.chance(0.5)) {
    const p = rng.int(30, 90), r = rng.int(30, 90), t = rng.int(45, 80), d = Math.sqrt(p * p + r * r - 2 * p * r * Math.cos(rad(t)))
    if (!acute(p, r, d)) return lawwp2(rng)
    const [who, w1] = rng.pick([['Two hikers leave a camp along straight trails', 'After an hour they are'], ['Two boats leave a dock on straight courses', 'After an hour they are']])
    return prob(<>{who} that make an angle of {t}° with each other. {w1} {p / 10} km and {r / 10} km from the start. How far apart are they, to one decimal place?</>, [askNum(rng, 'Distance apart:', d / 10, [[Math.hypot(p, r) / 10, 'The angle isn’t 90°: use the cosine law.'], [Math.sqrt(p * p + r * r + 2 * p * r * Math.cos(rad(t))) / 10, 'The cosine law subtracts 2ab cos C.'], [(p + r) / 10, 'They didn’t go in opposite directions.'], [Math.abs(p - r) / 10, 'They didn’t go in the same direction.']], (x) => `${nm(x, 1)} km`)], [
      ['two sides and the angle between them: cosine law'], [`d² = ${p / 10}² + ${r / 10}² − 2(${p / 10})(${r / 10}) cos ${t}°`], [`d ≈ ${nm(d / 10, 1)} km`]])
  }
  const A = rng.int(40, 75), B = rng.int(40, 75), C = 180 - A - B, c = rng.int(40, 200)
  if (C >= 88 || C <= 25 || A === C) return lawwp2(rng)
  const a = (c * Math.sin(rad(A))) / Math.sin(rad(C))
  return prob(<>Two ranger stations P and Q are {c} m apart. A fire is seen at an angle of {A}° from the line PQ at station P, and {B}° at station Q. How far is the fire from station Q, to one decimal place?</>, [askNum(rng, 'Distance from Q:', a, [[(c * Math.sin(rad(B))) / Math.sin(rad(C)), 'That is the distance from P. The side from Q to the fire is opposite the angle at P.'], [(c * Math.sin(rad(C))) / Math.sin(rad(A)), 'Flip the ratio: the unknown side goes with its own opposite angle.'], [(c * A) / C, 'Use the sines of the angles.'], [c, 'That is the distance between the stations.']], m1)], [
    [`angle at the fire: 180° − ${A}° − ${B}° = ${C}°`, 'the angles of a triangle add to 180°'], [`{d|sin ${A}°} = {${c}|sin ${C}°}`, 'each side over the sine of its opposite angle'], [`d = {${c} sin ${A}°|sin ${C}°} ≈ ${nm(a, 1)} m`]], undefined, { hint: 'diagram', visual: () => <Sketch lines={[[[40, 170], [280, 170]], [[40, 170], [150, 35]], [[150, 35], [280, 170]]]} labels={[[[25, 176], 'P'], [[297, 176], 'Q'], [[150, 26], 'fire'], [[160, 192], `${c} m`, 'side-a'], [[74, 163], `${A}°`, 'hi'], [[244, 163], `${B}°`, 'hi'], [[232, 95], 'd', 'side-c']]} /> })
}

export const trigAppKinds10: Kind[] = [
  { id: 'simapp2', label: 'Shadows, mirrors & scale', group: 'Similar triangles', make: simapp2 },
  { id: 'elev2', label: 'Elevation & depression', group: 'Trig word problems', make: elev2 },
  { id: 'twotri2', label: 'Two right triangles', group: 'Trig word problems', make: twotri2 },
  { id: 'cosang2', label: 'Cosine law: find an angle', group: 'Sine & cosine law', make: cosang2 },
  { id: 'lawwp2', label: 'Acute-triangle problems', group: 'Trig word problems', make: lawwp2 },
]
