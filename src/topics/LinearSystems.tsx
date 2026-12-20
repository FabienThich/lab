import { useState } from 'react'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, Callout, Derivation, Eq, H, Readout, Row, Slider, Stage, Step } from '../components/ui'
import { num, round } from '../lib/math'

const L = 56, T = 20, W = 480, Hh = 330 // plot area
const XMAX = 10, YMAX = 150
const X = (x: number) => L + (x / XMAX) * W
const Y = (y: number) => T + Hh - (y / YMAX) * Hh

function Plot({ b1, m1, b2, m2, use }: { b1: number; m1: number; b2: number; m2: number; use: number }) {
  const hit = m1 !== m2 ? (b2 - b1) / (m1 - m2) : null
  const hitOnScreen = hit !== null && hit >= 0 && hit <= XMAX
  const ticksX = Array.from({ length: XMAX + 1 }, (_, i) => i)
  const ticksY = [0, 25, 50, 75, 100, 125, 150]

  return (
    <svg viewBox="0 0 560 400">
      <clipPath id="sys-clip">
        <rect x={L} y={T} width={W} height={Hh} />
      </clipPath>
      {ticksX.map((i) => (
        <g key={i}>
          <line x1={X(i)} y1={T} x2={X(i)} y2={T + Hh} stroke="var(--color-line)" strokeOpacity={0.6} />
          <text x={X(i)} y={T + Hh + 18} textAnchor="middle" fontSize={12} fill="var(--color-muted)">{i}</text>
        </g>
      ))}
      {ticksY.map((v) => (
        <g key={v}>
          <line x1={L} y1={Y(v)} x2={L + W} y2={Y(v)} stroke="var(--color-line)" strokeOpacity={0.6} />
          <text x={L - 8} y={Y(v) + 4} textAnchor="end" fontSize={12} fill="var(--color-muted)">${v}</text>
        </g>
      ))}
      <text x={L + W / 2} y={392} textAnchor="middle" fontSize={13} fill="var(--color-muted)">data used (GB)</text>

      <g clipPath="url(#sys-clip)">
        <line x1={X(0)} y1={Y(b1)} x2={X(XMAX)} y2={Y(b1 + m1 * XMAX)} stroke="var(--color-side-a)" strokeWidth={3.5} />
        <line x1={X(0)} y1={Y(b2)} x2={X(XMAX)} y2={Y(b2 + m2 * XMAX)} stroke="var(--color-side-b)" strokeWidth={3.5} strokeDasharray={m1 === m2 && b1 === b2 ? '10 8' : undefined} />

        {/* my usage line */}
        <line x1={X(use)} y1={T} x2={X(use)} y2={T + Hh} stroke="var(--color-muted)" strokeDasharray="4 4" />
        <circle cx={X(use)} cy={Y(b1 + m1 * use)} r={5} fill="var(--color-side-a)" />
        <circle cx={X(use)} cy={Y(b2 + m2 * use)} r={5} fill="var(--color-side-b)" />

        {hitOnScreen && (
          <>
            <circle cx={X(hit)} cy={Y(b1 + m1 * hit)} r={14} fill="var(--color-hi)" opacity={0.25} />
            <circle cx={X(hit)} cy={Y(b1 + m1 * hit)} r={7} fill="var(--color-hi)" />
          </>
        )}
      </g>
      {hitOnScreen && (
        <text x={X(hit) + 12} y={Y(b1 + m1 * hit) - 14} fontSize={14} fontWeight={700} fill="var(--color-hi)">
          ({round(hit, 1)} GB, ${round(b1 + m1 * hit, 2)})
        </text>
      )}
    </svg>
  )
}

export function LinearSystems() {
  const [b1, setB1] = useState(20)
  const [m1, setM1] = useState(10)
  const [b2, setB2] = useState(50)
  const [m2, setM2] = useState(4)
  const [use, setUse] = useState(3)

  const costA = b1 + m1 * use
  const costB = b2 + m2 * use
  const hit = m1 !== m2 ? (b2 - b1) / (m1 - m2) : null

  let verdict
  if (m1 === m2 && b1 === b2) verdict = <>The plans are <strong>identical</strong>: the lines sit on top of each other (infinitely many solutions).</>
  else if (m1 === m2) verdict = <>Same rate, different base fee: the lines are <strong>parallel</strong> and never meet (no solution). One plan is always cheaper.</>
  else if (hit! < 0) verdict = <>The lines would only meet at a <em>negative</em> amount of data, so one plan is cheaper for everyone.</>
  else verdict = <>The plans cost the same at <H>{round(hit!, 1)} GB</H>. That's the point where the lines cross.</>

  return (
    <TopicPage slug="linear-systems">
      <Step kind="hook" title="Which phone plan should you pick?">
        <p>
          <A>Plan A</A> is cheap to start but charges a lot per GB. <B>Plan B</B> costs more up front but each GB is cheaper. Which one
          is better? It depends on how much data you use, and there's one exact amount where they cost the same.
        </p>
      </Step>

      <Step kind="play" title="Design the two plans">
        <Stage visual={<Plot b1={b1} m1={m1} b2={b2} m2={m2} use={use} />}>
          <div className="space-y-2 rounded-xl border border-side-a/40 p-3">
            <div className="font-semibold text-side-a">Plan A: <Eq>C = {b1} + {m1}g</Eq></div>
            <Slider label="Base fee" value={b1} min={0} max={80} step={5} onChange={setB1} display={`$${b1}`} color="var(--color-side-a)" />
            <Slider label="Per GB" value={m1} min={0} max={15} onChange={setM1} display={`$${m1}`} color="var(--color-side-a)" />
          </div>
          <div className="space-y-2 rounded-xl border border-side-b/40 p-3">
            <div className="font-semibold text-side-b">Plan B: <Eq>C = {b2} + {m2}g</Eq></div>
            <Slider label="Base fee" value={b2} min={0} max={80} step={5} onChange={setB2} display={`$${b2}`} color="var(--color-side-b)" />
            <Slider label="Per GB" value={m2} min={0} max={15} onChange={setM2} display={`$${m2}`} color="var(--color-side-b)" />
          </div>
          <Slider label="I use" value={use} min={0} max={10} step={0.5} onChange={setUse} display={`${use} GB`} />
          <Readout>
            <Row label={<A>Plan A costs</A>} value={`$${round(costA, 2)}`} />
            <Row label={<B>Plan B costs</B>} value={`$${round(costB, 2)}`} />
            <Row label="Better for you" value={costA === costB ? 'Tie!' : costA < costB ? <A>Plan A</A> : <B>Plan B</B>} />
          </Readout>
        </Stage>
        <Callout>{verdict}</Callout>
      </Step>

      <Step kind="reveal" title="Solving it with algebra">
        <p>
          The crossing point is where <strong>both equations are true at the same time</strong>. That's what "solving a linear system" means.
          Since both plans give a cost <Eq>C</Eq>, set them equal:
        </p>
        {m1 !== m2 ? (
          <Derivation
            key={`${b1}-${m1}-${b2}-${m2}`}
            lines={[
              { math: <><A>{b1} + {m1}g</A> = <B>{b2} + {m2}g</B></>, note: 'same cost' },
              { math: <>{m1}g − {m2}g = {b2} − {b1}</>, note: 'collect g on one side' },
              { math: <>{num(m1 - m2)}g = {num(b2 - b1)}</>, note: 'simplify' },
              { math: <>g = {round(hit!, 2)}</>, note: `divide by ${num(m1 - m2)}` },
              { math: <>C = {b1} + {m1}({round(hit!, 2)}) = {round(b1 + m1 * hit!, 2)}</>, note: 'substitute back to find the cost' },
            ]}
          />
        ) : (
          <p className="text-muted">Your plans have the same per-GB rate, so the <em>g</em> terms cancel and there's no single answer. Change a rate to see the steps.</p>
        )}
        <p>
          Two lines can meet in <strong>one point</strong> (different slopes), <strong>no points</strong> (parallel), or <strong>infinitely many</strong> (same line). Try making each one happen above.
        </p>
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            {
              q: 'Gym A: $30 + $5 per visit. Gym B: $10 per visit. After how many visits do they cost the same?',
              choices: ['3', '5', '6', '10'],
              answer: 2,
              explain: '30 + 5v = 10v gives 30 = 5v, so v = 6.',
              hint: 'Set 30 + 5v equal to 10v.',
            },
            {
              q: 'Lines y = 2x + 1 and y = 2x − 4 are…',
              choices: ['crossing once', 'parallel (no solution)', 'the same line'],
              answer: 1,
              explain: 'Same slope (2), different y-intercepts: parallel.',
            },
            {
              q: 'Solve: y = x + 3 and y = −x + 7. What is the point?',
              choices: ['(2, 5)', '(5, 2)', '(4, 7)', '(3, 6)'],
              answer: 0,
              explain: 'x + 3 = −x + 7 gives 2x = 4, so x = 2, and y = 5.',
            },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
