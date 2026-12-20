import { useRef, useState } from 'react'
import { Plot } from '../components/Graph'
import { PT } from '../components/Plane'
import { ZoomGraph } from '../components/ZoomPlane'
import type { Scale } from '../lib/scale'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, Callout, C, Eq, H, Handle, Hint, Readout, Row, Segmented, Slider, Stage, Step } from '../components/ui'
import { useSvgDrag } from '../lib/hooks'
import { clamp, num, round } from '../lib/math'

/* ---------------- Function machine ---------------- */
type Rule = { id: string; label: string; outputs: (x: number) => number[] | null; isFn: boolean }
const RULES: Rule[] = [
  { id: 'lin', label: 'double, then add 1', outputs: (x) => [2 * x + 1], isFn: true },
  { id: 'sq', label: 'square it', outputs: (x) => [x * x], isFn: true },
  { id: 'root', label: 'square root', outputs: (x) => (x < 0 ? null : [Math.sqrt(x)]), isFn: true },
  { id: 'pm', label: 'both square roots (±)', outputs: (x) => (x < 0 ? null : x === 0 ? [0] : [Math.sqrt(x), -Math.sqrt(x)]), isFn: false },
]

function Machine({ rule, x }: { rule: Rule; x: number }) {
  const out = rule.outputs(x)
  return (
    <svg viewBox="0 0 560 220">
      <circle cx={60} cy={110} r={30} fill="var(--color-side-a)" />
      <text x={60} y={117} textAnchor="middle" fontSize={20} fontWeight={700} fill="var(--color-page)">{num(x)}</text>
      <text x={60} y={165} textAnchor="middle" fontSize={13} fill="var(--color-muted)">input x</text>
      <path d="M95,110 H190" stroke="var(--color-side-a)" strokeWidth={4} markerEnd="url(#arr)" />
      <defs>
        <marker id="arr" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto">
          <path d="M0,0 L10,5 L0,10 z" fill="var(--color-ink)" />
        </marker>
      </defs>
      <rect x={195} y={60} width={170} height={100} rx={14} fill="var(--color-panel)" stroke="var(--color-ink)" strokeWidth={2.5} />
      <text x={280} y={102} textAnchor="middle" fontSize={26} fontWeight={800} fill="var(--color-accent)">f</text>
      <text x={280} y={128} textAnchor="middle" fontSize={13} fill="var(--color-muted)">{rule.label}</text>
      {out === null ? (
        <text x={460} y={115} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--color-bad)">no output!</text>
      ) : (
        out.map((y, i) => {
          const cy = out.length === 1 ? 110 : 60 + i * 100
          return (
            <g key={i}>
              <path d={`M370,110 L${455},${cy}`} stroke="var(--color-side-c)" strokeWidth={4} markerEnd="url(#arr)" />
              <circle cx={495} cy={cy} r={30} fill={out.length > 1 ? 'var(--color-hi)' : 'var(--color-side-c)'} />
              <text x={495} y={cy + 6} textAnchor="middle" fontSize={17} fontWeight={700} fill="var(--color-page)">{num(y, 2)}</text>
            </g>
          )
        })
      )}
    </svg>
  )
}

/* ---------------- Vertical line test ---------------- */
type Rel = { id: string; label: string; ys: (x: number) => number[]; isFn: boolean; domain: string; range: string; draw: 'fn' | 'sideways' | 'circle'; f?: (x: number) => number }
const RELS: Rel[] = [
  { id: 'par', label: 'y = x² − 3', ys: (x) => [x * x - 3], isFn: true, domain: 'all real numbers', range: 'y ≥ −3', draw: 'fn', f: (x) => x * x - 3 },
  { id: 'side', label: 'x = y²', ys: (x) => (x < 0 ? [] : x === 0 ? [0] : [Math.sqrt(x), -Math.sqrt(x)]), isFn: false, domain: 'x ≥ 0', range: 'all real numbers', draw: 'sideways' },
  { id: 'circ', label: 'x² + y² = 16', ys: (x) => (Math.abs(x) > 4 ? [] : [Math.sqrt(16 - x * x), -Math.sqrt(16 - x * x)]), isFn: false, domain: '−4 ≤ x ≤ 4', range: '−4 ≤ y ≤ 4', draw: 'circle' },
  { id: 'abs', label: 'y = |x| − 2', ys: (x) => [Math.abs(x) - 2], isFn: true, domain: 'all real numbers', range: 'y ≥ −2', draw: 'fn', f: (x) => Math.abs(x) - 2 },
  { id: 'cub', label: 'y = x³ − 3x', ys: (x) => [x ** 3 - 3 * x], isFn: true, domain: 'all real numbers', range: 'all real numbers', draw: 'fn', f: (x) => x ** 3 - 3 * x },
]

function LineTest({ rel, lineX, setLineX }: { rel: Rel; lineX: number; setLineX: (v: number) => void }) {
  const svgRef = useRef<SVGSVGElement>(null)
  // drag positions go through the graph's current view (it can be zoomed or moved), kept here on every draw
  const view = useRef<Scale | null>(null)
  const drag = useSvgDrag(svgRef, (p) => view.current && setLineX(round(clamp(view.current.fromX(p.x), -6, 6), 1)))
  const hits = rel.ys(lineX)
  const bad = hits.length > 1

  return (
    <ZoomGraph xMin={-6} xMax={6} yMin={-6} yMax={6} svgRef={svgRef}>
      {(s) => {
        view.current = s
        return (
          <>
            {rel.draw === 'fn' && <Plot f={rel.f!} s={s} color="var(--color-accent)" />}
            {rel.draw === 'sideways' && (
              <>
                <Plot f={(x) => Math.sqrt(x)} s={s} from={0} />
                <Plot f={(x) => -Math.sqrt(x)} s={s} from={0} />
              </>
            )}
            {rel.draw === 'circle' && <circle cx={s.X(0)} cy={s.Y(0)} r={s.X(4) - s.X(0)} fill="none" stroke="var(--color-accent)" strokeWidth={3} />}
            <line x1={s.X(lineX)} y1={s.Y(s.yMax)} x2={s.X(lineX)} y2={s.Y(s.yMin)} stroke={bad ? 'var(--color-bad)' : 'var(--color-side-c)'} strokeWidth={3} />
            {hits.map((y, i) => (
              <circle key={i} cx={s.X(lineX)} cy={s.Y(y)} r={PT} fill={bad ? 'var(--color-hi)' : 'var(--color-side-c)'} stroke="var(--color-page)" strokeWidth={2} />
            ))}
            <Handle x={s.X(lineX)} y={s.Y(s.yMin + 0.06 * (s.yMax - s.yMin))} onPointerDown={drag} color={bad ? 'var(--color-bad)' : 'var(--color-side-c)'} />
          </>
        )
      }}
    </ZoomGraph>
  )
}

export function Functions() {
  const [ruleId, setRuleId] = useState('lin')
  const [x, setX] = useState(3)
  const [relId, setRelId] = useState('par')
  const [lineX, setLineX] = useState(1.5)
  const rule = RULES.find((r) => r.id === ruleId)!
  const rel = RELS.find((r) => r.id === relId)!
  const hits = rel.ys(lineX)

  return (
    <TopicPage slug="functions">
      <Step kind="hook" title="A vending machine you can trust">
        <p>
          Press B4 on a vending machine and you get chips. Every time. If B4 sometimes gave chips and sometimes gave a drink, you'd call it
          broken. In math, a rule that always gives <strong>exactly one output for each input</strong> is called a <strong>function</strong>.
        </p>
      </Step>

      <Step kind="play" title="The function machine">
        <Stage visual={<Machine rule={rule} x={x} />}>
          <label className="block text-sm font-semibold">
            Rule
            <select
              value={ruleId}
              onChange={(e) => setRuleId(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-line bg-page px-3 py-2 font-normal"
            >
              {RULES.map((r) => (
                <option key={r.id} value={r.id}>{r.label}</option>
              ))}
            </select>
          </label>
          <Slider label="input x" value={x} min={-4} max={9} onChange={setX} color="var(--color-side-a)" />
          {rule.isFn ? (
            <Callout>
              Each input gives <strong>one</strong> output, so this is a function.
              {rule.id === 'root' && <> But it has no output for negative inputs: those inputs aren't in its <strong>domain</strong>.</>}
            </Callout>
          ) : (
            <Callout tone="warn">
              One input, <strong>two</strong> outputs. Like a broken vending machine, this rule is <strong>not a function</strong>.
            </Callout>
          )}
        </Stage>
      </Step>

      <Step kind="play" title="The vertical line test">
        <Stage visual={<LineTest rel={rel} lineX={lineX} setLineX={setLineX} />}>
          <Segmented value={relId} onChange={setRelId} options={RELS.map((r) => ({ value: r.id, label: r.label }))} />
          <Hint>Drag the line left and right. Each dot is an output for the input x = {num(lineX)}.</Hint>
          <Readout>
            <Row label={<>outputs at x = {num(lineX)}</>} value={hits.length === 0 ? 'none' : hits.map((y) => num(y, 2)).join(' and ')} />
            <Row label="function?" value={rel.isFn ? <C>yes ✓</C> : <H>no ✗</H>} />
            <Row label="domain (all x)" value={rel.domain} />
            <Row label="range (all y)" value={rel.range} />
          </Readout>
          <Hint>Try to find a spot where the line hits the graph twice. For which graphs is that impossible?</Hint>
        </Stage>
      </Step>

      <Step kind="reveal" title="Why the vertical line test works">
        <p>
          A vertical line is the set of points with <strong>one</strong> x-value. If it hits the graph twice, that x has two y-values: one input,
          two outputs. So:
        </p>
        <Callout>
          A graph is a function <strong>if and only if</strong> no vertical line hits it more than once.
        </Callout>
        <p>
          We name functions with <strong>function notation</strong>: <Eq>𝑓(x) = 2x + 1</Eq> means "the rule 𝑓, applied to the input x". So{' '}
          <Eq>𝑓(<A>3</A>) = 2(<A>3</A>) + 1 = <C>7</C></Eq>. The <strong>domain</strong> is every input allowed; the <strong>range</strong> is every output
          that actually comes out.
        </p>
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            { q: <>If <Eq>𝑓(x) = x² − 4</Eq>, what is <Eq>𝑓(−3)</Eq>?</>, choices: ['−13', '5', '13', '−5'], answer: 1, explain: '(−3)² − 4 = 9 − 4 = 5.', hint: 'A negative number squared is positive.' },
            { q: 'Which is NOT a function?', choices: ['{(1, 2), (2, 3), (3, 4)}', '{(1, 2), (1, 5), (3, 4)}', '{(1, 7), (2, 7), (3, 7)}'], answer: 1, explain: 'The input 1 has two outputs, 2 and 5. Repeated outputs (like 7) are fine.' },
            { q: <>What is the domain of <Eq>𝑓(x) = √x</Eq>?</>, choices: ['all real numbers', 'x ≥ 0', 'x > 0', 'y ≥ 0'], answer: 1, explain: 'You can take the square root of 0 and positive numbers only (in real numbers).' },
            { q: 'A circle fails the vertical line test because…', choices: ['it is curved', 'some x-values have two y-values', 'it has no y-intercept'], answer: 1, explain: 'A vertical line through the middle hits the top and bottom of the circle.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
