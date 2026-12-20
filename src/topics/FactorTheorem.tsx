import { useState } from 'react'
import { ZoomPlane } from '../components/ZoomPlane'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, C, Callout, Derivation, Eq, Frac, H, Hint, Readout, Row, Segmented, Slider, Stage, Step } from '../components/ui'

/* Colours: k (the number we divide by) = side-b, the quotient = side-a, the remainder = hi, a zero / factor found = side-c. */
const PRESETS = [
  { id: 'p1', coeffs: [1, -2, -5, 6] },
  { id: 'p2', coeffs: [2, -3, -11, 6] },
  { id: 'p3', coeffs: [1, 1, -4, -4] },
  { id: 'p4', coeffs: [1, 0, -5, 0, 4] },
]
const SUP = ['', '', '²', '³', '⁴', '⁵']
const mn = (v: number) => (v < 0 ? `−${-v}` : `${v}`)

/** a polynomial from its coefficients (highest power first), written the textbook way */
function polyText(c: number[]) {
  const deg = c.length - 1
  let out = ''
  c.forEach((k, i) => {
    if (k === 0) return
    const p = deg - i
    const abs = Math.abs(k)
    const coef = abs === 1 && p > 0 ? '' : `${abs}`
    const body = p === 0 ? `${abs}` : `${coef}x${SUP[p]}`
    out += out ? (k < 0 ? ` − ${body}` : ` + ${body}`) : k < 0 ? `−${body}` : body
  })
  return out || '0'
}
const evalP = (c: number[], x: number) => c.reduce((acc, k) => acc * x + k, 0)

/** synthetic division by (x − k): the row of products and the bottom row (quotient coefficients, then the remainder) */
function synthetic(c: number[], k: number) {
  const bottom: number[] = []
  const products: number[] = []
  c.forEach((coef, i) => {
    const prod = i === 0 ? 0 : bottom[i - 1] * k
    products.push(prod)
    bottom.push(coef + prod)
  })
  return { products, bottom, quotient: bottom.slice(0, -1), remainder: bottom[bottom.length - 1] }
}

function Graph({ c, k }: { c: number[]; k: number }) {
  // 2 units per box: every preset's bumps fit between −16 and 16. A P(k) past the edge sits on the edge, still labelled.
  const R = evalP(c, k)
  const shown = Math.max(-15.4, Math.min(15.4, R))
  return (
    <ZoomPlane xMin={-5} xMax={5} yMin={-16} yMax={16} yStep={2} yLabelEvery={2} box={22}>
      {({ pt, X, Y, path }) => (
        <>
          <path d={path((x) => evalP(c, x))} fill="none" stroke="var(--color-side-c)" strokeWidth={3} />
          <line x1={X(k)} x2={X(k)} y1={Y(0)} y2={Y(shown)} stroke="var(--color-hi)" strokeWidth={3} strokeDasharray={R === 0 ? undefined : '5 4'} />
          <circle cx={X(k)} cy={Y(0)} r={pt} fill="var(--color-side-b)" />
          <circle cx={X(k)} cy={Y(shown)} r={pt} fill={R === 0 ? 'var(--color-side-c)' : 'var(--color-hi)'} stroke="var(--color-page)" strokeWidth={2} />
          <text x={X(k) + 10} y={Y(shown) + (R > 0 ? 18 : -8)} fontSize={13} fontWeight={700} fill={R === 0 ? 'var(--color-side-c)' : 'var(--color-hi)'} paintOrder="stroke" stroke="var(--color-panel-2)" strokeWidth={3}>
            P({mn(k)}) = {mn(R)}
          </text>
        </>
      )}
    </ZoomPlane>
  )
}

function SyntheticTable({ c, k }: { c: number[]; k: number }) {
  const { products, bottom } = synthetic(c, k)
  const cell = 'min-w-12 px-2 py-1 text-center tabular-nums'
  return (
    <div className="overflow-x-auto">
      <table className="math text-lg">
        <tbody>
          <tr>
            <td className={`${cell} border-r-2 border-line text-side-b`}>{mn(k)}</td>
            {c.map((v, i) => <td key={i} className={cell}>{mn(v)}</td>)}
          </tr>
          <tr>
            <td className={`${cell} border-r-2 border-line`} />
            {products.map((v, i) => <td key={i} className={`${cell} text-muted`}>{i === 0 ? '' : mn(v)}</td>)}
          </tr>
          <tr className="border-t-2 border-line">
            <td className={`${cell} border-r-2 border-line`} />
            {bottom.map((v, i) => (
              <td key={i} className={`${cell} font-semibold ${i === bottom.length - 1 ? (v === 0 ? 'text-side-c' : 'text-hi') : 'text-side-a'}`}>{mn(v)}</td>
            ))}
          </tr>
        </tbody>
      </table>
      <p className="mt-1 text-sm text-muted">Bring the first number down. Multiply by {mn(k)}, write it under the next number, add. Repeat.</p>
    </div>
  )
}

export function FactorTheorem() {
  const [preset, setPreset] = useState('p1')
  const [k, setK] = useState(2)
  const c = PRESETS.find((p) => p.id === preset)!.coeffs
  const { quotient, remainder } = synthetic(c, k)
  const divisor = k === 0 ? 'x' : `x ${k < 0 ? '+' : '−'} ${Math.abs(k)}`

  return (
    <TopicPage slug="factor-theorem">
      <Step kind="hook" title="A remainder without dividing">
        <p>
          Divide <Eq>x³ − 2x² − 5x + 6</Eq> by <Eq>(x − 2)</Eq>. Long division takes a whole page. But there's a shortcut: put <B>2</B> into the polynomial.
          The number you get is <strong>exactly the remainder</strong>. Why would that work?
        </p>
      </Step>

      <Step kind="play" title="Divide, and compare with P(k)">
        <Stage
          visual={<Graph c={c} k={k} />}
        >
          <Segmented value={preset} onChange={setPreset} options={PRESETS.map((p) => ({ value: p.id, label: <span className="math">{polyText(p.coeffs)}</span> }))} />
          <Slider label={<B>divide by (x − k): k</B>} value={k} min={-4} max={4} onChange={setK} display={`(${divisor})`} color="var(--color-side-b)" />
          <SyntheticTable c={c} k={k} />
          <Readout>
            <Row label={<A>quotient Q(x)</A>} value={<span className="math">{polyText(quotient)}</span>} />
            <Row label={<H>remainder</H>} value={mn(remainder)} />
            <Row label={<>P(<B>{mn(k)}</B>) on the graph</>} value={mn(evalP(c, k))} />
          </Readout>
          {remainder === 0 ? (
            <Callout>
              Remainder 0: <C>({divisor}) is a factor</C>, and the graph crosses the x-axis at x = {mn(k)}.
            </Callout>
          ) : (
            <Hint>Move k. The remainder from the table and the height of the graph at x = k always match. Find the k values that give 0.</Hint>
          )}
        </Stage>
      </Step>

      <Step kind="reveal" title="Why the remainder is P(k)">
        <p>Every division can be written as <em>divisor × quotient + remainder</em>, just like 17 = 5 × 3 + 2:</p>
        <Derivation
          lines={[
            { math: <>P(x) = (x − <B>k</B>) · <A>Q(x)</A> + <H>R</H></>, note: 'the division statement; R is a plain number because (x − k) has degree 1, so the remainder has degree 0' },
            { math: <>P(<B>k</B>) = (<B>k</B> − <B>k</B>) · <A>Q(k)</A> + <H>R</H></>, note: 'this is true for every x, so put x = k' },
            { math: <>P(<B>k</B>) = 0 · <A>Q(k)</A> + <H>R</H> = <H>R</H></>, note: 'k − k = 0 wipes out the whole quotient' },
          ]}
        />
        <Callout>
          <strong>Remainder theorem:</strong> dividing P(x) by (x − k) leaves remainder <H>P(k)</H>.
        </Callout>
        <h3 className="pt-3 font-semibold">The factor theorem</h3>
        <Derivation
          lines={[
            { math: <>(x − <B>k</B>) is a factor ⟺ the remainder is 0</>, note: 'a factor divides in exactly, like 5 into 15' },
            { math: <>⟺ P(<B>k</B>) = 0</>, note: 'by the remainder theorem' },
            { math: <>⟺ <C>x = k is a zero</C>: the graph crosses or touches the x-axis there</>, note: 'P(k) = 0 means the point (k, 0) is on the graph' },
          ]}
        />
        <h3 className="pt-3 font-semibold">Which k values are worth trying?</h3>
        <Derivation
          lines={[
            { math: <>P(x) = x³ − 2x² − 5x + 6, &nbsp;P(<B>k</B>) = 0</>, note: 'suppose k is a whole-number zero' },
            { math: <>k³ − 2k² − 5k = −6, &nbsp;so &nbsp;k(k² − 2k − 5) = −6</>, note: 'move the constant over, then factor out k' },
            { math: <>k is a factor of 6: &nbsp;±1, ±2, ±3, ±6</>, note: <>k times a whole number gives −6. That's the <strong>integral zero theorem</strong>: try the factors of the constant term</> },
          ]}
        />
        <Callout tone="warn">
          Dividing by (ax − b) instead? Its zero is x = <Frac n="b" d="a" />, so the remainder is P(<Frac n="b" d="a" />). For 2x³ − 3x² − 11x + 6, P(
          <Frac n={1} d={2} />) = 0, so (2x − 1) is a factor.
        </Callout>
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            { q: <>What is the remainder when P(x) = x³ + 2x − 5 is divided by (x − 2)?</>, choices: ['7', '−5', '0', '11'], answer: 0, explain: 'P(2) = 8 + 4 − 5 = 7.', hint: 'Substitute x = 2.' },
            { q: <>Dividing by (x + 3) means substituting…</>, choices: ['x = 3', 'x = −3', 'x = 0', 'x = 1'], answer: 1, explain: 'x + 3 = x − (−3), so k = −3.' },
            { q: <>P(4) = 0. Which must be true?</>, choices: ['(x + 4) is a factor', '(x − 4) is a factor', 'P(x) has degree 4', 'P(0) = 4'], answer: 1, explain: 'By the factor theorem, P(k) = 0 means (x − k) is a factor. Here k = 4.' },
            { q: <>Which number is <strong>not</strong> worth testing as a zero of x³ − 4x² + x + 6?</>, choices: ['1', '−1', '3', '4'], answer: 3, explain: 'Whole-number zeros must divide the constant term 6. 4 doesn’t divide 6.', hint: 'Look at the factors of the constant term.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
