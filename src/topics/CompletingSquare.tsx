import { useState } from 'react'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { B, Button, C, Callout, Derivation, Eq, Frac, H, Hint, Slider, Stage, Step } from '../components/ui'
import { useTween } from '../lib/hooks'
import { clamp, lerp, num, signed } from '../lib/math'

const XL = 130
const UL = 18
const O = { x: 40, y: 30 }

const CAPTIONS = [
  'Start with x² + bx: one x² tile and b strips of x.',
  'Cut the strips into two equal groups: half on the right, half along the bottom.',
  'It is almost a square, but one corner is missing.',
  'Fill in the corner, and you have a perfect square!',
]

function Tiles({ b, phase }: { b: number; phase: number }) {
  const h = b / 2
  const s = clamp(phase, 0, 1)
  const corner = clamp(phase - 1, 0, 1)
  const fill = clamp(phase - 2, 0, 1)
  const edge = 'var(--color-panel-2)'

  return (
    <svg viewBox="0 0 400 400">
      <rect x={O.x} y={O.y} width={XL} height={XL} fill="var(--color-side-a)" fillOpacity={0.85} stroke={edge} strokeWidth={2} />
      <text x={O.x + XL / 2} y={O.y + XL / 2 + 9} textAnchor="middle" fontSize={26} fontWeight={700} fill="var(--color-page)" className="math">x²</text>

      {Array.from({ length: b }, (_, i) => {
        let tx = O.x + XL + i * UL
        let ty = O.y
        let rot = 0
        if (i >= h) {
          const j = i - h
          tx = lerp(tx, O.x, s)
          ty = lerp(ty, O.y + XL + (j + 1) * UL, s)
          rot = lerp(0, -90, s)
        }
        return (
          <rect
            key={i}
            width={UL}
            height={XL}
            transform={`translate(${tx},${ty}) rotate(${rot})`}
            fill="var(--color-side-c)"
            fillOpacity={0.85}
            stroke={edge}
            strokeWidth={2}
          />
        )
      })}

      {/* the missing corner */}
      <rect
        x={O.x + XL}
        y={O.y + XL}
        width={h * UL}
        height={h * UL}
        fill="none"
        stroke="var(--color-hi)"
        strokeWidth={2.5}
        strokeDasharray="6 4"
        opacity={corner}
      />
      {Array.from({ length: h * h }, (_, k) => (
        <rect
          key={k}
          x={O.x + XL + (k % h) * UL}
          y={O.y + XL + Math.floor(k / h) * UL}
          width={UL}
          height={UL}
          fill="var(--color-side-b)"
          stroke={edge}
          strokeWidth={2}
          opacity={fill}
        />
      ))}
      <text x={O.x + XL + (h * UL) / 2} y={O.y + XL + h * UL + 22} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--color-hi)" opacity={corner * (1 - fill)}>
        missing: {h}² = {h * h}
      </text>

      {/* side labels once it's a square */}
      <g opacity={s} fontSize={16} fontWeight={700} className="math" textAnchor="middle">
        <text x={O.x + XL / 2} y={O.y - 10} fill="var(--color-ink)">x</text>
        <text x={O.x + XL + (h * UL) / 2} y={O.y - 10} fill="var(--color-side-b)">+{h}</text>
        <text x={O.x + XL + h * UL + 18} y={O.y + XL / 2} fill="var(--color-ink)">x</text>
        <text x={O.x + XL + h * UL + 22} y={O.y + XL + (h * UL) / 2 + 5} fill="var(--color-side-b)">+{h}</text>
      </g>
    </svg>
  )
}

function Parabola({ b, c }: { b: number; c: number }) {
  const h = b / 2
  const k = c - h * h
  const X = (x: number) => 20 + ((x + 10) / 14) * 300
  const Y = (y: number) => 20 + ((30 - y) / 90) * 220
  const path = Array.from({ length: 141 }, (_, i) => {
    const x = -10 + i * 0.1
    return `${i ? 'L' : 'M'}${X(x)},${Y(x * x + b * x + c)}`
  }).join(' ')
  return (
    <svg viewBox="0 0 340 260" className="w-full">
      <clipPath id="cs-clip"><rect x={20} y={20} width={300} height={220} /></clipPath>
      <line x1={X(-10)} y1={Y(0)} x2={X(4)} y2={Y(0)} stroke="var(--color-line)" strokeWidth={2} />
      <line x1={X(0)} y1={Y(30)} x2={X(0)} y2={Y(-60)} stroke="var(--color-line)" strokeWidth={2} />
      <path d={path} fill="none" stroke="var(--color-accent)" strokeWidth={3} clipPath="url(#cs-clip)" />
      <circle cx={X(-h)} cy={Y(k)} r={6} fill="var(--color-hi)" />
      <text x={X(-h) + 10} y={Y(k) + 18} fontSize={13} fontWeight={700} fill="var(--color-hi)">
        vertex ({num(-h)}, {num(k)})
      </text>
    </svg>
  )
}

export function CompletingSquare() {
  const [b, setB] = useState(6)
  const [phase, setPhase] = useState(0)
  const [c, setC] = useState(5)
  const anim = useTween(phase, 1100)
  const h = b / 2

  const eq = [
    <>x² + <C>{b}x</C></>,
    <>x² + <C>{h}x</C> + <C>{h}x</C></>,
    <>x² + <C>{b}x</C> + <H>?</H></>,
    <>x² + <C>{b}x</C> + <B>{h * h}</B> = (x + <B>{h}</B>)²</>,
  ][phase]

  return (
    <TopicPage slug="completing-square">
      <Step kind="hook" title="Some quadratics are secretly squares">
        <p>
          <Eq>x² + 6x + 9</Eq> is the same as <Eq>(x + 3)²</Eq>. That's handy: a square tells you exactly where a parabola's vertex is.
          But <Eq>x² + 6x</Eq> on its own isn't a perfect square. What's missing? Let's find out with tiles.
        </p>
      </Step>

      <Step kind="play" title="Complete the square, literally">
        <Stage visual={<Tiles b={b} phase={anim} />}>
          <Slider
            label={<>b (the number of x strips)</>}
            value={b}
            min={2}
            max={12}
            step={2}
            onChange={(v) => {
              setB(v)
              setPhase(0)
            }}
            color="var(--color-side-c)"
          />
          <div className="rounded-xl bg-page/70 p-4">
            <div className="mb-1 text-xs font-bold tracking-wider text-muted uppercase">Step {phase + 1} of 4</div>
            <p className="mb-2">{CAPTIONS[phase]}</p>
            <Eq big>{eq}</Eq>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setPhase(Math.max(0, phase - 1))} disabled={phase === 0}>← Back</Button>
            {phase < 3 ? (
              <Button onClick={() => setPhase(phase + 1)}>Next step →</Button>
            ) : (
              <Button onClick={() => setPhase(0)}>↺ Again</Button>
            )}
          </div>
          <Hint>The corner always needs <Eq>(<Frac n="b" d={2} />)²</Eq> unit tiles. Try different values of b to check.</Hint>
        </Stage>
      </Step>

      <Step kind="reveal" title="From tiles to vertex form">
        <p>
          The missing corner is always <Eq>(<Frac n="b" d={2} />)²</Eq>. But we can't just add tiles to an expression for free, so we add the corner
          and take it away again. Try it with any constant <Eq>c</Eq>:
        </p>
        <div className="grid items-start gap-5 md:grid-cols-2">
          <div className="space-y-4">
            <Slider label="c (the constant)" value={c} min={-20} max={20} onChange={setC} display={signed(c)} />
            <Derivation
              key={`${b}-${c}`}
              lines={[
                { math: <>y = x² + <C>{b}x</C> {signed(c)}</>, note: 'standard form' },
                { math: <>y = x² + <C>{b}x</C> + <B>{h * h}</B> − <B>{h * h}</B> {signed(c)}</>, note: <>add and subtract the corner (<Frac n={b} d={2} />)² = {h * h}</> },
                { math: <>y = (x + <B>{h}</B>)² − {h * h} {signed(c)}</>, note: 'the first three terms are the square' },
                { math: <>y = (x + <B>{h}</B>)² {signed(c - h * h)}</>, note: 'vertex form' },
                { math: <>vertex = ({num(-h)}, {num(c - h * h)})</>, note: 'read it straight off' },
              ]}
            />
          </div>
          <div className="overflow-hidden rounded-xl border border-line bg-panel-2">
            <Parabola b={b} c={c} />
          </div>
        </div>
        <Callout>
          Shortcut: halve <Eq>b</Eq>, square it, add and subtract. It also works when <Eq>b</Eq> is odd: you just get a fraction, like{' '}
          <Eq>x² + 5x = (x + <Frac n={5} d={2} />)² − <Frac n={25} d={4} /></Eq>.
        </Callout>
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            {
              q: <>What number completes the square: <Eq>x² + 10x + ___</Eq>?</>,
              choices: ['5', '10', '25', '100'],
              answer: 2,
              explain: 'Half of 10 is 5, and 5² = 25.',
              hint: 'Halve b, then square it.',
            },
            {
              q: <>Write <Eq>x² + 8x + 20</Eq> in vertex form.</>,
              choices: ['(x + 4)² + 4', '(x + 4)² + 20', '(x + 8)² − 44', '(x − 4)² + 4'],
              answer: 0,
              explain: 'Corner = 16. x² + 8x + 16 − 16 + 20 = (x + 4)² + 4.',
            },
            {
              q: <>What is the vertex of <Eq>y = (x + 3)² − 7</Eq>?</>,
              choices: ['(3, −7)', '(−3, −7)', '(3, 7)', '(−3, 7)'],
              answer: 1,
              explain: 'x + 3 = 0 when x = −3, and then y = −7.',
              hint: 'What value of x makes the squared part zero?',
            },
          ]}
        />
      </Step>
    </TopicPage>
  )
}

