/* oxlint-disable react/only-export-components -- question data file: small render helpers live beside the generators */
import type { ReactNode } from 'react'
import { Frac, Sqrt } from '../../components/ui'
import type { Rng } from '../../lib/rng'
import { close } from '../fmt'
import { checkChoices, type Kind, type Line, type PStep, type Problem } from '../types'
import { Conv, EW, FB, NS, UD, nearby, sf, sq, textChoices, vq } from './pfmt'

/* Grade 11 physics (SPH3U), Unit 1: Kinematics, in the order of the teacher's lessons: distance and displacement, speed
   and velocity (with km/h ↔ m/s), position–time graphs, acceleration and velocity–time graphs, the five kinematic
   equations, free fall, and adding vectors in two dimensions. Every answer is rounded to significant figures and
   carries a direction, the way the answer keys write it. */

const prob = (prompt: ReactNode, steps: PStep[], solution: Line[], extra?: () => string | null, visual?: Problem['visual']): Problem => ({
  prompt, steps, solution, visual, check: () => checkChoices(steps) ?? extra?.() ?? null,
})
const showLine = (x: ReactNode) => <div className="math text-lg text-muted">{x}</div>
/** a given value: significant figures, but a round number stays a plain number (20 m/s, not 2.0 × 10¹ m/s) */
const gv = (x: number, n = 2) => {
  const s = sf(x, n)
  return s.includes('×') ? String(x).replace('-', '−') : s
}
const half = <Frac n="1" d="2" />
const D = <>Δd</>
const T = <>Δt</>
const v1 = <>v<sub>1</sub></>
const v2 = <>v<sub>2</sub></>
/** km/h → m/s and m/s → km/h, as a chain of fractions equal to 1 */
const toMs = (kmh: string, ms: number) => <Conv start={[kmh, 'km', 'h']} factors={[[['1000', 'm'], ['1', 'km']], [['1', 'h'], ['60', 'min']], [['1', 'min'], ['60', 's']]]} result={`${sf(ms, 3)} m/s`} />
const toKmh = (ms: string, kmh: number) => <Conv start={[ms, 'm', 's']} factors={[[['1', 'km'], ['1000', 'm']], [['60', 's'], ['1', 'min']], [['60', 'min'], ['1', 'h']]]} result={`${sf(kmh, 3)} km/h`} />
const minToS = (min: string, s: number) => <Conv start={[min, 'min', '']} factors={[[['60', 's'], ['1', 'min']]]} result={`${s} s`} />
const ss = (n: number) => (n < 0 ? `(−${gv(-n)})` : gv(n))

/* =================== 1. Distance and displacement =================== */
function distDisp(rng: Rng): Problem {
  const ax = rng.pick([EW, NS, FB])
  const km = rng.chance(0.4)
  const unit = km ? 'km' : 'm'
  const fmt = (x: number) => (km ? x.toFixed(1) : String(x)).replace('-', '−')
  const legs: number[] = []
  const n = rng.int(2, 3)
  for (let i = 0; i < n; i++) {
    const m = km ? rng.int(5, 60) / 10 : rng.int(2, 18) * 5
    legs.push(i === 0 || rng.chance(0.6) !== (legs[i - 1] > 0) ? m : -m)
  }
  if (legs.every((x) => x > 0)) legs[1] = -legs[1]
  const dist = legs.reduce((s, x) => s + Math.abs(x), 0)
  const disp = legs.reduce((s, x) => s + x, 0)
  const legTxt = legs.map((x) => `${fmt(Math.abs(x))} ${unit} [${x > 0 ? ax.pos : ax.neg}]`)
  const dirOf = (x: number) => (x > 0 ? ax.pos : ax.neg)
  const dShow = (x: number) => (Math.abs(x) < 1e-9 ? `0 ${unit}` : `${fmt(Math.abs(x))} ${unit} [${dirOf(x)}]`)
  const who = rng.pick(['A student walks', 'A dog runs', 'A delivery robot rolls', 'A canoe paddles', 'A cyclist rides'])
  const steps: PStep[] = [
    {
      ask: 'Step 1: the distance travelled',
      choices: textChoices(rng, `${fmt(dist)} ${unit}`, [
        [`${fmt(Math.abs(disp))} ${unit}`, 'Distance is the whole path: add every leg, whatever its direction.'],
        [`${fmt(Math.abs(legs[0]) + Math.abs(legs[legs.length - 1]))} ${unit}`, 'Add every leg, not just the first and the last.'],
        [`${fmt(dist + Math.abs(legs[1]))} ${unit}`, 'Add each leg once.'],
      ]),
      show: showLine(`d = ${legs.map((x) => fmt(Math.abs(x))).join(' + ')} = ${fmt(dist)} ${unit}`),
    },
    {
      ask: 'Step 2: the displacement',
      choices: textChoices(rng, dShow(disp), [
        [dShow(-disp), `Let [${ax.pos}] be positive and add with signs. A positive total points [${ax.pos}].`],
        [`${fmt(dist)} ${unit} [${dirOf(legs[0])}]`, 'Displacement uses signs: legs in opposite directions cancel.'],
        [dShow(legs[legs.length - 1]), 'Displacement goes from the start of the trip to the end, not just the last leg.'],
        [`${fmt(Math.abs(disp))} ${unit}`, 'Displacement is a vector: give its direction.'],
      ]),
    },
  ]
  return prob(
    <>{who} {legTxt.slice(0, -1).join(', then ')}, then {legTxt[legTxt.length - 1]}. Find the distance travelled and the displacement.</>,
    steps,
    [
      { math: <>d = {legs.map((x) => fmt(Math.abs(x))).join(' + ')} = {fmt(dist)} {unit}</>, note: 'distance is a scalar: add every length' },
      { math: <>{D} = {legs.map((x, i) => (i === 0 ? fmt(x) : x > 0 ? ` + ${fmt(x)}` : ` − ${fmt(-x)}`)).join('')} = {fmt(disp)} {unit}</>, note: `let [${ax.pos}] be positive` },
      { math: <>{D} = {dShow(disp)}</>, note: 'turn the sign back into a direction' },
    ],
    () => (close(Math.abs(disp) <= dist ? 1 : 0, 1) ? null : 'displacement bigger than distance'),
  )
}

/* =================== 2. Average speed and average velocity =================== */
function speedVel(rng: Rng): Problem {
  const ax = rng.pick([EW, NS])
  const a = rng.int(8, 40) * 10, b = rng.int(2, Math.floor(a / 10) - 1) * 10
  const back = rng.chance(0.75)
  const mins = rng.chance(0.5)
  const tS = mins ? rng.pick([2.0, 2.5, 3.0, 4.0, 5.0, 6.0]) * 60 : rng.pick([40, 50, 60, 80, 90, 100, 120, 150])
  const dist = a + b, disp = back ? a - b : a + b
  const sp = dist / tS, vel = disp / tS
  const who = rng.pick(['A student walks', 'A jogger runs', 'A swimmer swims', 'A skateboarder rides'])
  const tTxt = mins ? `${gv(tS / 60)} min` : `${tS} s`
  const steps: PStep[] = []
  if (mins)
    steps.push({
      ask: 'Step 1: the time in seconds',
      choices: textChoices(rng, `${tS} s`, [[`${tS / 60 / 60 < 1 ? sf(tS / 3600, 2) : tS / 60} s`, 'There are 60 s in a minute: multiply by 60.'], [`${(tS / 60) * 100} s`, 'There are 60 s in a minute, not 100.'], [`${tS / 60} s`, 'Convert minutes to seconds: multiply by 60.']]),
      show: showLine(<>Δt = {minToS(gv(tS / 60), tS)}</>),
    })
  steps.push(
    {
      ask: `Step ${steps.length + 1}: the average speed`,
      choices: textChoices(rng, sq(sp, 'm/s'), [[sq(Math.abs(vel), 'm/s'), 'Speed uses the distance, the whole path.'], [sq(dist / (tS / 60), 'm/s'), 'Use the time in seconds for an answer in m/s.'], [sq(tS / dist, 'm/s'), 'Speed is distance ÷ time.']], () => [sq(nearby(rng, sp), 'm/s'), 'Divide the total distance by the total time.']),
      show: showLine(<>v = <Frac n={`${dist} m`} d={`${tS} s`} /> = {sq(sp, 'm/s')}</>),
    },
    {
      ask: `Step ${steps.length + 2}: the average velocity`,
      choices: textChoices(rng, vq(vel, 'm/s', ax), [
        [vq(sp, 'm/s', ax), back ? 'Velocity uses the displacement: the legs in opposite directions cancel.' : 'Check the arithmetic.'],
        [vq(-vel, 'm/s', ax), `The displacement points [${ax.pos}].`],
        [sq(vel, 'm/s'), 'Velocity is a vector: give a direction.'],
        [vq((a / tS + (back ? -b : b) / tS) / 2, 'm/s', ax), 'Average velocity is total displacement ÷ total time, not the average of two velocities.'],
      ]),
    },
  )
  return prob(
    <>{who} {a} m [{ax.pos}], then {b} m [{back ? ax.neg : ax.pos}]. The whole trip takes {tTxt}. Find the average speed and the average velocity.</>,
    steps,
    [
      ...(mins ? [{ math: <>Δt = {minToS(gv(tS / 60), tS)}</>, note: 'multiply by a fraction equal to 1 (60 s = 1 min); m/s needs seconds' }] : []),
      { math: <>d = {a} m + {b} m = {dist} m, {D} = {back ? `${a} m − ${b} m` : `${a} m + ${b} m`} = {disp} m [{ax.pos}]</>, note: `let [${ax.pos}] be positive` },
      { math: <>v = <Frac n="d" d="Δt" /> = <Frac n={`${dist} m`} d={`${tS} s`} /> = {sq(sp, 'm/s')}</>, note: 'speed: distance (a scalar)' },
      { math: <>v = <Frac n="Δd" d="Δt" /> = <Frac n={`${disp} m [${ax.pos}]`} d={`${tS} s`} /> = {vq(vel, 'm/s', ax)}</>, note: 'velocity: displacement (a vector)' },
    ],
  )
}

/* =================== 3. km/h ↔ m/s, then find a time or a displacement =================== */
function convert(rng: Rng): Problem {
  const ax = rng.pick([EW, NS])
  const kmh = rng.chance(0.5)
  const steps: PStep[] = []
  const sol: Line[] = []
  let prompt: ReactNode
  if (kmh) {
    const speed = rng.pick([36, 45, 54, 72, 90, 108, 126, 144, 63, 81])
    const ms = speed / 3.6
    const t = rng.pick([12, 15, 20, 25, 30, 40, 45])
    const d = ms * t
    prompt = <>A car travels at a constant {speed}.0 km/h [{ax.pos}]. Convert its velocity to m/s, then find its displacement after {t} s.</>
    steps.push(
      { ask: 'Step 1: the velocity in m/s', choices: textChoices(rng, vq(ms, 'm/s', ax, 3), [[vq(speed * 3.6, 'm/s', ax, 3), 'Multiply by fractions equal to 1: 1000 m over 1 km, 1 h over 60 min, 1 min over 60 s.'], [vq(speed / 60, 'm/s', ax, 3), 'Divide by 3.6: 1 km/h is 1000 m in 3600 s.'], [vq(speed / 1000, 'm/s', ax, 3), 'There are 1000 m in a km and 3600 s in an hour: divide by 3.6.']]), show: showLine(toMs(`${speed}.0`, ms)) },
      { ask: 'Step 2: the displacement', choices: textChoices(rng, vq(d, 'm', ax), [[vq(speed * t, 'm', ax), 'Use the velocity in m/s with a time in seconds.'], [vq(ms / t, 'm', ax), 'Displacement = velocity × time.'], [sq(d, 'm'), 'Give a direction.']]) },
    )
    sol.push(
      { math: toMs(`${speed}.0`, ms), note: 'each fraction equals 1 (1000 m = 1 km, 60 min = 1 h, 60 s = 1 min), so the speed doesn’t change: only its units do' },
      { math: <>{D} = v{T} = ({sf(ms, 3)} m/s)({t} s) = {vq(d, 'm', ax)}</>, note: <>rearrange v = <Frac n="Δd" d="Δt" /></> },
    )
  } else {
    const ms = rng.pick([12.5, 15.0, 17.5, 20.0, 22.5, 25.0, 27.5, 30.0])
    const kmhv = ms * 3.6
    const dkm = rng.pick([1.5, 2.0, 2.5, 3.0, 4.5, 6.0])
    const t = (dkm * 1000) / ms
    prompt = <>A train moves at a constant {ms.toFixed(1)} m/s [{ax.pos}]. What is that in km/h? How long does it take to travel {dkm.toFixed(1)} km [{ax.pos}]?</>
    steps.push(
      { ask: 'Step 1: the speed in km/h', choices: textChoices(rng, sq(kmhv, 'km/h', 3), [[sq(ms / 3.6, 'km/h', 3), 'Multiply by fractions equal to 1: 1 km over 1000 m, 60 s over 1 min, 60 min over 1 h.'], [sq(ms * 60, 'km/h', 3), 'Multiply by 3.6, not 60.'], [sq(ms * 3.6 * 1000, 'km/h', 3), 'Multiply by 3.6 once.']]), show: showLine(toKmh(ms.toFixed(1), kmhv)) },
      { ask: 'Step 2: the time', choices: textChoices(rng, sq(t, 's'), [[sq(dkm / ms, 's'), `Change ${dkm.toFixed(1)} km to ${dkm * 1000} m first.`], [sq(dkm * 1000 * ms, 's'), 'Δt = Δd ÷ v.'], [sq(dkm / kmhv, 's'), 'That gives hours, not seconds.']]) },
    )
    sol.push(
      { math: toKmh(ms.toFixed(1), kmhv), note: 'each fraction equals 1; the units on top and bottom cancel' },
      { math: <>Δd = <Conv start={[dkm.toFixed(1), 'km', '']} factors={[[['1000', 'm'], ['1', 'km']]]} result={`${dkm * 1000} m`} /></>, note: 'm/s needs metres' },
      { math: <>{T} = <Frac n="Δd" d="v" /> = <Frac n={`${dkm * 1000} m`} d={`${ms.toFixed(1)} m/s`} /> = {sq(t, 's')}</>, note: <>rearrange v = <Frac n="Δd" d="Δt" /></> },
    )
  }
  return prob(prompt, steps, sol)
}

/* =================== 4. Position–time graphs =================== */
const dtWords = (v: number) => (Math.abs(v) < 1e-9 ? 'at rest' : v > 0 ? 'moving at constant velocity in the positive direction' : 'moving at constant velocity in the negative direction')
function MotionGraph({ ts, ys, yStep, yName, hi }: { ts: number[]; ys: number[]; yStep: number; yName: string; hi?: [number, number] }) {
  // drawn here rather than with Plane: these graphs sit in a narrow column, so the numbers need a fixed, readable size
  const lo = Math.min(0, ...ys), top = Math.max(0, ...ys)
  const yMin = Math.floor(lo / yStep) * yStep - (lo < 0 ? yStep : 0), yMax = Math.ceil(top / yStep) * yStep + yStep
  const xMax = ts[ts.length - 1] + 1
  const rows = Math.round((yMax - yMin) / yStep)
  const box = Math.min(30, 300 / Math.max(xMax, rows)), L = 30, T = 8
  const X = (t: number) => L + t * box
  const Y = (y: number) => T + ((yMax - y) / yStep) * box
  const every = rows > 10 ? 2 : 1
  const neg = (v: number) => (v < 0 ? `−${-v}` : `${v}`)
  return (
    <div>
      <div className="mb-1 text-sm text-muted">{yName} against time t (s)</div>
      <svg viewBox={`0 0 ${L + xMax * box + 10} ${T + rows * box + 24}`} className="w-full max-w-sm">
        {Array.from({ length: xMax + 1 }, (_, i) => <line key={`x${i}`} x1={X(i)} x2={X(i)} y1={Y(yMax)} y2={Y(yMin)} stroke="var(--color-line)" strokeWidth={0.8} />)}
        {Array.from({ length: rows + 1 }, (_, j) => {
          const v = yMin + j * yStep
          return (
            <g key={`y${j}`}>
              <line x1={X(0)} x2={X(xMax)} y1={Y(v)} y2={Y(v)} stroke="var(--color-line)" strokeWidth={0.8} />
              {v !== 0 && j % every === 0 && <text x={X(0) - 4} y={Y(v) + 4} textAnchor="end" fontSize={11} fill="var(--color-muted)">{neg(v)}</text>}
            </g>
          )
        })}
        <line x1={X(0)} x2={X(xMax)} y1={Y(0)} y2={Y(0)} stroke="var(--color-muted)" strokeWidth={1.4} />
        <line x1={X(0)} x2={X(0)} y1={Y(yMax)} y2={Y(yMin)} stroke="var(--color-muted)" strokeWidth={1.4} />
        {Array.from({ length: xMax }, (_, i) => i + 1).filter((t) => t % 2 === 0).map((t) => <text key={t} x={X(t)} y={Y(0) + 14} textAnchor="middle" fontSize={11} fill="var(--color-muted)">{t}</text>)}
        {hi && <path d={`M${X(ts[hi[0]])},${Y(ys[hi[0]])}L${X(ts[hi[1]])},${Y(ys[hi[1]])}`} stroke="var(--color-hi)" strokeWidth={8} strokeOpacity={0.35} strokeLinecap="round" />}
        <path d={ts.map((t, i) => `${i ? 'L' : 'M'}${X(t)},${Y(ys[i])}`).join('')} fill="none" stroke="var(--color-side-a)" strokeWidth={2.5} />
        {ts.map((t, i) => <circle key={t} cx={X(t)} cy={Y(ys[i])} r={3.5} fill="var(--color-side-a)" />)}
      </svg>
    </div>
  )
}
function dtGraph(rng: Rng): Problem {
  const ax = rng.pick([EW, NS])
  const dt = 2
  const n = 4
  const ts = Array.from({ length: n + 1 }, (_, i) => i * dt)
  const ys = [rng.pick([0, 0, 4, -4])]
  for (let i = 1; i <= n; i++) {
    const move = rng.pick([0, 2, 4, 6, 8, -4, -6, -8])
    ys.push(ys[i - 1] + (i > 1 && ys[i - 1] === ys[i - 2] && move === 0 ? 4 : move))
  }
  const seg = rng.int(0, n - 1)
  const vSeg = (ys[seg + 1] - ys[seg]) / dt
  const disp = ys[n] - ys[0]
  const vAv = disp / (ts[n] - ts[0])
  const dist = ys.slice(1).reduce((s, y, i) => s + Math.abs(y - ys[i]), 0)
  const vTxt = (v: number) => (Math.abs(v) < 1e-9 ? '0 m/s (at rest)' : vq(v, 'm/s', ax))
  const steps: PStep[] = [
    {
      ask: <>Step 1: the velocity from {ts[seg]} s to {ts[seg + 1]} s</>,
      choices: textChoices(rng, vTxt(vSeg), [
        [vTxt(-vSeg), `A line going down means moving [${ax.neg}]; going up means [${ax.pos}].`],
        [vTxt((ys[seg + 1] - ys[seg]) * dt), 'Velocity is rise ÷ run: divide the change in position by the change in time.'],
        [vSeg === 0 ? vq(ys[seg] / dt || 2, 'm/s', ax) : '0 m/s (at rest)', vSeg === 0 ? 'A horizontal line means the position is not changing: at rest.' : 'The position changes, so it is moving.'],
        [vTxt(ys[seg + 1] / ts[seg + 1]), 'Use the change in position over this interval only.'],
      ], () => [vq(rng.int(1, 6) * (rng.chance(0.5) ? 1 : -1), 'm/s', ax), 'Slope = change in position ÷ change in time.']),
      show: showLine(<>v = <Frac n={`${ys[seg + 1]} m − ${ss(ys[seg])} m`.replace('-', '−')} d={`${ts[seg + 1]} s − ${ts[seg]} s`} /> = {vTxt(vSeg)}</>),
    },
    {
      ask: 'Step 2: the total distance travelled',
      choices: textChoices(rng, sq(dist, 'm'), [[sq(Math.abs(disp), 'm'), 'Distance adds every part of the path, even the parts that go back.'], [sq(Math.max(...ys) - Math.min(...ys), 'm'), 'Add the distance moved in each interval.'], [sq(dist + Math.abs(ys[0]), 'm'), 'Count only movement, not the starting position.']], () => [sq(dist + 2 * rng.int(1, 6), 'm'), 'Add the change in each interval, all positive.']),
    },
    {
      ask: <>Step 3: the average velocity for the whole {ts[n]} s</>,
      choices: textChoices(rng, vTxt(vAv), [
        [vq(dist / ts[n], 'm/s', ax), 'Average velocity uses the displacement, not the distance.'],
        [vTxt(ys[n] / ts[n] === vAv ? -vAv : ys[n] / ts[n]), 'Displacement = final position − initial position.'],
        [vTxt(-vAv), `Check the sign: a positive displacement points [${ax.pos}].`],
      ], () => [vq(nearby(rng, vAv || 1), 'm/s', ax), 'Divide the displacement by the total time.']),
    },
  ]
  return prob(
    <>The graph shows a remote-control car’s position, with [{ax.pos}] as positive. Find the velocity on the highlighted part, the total distance, and the average velocity for the whole trip.</>,
    steps,
    [
      { math: <>v = slope = <Frac n="Δd" d="Δt" /> = {vTxt(vSeg)}</>, note: `from ${ts[seg]} s to ${ts[seg + 1]} s the car is ${dtWords(vSeg)}` },
      { math: <>d = {ys.slice(1).map((y, i) => sf(Math.abs(y - ys[i]), 2)).join(' + ')} = {sq(dist, 'm')}</>, note: 'add how far it moves in each interval' },
      { math: <>{D} = {ss(ys[n])} m − {ss(ys[0])} m = {gv(disp)} m, so v = <Frac n={`${gv(disp)} m`} d={`${ts[n]} s`} /> = {vTxt(vAv)}</>, note: <>average velocity = <Frac n="displacement" d="total time" /></> },
    ],
    () => (ys.every((y) => Number.isInteger(y)) ? null : 'bad data'),
    () => <MotionGraph ts={ts} ys={ys} yStep={2} yName={`position d (m [${ax.pos}])`} hi={[seg, seg + 1]} />,
  )
}

/* =================== 5. Velocity–time graphs: slope and area =================== */
function vtGraph(rng: Rng): Problem {
  const ax = rng.pick([EW, NS, FB])
  let ts: number[], vs: number[]
  do {
    ts = [0]
    vs = [rng.pick([0, 0, 2, 4, 6])]
    for (let i = 1; i <= 3; i++) {
      ts.push(ts[i - 1] + rng.pick([2, 3, 4]))
      vs.push(rng.pick([0, 2, 4, 6, 8, 10, 12, vs[i - 1]]))
    }
  } while (ts[3] > 11 || new Set(vs).size < 2 || vs.every((v, i) => i === 0 || v === vs[i - 1]))
  const seg = rng.int(0, 2)
  const a = (vs[seg + 1] - vs[seg]) / (ts[seg + 1] - ts[seg])
  const areas = vs.slice(1).map((v, i) => ((v + vs[i]) / 2) * (ts[i + 1] - ts[i]))
  const disp = areas.reduce((s, x) => s + x, 0)
  const aTxt = (x: number) => (Math.abs(x) < 1e-9 ? '0 m/s² (constant velocity)' : vq(x, 'm/s²', ax))
  const shape = (i: number) => (vs[i] === vs[i + 1] ? 'rectangle' : vs[i] === 0 || vs[i + 1] === 0 ? 'triangle' : 'trapezoid')
  const steps: PStep[] = [
    {
      ask: <>Step 1: the acceleration from {ts[seg]} s to {ts[seg + 1]} s</>,
      choices: textChoices(rng, aTxt(a), [
        [aTxt(-a), 'Slope up means the velocity is increasing: positive acceleration.'],
        [vq(vs[seg + 1] - vs[seg], 'm/s²', ax), 'Divide the change in velocity by the change in time.'],
        [a === 0 ? vq(vs[seg] / (ts[seg + 1] - ts[seg]) || 1, 'm/s²', ax) : '0 m/s² (constant velocity)', a === 0 ? 'A horizontal line means the velocity is constant: zero acceleration.' : 'The velocity changes, so there is an acceleration.'],
        [aTxt(vs[seg + 1] / (ts[seg + 1] - ts[seg]) === a ? a / 2 : vs[seg + 1] / (ts[seg + 1] - ts[seg])), 'Use the change in velocity: final − initial.'],
      ]),
      show: showLine(<>a = <Frac n={`${vs[seg + 1]} m/s − ${vs[seg]} m/s`} d={`${ts[seg + 1]} s − ${ts[seg]} s`} /> = {aTxt(a)}</>),
    },
    {
      ask: <>Step 2: the displacement from 0 s to {ts[3]} s</>,
      choices: textChoices(rng, vq(disp, 'm', ax), [
        [vq(vs[3] * ts[3], 'm', ax), 'Use the whole area under the graph, piece by piece.'],
        [vq(vs.slice(1).reduce((s, v, i) => s + v * (ts[i + 1] - ts[i]), 0), 'm', ax), 'A sloped part makes a triangle or trapezoid, not a rectangle.'],
        [vq(areas.reduce((s, x, i) => s + (shape(i) === 'triangle' ? 2 * x : x), 0), 'm', ax), <>A triangle’s area is {half} × base × height.</>],
        [sq(disp, 'm'), 'Displacement needs a direction.'],
      ], () => [vq(nearby(rng, disp), 'm', ax), 'Add the area of each piece.']),
    },
  ]
  return prob(
    <>The velocity–time graph shows an object moving in a straight line, with [{ax.pos}] as positive. Find the acceleration on the highlighted part and the displacement for the whole {ts[3]} s.</>,
    steps,
    [
      { math: <>a = slope = <Frac n="Δv" d="Δt" /> = {aTxt(a)}</>, note: 'the slope of a v–t graph is the acceleration' },
      ...areas.map((A, i) => ({ math: <>{ts[i]} s to {ts[i + 1]} s ({shape(i)}): {shape(i) === 'rectangle' ? `(${ts[i + 1] - ts[i]})(${vs[i]})` : shape(i) === 'triangle' ? <>{half}({ts[i + 1] - ts[i]})({Math.max(vs[i], vs[i + 1])})</> : <>{half}({vs[i]} + {vs[i + 1]})({ts[i + 1] - ts[i]})</>} = {gv(A)} m</>, note: i === 0 ? 'the area under a v–t graph is the displacement' : '' })),
      { math: <>{D} = {areas.map((A) => gv(A)).join(' + ')} = {vq(disp, 'm', ax)}</>, note: '' },
    ],
    undefined,
    () => <MotionGraph ts={ts} ys={vs} yStep={2} yName={`velocity v (m/s [${ax.pos}])`} hi={[seg, seg + 1]} />,
  )
}

/* =================== 6. Acceleration: speeding up or slowing down =================== */
function accel(rng: Rng): Problem {
  const ax = rng.pick([EW, NS, FB])
  const mode = rng.pick(['rest', 'slow', 'faster', 'turn', 'kmh'] as const)
  let va: number, vb: number, t: number
  if (mode === 'rest') { va = 0; vb = rng.pick([12, 15, 18, 21, 24, 27, 30]); t = rng.pick([3.0, 4.0, 5.0, 6.0]) }
  else if (mode === 'slow') { va = rng.pick([12, 16, 20, 24, 28]); vb = rng.pick([0, 4, 8].filter((x) => x < va)); t = rng.pick([2.0, 4.0, 5.0]) }
  else if (mode === 'faster') { va = rng.pick([4, 6, 8, 10]); vb = va + rng.pick([6, 9, 12]); t = rng.pick([3.0, 4.0, 6.0]) }
  else if (mode === 'turn') { va = rng.pick([4, 6, 8]); vb = -rng.pick([2, 4, 6, 8]); t = rng.pick([2.0, 4.0, 5.0]) }
  else { va = 0; vb = rng.pick([90, 100, 108, 72]) / 3.6; t = rng.pick([6.0, 8.0, 10, 12]) }
  const a = (vb - va) / t
  const what = mode === 'turn' ? 'changing direction' : Math.abs(vb) > Math.abs(va) ? 'speeding up' : 'slowing down'
  const obj = mode === 'turn' ? 'A ball rolled up a ramp' : rng.pick(['A car', 'A cyclist', 'A sprinter', 'A train', 'A hockey puck'])
  const axT = mode === 'turn' ? { pos: 'up the ramp', neg: 'down the ramp' } : ax
  const vTxt = (v: number) => (v === 0 ? 'rest' : mode === 'kmh' ? `${gv(v * 3.6, 3)} km/h [${axT.pos}]` : vq(v, 'm/s', axT))
  const steps: PStep[] = []
  if (mode === 'kmh')
    steps.push({ ask: 'Step 1: the final velocity in m/s', choices: textChoices(rng, vq(vb, 'm/s', axT, 3), [[vq(vb * 3.6 * 3.6, 'm/s', axT, 3), 'Multiply by fractions equal to 1: 1000 m over 1 km, 1 h over 60 min, 1 min over 60 s.'], [vq((vb * 3.6) / 60, 'm/s', axT, 3), 'Divide by 3.6, not 60.']], () => [vq(vb * 1.1, 'm/s', axT, 3), 'Divide by 3.6.']), show: showLine(toMs(gv(vb * 3.6, 3), vb)) })
  steps.push(
    {
      ask: `Step ${steps.length + 1}: the acceleration`,
      choices: textChoices(rng, vq(a, 'm/s²', axT), [
        [vq(-a, 'm/s²', axT), 'Acceleration = (final velocity − initial velocity) ÷ time. Keep the signs.'],
        [vq((Math.abs(vb) + Math.abs(va)) / t === Math.abs(a) ? (Math.abs(vb) - Math.abs(va)) / t || 1 : (Math.abs(vb) + Math.abs(va)) / t, 'm/s²', axT), 'Subtract with signs: final − initial.'],
        [vq((vb - va) * t, 'm/s²', axT), 'Divide the change in velocity by the time.'],
        [sq(Math.abs(a), 'm/s²'), 'Acceleration is a vector: give a direction.'],
      ]),
      show: showLine(<>a = <Frac n={`${ss(vb)} m/s − ${ss(va)} m/s`} d={`${gv(t)} s`} /> = {vq(a, 'm/s²', axT)}</>),
    },
    {
      ask: `Step ${steps.length + 2}: what is the motion doing?`,
      choices: textChoices(rng, what, [['speeding up', 'Compare the signs of v and a: the same sign means speeding up.'], ['slowing down', 'Compare the signs of v and a: opposite signs mean slowing down.'], ['changing direction', 'The velocity keeps the same direction the whole time.'], ['moving at constant velocity', 'The velocity changes, so it is accelerating.']]),
    },
  )
  return prob(
    <>{obj} goes from {mode === 'turn' ? vTxt(va) : va === 0 ? 'rest' : vTxt(va)} to {vTxt(vb)} in {gv(t)} s. Find its acceleration{mode === 'kmh' ? ' (convert to m/s first)' : ''}, and say whether it is speeding up, slowing down or changing direction.</>,
    steps,
    [
      ...(mode === 'kmh' ? [{ math: toMs(gv(vb * 3.6, 3), vb), note: 'multiply by fractions equal to 1; m/s² needs m/s' }] : []),
      { math: <>a = <Frac n={<>{v2} − {v1}</>} d="Δt" /> = <Frac n={`${ss(vb)} − ${ss(va)}`} d={gv(t)} /> = {sf(a, 2)} m/s²</>, note: `let [${axT.pos}] be positive` },
      { math: <>a = {vq(a, 'm/s²', axT)}</>, note: mode === 'turn' ? 'v changes sign: it stops for an instant, then moves the other way' : (a > 0) === (va + vb > 0) ? 'a and v have the same sign: speeding up' : 'a points opposite to v: slowing down' },
    ],
  )
}

/* =================== 7. The five kinematic equations =================== */
type V5 = 'd' | 'v1' | 'v2' | 'a' | 't'
/** equation number → the variable it leaves out */
const LEAVES: Record<number, V5> = { 1: 'd', 2: 'a', 3: 'v2', 4: 'v1', 5: 't' }
const EQ: Record<number, ReactNode> = {
  1: <>{v2} = {v1} + a{T}</>,
  2: <>{D} = {half}({v1} + {v2}){T}</>,
  3: <>{D} = {v1}{T} + {half}a{T}²</>,
  4: <>{D} = {v2}{T} − {half}a{T}²</>,
  5: <>{v2}² = {v1}² + 2a{D}</>,
}
const NAME: Record<V5, ReactNode> = { d: D, v1: v1, v2: v2, a: 'a', t: T }
function fiveEq(rng: Rng): Problem {
  const ax = rng.pick([EW, NS, FB])
  let V1: number, A: number, t: number, V2: number
  do {
    V1 = rng.pick([0, 0, 4.0, 6.0, 8.0, 12, 15, 18, 24, 30])
    A = rng.pick([1.5, 2.0, 2.5, 3.0, 4.0, 5.0, -2.0, -3.0, -4.0, -5.0, -6.0])
    t = rng.pick([2.0, 3.0, 4.0, 5.0, 6.0, 8.0])
    V2 = V1 + A * t
  } while (V2 < 0 || (A < 0 && V1 === 0) || V2 > 60)
  const d = V1 * t + 0.5 * A * t * t
  const val: Record<V5, number> = { d, v1: V1, v2: V2, a: A, t }
  // unknown and left-out variable; never a quadratic in Δt
  let U: V5, eq: number
  do {
    U = rng.pick<V5>(['d', 'd', 'v2', 'a', 't', 'v1'])
    eq = rng.int(1, 5)
  } while (LEAVES[eq] === U || (U === 't' && (eq === 3 || eq === 4)) || (U === 'v1' && V1 === 0) || (U === 'a' && eq === 2))
  const out = LEAVES[eq]
  const known = (['v1', 'v2', 'a', 't', 'd'] as V5[]).filter((k) => k !== U && k !== out)
  const phrase: Record<V5, string> = {
    v1: V1 === 0 ? 'starts from rest' : `is moving at ${vq(V1, 'm/s', ax)}`,
    v2: V2 === 0 ? 'comes to a stop' : `reaches ${vq(V2, 'm/s', ax)}`,
    a: `accelerates uniformly at ${vq(A, 'm/s²', ax)}`,
    t: `over ${gv(t)} s`,
    d: `over a displacement of ${vq(d, 'm', ax, 3)}`,
  }
  const ask: Record<V5, string> = { d: 'its displacement', v1: 'its initial velocity', v2: 'its final velocity', a: 'its acceleration', t: 'the time it takes' }
  const unitOf: Record<V5, string> = { d: 'm', v1: 'm/s', v2: 'm/s', a: 'm/s²', t: 's' }
  const ans = (x: number, k: V5) => (k === 't' ? sq(x, 's') : k === 'd' ? vq(x, 'm', ax) : vq(x, unitOf[k], ax))
  const obj = rng.pick(['A car', 'A cyclist', 'A plane on a runway', 'A train', 'A snowboarder', 'A runner'])
  const kn = known.map((k) => phrase[k])
  const order = ['v1', 'a', 'v2', 't', 'd']
  kn.sort((p, q) => order.indexOf(known[kn.indexOf(p)]) - order.indexOf(known[kn.indexOf(q)]))
  const wrongEq = [1, 2, 3, 4, 5].filter((e) => e !== eq && LEAVES[e] !== U).slice(0, 3)
  const steps: PStep[] = [
    {
      ask: <>Step 1: you don’t know and don’t need {NAME[out]}. Which equation leaves it out?</>,
      choices: rng.shuffle([{ key: `e${eq}`, content: EQ[eq], correct: true }, ...wrongEq.map((e) => ({ key: `e${e}`, content: EQ[e], correct: false, hint: <>This one uses {NAME[LEAVES[eq]]}. Pick the equation without it.</> }))]),
      show: showLine(EQ[eq]),
    },
    {
      ask: <>Step 2: {ask[U]}</>,
      choices: textChoices(rng, ans(val[U], U), [
        [ans(U === 't' ? val[U] * 2 : -val[U], U), U === 't' ? 'Check the rearranging.' : 'Keep the signs: slowing down means a points the other way.'],
        [ans(U === 'd' ? V2 * t : U === 'v2' ? V1 + A : U === 'a' ? (V2 - V1) * t || 1 : U === 'v1' ? V2 + A * t : (V2 + V1) / A || 1, U), 'Square only Δt, and multiply by every factor.'],
        [ans(U === 'd' ? V1 * t + A * t * t : U === 'v2' ? Math.sqrt(Math.abs(V1 * V1 + A * d)) : U === 'a' ? (V2 - V1) / (2 * t) || 2 : U === 'v1' ? Math.sqrt(Math.abs(V2 * V2 + 2 * A * d)) : d / (V2 || 1), U), <>Keep the {half} and the 2 in the right places.</>],
      ], () => [ans(nearby(rng, val[U] || 1), U), 'Substitute carefully, then solve.']),
    },
  ]
  return prob(
    <>{obj} {kn.slice(0, -1).join(', ')}{kn.length > 1 ? ' and ' : ''}{kn[kn.length - 1]}. Find {ask[U]}. Let [{ax.pos}] be positive.</>,
    steps,
    [
      { math: <>known: {known.map((k, i) => <span key={k}>{i > 0 && ', '}{NAME[k]} = {k === 't' ? `${gv(t)} s` : `${sf(val[k], k === 'd' ? 3 : 2)} ${unitOf[k]}`}</span>)}</>, note: <>need {NAME[U]}; not needed: {NAME[out]}</> },
      { math: EQ[eq], note: `equation ${eq} is the one without ${out === 'd' ? 'Δd' : out === 't' ? 'Δt' : out}` },
      { math: <>{NAME[U]} = {ans(val[U], U)}</>, note: 'substitute, solve, and give the direction' },
    ],
    () => {
      const ok = close(V2, V1 + A * t) && close(d, ((V1 + V2) / 2) * t) && close(d, V2 * t - 0.5 * A * t * t) && close(V2 * V2, V1 * V1 + 2 * A * d)
      return ok ? null : 'inconsistent'
    },
  )
}

/* =================== 8. Free fall =================== */
function freeFall(rng: Rng): Problem {
  const g = 9.8
  const mode = rng.pick(['drop', 'up', 'down'] as const)
  if (mode === 'drop') {
    const h = rng.pick([12.0, 15.0, 18.0, 20.0, 25.0, 30.0, 35.0, 40.0, 45.0, 50.0, 60.0, 75.0, 80.0, 90.0])
    const t = Math.sqrt((2 * h) / g), v = Math.sqrt(2 * g * h)
    const steps: PStep[] = [
      { ask: 'Step 1: the time to reach the ground', choices: textChoices(rng, sq(t, 's'), [[sq((2 * h) / g, 's'), 'Take the square root at the end.'], [sq(Math.sqrt(h / g), 's'), <>Δd = {half}aΔt², so Δt = √(<Frac n="2Δd" d="a" />).</>], [sq(h / g, 's'), <>Use Δd = v₁Δt + {half}aΔt² with v₁ = 0.</>]]), show: showLine(`Δt = √(2(${h.toFixed(1)}) ÷ 9.8) = ${sf(t, 2)} s`) },
      { ask: 'Step 2: the velocity just before impact', choices: textChoices(rng, vq(v, 'm/s', UD), [[vq(-v, 'm/s', UD), 'It is falling: the velocity points down.'], [vq(g * h, 'm/s', UD), 'Use v₂² = v₁² + 2aΔd, then take the square root.'], [vq(2 * g * h, 'm/s', UD), 'Take the square root of v₂².']]) },
    ]
    return prob(
      <>A rock is dropped from a {h.toFixed(1)} m cliff. Ignore air resistance. Find the time to reach the ground and its velocity just before impact.</>,
      steps,
      [
        { math: <>v<sub>1</sub> = 0, a = +9.8 m/s², Δd = +{h.toFixed(1)} m</>, note: '“dropped” means v₁ = 0; let down be positive' },
        { math: <>Δd = {half}aΔt² ⇒ Δt = <Sqrt><Frac n={`2(${h.toFixed(1)})`} d="9.8" /></Sqrt> = {sq(t, 's')}</>, note: 'equation 3 with v₁ = 0' },
        { math: <>{v2} = √(2(9.8)({h.toFixed(1)})) = {vq(v, 'm/s', UD)}</>, note: 'equation 5' },
      ],
    )
  }
  if (mode === 'up') {
    const v = rng.pick([9.8, 14.7, 19.6, 24.5, 8.0, 10.0, 12.0, 15.0, 16.0, 18.0, 20.0, 22.0, 25.0])
    const tUp = v / g, hMax = (v * v) / (2 * g)
    const steps: PStep[] = [
      { ask: 'Step 1: the time to reach the top', choices: textChoices(rng, sq(tUp, 's'), [[sq(2 * tUp, 's'), 'That’s the whole flight. At the top, v₂ = 0: use v₂ = v₁ + aΔt.'], [sq(v * g, 's'), 'Divide: Δt = v₁ ÷ 9.8.'], [sq(Math.sqrt(v / g), 's'), 'Use v₂ = v₁ + aΔt with v₂ = 0.']]), show: showLine(`0 = ${v} + (−9.8)Δt ⇒ Δt = ${sf(tUp, 2)} s`) },
      { ask: 'Step 2: the maximum height', choices: textChoices(rng, vq(hMax, 'm', UD), [[vq(v * v / g, 'm', UD), 'Δd = (v₂² − v₁²) ÷ 2a: don’t forget the 2.'], [vq(v * tUp, 'm', UD), 'The speed changes on the way up: use v₂² = v₁² + 2aΔd.'], [vq(v / (2 * g), 'm', UD), 'Square v₁.']]) },
      { ask: 'Step 3: the total time until it comes back to the thrower’s hand', choices: textChoices(rng, sq(2 * tUp, 's'), [[sq(tUp, 's'), 'That’s only the trip up. The trip down takes the same time.'], [sq(4 * tUp, 's'), 'Up and down take the same time: double the time up.'], [sq(tUp + 1, 's'), 'By symmetry, the trip down takes as long as the trip up.']]) },
    ]
    return prob(
      <>A ball is thrown straight up at {v} m/s. Ignore air resistance. Find the time to reach the top, the maximum height, and the total time until it returns to the thrower’s hand.</>,
      steps,
      [
        { math: <>v<sub>1</sub> = +{v} m/s, a = −9.8 m/s², v<sub>2</sub> = 0 at the top</>, note: 'let up be positive; the acceleration is 9.8 m/s² [down] even at the top' },
        { math: <>{v2} = {v1} + aΔt ⇒ Δt = <Frac n={`0 − ${v}`} d="−9.8" /> = {sq(tUp, 's')}</>, note: 'equation 1' },
        { math: <>{D} = <Frac n={<>{v2}² − {v1}²</>} d="2a" /> = <Frac n={`0 − ${v}²`} d="2(−9.8)" /> = {vq(hMax, 'm', UD)}</>, note: 'equation 5' },
        { math: <>total time = 2 × {sf(tUp, 2)} s = {sq(2 * tUp, 's')}</>, note: 'symmetry: the trip down takes as long as the trip up' },
      ],
    )
  }
  const v = rng.pick([2.0, 3.0, 4.0, 5.0, 6.0, 7.0, 8.0, 10]), h = rng.pick([12, 15, 18, 20, 25, 30, 35, 40, 50])
  const vf = Math.sqrt(v * v + 2 * g * h), t = (vf - v) / g
  const steps: PStep[] = [
    { ask: 'Step 1: the velocity when it hits the water', choices: textChoices(rng, vq(vf, 'm/s', UD), [[vq(Math.sqrt(2 * g * h), 'm/s', UD), 'It was thrown down, so v₁ isn’t 0.'], [vq(v + Math.sqrt(2 * g * h), 'm/s', UD), 'Square v₁ before adding: v₂² = v₁² + 2aΔd.'], [vq(-vf, 'm/s', UD), 'It is moving down.']]), show: showLine(`v₂ = √(${v}² + 2(9.8)(${h})) = ${sf(vf, 2)} m/s`) },
    { ask: 'Step 2: the time it takes', choices: textChoices(rng, sq(t, 's'), [[sq(vf / g, 's'), 'Subtract v₁ first: Δt = (v₂ − v₁) ÷ a.'], [sq(Math.sqrt((2 * h) / g), 's'), 'That would be dropped from rest; this ball was thrown.'], [sq((vf + v) / g, 's'), 'Δt = (v₂ − v₁) ÷ a.']]) },
  ]
  return prob(
    <>A ball is thrown straight down at {gv(v)} m/s from a bridge {h} m above the water. Ignore air resistance. Find its velocity when it hits the water and the time it takes.</>,
    steps,
    [
      { math: <>v<sub>1</sub> = +{gv(v)} m/s, a = +9.8 m/s², Δd = +{h} m</>, note: 'it only moves down: let down be positive' },
      { math: <>{v2} = √({v1}² + 2aΔd) = √({gv(v)}² + 2(9.8)({h})) = {vq(vf, 'm/s', UD)}</>, note: 'equation 5' },
      { math: <>Δt = <Frac n={<>{v2} − {v1}</>} d="a" /> = <Frac n={`${sf(vf, 3)} − ${gv(v)}`} d="9.8" /> = {sq(t, 's')}</>, note: 'equation 1, with the unrounded v₂' },
    ],
  )
}

/* =================== 9–10. Adding displacement vectors in two dimensions =================== */
const DIRS = ['E', 'N', 'W', 'S'] as const
type Dir = (typeof DIRS)[number]
const ANG: Record<Dir, number> = { E: 0, N: 90, W: 180, S: 270 }
const rad = (d: number) => (d * Math.PI) / 180
/** "[E 53° N]": start facing the first direction, turn θ toward the second */
const comp = (from: Dir, th: number, to: Dir) => `[${from} ${Math.round(th)}° ${to}]`
/** the compass name of a standard-position angle, measured from the E–W line */
function compass(phi: number): string {
  const p = ((phi % 360) + 360) % 360
  const x = Math.cos(rad(p)), y = Math.sin(rad(p))
  return comp(x >= 0 ? 'E' : 'W', (Math.atan(Math.abs(y) / Math.abs(x)) * 180) / Math.PI, y >= 0 ? 'N' : 'S')
}
function vecRight(rng: Rng): Problem {
  const [p, q] = rng.pick([[3.0, 4.0], [6.0, 8.0], [5.0, 12], [2.0, 3.0], [4.0, 6.5], [1.5, 2.5], [7.0, 3.0], [12, 9.0]])
  const ew: Dir = rng.pick(['E', 'W']), ns: Dir = rng.pick(['N', 'S'])
  const first = rng.chance(0.5)
  const a = p, b = q // a along E–W, b along N–S
  const R = Math.hypot(a, b)
  const th = (Math.atan(b / a) * 180) / Math.PI
  const withTime = rng.chance(0.5)
  const hrs = rng.pick([0.50, 1.5, 2.0, 2.5])
  const legs = first ? `${sf(a, 2)} km [${ew}], then ${sf(b, 2)} km [${ns}]` : `${sf(b, 2)} km [${ns}], then ${sf(a, 2)} km [${ew}]`
  const ans = `${sf(R, 2)} km ${comp(ew, th, ns)}`
  const steps: PStep[] = [
    { ask: 'Step 1: the size of the displacement', choices: textChoices(rng, sq(R, 'km'), [[sq(a + b, 'km'), 'That is the distance. Displacement is the hypotenuse: R = √(a² + b²).'], [sq(Math.abs(a - b) || 1, 'km'), 'The legs are at 90°: use Pythagoras.'], [sq(a * a + b * b, 'km'), 'Take the square root.']]), show: showLine(`R = √(${sf(a, 2)}² + ${sf(b, 2)}²) = ${sf(R, 2)} km`) },
    { ask: 'Step 2: the displacement with its direction', choices: textChoices(rng, ans, [[`${sf(R, 2)} km ${comp(ns, th, ew)}`, `θ = tan⁻¹(${sf(b, 2)} ÷ ${sf(a, 2)}) is measured from the ${ew}–${ew === 'E' ? 'W' : 'E'} line: [${ew} θ ${ns}].`], [`${sf(R, 2)} km ${comp(ew, 90 - th, ns)}`, 'Use tan θ = opposite ÷ adjacent from the [' + ew + '] side.'], [`${sf(R, 2)} km ${comp(ew, th, ns === 'N' ? 'S' : 'N')}`, 'Sketch it: which way does the second leg go?'], [`${sf(R, 2)} km ${comp(ew === 'E' ? 'W' : 'E', th, ns)}`, 'Sketch it tip-to-tail.']]), show: showLine(`θ = tan⁻¹(${sf(b, 2)} ÷ ${sf(a, 2)}) = ${Math.round(th)}° ⇒ ${ans}`) },
    { ask: <>Step 3: the same direction written from [{ns}]</>, choices: textChoices(rng, comp(ns, 90 - th, ew), [[comp(ns, th, ew), 'The two angles add to 90°.'], [comp(ew, 90 - th, ns), `Start from [${ns}] this time.`], [comp(ns, 90 - th, ew === 'E' ? 'W' : 'E'), `The turn is still toward [${ew}].`]]) },
  ]
  if (withTime) steps.push({ ask: <>Step 4: the average velocity if the trip takes {sf(hrs, 2)} h</>, choices: textChoices(rng, `${sf(R / hrs, 2)} km/h ${comp(ew, th, ns)}`, [[`${sf((a + b) / hrs, 2)} km/h ${comp(ew, th, ns)}`, 'Average velocity uses the displacement, not the distance.'], [`${sf(R * hrs, 2)} km/h ${comp(ew, th, ns)}`, 'Divide by the time.'], [`${sf(R / hrs, 2)} km/h`, 'Velocity needs the direction too.']]) })
  return prob(
    <>A hiker walks {legs}{withTime ? `, taking ${sf(hrs, 2)} h in all` : ''}. Find the displacement{withTime ? ' and the average velocity' : ''}.</>,
    steps,
    [
      { math: <>R = √({sf(a, 2)}² + {sf(b, 2)}²) = {sq(R, 'km')}</>, note: 'tip-to-tail, the two legs make a right triangle' },
      { math: <>θ = tan⁻¹(<Frac n={sf(b, 2)} d={sf(a, 2)} />) = {Math.round(th)}°</>, note: `measured from the [${ew}] line, toward [${ns}]` },
      { math: <>{D} = {ans} = {sf(R, 2)} km {comp(ns, 90 - th, ew)}</>, note: 'the two ways of naming it add to 90°' },
      ...(withTime ? [{ math: <>v = <Frac n={`${sf(R, 2)} km`} d={`${sf(hrs, 2)} h`} /> = {sf(R / hrs, 2)} km/h {comp(ew, th, ns)}</>, note: 'same direction as the displacement' }] : []),
    ],
    () => (close(R * Math.cos(rad(th)), a) ? null : 'bad'),
  )
}
function vecOblique(rng: Rng): Problem {
  const d1: Dir = rng.pick([...DIRS])
  const left = rng.chance(0.5)
  const i1 = DIRS.indexOf(d1)
  const turnTo = DIRS[(i1 + (left ? 1 : 3)) % 4]
  const a = rng.pick([5.0, 6.0, 8.0, 9.0, 10, 12]), b = rng.pick([2.0, 3.0, 4.0, 5.0].filter((x) => x < a))
  // second leg: [A θ B] where the turn from leg 1 is δ (between 20° and 160°, never 90°)
  let delta: number
  do delta = rng.pick([30, 40, 45, 50, 60, 70, 110, 120, 130, 135, 140, 150])
  while (delta === 90)
  const phi1 = ANG[d1], phi2 = phi1 + (left ? delta : -delta)
  // write leg 2 from the nearest of the four axes
  const p2 = ((phi2 % 360) + 360) % 360
  const base = DIRS.reduce((best, d) => (Math.abs(((p2 - ANG[d] + 540) % 360) - 180) < Math.abs(((p2 - ANG[best] + 540) % 360) - 180) ? d : best), 'E' as Dir)
  const off = ((p2 - ANG[base] + 540) % 360) - 180
  const leg2Dir = Math.abs(off) < 1e-9 ? `[${base}]` : comp(base, Math.abs(off), DIRS[(DIRS.indexOf(base) + (off > 0 ? 1 : 3)) % 4])
  const C = 180 - delta // the angle inside the triangle, between the two legs
  const R = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(rad(C)))
  const th = (Math.asin((b * Math.sin(rad(C))) / R) * 180) / Math.PI
  const ans = `${sf(R, 2)} km ${comp(d1, th, turnTo)}`
  const steps: PStep[] = [
    { ask: 'Step 1: the angle inside the triangle between the two legs', choices: textChoices(rng, `${C}°`, [[`${delta}°`, 'Draw tip-to-tail: the angle inside the triangle is 180° minus the turn.'], [`${90 - (delta % 90)}°`, 'Sketch both legs tip-to-tail first.'], [`${(180 + delta) % 360}°`, 'The angle inside a triangle is less than 180°.']], () => [`${Math.abs(90 - C) || 45}°`, 'Sketch it.']), show: showLine(`C = 180° − ${delta}° = ${C}°`) },
    { ask: 'Step 2: the size of the displacement (cosine law)', choices: textChoices(rng, sq(R, 'km'), [[sq(Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(rad(delta))), 'km'), 'Use the angle inside the triangle in the cosine law.'], [sq(Math.hypot(a, b), 'km'), 'The legs are not at 90°: use the cosine law.'], [sq(a + b, 'km'), 'That’s the distance, not the displacement.']]), show: showLine(`R² = ${sf(a, 2)}² + ${sf(b, 2)}² − 2(${sf(a, 2)})(${sf(b, 2)})cos ${C}° ⇒ R = ${sf(R, 2)} km`) },
    { ask: 'Step 3: the displacement with its direction (sine law)', choices: textChoices(rng, ans, [[`${sf(R, 2)} km ${comp(d1, th, DIRS[(i1 + (left ? 3 : 1)) % 4])}`, `Sketch it: the second leg pulls toward [${turnTo}].`], [`${sf(R, 2)} km ${comp(d1, 90 - th, turnTo)}`, `θ is the angle at the start, between [${d1}] and the resultant: sin θ ÷ ${sf(b, 2)} = sin C ÷ R.`], [`${sf(R, 2)} km ${comp(turnTo, th, d1)}`, `θ is measured from the first leg’s direction, [${d1}].`]]) },
  ]
  return prob(
    <>A boat travels {sf(a, 2)} km [{d1}], then {sf(b, 2)} km {leg2Dir}. Find its displacement.</>,
    steps,
    [
      { math: <>the second leg turns {delta}° from [{d1}], so the angle inside the triangle is 180° − {delta}° = {C}°</>, note: 'sketch it tip-to-tail first' },
      { math: <>R² = {sf(a, 2)}² + {sf(b, 2)}² − 2({sf(a, 2)})({sf(b, 2)})cos {C}° ⇒ R = {sq(R, 'km')}</>, note: 'cosine law' },
      { math: <><Frac n="sin θ" d={sf(b, 2)} /> = <Frac n={`sin ${C}°`} d={sf(R, 3)} /> ⇒ θ = {Math.round(th)}°</>, note: 'sine law: θ is the angle at the start' },
      { math: <>{D} = {ans}</>, note: `from [${d1}], turned toward [${turnTo}]` },
    ],
    () => {
      const x = a * Math.cos(rad(phi1)) + b * Math.cos(rad(phi2)), y = a * Math.sin(rad(phi1)) + b * Math.sin(rad(phi2))
      if (!close(Math.hypot(x, y), R, 1e-6)) return 'cos law'
      const ang = (Math.atan2(y, x) * 180) / Math.PI
      const want = phi1 + (left ? th : -th)
      return Math.abs(((ang - want + 540) % 360) - 180) < 1e-6 ? null : `direction ${compass(ang)}`
    },
  )
}

export const kinematicsKinds: Kind[] = [
  { id: 'kdist', test: 'all', label: 'Distance & displacement', group: 'Kinematics', make: distDisp },
  { id: 'kspeed', test: 'all', label: 'Speed vs. velocity', group: 'Kinematics', make: speedVel },
  { id: 'kconv', test: 'all', label: 'km/h ↔ m/s', group: 'Kinematics', make: convert },
  { id: 'kdt', test: 'all', label: 'Position–time graphs', group: 'Kinematics', make: dtGraph },
  { id: 'kaccel', test: 'all', label: 'Acceleration', group: 'Kinematics', make: accel },
  { id: 'kvt', test: 'all', label: 'Velocity–time graphs', group: 'Kinematics', make: vtGraph },
  { id: 'keq', test: 'all', label: 'Five kinematic equations', group: 'Kinematics', make: fiveEq },
  { id: 'kfall', test: 'all', label: 'Free fall', group: 'Kinematics', make: freeFall },
  { id: 'kvec', test: 'all', label: 'Vectors at 90°', group: 'Kinematics', make: vecRight },
  { id: 'kvecob', test: 'all', label: 'Vectors at any angle', group: 'Kinematics', make: vecOblique },
]

