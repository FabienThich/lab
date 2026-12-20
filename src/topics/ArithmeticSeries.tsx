import { useState } from 'react'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, Button, C, Callout, Derivation, Eq, Frac, H, Hint, Readout, Row, Slider, Stage, Step } from '../components/ui'
import { useTween } from '../lib/hooks'

function Staircase({ a, d, n, t }: { a: number; d: number; n: number; t: number }) {
  const l = a + (n - 1) * d
  const total = a + l // each column, once the copy is added
  const u = Math.min(12, 250 / total) // px per unit of height
  const cw = Math.min(36, 230 / n) // column width
  const base = 290
  const left = 30
  const shift = (n * cw + 40) * (1 - t) // copy starts off to the right
  const top = base - total * u

  return (
    <svg viewBox="0 0 560 330">
      {/* original staircase */}
      {Array.from({ length: n }, (_, i) => {
        const h = (a + i * d) * u
        return (
          <g key={`o${i}`}>
            <rect x={left + i * cw} y={base - h} width={cw - 2} height={h} fill="var(--color-side-a)" />
            {Array.from({ length: a + i * d - 1 }, (_, j) => (
              <line key={j} x1={left + i * cw} x2={left + i * cw + cw - 2} y1={base - (j + 1) * u} y2={base - (j + 1) * u} stroke="var(--color-panel-2)" strokeOpacity={0.5} />
            ))}
            {cw > 22 && <text x={left + i * cw + cw / 2 - 1} y={base + 16} textAnchor="middle" fontSize={12} fill="var(--color-side-a)">{a + i * d}</text>}
          </g>
        )
      })}
      {/* the copy, turned upside down, hanging from the top line */}
      {Array.from({ length: n }, (_, i) => {
        const h = (a + (n - 1 - i) * d) * u
        return (
          <g key={`c${i}`} transform={`translate(${shift},0)`}>
            <rect x={left + i * cw} y={top} width={cw - 2} height={h} fill="var(--color-side-b)" />
            {cw > 22 && t > 0.95 && (
              <text x={left + i * cw + cw / 2 - 1} y={top - 6} textAnchor="middle" fontSize={12} fill="var(--color-side-b)">{a + (n - 1 - i) * d}</text>
            )}
          </g>
        )
      })}
      {t > 0.95 && (
        <g fontSize={14} fontWeight={700}>
          <rect x={left - 1} y={top - 1} width={n * cw} height={total * u + 2} fill="none" stroke="var(--color-side-c)" strokeWidth={3} />
          <text x={left + n * cw + 12} y={top + (total * u) / 2} fill="var(--color-side-c)">a + l = {total}</text>
          <text x={left + (n * cw) / 2} y={base + 34} textAnchor="middle" fill="var(--color-side-c)">n = {n} columns</text>
        </g>
      )}
    </svg>
  )
}

export function ArithmeticSeries() {
  const [a, setA] = useState(2)
  const [d, setD] = useState(3)
  const [n, setN] = useState(6)
  const [copied, setCopied] = useState(false)
  const t = useTween(copied ? 1 : 0, 1500)
  const l = a + (n - 1) * d
  const terms = Array.from({ length: n }, (_, i) => a + i * d)
  const sum = terms.reduce((x, y) => x + y, 0)
  const reset = (f: (v: number) => void) => (v: number) => {
    f(v)
    setCopied(false)
  }

  return (
    <TopicPage slug="arithmetic-series">
      <Step kind="hook" title="Gauss and the 100 numbers">
        <p>
          Legend says a teacher told young Carl Gauss to add 1 + 2 + 3 + … + 100, hoping for a quiet hour. Gauss answered in seconds: <strong>5050</strong>.
          He didn't add faster. He found a trick, and the trick works for any list that goes up by the same amount each time.
        </p>
      </Step>

      <Step kind="play" title="Two staircases make a rectangle">
        <Stage visual={<Staircase a={a} d={d} n={n} t={t} />}>
          <Slider label={<A>a: first term</A>} value={a} min={1} max={5} onChange={reset(setA)} color="var(--color-side-a)" />
          <Slider label="d: common difference" value={d} min={0} max={4} onChange={reset(setD)} />
          <Slider label="n: number of terms" value={n} min={2} max={10} onChange={reset(setN)} />
          <div className="rounded-xl bg-page/70 p-3 text-center">
            <Eq>
              {terms.slice(0, 6).join(' + ')}
              {n > 6 ? ' + …' : ''} = ?
            </Eq>
          </div>
          <Button onClick={() => setCopied(!copied)}>{copied ? '↺ Take the copy away' : '▶ Add an upside-down copy'}</Button>
          <Readout>
            <Row label={<A>first term a</A>} value={a} />
            <Row label={<B>last term l</B>} value={l} />
            <Row label={<C>rectangle: n × (a + l)</C>} value={copied ? `${n} × ${a + l} = ${n * (a + l)}` : '?'} />
            <Row label="the sum (half of it)" value={copied ? sum : '?'} />
          </Readout>
          <Hint>Every column of the rectangle is the same height. Why? Each step the blue goes up by d and the orange goes down by d.</Hint>
        </Stage>
      </Step>

      <Step kind="reveal" title="The formulas, straight from the picture">
        <h3 className="font-semibold">The general term</h3>
        <p>
          To get from the first column to the n<sup>th</sup>, you climb <strong>n − 1</strong> steps of size d:
        </p>
        <Eq big>tₙ = a + (n − 1)d</Eq>
        <h3 className="pt-2 font-semibold">The sum</h3>
        <Derivation
          lines={[
            { math: <>Sₙ = <A>a</A> + (<A>a</A> + d) + (<A>a</A> + 2d) + … + (<B>l</B> − 2d) + (<B>l</B> − d) + <B>l</B></>, note: 'the staircase: start at a and add d each time, up to the last term l' },
            { math: <>Sₙ = <B>l</B> + (<B>l</B> − d) + (<B>l</B> − 2d) + … + (<A>a</A> + 2d) + (<A>a</A> + d) + <A>a</A></>, note: 'the same sum backwards: the upside-down copy' },
            { math: <>(<A>a</A> + d) + (<B>l</B> − d) = <A>a</A> + <B>l</B>, &nbsp;(<A>a</A> + 2d) + (<B>l</B> − 2d) = <A>a</A> + <B>l</B>, …</>, note: 'add the two lines column by column: the d’s cancel every time' },
            { math: <>2Sₙ = (<A>a</A> + <B>l</B>) + (<A>a</A> + <B>l</B>) + (<A>a</A> + <B>l</B>) + … + (<A>a</A> + <B>l</B>)</>, note: 'every column is worth a + l' },
            { math: <>2Sₙ = n(<A>a</A> + <B>l</B>)</>, note: 'there are n pairs: the rectangle' },
            { math: <>Sₙ = <Frac n={<>n(a + l)</>} d={2} /></>, note: 'half the rectangle' },
            { math: <>Sₙ = <Frac n={<>n[2a + (n − 1)d]</>} d={2} /></>, note: 'replace l with a + (n − 1)d' },
          ]}
        />
        <Callout>
          Gauss: <Eq>a = 1</Eq>, <Eq>l = 100</Eq>, <Eq>n = 100</Eq>. So <Eq>S = <Frac n="100(1 + 100)" d={2} /> = <H>5050</H></Eq>. He paired 1 with 100, 2 with 99,
          3 with 98… 50 pairs, each worth 101.
        </Callout>
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            { q: 'Find the 20th term of 5, 8, 11, 14, …', choices: ['60', '62', '65', '57'], answer: 1, explain: 't₂₀ = 5 + 19 × 3 = 62.', hint: 'There are 19 jumps from the 1st term to the 20th.' },
            { q: 'Find 2 + 4 + 6 + … + 40.', choices: ['400', '420', '440', '820'], answer: 1, explain: <>n = 20 terms, so S = <Frac n="20(2 + 40)" d={2} /> = 420.</> },
            { q: 'Why do we divide by 2 in the sum formula?', choices: ['Because d = 2', 'The rectangle is made of two copies of the sum', 'Because n is even'], answer: 1, explain: 'The rectangle n × (a + l) is the staircase plus its upside-down copy, so the sum is half of it. (It works for odd n too!)' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
