import { useState } from 'react'
import { Link } from 'react-router'
import { ZoomPlane } from '../components/ZoomPlane'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, C, Callout, Derivation, Eq, Frac, Readout, Row, Segmented, Slider, Stage, Step } from '../components/ui'
import { num } from '../lib/math'

/* Colours: the exponential y = bˣ is side-a (sky), the logarithm side-c (green), the exponent (the answer a log gives)
   side-b (amber), the mirror line y = x hi (pink). */

const sub = (b: number) => String(b).replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[Number(d)])

function Mirror({ b, k }: { b: number; k: number }) {
  const v = b ** k
  return (
    <ZoomPlane xMin={-3} xMax={9} yMin={-3} yMax={9} box={22}>
      {({ pt, X, Y, path, xMin, xMax }) => (
        <>
          <line x1={X(xMin)} y1={Y(xMin)} x2={X(xMax)} y2={Y(xMax)} stroke="var(--color-hi)" strokeDasharray="6 4" />
          <path d={path((x) => b ** x)} fill="none" stroke="var(--color-side-a)" strokeWidth={2.5} />
          <path d={path((x) => (x > 0 ? Math.log(x) / Math.log(b) : NaN), 0.01, 9)} fill="none" stroke="var(--color-side-c)" strokeWidth={2.5} />
          {v <= 9.5 && (
            <>
              <line x1={X(k)} y1={Y(v)} x2={X(v)} y2={Y(k)} stroke="var(--color-muted)" strokeDasharray="3 3" />
              <circle cx={X(k)} cy={Y(v)} r={pt} fill="var(--color-side-a)" />
              <circle cx={X(v)} cy={Y(k)} r={pt} fill="var(--color-side-c)" />
              <line x1={X(v)} y1={Y(0)} x2={X(v)} y2={Y(k)} stroke="var(--color-side-b)" strokeWidth={2.5} />
            </>
          )}
          <text x={X(1.2)} y={Y(8.4)} fontSize={11} fontWeight={700} fill="var(--color-side-a)" paintOrder="stroke" stroke="var(--color-panel-2)" strokeWidth={3}>y = {b}ˣ</text>
          <text x={X(5)} y={Y(Math.log(5) / Math.log(b)) - 10} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--color-side-c)" paintOrder="stroke" stroke="var(--color-panel-2)" strokeWidth={3}>y = log{sub(b)} x</text>
        </>
      )}
    </ZoomPlane>
  )
}

export function Logarithms() {
  const [b, setB] = useState(2)
  const [k, setK] = useState(3)
  const v = b ** k

  return (
    <TopicPage slug="logarithms">
      <Step kind="hook" title="2 to what power is 32?">
        <p>
          You know <Eq>2⁵ = 32</Eq>. Asking it backwards (“2 to what power gives 32?”) is so common it gets its own name: <Eq>log₂ 32 = 5</Eq>. A logarithm is
          an exponent. Every log question is secretly the question “what power?”.
        </p>
      </Step>

      <Step kind="play" title="An exponent, seen in a mirror">
        <Stage visual={<Mirror b={b} k={k} />}>
          <Segmented value={String(b)} onChange={(x) => setB(Number(x))} options={['2', '3', '10'].map((x) => ({ value: x, label: `base ${x}` }))} />
          <Slider label={<B>exponent</B>} value={k} min={-2} max={3} step={0.5} onChange={setK} display={num(k)} color="var(--color-side-b)" />
          <Readout>
            <Row label={<A>exponential</A>} value={<span className="math">{b}<sup>{num(k)}</sup> = {num(v, 3)}</span>} />
            <Row label={<C>logarithm</C>} value={<span className="math">log{sub(b)} {num(v, 3)} = <B>{num(k)}</B></span>} />
          </Readout>
          <p className="text-base text-muted">
            The sky point (exponent, answer) and the green point (answer, exponent) are mirror images in the pink line y = x. The log graph is the
            exponential graph reflected: they are <Link to="/inverse-functions" className="text-accent underline">inverse functions</Link>.
          </p>
        </Stage>
      </Step>

      <Step kind="reveal" title="Every log law is an exponent law in disguise">
        <Derivation
          lines={[
            { math: <><C>log<sub>b</sub> x</C> = <B>y</B> means b<sup><B>y</B></sup> = x</>, note: 'the definition: a log is the exponent' },
            { math: <>let log<sub>b</sub> M = m and log<sub>b</sub> N = n, so M = b<sup>m</sup>, N = b<sup>n</sup></>, note: 'name the two exponents' },
            { math: <>MN = b<sup>m</sup> × b<sup>n</sup> = b<sup>m + n</sup></>, note: <>multiplying powers adds exponents (the <Link to="/exponential" className="text-accent underline">exponent laws</Link>)</> },
            { math: <><C>log<sub>b</sub>(MN) = log<sub>b</sub> M + log<sub>b</sub> N</C></>, note: 'product law: the exponent of MN is m + n' },
            { math: <><Frac n="M" d="N" /> = b<sup>m − n</sup>, so <C>log<sub>b</sub><Frac n="M" d="N" /> = log<sub>b</sub> M − log<sub>b</sub> N</C></>, note: 'quotient law: dividing powers subtracts exponents' },
            { math: <>M<sup>p</sup> = (b<sup>m</sup>)<sup>p</sup> = b<sup>mp</sup>, so <C>log<sub>b</sub> M<sup>p</sup> = p log<sub>b</sub> M</C></>, note: 'power law: a power of a power multiplies exponents' },
            { math: <>b<sup>y</sup> = x → y log b = log x → <C>log<sub>b</sub> x = <Frac n="log x" d="log b" /></C></>, note: 'change of base: take log (base 10) of both sides, then the power law' },
          ]}
        />
        <Callout>
          The power law is how you solve <Eq>2ˣ = 20</Eq> when 20 isn’t a power of 2: <Eq>x log 2 = log 20</Eq>, so <Eq>x = <Frac n="log 20" d="log 2" /> ≈ 4.32</Eq>.
        </Callout>
      </Step>

      <Step kind="check" title="Check yourself">
        <Quiz
          questions={[
            { q: 'What is log₃ 81?', choices: ['3', '4', '27', '9'], answer: 1, explain: '3⁴ = 81, so the exponent is 4.', hint: '3 to what power is 81?' },
            { q: 'Simplify log 4 + log 25.', choices: ['log 29', '2', '100', '10'], answer: 1, explain: 'Product law: log(4 × 25) = log 100 = 2, because 10² = 100.', hint: 'Adding logs multiplies the insides.' },
            { q: 'Solve 3ˣ = 50 (to 2 decimals).', choices: ['3.56', '16.67', '1.70', '4.00'], answer: 0, explain: <>x = <Frac n="log 50" d="log 3" /> ≈ 3.56.</>, hint: 'Take log of both sides and use the power law.' },
            { q: <>Why is log<sub>b</sub>(MN) = log<sub>b</sub> M + log<sub>b</sub> N?</>, choices: ['Logs are exponents, and multiplying powers adds the exponents', 'Because logs are linear', 'It only works for base 10', 'Because M and N are positive'], answer: 0, explain: 'If M = bᵐ and N = bⁿ then MN = bᵐ⁺ⁿ, so its log is m + n.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
