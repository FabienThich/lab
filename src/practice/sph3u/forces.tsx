/* oxlint-disable react/only-export-components -- question data file: small render helpers live beside the generators */
import type { ReactNode } from 'react'
import { Frac } from '../../components/ui'
import type { Rng } from '../../lib/rng'
import { close } from '../fmt'
import { checkChoices, type Kind, type Line, type PStep, type Problem } from '../types'
import { EW, UD, gv, nearby, sf, sq, textChoices, vq, type Axis } from './pfmt'

/* Grade 11 physics (SPH3U), Unit 2: Forces, in the order of the teacher's lessons: free-body diagrams and net force,
   Newton's first law (equilibrium), the second law, weight and normal force (apparent weight), friction, the third
   law, connected objects and tension, pulleys and Atwood machines, and forces with motion. g = 9.8 N/kg. */

const g = 9.8
const prob = (prompt: ReactNode, steps: PStep[], solution: Line[], extra?: () => string | null, visual?: Problem['visual']): Problem => ({
  prompt, steps, solution, visual, check: () => checkChoices(steps) ?? extra?.() ?? null,
})
const showLine = (x: ReactNode) => <div className="math text-lg text-muted">{x}</div>
/** F with a subscript: F<sub>net</sub>, F<sub>N</sub> … */
const F = (s: string) => <>F<sub>{s}</sub></>
const MU = (s: 'k' | 's') => <>μ<sub>{s}</sub></>
const RIGHT: Axis = { pos: 'right', neg: 'left' }

/* ---------- a free-body diagram: a box with arrows from its centre, lengths roughly to scale ---------- */
type Arrow = { sym: string; dir: 'up' | 'down' | 'left' | 'right'; mag: number; label?: string }
function FBD({ arrows }: { arrows: Arrow[] }) {
  const big = Math.max(...arrows.map((a) => a.mag), 1)
  const len = (m: number) => 26 + 56 * (m / big)
  const cx = 150, cy = 110
  const V: Record<Arrow['dir'], [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }
  return (
    <svg viewBox="-40 -14 380 248" className="mx-auto w-full max-w-sm">
      <rect x={cx - 24} y={cy - 24} width={48} height={48} rx={4} fill="var(--color-panel-2)" stroke="var(--color-muted)" strokeWidth={1.5} />
      {arrows.map((a) => {
        const [dx, dy] = V[a.dir]
        const L = len(a.mag)
        const x2 = cx + dx * L, y2 = cy + dy * L
        const tx = cx + dx * (L + 14), ty = cy + dy * (L + 14) + (dy === 0 ? -6 : dy > 0 ? 10 : 0)
        return (
          <g key={a.sym + a.dir}>
            <line x1={cx} y1={cy} x2={x2 - dx * 8} y2={y2 - dy * 8} stroke="var(--color-side-a)" strokeWidth={3} />
            <path d={`M${x2},${y2} l${-dx * 10 - dy * 6},${-dy * 10 - dx * 6} l${dy * 12},${dx * 12} z`} fill="var(--color-side-a)" />
            <text x={tx} y={ty} textAnchor={dx > 0 ? 'start' : dx < 0 ? 'end' : 'middle'} fontSize={13} fontWeight={500} fill="var(--color-ink)">
              F<tspan fontSize={9} dy={3}>{a.sym}</tspan><tspan dy={-3}>{a.label ? ` = ${a.label}` : ''}</tspan>
            </text>
          </g>
        )
      })}
      <circle cx={cx} cy={cy} r={3.5} fill="var(--color-ink)" />
    </svg>
  )
}

/* =================== 1. Free-body diagrams and net force =================== */
function netForce(rng: Rng): Problem {
  const W = rng.pick([150, 200, 250, 300, 400, 500, 600])
  const pull = rng.pick(['a', 'T'] as const)
  const P = rng.pick([40, 60, 75, 90, 120, 150, 180])
  const balanced = rng.chance(0.3)
  const fr = balanced ? P : rng.pick([15, 20, 30, 45, 50].filter((x) => x < P))
  const obj = pull === 'a' ? rng.pick(['box', 'crate', 'fridge']) : rng.pick(['sled', 'wagon', 'toboggan'])
  const net = P - fr
  const motion = balanced ? 'balanced: at rest or moving at constant velocity' : 'unbalanced: it accelerates [E]'
  const arrows: Arrow[] = [
    { sym: 'N', dir: 'up', mag: W, label: `${W} N` },
    { sym: 'g', dir: 'down', mag: W, label: `${W} N` },
    { sym: pull, dir: 'right', mag: P, label: `${P} N` },
    { sym: 'f', dir: 'left', mag: fr, label: `${fr} N` },
  ]
  const steps: PStep[] = [
    {
      ask: 'Step 1: the net vertical force',
      choices: textChoices(rng, '0 N', [[vq(2 * W, 'N', UD), 'The normal force points up and gravity points down: give them opposite signs.'], [vq(W, 'N', UD), 'Add the vertical forces with signs: up is positive.'], [vq(-W, 'N', UD), 'The normal force balances gravity on a level surface.']]),
      show: showLine(<>{F('N')} + {F('g')} = (+{W} N) + (−{W} N) = 0 N</>),
    },
    {
      ask: 'Step 2: the net force',
      choices: textChoices(rng, net === 0 ? '0 N' : vq(net, 'N', EW, 2), [
        [vq(P + fr, 'N', EW), 'Friction points the other way: subtract it.'],
        [vq(P, 'N', EW), 'Use the net force: include friction.'],
        [vq(-net || -P, 'N', EW), 'The bigger horizontal force points [E].'],
        [vq(W + net, 'N', EW), 'The vertical forces cancel; only the horizontal ones are left.'],
      ]),
    },
    {
      ask: 'Step 3: what are the forces doing?',
      choices: textChoices(rng, motion, [
        [balanced ? 'unbalanced: it accelerates [E]' : 'balanced: at rest or moving at constant velocity', balanced ? 'The net force is 0 N, so the forces are balanced.' : 'The net force isn’t 0, so the forces are unbalanced.'],
        ['it must be at rest', 'Balanced forces can also mean constant velocity.'],
        ['it slows down to a stop', 'Only a net force against the motion slows it down.'],
      ]),
    },
  ]
  return prob(
    <>The free-body diagram shows the forces on a {obj}. Let [E] (right) and [up] be positive. Find the net force and say what the forces are doing.</>,
    steps,
    [
      { math: <>vertical: {F('N')} + {F('g')} = (+{W} N) + (−{W} N) = 0 N</>, note: 'the vertical forces cancel' },
      { math: <>horizontal: {F(pull)} + {F('f')} = (+{P} N) + (−{fr} N) = {net} N</>, note: 'add with signs, like displacements' },
      { math: <>{F('net')} = {net === 0 ? '0 N' : vq(net, 'N', EW)}</>, note: balanced ? 'balanced forces: at rest or constant velocity (first law)' : 'unbalanced forces: it accelerates in the direction of the net force' },
    ],
    undefined,
    () => <FBD arrows={arrows} />,
  )
}

/* =================== 2. Newton's first law: equilibrium =================== */
function equilibrium(rng: Rng): Problem {
  const mode = rng.pick(['plane', 'crate', 'elevator', 'rope'] as const)
  if (mode === 'plane') {
    const thrust = rng.pick([2.4, 3.0, 3.6, 4.2, 5.5]) * 1e4, W = rng.pick([4.5, 5.0, 6.5, 7.2, 8.0]) * 1e5
    const steps: PStep[] = [
      { ask: 'Step 1: the air resistance', choices: textChoices(rng, vq(-thrust, 'N', EW), [[vq(thrust, 'N', EW), 'Air resistance opposes the motion: it points [W].'], ['0 N', 'Constant velocity means the forces balance, not that there is no air resistance.'], [vq(-W, 'N', EW), 'Horizontal forces balance horizontal forces.']]), show: showLine(<>{F('thrust')} − {F('air')} = 0 ⇒ {F('air')} = {sf(thrust)} N</>) },
      { ask: 'Step 2: the lift', choices: textChoices(rng, vq(W, 'N', UD), [[vq(W * 9.8, 'N', UD), 'The weight is already in newtons.'], [vq(thrust, 'N', UD), 'Lift balances the weight, not the thrust.'], [vq(-W, 'N', UD), 'Lift points [up].']]) },
    ]
    return prob(
      <>A plane flies at constant velocity [E]. Its engines produce a thrust of {sf(thrust)} N [E], and its weight is {sf(W)} N. Find the air resistance and the lift.</>,
      steps,
      [
        { math: <>constant velocity ⇒ {F('net')} = 0 along each axis</>, note: 'Newton’s first law: dynamic equilibrium' },
        { math: <>{F('thrust')} − {F('air')} = 0 ⇒ {F('air')} = {vq(-thrust, 'N', EW)}</>, note: 'horizontal' },
        { math: <>{F('lift')} − {F('g')} = 0 ⇒ {F('lift')} = {vq(W, 'N', UD)}</>, note: 'vertical' },
      ],
    )
  }
  if (mode === 'crate') {
    const P = rng.pick([45, 60, 75, 85, 90, 100, 110, 120, 140, 150, 180, 200, 250])
    const steps: PStep[] = [{ ask: 'The friction force on the crate', choices: textChoices(rng, vq(-P, 'N', EW), [[vq(P, 'N', EW), 'Friction opposes the push: it points [W].'], ['0 N', 'The crate isn’t moving, so friction balances the push.'], [vq(-P * 9.8, 'N', EW), 'The forces balance: friction equals the push in size.']]) }]
    return prob(
      <>A worker pushes a heavy crate with {P} N [E], but it doesn’t move. Find the friction force on the crate.</>,
      steps,
      [
        { math: <>at rest ⇒ {F('net')} = 0</>, note: 'static equilibrium' },
        { math: <>{F('a')} − {F('f')} = 0 ⇒ {F('f')} = {P} N, so {F('f')} = {vq(-P, 'N', EW)}</>, note: 'friction points opposite to the attempted motion' },
      ],
    )
  }
  if (mode === 'elevator') {
    const m = rng.pick([500, 600, 650, 750, 800, 900, 950, 1100, 1200, 1400]), dir = rng.pick(['rises', 'goes down'])
    const T = m * g
    const steps: PStep[] = [
      { ask: 'Step 1: the elevator’s weight', choices: textChoices(rng, sq(T, 'N'), [[sq(m, 'N'), 'Weight = mg: multiply the mass by 9.8 N/kg.'], [sq(m / g, 'N'), 'Multiply by g, don’t divide.']], () => [sq(nearby(rng, T), 'N'), 'F_g = mg.']), show: showLine(<>{F('g')} = mg = ({m})(9.8) = {sq(T, 'N')}</>) },
      { ask: 'Step 2: the tension in the cable', choices: textChoices(rng, vq(T, 'N', UD), [[vq(T * 1.2, 'N', UD), 'At constant velocity the tension equals the weight, whichever way it moves.'], [vq(dir === 'rises' ? T * 1.1 : T * 0.9, 'N', UD), 'Constant velocity: no acceleration, so the forces balance.'], [vq(-T, 'N', UD), 'Tension pulls [up] on the elevator.']]) },
    ]
    return prob(
      <>A {m} kg elevator {dir} at a constant velocity. Find the tension in its cable.</>,
      steps,
      [
        { math: <>{F('g')} = mg = ({m} kg)(9.8 N/kg) = {sq(T, 'N')}</>, note: '' },
        { math: <>{F('T')} − {F('g')} = 0 ⇒ {F('T')} = {vq(T, 'N', UD)}</>, note: 'constant velocity, up or down: the forces balance' },
      ],
    )
  }
  const P = rng.pick([35, 48, 64, 90, 110]), m = rng.pick([15, 20, 25, 30])
  const mu = P / (m * g)
  const steps: PStep[] = [
    { ask: 'Step 1: the kinetic friction', choices: textChoices(rng, vq(-P, 'N', RIGHT), [[vq(P, 'N', RIGHT), 'Friction opposes the motion.'], ['0 N', 'Constant velocity means balanced, so friction equals the tension.'], [vq(-m * g, 'N', RIGHT), 'Friction balances the rope, not the weight.']]), show: showLine(<>{F('T')} − {F('f')} = 0 ⇒ {F('f')} = {P} N</>) },
    { ask: <>Step 2: the coefficient of kinetic friction {MU('k')}</>, choices: textChoices(rng, sf(mu, 2), [[sf(P / m, 2), <>Divide by the normal force, F<sub>N</sub> = mg, not the mass.</>], [sf((m * g) / P, 2), <>{MU('k')} is friction over the normal force.</>], [sf(mu * g, 2), 'Divide by mg once.']]) },
  ]
  return prob(
    <>A {m} kg box is pulled to the right across the floor at constant velocity by a horizontal rope with a tension of {P} N. Find the friction force and {MU('k')}.</>,
    steps,
    [
      { math: <>constant velocity ⇒ {F('f')} = {F('T')} = {P} N [left]</>, note: 'first law' },
      { math: <>{F('N')} = mg = ({m})(9.8) = {sq(m * g, 'N')}</>, note: 'level floor, no other vertical forces' },
      { math: <>{MU('k')} = <Frac n={F('f')} d={F('N')} /> = <Frac n={`${P}`} d={sf(m * g, 3)} /> = {sf(mu, 2)}</>, note: 'no units: a ratio of two forces' },
    ],
  )
}

/* =================== 3. Newton's second law =================== */
function secondLaw(rng: Rng): Problem {
  const ax = rng.pick([EW, { pos: 'N', neg: 'S' }])
  const mode = rng.pick(['a', 'F', 'm', 'g'] as const)
  const m = mode === 'g' ? rng.pick([250, 400, 500, 750, 800]) / 1000 : rng.pick([2.0, 4.0, 5.0, 6.0, 8.0, 12, 25, 50, 1200, 1500])
  const a = rng.pick([0.50, 1.5, 2.0, 2.5, 3.0, 4.0, 5.0])
  const Fn = m * a
  const kg = (x: number) => (mode === 'g' ? `${x * 1000} g` : `${gv(x)} kg`)
  if (mode === 'a' || mode === 'g') {
    const steps: PStep[] = []
    if (mode === 'g') steps.push({ ask: 'Step 1: the mass in kilograms', choices: textChoices(rng, `${sf(m, 2)} kg`, [[`${m * 1000} kg`, 'Divide by 1000: there are 1000 g in a kilogram.'], [`${sf(m * 10, 2)} kg`, '1 kg = 1000 g.'], [`${sf(m / 10, 2)} kg`, '1 kg = 1000 g.']]), show: showLine(`${m * 1000} g = ${sf(m, 2)} kg`) })
    steps.push({ ask: `Step ${steps.length + 1}: the acceleration`, choices: textChoices(rng, vq(a, 'm/s²', ax), [[vq(Fn * m, 'm/s²', ax), 'Divide the net force by the mass.'], [vq(m / Fn, 'm/s²', ax), 'Net force on top, mass on the bottom.'], [vq(mode === 'g' ? Fn / (m * 1000) : -a, 'm/s²', ax), mode === 'g' ? 'Change grams to kilograms first.' : 'The acceleration points the same way as the net force.']]) })
    return prob(
      <>A net force of {sf(Fn, 2)} N [{ax.pos}] acts on a {kg(m)} object. Find its acceleration.</>,
      steps,
      [{ math: <>a = <Frac n={F('net')} d="m" /> = <Frac n={`${sf(Fn, 2)} N`} d={`${sf(m, 2)} kg`} /> = {vq(a, 'm/s²', ax)}</>, note: 'same direction as the net force; 1 N = 1 kg·m/s²' }],
    )
  }
  if (mode === 'F') {
    const steps: PStep[] = [{ ask: 'The net force', choices: textChoices(rng, vq(Fn, 'N', ax), [[vq(m / a, 'N', ax), 'F_net = ma: multiply.'], [vq(m * g, 'N', ax), 'Use the acceleration, not g.'], [vq(m + a, 'N', ax), 'Multiply, don’t add.']]) }]
    return prob(<>A {gv(m)} kg object accelerates at {gv(a)} m/s² [{ax.pos}]. Find the net force on it.</>, steps, [{ math: <>{F('net')} = ma = ({gv(m)} kg)({gv(a)} m/s²) = {vq(Fn, 'N', ax)}</>, note: 'Newton’s second law' }])
  }
  const steps: PStep[] = [{ ask: 'The mass', choices: textChoices(rng, sq(m, 'kg'), [[sq(Fn * a, 'kg'), 'Divide the net force by the acceleration.'], [sq(a / Fn, 'kg'), 'Force on top, acceleration on the bottom.'], [sq(Fn / g, 'kg'), 'Use the acceleration given, not g.']]) }]
  return prob(<>A net force of {sf(Fn, 2)} N gives an object an acceleration of {gv(a)} m/s². Find its mass.</>, steps, [{ math: <>m = <Frac n={F('net')} d="a" /> = <Frac n={`${sf(Fn, 2)} N`} d={`${gv(a)} m/s²`} /> = {sq(m, 'kg')}</>, note: 'rearrange F_net = ma' }])
}

/* =================== 4. Several forces, one unknown =================== */
function manyForces(rng: Rng): Problem {
  const mode = rng.pick(['push', 'engine', 'rocket', 'brake'] as const)
  if (mode === 'push') {
    const m = rng.pick([10, 15, 20, 25, 30, 40]), Fa = rng.pick([80, 100, 120, 150, 200]), Ff = rng.pick([20, 30, 45, 50, 60].filter((x) => x < Fa))
    const net = Fa - Ff, a = net / m
    const steps: PStep[] = [
      { ask: 'Step 1: the net force', choices: textChoices(rng, vq(net, 'N', EW), [[vq(Fa + Ff, 'N', EW), 'Friction points the other way: subtract.'], [vq(Fa, 'N', EW), 'Use the net force, not just the biggest force.'], [vq(-net, 'N', EW), 'The push is bigger, so the net force points [E].']]), show: showLine(<>{F('net')} = (+{Fa}) + (−{Ff}) = +{net} N</>) },
      { ask: 'Step 2: the acceleration', choices: textChoices(rng, vq(a, 'm/s²', EW), [[vq(Fa / m, 'm/s²', EW), 'Divide the net force, not the push, by the mass.'], [vq(net * m, 'm/s²', EW), 'Divide the net force by the mass.'], [vq((Fa + Ff) / m, 'm/s²', EW), 'Subtract friction.']]) },
    ]
    return prob(<>A {m} kg crate is pushed with {Fa} N [E] while friction acts with {Ff} N [W]. Find its acceleration.</>, steps, [
      { math: <>{F('net')} = (+{Fa} N) + (−{Ff} N) = +{net} N</>, note: 'east positive' },
      { math: <>a = <Frac n={F('net')} d="m" /> = <Frac n={`${net} N`} d={`${m} kg`} /> = {vq(a, 'm/s²', EW)}</>, note: '' },
    ])
  }
  if (mode === 'engine') {
    const m = rng.pick([900, 1200, 1500, 1800]), a = rng.pick([1.5, 2.0, 2.5, 3.0]), R = rng.pick([400, 600, 750, 900])
    const Fe = m * a + R
    const steps: PStep[] = [
      { ask: 'Step 1: the net force needed', choices: textChoices(rng, vq(m * a, 'N', EW), [[vq(m / a, 'N', EW), 'F_net = ma: multiply.'], [vq(m * g, 'N', EW), 'Use the acceleration, not g.']], () => [vq(nearby(rng, m * a), 'N', EW), 'F_net = ma.']), show: showLine(<>{F('net')} = ma = ({m})({gv(a)}) = {sq(m * a, 'N')}</>) },
      { ask: 'Step 2: the engine’s forward force', choices: textChoices(rng, vq(Fe, 'N', EW), [[vq(m * a - R, 'N', EW), 'The engine must beat the resistance too: add it.'], [vq(m * a, 'N', EW), 'That is the net force. The engine also has to overcome the resistance.'], [vq(R, 'N', EW), 'F_engine − F_resist = ma.']]) },
    ]
    return prob(<>A {m} kg car accelerates at {gv(a)} m/s² [E]. Air resistance and friction together are {R} N [W]. Find the forward force from the engine.</>, steps, [
      { math: <>{F('engine')} − {F('resist')} = ma</>, note: 'east positive' },
      { math: <>{F('engine')} = ma + {F('resist')} = ({m})({gv(a)}) + {R} = {vq(Fe, 'N', EW)}</>, note: '' },
    ])
  }
  if (mode === 'rocket') {
    const m = rng.pick([2.0, 3.0, 4.0, 5.0]) * 1e3, thrust = rng.pick([1.5, 2.0, 2.5]) * m * g
    const W = m * g, a = (thrust - W) / m
    const steps: PStep[] = [
      { ask: 'Step 1: the rocket’s weight', choices: textChoices(rng, sq(W, 'N'), [[sq(m, 'N'), 'Weight = mg.'], [sq(m / g, 'N'), 'Multiply by g.']], () => [sq(nearby(rng, W), 'N'), 'F_g = mg.']), show: showLine(<>{F('g')} = ({sf(m)})(9.8) = {sq(W, 'N')}</>) },
      { ask: 'Step 2: the acceleration', choices: textChoices(rng, vq(a, 'm/s²', UD), [[vq(thrust / m, 'm/s²', UD), 'Subtract the weight first: the net force is thrust − weight.'], [vq((thrust + W) / m, 'm/s²', UD), 'Weight points down: subtract it.'], [vq(a - g, 'm/s²', UD), 'Net force over mass already gives the acceleration.']]) },
    ]
    return prob(<>A {sf(m)} kg rocket’s engines provide {sf(thrust)} N of thrust [up]. Find its acceleration.</>, steps, [
      { math: <>{F('g')} = mg = {sq(W, 'N')}</>, note: '' },
      { math: <>a = <Frac n={<>{F('thrust')} − {F('g')}</>} d="m" /> = <Frac n={`${sf(thrust)} − ${sf(W, 3)}`} d={sf(m)} /> = {vq(a, 'm/s²', UD)}</>, note: 'up positive' },
    ])
  }
  const m = rng.pick([1200, 1400, 1600]), Fb = rng.pick([4.8, 6.0, 7.2, 8.4]) * 1e3
  const a = -Fb / m
  const steps: PStep[] = [{ ask: 'The acceleration', choices: textChoices(rng, vq(a, 'm/s²', EW), [[vq(-a, 'm/s²', EW), 'The braking force points [W], so the acceleration does too, even though the car moves [E].'], [vq(Fb * m, 'm/s²', EW), 'Divide the net force by the mass.'], [vq(a / g, 'm/s²', EW), 'Divide by the mass only.']]) }]
  return prob(<>A {m} kg car moving [E] brakes. The only horizontal force is a braking force of {sf(Fb)} N [W]. Find its acceleration.</>, steps, [
    { math: <>a = <Frac n={F('net')} d="m" /> = <Frac n={`−${sf(Fb)} N`} d={`${m} kg`} /> = {vq(a, 'm/s²', EW)}</>, note: 'the acceleration points the way of the net force, not the way of the motion' },
  ])
}

/* =================== 5. Weight and normal force =================== */
const PLANETS: [string, number][] = [['the Moon', 1.6], ['Mars', 3.7]]
function weightNormal(rng: Rng): Problem {
  const mode = rng.pick(['planet', 'mass', 'pull', 'push'] as const)
  if (mode === 'planet') {
    const m = rng.pick([42, 45, 48, 52, 55, 58, 60, 63, 65, 68, 70, 75, 80, 85]), [pl, gp] = rng.pick(PLANETS)
    const steps: PStep[] = [
      { ask: 'Step 1: the weight on Earth', choices: textChoices(rng, sq(m * g, 'N'), [[sq(m, 'N'), 'Weight is a force: F_g = mg, in newtons.'], [sq(m / g, 'N'), 'Multiply by g.'], [sq(m * gp, 'N'), 'On Earth, g = 9.8 N/kg.']]), show: showLine(<>{F('g')} = ({m})(9.8) = {sq(m * g, 'N')}</>) },
      { ask: <>Step 2: the weight and the mass on {pl}</>, choices: textChoices(rng, `${sq(m * gp, 'N')}, ${m} kg`, [[`${sq(m * gp, 'N')}, ${sf((m * gp) / g, 2)} kg`, 'Mass is the amount of matter: it is the same everywhere.'], [`${sq(m * g, 'N')}, ${m} kg`, `Use g = ${gp} N/kg on ${pl}.`], [`${sq(m * g, 'N')}, ${sf((m * gp) / g, 2)} kg`, 'Weight changes with g; mass doesn’t.']]) },
    ]
    return prob(<>Find the weight of a {m} kg student on Earth, then her weight and her mass on {pl} (g = {gp} N/kg).</>, steps, [
      { math: <>Earth: {F('g')} = mg = ({m} kg)(9.8 N/kg) = {sq(m * g, 'N')}</>, note: '' },
      { math: <>{pl}: {F('g')} = ({m} kg)({gp} N/kg) = {sq(m * gp, 'N')}</>, note: 'weight depends on where you are' },
      { math: <>mass = {m} kg in both places</>, note: 'mass doesn’t change' },
    ])
  }
  if (mode === 'mass') {
    const m = rng.pick([2.5, 4.0, 5.0, 6.5, 8.0, 12, 15, 18, 20, 25, 32, 45]), W = m * g
    const steps: PStep[] = [{ ask: 'The mass', choices: textChoices(rng, sq(m, 'kg'), [[sq(W * g, 'kg'), 'Divide the weight by g.'], [sq(W, 'kg'), 'Weight in newtons isn’t mass in kilograms: divide by 9.8.'], [sq(g / W, 'kg'), 'Weight on top, g on the bottom.']]) }]
    return prob(<>An object weighs {sf(W, 3)} N on Earth. Find its mass.</>, steps, [{ math: <>m = <Frac n={F('g')} d="g" /> = <Frac n={`${sf(W, 3)} N`} d="9.8 N/kg" /> = {sq(m, 'kg')}</>, note: '' }])
  }
  const m = rng.pick([6.0, 8.0, 10, 12, 15, 18, 20, 25]), W = m * g
  const P = rng.pick([15, 20, 25, 30, 40, 50].filter((x) => x < W))
  const up = mode === 'pull'
  const N = up ? W - P : W + P
  const steps: PStep[] = [
    { ask: 'Step 1: the weight', choices: textChoices(rng, sq(W, 'N'), [[sq(m, 'N'), 'F_g = mg.'], [sq(W + P, 'N'), 'The weight is mg; the extra force comes next.']], () => [sq(nearby(rng, W), 'N'), 'F_g = mg.']), show: showLine(<>{F('g')} = ({gv(m)})(9.8) = {sf(W, 3)} N</>) },
    { ask: 'Step 2: the normal force', choices: textChoices(rng, vq(N, 'N', UD), [[vq(W, 'N', UD), 'The normal force equals mg only when nothing else pushes or pulls vertically.'], [vq(up ? W + P : W - P, 'N', UD), up ? 'Pulling up takes some of the load off the floor.' : 'Pushing down makes the floor push back harder.'], [vq(P, 'N', UD), 'Add up all the vertical forces on the FBD.']]) },
  ]
  return prob(<>A {gv(m)} kg box rests on the floor. {up ? `A rope pulls straight up on it with ${P} N.` : `A hand pushes straight down on it with ${P} N.`} Find the normal force.</>, steps, [
    { math: <>{F('g')} = mg = {sf(W, 3)} N</>, note: '' },
    { math: <>{up ? <>{F('N')} + {F('T')} − {F('g')} = 0</> : <>{F('N')} − {F('g')} − {F('a')} = 0</>}</>, note: 'at rest: the vertical forces balance' },
    { math: <>{F('N')} = {sf(W, 3)} {up ? '−' : '+'} {P} = {vq(N, 'N', UD)}</>, note: up ? 'less than the weight' : 'more than the weight' },
  ])
}

/* =================== 6. Apparent weight in an elevator =================== */
function elevator(rng: Rng): Problem {
  const m = rng.pick([45, 48, 50, 52, 55, 58, 60, 62, 65, 68, 70, 72, 75, 80])
  const mode = rng.pick(['up', 'up', 'down', 'down', 'const', 'fall'] as const)
  const a = mode === 'up' ? rng.pick([0.5, 1.0, 1.5, 2.0, 2.5, 3.0]) : mode === 'down' ? -rng.pick([0.5, 1.0, 1.5, 2.0, 2.5, 3.0]) : mode === 'fall' ? -g : 0
  const N = m * (g + a)
  const desc = mode === 'up' ? `accelerates up at ${gv(a)} m/s²` : mode === 'down' ? `accelerates down at ${gv(-a)} m/s²` : mode === 'const' ? 'moves down at a constant velocity' : 'is in free fall (the cable snaps)'
  const feel = mode === 'up' ? 'heavier' : mode === 'down' ? 'lighter' : mode === 'const' ? 'her true weight' : 'weightless'
  const steps: PStep[] = [
    { ask: 'Step 1: the scale reading', choices: textChoices(rng, N === 0 ? '0 N' : sq(N, 'N'), [[sq(m * g, 'N'), mode === 'const' ? 'Check the arithmetic.' : 'The scale reads mg only when a = 0.'], [sq(m * (g - a) || m * 2 * g, 'N'), 'Up is positive: F_N = m(g + a), with a negative when it accelerates down.'], [sq(m * Math.abs(a) || m, 'N'), 'F_N − mg = ma, so F_N = m(g + a).']], () => [sq(m * (g + rng.pick([1, 2, -1, -2])), 'N'), 'F_N = m(g + a), with up positive.']) },
    { ask: 'Step 2: how does she feel?', choices: textChoices(rng, feel, [['heavier', 'Accelerating up makes the floor push harder.'], ['lighter', 'Accelerating down makes the floor push less.'], ['her true weight', 'Only zero acceleration gives the true weight.'], ['weightless', 'Only free fall makes the scale read 0.']]) },
  ]
  return prob(<>A {m} kg student stands on a scale in an elevator that {desc}. Find the scale reading and how she feels.</>, steps, [
    { math: <>{F('N')} − mg = ma ⇒ {F('N')} = m(g + a)</>, note: 'up positive; the scale reads the normal force' },
    { math: <>{F('N')} = {m}(9.8 + ({gv(a)})) = {N === 0 ? '0 N' : sq(N, 'N')}</>, note: `she feels ${feel}` },
  ])
}

/* =================== 7. Friction =================== */
const SURF: [string, number, number][] = [['wood on wood', 0.5, 0.3], ['rubber on dry concrete', 1.0, 0.8], ['steel on steel', 0.74, 0.57], ['ice on ice', 0.1, 0.03]]
function friction(rng: Rng): Problem {
  const mode = rng.pick(['kinetic', 'static', 'accel', 'slide'] as const)
  const m = rng.pick([10, 15, 20, 25, 40])
  const N = m * g
  if (mode === 'kinetic') {
    const [surf, , mk] = rng.pick(SURF)
    const steps: PStep[] = [
      { ask: 'Step 1: the normal force', choices: textChoices(rng, sq(N, 'N'), [[sq(m, 'N'), 'F_N = mg on a level floor.'], [sq(N * mk, 'N'), 'That’s the friction; find F_N first.']], () => [sq(nearby(rng, N), 'N'), 'F_N = mg.']), show: showLine(<>{F('N')} = ({m})(9.8) = {sf(N, 3)} N</>) },
      { ask: 'Step 2: the kinetic friction', choices: textChoices(rng, sq(mk * N, 'N'), [[sq(mk * m, 'N'), 'Multiply μ by the normal force, not the mass.'], [sq(N / mk, 'N'), 'F_k = μ_k F_N: multiply.'], [sq(N, 'N'), 'Friction is only a fraction of the normal force.']]) },
    ]
    return prob(<>A {m} kg box slides across a level floor ({surf}, {MU('k')} = {mk}). Find the kinetic friction.</>, steps, [
      { math: <>{F('N')} = mg = {sf(N, 3)} N</>, note: '' },
      { math: <>{F('k')} = {MU('k')}{F('N')} = ({mk})({sf(N, 3)}) = {sq(mk * N, 'N')}</>, note: 'against the sliding' },
    ])
  }
  if (mode === 'static') {
    const ms = rng.pick([0.4, 0.5, 0.6]), smax = ms * N
    const P = Math.round(smax * rng.pick([0.6, 0.75, 1.25, 1.4]) / 5) * 5
    const moves = P > smax
    const steps: PStep[] = [
      { ask: <>Step 1: the maximum static friction</>, choices: textChoices(rng, sq(smax, 'N'), [[sq(ms * m, 'N'), 'Multiply by the normal force, F_N = mg.'], [sq(N, 'N'), 'Multiply F_N by μ_s.']], () => [sq(nearby(rng, smax), 'N'), 'F_s,max = μ_s F_N.']), show: showLine(<>{F('s,max')} = ({ms})({sf(N, 3)}) = {sf(smax, 2)} N</>) },
      { ask: 'Step 2: does it move, and what is the friction force?', choices: textChoices(rng, moves ? 'it slides; kinetic friction takes over' : `it stays put; static friction is ${P} N`, [
        [moves ? `it stays put; static friction is ${P} N` : 'it slides; kinetic friction takes over', `Compare the push (${P} N) with the maximum static friction.`],
        [`it stays put; static friction is ${sf(smax, 2)} N`, 'Static friction only matches the push, up to its maximum.'],
        ['it slides; friction is 0 N', 'Sliding objects still feel kinetic friction.'],
      ]) },
    ]
    return prob(<>A {m} kg crate sits on the floor ({MU('s')} = {ms}). It is pushed horizontally with {P} N. Does it move? What is the friction force?</>, steps, [
      { math: <>{F('s,max')} = {MU('s')}{F('N')} = ({ms})({sf(N, 3)}) = {sf(smax, 2)} N</>, note: 'the most static friction can give' },
      { math: <>{P} N {moves ? '>' : '<'} {sf(smax, 2)} N</>, note: moves ? 'the push wins: it starts sliding' : 'static friction just matches the push: it stays at rest' },
    ])
  }
  if (mode === 'accel') {
    const mk = rng.pick([0.2, 0.25, 0.3, 0.4]), fk = mk * N
    const P = Math.ceil((fk * rng.pick([1.4, 1.6, 2])) / 10) * 10
    const a = (P - fk) / m
    const steps: PStep[] = [
      { ask: 'Step 1: the kinetic friction', choices: textChoices(rng, sq(fk, 'N'), [[sq(mk * m, 'N'), 'F_k = μ_k mg.'], [sq(N, 'N'), 'Multiply by μ_k.']], () => [sq(nearby(rng, fk), 'N'), 'F_k = μ_k F_N.']), show: showLine(<>{F('k')} = ({mk})({m})(9.8) = {sf(fk, 3)} N</>) },
      { ask: 'Step 2: the acceleration', choices: textChoices(rng, vq(a, 'm/s²', EW), [[vq(P / m, 'm/s²', EW), 'Subtract friction first.'], [vq((P + fk) / m, 'm/s²', EW), 'Friction opposes the push: subtract.'], [vq(P - fk, 'm/s²', EW), 'Divide the net force by the mass.']]) },
    ]
    return prob(<>A {m} kg box slides across a floor ({MU('k')} = {mk}) while it is pushed with {P} N [E]. Find its acceleration.</>, steps, [
      { math: <>{F('k')} = {MU('k')}mg = {sf(fk, 3)} N [W]</>, note: '' },
      { math: <>a = <Frac n={<>{F('a')} − {F('k')}</>} d="m" /> = <Frac n={`${P} − ${sf(fk, 3)}`} d={`${m}`} /> = {vq(a, 'm/s²', EW)}</>, note: '' },
    ])
  }
  const mk = rng.pick([0.05, 0.1, 0.15, 0.2, 0.3]), a = mk * g
  const steps: PStep[] = [{ ask: 'The acceleration', choices: textChoices(rng, vq(-a, 'm/s²', EW), [[vq(a, 'm/s²', EW), 'Friction points against the motion, so it slows the puck: [W].'], [vq(-mk * m * g, 'm/s²', EW), 'Divide the friction by the mass: the mass cancels.'], [vq(-mk, 'm/s²', EW), 'a = μ_k g.']]) }]
  return prob(<>A {m / 10} kg puck slides [E] across ice ({MU('k')} = {mk}) with no other horizontal force. Find its acceleration.</>, steps, [
    { math: <>a = <Frac n={F('k')} d="m" /> = <Frac n={<>{MU('k')}mg</>} d="m" /> = {MU('k')}g = ({mk})(9.8) = {sf(a, 2)} m/s²</>, note: 'the mass cancels: every object on this surface slows at the same rate' },
    { math: <>a = {vq(-a, 'm/s²', EW)}</>, note: 'opposite to the motion' },
  ])
}

/* =================== 8. Newton's third law =================== */
const PAIRS: [string, string, [string, string][]][] = [
  ['A book rests on a table. Earth pulls the book down. What is the reaction force?', 'the book pulls Earth up', [['the table pushes the book up', 'Both of those forces act on the book, and they are different types: not a third-law pair.'], ['the book pushes the table down', 'That pairs with the table pushing the book up.'], ['there is no reaction force', 'Every force has a partner.']]],
  ['You walk forward. Your foot pushes backward on the ground. What pushes you forward?', 'the ground pushes forward on your foot', [['your foot pushes you forward', 'An object can’t push itself.'], ['the air pushes you', 'The reaction to your foot pushing the ground is the ground pushing your foot.'], ['inertia', 'Inertia isn’t a force.']]],
  ['A rocket in space pushes exhaust gas backward. What pushes the rocket forward?', 'the exhaust gas pushes the rocket', [['the air behind it', 'There is no air in space; it pushes on its own exhaust.'], ['gravity', 'Gravity pulls toward the planet, not forward.'], ['nothing: rockets can’t work in space', 'The gas pushes back on the rocket.']]],
  ['A truck and a small car collide. Which feels the larger force?', 'they feel equal forces', [['the truck', 'Third law: the forces are equal and opposite.'], ['the car', 'The car has the bigger acceleration, but the forces are equal.'], ['whichever was moving faster', 'Third-law forces are always equal in size.']]],
  ['Why don’t action–reaction forces cancel?', 'they act on different objects', [['they are not equal', 'They are always equal in size.'], ['they point the same way', 'They point in opposite directions.'], ['they do cancel', 'Only forces on the same object can cancel.']]],
]
function thirdLaw(rng: Rng): Problem {
  if (rng.chance(0.45)) {
    const [q, a, wrong] = rng.pick(PAIRS)
    return prob(<>{q}</>, [{ ask: 'Choose one:', choices: textChoices(rng, a, wrong) }], [{ math: <>{a}</>, note: 'third law: equal size, opposite direction, on two different objects, same type of force' }])
  }
  const m1 = rng.pick([60, 70, 80, 90]), m2 = rng.pick([40, 45, 50, 55]), P = rng.pick([150, 180, 210, 240, 270])
  const steps: PStep[] = [
    { ask: <>Step 1: the force of the {m2} kg skater on the {m1} kg skater</>, choices: textChoices(rng, vq(-P, 'N', EW), [[vq(P, 'N', EW), 'The reaction force points the opposite way.'], [vq((-P * m2) / m1, 'N', EW), 'Third-law forces are equal in size, whatever the masses.'], ['0 N', 'Every force has an equal and opposite partner.']]), show: showLine(<>{F(`${m2} on ${m1}`)} = {vq(-P, 'N', EW)}</>) },
    { ask: 'Step 2: the two accelerations', choices: textChoices(rng, `${vq(-P / m1, 'm/s²', EW)} and ${vq(P / m2, 'm/s²', EW)}`, [
      [`${vq(-P / m2, 'm/s²', EW)} and ${vq(P / m1, 'm/s²', EW)}`, 'Divide each force by the mass of the skater it acts on.'],
      [`${vq(-P / (m1 + m2), 'm/s²', EW)} and ${vq(P / (m1 + m2), 'm/s²', EW)}`, 'Each skater has their own mass: don’t add them.'],
      [`${vq(P / m1, 'm/s²', EW)} and ${vq(P / m2, 'm/s²', EW)}`, 'They push apart: opposite directions.'],
    ]) },
  ]
  return prob(<>A {m1} kg skater and a {m2} kg skater push off each other on smooth ice. The {m1} kg skater pushes the other with {P} N [E]. Find each skater’s acceleration.</>, steps, [
    { math: <>{F(`${m2} on ${m1}`)} = −{F(`${m1} on ${m2}`)} = {vq(-P, 'N', EW)}</>, note: 'third law' },
    { math: <>a<sub>{m1}</sub> = <Frac n={`${P}`} d={`${m1}`} /> = {vq(-P / m1, 'm/s²', EW)}, a<sub>{m2}</sub> = <Frac n={`${P}`} d={`${m2}`} /> = {vq(P / m2, 'm/s²', EW)}</>, note: 'equal forces, but the lighter skater gets the bigger acceleration' },
  ])
}

/* =================== 9. Connected objects and tension =================== */
function connected(rng: Rng): Problem {
  const mode = rng.pick(['rope', 'push', 'three', 'fric'] as const)
  if (mode === 'three') {
    const ms = [rng.pick([4.0, 5.0, 6.0]), rng.pick([2.0, 3.0, 4.0]), rng.pick([1.0, 2.0, 3.0])]
    const P = rng.pick([24, 30, 36, 40, 48, 60])
    const M = ms[0] + ms[1] + ms[2], a = P / M
    const T1 = ms[2] * a, T2 = (ms[1] + ms[2]) * a
    const steps: PStep[] = [
      { ask: 'Step 1: the acceleration', choices: textChoices(rng, vq(a, 'm/s²', EW), [[vq(P / ms[0], 'm/s²', EW), 'Treat all three carts as one system: use the total mass.'], [vq(P / ms[2], 'm/s²', EW), 'Use the total mass.'], [vq(P * M, 'm/s²', EW), 'Divide the force by the total mass.']]), show: showLine(<>a = <Frac n={`${P}`} d={`${gv(ms[0])} + ${gv(ms[1])} + ${gv(ms[2])}`} /> = {sf(a, 2)} m/s²</>) },
      { ask: 'Step 2: the tension in the rope between the front and middle carts', choices: textChoices(rng, sq(T2, 'N'), [[sq(T1, 'N'), 'That rope pulls the middle AND rear carts: use both masses.'], [sq(P, 'N'), 'Some of the pull goes into accelerating the front cart.'], [sq(ms[1] * a, 'N'), 'It pulls everything behind it.']]) },
    ]
    return prob(<>Carts of {gv(ms[0])} kg (front), {gv(ms[1])} kg (middle) and {gv(ms[2])} kg (rear) are joined in a line on a frictionless track and pulled with {P} N [E]. Find the acceleration and the tension in the rope between the front and middle carts.</>, steps, [
      { math: <>a = <Frac n={<>{F('net, external')}</>} d={<>m<sub>total</sub></>} /> = <Frac n={`${P} N`} d={`${gv(M)} kg`} /> = {vq(a, 'm/s²', EW)}</>, note: 'tension is internal: it cancels inside the system' },
      { math: <>{F('T')} = (m<sub>middle</sub> + m<sub>rear</sub>)a = ({gv(ms[1] + ms[2])})({sf(a, 3)}) = {sq(T2, 'N')}</>, note: 'this rope pulls the two carts behind it' },
    ])
  }
  const mA = rng.pick([3.0, 4.0, 5.0, 6.0, 10]), mB = rng.pick([1.0, 2.0, 3.0, 15].filter((x) => x !== mA))
  const P = rng.pick([12, 18, 24, 30, 45, 60, 100])
  const mk = mode === 'fric' ? rng.pick([0.1, 0.15, 0.2]) : 0
  const M = mA + mB, fr = mk * M * g
  if (fr >= P) return connected(rng)
  const a = (P - fr) / M
  const inner = mB * a + mk * mB * g // tension or contact force on B
  const word = mode === 'push' ? 'contact force between the blocks' : 'tension in the rope'
  const steps: PStep[] = [
    { ask: 'Step 1: the acceleration of the system', choices: textChoices(rng, vq(a, 'm/s²', EW), [[vq(P / mA, 'm/s²', EW), 'Both objects move together: use the total mass.'], [vq((P + fr) / M, 'm/s²', EW), 'Friction opposes the pull: subtract it.'], [vq(P / mB, 'm/s²', EW), 'Use the total mass.']], () => [vq(nearby(rng, a), 'm/s²', EW), 'Divide the net force by the total mass.']), show: showLine(<>a = <Frac n={mk ? `${P} − ${sf(fr, 3)}` : `${P}`} d={`${gv(mA)} + ${gv(mB)}`} /> = {sf(a, 2)} m/s²</>) },
    { ask: `Step 2: the ${word}`, choices: textChoices(rng, sq(inner, 'N'), [[sq(P, 'N'), 'Only part of the force goes to the second object.'], [sq(mA * a + (mk ? mk * mA * g : 0), 'N'), `Use the FBD of the ${gv(mB)} kg object: it’s the one this force pulls on.`], [sq(mB * a, 'N') === sq(inner, 'N') ? sq(P - mB * a, 'N') : sq(mB * a, 'N'), mk ? 'That object also has friction to overcome.' : 'F = m_B a for the trailing object.']], () => [sq(nearby(rng, inner), 'N'), 'Use one object’s FBD.']) },
  ]
  const setup = mode === 'push'
    ? <>A {gv(mA)} kg block and a {gv(mB)} kg block sit side by side on a frictionless floor. A {P} N push [E] acts on the {gv(mA)} kg block.</>
    : <>A {gv(mA)} kg cart (front) and a {gv(mB)} kg cart (rear) are joined by a rope{mk ? <> on a floor with {MU('k')} = {mk}</> : ' on a frictionless floor'}. A force of {P} N [E] pulls on the front cart.</>
  return prob(<>{setup} Find the acceleration and the {word}.</>, steps, [
    { math: <>a = <Frac n={mk ? <>{F('a')} − {MU('k')}m<sub>total</sub>g</> : F('a')} d={<>m<sub>total</sub></>} /> = {vq(a, 'm/s²', EW)}</>, note: 'step 1: the whole system; internal forces cancel' },
    { math: <>{mode === 'push' ? F('contact') : F('T')}{mk ? <> − {MU('k')}m<sub>B</sub>g</> : ''} = m<sub>B</sub>a ⇒ {sq(inner, 'N')}</>, note: `step 2: the FBD of the ${gv(mB)} kg object alone` },
  ], () => (close(P - mk * mA * g - inner, mA * a) ? null : 'tension check'))
}

/* =================== 10. Pulleys and Atwood machines =================== */
function pulley(rng: Rng): Problem {
  const mode = rng.pick(['atwood', 'table', 'tablef', 'stuck'] as const)
  if (mode === 'atwood') {
    const m1 = rng.pick([2.0, 3.0, 4.0, 5.0]), m2 = m1 + rng.pick([1.0, 2.0, 3.0])
    const a = ((m2 - m1) * g) / (m1 + m2), T = m1 * (g + a)
    const steps: PStep[] = [
      { ask: 'Step 1: the acceleration', choices: textChoices(rng, sq(a, 'm/s²'), [[sq(((m2 - m1) * g) / m2, 'm/s²'), 'Both masses move: divide by the total mass.'], [sq(((m1 + m2) * g) / (m2 - m1), 'm/s²'), 'Driving force (the difference in weights) over total mass.'], [sq(m2 - m1, 'm/s²'), 'Multiply the mass difference by g.']]), show: showLine(<>a = <Frac n={`(${gv(m2)} − ${gv(m1)})(9.8)`} d={`${gv(m1)} + ${gv(m2)}`} /> = {sf(a, 2)} m/s²</>) },
      { ask: 'Step 2: the tension', choices: textChoices(rng, sq(T, 'N'), [[sq(m1 * g, 'N'), 'The tension equals a weight only when nothing accelerates.'], [sq(m2 * g, 'N'), 'The tension is between the two weights.'], [sq(m1 * a, 'N'), `For the ${gv(m1)} kg mass: F_T − m₁g = m₁a.`]]) },
    ]
    return prob(<>A {gv(m1)} kg mass and a {gv(m2)} kg mass hang on either side of an ideal pulley (an Atwood machine). Find the acceleration and the tension.</>, steps, [
      { math: <>a = <Frac n={<>(m<sub>2</sub> − m<sub>1</sub>)g</>} d={<>m<sub>1</sub> + m<sub>2</sub></>} /> = {sq(a, 'm/s²')}</>, note: 'the heavier side falls; the difference in weights drives the whole system' },
      { math: <>{F('T')} − m<sub>1</sub>g = m<sub>1</sub>a ⇒ {F('T')} = {gv(m1)}(9.8 + {sf(a, 3)}) = {sq(T, 'N')}</>, note: `the ${gv(m1)} kg mass accelerates up` },
    ], () => (close(m2 * (g - a), T) ? null : 'tension mismatch'))
  }
  const mt = rng.pick([3.0, 4.0, 5.0, 6.0, 8.0]), mh = rng.pick([1.0, 2.0, 3.0])
  if (mode === 'stuck') {
    const ms = rng.pick([0.4, 0.5, 0.6]), drive = mh * g, smax = ms * mt * g
    const moves = drive > smax
    const steps: PStep[] = [
      { ask: 'Step 1: the driving force and the maximum static friction', choices: textChoices(rng, `${sf(drive, 2)} N and ${sf(smax, 3)} N`, [[`${sf(drive, 2)} N and ${sf(ms * (mt + mh) * g, 3)} N`, 'Only the block on the table feels friction.'], [`${sf(mt * g, 2)} N and ${sf(ms * mh * g, 3)} N`, 'The hanging weight drives it; the table block’s friction resists.'], [`${sf(drive, 2)} N and ${sf(ms * mt, 3)} N`, 'F_s,max = μ_s m g.']]), show: showLine(`${sf(drive, 2)} N vs. ${sf(smax, 3)} N`) },
      { ask: 'Step 2: does it move?', choices: textChoices(rng, moves ? 'yes: the hanging weight beats static friction' : `no: static friction holds it with ${sf(drive, 2)} N`, [[moves ? `no: static friction holds it with ${sf(drive, 2)} N` : 'yes: the hanging weight beats static friction', 'Compare the driving force with the maximum static friction.'], [`no: static friction holds it with ${sf(smax, 3)} N`, 'Static friction only matches the driving force.'], ['yes: anything hanging always moves', 'Friction can hold it.']]) },
    ]
    return prob(<>A {gv(mt)} kg block on a table ({MU('s')} = {ms}) is tied over a pulley to a {gv(mh)} kg hanging mass. Does it move?</>, steps, [
      { math: <>driving force: m<sub>hang</sub>g = {sf(drive, 2)} N; {F('s,max')} = {MU('s')}m<sub>table</sub>g = {sf(smax, 3)} N</>, note: '' },
      { math: <>{sf(drive, 2)} N {moves ? '>' : '<'} {sf(smax, 3)} N</>, note: moves ? 'it starts to slide' : 'it stays at rest; static friction equals the driving force' },
    ])
  }
  const mk = mode === 'tablef' ? rng.pick([0.1, 0.15, 0.2]) : 0
  const drive = mh * g, fr = mk * mt * g
  if (fr >= drive) return pulley(rng)
  const a = (drive - fr) / (mt + mh), T = mh * (g - a)
  const steps: PStep[] = [
    { ask: 'Step 1: the acceleration', choices: textChoices(rng, sq(a, 'm/s²'), [[sq(drive / mt, 'm/s²'), 'Both blocks move: use the total mass, including the hanging one.'], [sq((drive + fr) / (mt + mh), 'm/s²'), 'Friction resists: subtract it.'], [sq(g, 'm/s²'), 'The hanging mass is held back by the block on the table.']], () => [sq(nearby(rng, a), 'm/s²'), 'Driving force minus resisting force, over the total mass.']), show: showLine(<>a = <Frac n={mk ? `${sf(drive, 3)} − ${sf(fr, 3)}` : `(${gv(mh)})(9.8)`} d={`${gv(mt)} + ${gv(mh)}`} /> = {sf(a, 2)} m/s²</>) },
    { ask: 'Step 2: the tension', choices: textChoices(rng, sq(T, 'N'), [[sq(drive, 'N'), 'The tension is less than the hanging weight while it accelerates down.'], [sq(mt * a, 'N') === sq(T, 'N') ? sq(mh * a, 'N') : sq(mt * a, 'N'), mk ? 'Include friction on the table block, or use the hanging mass: m g − F_T = m a.' : 'Check the FBD.'], [sq(mh * (g + a), 'N'), 'The hanging mass accelerates down: m g − F_T = m a.']]) },
  ]
  return prob(<>A {gv(mt)} kg block on a {mk ? <>table ({MU('k')} = {mk})</> : 'frictionless table'} is tied over an ideal pulley to a {gv(mh)} kg hanging mass. Find the acceleration and the tension.</>, steps, [
    { math: <>a = <Frac n={<>m<sub>hang</sub>g{mk ? <> − {MU('k')}m<sub>table</sub>g</> : ''}</>} d={<>m<sub>table</sub> + m<sub>hang</sub></>} /> = {sq(a, 'm/s²')}</>, note: 'follow the rope: the hanging weight drives, friction resists' },
    { math: <>m<sub>hang</sub>g − {F('T')} = m<sub>hang</sub>a ⇒ {F('T')} = {gv(mh)}(9.8 − {sf(a, 3)}) = {sq(T, 'N')}</>, note: 'the hanging mass alone' },
  ], () => (close(T - fr, mt * a) ? null : 'tension check'))
}

/* =================== 11. Forces and motion together =================== */
function forcesMotion(rng: Rng): Problem {
  const mode = rng.pick(['go', 'skid', 'bat', 'cable'] as const)
  if (mode === 'go') {
    const m = rng.pick([800, 1000, 1200, 1500]), a = rng.pick([2.0, 2.5, 3.0, 4.0]), t = rng.pick([4.0, 5.0, 6.0, 8.0])
    const Fn = m * a, v = a * t, d = 0.5 * a * t * t
    const steps: PStep[] = [
      { ask: 'Step 1: the acceleration', choices: textChoices(rng, vq(a, 'm/s²', EW), [[vq(Fn * m, 'm/s²', EW), 'Divide the net force by the mass.'], [vq(m / Fn, 'm/s²', EW), 'Force over mass.']], () => [vq(nearby(rng, a), 'm/s²', EW), 'Divide the net force by the mass.']), show: showLine(<>a = <Frac n={sf(Fn)} d={`${m}`} /> = {gv(a)} m/s²</>) },
      { ask: <>Step 2: its displacement after {gv(t)} s</>, choices: textChoices(rng, vq(d, 'm', EW), [[vq(a * t * t, 'm', EW), 'Δd = v₁Δt + (one half)aΔt²: keep the one half.'], [vq(v, 'm', EW), 'That’s the velocity, in m/s.'], [vq(a * t, 'm', EW), 'Square Δt.']]) },
    ]
    return prob(<>A net force of {sf(Fn)} N [E] acts on a {m} kg car that starts from rest. Find its acceleration and its displacement after {gv(t)} s.</>, steps, [
      { math: <>a = <Frac n={F('net')} d="m" /> = <Frac n={`${sf(Fn)} N`} d={`${m} kg`} /> = {vq(a, 'm/s²', EW)}</>, note: 'forces → acceleration' },
      { math: <>Δd = v<sub>1</sub>Δt + <Frac n="1" d="2" />aΔt² = 0 + <Frac n="1" d="2" />({gv(a)})({gv(t)})² = {vq(d, 'm', EW)}</>, note: 'acceleration → motion (kinematics)' },
    ])
  }
  if (mode === 'skid') {
    const v = rng.pick([15, 20, 25, 30]), mk = rng.pick([0.5, 0.6, 0.7, 0.8]), m = rng.pick([1200, 1500, 1800])
    const a = mk * g, d = (v * v) / (2 * a)
    const steps: PStep[] = [
      { ask: 'Step 1: the acceleration while skidding', choices: textChoices(rng, vq(-a, 'm/s²', EW), [[vq(a, 'm/s²', EW), 'Friction points against the motion: [W].'], [vq(-mk * m * g, 'm/s²', EW), 'Divide by the mass: a = μ_k g.'], [vq(-mk, 'm/s²', EW), 'a = μ_k g.']]), show: showLine(<>a = {MU('k')}g = ({mk})(9.8) = {sf(a, 3)} m/s² [W]</>) },
      { ask: 'Step 2: the stopping distance', choices: textChoices(rng, sq(d, 'm'), [[sq((v * v) / a, 'm'), 'The bottom of the fraction is 2a: keep the 2.'], [sq(v / a, 'm'), 'Square the velocity.'], [sq(v * v * a, 'm'), 'Divide by 2a.']]) },
    ]
    return prob(<>A {m} kg car moving at {v} m/s [E] locks its brakes and skids to a stop ({MU('k')} = {mk}). Find its stopping distance.</>, steps, [
      { math: <>a = <Frac n={<>{MU('k')}mg</>} d="m" /> = {MU('k')}g = {sf(a, 3)} m/s², so a = −{sf(a, 3)} m/s²</>, note: 'the mass cancels' },
      { math: <>Δd = <Frac n={<>v<sub>2</sub>² − v<sub>1</sub>²</>} d="2a" /> = <Frac n={`0 − ${v}²`} d={`2(−${sf(a, 3)})`} /> = {sq(d, 'm')}</>, note: 'a heavier car on the same road skids the same distance' },
    ])
  }
  if (mode === 'bat') {
    const m = rng.pick([0.145, 0.057, 0.16, 0.43]), v = rng.pick([30, 35, 40, 45]), t = rng.pick([0.040, 0.050, 0.080])
    const a = v / t, Fn = m * a
    const ball = m === 0.145 ? 'baseball' : m === 0.057 ? 'tennis ball' : m === 0.16 ? 'cricket ball' : 'soccer ball'
    const steps: PStep[] = [
      { ask: 'Step 1: the acceleration', choices: textChoices(rng, sq(a, 'm/s²'), [[sq(v * t, 'm/s²'), 'Divide the change in velocity by the time.'], [sq(t / v, 'm/s²'), 'Change in velocity on top.']], () => [sq(nearby(rng, a), 'm/s²'), 'Divide the change in velocity by the time.']), show: showLine(<>a = <Frac n={`${v} − 0`} d={`${t}`} /> = {sf(a, 2)} m/s²</>) },
      { ask: 'Step 2: the average force on the ball', choices: textChoices(rng, sq(Fn, 'N'), [[sq(m * v, 'N'), 'Find a first: F = ma.'], [sq(a / m, 'N'), 'F = ma: multiply.'], [sq(m * g, 'N'), 'Use the acceleration from the hit, not g.']]) },
    ]
    return prob(<>A {m} kg {ball} goes from rest to {v} m/s in {t} s when it is hit. Find the average force on it.</>, steps, [
      { math: <>a = <Frac n={<>v<sub>2</sub> − v<sub>1</sub></>} d="Δt" /> = {sq(a, 'm/s²')}</>, note: 'motion → acceleration' },
      { math: <>{F('net')} = ma = ({m})({sf(a, 3)}) = {sq(Fn, 'N')}</>, note: 'acceleration → force' },
    ])
  }
  const m = rng.pick([600, 800, 1000]), v = rng.pick([2.0, 3.0, 4.0]), t = rng.pick([2.0, 2.5, 4.0])
  const a = v / t, T = m * (g + a)
  const steps: PStep[] = [
    { ask: 'Step 1: the acceleration', choices: textChoices(rng, vq(a, 'm/s²', UD), [[vq(v * t, 'm/s²', UD), 'Divide the change in velocity by the time.'], [vq(g, 'm/s²', UD), 'Use the elevator’s own acceleration.']], () => [vq(nearby(rng, a), 'm/s²', UD), 'Divide the change in velocity by the time.']), show: showLine(<>a = <Frac n={gv(v)} d={gv(t)} /> = {sf(a, 2)} m/s²</>) },
    { ask: 'Step 2: the tension in the cable', choices: textChoices(rng, vq(T, 'N', UD), [[vq(m * g, 'N', UD), 'It accelerates up, so the tension is more than the weight.'], [vq(m * a, 'N', UD), 'F_T − mg = ma: add the weight.'], [vq(m * (g - a), 'N', UD), 'Accelerating up: F_T = m(g + a).']]) },
  ]
  return prob(<>A {m} kg elevator goes from rest to {gv(v)} m/s [up] in {gv(t)} s. Find the tension in its cable.</>, steps, [
    { math: <>a = <Frac n="Δv" d="Δt" /> = {vq(a, 'm/s²', UD)}</>, note: 'motion → acceleration' },
    { math: <>{F('T')} − mg = ma ⇒ {F('T')} = m(g + a) = {m}(9.8 + {gv(a)}) = {vq(T, 'N', UD)}</>, note: 'acceleration → force' },
  ])
}

export const forcesKinds: Kind[] = [
  { id: 'fnet', test: 'all', label: 'Free-body diagrams', group: 'Forces', make: netForce },
  { id: 'feq', test: 'all', label: 'Equilibrium', group: 'Forces', make: equilibrium },
  { id: 'fma', test: 'all', label: 'F = ma', group: 'Forces', make: secondLaw },
  { id: 'fmany', test: 'all', label: 'Several forces', group: 'Forces', make: manyForces },
  { id: 'fweight', test: 'all', label: 'Weight & normal force', group: 'Forces', make: weightNormal },
  { id: 'felev', test: 'all', label: 'Elevators', group: 'Forces', make: elevator },
  { id: 'ffric', test: 'all', label: 'Friction', group: 'Forces', make: friction },
  { id: 'fthird', test: 'all', label: 'Third law', group: 'Forces', make: thirdLaw },
  { id: 'fconn', test: 'all', label: 'Connected objects', group: 'Forces', make: connected },
  { id: 'fpulley', test: 'all', label: 'Pulleys & Atwood', group: 'Forces', make: pulley },
  { id: 'fmotion', test: 'all', label: 'Forces & motion', group: 'Forces', make: forcesMotion },
]
