import { useState, type ReactNode } from 'react'
import { PT } from '../components/Plane'
import { ZoomGraph } from '../components/ZoomPlane'
import { type Scale } from '../lib/scale'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, Button, C, Callout, Derivation, Eq, Frac, Hint, Segmented, Slider, Stage, Step } from '../components/ui'
import { useTween } from '../lib/hooks'
import { clamp, num } from '../lib/math'

type Parent = { id: string; label: ReactNode; f: (x: number) => number; ranges: [number, number][]; keys: number[] }
const PARENTS: Parent[] = [
  { id: 'sq', label: 'x²', f: (x) => x * x, ranges: [[-15, 15]], keys: [-2, -1, 0, 1, 2] },
  { id: 'root', label: '√x', f: Math.sqrt, ranges: [[0, 400]], keys: [0, 1, 4] },
  { id: 'abs', label: '|x|', f: Math.abs, ranges: [[-200, 200]], keys: [-2, 0, 2] },
  { id: 'cube', label: 'x³', f: (x) => x ** 3, ranges: [[-7, 7]], keys: [-1, 0, 1] },
  { id: 'recip', label: <Frac n={1} d="x" />, f: (x) => 1 / x, ranges: [[-200, -0.02], [0.02, 200]], keys: [-1, 1, 2] },
]

const STAGES = [
  'The parent function.',
  'Step 1: stretch or compress horizontally (k), and flip if k is negative.',
  'Step 2: stretch or compress vertically (a), and flip if a is negative.',
  'Step 3: slide right by d and up by c.',
]

/** Apply the transformation partway: p goes 0 → 3 through the three steps. */
function partial(x: number, y: number, p: number, a: number, k: number, d: number, c: number) {
  const s1 = clamp(p, 0, 1)
  const s2 = clamp(p - 1, 0, 1)
  const s3 = clamp(p - 2, 0, 1)
  return { x: x * (1 + (1 / k - 1) * s1) + d * s3, y: y * (1 + (a - 1) * s2) + c * s3 }
}

function curve(parent: Parent, s: Scale, p: number, a: number, k: number, d: number, c: number) {
  return parent.ranges
    .map(([lo, hi]) => {
      let path = ''
      // wide ranges so the curve still reaches the edges zoomed out, sampled finely enough to stay smooth zoomed in
      for (let i = 0; i <= 4000; i++) {
        const x = lo + ((hi - lo) * i) / 4000
        const q = partial(x, parent.f(x), p, a, k, d, c)
        if (Math.abs(q.y) > 2000) continue
        path += `${path ? 'L' : 'M'}${s.X(q.x).toFixed(1)},${s.Y(q.y).toFixed(1)}`
      }
      return path
    })
    .join(' ')
}

const nonZero = (set: (v: number) => void, prev: number) => (v: number) => set(v === 0 ? (prev > 0 ? -0.5 : 0.5) : v)

export function Transformations() {
  const [pid, setPid] = useState('sq')
  const [a, setA] = useState(2)
  const [k, setK] = useState(1)
  const [d, setD] = useState(3)
  const [c, setC] = useState(-2)
  const [stage, setStage] = useState(3)
  const p = useTween(stage, 900)
  const parent = PARENTS.find((x) => x.id === pid)!

  const fname = pid === 'recip' ? <Frac n={1} d={<>{num(k)}(x {d < 0 ? '+' : '−'} {Math.abs(d)})</>} /> : null
  const inner = <>{k === 1 ? '' : k === -1 ? '−' : num(k)}(x {d < 0 ? '+' : '−'} {Math.abs(d)})</>

  return (
    <TopicPage slug="transformations">
      <Step kind="hook" title="One shape, endless graphs">
        <p>
          A thrown ball, a satellite dish and a suspension bridge cable are all the same shape: a parabola, just <strong>stretched,
          flipped or moved</strong>. Learn one parent graph and four numbers, and you can draw thousands of graphs without a table of values.
        </p>
      </Step>

      <Step kind="play" title="y = a · 𝑓(k(x − d)) + c">
        <Stage
          visual={
            <ZoomGraph xMin={-9} xMax={9} yMin={-8} yMax={8} xLabelEvery={2} yLabelEvery={2}>
              {(s) => (
                <>
                  <path d={curve(parent, s, 0, a, k, d, c)} fill="none" stroke="var(--color-muted)" strokeWidth={2} strokeDasharray="6 5" clipPath={s.clip} />
                  <path d={curve(parent, s, p, a, k, d, c)} fill="none" stroke="var(--color-accent)" strokeWidth={3.5} clipPath={s.clip} />
                  {parent.keys.map((x0) => {
                    const from = { x: x0, y: parent.f(x0) }
                    const to = partial(x0, parent.f(x0), p, a, k, d, c)
                    return (
                      <g key={x0} clipPath={s.clip}>
                        <line x1={s.X(from.x)} y1={s.Y(from.y)} x2={s.X(to.x)} y2={s.Y(to.y)} stroke="var(--color-hi)" strokeOpacity={0.5} strokeDasharray="3 3" />
                        <circle cx={s.X(from.x)} cy={s.Y(from.y)} r={PT} fill="var(--color-muted)" />
                        <circle cx={s.X(to.x)} cy={s.Y(to.y)} r={PT} fill="var(--color-hi)" />
                      </g>
                    )
                  })}
                </>
              )}
            </ZoomGraph>
          }
        >
          <Segmented value={pid} onChange={setPid} options={PARENTS.map((x) => ({ value: x.id, label: x.label }))} />
          <div className="rounded-xl bg-page/70 p-3 text-center">
            <Eq big>
              y = <A>{num(a)}</A> · {fname ?? <>𝑓(<B>{inner}</B>)</>} {c < 0 ? '−' : '+'} <C>{Math.abs(c)}</C>
            </Eq>
          </div>
          <Slider label={<A>a: vertical stretch</A>} value={a} min={-3} max={3} step={0.5} onChange={nonZero(setA, a)} color="var(--color-side-a)" />
          <Slider label={<B>k: horizontal stretch</B>} value={k} min={-3} max={3} step={0.5} onChange={nonZero(setK, k)} color="var(--color-side-b)" />
          <Slider label={<B>d: slide right</B>} value={d} min={-6} max={6} onChange={setD} color="var(--color-side-b)" />
          <Slider label={<C>c: slide up</C>} value={c} min={-6} max={6} onChange={setC} color="var(--color-side-c)" />
          <div className="rounded-xl border border-line p-3">
            <p className="mb-2 text-sm">{STAGES[stage]}</p>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setStage(0)}>From the start</Button>
              <Button onClick={() => setStage(Math.min(3, stage + 1))} disabled={stage === 3}>Next step →</Button>
            </div>
          </div>
          <Hint>Pink dots: the key points of the parent (grey), and where each one lands.</Hint>
        </Stage>
      </Step>

      <Step kind="reveal" title="Why does “x − 3” move the graph RIGHT?">
        <p>
          It feels backwards, but think about inputs. Say <Eq>𝑔(x) = 𝑓(x − 3)</Eq>. For <Eq>𝑔</Eq> to give the same output that <Eq>𝑓</Eq> gives at
          <Eq> x = 0</Eq>, you need <Eq>x − 3 = 0</Eq>, so <Eq>x = 3</Eq>. Every point has to happen 3 units <strong>later</strong>: the graph moves right.
        </p>
        <Derivation
          lines={[
            { math: <>point (x, y) is on y = 𝑓(x)</>, note: 'start with any point of the parent' },
            { math: <>need k(X − d) = x</>, note: 'the new input X must feed the same value x into f' },
            { math: <>X = <Frac n="x" d="k" /> + d</>, note: 'solve for X: divide by k, then add d' },
            { math: <>Y = a · y + c</>, note: 'the output is multiplied by a, then c is added' },
            { math: <>(x, y) → (<Frac n="x" d="k" /> + d, ay + c)</>, note: 'the mapping rule' },
          ]}
        />
        <Callout>
          Inside the brackets (<B>k</B>, <B>d</B>) changes <strong>x</strong> and does the "opposite" of what you see. Outside (<A>a</A>, <C>c</C>)
          changes <strong>y</strong> and does exactly what you see. Always stretch and flip <strong>before</strong> you slide.
        </Callout>
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            { q: <>How is <Eq>y = (x + 4)² − 1</Eq> different from <Eq>y = x²</Eq>?</>, choices: ['right 4, down 1', 'left 4, down 1', 'right 4, up 1', 'left 4, up 1'], answer: 1, explain: 'x + 4 = x − (−4), so d = −4: left 4. c = −1: down 1.', hint: 'Write x + 4 as x − (−4).' },
            { q: <>Under <Eq>y = 3f(x)</Eq>, where does the point (2, 5) go?</>, choices: ['(6, 5)', '(2, 15)', '(2, 8)', '(6, 15)'], answer: 1, explain: 'a = 3 multiplies the y-value: (2, 3 × 5).' },
            { q: <>Under <Eq>y = 𝑓(2x)</Eq>, where does the point (8, 1) go?</>, choices: ['(16, 1)', '(4, 1)', '(8, 2)', '(10, 1)'], answer: 1, explain: <>The x-value becomes <Frac n="x" d="k" /> = <Frac n={8} d={2} /> = 4: a horizontal compression.</> },
            { q: <>What does a negative <Eq>a</Eq> do?</>, choices: ['reflects in the x-axis', 'reflects in the y-axis', 'moves the graph down'], answer: 0, explain: 'Every y-value changes sign, so the graph flips upside down over the x-axis.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}

