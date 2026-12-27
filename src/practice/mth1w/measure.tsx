/* oxlint-disable react/only-export-components -- question data file */
import type { ReactNode } from 'react'
import type { Rng } from '../../lib/rng'
import { nm } from '../fmt'
import { ask, askNum, near } from '../kit'
import { BoxFig, cash, ConeFig, CylinderFig, draw, Fig, lesson, Poly, PyramidFig, Qn, Side, SphereFig, Square, stroke, TriPrismFig, type Pt } from './lessonkit'

/* Grade 9 lessons on measurement: Pythagoras, composite figures, solids, and the best shape for an area or a volume. */

const U = (u: string, d = 1) => (x: number) => `${nm(x, d)} ${u}`
const cm = U('cm')
const sum = (l: number[]) => l.reduce((a, b) => a + b, 0)
const PI = Math.PI
const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]]
const triple = (rng: Rng, big = 40) => draw(() => { const t = rng.pick(TRIPLES), k = rng.int(1, 5); return t.map((v) => v * k) }, (t) => t[2] <= big)
const num = (rng: Rng, q: string, v: number, wrong: [number, string][], u: string, d = 1) => askNum(rng, q, v, wrong, U(u, d))
type Line = [string | ReactNode, string?]

/* =================== 8.1 Pythagoras =================== */
const Right = ({ a, b, la, lb, lc }: { a: number; b: number; la?: string; lb?: string; lc?: string }) => (
  <Fig pts={[[0, 0], [a, 0], [0, b]]} pad={44}>{(s) => { const [O, A, B] = ([[0, 0], [a, 0], [0, b]] as Pt[]).map(s); return <><Poly at={[O, A, B]} /><Square v={O} a={A} b={B} />{la && <Side a={O} b={A} from={B} s={la} />}{lb && <Side a={O} b={B} from={A} s={lb} />}{lc && <Side a={A} b={B} from={O} s={lc} />}</> }}</Fig>
)
export const pythagoras = lesson('pythw9', 'Pythagorean theorem problems', 'Pythagorean theorem problems', {
  'Perimeter and area of a right triangle (diagram)': (rng) => {
    const hyp = rng.chance(0.5), a = rng.int(5, 18), b = rng.int(5, 18), c = Math.hypot(a, b), [A, B, C] = hyp ? [a, b, c] : triple(rng, 45), u = rng.pick(['cm', 'm']), x = hyp ? C : B
    return Qn('Use this right triangle.', [
      num(rng, 'Find the missing side.', x, hyp ? [[A + B, 'Square the sides first.'], [A * A + B * B, 'Take the square root at the end.'], [Math.sqrt(Math.abs(A * A - B * B)) || A, 'The missing side is the hypotenuse: add the squares.']] : [[Math.sqrt(C * C + A * A), 'The missing side is a leg: subtract the squares.'], [C - A, 'Square the sides first.'], [B * B, 'Take the square root at the end.']], u),
      num(rng, 'Find the perimeter.', A + B + C, [[A + (hyp ? B : C), 'Add all three sides.'], [(A * B) / 2, 'That is the area.'], [2 * (A + B), 'Add the three sides.']], u),
      num(rng, 'Find the area.', (A * B) / 2, [[A * B, 'Take half.'], [(A * C) / 2, 'The base and the height are the two legs.'], [A + B + C, 'That is the perimeter.']], `${u}²`),
    ], [[hyp ? `c² = ${A}² + ${B}², so c = √${A * A + B * B} ≈ ${nm(C, 1)}` : `b² = ${C}² − ${A}² = ${B * B}, so b = ${B}`, 'Pythagorean theorem'], [`P = ${A} + ${nm(B, 1)} + ${nm(C, 1)} ≈ ${nm(A + B + C, 1)} ${u}`], [`A = {${A} × ${B}|2} = ${nm((A * B) / 2)} ${u}²`]], near(A * A + B * B, C * C), <Right a={A} b={B} la={`${A} ${u}`} lb={hyp ? `${B} ${u}` : 'b'} lc={hyp ? 'c' : `${C} ${u}`} />)
  },
  'A shortcut': (rng) => {
    const w = 10 * rng.int(3, 15), h = 10 * rng.int(3, 15), d = Math.hypot(w, h), where = rng.pick(['a rectangular park', 'a rectangular field', 'a rectangular parking lot', 'a schoolyard'])
    return Qn(<>Instead of walking along two sides of {where} that measures {w} m by {h} m, you walk straight across, from corner to corner.</>, [
      num(rng, 'How long is the walk straight across?', d, [[w + h, 'That is the walk along the sides.'], [Math.abs(w - h) || w, 'Use the Pythagorean theorem.'], [Math.sqrt(w + h) * 10, 'Square each side before you add.']], 'm'),
      num(rng, 'How much shorter is it?', w + h - d, [[d, 'Subtract it from the walk along the sides.'], [2 * (w + h) - d, 'You walk along two sides, not four.'], [(w + h) / 2, 'Subtract the diagonal.']], 'm'),
    ], [[`d = √(${w}² + ${h}²) ≈ ${nm(d, 1)} m`, 'the sides and the diagonal make a right triangle'], [`${w} + ${h} = ${w + h} m`, 'along the sides'], [`${w + h} − ${nm(d, 1)} ≈ ${nm(w + h - d, 1)} m`]], near(d * d, w * w + h * h))
  },
  'Rectangle: from the diagonal (diagram)': (rng) => {
    const [a, b, c] = triple(rng, 60), S: Pt[] = [[0, 0], [b, 0], [b, a], [0, a]]
    return Qn('Use this rectangle.', [
      num(rng, 'Find the width, w.', a, [[Math.sqrt(c * c + b * b), 'The diagonal is the hypotenuse: subtract the squares.'], [c - b, 'Square the sides first.'], [a * a, 'Take the square root at the end.']], 'cm'),
      num(rng, 'Find the perimeter.', 2 * (a + b), [[a + b, 'Count all four sides.'], [a + b + c, 'The diagonal isn’t part of the perimeter.'], [a * b, 'That is the area.']], 'cm'),
    ], [[`w² = ${c}² − ${b}² = ${a * a}`, 'the diagonal is the hypotenuse'], [`w = ${a} cm`], [`P = 2(${b} + ${a}) = ${2 * (a + b)} cm`]], a * a + b * b === c * c, <Fig pts={S} pad={42}>{(s) => { const [A, B, C, D] = S.map(s); return <><Poly at={[A, B, C, D]} /><path d={`M${A[0]},${A[1]}L${C[0]},${C[1]}`} {...stroke} /><Side a={A} b={B} from={C} s={`${b} cm`} /><Side a={B} b={C} from={A} s="w" /><Side a={A} b={C} from={B} s={`${c} cm`} /></> }}</Fig>)
  },
  'Diagonal of a box (diagram)': (rng) => {
    const l = rng.int(6, 20), w = rng.int(4, 14), h = rng.int(4, 16), b = Math.hypot(l, w), d = Math.hypot(b, h)
    return Qn('A thin rod goes from one bottom corner of this box to the opposite top corner.', [
      num(rng, 'Find the diagonal of the bottom of the box.', b, [[l + w, 'Use the Pythagorean theorem.'], [Math.hypot(l, h) === b ? b + 1 : Math.hypot(l, h), 'The bottom uses the length and the width.'], [l * w, 'That is an area.']], 'cm'),
      num(rng, 'How long is the rod?', d, [[b + h, 'Use the Pythagorean theorem again.'], [b, 'That is only the bottom.'], [l + w + h, 'Use the Pythagorean theorem twice.']], 'cm'),
    ], [[`√(${l}² + ${w}²) = √${l * l + w * w} ≈ ${nm(b, 1)} cm`, 'the bottom'], [`√(${l * l + w * w} + ${h}²) = √${l * l + w * w + h * h} ≈ ${nm(d, 1)} cm`, 'a right triangle that stands on that diagonal']], near(d * d, l * l + w * w + h * h), <BoxFig l={`${l} cm`} w={`${w} cm`} h={`${h} cm`} />)
  },
  'Roof rafters': (rng) => {
    const w = 2 * rng.int(3, 8), h = draw(() => rng.int(2, 6), (x) => x !== w / 2), r = Math.hypot(w / 2, h)
    return Qn(<>A roof has two equal sloped sides. The house is {w} m wide, and the peak is {h} m above the tops of the walls. Find the length of one sloped side.</>, num(rng, 'Length:', r, [[Math.hypot(w, h), 'The peak is above the middle: use half the width.'], [w / 2 + h, 'Square the sides first.'], [Math.sqrt(Math.abs((w / 2) ** 2 - h * h)), 'The sloped side is the hypotenuse: add the squares.']], 'm'), [[`{${w}|2} = ${w / 2} m`, 'half the width'], [`√(${w / 2}² + ${h}²) = √${(w / 2) ** 2 + h * h} ≈ ${nm(r, 1)} m`]], near(r * r, (w * w) / 4 + h * h))
  },
})

/* =================== 8.2 Composite figures =================== */
/** a straight-sided outline with side labels: [corner index, label] */
const Outline = ({ pts, labels, extra }: { pts: Pt[]; labels: [number, string][]; extra?: (s: (p: Pt) => Pt) => ReactNode }) => {
  const n = pts.length
  return <Fig pts={pts} pad={42}>{(s) => { const P = pts.map(s); return <><Poly at={P} />{labels.map(([i, t]) => { const a = P[i], b = P[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); return <Side key={i} a={a} b={b} from={[(a[0] + b[0]) / 2 + (dy / L) * 9, (a[1] + b[1]) / 2 - (dx / L) * 9]} s={t} /> })}{extra?.(s)}</> }}</Fig>
}
/** a rectangle w × h with a half circle on its right end or on top */
const Arch = ({ w, h, top }: { w: number; h: number; top: boolean }) => {
  const r = top ? w / 2 : h / 2, far: Pt = top ? [w / 2, h + r] : [w + r, h / 2]
  return <Fig pts={[[0, 0], [w, 0], [0, h], [w, h], far]} pad={42} h={230}>{(s) => { const [A, B, C, D] = ([[0, 0], [w, 0], [w, h], [0, h]] as Pt[]).map(s), R = (Math.abs(top ? C[0] - D[0] : C[1] - B[1]) / 2).toFixed(1), p = (q: Pt) => q.map((v) => v.toFixed(1)).join(','); return <>
    <path d={top ? `M${p(D)}L${p(A)}L${p(B)}L${p(C)}A${R},${R} 0 0 0 ${p(D)}` : `M${p(B)}L${p(A)}L${p(D)}L${p(C)}A${R},${R} 0 0 1 ${p(B)}`} {...stroke} />
    <path d={top ? `M${p(D)}L${p(C)}` : `M${p(B)}L${p(C)}`} {...stroke} strokeWidth={1.5} strokeDasharray="5 4" stroke="var(--color-muted)" />
    <Side a={A} b={B} from={D} s={`${w} m`} /><Side a={A} b={D} from={B} s={`${h} m`} /></> }}</Fig>
}
export const composite = lesson('comp9', 'Perimeter & area of composite figures', 'Composite figures', {
  'Area: a rectangle and a triangle (diagram)': (rng) => {
    const w = 2 * rng.int(4, 9), h = rng.int(4, 9), t = rng.int(3, 7), A = w * h, T = (w * t) / 2
    return Qn('Find the area of this figure.', num(rng, 'Area:', A + T, [[A + w * t, 'A triangle is half of base times height.'], [w * (h + t), 'The top is a triangle, not a rectangle.'], [A, 'Add the triangle.']], 'm²'), [[`rectangle: ${w} × ${h} = ${A} m²`], [`triangle: {${w} × ${t}|2} = ${T} m²`], [`${A} + ${T} = ${A + T} m²`]], near(A + T, w * (h + t / 2)),
      <Outline pts={[[0, 0], [w, 0], [w, h], [w / 2, h + t], [0, h]]} labels={[[0, `${w} m`], [1, `${h} m`]]} extra={(s) => { const [a, b, c, d] = ([[w / 2, h + t], [w / 2, h], [0, h], [w, h]] as Pt[]).map(s); return <><path d={`M${a[0]},${a[1]}V${b[1]}M${c[0]},${c[1]}H${d[0]}`} {...stroke} strokeWidth={1.5} strokeDasharray="5 4" stroke="var(--color-muted)" /><Side a={a} b={b} from={d} s={`${t} m`} d={10} /></> }} />)
  },
  'Area: with a piece cut out (diagram)': (rng) => {
    const s = 2 * rng.int(4, 12), A = s * s, Q = (PI * s * s) / 4
    return Qn('The shaded quarter circle is cut out of a square. Find the area that is left.', num(rng, 'Area left:', A - Q, [[A + Q, 'The quarter circle is cut out: subtract.'], [Math.abs(A - PI * s * s), 'Use only a quarter of the circle.'], [Q, 'That is the piece that is cut out.']], 'cm²'), [[`square: ${s}² = ${A} cm²`], [`quarter circle: {π(${s})²|4} ≈ ${nm(Q, 1)} cm²`, 'the radius is the side of the square'], [`${A} − ${nm(Q, 1)} ≈ ${nm(A - Q, 1)} cm²`]], near(A - Q, s * s * (1 - PI / 4)),
      <Fig pts={[[0, 0], [s, s]]} pad={40}>{(f) => { const [O, R, C, T] = ([[0, 0], [s, 0], [s, s], [0, s]] as Pt[]).map(f), r = R[0] - O[0]; return <><path d={`M${O[0]},${O[1]}L${R[0]},${R[1]}A${r},${r} 0 0 0 ${T[0]},${T[1]}Z`} {...stroke} fill="var(--color-line)" /><Poly at={[O, R, C, T]} /><Side a={O} b={R} from={T} s={`${s} cm`} /></> }}</Fig>)
  },
  'Area: with half a circle (diagram)': (rng) => {
    const h = 2 * rng.int(2, 7), w = rng.int(h / 2 + 3, 20), r = h / 2, A = w * h, S = (PI * r * r) / 2
    return Qn('The figure is a rectangle and half a circle. Find its area.', num(rng, 'Area:', A + S, [[A + PI * r * r, 'Use half of the circle.'], [A + (PI * h * h) / 2, `The radius is half of ${h} m.`], [A, 'Add the half circle.']], 'm²'), [[`rectangle: ${w} × ${h} = ${A} m²`], [`r = {${h}|2} = ${r} m`], [`half circle: {π(${r})²|2} ≈ ${nm(S, 1)} m²`], [`${A} + ${nm(S, 1)} ≈ ${nm(A + S, 1)} m²`]], near(S, (PI * h * h) / 8), <Arch w={w} h={h} top={false} />)
  },
  'L-shape: missing sides (diagram)': (rng) => {
    const W = rng.int(9, 18), H = rng.int(8, 14), a = rng.int(3, W - 4), b = rng.int(3, H - 4), P = 2 * (W + H), A = W * H - (W - a) * (H - b)
    return Qn('All the corners of this figure are right angles.', [
      num(rng, 'Find the perimeter.', P, [[W + H + a + b, 'Find the two missing sides too.'], [P - 2 * (H - b), 'Find the two missing sides too.'], [A === P ? A + 1 : A, 'That is the area.']], 'm'),
      num(rng, 'Find the area.', A, [[W * H, 'A corner is missing.'], [W * b + a * H, 'You counted one corner twice.'], [(W - a) * (H - b), 'That is the corner that is missing.']], 'm²'),
    ], [[`${W} − ${a} = ${W - a} m and ${H} − ${b} = ${H - b} m`, 'the two missing sides'], [`P = ${W} + ${b} + ${W - a} + ${H - b} + ${a} + ${H} = ${P} m`], [`A = ${W} × ${b} + ${a} × ${H - b} = ${A} m²`, 'cut it into two rectangles']], W * b + a * (H - b) === A, <Outline pts={[[0, 0], [W, 0], [W, b], [a, b], [a, H], [0, H]]} labels={[[0, `${W} m`], [1, `${b} m`], [4, `${a} m`], [5, `${H} m`]]} />)
  },
  'Perimeter of an arch (diagram)': (rng) => {
    const w = 2 * rng.int(2, 7), h = rng.int(w / 2 + 1, 15), half = (PI * w) / 2, P = w + 2 * h + half
    return Qn('The top of this window is half a circle. Find its perimeter.', num(rng, 'Perimeter:', P, [[2 * w + 2 * h + half, 'The dashed line isn’t on the outside.'], [w + 2 * h + PI * w, 'Use half of the circumference.'], [w + 2 * h, 'Add the curved part.']], 'm'), [[`half circle: {π(${w})|2} ≈ ${nm(half, 1)} m`, 'half of C = πd'], [`P ≈ ${h} + ${w} + ${h} + ${nm(half, 1)} ≈ ${nm(P, 1)} m`, 'only the outside edges']], near(half, PI * (w / 2)), <Arch w={w} h={h} top />)
  },
  'A slanted side (diagram)': (rng) => {
    const [p, q, c] = triple(rng, 26), [a, b] = rng.chance(0.5) ? [p, q] : [q, p], h = rng.int(4, 14), P = b + h + c + h + a, A = b * h + (a * b) / 2
    return Qn('The bottom corners of this figure are right angles.', [
      num(rng, 'Find the length of the slanted side.', c, [[a + b, 'Square the sides first.'], [h + a, 'Draw a horizontal line to make a right triangle.'], [Math.hypot(b, h + a), `The triangle is only ${a} m tall.`]], 'm'),
      num(rng, 'Find the perimeter.', P, [[P - c, 'Include the slanted side.'], [2 * (b + h + a), 'The top is slanted.'], [P + b, 'Count only the outside edges.']], 'm'),
      num(rng, 'Find the area.', A, [[b * (h + a), 'The top is a triangle.'], [b * h, 'Add the triangle.'], [b * h + a * b, 'The triangle is half of base times height.']], 'm²'),
    ], [[`${h + a} − ${h} = ${a} m`, 'the height of the triangle'], [`√(${b}² + ${a}²) = ${c} m`, 'the slanted side'], [`P = ${b} + ${h} + ${c} + ${h + a} = ${P} m`], [`A = ${b} × ${h} + {${b} × ${a}|2} = ${nm(A)} m²`]], near(A, (b * (h + h + a)) / 2) && a * a + b * b === c * c, <Outline pts={[[0, 0], [b, 0], [b, h], [0, h + a]]} labels={[[0, `${b} m`], [1, `${h} m`], [3, `${h + a} m`]]} />)
  },
  'A running track': (rng) => {
    const s = 10 * rng.int(6, 11), d = 10 * rng.int(3, 7), w = rng.int(4, 9), I = 2 * s + PI * d, O = 2 * s + PI * (d + 2 * w)
    return Qn(<>A track has two straight parts, each {s} m long, and a half circle at each end. The inside edge of each half circle has a diameter of {d} m. The track is {w} m wide.</>, [
      num(rng, 'How long is one lap on the inside edge?', I, [[s + PI * d, 'There are two straight parts.'], [2 * s + 2 * PI * d, 'The two half circles make one circle: C = πd.'], [2 * s + (PI * d) / 2, 'There are two half circles.']], 'm'),
      num(rng, 'How much longer is one lap on the outside edge?', O - I, [[PI * w, 'The diameter grows on both sides.'], [2 * w, 'Find the difference between the two laps.'], [O, 'Subtract the inside lap.']], 'm'),
    ], [[`2(${s}) + π(${d}) ≈ ${nm(I, 1)} m`, 'two straight parts and one whole circle'], [`${d} + 2(${w}) = ${d + 2 * w} m`, 'the outside diameter'], [`2(${s}) + π(${d + 2 * w}) ≈ ${nm(O, 1)} m`], [`${nm(O, 1)} − ${nm(I, 1)} ≈ ${nm(O - I, 1)} m`]], near(O - I, 2 * PI * w))
  },
})

/* =================== 8.3 Prisms and pyramids =================== */
export const prisms = lesson('prism9', 'Prisms & pyramids', 'Prisms & pyramids', {
  'Surface area of a triangular prism (diagram)': (rng) => {
    const right = rng.chance(0.5), [p, q, c] = triple(rng, 26), l = rng.int(6, 20), b = right ? p : 2 * p, h = q, ends = b * h, sides = right ? [p, q, c] : [b, c, c], S = ends + sum(sides) * l
    return Qn('Find the surface area of this prism.', num(rng, 'Surface area:', S, [[ends / 2 + sum(sides) * l, 'There are two triangles.'], [sum(sides) * l, 'Add the two triangles.'], [(b * h * l) / 2, 'That is the volume.']], 'cm²'), [[`two triangles: 2 × {${b} × ${h}|2} = ${ends} cm²`], [`three rectangles: ${sides.map((x) => `${x} × ${l}`).join(' + ')} = ${sum(sides) * l} cm²`], [`SA = ${ends} + ${sum(sides) * l} = ${S} cm²`]], near(S, ends + sides.reduce((a, x) => a + x * l, 0)), <TriPrismFig b={`${b} cm`} h={`${h} cm`} s={`${c} cm`} l={`${l} cm`} right={right} />)
  },
  'Surface area of a square pyramid (diagram)': (rng) => {
    const b = 2 * rng.int(3, 12), s = rng.int(b / 2 + 2, b / 2 + 14), S = b * b + 2 * b * s
    return Qn('Find the surface area of this square-based pyramid.', num(rng, 'Surface area:', S, [[b * b + 4 * b * s, 'Each side is a triangle: take half.'], [2 * b * s, 'Add the base.'], [b * b + (b * s) / 2, 'There are four triangles.']], 'cm²'), [[`base: ${b}² = ${b * b} cm²`], [`four triangles: 4 × {${b} × ${s}|2} = ${2 * b * s} cm²`], [`SA = ${b * b} + ${2 * b * s} = ${S} cm²`]], S === b * (b + 2 * s), <PyramidFig b={`${b} cm`} s={`${s} cm`} />)
  },
  'Volume of a triangular prism (diagram)': (rng) => {
    const b = rng.int(4, 16), h = 2 * rng.int(2, 7), l = rng.int(6, 25), V = (b * h * l) / 2
    return Qn('Find the volume of this prism.', num(rng, 'Volume:', V, [[b * h * l, 'The base is a triangle: take half.'], [(b * h * l) / 3, 'That is for a pyramid.'], [(b * h) / 2 + l, 'Multiply by the length.']], 'cm³'), [[`base: {${b} × ${h}|2} = ${(b * h) / 2} cm²`, 'the area of the triangle'], [`V = ${(b * h) / 2} × ${l} = ${V} cm³`, 'area of the base times the length']], near(V, ((b * h) / 2) * l), <TriPrismFig b={`${b} cm`} h={`${h} cm`} l={`${l} cm`} />)
  },
  'Volume of a square pyramid (diagram)': (rng) => {
    const b = rng.int(4, 18), h = 3 * rng.int(2, 9), V = (b * b * h) / 3
    return Qn('Find the volume of this square-based pyramid.', num(rng, 'Volume:', V, [[b * b * h, 'A pyramid is one third of the prism.'], [(b * b * h) / 2, 'Divide by 3, not 2.'], [(b * h) / 3, 'The base is a square: use its area.']], 'cm³'), [[`base: ${b}² = ${b * b} cm²`], [`V = {${b * b} × ${h}|3} = ${V} cm³`, 'one third of the prism with the same base and height']], V * 3 === b * b * h, <PyramidFig b={`${b} cm`} h={`${h} cm`} />)
  },
  'Volume in litres': (rng) => {
    const l = 10 * rng.int(3, 12), w = 10 * rng.int(2, 6), h = 10 * rng.int(2, 6), f = rng.pick([1, 0.5, 0.75, 0.8]), V = (l * w * h) / 1000, F = V * f, r = rng.pick([4, 5, 6, 8])
    return Qn(<>A fish tank is {l} cm long, {w} cm wide and {h} cm tall. 1 L = 1000 cm³.</>, [
      num(rng, 'How many litres does the full tank hold?', V, [[V * 1000, 'Divide by 1000 to change cm³ to litres.'], [V * 10, 'Divide by 1000.'], [V / 10, 'Divide by 1000.']], 'L'),
      num(rng, `It is filled ${f === 1 ? 'to the top' : `${nm(f * 100)}% of the way`} at ${r} L per minute. How long does that take?`, F / r, [[F * r, 'Divide by the rate.'], [V / f / r === F / r ? F / r + 2 : V / f / r, `Find ${nm(f * 100)}% of the volume.`], [F - r, 'Divide by the rate.']], 'min'),
    ], [[`V = ${l} × ${w} × ${h} = ${(V * 1000).toLocaleString('en-CA')} cm³`], [`{${V * 1000}|1000} = ${nm(V)} L`], ...(f === 1 ? [] : [[`${nm(f)} × ${nm(V)} = ${nm(F)} L`] as Line]), [`{${nm(F)}|${r}} = ${nm(F / r, 1)} min`]], near((l / 10) * (w / 10) * (h / 10), V))
  },
  'Side of a cube from its surface area': (rng) => {
    const s = rng.int(3, 25), S = 6 * s * s
    return Qn(<>A cube has a surface area of {S.toLocaleString('en-CA')} cm².</>, [num(rng, 'Find the side of the cube.', s, [[Math.sqrt(S), 'Divide by 6 first.'], [s * s, 'Take the square root.'], [S / 6 / 4 === s ? s + 1 : S / 24, 'Take the square root; don’t divide by 4.']], 'cm'), num(rng, 'Find its volume.', s ** 3, [[s * s, 'Multiply three sides.'], [3 * s, 'Multiply; don’t add.'], [6 * s ** 3, 'Volume is side × side × side.']], 'cm³')], [[`{${S}|6} = ${s * s} cm²`, 'the area of one face'], [`s = √${s * s} = ${s} cm`], [`V = ${s}³ = ${(s ** 3).toLocaleString('en-CA')} cm³`]], 6 * s ** 2 === S)
  },
  'Paint a shed (diagram)': (rng) => {
    const b = rng.int(3, 7), h = rng.int(2, 4), s = b / 2 + rng.pick([1, 1.5, 2]), W = 4 * b * h, R = 2 * b * s, S = W + R, cover = rng.pick([10, 15, 20]), n = Math.ceil(S / cover - 1e-9), p = rng.int(18, 45), T = n * p * 1.13
    return Qn(<>The walls and roof of this shed are painted, but not the floor. The roof is a pyramid with 4 equal triangles. One can of paint covers {cover} m² and costs ${p}.</>, [
      num(rng, 'Find the area to paint.', S, [[S + b * b, 'The floor isn’t painted.'], [W + 4 * b * s, 'Each side of the roof is a triangle: take half.'], [W, 'Add the roof.']], 'm²'),
      askNum(rng, 'How many cans are needed?', n, [[n - 1, 'Round up: you need enough paint.'], [n + 2, 'Divide the area by what one can covers.'], [cover, 'Divide the area by what one can covers.']], (x) => nm(x, 0)),
      askNum(rng, 'Find the cost of the paint with 13% tax.', T, [[n * p, 'Add the tax.'], [n * p * 0.13, 'That is only the tax.'], [p * 1.13, `That is for one can.`]], (x) => `$${x.toFixed(2)}`),
    ], [[`walls: 4 × ${b} × ${h} = ${W} m²`], [`roof: 4 × {${b} × ${nm(s)}|2} = ${nm(R)} m²`], [`${W} + ${nm(R)} = ${nm(S)} m²`], [`{${nm(S)}|${cover}} ≈ ${nm(S / cover)}, so ${n} ${n === 1 ? 'can' : 'cans'}`, 'round up'], [`${n} × $${p} × 1.13 = $${T.toFixed(2)}`, 'with 13% tax']], n * cover >= S - 1e-9 && (n - 1) * cover < S, <PyramidFig b={`${b} m`} s={`${nm(s)} m`} box={`${h} m`} />)
  },
})

/* =================== 8.4–8.5 Cones =================== */
export const cones = lesson('cone9', 'Cones', 'Cones', {
  'Volume (diagram)': (rng) => {
    const r = rng.int(3, 12), h = rng.int(5, 20), V = (PI * r * r * h) / 3
    return Qn('Find the volume of this cone.', num(rng, 'Volume:', V, [[3 * V, 'A cone is one third of a cylinder.'], [(PI * r * h) / 3, 'Square the radius.'], [V * 4, 'Use the radius, not the diameter.']], 'cm³'), [[`V = {π(${r})²(${h})|3}`, 'one third of the cylinder with the same base and height'], [`V ≈ ${nm(V, 1)} cm³`]], near(3 * V, PI * r ** 2 * h), <ConeFig r={`${r} cm`} h={`${h} cm`} />)
  },
  'Surface area (diagram)': (rng) => {
    const [a, b, c] = triple(rng, 40), [r, h] = rng.chance(0.6) ? [a, b] : [b, a], S = PI * r * r + PI * r * c
    return Qn('Find the surface area of this cone, with its base.', [num(rng, 'Find the slant height.', c, [[r + h, 'Square the sides first.'], [Math.sqrt(Math.abs(h * h - r * r)), 'The slant height is the hypotenuse: add the squares.'], [h + 1, 'Use the Pythagorean theorem.']], 'cm'), num(rng, 'Find the surface area.', S, [[PI * r * r + PI * r * h, 'Use the slant height.'], [PI * r * c, 'Add the base.'], [(PI * r * r * h) / 3, 'That is the volume.']], 'cm²')], [[`s = √(${r}² + ${h}²) = ${c} cm`, 'Pythagorean theorem'], [`SA = π(${r})² + π(${r})(${c})`, 'the base and the curved part'], [`SA ≈ ${nm(S, 1)} cm²`]], near(S, PI * r * (r + c)), <ConeFig r={`${r} cm`} h={`${h} cm`} s="s" />)
  },
  'Volume from the slant height (diagram)': (rng) => {
    const [a, b, c] = triple(rng, 40), [r, h] = rng.chance(0.6) ? [a, b] : [b, a], V = (PI * r * r * h) / 3
    return Qn('This funnel is a cone.', [num(rng, 'Find its height.', h, [[Math.hypot(c, r), 'The slant height is the hypotenuse: subtract the squares.'], [c - r, 'Square the sides first.'], [c, 'That is the slant height.']], 'cm'), num(rng, 'Find its volume.', V, [[(PI * r * r * c) / 3, 'Use the height, not the slant height.'], [3 * V, 'A cone is one third of a cylinder.'], [(PI * r * h) / 3, 'Square the radius.']], 'cm³')], [[`h = √(${c}² − ${r}²) = ${h} cm`, 'Pythagorean theorem'], [`V = {π(${r})²(${h})|3} ≈ ${nm(V, 1)} cm³`]], r * r + h * h === c * c, <ConeFig r={`${r} cm`} s={`${c} cm`} down />)
  },
  'Height from the volume': (rng) => {
    const r = rng.int(2, 10), h = rng.int(4, 20), V = Math.round((PI * r * r * h) / 3), H = (3 * V) / (PI * r * r)
    return Qn(<>A cone has a volume of {V.toLocaleString('en-CA')} cm³ and a radius of {r} cm. Find its height.</>, num(rng, 'Height:', H, [[H / 3, 'Multiply the volume by 3 first.'], [H * r, 'Divide by the radius squared.'], [H / 9, 'Multiply the volume by 3.']], 'cm'), [[`${V} = {π(${r})²h|3}`], [`h = {3(${V})|π(${r})²}`, 'multiply by 3, then divide by πr²'], [`h ≈ ${nm(H, 1)} cm`]], near((PI * r * r * H) / 3, V))
  },
  'A cone and a cylinder': (rng) => {
    const V = 3 * rng.int(20, 300), given = rng.chance(0.5)
    return Qn(<>A cone fits exactly inside a cylinder, with the same base and height. The volume of the {given ? 'cylinder' : 'cone'} is {given ? V : V / 3} cm³. Find the volume of the {given ? 'cone' : 'cylinder'}.</>, num(rng, 'Volume:', given ? V / 3 : V, [[given ? V : V / 3, 'The cone is one third of the cylinder.'], [given ? V / 2 : (V / 3) * 2, 'The cone is one third, not half.'], [given ? V * 3 : V / 9, 'Which one is bigger?']], 'cm³'), [[given ? `{${V}|3} = ${V / 3} cm³` : `3 × ${V / 3} = ${V} cm³`, 'the cone is one third of the cylinder']], (V / 3) * 3 === V)
  },
  'Paper cups (diagram)': (rng) => {
    const [r, h, c] = draw(() => { const r = rng.int(2, 5), h = rng.int(6, 13); return [r, h, Math.hypot(r, h)] }, () => true), L = PI * r * c, n = 10 * rng.int(5, 30), T = (n * L) / 10000
    return Qn('A paper cup is a cone with an open top.', [num(rng, 'Find the slant height.', c, [[r + h, 'Square the sides first.'], [h, 'That is the height.'], [Math.sqrt(h * h - r * r), 'The slant height is the hypotenuse: add the squares.']], 'cm', 2), num(rng, 'How much paper is in one cup?', L, [[L + PI * r * r, 'The top is open: leave out the circle.'], [PI * r * h, 'Use the slant height.'], [PI * r * r, 'That is only the opening.']], 'cm²'), num(rng, `How many square metres of paper are in ${n} cups? (1 m² = 10 000 cm²)`, T, [[T * 100, '1 m² is 10 000 cm², not 100.'], [T * 10, 'Divide by 10 000.'], [T / 10, 'Divide by 10 000.']], 'm²', 2)], [[`s = √(${r}² + ${h}²) ≈ ${nm(c)} cm`], [`πrs = π(${r})(${nm(c)}) ≈ ${nm(L, 1)} cm²`, 'only the curved part'], [`{${n} × ${nm(L, 1)}|10 000} ≈ ${nm(T)} m²`]], near(c * c, r * r + h * h), <ConeFig r={`${r} cm`} h={`${h} cm`} down />)
  },
})

/* =================== 8.6–8.7 Spheres =================== */
const vol = (r: number) => (4 * PI * r ** 3) / 3
export const spheres = lesson('sphere9', 'Spheres', 'Spheres', {
  'Surface area (diagram)': (rng) => {
    const r = rng.int(2, 18), d = rng.chance(0.5), S = 4 * PI * r * r
    return Qn('Find the surface area of this sphere.', num(rng, 'Surface area:', S, [[d ? 4 * S : S / 4, d ? 'Use the radius: half of the diameter.' : 'It takes 4 circles to cover a sphere.'], [vol(r) === S ? S * 2 : vol(r), 'That is the volume.'], [4 * PI * r, 'Square the radius.']], 'cm²'), [...(d ? [[`r = {${2 * r}|2} = ${r} cm`] as Line] : []), [`SA = 4π(${r})²`, 'four circles cover a sphere'], [`SA ≈ ${nm(S, 1)} cm²`]], near(S, PI * (2 * r) ** 2), d ? <SphereFig d={`${2 * r} cm`} /> : <SphereFig r={`${r} cm`} />)
  },
  'Volume (diagram)': (rng) => {
    const r = rng.int(2, 15), d = rng.chance(0.5), V = vol(r)
    return Qn('Find the volume of this sphere.', num(rng, 'Volume:', V, [[d ? 8 * V : V / 4, d ? 'Use the radius: half of the diameter.' : 'Multiply by 4.'], [3 * V, 'Divide by 3.'], [4 * PI * r * r === V ? V / 2 : 4 * PI * r * r, 'That is the surface area.']], 'cm³'), [...(d ? [[`r = {${2 * r}|2} = ${r} cm`] as Line] : []), [`V = {4π(${r})³|3}`], [`V ≈ ${nm(V, 1)} cm³`]], near(V, (4 * PI * r * r * r) / 3), d ? <SphereFig d={`${2 * r} cm`} /> : <SphereFig r={`${r} cm`} />)
  },
  'Cost of covering a ball': (rng) => {
    const r = rng.int(8, 16), S = 4 * PI * r * r, p = rng.pick([0.01, 0.02, 0.03]), C = S * p
    return Qn(<>A ball has a diameter of {2 * r} cm. The material that covers it costs ${p.toFixed(2)} per square centimetre.</>, [num(rng, 'Find the surface area of the ball.', S, [[4 * S, 'Use the radius.'], [S / 4, 'Multiply by 4.'], [vol(r), 'That is the volume.']], 'cm²'), askNum(rng, 'Find the cost of the material.', C, [[C * 4, 'Use the radius.'], [C * 10, 'Check the decimal.'], [C / 4, 'Multiply by 4.']], (x) => `$${x.toFixed(2)}`)], [[`r = {${2 * r}|2} = ${r} cm`], [`SA = 4π(${r})² ≈ ${nm(S, 1)} cm²`], [`${nm(S, 1)} × $${p.toFixed(2)} ≈ $${C.toFixed(2)}`]], near(S, PI * (2 * r) ** 2))
  },
  'A silo (diagram)': (rng) => {
    const r = rng.int(2, 6), h = rng.int(6, 16), V = PI * r * r * h + vol(r) / 2, S = 2 * PI * r * h + 2 * PI * r * r
    return Qn('A silo is a cylinder with half a sphere on top.', [num(rng, 'Find its volume.', V, [[PI * r * r * h + vol(r), 'Use half of the sphere.'], [PI * r * r * h, 'Add the half sphere.'], [S === V ? V + 10 : S, 'That is an area.']], 'm³'), num(rng, 'The outside is painted, but not the floor. Find the painted area.', S, [[S + PI * r * r, 'The floor isn’t painted.'], [2 * PI * r * h + 4 * PI * r * r, 'Use half of the sphere.'], [2 * PI * r * h, 'Add the half sphere.']], 'm²')], [[`cylinder: π(${r})²(${h}) ≈ ${nm(PI * r * r * h, 1)} m³`], [`half sphere: {1|2} × {4π(${r})³|3} ≈ ${nm(vol(r) / 2, 1)} m³`], [`V ≈ ${nm(V, 1)} m³`], [`painted: 2π(${r})(${h}) + {1|2} × 4π(${r})² ≈ ${nm(S, 1)} m²`, 'the wall and the half sphere']], near(S, 2 * PI * r * (h + r)), <CylinderFig r={`${r} m`} h={`${h} m`} dome />)
  },
  'Balls in a box': (rng) => {
    const r = rng.int(2, 6), n = rng.pick([2, 3, 4, 6]), B = 8 * r ** 3 * n, V = n * vol(r)
    return Qn(<>{n} balls of radius {r} cm fit exactly in a row inside a box.</>, [num(rng, 'Find the volume of the box.', B, [[r ** 3 * n, 'The box is one diameter wide, not one radius.'], [V, 'That is the volume of the balls.'], [B / 2, 'Every side uses the diameter.']], 'cm³'), num(rng, 'How much of the box is empty?', B - V, [[V, 'Subtract the balls from the box.'], [B - vol(r), 'Subtract all the balls.'], [B - V / 2, 'Subtract all the balls.']], 'cm³')], [[`${2 * r} × ${2 * r} × ${2 * r * n} = ${B.toLocaleString('en-CA')} cm³`, 'the box is one diameter wide and tall'], [`${n} × {4π(${r})³|3} ≈ ${nm(V, 1)} cm³`, 'the balls'], [`${B} − ${nm(V, 1)} ≈ ${nm(B - V, 1)} cm³`]], near(V / B, PI / 6))
  },
})

/* =================== 9 Optimization =================== */
export const bestRectangle = lesson('optsq9', 'Largest area of a rectangle', 'Largest area', {
  'Fence on four sides': (rng) => {
    const s = rng.pick([1, 0.5]) * rng.int(8, 60), P = 4 * s
    return Qn(<>You have {nm(P)} m of fence for a rectangular garden. You want the largest area.</>, [
      ask(rng, 'What are the best length and width?', `${nm(s)} m by ${nm(s)} m`, [[`${nm(P / 2)} m by ${nm(s / 2)} m`, 'Check that the perimeter uses all the fence.'], [`${nm(1.5 * s)} m by ${nm(s / 2)} m`, 'A square has the largest area.'], [`${nm(P / 2)} m by ${nm(P / 2)} m`, 'A square has four sides.']]),
      num(rng, 'What is the largest area?', s * s, [[0.75 * s * s, 'A square has the largest area.'], [P * P, 'Divide the fence by 4 first.'], [P, 'That is the perimeter.']], 'm²', 2),
    ], [[`{${nm(P)}|4} = ${nm(s)} m`, 'for a fixed perimeter, a square has the largest area'], [`A = ${nm(s)}² = ${nm(s * s)} m²`]], [0.8, 1.3].every((w) => w * s * (2 * s - w * s) < s * s))
  },
  'Fence on three sides': (rng) => {
    const w = rng.pick([1, 0.5]) * rng.int(6, 40), F = 4 * w, l = 2 * w, by = rng.pick(['a barn', 'a wall', 'a river', 'a hedge'])
    return Qn(<>A rectangular pen is built beside {by}, so only three sides need fence. You have {nm(F)} m of fence and want the largest area.</>, [
      ask(rng, `What are the best length (along ${by.replace('a ', 'the ')}) and width?`, `${nm(l)} m by ${nm(w)} m`, [[`${nm(F / 3)} m by ${nm(F / 3)} m`, 'With three sides, the best length is twice the width.'], [`${nm(w)} m by ${nm(l)} m`, `The longer side goes along ${by.replace('a ', 'the ')}.`], [`${nm(w)} m by ${nm(w)} m`, 'Only three sides use fence.']]),
      num(rng, 'What is the largest area?', l * w, [[(F / 3) ** 2, 'With three sides, the best length is twice the width.'], [w * w, `Only three sides use fence.`], [l * l, 'Multiply the length by the width.']], 'm²', 2),
    ], [[`w = {${nm(F)}|4} = ${nm(w)} m`, 'half the fence is for the length, and a quarter for each width'], [`l = 2(${nm(w)}) = ${nm(l)} m`], [`A = ${nm(l)} × ${nm(w)} = ${nm(l * w)} m²`]], [0.8, 1.2].every((k) => k * w * (F - 2 * k * w) < l * w))
  },
  'Compare rectangles with the same perimeter': (rng) => {
    const s = rng.int(8, 20), ds = rng.shuffle([1, 2, 3, 4, 5, 6]).slice(0, 3).sort((a, b) => a - b), R = (d: number) => `${s + d} m by ${s - d} m`
    return Qn(<>Which of these rectangles has the largest area? They all have a perimeter of {4 * s} m.</>, ask(rng, 'Largest area:', R(ds[0]), [[R(ds[1]), 'The closer to a square, the larger the area.'], [R(ds[2]), 'The closer to a square, the larger the area.'], ['they are all the same', 'The same perimeter doesn’t give the same area.']]), [[ds.map((d) => `${s + d} × ${s - d} = ${(s + d) * (s - d)}`).join(', '), 'the areas, in m²'], [R(ds[0]), 'the closest one to a square']], (s + ds[0]) * (s - ds[0]) > (s + ds[1]) * (s - ds[1]))
  },
  'Same area, least fence': (rng) => {
    const s = rng.int(6, 30), c = rng.int(12, 40)
    return Qn(<>A rectangular garden must have an area of {s * s} m². Fence costs ${c} per metre.</>, [num(rng, 'What is the least fence you can use?', 4 * s, [[s, 'That is one side.'], [2 * s, 'Count all four sides.'], [s * s, 'That is the area.']], 'm'), askNum(rng, 'What does that fence cost?', 4 * s * c, [[s * c, 'Count all four sides.'], [s * s * c, 'The fence goes around, so use the perimeter.'], [2 * s * c, 'Count all four sides.']], cash)], [[`s = √${s * s} = ${s} m`, 'for a fixed area, a square has the smallest perimeter'], [`P = 4(${s}) = ${4 * s} m`], [`${4 * s} × $${c} = ${cash(4 * s * c)}`]], [0.8, 1.3].every((k) => 2 * (k * s + s / k) > 4 * s))
  },
})
const box = (b: number, V: number) => 2 * b * b + (4 * V) / b
export const bestPrism = lesson('optsolid9', 'Best square-based prism', 'Best square-based prism', {
  'Least surface area for a volume': (rng) => {
    const whole = rng.chance(0.5), V = whole ? rng.int(4, 30) ** 3 : 10 * rng.int(8, 400), s = Math.cbrt(V), S = 6 * s * s, d = whole ? 1 : 2
    return Qn(<>A box with a square base must hold {V.toLocaleString('en-CA')} cm³ and use the least cardboard.</>, [num(rng, 'Find the side of the base and the height, which are equal.', s, [[Math.sqrt(V), 'Take the cube root, not the square root.'], [V / 3, 'Take the cube root; don’t divide by 3.'], [V / 6, 'Take the cube root of the volume.']], 'cm', d), num(rng, 'Find the least surface area.', S, [[4 * s * s, 'A cube has 6 faces.'], [s * s, 'That is one face.'], [V === S ? S + 6 : 12 * s * s, 'A cube has 6 faces.']], 'cm²')], [['the best shape is a cube', 'for a fixed volume, a cube has the least surface area'], [`s³ = ${V}, so s ${whole ? '=' : '≈'} ${nm(s, 2)} cm`, 'the cube root of the volume'], [`SA = 6s² ${whole ? '=' : '≈'} ${nm(S, 1)} cm²`]], [0.8, 1.3].every((k) => box(k * s, V) > S))
  },
  'Compare three boxes': (rng) => {
    const [V, bs] = rng.pick([[144, [3, 4, 6]], [576, [4, 8, 12]], [400, [4, 5, 10]], [900, [5, 10, 15]], [1600, [8, 10, 20]], [324, [3, 6, 9]], [3600, [10, 15, 20]], [216, [3, 6, 2]]] as [number, number[]][]), b = rng.shuffle(bs), S = b.map((x) => box(x, V)), i = S.indexOf(Math.min(...S)), n = (k: number) => `Box ${'ABC'[k]}`
    return Qn(<>Three boxes with square bases each hold {V.toLocaleString('en-CA')} cm³. The sides of their bases are A: {b[0]} cm, B: {b[1]} cm, C: {b[2]} cm.</>, [ask(rng, 'Find the heights of boxes A, B and C.', b.map((x) => cm(V / (x * x))).join(', '), [[b.map((x) => cm(V / x)).join(', '), 'Divide by the area of the base.'], [b.map((x) => cm(V / (4 * x))).join(', '), 'The area of the base is the side squared.'], [b.map((x) => cm(V / (x * x) + 1)).join(', '), 'Divide the volume by the area of the base.']]), ask(rng, 'Which box uses the least material?', n(i), [0, 1, 2].filter((k) => k !== i).map((k) => [n(k), 'Find the surface area of each: 2 squares and 4 rectangles.']))], [...b.map((x, k): Line => [`${n(k)}: h = {${V}|${x * x}} = ${nm(V / (x * x))} cm, SA = 2(${x})² + 4(${x})(${nm(V / (x * x))}) = ${nm(S[k])} cm²`]), [n(i), 'the box closest to a cube uses the least material']], S.filter((x) => near(x, S[i])).length === 1)
  },
  'Largest volume for a surface area': (rng) => {
    const whole = rng.chance(0.5), S = whole ? 6 * rng.int(3, 20) ** 2 : 10 * rng.int(6, 200), s = Math.sqrt(S / 6), V = s ** 3
    return Qn(<>You have {S.toLocaleString('en-CA')} cm² of cardboard for a box with a square base. You want the largest volume.</>, [num(rng, 'Find the side of the best box.', s, [[Math.sqrt(S), 'Divide by 6 first: a cube has 6 faces.'], [Math.cbrt(S), 'Divide by 6, then take the square root.'], [S / 6, 'Take the square root.']], 'cm', whole ? 1 : 2), num(rng, 'Find the largest volume.', V, [[s * s, 'Multiply three sides.'], [S * s, 'Use one face, not all six.'], [6 * V, 'Volume is side × side × side.']], 'cm³')], [['the best shape is a cube', 'for a fixed surface area, a cube has the largest volume'], [`s = √{${S}|6} ${whole ? '=' : '≈'} ${nm(s, 2)} cm`, 'from 6s² = SA'], [`V = s³ ${whole ? '=' : '≈'} ${nm(V, 1)} cm³`]], [0.8, 1.2].every((k) => { const b = k * s; return (b * (S - 2 * b * b)) / 4 < V }))
  },
})
const can = (r: number, S: number) => (r * (S - 2 * PI * r * r)) / 2
export const bestCylinder = lesson('optcan9', 'Best cylinder', 'Best cylinder', {
  'Largest volume for a surface area': (rng) => {
    const S = 10 * rng.int(10, 200), r = Math.sqrt(S / (6 * PI)), V = 2 * PI * r ** 3
    return Qn(<>A can is made from {S.toLocaleString('en-CA')} cm² of metal. You want the largest volume.</>, [num(rng, 'Find the best radius.', r, [[Math.sqrt(S / (2 * PI)), 'The best can has h = 2r, so SA = 6πr².'], [S / (6 * PI), 'Take the square root.'], [Math.sqrt(S / 6), 'Divide by π too.']], 'cm', 2), num(rng, 'Find the best height.', 2 * r, [[r, 'The best height equals the diameter.'], [4 * r, 'The best height equals the diameter.'], [3 * r, 'The best height equals the diameter.']], 'cm', 2), num(rng, 'Find the largest volume.', V, [[V / 2, 'The height is 2r.'], [2 * V, 'V = πr²h.'], [S, 'That is the surface area.']], 'cm³')], [['h = 2r', 'the best can is as tall as it is wide'], [`SA = 2πr² + 2πr(2r) = 6πr²`], [`r = √{${S}|6π} ≈ ${nm(r, 2)} cm`], [`h = 2r ≈ ${nm(2 * r, 2)} cm`], [`V = πr²h ≈ ${nm(V, 1)} cm³`]], [0.8, 1.2].every((k) => can(k * r, S) < V))
  },
  'Compare two cans': (rng) => {
    const r = rng.int(3, 8), S = 6 * PI * r * r, k = rng.pick([-1, 1]), R = r + k, H = (S - 2 * PI * R * R) / (2 * PI * R), A = PI * r * r * 2 * r, B = PI * R * R * H, sw = rng.chance(0.5), T = [[r, 2 * r, A], [R, H, B]], [P, Q] = sw ? [T[1], T[0]] : T, w = sw ? 'Can B' : 'Can A'
    return Qn(<>Two cans use the same amount of metal. Can A has a radius of {nm(P[0])} cm and a height of {nm(P[1], 1)} cm. Can B has a radius of {nm(Q[0])} cm and a height of {nm(Q[1], 1)} cm.</>, ask(rng, 'Which can holds more, and why?', `${w}: its height equals its diameter`, [[`${sw ? 'Can A' : 'Can B'}: it is farther from h = 2r`, 'The best can has h = 2r.'], [`${sw ? 'Can A' : 'Can B'}: ${T[1][0] > r ? 'it is wider' : 'it is taller'}`, 'Find both volumes.'], ['they hold the same: they use the same metal', 'The same surface area doesn’t give the same volume.']]), [[`A: π(${nm(P[0])})²(${nm(P[1], 1)}) ≈ ${nm(P[2], 0)} cm³`], [`B: π(${nm(Q[0])})²(${nm(Q[1], 1)}) ≈ ${nm(Q[2], 0)} cm³`], [w, 'for the same metal, the best can has h = 2r']], A > B)
  },
  'Least metal for a volume': (rng) => {
    const V = 5 * rng.int(20, 300), r = Math.cbrt(V / (2 * PI)), S = 6 * PI * r * r
    return Qn(<>A can must hold {V.toLocaleString('en-CA')} cm³ and use the least metal. The best can has h = 2r.</>, [num(rng, 'Find the best radius.', r, [[Math.sqrt(V / (2 * PI)), 'Take the cube root, not the square root.'], [V / (2 * PI) / 3, 'Take the cube root; don’t divide by 3.'], [Math.cbrt(V / PI), 'V = πr²(2r) = 2πr³: divide by 2π.']], 'cm', 2), num(rng, 'Find the least surface area.', S, [[2 * PI * r * r, 'That is only the two circles.'], [4 * PI * r * r, 'That is only the curved part.'], [S / 2, 'Add the two circles and the curved part.']], 'cm²')], [['V = πr²(2r) = 2πr³', 'put h = 2r into V = πr²h'], [`r³ = {${V}|2π}, so r ≈ ${nm(r, 2)} cm`, 'take the cube root'], [`SA = 6πr² ≈ ${nm(S, 1)} cm²`]], [0.8, 1.2].every((k) => 2 * PI * (k * r) ** 2 + (2 * V) / (k * r) > S))
  },
})

export const measureKinds9 = [pythagoras, composite, prisms, cones, spheres, bestRectangle, bestPrism, bestCylinder]
