import { useRef, useState, type ReactNode } from 'react'
import { PT } from '../components/Plane'
import { ZoomGraph } from '../components/ZoomPlane'
import type { Scale } from '../lib/scale'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, Button, Callout, Derivation, Eq, Frac, Handle, Hint, Readout, Row, Segmented, Stage, Step } from '../components/ui'
import { useSvgDrag, useTween } from '../lib/hooks'
import { clamp, lerp, num } from '../lib/math'

type Fn = { id: string; label: ReactNode; inv: ReactNode; f: (x: number) => number; from: number; to: number; oneToOne: boolean }
const FNS: Fn[] = [
  { id: 'lin', label: <>𝑓(x) = 2x + 3</>, inv: <>𝑓⁻¹(x) = <Frac n="x − 3" d={2} /></>, f: (x) => 2 * x + 3, from: -6, to: 2, oneToOne: true },
  { id: 'cube', label: <>𝑓(x) = x³</>, inv: <>𝑓⁻¹(x) = ∛x</>, f: (x) => x ** 3, from: -1.9, to: 1.9, oneToOne: true },
  { id: 'sq', label: <>𝑓(x) = x²</>, inv: <>y = ±√x (not a function!)</>, f: (x) => x * x, from: -2.6, to: 2.6, oneToOne: false },
  { id: 'exp', label: <>𝑓(x) = 2ˣ</>, inv: <>𝑓⁻¹(x) = log₂ x (Grade 12!)</>, f: (x) => 2 ** x, from: -6, to: 2.6, oneToOne: true },
]

function path(fn: Fn, s: Scale, t: number, from: number, to: number) {
  let d = ''
  for (let i = 0; i <= 300; i++) {
    const x = from + ((to - from) * i) / 300
    const y = fn.f(x)
    const px = lerp(x, y, t)
    const py = lerp(y, x, t)
    if (Math.abs(px) > 40 || Math.abs(py) > 40) continue
    d += `${d ? 'L' : 'M'}${s.X(px).toFixed(1)},${s.Y(py).toFixed(1)}`
  }
  return d
}

function Mirror({ fn, x0, setX0, t, restrict }: { fn: Fn; x0: number; setX0: (v: number) => void; t: number; restrict: boolean }) {
  const svgRef = useRef<SVGSVGElement>(null)
  const from = restrict ? 0 : fn.from
  // drag positions go through the graph's current view (it can be zoomed or moved), kept here on every draw
  const view = useRef<Scale | null>(null)
  const drag = useSvgDrag(svgRef, (p) => view.current && setX0(Math.round(clamp(view.current.fromX(p.x), from, fn.to) * 10) / 10))
  const y0 = fn.f(x0)
  return (
    <ZoomGraph xMin={-6} xMax={6} yMin={-6} yMax={6} svgRef={svgRef}>
      {(s) => (
        <>
          {void (view.current = s)}
          <line x1={s.X(s.xMin)} y1={s.Y(s.xMin)} x2={s.X(s.xMax)} y2={s.Y(s.xMax)} stroke="var(--color-muted)" strokeWidth={2} strokeDasharray="7 6" />
          <text x={s.X(5.2)} y={s.Y(5.6)} fontSize={13} fill="var(--color-muted)">y = x</text>
          <path d={path(fn, s, 0, from, fn.to)} fill="none" stroke="var(--color-side-a)" strokeWidth={3.5} clipPath={s.clip} />
          {t > 0.01 && <path d={path(fn, s, t, from, fn.to)} fill="none" stroke="var(--color-side-b)" strokeWidth={3.5} clipPath={s.clip} />}
          {/* a point and its mirror image */}
          <line x1={s.X(x0)} y1={s.Y(y0)} x2={s.X(y0)} y2={s.Y(x0)} stroke="var(--color-hi)" strokeDasharray="4 4" clipPath={s.clip} />
          <circle cx={s.X(y0)} cy={s.Y(x0)} r={PT} fill="var(--color-side-b)" stroke="var(--color-page)" strokeWidth={2} clipPath={s.clip} />
          <text x={s.X(y0) + 10} y={s.Y(x0) + 18} fontSize={13} fontWeight={700} fill="var(--color-side-b)">({num(y0, 2)}, {num(x0)})</text>
          <Handle x={s.X(x0)} y={s.Y(y0)} color="var(--color-side-a)" onPointerDown={drag} />
          <text x={s.X(x0) - 10} y={s.Y(y0) - 18} textAnchor="end" fontSize={13} fontWeight={700} fill="var(--color-side-a)">({num(x0)}, {num(y0, 2)})</text>
        </>
      )}
    </ZoomGraph>
  )
}

export function InverseFunctions() {
  const [fid, setFid] = useState('lin')
  const [x0, setX0] = useState(-1)
  const [folded, setFolded] = useState(false)
  const [restrict, setRestrict] = useState(false)
  const t = useTween(folded ? 1 : 0, 1400)
  const fn = FNS.find((f) => f.id === fid)!
  const y0 = fn.f(x0)

  return (
    <TopicPage slug="inverse-functions">
      <Step kind="hook" title="Undo button">
        <p>
          To convert Celsius to Fahrenheit you multiply by <Frac n={9} d={5} />, then add 32. To go back, you <strong>undo</strong> each step in
          reverse order: subtract 32, then multiply by <Frac n={5} d={9} />. That "undo" function is called the <strong>inverse</strong>. What does it
          look like on a graph?
        </p>
      </Step>

      <Step kind="play" title="Fold the graph over y = x">
        <Stage visual={<Mirror fn={fn} x0={x0} setX0={setX0} t={t} restrict={restrict && fn.id === 'sq'} />}>
          <Segmented
            value={fid}
            onChange={(v) => {
              setFid(v)
              setX0(v === 'sq' ? 1.5 : -1)
              setRestrict(false)
            }}
            options={FNS.map((f) => ({ value: f.id, label: f.label }))}
          />
          <Button onClick={() => setFolded(!folded)}>{folded ? '↺ Unfold' : '▶ Fold over y = x'}</Button>
          <Readout>
            <Row label={<A>point on f</A>} value={`(${num(x0)}, ${num(y0, 2)})`} />
            <Row label={<B>point on the inverse</B>} value={`(${num(y0, 2)}, ${num(x0)})`} />
            <Row label="inverse" value={fn.inv} />
          </Readout>
          {fn.id === 'sq' && (
            <>
              <Callout tone="warn">
                The folded parabola is sideways: it <strong>fails the vertical line test</strong>. That's because the original fails the{' '}
                <strong>horizontal</strong> line test: two inputs (like 2 and −2) give the same output.
              </Callout>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={restrict}
                  onChange={(e) => {
                    setRestrict(e.target.checked)
                    if (e.target.checked && x0 < 0) setX0(1.5)
                  }}
                  className="accent-accent"
                />
                Fix it: restrict the domain to x ≥ 0 (then the inverse is <Eq>√x</Eq>)
              </label>
            </>
          )}
          <Hint>Drag the blue point. Its mirror always has the coordinates swapped.</Hint>
        </Stage>
      </Step>

      <Step kind="reveal" title="Swap x and y">
        <p>
          A function sends input → output. Its inverse sends output → input. So every point (<A>a</A>, <B>b</B>) on f becomes (<B>b</B>, <A>a</A>) on
          𝑓⁻¹, and swapping coordinates is exactly a <strong>reflection in the line y = x</strong>. The algebra does the same swap:
        </p>
        <Derivation
          lines={[
            { math: <>y = 2x + 3</>, note: 'write f with y' },
            { math: <>x = 2y + 3</>, note: 'swap x and y (inputs ↔ outputs)' },
            { math: <>x − 3 = 2y</>, note: 'solve for y' },
            { math: <>y = <Frac n="x − 3" d={2} /></>, note: 'divide by 2' },
            { math: <>𝑓⁻¹(x) = <Frac n="x − 3" d={2} /></>, note: 'the inverse: subtract 3, then halve, which undoes ×2 then +3' },
          ]}
        />
        <Callout>
          The inverse is a function only if the original passes the <strong>horizontal line test</strong> (no output repeats). Otherwise, restrict
          the domain first.
        </Callout>
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            { q: 'The point (2, 7) is on 𝑓. Which point is on 𝑓⁻¹?', choices: ['(−2, −7)', '(7, 2)', '(2, −7)', <>(<Frac n={1} d={2} />, <Frac n={1} d={7} />)</>], answer: 1, explain: 'Swap the coordinates.' },
            { q: <>Find the inverse of <Eq>𝑓(x) = 3x − 6</Eq>.</>, choices: [<><Frac n="x + 6" d={3} /></>, <><Frac n="x" d={3} /> − 6</>, <><Frac n={1} d="3x − 6" /></>, '3x + 6'], answer: 0, explain: <>x = 3y − 6, so 3y = x + 6, so y = <Frac n="x + 6" d={3} />.</>, hint: 'Swap x and y, then solve for y.' },
            { q: <>Is the inverse of <Eq>𝑓(x) = x² + 1</Eq> a function?</>, choices: ['Yes', 'No, unless we restrict the domain'], answer: 1, explain: '𝑓(2) = 𝑓(−2) = 5, so the inverse would send 5 to two places.' },
            { q: <>𝑓⁻¹(x) is the same as <Frac n={1} d="𝑓(x)" />.</>, choices: ['True', 'False'], answer: 1, explain: <>The ⁻¹ means "inverse function", not a reciprocal. For 𝑓(x) = 2x + 3, 𝑓⁻¹(5) = 1, but <Frac n={1} d="𝑓(5)" /> = <Frac n={1} d={13} />.</> },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
