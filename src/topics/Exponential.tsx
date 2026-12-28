import { useState } from 'react'
import {  Plot } from '../components/Graph'
import { PT } from '../components/Plane'
import { ZoomGraph } from '../components/ZoomPlane'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, Button, C, Callout, Eq, Frac, H, Hint, Readout, Row, Segmented, Slider, Stage, Step } from '../components/ui'
import { num } from '../lib/math'

const money = (v: number) => (v >= 1000 ? `$${Math.round(v).toLocaleString()}` : `$${v.toFixed(2)}`)

function Race({ day }: { day: number }) {
  const lin = (n: number) => 50000 * n
  const exp = (n: number) => 0.01 * 2 ** (n - 1)
  const max = Math.max(lin(day), exp(day))
  const W = 520
  const Hh = 300
  const bw = W / 30
  return (
    <svg viewBox="0 0 560 360">
      {Array.from({ length: day }, (_, i) => {
        const n = i + 1
        const hl = (lin(n) / max) * Hh
        const he = (exp(n) / max) * Hh
        return (
          <g key={n}>
            <rect x={30 + i * bw} y={320 - hl} width={bw * 0.45} height={hl} fill="var(--color-side-a)" />
            <rect x={30 + i * bw + bw * 0.45} y={320 - he} width={bw * 0.45} height={Math.max(he, 0.5)} fill="var(--color-side-b)" />
          </g>
        )
      })}
      <line x1={28} y1={320} x2={550} y2={320} stroke="var(--color-muted)" />
      {[1, 10, 20, 30].map((n) => (
        <text key={n} x={30 + (n - 0.5) * bw} y={338} textAnchor="middle" fontSize={11} fill="var(--color-muted)">day {n}</text>
      ))}
      <text x={30} y={16} fontSize={12} fill="var(--color-muted)">tallest bar = {money(max)}</text>
    </svg>
  )
}

function PowerTable({ base }: { base: number }) {
  const [rows, setRows] = useState(4)
  const ns = [4, 3, 2, 1, 0, -1, -2, -3]
  const val = (n: number) =>
    n >= 0 ? <>{base ** n}</> : <Frac n={1} d={<>{base}{['', '', '²', '³'][-n]}{-n > 1 ? <> = {base ** -n}</> : ''}</>} />
  return (
    <div>
      <table className="w-full max-w-md tabular-nums">
        <tbody>
          {ns.slice(0, rows).map((n, i) => (
            <tr key={n} className={n === 0 ? 'text-side-c' : n < 0 ? 'text-hi' : ''}>
              <td className="math py-1.5 pr-4 text-xl italic">
                {base}
                <sup>{n < 0 ? `−${-n}` : n}</sup>
              </td>
              <td className="math py-1.5 pr-4 text-xl">= {val(n)}</td>
              <td className="py-1.5 text-sm text-muted">{i === 0 ? 'start' : <>divide by {base} (one less factor)</>}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-2 flex gap-2">
        {rows < ns.length ? (
          <Button variant="secondary" onClick={() => setRows(rows + 1)}>Next row ↓</Button>
        ) : (
          <Button variant="secondary" onClick={() => setRows(4)}>Start over</Button>
        )}
      </div>
    </div>
  )
}

function Chips({ m, n }: { m: number; n: number }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-lg">
      (
      {Array.from({ length: m }, (_, i) => (
        <span key={`m${i}`} className="grid size-8 place-items-center rounded-full bg-side-a font-bold text-page">2</span>
      ))}
      ) × (
      {Array.from({ length: n }, (_, i) => (
        <span key={`n${i}`} className="grid size-8 place-items-center rounded-full bg-side-b font-bold text-page">2</span>
      ))}
      ) = 2<sup>{m + n}</sup>
    </div>
  )
}

export function Exponential() {
  const [day, setDay] = useState(20)
  const [a, setA] = useState(1)
  const [b, setB] = useState(2)
  const [base, setBase] = useState('2')
  const [m, setM] = useState(3)
  const [n, setN] = useState(2)
  const lin = 50000 * day
  const exp = 0.01 * 2 ** (day - 1)

  return (
    <TopicPage slug="exponential">
      <Step kind="hook" title="$50,000 a day, or a penny that doubles?">
        <p>
          Offer 1: you get <A>$50,000 every day</A> for 30 days. Offer 2: you get <B>1 penny on day 1</B>, and your money doubles every day. Most
          people grab the $50,000. Slide through the month before you decide.
        </p>
      </Step>

      <Step kind="play" title="Linear vs. exponential">
        <Stage visual={<Race day={day} />}>
          <Slider label="day" value={day} min={1} max={30} onChange={setDay} />
          <Readout>
            <Row label={<A>$50,000 a day</A>} value={money(lin)} />
            <Row label={<B>doubling penny</B>} value={money(exp)} />
            <Row label="winning" value={lin >= exp ? <A>linear</A> : <B>doubling!</B>} />
          </Readout>
          <Hint>For most of the month the penny is invisible. Then watch the last few days.</Hint>
          <Callout>
            <A>Linear</A> growth <strong>adds</strong> the same amount each step. <B>Exponential</B> growth <strong>multiplies</strong> by the same amount
            each step, and multiplying always wins in the end.
          </Callout>
        </Stage>
      </Step>

      <Step kind="play" title="y = a · bˣ">
        <Stage
          visual={
            <ZoomGraph xMin={-5} xMax={5} yMin={-1} yMax={10}>
              {(s) => (
                <>
                  <line x1={s.X(s.xMin)} y1={s.Y(0)} x2={s.X(s.xMax)} y2={s.Y(0)} stroke="var(--color-hi)" strokeWidth={2} strokeDasharray="6 5" />
                  <Plot f={(x) => a * b ** x} s={s} />
                  <circle cx={s.X(0)} cy={s.Y(a)} r={PT} fill="var(--color-side-c)" />
                  <text x={s.X(0) + 10} y={s.Y(a) - 8} fontSize={13} fontWeight={700} fill="var(--color-side-c)">(0, {num(a)})</text>
                </>
              )}
            </ZoomGraph>
          }
        >
          <Slider label={<C>a: starting value</C>} value={a} min={0.5} max={4} step={0.5} onChange={setA} color="var(--color-side-c)" />
          <Slider label="b: growth factor" value={b} min={0.25} max={3} step={0.05} onChange={setB} display={num(b, 2)} />
          <Readout>
            <Row label="type" value={b > 1 ? 'growth' : b < 1 ? 'decay' : 'flat (b = 1)'} />
            <Row label={<C>y-intercept</C>} value={num(a)} />
            <Row label={<H>asymptote</H>} value="y = 0" />
          </Readout>
          <Hint>
            When b &gt; 1 the graph grows; when 0 &lt; b &lt; 1 it decays. It gets closer and closer to the <H>x-axis</H> but never touches it.
          </Hint>
        </Stage>
      </Step>

      <Step kind="reveal" title="Why is 2⁰ = 1? What does 2⁻¹ mean?">
        <p>
          Students often think <Eq>2⁰ = 0</Eq>. Let's <em>prove</em> what it has to be. Each time the exponent goes down by 1, you remove one factor,
          so you <strong>divide by the base</strong>. Keep going past 1:
        </p>
        <Segmented value={base} onChange={setBase} options={['2', '3', '10'].map((v) => ({ value: v, label: `base ${v}` }))} />
        <PowerTable key={base} base={Number(base)} />
        <Callout>
          The pattern forces <C>b⁰ = 1</C> and <H>b⁻ⁿ = <Frac n={1} d="bⁿ" /></H>. A negative exponent means "divide", not "negative".
        </Callout>
        <h3 className="pt-3 font-semibold">Why do we add exponents when multiplying?</h3>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Slider label={<A>m</A>} value={m} min={1} max={5} onChange={setM} color="var(--color-side-a)" />
            <Slider label={<B>n</B>} value={n} min={1} max={5} onChange={setN} color="var(--color-side-b)" />
          </div>
          <div className="space-y-2">
            <Chips m={m} n={n} />
            <p className="text-sm text-muted">Count the factors: {m} + {n} = {m + n}. So 2<sup>m</sup> × 2<sup>n</sup> = 2<sup>m + n</sup>.</p>
          </div>
        </div>
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            { q: <>What is <Eq>5⁰</Eq>?</>, choices: ['0', '1', '5', 'undefined'], answer: 1, explain: 'Any non-zero base to the power 0 is 1: you have divided all the factors away.' },
            { q: <>What is <Eq>3⁻²</Eq>?</>, choices: ['−9', '−6', <Frac n={1} d={9} />, <Frac n={1} d={6} />], answer: 2, explain: <>3⁻² = <Frac n={1} d="3²" /> = <Frac n={1} d={9} />.</>, hint: 'A negative exponent means divide.' },
            { q: <>Simplify <Eq>x⁴ · x³</Eq></>, choices: ['x⁷', 'x¹²', '2x⁷', 'x¹'], answer: 0, explain: '4 factors of x times 3 factors of x is 7 factors.' },
            { q: 'A bacteria colony triples every hour. It starts at 200. Which models it?', choices: ['y = 200 + 3x', 'y = 200 · 3ˣ', 'y = 3 · 200ˣ'], answer: 1, explain: 'Start a = 200, multiply by b = 3 each hour.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
