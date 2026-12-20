import { useState } from 'react'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, Button, C, Callout, Derivation, Eq, Frac, Hint, Readout, Row, Slider, Stage, Step } from '../components/ui'
import { angleDelta, sectorPath } from '../lib/geom'
import { useTween } from '../lib/hooks'
import { lerp, round } from '../lib/math'

const R = 90
const CIRCLE = { x: 120, y: 150 }
const X0 = 235
const YB = 205 // bottom of the lined-up shape

function Slices({ n, t }: { n: number; t: number }) {
  const w = 360 / n // slice angle in degrees
  const s = (2 * Math.PI * R) / n // arc length of one slice
  const show = Math.max(0, (t - 0.75) / 0.25)

  return (
    <svg viewBox="0 0 600 290">
      <circle cx={CIRCLE.x} cy={CIRCLE.y} r={R} fill="none" stroke="var(--color-line)" strokeDasharray="4 4" />
      {Array.from({ length: n }, (_, k) => {
        const up = k % 2 === 0 // point up = apex at the top
        const dir0 = (k + 0.5) * w
        const dir1 = up ? 270 : 90
        const ax = lerp(CIRCLE.x, X0 + ((k + 1) * s) / 2, t)
        const ay = lerp(CIRCLE.y, up ? YB - R : YB, t)
        const dir = dir0 + angleDelta(dir0, dir1) * t
        return (
          <path
            key={k}
            d={sectorPath(ax, ay, R, dir - w / 2, w)}
            fill={up ? 'var(--color-side-a)' : 'var(--color-side-b)'}
            fillOpacity={0.85}
            stroke="var(--color-panel-2)"
            strokeWidth={n > 80 ? 0 : 1}
          />
        )
      })}

      <g opacity={show} fontWeight={700} fontSize={15}>
        <line x1={X0 + s / 4} y1={YB + 22} x2={X0 + s / 4 + Math.PI * R} y2={YB + 22} stroke="var(--color-side-c)" strokeWidth={2} />
        <text x={X0 + s / 4 + (Math.PI * R) / 2} y={YB + 42} textAnchor="middle" fill="var(--color-side-c)">≈ half the circumference = πr</text>
        <line x1={X0 - 8} y1={YB} x2={X0 - 8} y2={YB - R} stroke="var(--color-hi)" strokeWidth={2} />
        <text x={X0 - 14} y={YB - R / 2 + 5} textAnchor="end" fill="var(--color-hi)">r</text>
      </g>
      <text x={CIRCLE.x} y={CIRCLE.y + R + 26} textAnchor="middle" fontSize={13} fill="var(--color-muted)" opacity={1 - t}>
        {n} slices
      </text>
    </svg>
  )
}

export function CircleArea() {
  const [n, setN] = useState(8)
  const [lined, setLined] = useState(false)
  const t = useTween(lined ? 1 : 0, 1600)
  const bump = round(100 * (1 - Math.cos(Math.PI / n)), 1) // how far the arcs bulge, as % of r

  return (
    <TopicPage slug="circle-area">
      <Step kind="hook" title="How much pizza do you get?">
        <p>
          A 12-inch pizza and two 8-inch pizzas: which is more food? To answer, you need the area of a circle, <Eq>A = πr²</Eq>.
          But where does that formula come from? Circles have no corners to count squares with. The trick: <strong>cut it up and rearrange it</strong>.
        </p>
      </Step>

      <Step kind="play" title="Slice it and line it up">
        <Stage visual={<Slices n={n} t={t} />}>
          <Slider label="number of slices" value={n} min={4} max={400} step={2} onChange={setN} />
          <Button onClick={() => setLined(!lined)}>{lined ? '↺ Back into a circle' : '▶ Line up the slices'}</Button>
          <Readout>
            <Row label="slices" value={n} />
            <Row label="bumpiness of the edges" value={`${bump}% of r`} />
          </Readout>
          <Hint>Line up the slices, then drag the slider to more slices. What shape does it turn into?</Hint>
          <Callout>
            The more slices, the less bumpy the edges, and the shape becomes a <strong>rectangle</strong>.
          </Callout>
        </Stage>
      </Step>

      <Step kind="reveal" title="Reading the rectangle">
        <p>
          Half the crust (<A>blue</A> slices) ends up along the bottom, and the other half (<B>orange</B> slices) along the top. The height is the
          length of one slice: the radius.
        </p>
        <Derivation
          lines={[
            { math: <>circumference = 2πr</>, note: <>π is defined as <Frac n="circumference" d="diameter" />, and the diameter is 2r</> },
            { math: <>rectangle width = <C><Frac n={1} d={2} /> × 2πr = πr</C></>, note: 'half the crust is on each long side' },
            { math: <>rectangle height = r</>, note: 'the length of a slice' },
            { math: <>area = <C>πr</C> × r</>, note: 'width × height' },
            { math: <>A = πr²</>, note: 'the area of the circle' },
          ]}
        />
        <Callout tone="warn">
          This idea of cutting into infinitely many thin pieces and adding them up is the heart of <strong>calculus</strong>. You'll meet it again in Grade 12!
        </Callout>
        <p>
          The pizza: a 12-inch pizza has <Eq>r = 6</Eq>, so <Eq>A = 36π ≈ 113</Eq> in². Two 8-inch pizzas: <Eq>2 × 16π = 32π ≈ 101</Eq> in².
          The one big pizza wins!
        </p>
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            {
              q: 'What is the area of a circle with radius 10 cm?',
              choices: ['10π cm²', '20π cm²', '100π cm²', '200π cm²'],
              answer: 2,
              explain: 'A = π × 10² = 100π ≈ 314 cm².',
            },
            {
              q: 'A circle has diameter 8. What is its area?',
              choices: ['8π', '16π', '64π', '4π'],
              answer: 1,
              explain: 'The radius is 4, so A = π × 4² = 16π.',
              hint: 'The formula uses the radius, not the diameter.',
            },
            {
              q: 'If you double the radius, the area becomes…',
              choices: ['2 times bigger', '4 times bigger', 'π times bigger'],
              answer: 1,
              explain: '(2r)² = 4r², so the area is 4 times bigger.',
            },
            {
              q: 'In the rearranged slices, why is the width πr and not 2πr?',
              choices: ['Half the crust is on top, half on the bottom', 'Because π ≈ 3', 'The slices shrink'],
              answer: 0,
              explain: 'The full crust (2πr) is split between the top and bottom edges.',
            },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
