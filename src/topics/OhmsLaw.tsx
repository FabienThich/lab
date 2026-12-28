import { useEffect, useState } from 'react'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, Button, Callout, Derivation, Eq, Frac, H, Hint, Readout, Row, Slider, Stage, Step } from '../components/ui'
import { round } from '../lib/math'

/* Physics colours: current I = sky (side-a), voltage V = amber (side-b), resistance R = pink (hi). */
const BOX = { x: 40, y: 70, w: 210, h: 230 }
const PERIM = 2 * (BOX.w + BOX.h)

/** A point on the circuit loop, s measured clockwise from the battery's + end (left side, going up). */
function onLoop(s: number) {
  let d = ((s % PERIM) + PERIM) % PERIM
  const { x, y, w, h } = BOX
  if (d < h) return { x, y: y + h - d }
  d -= h
  if (d < w) return { x: x + d, y }
  d -= w
  if (d < h) return { x: x + w, y: y + d }
  d -= h
  return { x: x + w - d, y: y + h }
}

/** The V–I graph: I across, V up. */
// square boxes: 0.5 A across and 1 V up, 12 boxes each way
const G = { x0: 306, y0: 320, w: 240, h: 240, iMax: 6, vMax: 12 }
const gx = (i: number) => G.x0 + (i / G.iMax) * G.w
const gy = (v: number) => G.y0 - (v / G.vMax) * G.h

type Reading = { v: number; i: number; r: number }

function Scene({ V, R, offset, readings }: { V: number; R: number; offset: number; readings: Reading[] }) {
  const I = V / R
  const glow = Math.min(1, (V * I) / 40)
  const dots = Array.from({ length: 18 }, (_, k) => onLoop(offset + (k * PERIM) / 18))
  const zig = Array.from({ length: 9 }, (_, k) => `${BOX.x + 60 + k * 11},${BOX.y + (k === 0 || k === 8 ? 0 : k % 2 ? -12 : 12)}`).join(' ')

  return (
    <svg viewBox="0 0 560 380">
      {/* wires */}
      <rect x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} fill="none" stroke="var(--color-muted)" strokeWidth={4} />
      {/* resistor (top) */}
      <rect x={BOX.x + 55} y={BOX.y - 20} width={98} height={40} fill="var(--color-panel-2)" />
      <rect x={BOX.x + 52} y={BOX.y - 24} width={104} height={48} rx={10} fill="var(--color-side-b)" opacity={glow * 0.35} />
      <polyline points={zig} fill="none" stroke="var(--color-hi)" strokeWidth={4} strokeLinejoin="round" />
      <text x={BOX.x + 104} y={BOX.y - 30} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--color-hi)">R = {R} Ω</text>
      {/* battery (left) */}
      <rect x={BOX.x - 22} y={BOX.y + 90} width={44} height={50} fill="var(--color-panel-2)" />
      <line x1={BOX.x - 20} y1={BOX.y + 105} x2={BOX.x + 20} y2={BOX.y + 105} stroke="var(--color-side-b)" strokeWidth={4} />
      <line x1={BOX.x - 11} y1={BOX.y + 125} x2={BOX.x + 11} y2={BOX.y + 125} stroke="var(--color-side-b)" strokeWidth={8} />
      <text x={BOX.x + 30} y={BOX.y + 120} fontSize={15} fontWeight={700} fill="var(--color-side-b)">V = {V} V</text>
      {/* ammeter (right) */}
      <circle cx={BOX.x + BOX.w} cy={BOX.y + 115} r={22} fill="var(--color-panel-2)" stroke="var(--color-side-a)" strokeWidth={3} />
      <text x={BOX.x + BOX.w} y={BOX.y + 121} textAnchor="middle" fontSize={16} fontWeight={800} fill="var(--color-side-a)">A</text>
      <text x={BOX.x + BOX.w - 30} y={BOX.y + 170} textAnchor="end" fontSize={15} fontWeight={700} fill="var(--color-side-a)">I = {round(I, 2)} A</text>
      {/* moving charges */}
      {V > 0 && dots.map((p, k) => <circle key={k} cx={p.x} cy={p.y} r={4.5} fill="var(--color-side-a)" />)}

      {/* graph */}
      {Array.from({ length: 13 }, (_, k) => k * 0.5).map((i) => (
        <g key={`i${i}`}>
          <line x1={gx(i)} y1={G.y0} x2={gx(i)} y2={G.y0 - G.h} stroke="var(--color-line)" strokeOpacity={0.6} />
          {Number.isInteger(i) && i > 0 && <text x={gx(i)} y={G.y0 + 15} textAnchor="middle" fontSize={11} fill="var(--color-muted)">{i}</text>}
        </g>
      ))}
      {Array.from({ length: 13 }, (_, v) => v).map((v) => (
        <g key={`v${v}`}>
          <line x1={G.x0} y1={gy(v)} x2={G.x0 + G.w} y2={gy(v)} stroke="var(--color-line)" strokeOpacity={0.6} />
          {v % 2 === 0 && v > 0 && <text x={G.x0 - 5} y={gy(v) + 4} textAnchor="end" fontSize={11} fill="var(--color-muted)">{v}</text>}
        </g>
      ))}
      <line x1={G.x0} y1={G.y0} x2={G.x0 + G.w} y2={G.y0} stroke="var(--color-muted)" strokeWidth={1.5} />
      <line x1={G.x0} y1={G.y0} x2={G.x0} y2={G.y0 - G.h} stroke="var(--color-muted)" strokeWidth={1.5} />
      <text x={G.x0 - 5} y={G.y0 + 15} textAnchor="end" fontSize={11} fill="var(--color-muted)">0</text>
      <text x={G.x0 + G.w / 2} y={G.y0 + 34} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--color-side-a)">current I (A)</text>
      <text x={G.x0 - 28} y={G.y0 - G.h / 2} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--color-side-b)" transform={`rotate(-90 ${G.x0 - 28} ${G.y0 - G.h / 2})`}>voltage V (V)</text>
      <line x1={gx(0)} y1={gy(0)} x2={gx(Math.min(G.iMax, G.vMax / R))} y2={gy(Math.min(G.vMax, G.iMax * R))} stroke="var(--color-hi)" strokeWidth={2} strokeDasharray="6 5" />
      {readings.map((p, k) => (
        <circle key={k} cx={gx(p.i)} cy={gy(p.v)} r={5} fill={p.r === R ? 'var(--color-hi)' : 'var(--color-muted)'} opacity={p.r === R ? 1 : 0.45} />
      ))}
      <circle cx={gx(I)} cy={gy(V)} r={7} fill="none" stroke="var(--color-ink)" strokeWidth={2} />
    </svg>
  )
}

export function OhmsLaw() {
  const [V, setV] = useState(6)
  const [R, setR] = useState(4)
  const [offset, setOffset] = useState(0)
  const [readings, setReadings] = useState<Reading[]>([])
  const I = V / R

  useEffect(() => {
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      setOffset((o) => (o + dt * I * 45) % PERIM) // speed proportional to current
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [I])

  const record = () => {
    if (readings.some((p) => p.v === V && p.r === R)) return
    setReadings([...readings, { v: V, i: I, r: R }])
  }
  const mine = readings.filter((p) => p.r === R).sort((p, q) => p.v - q.v)

  return (
    <TopicPage slug="ohms-law">
      <Step kind="hook" title="Push, flow and squeeze">
        <p>
          A circuit is like water in a pipe. The battery is a pump that gives a <B>push</B> (voltage). The charges moving around are the <A>flow</A>{' '}
          (current). A narrow pipe <H>squeezes</H> the flow (resistance). Push harder and more flows. Squeeze more and less flows. Can we find the exact rule?
        </p>
      </Step>

      <Step kind="play" title="Run the experiment">
        <Stage visual={<Scene V={V} R={R} offset={offset} readings={readings} />}>
          <Slider label={<B>voltage V (push)</B>} value={V} min={0} max={12} onChange={setV} display={`${V} V`} color="var(--color-side-b)" />
          <Slider label={<H>resistance R (squeeze)</H>} value={R} min={2} max={12} onChange={setR} display={`${R} Ω`} color="var(--color-hi)" />
          <Readout>
            <Row label={<A>current I (flow)</A>} value={`${round(I, 2)} A`} />
          </Readout>
          <div className="flex gap-2">
            <Button onClick={record}>● Record reading</Button>
            <Button variant="secondary" onClick={() => setReadings([])}>↺</Button>
          </div>
          {mine.length > 0 && (
            <table className="w-full text-center text-sm tabular-nums">
              <thead>
                <tr className="text-muted">
                  <th className="py-1 text-side-b">V</th>
                  <th className="text-side-a">I</th>
                  <th className="text-hi"><Frac n="V" d="I" /></th>
                </tr>
              </thead>
              <tbody>
                {mine.map((p) => (
                  <tr key={p.v} className="border-t border-line">
                    <td className="py-1">{p.v}</td>
                    <td>{round(p.i, 2)}</td>
                    <td className="font-semibold text-hi">{p.v === 0 ? '–' : round(p.v / p.i, 2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <Hint>Keep R fixed and record readings at several voltages. Look at the <Frac n="V" d="I" /> column. Then change R and do it again.</Hint>
        </Stage>
      </Step>

      <Step kind="reveal" title="Ohm's law from the graph">
        <Derivation
          lines={[
            { math: <>the points lie on a straight line through (0, 0)</>, note: 'double the push, double the flow' },
            { math: <>slope = <Frac n="rise" d="run" /> = <Frac n={<B>V</B>} d={<A>I</A>} /></>, note: 'rise is voltage, run is current' },
            { math: <><Frac n={<B>V</B>} d={<A>I</A>} /> = <H>R</H></>, note: 'the slope is the same for every reading with the same resistor: it is the resistance' },
            { math: <><B>V</B> = <A>I</A><H>R</H></>, note: 'multiply both sides by I' },
          ]}
        />
        <div className="grid gap-3 sm:grid-cols-3">
          <Callout>Find the voltage: <Eq><B>V</B> = <A>I</A><H>R</H></Eq></Callout>
          <Callout>Find the current: <Eq><A>I</A> = <Frac n={<B>V</B>} d={<H>R</H>} /></Eq></Callout>
          <Callout>Find the resistance: <Eq><H>R</H> = <Frac n={<B>V</B>} d={<A>I</A>} /></Eq></Callout>
        </div>
        <p>
          Units: voltage in volts (V), current in amperes (A), resistance in ohms (Ω). A steeper line on the graph means a bigger resistance: you need more
          push for the same flow.
        </p>
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            { q: 'A 9 V battery is connected to a 3 Ω resistor. What is the current?', choices: ['3 A', '6 A', '12 A', '27 A'], answer: 0, explain: <>I = <Frac n="9" d="3" /> = 3 A.</> },
            { q: 'A current of 2 A flows through a 6 Ω resistor. What voltage is needed?', choices: ['3 V', '8 V', '12 V', '4 V'], answer: 2, explain: 'V = IR = 2 × 6 = 12 V.' },
            { q: 'You double the voltage and keep the resistance the same. The current…', choices: ['halves', 'stays the same', 'doubles', 'quadruples'], answer: 2, explain: <>I = <Frac n="V" d="R" />: doubling the top doubles the answer.</> },
            { q: 'On a V–I graph, line P is steeper than line Q. Which resistor has more resistance?', choices: ['P', 'Q', 'They are equal'], answer: 0, explain: 'The slope of a V–I graph is the resistance, so the steeper line has more.', hint: <>slope = <Frac n="V" d="I" /> = R</> },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
