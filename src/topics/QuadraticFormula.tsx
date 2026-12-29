import { useState } from 'react'
import { Link } from 'react-router'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, C, Callout, Eq, Frac, H, Hint, Par, Readout, Row, Slider, Sqrt, Stage, Step, Up } from '../components/ui'
import { ZoomPlane } from '../components/ZoomPlane'
import { num } from '../lib/math'

/** the same square as the Completing the Square page, now with b over a instead of a number: 0 one strip, 1 the strip cut in half, 2 the corner filled */
function Square({ stage }: { stage: number }) {
  const cut = stage > 0, filled = stage > 1
  const label = (x: number, y: number, node: React.ReactNode, color: string) => (
    <foreignObject x={x - 40} y={y - 32} width={80} height={64}>
      <div className="math grid h-full place-items-center text-[20px] font-bold" style={{ color }}><span>{node}</span></div>
    </foreignObject>
  )
  return (
    <svg viewBox="0 -14 400 314" role="img" aria-label="A square x by x with a strip on two sides and a missing corner">
      <rect x={80} y={50} width={150} height={150} fill="var(--color-side-a)" fillOpacity={0.35} stroke="var(--color-side-a)" strokeWidth={2} />
      <rect x={230} y={50} width={60} height={150} fill="var(--color-side-c)" fillOpacity={0.35} stroke="var(--color-side-c)" strokeWidth={2} />
      {/* the second half of the strip: beside the first, or moved under the square */}
      <rect x={cut ? 80 : 290} y={cut ? 200 : 50} width={cut ? 150 : 60} height={cut ? 60 : 150} fill="var(--color-side-c)" fillOpacity={0.35} stroke="var(--color-side-c)" strokeWidth={2} />
      {cut && <rect x={230} y={200} width={60} height={60} fill="var(--color-hi)" fillOpacity={filled ? 0.4 : 0} stroke="var(--color-hi)" strokeWidth={2.5} strokeDasharray="6 5" />}
      {label(155, 125, 'x²', 'var(--color-ink)')}
      {label(155, 32, 'x', 'var(--color-side-a)')}
      {label(58, 125, 'x', 'var(--color-side-a)')}
      {label(260, 22, <Frac n="b" d="2a" />, 'var(--color-side-c)')}
      {label(cut ? 52 : 320, cut ? 230 : 22, <Frac n="b" d="2a" />, 'var(--color-side-c)')}
      {cut && label(260, 230, filled ? <Frac n="b²" d="4a²" /> : '?', 'var(--color-hi)')}
    </svg>
  )
}

const half = <Frac n="b" d="2a" />
/** the picture that goes with steps 3, 4 and 5 */
const PICTURES = ['Step 3: a square and one strip', 'Step 4: half the strip on each side', 'Step 5: fill the corner']
type Line = { why: string; math: React.ReactNode }
/** the proof, for any a, b and c */
const PROOF: Line[] = [
  { why: 'Start with the equation.', math: <>ax² + bx + c = 0</> },
  { why: 'Divide every term by a, so the x² stands alone.', math: <>x² + <Frac n="b" d="a" />x + <Frac n="c" d="a" /> = 0</> },
  { why: 'Move the constant to the other side.', math: <>x² + <Frac n="b" d="a" />x = −<Frac n="c" d="a" /></> },
  { why: 'Cut the x strips in half and put one half on each side of the square. One corner is missing.', math: <>x² + <C>{half}x</C> + <C>{half}x</C> = −<Frac n="c" d="a" /></> },
  { why: 'Fill the corner, and add the same amount to the other side to keep it fair.', math: <>x² + <Frac n="b" d="a" />x + <H><Frac n="b²" d="4a²" /></H> = <H><Frac n="b²" d="4a²" /></H> − <Frac n="c" d="a" /></> },
  { why: 'The left side is a perfect square. On the right, use a common denominator.', math: <><Par>x + {half}</Par><Up>2</Up> = <Frac n="b² − 4ac" d="4a²" /></> },
  { why: 'Take the square root of both sides. A positive number has two square roots, so write ±.', math: <>x + {half} = ±<Frac n={<Sqrt>b² − 4ac</Sqrt>} d="2a" /></> },
  { why: 'Get x alone.', math: <>x = <A>−{half}</A> ± <B><Frac n={<Sqrt>b² − 4ac</Sqrt>} d="2a" /></B></> },
  { why: 'The denominators match, so write one fraction. That is the quadratic formula.', math: <C>x = <Frac n={<>−b ± <Sqrt>b² − 4ac</Sqrt></>} d="2a" /></C> },
]
/** the same steps for one equation */
const EXAMPLE: Line[] = [
  { why: 'Start with the equation. Here a = 2, b = 8 and c = 3.', math: <>2x² + 8x + 3 = 0</> },
  { why: 'Divide every term by 2.', math: <>x² + 4x + <Frac n="3" d="2" /> = 0</> },
  { why: 'Move the constant to the other side.', math: <>x² + 4x = −<Frac n="3" d="2" /></> },
  { why: 'Cut the 4x in half: 2x for each side of the square.', math: <>x² + <C>2x</C> + <C>2x</C> = −<Frac n="3" d="2" /></> },
  { why: 'Half of 4 is 2, and 2² = 4. Add 4 to both sides.', math: <>x² + 4x + <H>4</H> = <H>4</H> − <Frac n="3" d="2" /></> },
  { why: 'Write the left side as a square, and work out the right side.', math: <>(x + 2)² = <Frac n="5" d="2" /></> },
  { why: 'Take the square root of both sides.', math: <>x + 2 = ±<Sqrt><Frac n="5" d="2" /></Sqrt></> },
  { why: 'Subtract 2 from both sides.', math: <>x = <A>−2</A> ± <B><Sqrt><Frac n="5" d="2" /></Sqrt></B></> },
  { why: 'Put a = 2, b = 8 and c = 3 straight into the formula. It gives the same two roots in one line.', math: <>x = <Frac n={<>−8 ± <Sqrt>40</Sqrt></>} d="4" /></> },
]

const Lines = ({ lines }: { lines: Line[] }) => (
  <ol className="divide-y divide-line rounded-xl bg-page/70 px-4">
    {lines.map(({ why, math }, i) => (
      <li key={i} className="flex gap-3 py-4">
        <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-accent/15 text-xs font-bold text-accent">{i + 1}</span>
        <div className="min-w-0 flex-1">
          <p>{why}</p>
          <div className="mt-1 overflow-x-auto py-1 text-xl"><Eq>{math}</Eq></div>
        </div>
      </li>
    ))}
  </ol>
)

export function QuadraticFormula() {
  const [a, setA] = useState(1)
  const [b, setB] = useState(-2)
  const [c, setC] = useState(-3)
  const D = b * b - 4 * a * c
  const mid = -b / (2 * a), reach = D >= 0 ? Math.sqrt(D) / (2 * a) : 0

  return (
    <TopicPage slug="quadratic-formula">
      <Step kind="hook" title="When factoring gets stuck">
        <p>
          <Eq>x² + 8x + 15 = 0</Eq> factors, because 3 and 5 multiply to 15 and add to 8. Now try <Eq>2x² + 8x + 3 = 0</Eq>. No whole numbers work, but its
          parabola still crosses the x-axis twice. Is there a way to find those two places that works every time?
        </p>
      </Step>

      <Step kind="play" title="The roots are the same distance from the middle">
        <Stage
          visual={
            <ZoomPlane xMin={-8} xMax={8} yMin={-8} yMax={8} box={30}>
              {({ X, Y, path, pt, yMin, yMax }) => (
                <>
                  <line x1={X(mid)} x2={X(mid)} y1={Y(yMin)} y2={Y(yMax)} stroke="var(--color-side-a)" strokeWidth={2} strokeDasharray="7 5" />
                  <path d={path((x) => a * x * x + b * x + c)} fill="none" stroke="var(--color-accent)" strokeWidth={3} />
                  {D > 0 && [-1, 1].map((s) => <line key={s} x1={X(mid)} x2={X(mid + s * reach)} y1={Y(0)} y2={Y(0)} stroke="var(--color-side-b)" strokeWidth={5} />)}
                  {D >= 0 && (D > 0 ? [-1, 1] : [0]).map((s) => <circle key={s} cx={X(mid + s * reach)} cy={Y(0)} r={pt} fill="var(--color-side-c)" />)}
                </>
              )}
            </ZoomPlane>
          }
        >
          <Slider label="a" value={a} min={1} max={4} onChange={setA} />
          <Slider label="b" value={b} min={-8} max={8} onChange={setB} display={num(b)} />
          <Slider label="c" value={c} min={-8} max={8} onChange={setC} display={num(c)} />
          <Readout>
            <Row label={<A>middle</A>} value={<>x = {num(mid, 2)}</>} />
            <Row label={<B>distance to each root</B>} value={D >= 0 ? num(reach, 2) : 'none'} />
            <Row label={<C>roots</C>} value={D > 0 ? <>{num(mid - reach, 2)} and {num(mid + reach, 2)}</> : D === 0 ? num(mid, 2) : 'no real roots'} />
            <Row label="b² − 4ac" value={num(D)} />
          </Readout>
          <Hint>Change c slowly. The middle stays still while the two roots move apart, meet, or disappear. Watch b² − 4ac when that happens.</Hint>
        </Stage>
      </Step>

      <Step kind="reveal" title="Prove it: complete the square once, for every equation">
        <p>
          Start with <Eq>ax² + bx + c = 0</Eq> and get x alone. Letters stand for any numbers, so this only has to be done once: that is what a formula is.
        </p>
        <div className="grid gap-3 sm:grid-cols-3">
          {PICTURES.map((name, i) => (
            <figure key={name} className="rounded-xl border border-line bg-panel-2 p-2">
              <Square stage={i} />
              <figcaption className="pb-1 text-center text-sm text-muted">{name}</figcaption>
            </figure>
          ))}
        </div>
        <Lines lines={PROOF} />
        <h3 className="pt-3 font-semibold">The same steps with numbers</h3>
        <p>Here is the equation from the start, <Eq>2x² + 8x + 3 = 0</Eq>, solved the same way.</p>
        <Lines lines={EXAMPLE} />
        <h3 className="pt-3 font-semibold">Read the formula as a picture</h3>
        <Eq big>x = <A>−{half}</A> ± <B><Frac n={<Sqrt>b² − 4ac</Sqrt>} d="2a" /></B></Eq>
        <p>
          The <A>first part</A> is the axis of symmetry. The <B>second part</B> is how far you walk left and right to reach the roots. You can only walk that far if the
          number under the root allows it, so <Eq>b² − 4ac</Eq> has its own name: the <strong>discriminant</strong>.
        </p>
        <ul className="list-disc space-y-1 pl-6">
          <li><Eq>b² − 4ac {'>'} 0</Eq>: two real roots, one on each side of the middle.</li>
          <li><Eq>b² − 4ac = 0</Eq>: the distance is 0, so there is one root, at the vertex.</li>
          <li><Eq>b² − 4ac {'<'} 0</Eq>: no real number has a negative square, so the parabola never touches the x-axis.</li>
        </ul>
        <Callout>
          New to completing the square? See it with <Link to="/completing-square" className="text-accent underline">tiles</Link> first.
        </Callout>
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            {
              q: <>In the proof, what do you add to both sides to complete the square on <Eq>x² + <Frac n="b" d="a" />x</Eq>?</>,
              choices: [<Frac n="b" d="2a" />, <Frac n="b²" d="4a²" />, <Frac n="b²" d="a²" />, <Frac n="c" d="a" />],
              answer: 1,
              explain: <>Half of <Frac n="b" d="a" /> is <Frac n="b" d="2a" />, and its square is <Frac n="b²" d="4a²" />.</>,
              hint: 'Take half of the number in front of x, then square it.',
            },
            {
              q: <>Solve <Eq>x² + 6x + 7 = 0</Eq>.</>,
              choices: [<>x = −3 ± √2</>, <>x = 3 ± √2</>, <>x = −3 ± √8</>, <>x = −6 ± √8</>],
              answer: 0,
              explain: <>x = <Frac n="−6 ± √(36 − 28)" d="2" /> = <Frac n="−6 ± √8" d="2" />. Since √8 = 2√2, this is −3 ± √2.</>,
              hint: 'The 2a on the bottom divides both parts of the top.',
            },
            {
              q: <>How many real roots does <Eq>2x² + 3x + 5 = 0</Eq> have?</>,
              choices: ['0', '1', '2', '3'],
              answer: 0,
              explain: 'b² − 4ac = 9 − 40 = −31, which is negative.',
              hint: 'Work out b² − 4ac and look at its sign.',
            },
            {
              q: <>Why does the formula have a ± sign?</>,
              choices: ['Because b can be negative', 'Because a positive number has two square roots', 'Because a parabola can open up or down', 'Because there are two unknowns'],
              answer: 1,
              explain: 'Taking the square root of both sides gives a positive and a negative answer: one step right of the middle, and one step left.',
              hint: 'Find the step in the proof where the ± first appears.',
            },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
