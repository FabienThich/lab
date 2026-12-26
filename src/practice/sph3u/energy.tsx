/* oxlint-disable react/only-export-components -- question data file: small render helpers live beside the generators */
import type { ReactNode } from 'react'
import { Frac } from '../../components/ui'
import type { Rng } from '../../lib/rng'
import { checkChoices, type Kind, type Line, type PStep, type Problem } from '../types'
import { sup } from '../fmt'
import { gv, nearby, sf as sf0, sq as sq0, textChoices } from './pfmt'

/* Grade 11 physics (SPH3U), Unit 3: Energy and Society, in the order of the teacher's lessons: work, kinetic and
   gravitational potential energy, conservation of energy, power and efficiency, heat and temperature, specific heat
   capacity and latent heat, radioactive decay and half-life, fission, fusion and E = mc². g = 9.8 N/kg. */

const g = 9.8
/** significant figures; numbers smaller than 0.001 go to scientific notation (3.6 × 10⁻²⁸) */
const sf = (x: number, n = 2): string => {
  const a = Math.abs(x)
  if (a === 0 || a >= 1e-3) return sf0(x, n)
  const e = Math.floor(Math.log10(a))
  let m = Number((a / 10 ** e).toFixed(n - 1)), ee = e
  if (m >= 10) { m /= 10; ee++ }
  return `${x < 0 ? '−' : ''}${m.toFixed(n - 1)} × 10${sup(ee)}`
}
const sq = (x: number, unit: string, n = 2) => (Math.abs(x) >= 1e-3 ? sq0(x, unit, n) : `${sf(x, n)} ${unit}`)
const C = 3.0e8
const prob = (prompt: ReactNode, steps: PStep[], solution: Line[], extra?: () => string | null): Problem => ({
  prompt, steps, solution, check: () => checkChoices(steps) ?? extra?.() ?? null,
})
const showLine = (x: ReactNode) => <div className="math text-lg text-muted">{x}</div>
const half = <Frac n="1" d="2" />
const E = (s: string) => <>E<sub>{s}</sub></>
const J = (x: number, n = 2) => sq(x, 'J', n)
const fill = (rng: Rng, x: number, unit: string, hint: string) => () => [sq(nearby(rng, x), unit), hint] as [string, string]
const cosd = (d: number) => Math.cos((d * Math.PI) / 180)

/* =================== 1. Work =================== */
function work(rng: Rng): Problem {
  const mode = rng.pick(['push', 'lift', 'friction', 'angle', 'zero', 'graph'] as const)
  if (mode === 'push' || mode === 'friction') {
    const F = rng.pick([20, 25, 30, 40, 50, 60, 75, 120]), d = rng.pick([2.0, 3.0, 4.0, 5.0, 6.0, 8.0, 12])
    const W = mode === 'push' ? F * d : -F * d
    const steps: PStep[] = [{ ask: mode === 'push' ? 'The work done' : 'The work done by friction', choices: textChoices(rng, J(W), [
      [J(-W), mode === 'push' ? 'The force and the motion point the same way: the work is positive.' : 'Friction points against the motion (θ = 180°), so its work is negative.'],
      [J(F / d), 'W = FΔd: multiply.'], [J(F + d), 'Multiply the force by the displacement.'],
    ]) }]
    return prob(mode === 'push' ? <>A student pushes a box with {F} N [E] for {gv(d)} m [E]. Find the work done.</> : <>Friction of {F} N acts on a box that slides {gv(d)} m. Find the work done by friction.</>, steps, [
      { math: <>W = FΔd cos θ = ({F})({gv(d)}) cos {mode === 'push' ? '0°' : '180°'} = {J(W)}</>, note: mode === 'push' ? 'force along the motion: positive work' : 'friction removes energy from the box' },
    ])
  }
  if (mode === 'lift') {
    const m = rng.pick([2.0, 5.0, 8.0, 12, 15, 20, 25]), h = rng.pick([0.80, 1.2, 1.5, 2.0, 2.5, 3.0])
    const W = m * g * h
    const steps: PStep[] = [{ ask: 'The work done by the lifter', choices: textChoices(rng, J(W), [[J(m * h), 'The lifting force is the weight, mg: multiply by 9.8.'], [J((m * g) / h), 'W = FΔd: multiply by the height.'], [J(-W), 'The lifting force and the motion are both [up]: positive work.']]) }]
    return prob(<>A {gv(m)} kg box is lifted {gv(h)} m at constant velocity. Find the work done by the lifter.</>, steps, [
      { math: <>F = mg (constant velocity)</>, note: 'the lifting force balances the weight' },
      { math: <>W = mgΔh = ({gv(m)})(9.8)({gv(h)}) = {J(W)}</>, note: '' },
    ])
  }
  if (mode === 'angle') {
    const F = rng.pick([40, 50, 60, 80, 100, 120]), d = rng.pick([5.0, 8.0, 10, 12, 15, 20]), th = rng.pick([20, 25, 30, 35, 40, 50, 60])
    const W = F * d * cosd(th)
    const steps: PStep[] = [{ ask: 'The work done by the rope', choices: textChoices(rng, J(W), [[J(F * d), 'Only the part of the force along the motion does work: multiply by cos θ.'], [J(F * d * Math.sin((th * Math.PI) / 180)), 'Use cos θ: θ is measured from the motion.'], [J(F * cosd(th)), 'Multiply by the distance too.']]) }]
    return prob(<>A child pulls a sled {gv(d)} m across level snow with a rope at {th}° above the horizontal. The tension is {F} N. Find the work done by the rope.</>, steps, [
      { math: <>W = FΔd cos θ = ({F})({gv(d)}) cos {th}° = {J(W)}</>, note: 'θ is the angle between the force and the displacement' },
    ])
  }
  if (mode === 'zero') {
    const m = rng.pick([5.0, 8.0, 10, 12]), d = rng.pick([10, 15, 20, 30])
    const steps: PStep[] = [{ ask: 'The work done by the upward holding force', choices: textChoices(rng, '0 J', [[J(m * g * d), 'The holding force is [up] and the motion is sideways: θ = 90°.'], [J(m * d), 'cos 90° = 0.'], [J(-m * g * d), 'The holding force isn’t against the motion; it is at 90° to it.']]) }]
    return prob(<>A student carries a {gv(m)} kg backpack {d} m across a level hallway at constant velocity. How much work does her upward holding force do on it?</>, steps, [
      { math: <>W = FΔd cos 90° = 0 J</>, note: 'a force at right angles to the motion does no work' },
    ])
  }
  const F0 = rng.pick([20, 30, 40, 50, 60]), a = rng.pick([2.0, 3.0, 4.0, 5.0]), b = rng.pick([2.0, 3.0, 4.0])
  const W = F0 * a + 0.5 * b * F0
  const steps: PStep[] = [{ ask: 'The total work (area under the graph)', choices: textChoices(rng, J(W), [[J(F0 * (a + b)), 'The second part is a triangle: take half of base × height.'], [J(F0 * a), 'Include the triangle where the force drops to zero.'], [J(0.5 * F0 * (a + b)), 'The first part is a rectangle, not a triangle.']]) }]
  return prob(<>A force of {F0} N acts for the first {gv(a)} m, then drops steadily to zero at {gv(a + b)} m. Find the total work.</>, steps, [
    { math: <>W = area under the F–Δd graph</>, note: 'like displacement is the area under a v–t graph' },
    { math: <>W = ({F0})({gv(a)}) + {half}({gv(b)})({F0}) = {J(W)}</>, note: 'a rectangle plus a triangle' },
  ])
}

/* =================== 2. Kinetic and gravitational potential energy =================== */
function kinetic(rng: Rng): Problem {
  const mode = rng.pick(['ek', 'eg', 'speed', 'double', 'ref'] as const)
  if (mode === 'ek') {
    const [what, m, v] = rng.pick([['car', 1200, 25], ['car', 1500, 20], ['baseball', 0.15, 30], ['runner', 70, 8.0], ['cyclist', 80, 12], ['hockey puck', 0.17, 40], ['truck', 9000, 15]] as [string, number, number][])
    const Ek = 0.5 * m * v * v
    const steps: PStep[] = [{ ask: 'The kinetic energy', choices: textChoices(rng, J(Ek), [[J(m * v * v), 'Don’t forget the one half.'], [J(0.5 * m * v), 'Square the speed.'], [J(0.5 * m * v * v * 2 * 2), 'Square only the speed, then take half of m v².']]) }]
    return prob(<>Find the kinetic energy of a {gv(m)} kg {what} moving at {gv(v)} m/s.</>, steps, [
      { math: <>{E('k')} = {half}mv² = {half}({gv(m)})({gv(v)})² = {J(Ek)}</>, note: 'energy is a scalar: no direction' },
    ])
  }
  if (mode === 'eg') {
    const m = rng.pick([1.5, 3.0, 45, 55, 60, 70]), h = rng.pick([2.0, 2.5, 8.0, 12, 15, 25])
    const Eg = m * g * h
    const steps: PStep[] = [{ ask: 'The gravitational potential energy', choices: textChoices(rng, J(Eg), [[J(m * h), 'Multiply by g = 9.8 N/kg too.'], [J(0.5 * m * g * h), 'There is no one half in E_g = mgΔh.'], [J((m * h) / g), 'Multiply by g, don’t divide.']]) }]
    return prob(<>A {gv(m)} kg object is {gv(h)} m above the floor. Find its gravitational potential energy relative to the floor.</>, steps, [
      { math: <>{E('g')} = mgΔh = ({gv(m)})(9.8)({gv(h)}) = {J(Eg)}</>, note: 'measured from the reference level you choose' },
    ])
  }
  if (mode === 'speed') {
    const m = rng.pick([0.50, 2.0, 4.0, 8.0]), v = rng.pick([3.0, 4.0, 5.0, 8.0, 10, 16])
    const Ek = 0.5 * m * v * v
    const steps: PStep[] = [{ ask: 'The speed', choices: textChoices(rng, sq(v, 'm/s'), [[sq(Math.sqrt(Ek / m), 'm/s'), 'Multiply E_k by 2 before dividing by m.'], [sq((2 * Ek) / m, 'm/s'), 'Take the square root at the end.'], [sq(Math.sqrt(2 * Ek * m), 'm/s'), 'Divide by the mass, don’t multiply.']]) }]
    return prob(<>A {gv(m)} kg ball has {gv(Ek, 3)} J of kinetic energy. Find its speed.</>, steps, [
      { math: <>{E('k')} = {half}mv² ⇒ v = √<Par>{<Frac n={<>2{E('k')}</>} d="m" />}</Par></>, note: 'multiply by 2, divide by m, then take the square root' },
      { math: <>v = √<Par>{<Frac n={`2(${gv(Ek, 3)})`} d={gv(m)} />}</Par> = {sq(v, 'm/s')}</>, note: '' },
    ])
  }
  if (mode === 'double') {
    const k = rng.pick([2, 3, 4])
    const word = k === 2 ? 'doubles' : k === 3 ? 'triples' : 'becomes four times as fast'
    const steps: PStep[] = [{ ask: 'The kinetic energy becomes…', choices: textChoices(rng, `${k * k} times as large`, [[`${k} times as large`, 'The speed is squared in E_k.'], [`${2 * k} times as large`, 'Square the factor, don’t double it.'], ['the same', 'E_k depends on the speed.']]) }]
    return prob(<>A car {word === 'becomes four times as fast' ? word : `${word} its speed`}. How does its kinetic energy change?</>, steps, [
      { math: <>{half}m({k}v)² = {k * k} × {half}mv²</>, note: 'because v is squared' },
    ])
  }
  const m = rng.pick([1.5, 2.0, 2.5]), h = rng.pick([2.0, 2.2, 2.4]), t = rng.pick([0.75, 0.80, 0.90])
  const Eg = m * g * (h - t)
  const steps: PStep[] = [{ ask: <>{E('g')} relative to the tabletop</>, choices: textChoices(rng, J(Eg), [[J(m * g * h), 'Measure the height from the tabletop, not the floor.'], [J(m * g * (h + t)), 'Subtract the table height.'], [J(m * g * t), 'Δh is the distance from the tabletop up to the book.']]) }]
  return prob(<>A {gv(m)} kg book sits on a shelf {gv(h)} m above the floor. A table is {gv(t)} m high. Find the book’s gravitational potential energy relative to the tabletop.</>, steps, [
    { math: <>Δh = {gv(h)} − {gv(t)} = {gv(h - t, 3)} m</>, note: 'measured from the reference level' },
    { math: <>{E('g')} = ({gv(m)})(9.8)({gv(h - t, 3)}) = {J(Eg)}</>, note: 'the value depends on the reference level; the change in height energy doesn’t' },
  ])
}

/** brackets for a stacked fraction under a root */
function Par({ children }: { children: ReactNode }) {
  return <span className="inline-flex items-center">(<span className="mx-0.5">{children}</span>)</span>
}

/* =================== 3. Work–energy theorem =================== */
function workEnergy(rng: Rng): Problem {
  const m = rng.pick([1000, 1200, 1500, 1800]), v1 = rng.pick([0, 5.0, 10, 15]), dv = rng.pick([5.0, 10, 15]), d = rng.pick([25, 40, 50, 75, 100])
  const v2 = v1 + dv
  const W = 0.5 * m * (v2 * v2 - v1 * v1), F = W / d
  const steps: PStep[] = [
    { ask: 'Step 1: the net work', choices: textChoices(rng, J(W), [[J(0.5 * m * (v2 - v1) ** 2), 'Square each speed first, then subtract.'], [J(0.5 * m * v2 * v2), 'Subtract the starting kinetic energy.'], [J(m * (v2 * v2 - v1 * v1)), 'Keep the one half.']], fill(rng, W, 'J', 'W_net = ΔE_k.')), show: showLine(<>W<sub>net</sub> = {half}({m})({gv(v2)}² − {gv(v1)}²) = {J(W)}</>) },
    { ask: 'Step 2: the average net force', choices: textChoices(rng, sq(F, 'N'), [[sq(W * d, 'N'), 'F = W over Δd: divide.'], [sq(d / W, 'N'), 'Work on top, distance on the bottom.']], fill(rng, F, 'N', 'F_net = W_net over Δd.')) },
  ]
  return prob(<>A {m} kg car speeds up from {gv(v1)} m/s to {gv(v2)} m/s over {d} m. Find the net work and the average net force.</>, steps, [
    { math: <>W<sub>net</sub> = Δ{E('k')} = {half}mv<sub>2</sub>² − {half}mv<sub>1</sub>² = {J(W)}</>, note: 'the work–energy theorem' },
    { math: <>F<sub>net</sub> = <Frac n={<>W<sub>net</sub></>} d="Δd" /> = <Frac n={sf(W)} d={`${d}`} /> = {sq(F, 'N')}</>, note: 'from W = FΔd' },
  ])
}

/* =================== 4. Conservation of mechanical energy =================== */
function conservation(rng: Rng): Problem {
  const mode = rng.pick(['drop', 'coaster', 'pendulum', 'throw', 'friction'] as const)
  if (mode === 'drop' || mode === 'coaster') {
    const h1 = rng.pick([10, 15, 20, 30, 45, 60]), h2 = mode === 'drop' ? 0 : rng.pick([5, 10, 15, 20].filter((x) => x < h1))
    const v = Math.sqrt(2 * g * (h1 - h2))
    const steps: PStep[] = [{ ask: 'The speed', choices: textChoices(rng, sq(v, 'm/s'), [[sq(2 * g * (h1 - h2), 'm/s'), 'Take the square root.'], [sq(Math.sqrt(g * (h1 - h2)), 'm/s'), 'mgh = (one half)mv², so v² = 2gh: keep the 2.'], [sq(Math.sqrt(2 * g * h1), 'm/s'), mode === 'drop' ? 'Check the arithmetic.' : 'Use the drop in height, h₁ − h₂.']], fill(rng, v, 'm/s', 'v = √(2gΔh).')) }]
    return prob(mode === 'drop' ? <>A ball is dropped from {h1} m. Ignoring air resistance, find its speed just before it hits the ground.</> : <>A roller coaster starts from rest at the top of a {h1} m hill. Ignoring friction, find its speed at a point {h2} m above the ground.</>, steps, [
      { math: <>mgh<sub>1</sub> = {half}mv<sub>2</sub>² + mgh<sub>2</sub></>, note: 'E_k1 + E_g1 = E_k2 + E_g2; it starts at rest' },
      { math: <>v<sub>2</sub> = √(2g(h<sub>1</sub> − h<sub>2</sub>)) = √(2(9.8)({h1 - h2})) = {sq(v, 'm/s')}</>, note: 'the mass cancels' },
    ])
  }
  if (mode === 'pendulum' || mode === 'throw') {
    const v = mode === 'pendulum' ? rng.pick([2.0, 2.5, 3.0, 3.5, 4.0]) : rng.pick([8.0, 10, 12, 15, 18, 20])
    const h = (v * v) / (2 * g)
    const steps: PStep[] = [{ ask: 'The height it rises', choices: textChoices(rng, sq(h, 'm'), [[sq((v * v) / g, 'm'), 'Keep the 2: h = v² over 2g.'], [sq(v / (2 * g), 'm'), 'Square the speed.'], [sq((2 * g) / (v * v), 'm'), 'v² on top, 2g on the bottom.']]) }]
    return prob(mode === 'pendulum' ? <>A pendulum bob moves at {gv(v)} m/s at the bottom of its swing. How high above the bottom does it rise?</> : <>A ball is thrown straight up at {gv(v)} m/s. Ignoring air resistance, find its maximum height.</>, steps, [
      { math: <>{half}mv² = mgh ⇒ h = <Frac n="v²" d="2g" /></>, note: 'all the kinetic energy becomes potential energy at the top' },
      { math: <>h = <Frac n={`${gv(v)}²`} d="2(9.8)" /> = {sq(h, 'm')}</>, note: mode === 'throw' ? 'the same answer as the kinematics of Unit 1' : 'the mass cancels' },
    ])
  }
  const m = rng.pick([25, 30, 35, 40]), h = rng.pick([3.0, 4.0, 5.0]), vmax = Math.sqrt(2 * g * h), v = Math.round(vmax * rng.pick([0.6, 0.7, 0.8]) * 2) / 2
  const Eg = m * g * h, Ek = 0.5 * m * v * v, Q = Eg - Ek
  const steps: PStep[] = [
    { ask: <>Step 1: {E('g')} at the top and {E('k')} at the bottom</>, choices: textChoices(rng, `${J(Eg, 3)} and ${J(Ek, 3)}`, [[`${J(Eg, 3)} and ${J(m * v * v, 3)}`, 'E_k = (one half)mv².'], [`${J(m * h, 3)} and ${J(Ek, 3)}`, 'E_g = mgh: include g.'], [`${J(Ek, 3)} and ${J(Eg, 3)}`, 'The height is at the top; the speed is at the bottom.']]), show: showLine(<>{E('g1')} = {J(Eg, 3)}, {E('k2')} = {J(Ek, 3)}</>) },
    { ask: 'Step 2: the thermal energy', choices: textChoices(rng, J(Q), [[J(Eg + Ek), 'Subtract: thermal energy is the mechanical energy that went missing.'], ['0 J', 'The speed at the bottom is less than without friction.'], [J(Ek), 'That is what’s left as kinetic energy.']]) },
  ]
  return prob(<>A {m} kg child slides from rest down a slide {gv(h)} m tall and reaches {gv(v)} m/s at the bottom. How much energy became thermal energy?</>, steps, [
    { math: <>{E('g1')} = mgh = ({m})(9.8)({gv(h)}) = {J(Eg, 3)}</>, note: '' },
    { math: <>{E('k2')} = {half}({m})({gv(v)})² = {J(Ek, 3)}</>, note: '' },
    { math: <>{E('thermal')} = {sf(Eg, 3)} − {sf(Ek, 3)} = {J(Q)}</>, note: 'total energy is still conserved' },
  ])
}

/* =================== 5. Power =================== */
function power(rng: Rng): Problem {
  const mode = rng.pick(['stairs', 'energy', 'time', 'fv'] as const)
  if (mode === 'stairs') {
    const m = rng.pick([50, 55, 60, 65, 70, 80]), h = rng.pick([3.0, 4.0, 5.0, 6.0]), t = rng.pick([3.0, 4.0, 5.0, 6.0, 8.0])
    const W = m * g * h, P = W / t
    const steps: PStep[] = [
      { ask: 'Step 1: the work done', choices: textChoices(rng, J(W, 3), [[J(m * h, 3), 'W = mgΔh: include g.'], [J(m * g * t, 3), 'Use the height, not the time.']], fill(rng, W, 'J', 'W = mgΔh.')), show: showLine(<>W = ({m})(9.8)({gv(h)}) = {J(W, 3)}</>) },
      { ask: 'Step 2: the power', choices: textChoices(rng, sq(P, 'W'), [[sq(W * t, 'W'), 'P = W over Δt: divide.'], [sq(t / W, 'W'), 'Work on top, time on the bottom.'], [sq((m * h) / t, 'W'), 'Include g in the work.']]) },
    ]
    return prob(<>A {m} kg student climbs {gv(h)} m of stairs in {gv(t)} s. Find her power.</>, steps, [
      { math: <>W = mgΔh = {J(W, 3)}</>, note: '' },
      { math: <>P = <Frac n="W" d="Δt" /> = <Frac n={sf(W, 3)} d={gv(t)} /> = {sq(P, 'W')}</>, note: '1 W = 1 J/s' },
    ])
  }
  if (mode === 'energy' || mode === 'time') {
    const [dev, P] = rng.pick([['kettle', 1500], ['microwave', 800], ['hair dryer', 1200], ['toaster', 900], ['space heater', 1500]] as [string, number][])
    const min = rng.pick([1.5, 2.0, 2.5, 3.0, 4.0, 5.0]), t = min * 60, Eu = P * t
    if (mode === 'energy') {
      const steps: PStep[] = [{ ask: 'The energy used', choices: textChoices(rng, J(Eu), [[J(P * min), 'Change minutes to seconds first.'], [J(P / t), 'ΔE = PΔt: multiply.'], [J(P * min * 3600), 'There are 60 s in a minute.']]) }]
      return prob(<>How much energy does a {P} W {dev} use in {gv(min)} min?</>, steps, [
        { math: <>Δt = {gv(min)} min × <Frac n="60 s" d="1 min" /> = {t} s</>, note: 'seconds give joules' },
        { math: <>ΔE = PΔt = ({P})({t}) = {J(Eu)}</>, note: '' },
      ])
    }
    const steps: PStep[] = [{ ask: 'The time', choices: textChoices(rng, sq(t, 's'), [[sq(Eu * P, 's'), 'Δt = ΔE over P: divide.'], [sq(P / Eu, 's'), 'Energy on top, power on the bottom.'], [sq(min, 's'), 'Check the arithmetic.']]) }]
    return prob(<>How long does a {P} W {dev} take to use {Eu.toLocaleString('en-CA').replace(',', ' ')} J?</>, steps, [
      { math: <>Δt = <Frac n="ΔE" d="P" /> = <Frac n={`${Eu}`} d={`${P}`} /> = {sq(t, 's')}</>, note: `about ${gv(min)} min` },
    ])
  }
  const F = rng.pick([1500, 2000, 2500, 3000]), v = rng.pick([15, 20, 25, 30])
  const P = F * v
  const steps: PStep[] = [{ ask: 'The power output', choices: textChoices(rng, sq(P, 'W'), [[sq(F / v, 'W'), 'P = Fv: multiply.'], [sq(F + v, 'W'), 'Multiply.'], [sq(0.5 * F * v, 'W'), 'There is no one half: P = Fv.']]) }]
  return prob(<>A car’s engine pushes it with {F} N at a constant {v} m/s. Find the engine’s power output.</>, steps, [
    { math: <>P = <Frac n="W" d="Δt" /> = <Frac n="FΔd" d="Δt" /> = Fv</>, note: 'Δd over Δt is the speed' },
    { math: <>P = ({F})({v}) = {sq(P, 'W')}</>, note: '' },
  ])
}

/* =================== 6. Kilowatt-hours and cost =================== */
function kwh(rng: Rng): Problem {
  const [dev, kW] = rng.pick([['space heater', 1.5], ['dryer', 3.0], ['air conditioner', 2.0], ['oven', 2.5], ['TV', 0.12]] as [string, number][])
  const h = rng.pick([2.0, 3.0, 4.0, 5.0, 6.0, 8.0]), price = rng.pick([8, 10, 12, 13, 15, 18])
  const kWh = kW * h, cost = (kWh * price) / 100
  const money = (x: number) => `$${x.toFixed(2)}`
  const steps: PStep[] = [
    { ask: 'Step 1: the energy in kW·h', choices: textChoices(rng, `${gv(kWh, 3)} kW·h`, [[`${gv(kW * 1000 * h, 3)} kW·h`, 'Keep the power in kilowatts.'], [`${gv(kW / h, 3)} kW·h`, 'E = PΔt: multiply.'], [`${gv(kW * h * 60, 3)} kW·h`, 'Keep the time in hours.']]), show: showLine(`E = (${gv(kW)} kW)(${gv(h)} h) = ${gv(kWh, 3)} kW·h`) },
    { ask: 'Step 2: the cost', choices: textChoices(rng, money(cost), [[money(kWh * price), 'The price is in cents: divide by 100 for dollars.'], [money((kW * price) / 100), 'Use the energy, not the power.'], [money((kWh * 3.6e6 * price) / 1e8), 'Use kW·h, not joules.']]) },
  ]
  return prob(<>A {kW >= 1 ? gv(kW) : kW} kW {dev} runs for {gv(h)} h. Electricity costs {price}¢ per kW·h. Find the cost.</>, steps, [
    { math: <>E = PΔt = ({kW} kW)({gv(h)} h) = {gv(kWh, 3)} kW·h</>, note: 'keep hours to get kW·h; 1 kW·h = 3.6 × 10⁶ J' },
    { math: <>cost = ({gv(kWh, 3)} kW·h)(${(price / 100).toFixed(2)} per kW·h) = {money(cost)}</>, note: '' },
  ])
}

/* =================== 7. Efficiency =================== */
function efficiency(rng: Rng): Problem {
  if (rng.chance(0.5)) {
    const m = rng.pick([20, 25, 30, 40, 50]), h = rng.pick([1.0, 1.2, 1.5, 2.0]), Ein = rng.pick([400, 500, 600, 800, 1000, 1200])
    const Eout = m * g * h
    if (Eout >= Ein) return efficiency(rng)
    const eff = (Eout / Ein) * 100
    const steps: PStep[] = [
      { ask: 'Step 1: the useful output energy', choices: textChoices(rng, J(Eout, 3), [[J(m * h, 3), 'E_g = mgΔh: include g.'], [J(Ein, 3), 'That is the input.']], fill(rng, Eout, 'J', 'The useful output is the gain in E_g.')), show: showLine(<>{E('out')} = ({m})(9.8)({gv(h)}) = {J(Eout, 3)}</>) },
      { ask: 'Step 2: the efficiency', choices: textChoices(rng, `${sf(eff)}%`, [[`${sf((Ein / Eout) * 100)}%`, 'Output over input, never input over output.'], [`${sf(100 - eff)}%`, 'That is the percent wasted.'], [`${sf(Eout / Ein, 2)}%`, 'Multiply by 100%.']]) },
    ]
    return prob(<>A motor uses {Ein} J of electrical energy to lift a {m} kg box {gv(h)} m. Find its efficiency.</>, steps, [
      { math: <>{E('out')} = mgΔh = {J(Eout, 3)}</>, note: '' },
      { math: <>efficiency = <Frac n={E('out')} d={E('in')} /> × 100% = <Frac n={sf(Eout, 3)} d={`${Ein}`} /> × 100% = {sf(eff)}%</>, note: 'the rest is wasted, mostly as thermal energy' },
    ])
  }
  const [bulb, Pin, Pout] = rng.pick([['incandescent bulb', 60, 3.0], ['LED', 10, 4.0], ['CFL', 15, 3.0], ['incandescent bulb', 100, 5.0], ['LED', 9.0, 3.6]] as [string, number, number][])
  const eff = (Pout / Pin) * 100
  const steps: PStep[] = [{ ask: 'The efficiency', choices: textChoices(rng, `${sf(eff)}%`, [[`${sf((Pin / Pout) * 100)}%`, 'Output over input: efficiency can’t be over 100%.'], [`${sf(100 - eff)}%`, 'That is the percent wasted.'], [`${sf(Pout / Pin, 2)}%`, 'Multiply by 100%.']]) }]
  return prob(<>A {bulb} uses {gv(Pin)} W and gives off {gv(Pout)} W of light. Find its efficiency.</>, steps, [
    { math: <>efficiency = <Frac n={<>P<sub>out</sub></>} d={<>P<sub>in</sub></>} /> × 100% = <Frac n={gv(Pout)} d={gv(Pin)} /> × 100% = {sf(eff)}%</>, note: 'the wasted energy leaves as heat' },
  ])
}

/* =================== 8. Heat and temperature =================== */
type Q = { q: string; a: string; wrong: [string, string][]; why: string }
const HEATQ: Q[] = [
  { q: 'A pot handle gets hot. Which kind of heat transfer is this?', a: 'conduction', wrong: [['convection', 'Convection needs a moving fluid.'], ['radiation', 'The handle touches the hot pot: particles collide.'], ['insulation', 'Insulation slows heat transfer.']], why: 'particles collide and pass energy along, mainly in solids' },
  { q: 'Hot air rises above a radiator. Which kind of heat transfer is this?', a: 'convection', wrong: [['conduction', 'The warm air itself moves.'], ['radiation', 'Radiation needs no moving particles.'], ['evaporation', 'Nothing changes state.']], why: 'warm fluid expands, becomes less dense and rises' },
  { q: 'The Sun warms your face. Which kind of heat transfer is this?', a: 'radiation', wrong: [['conduction', 'Nothing touches your face from the Sun.'], ['convection', 'Space has no air to carry the energy.'], ['friction', 'No rubbing is involved.']], why: 'electromagnetic waves travel through empty space' },
  { q: 'Which has more thermal energy: a bathtub of water at 40 °C or a cup of water at 100 °C?', a: 'the bathtub', wrong: [['the cup', 'The cup is hotter, but the bathtub has far more particles.'], ['they are equal', 'Thermal energy depends on how many particles there are.'], ['you can’t compare them', 'Compare the total kinetic energy of all the particles.']], why: 'temperature is the average; thermal energy is the total' },
  { q: 'What does temperature measure?', a: 'the average kinetic energy of the particles', wrong: [['the total energy of the particles', 'That is thermal energy.'], ['the heat an object contains', 'Objects contain thermal energy; heat is energy moving.'], ['how much mass an object has', 'Temperature doesn’t depend on mass.']], why: 'kinetic molecular theory' },
  { q: 'A cold spoon is put in hot tea. What happens?', a: 'heat flows from the tea to the spoon until they are the same temperature', wrong: [['cold flows from the spoon to the tea', 'Only thermal energy flows, from hot to cold.'], ['nothing, until the tea is stirred', 'Heat flows whenever temperatures differ.'], ['the spoon gets hotter than the tea', 'They stop at the same temperature: thermal equilibrium.']], why: 'thermal equilibrium' },
  { q: 'Why does the temperature stay flat while ice melts, even though heat is added?', a: 'the energy breaks the bonds between particles instead of speeding them up', wrong: [['the heat is lost to the room', 'The energy goes into melting.'], ['ice can’t absorb heat', 'It absorbs heat to melt.'], ['the thermometer stops working', 'The flat section is real.']], why: 'during a change of state, use Q = mL' },
]
function heat(rng: Rng): Problem {
  if (rng.chance(0.5)) {
    const it = rng.pick(HEATQ)
    return prob(<>{it.q}</>, [{ ask: 'Choose one:', choices: textChoices(rng, it.a, it.wrong) }], [{ math: <>{it.a}</>, note: it.why }])
  }
  const toK = rng.chance(0.5)
  const c = toK ? rng.pick([-196, -80, -40, -18, -10, 0, 15, 22, 25, 37, 60, 100, 150, 250]) : rng.pick([4, 77, 150, 200, 250, 263, 288, 300, 310, 373, 450, 500, 1000]) - 273
  const k = c + 273
  const right = toK ? `${k} K` : `${c} °C`.replace('-', '−')
  const steps: PStep[] = [{ ask: 'Choose one:', choices: textChoices(rng, right, toK ? [[`${c - 273} K`.replace('-', '−'), 'Add 273 to go to kelvin.'], [`${-c + 273} K`.replace('-', '−'), 'T_K = T_C + 273.'], [`${c + 100} K`.replace('-', '−'), 'Add 273.']] : [[`${k + 273} °C`, 'Subtract 273 to go to Celsius.'], [`${273 - k} °C`.replace('-', '−'), 'T_C = T_K − 273.'], [`${k - 100} °C`.replace('-', '−'), 'Subtract 273.']]) }]
  return prob(toK ? <>Convert {`${c}`.replace('-', '−')} °C to kelvin.</> : <>Convert {k} K to degrees Celsius.</>, steps, [
    { math: <>T<sub>K</sub> = T<sub>C</sub> + 273</>, note: '0 K is absolute zero, −273 °C' },
    { math: <>{toK ? `${c} + 273 = ${k} K`.replace('-', '−') : `${k} − 273 = ${c} °C`.replace(/= -/, '= −')}</>, note: '' },
  ])
}

/* =================== 9. Specific heat capacity =================== */
const SUBST: [string, number][] = [['water', 4180], ['aluminum', 900], ['glass', 840], ['iron', 450], ['copper', 385]]
function specificHeat(rng: Rng): Problem {
  const mode = rng.pick(['Q', 'dT', 'which'] as const)
  const [name, c] = rng.pick(SUBST)
  const m = rng.pick([0.20, 0.25, 0.50, 1.0, 2.0]), dT = rng.pick([10, 15, 20, 25, 40, 60])
  const Q = m * c * dT
  if (mode === 'Q') {
    const T1 = rng.pick([10, 15, 20, 25])
    const steps: PStep[] = [{ ask: 'The heat needed', choices: textChoices(rng, J(Q), [[J(m * c * (T1 + dT)), 'Use the CHANGE in temperature, T₂ − T₁.'], [J(m * dT), 'Multiply by the specific heat capacity c.'], [J((c * dT) / m), 'Q = mcΔT: multiply by the mass.']]) }]
    return prob(<>How much heat warms {gv(m)} kg of {name} (c = {c} J/(kg·°C)) from {T1} °C to {T1 + dT} °C?</>, steps, [
      { math: <>Q = mcΔT = ({gv(m)})({c})({T1 + dT} − {T1}) = {J(Q)}</>, note: 'ΔT is the same in °C and K' },
    ])
  }
  if (mode === 'dT') {
    const steps: PStep[] = [{ ask: 'The temperature change', choices: textChoices(rng, `${dT} °C`, [[`${sf(Q / c, 2)} °C`, 'Divide by both m and c.'], [`${sf(Q * m * c, 2)} °C`, 'ΔT = Q over mc: divide.'], [`${sf((m * c) / Q, 2)} °C`, 'Q on top, mc on the bottom.']]) }]
    return prob(<>A {gv(m)} kg block of {name} (c = {c} J/(kg·°C)) absorbs {sf(Q, 3)} J. Find its temperature change.</>, steps, [
      { math: <>ΔT = <Frac n="Q" d="mc" /> = <Frac n={sf(Q, 3)} d={`(${gv(m)})(${c})`} /> = {dT} °C</>, note: '' },
    ])
  }
  const steps: PStep[] = [
    { ask: 'Step 1: the specific heat capacity', choices: textChoices(rng, `${c} J/(kg·°C)`, [[`${sf(Q / m, 3)} J/(kg·°C)`, 'Divide by ΔT too.'], [`${sf(Q * m * dT, 3)} J/(kg·°C)`, 'c = Q over mΔT: divide.'], [`${sf(Q / dT, 3)} J/(kg·°C)`, 'Divide by the mass too.']]), show: showLine(<>c = <Frac n={sf(Q, 3)} d={`(${gv(m)})(${dT})`} /> = {c} J/(kg·°C)</>) },
    { ask: 'Step 2: which substance?', choices: textChoices(rng, name, SUBST.filter(([n]) => n !== name).map(([n, cc]) => [n, `${n[0].toUpperCase() + n.slice(1)} has c = ${cc} J/(kg·°C).`])) },
  ]
  return prob(<>A {gv(m)} kg sample absorbs {sf(Q, 3)} J and warms by {dT} °C. Find its specific heat capacity and identify it from the table: water 4180, aluminum 900, glass 840, iron 450, copper 385 J/(kg·°C).</>, steps, [
    { math: <>c = <Frac n="Q" d="mΔT" /> = {c} J/(kg·°C)</>, note: `that matches ${name}` },
  ])
}

/* =================== 10. Latent heat and mixing =================== */
const LF = 3.34e5, LV = 2.26e6
function latentMix(rng: Rng): Problem {
  const mode = rng.pick(['melt', 'boil', 'steps', 'mix'] as const)
  if (mode === 'melt' || mode === 'boil') {
    const m = rng.pick([0.10, 0.20, 0.25, 0.50, 1.5]), L = mode === 'melt' ? LF : LV
    const Q = m * L
    const steps: PStep[] = [{ ask: 'The energy needed', choices: textChoices(rng, J(Q), [[J(m * (mode === 'melt' ? LV : LF)), mode === 'melt' ? 'Melting uses the latent heat of FUSION.' : 'Boiling uses the latent heat of VAPORIZATION.'], [J(L / m), 'Q = mL: multiply.'], [J(m * 4180 * 100), 'The temperature doesn’t change during a change of state: use Q = mL.']]) }]
    return prob(mode === 'melt' ? <>How much energy melts {gv(m)} kg of ice at 0 °C? (L<sub>f</sub> = 3.34 × 10⁵ J/kg)</> : <>How much energy boils away {gv(m)} kg of water at 100 °C? (L<sub>v</sub> = 2.26 × 10⁶ J/kg)</>, steps, [
      { math: <>Q = mL = ({gv(m)})({mode === 'melt' ? '3.34 × 10⁵' : '2.26 × 10⁶'}) = {J(Q)}</>, note: 'no temperature change during a change of state' },
    ])
  }
  if (mode === 'steps') {
    const m = rng.pick([0.10, 0.20, 0.25, 0.50]), T1 = -rng.pick([5, 10, 15, 20]), T2 = rng.pick([10, 20, 30, 40])
    const q1 = m * 2100 * -T1, q2 = m * LF, q3 = m * 4180 * T2, Q = q1 + q2 + q3
    const steps: PStep[] = [
      { ask: 'Step 1: the three parts', choices: textChoices(rng, `${J(q1, 3)}, ${J(q2, 3)}, ${J(q3, 3)}`, [[`${J(m * 4180 * -T1, 3)}, ${J(q2, 3)}, ${J(q3, 3)}`, 'Warming ICE uses c = 2100.'], [`${J(q1, 3)}, ${J(m * LV, 3)}, ${J(q3, 3)}`, 'Melting uses L_f, not L_v.'], [`${J(q1, 3)}, 0 J, ${J(q3, 3)}`, 'Melting takes energy even though the temperature stays at 0 °C.']]), show: showLine(`${J(q1, 3)} + ${J(q2, 3)} + ${J(q3, 3)}`) },
      { ask: 'Step 2: the total energy', choices: textChoices(rng, J(Q), [[J(q1 + q3), 'Include the melting step.'], [J(m * 4180 * (T2 - T1)), 'You need three steps: warm the ice, melt it, warm the water.']], fill(rng, Q, 'J', 'Add the three parts.')) },
    ]
    return prob(<>How much energy takes {gv(m)} kg of ice at {`${T1}`.replace('-', '−')} °C to water at {T2} °C? (c<sub>ice</sub> = 2100, c<sub>water</sub> = 4180 J/(kg·°C), L<sub>f</sub> = 3.34 × 10⁵ J/kg)</>, steps, [
      { math: <>warm the ice: ({gv(m)})(2100)({-T1}) = {J(q1, 3)}</>, note: '' },
      { math: <>melt it: ({gv(m)})(3.34 × 10⁵) = {J(q2, 3)}</>, note: 'Q = mL' },
      { math: <>warm the water: ({gv(m)})(4180)({T2}) = {J(q3, 3)}</>, note: '' },
      { math: <>total = {J(Q)}</>, note: '' },
    ])
  }
  const [metal, cm] = rng.pick(SUBST.filter(([n]) => n !== 'water'))
  const mm = rng.pick([0.10, 0.20, 0.30]), Th = rng.pick([80, 90, 100]), mw = rng.pick([0.20, 0.25, 0.30, 0.50]), Tc = rng.pick([15, 20, 25])
  const Tf = (mm * cm * Th + mw * 4180 * Tc) / (mm * cm + mw * 4180)
  const steps: PStep[] = [{ ask: 'The final temperature', choices: textChoices(rng, `${sf(Tf, 2)} °C`, [[`${sf((Th + Tc) / 2, 2)} °C`, 'The average works only for equal masses of the same substance.'], [`${sf(Th - (Tf - Tc), 2)} °C`, 'Heat lost by the metal = heat gained by the water.'], [`${sf((mw * 4180 * Th + mm * cm * Tc) / (mm * cm + mw * 4180), 2)} °C`, 'Match each mass and c with its own starting temperature.']]) }]
  return prob(<>A {gv(mm)} kg piece of {metal} (c = {cm} J/(kg·°C)) at {Th} °C is dropped into {gv(mw)} kg of water at {Tc} °C. Find the final temperature.</>, steps, [
    { math: <>Q<sub>lost</sub> = Q<sub>gained</sub></>, note: 'no heat lost to the surroundings' },
    { math: <>({gv(mm)})({cm})({Th} − T<sub>f</sub>) = ({gv(mw)})(4180)(T<sub>f</sub> − {Tc})</>, note: '' },
    { math: <>T<sub>f</sub> = {sf(Tf, 2)} °C</>, note: 'close to the water’s temperature: water’s c is very large' },
  ])
}

/* =================== 11. Nuclear notation and decay =================== */
const NUC: [string, string, number, number][] = [['U', 'uranium', 92, 238], ['U', 'uranium', 92, 235], ['Ra', 'radium', 88, 226], ['Po', 'polonium', 84, 210], ['Th', 'thorium', 90, 232], ['Rn', 'radon', 86, 222], ['C', 'carbon', 6, 14], ['Co', 'cobalt', 27, 60], ['Sr', 'strontium', 38, 90], ['I', 'iodine', 53, 131], ['Cs', 'cesium', 55, 137]]
const SYM: Record<number, string> = { 82: 'Pb', 83: 'Bi', 84: 'Po', 85: 'At', 86: 'Rn', 87: 'Fr', 88: 'Ra', 89: 'Ac', 90: 'Th', 91: 'Pa', 92: 'U', 93: 'Np', 6: 'C', 7: 'N', 5: 'B', 27: 'Co', 28: 'Ni', 26: 'Fe', 38: 'Sr', 39: 'Y', 37: 'Rb', 53: 'I', 54: 'Xe', 52: 'Te', 55: 'Cs', 56: 'Ba' }
function Nuc({ A, Z, s }: { A: number; Z: number; s: string }) {
  return <span className="inline-flex items-center"><span className="inline-flex flex-col text-right text-[0.6em] leading-none"><span>{A}</span><span>{Z}</span></span><span className="ml-0.5">{s}</span></span>
}
function nuclear(rng: Rng): Problem {
  const [s, name, Z, A] = rng.pick(NUC)
  const mode = rng.pick(['count', 'alpha', 'beta'] as const)
  if (mode === 'count') {
    const N = A - Z
    const steps: PStep[] = [{ ask: 'Protons and neutrons', choices: textChoices(rng, `${Z} protons, ${N} neutrons`, [[`${N} protons, ${Z} neutrons`, 'The bottom number (atomic number) is the protons.'], [`${Z} protons, ${A} neutrons`, 'Neutrons = A − Z.'], [`${A} protons, ${N} neutrons`, 'The top number is protons + neutrons.']]) }]
    return prob(<>How many protons and neutrons are in <Nuc A={A} Z={Z} s={s} /> ({name}-{A})?</>, steps, [
      { math: <>protons = Z = {Z}</>, note: 'the atomic number identifies the element' },
      { math: <>neutrons = A − Z = {A} − {Z} = {N}</>, note: '' },
    ])
  }
  const alpha = mode === 'alpha'
  const A2 = alpha ? A - 4 : A, Z2 = alpha ? Z - 2 : Z + 1
  const s2 = SYM[Z2] ?? '?'
  if (s2 === '?') return nuclear(rng)
  const right = `${s2}-${A2} (Z = ${Z2})`
  const steps: PStep[] = [{ ask: 'The new nucleus', choices: textChoices(rng, right, alpha
    ? [[`${SYM[Z + 2] ?? 'X'}-${A + 4} (Z = ${Z + 2})`, 'Alpha decay LOSES a helium nucleus: A drops by 4, Z by 2.'], [`${SYM[Z - 1] ?? 'X'}-${A - 4} (Z = ${Z - 1})`, 'An alpha particle has 2 protons: Z drops by 2.'], [`${SYM[Z - 2] ?? 'X'}-${A - 2} (Z = ${Z - 2})`, 'An alpha particle has 4 nucleons: A drops by 4.']]
    : [[`${SYM[Z - 1] ?? 'X'}-${A} (Z = ${Z - 1})`, 'In beta decay a neutron becomes a proton, so Z goes UP by 1.'], [`${SYM[Z + 1] ?? 'X'}-${A - 1} (Z = ${Z + 1})`, 'An electron has almost no mass: A stays the same.'], [`${s}-${A} (Z = ${Z})`, 'Z changes, so it becomes a new element.']]) }]
  return prob(<><Nuc A={A} Z={Z} s={s} /> undergoes {alpha ? 'alpha' : 'beta'} decay. What nucleus is left?</>, steps, [
    { math: alpha ? <><Nuc A={A} Z={Z} s={s} /> → <Nuc A={A2} Z={Z2} s={s2} /> + <Nuc A={4} Z={2} s="He" /></> : <><Nuc A={A} Z={Z} s={s} /> → <Nuc A={A2} Z={Z2} s={s2} /> + <Nuc A={0} Z={-1} s="e" /></>, note: 'the mass numbers and atomic numbers balance on both sides' },
    { math: <>{alpha ? `${A} = ${A2} + 4, ${Z} = ${Z2} + 2` : `${A} = ${A2} + 0, ${Z} = ${Z2} + (−1)`}</>, note: alpha ? 'alpha: A − 4, Z − 2' : 'beta: A stays, Z + 1' },
  ])
}

/* =================== 12. Half-life =================== */
function halfLife(rng: Rng): Problem {
  const n = rng.int(2, 5)
  const mode = rng.pick(['left', 'time', 'carbon'] as const)
  if (mode === 'carbon') {
    const k = rng.int(1, 4), frac = 2 ** k, t = 5730 * k
    const steps: PStep[] = [{ ask: 'The age', choices: textChoices(rng, `${sf(t, 3)} years`, [[`${sf(5730 * frac, 3)} years`, `${frac === 2 ? 'One half' : `One ${frac === 4 ? 'quarter' : `${frac}th`}`} left means ${k} half-lives, not ${frac}.`], [`${sf(5730 / frac, 3)} years`, 'Multiply the half-life by the number of half-lives.'], [`${sf(5730 * (k + 1), 3)} years`, 'Count the halvings: 1 → one half is one half-life.']]) }]
    return prob(<>Carbon-14 has a half-life of 5730 years. A bone has <Frac n="1" d={`${frac}`} /> of its original carbon-14. About how old is it?</>, steps, [
      { math: <>1 → {Array.from({ length: k }, (_, i) => <span key={i}><Frac n="1" d={`${2 ** (i + 1)}`} />{i < k - 1 ? ' → ' : ''}</span>)}</>, note: `${k} half-li${k === 1 ? 'fe' : 'ves'}` },
      { math: <>{k} × 5730 = {sf(t, 3)} years</>, note: '' },
    ])
  }
  const [iso, th, unit] = rng.pick([['Iodine-131', 8.0, 'days'], ['Cobalt-60', 5.3, 'years'], ['Radon-222', 3.8, 'days'], ['Strontium-90', 29, 'years'], ['A sample', 5.0, 'h']] as [string, number, string][])
  const N0 = rng.pick([80, 160, 200, 320, 400, 640, 1600])
  const left = N0 / 2 ** n, t = th * n
  if (mode === 'left') {
    const steps: PStep[] = [{ ask: 'Amount left', choices: textChoices(rng, `${sf(left, 2)} g`, [[`${sf(N0 / (2 * n), 2)} g`, 'Halve it once for EACH half-life; don’t divide by 2n.'], [`${sf(N0 / 2 ** (n - 1), 2)} g`, `${gv(t)} ${unit} is ${n} half-lives.`], [`${sf(N0 - N0 / 2 ** n, 2)} g`, 'That is the amount that decayed.']]) }]
    return prob(<>{iso} has a half-life of {gv(th)} {unit}. How much of a {N0} g sample is left after {gv(t)} {unit}?</>, steps, [
      { math: <><Frac n={gv(t)} d={gv(th)} /> = {n} half-lives</>, note: '' },
      { math: <>{Array.from({ length: n + 1 }, (_, i) => sf(N0 / 2 ** i, 2)).join(' → ')} g</>, note: 'each half-life halves what is left' },
    ])
  }
  const steps: PStep[] = [{ ask: 'The time taken', choices: textChoices(rng, `${gv(t)} ${unit}`, [[`${gv(th * (n + 1))} ${unit}`, 'Count the arrows, not the numbers.'], [`${gv((th * N0) / left)} ${unit}`, `It halved ${n} times.`], [`${gv(th * (n - 1))} ${unit}`, 'Count every halving.']]) }]
  return prob(<>A sample’s activity drops from {N0} counts/s to {sf(left, 2)} counts/s. Its half-life is {gv(th)} {unit}. How long did this take?</>, steps, [
    { math: <>{Array.from({ length: n + 1 }, (_, i) => sf(N0 / 2 ** i, 2)).join(' → ')}</>, note: `${n} half-lives` },
    { math: <>{n} × {gv(th)} {unit} = {gv(t)} {unit}</>, note: '' },
  ])
}

/* =================== 13. E = mc², fission, fusion and energy sources =================== */
const SOURCES: Q[] = [
  { q: 'What is nuclear fission?', a: 'a large nucleus splitting into smaller ones', wrong: [['two small nuclei joining', 'That is fusion.'], ['an electron leaving an atom', 'That is ionization.'], ['a nucleus giving off an alpha particle', 'That is alpha decay.']], why: 'U-235 absorbs a neutron and splits, releasing 2–3 more neutrons: a chain reaction' },
  { q: 'What powers the Sun?', a: 'nuclear fusion of hydrogen', wrong: [['nuclear fission of uranium', 'Fission splits heavy nuclei; the Sun fuses light ones.'], ['burning hydrogen gas', 'It isn’t combustion.'], ['radioactive decay', 'Decay is too slow.']], why: 'needs extremely high temperature and pressure' },
  { q: 'In a CANDU reactor, what does the heavy water moderator do?', a: 'slows neutrons so they are more likely to cause fission', wrong: [['speeds up the neutrons', 'Slow neutrons are absorbed more easily.'], ['stops all radiation', 'That is the shielding’s job.'], ['makes the uranium fuse', 'CANDU reactors use fission.']], why: 'Pickering, Darlington and Bruce use CANDU reactors' },
  { q: 'Where does the energy in a nuclear reaction come from?', a: 'a small amount of mass is converted (the mass defect)', wrong: [['chemical bonds breaking', 'That is a chemical reaction.'], ['electrons falling to lower shells', 'That gives off light, not nuclear energy.'], ['nowhere: it is created', 'Energy is never created.']], why: 'E = Δmc²' },
  { q: 'Which source makes the largest share of Ontario’s electricity?', a: 'nuclear', wrong: [['coal', 'Ontario phased out coal.'], ['wind', 'Wind is under 10%.'], ['solar', 'Solar is a small share.']], why: 'about half nuclear, about a quarter waterpower' },
  { q: 'Which kind of radiation is stopped by a sheet of paper?', a: 'alpha', wrong: [['beta', 'Beta needs a few mm of aluminum.'], ['gamma', 'Gamma needs thick lead or concrete.'], ['none of them', 'Alpha particles are big and slow.']], why: 'alpha: paper; beta: aluminum; gamma: lead or concrete' },
]
function mc2(rng: Rng): Problem {
  const mode = rng.pick(['E', 'm', 'neutrons', 'bank'] as const)
  if (mode === 'bank') {
    const it = rng.pick(SOURCES)
    return prob(<>{it.q}</>, [{ ask: 'Choose one:', choices: textChoices(rng, it.a, it.wrong) }], [{ math: <>{it.a}</>, note: it.why }])
  }
  if (mode === 'E') {
    const grams = rng.pick([0.50, 1.0, 2.0, 2.5, 5.0]), m = grams / 1000, En = m * C * C
    const steps: PStep[] = [{ ask: 'The energy', choices: textChoices(rng, J(En), [[J(grams * C * C), 'Change grams to kilograms first.'], [J(m * C), 'Square the speed of light.'], [J(m * C * C * 2), 'There is no 2 in E = mc².']]) }]
    return prob(<>How much energy is equivalent to {gv(grams)} g of mass? (c = 3.00 × 10⁸ m/s)</>, steps, [
      { math: <>m = {gv(grams)} g × <Frac n="1 kg" d="1000 g" /> = {sf(m)} kg</>, note: '' },
      { math: <>E = mc² = ({sf(m)})(3.00 × 10⁸)² = {J(En)}</>, note: 'c² = 9.0 × 10¹⁶ m²/s²' },
    ])
  }
  if (mode === 'm') {
    const En = rng.pick([3.2e-11, 4.5e16, 9.0e13, 1.8e14, 2.7e12]), m = En / (C * C)
    const steps: PStep[] = [{ ask: 'The mass', choices: textChoices(rng, sq(m, 'kg'), [[sq(En / C, 'kg'), 'Divide by c², not c.'], [sq(En * C * C, 'kg'), 'm = E over c²: divide.'], [sq((En / (C * C)) * 1000, 'kg'), 'The answer is already in kilograms.']]) }]
    return prob(<>What mass is equivalent to {sf(En)} J? (c = 3.00 × 10⁸ m/s)</>, steps, [
      { math: <>m = <Frac n="E" d="c²" /> = <Frac n={sf(En)} d="(3.00 × 10⁸)²" /> = {sq(m, 'kg')}</>, note: '' },
    ])
  }
  const [x, xs, xz, xa, y, yz, ya] = rng.pick([['Ba', 'barium', 56, 141, 'Kr', 36, 92], ['Xe', 'xenon', 54, 140, 'Sr', 38, 94], ['Ba', 'barium', 56, 144, 'Kr', 36, 89], ['Cs', 'cesium', 55, 137, 'Rb', 37, 96]] as [string, string, number, number, string, number, number][])
  const n = 236 - xa - ya
  const steps: PStep[] = [{ ask: 'Neutrons released', choices: textChoices(rng, `${n}`, [[`${n + 1}`, 'Include the neutron that went in: 235 + 1 = 236 on the left.'], [`${235 - xa - ya}`, 'The left side has 235 + 1 = 236 nucleons.'], [`${n + 2}`, 'Balance the mass numbers.']]) }]
  return prob(<>How many neutrons are released? <Nuc A={235} Z={92} s="U" /> + <Nuc A={1} Z={0} s="n" /> → <Nuc A={xa} Z={xz} s={x} /> + <Nuc A={ya} Z={yz} s={y} /> + ? <Nuc A={1} Z={0} s="n" /> ({xs})</>, steps, [
    { math: <>235 + 1 = {xa} + {ya} + n ⇒ n = {n}</>, note: 'the mass numbers balance' },
    { math: <>92 + 0 = {xz} + {yz} + 0 ✓</>, note: 'so do the atomic numbers' },
  ])
}

export const energyKinds: Kind[] = [
  { id: 'ework', test: 'all', label: 'Work', group: 'Energy', make: work },
  { id: 'ekin', test: 'all', label: 'Kinetic & potential energy', group: 'Energy', make: kinetic },
  { id: 'ewet', test: 'all', label: 'Work–energy theorem', group: 'Energy', make: workEnergy },
  { id: 'econs', test: 'all', label: 'Conservation of energy', group: 'Energy', make: conservation },
  { id: 'epower', test: 'all', label: 'Power', group: 'Energy', make: power },
  { id: 'ekwh', test: 'all', label: 'Kilowatt-hours & cost', group: 'Energy', make: kwh },
  { id: 'eeff', test: 'all', label: 'Efficiency', group: 'Energy', make: efficiency },
  { id: 'eheat', test: 'all', label: 'Heat & temperature', group: 'Energy', make: heat },
  { id: 'eshc', test: 'all', label: 'Specific heat capacity', group: 'Energy', make: specificHeat },
  { id: 'elatent', test: 'all', label: 'Latent heat & mixing', group: 'Energy', make: latentMix },
  { id: 'enuc', test: 'all', label: 'Nuclear notation & decay', group: 'Energy', make: nuclear },
  { id: 'ehalf', test: 'all', label: 'Half-life', group: 'Energy', make: halfLife },
  { id: 'emc2', test: 'all', label: 'E = mc², fission & fusion', group: 'Energy', make: mc2 },
]
