import { useState } from 'react'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, Button, C, Callout, Derivation, Eq, Frac, H, Hint, Readout, Row, Segmented, Stage, Step } from '../components/ui'

type Exp = 'coin' | 'die' | 'dice'
const SETUP: Record<Exp, { outcomes: string[]; roll: () => number; event: (o: number) => boolean; eventLabel: string; theory: number; theoryFrac: [number, number]; probs: number[] }> = {
  coin: { outcomes: ['H', 'T'], roll: () => (Math.random() < 0.5 ? 0 : 1), event: (o) => o === 0, eventLabel: 'heads', theory: 1 / 2, theoryFrac: [1, 2], probs: [0.5, 0.5] },
  die: { outcomes: ['1', '2', '3', '4', '5', '6'], roll: () => Math.floor(Math.random() * 6), event: (o) => o === 5, eventLabel: 'a six', theory: 1 / 6, theoryFrac: [1, 6], probs: Array(6).fill(1 / 6) },
  dice: {
    outcomes: ['2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'],
    roll: () => Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6),
    event: (o) => o === 5,
    eventLabel: 'a sum of 7',
    theory: 6 / 36,
    theoryFrac: [6, 36],
    probs: [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1].map((k) => k / 36),
  },
}

function RunningPlot({ history, theory }: { history: number[]; theory: number }) {
  const W = 520, H = 220, L = 34, T = 10
  const n = history.length
  const X = (i: number) => L + (Math.log10(i) / 4) * W // log scale, 1 to 10,000 trials
  const Y = (p: number) => T + (1 - p) * H
  const stepI = Math.max(1, Math.floor(n / 500))
  let d = ''
  for (let i = 1; i <= n; i += stepI) d += `${d ? 'L' : 'M'}${X(i).toFixed(1)},${Y(history[i - 1]).toFixed(1)}`
  return (
    <svg viewBox="0 0 570 270">
      {[0, 0.25, 0.5, 0.75, 1].map((p) => (
        <g key={p}>
          <line x1={L} y1={Y(p)} x2={L + W} y2={Y(p)} stroke="var(--color-line)" strokeOpacity={0.5} />
          <text x={L - 6} y={Y(p) + 4} textAnchor="end" fontSize={11} fill="var(--color-muted)">{p}</text>
        </g>
      ))}
      {[1, 10, 100, 1000, 10000].map((t) => (
        <text key={t} x={X(t)} y={T + H + 18} textAnchor="middle" fontSize={11} fill="var(--color-muted)">{t.toLocaleString()}</text>
      ))}
      <text x={L + W / 2} y={262} textAnchor="middle" fontSize={12} fill="var(--color-muted)">number of trials (each step is 10× more)</text>
      <line x1={L} y1={Y(theory)} x2={L + W} y2={Y(theory)} stroke="var(--color-side-c)" strokeWidth={2} strokeDasharray="7 5" />
      <path d={d} fill="none" stroke="var(--color-side-b)" strokeWidth={2.5} />
    </svg>
  )
}

function Bars({ counts, probs, labels }: { counts: number[]; probs: number[]; labels: string[] }) {
  const total = counts.reduce((a, b) => a + b, 0) || 1
  const max = Math.max(...probs, ...counts.map((c) => c / total)) * 1.15
  const bw = 520 / labels.length
  return (
    <svg viewBox="0 0 570 200">
      {labels.map((l, i) => {
        const hE = (counts[i] / total / max) * 160
        const hT = (probs[i] / max) * 160
        const x = 30 + i * bw
        return (
          <g key={l}>
            <rect x={x + bw * 0.15} y={175 - hE} width={bw * 0.7} height={hE} fill="var(--color-side-b)" rx={3} />
            <line x1={x + bw * 0.08} y1={175 - hT} x2={x + bw * 0.92} y2={175 - hT} stroke="var(--color-side-c)" strokeWidth={3} />
            <text x={x + bw / 2} y={192} textAnchor="middle" fontSize={12} fill="var(--color-muted)">{l}</text>
          </g>
        )
      })}
      <line x1={28} y1={175} x2={552} y2={175} stroke="var(--color-muted)" />
    </svg>
  )
}

function DiceGrid() {
  return (
    <table className="mx-auto border-collapse text-center tabular-nums">
      <thead>
        <tr>
          <th className="px-2 text-muted">+</th>
          {[1, 2, 3, 4, 5, 6].map((d) => <th key={d} className="px-3 py-1 text-side-a">{d}</th>)}
        </tr>
      </thead>
      <tbody>
        {[1, 2, 3, 4, 5, 6].map((r) => (
          <tr key={r}>
            <th className="px-2 text-side-b">{r}</th>
            {[1, 2, 3, 4, 5, 6].map((c) => (
              <td key={c} className={`border border-line px-3 py-1 ${r + c === 7 ? 'bg-hi/30 font-bold text-hi' : ''}`}>{r + c}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function Probability() {
  const [exp, setExp] = useState<Exp>('coin')
  const [counts, setCounts] = useState<number[]>(SETUP.coin.outcomes.map(() => 0))
  const [history, setHistory] = useState<number[]>([])
  const [hits, setHits] = useState(0)
  const S = SETUP[exp]
  const trials = history.length

  const run = (k: number) => {
    const c = [...counts]
    const h = [...history]
    let e = hits
    for (let i = 0; i < k && h.length < 10000; i++) {
      const o = S.roll()
      c[o]++
      if (S.event(o)) e++
      h.push(e / (h.length + 1))
    }
    setCounts(c)
    setHistory(h)
    setHits(e)
  }
  const reset = (next: Exp = exp) => {
    setExp(next)
    setCounts(SETUP[next].outcomes.map(() => 0))
    setHistory([])
    setHits(0)
  }

  return (
    <TopicPage slug="probability">
      <Step kind="hook" title="Is this coin broken?">
        <p>
          You flip a fair coin 10 times and get 7 heads. Broken coin? Probably not. Small samples are wild. But flip it 10,000 times and something
          remarkable happens: the fraction of heads settles down, very close to <Frac n={1} d={2} />. Try it.
        </p>
      </Step>

      <Step kind="play" title="Run the experiment">
        <Stage
          visual={
            <div>
              <RunningPlot history={history} theory={S.theory} />
              <div className="border-t border-line">
                <Bars counts={counts} probs={S.probs} labels={S.outcomes} />
              </div>
            </div>
          }
        >
          <Segmented
            value={exp}
            onChange={(v) => reset(v)}
            options={[
              { value: 'coin', label: 'Coin' },
              { value: 'die', label: 'Die' },
              { value: 'dice', label: 'Two dice (sum)' },
            ]}
          />
          <div className="flex flex-wrap gap-2">
            {[1, 10, 100, 1000].map((k) => (
              <Button key={k} variant={k === 1 ? 'primary' : 'secondary'} onClick={() => run(k)} disabled={trials >= 10000}>
                +{k.toLocaleString()}
              </Button>
            ))}
            <Button variant="secondary" onClick={() => reset()}>↺</Button>
          </div>
          <Readout>
            <Row label="trials" value={trials.toLocaleString()} />
            <Row label={<B>experimental P({S.eventLabel})</B>} value={trials ? <><Frac n={hits} d={trials} /> = {(hits / trials).toFixed(3)}</> : '–'} />
            <Row label={<C>theoretical P({S.eventLabel})</C>} value={<><Frac n={S.theoryFrac[0]} d={S.theoryFrac[1]} /> ≈ {S.theory.toFixed(3)}</>} />
          </Readout>
          <Hint>Orange: what actually happened. Green: what theory predicts. Early on the orange line jumps around; with more trials it hugs the green.</Hint>
        </Stage>
      </Step>

      <Step kind="reveal" title="Two kinds of probability">
        <Derivation
          lines={[
            { math: <>theoretical P(A) = <Frac n="favourable outcomes" d="total outcomes" /></>, note: 'when all outcomes are equally likely' },
            { math: <>experimental P(A) = <Frac n="times A happened" d="number of trials" /></>, note: 'what you measure' },
            { math: <>experimental → theoretical as trials → ∞</>, note: 'the law of large numbers' },
          ]}
        />
        <h3 className="pt-3 font-semibold">Why is 7 the most likely sum of two dice?</h3>
        <p>
          List every outcome: <A>die 1</A> across, <B>die 2</B> down. All 36 squares are equally likely, and <H>six</H> of them make 7, more than any other sum.
        </p>
        <DiceGrid />
        <Callout>
          <Eq>P(sum = 7) = <Frac n={6} d={36} /> = <Frac n={1} d={6} /></Eq>, while <Eq>P(sum = 2) = <Frac n={1} d={36} /></Eq>: only one square, 1 + 1.
        </Callout>
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            { q: 'What is the theoretical probability of rolling an even number on one die?', choices: [<Frac n={1} d={6} />, <Frac n={1} d={3} />, <Frac n={1} d={2} />, <Frac n={2} d={3} />], answer: 2, explain: <>3 favourable (2, 4, 6) out of 6: <Frac n={3} d={6} /> = <Frac n={1} d={2} />.</> },
            { q: 'A coin lands heads 6 times in 10 flips. What is the experimental probability of heads?', choices: ['0.4', '0.5', '0.6', '6'], answer: 2, explain: <><Frac n="6" d="10" /> = 0.6. (The theoretical probability is still 0.5.)</> },
            { q: 'What is P(sum = 10) with two dice?', choices: [<Frac n={1} d={12} />, <Frac n={1} d={36} />, <Frac n={1} d={6} />, <Frac n={1} d={10} />], answer: 0, explain: <>(4,6), (5,5), (6,4): <Frac n={3} d={36} /> = <Frac n={1} d={12} />.</>, hint: 'Count the squares in the grid that add to 10.' },
            { q: 'After 5 heads in a row, the next flip is…', choices: ['more likely tails', 'more likely heads', 'still 50/50'], answer: 2, explain: 'The coin has no memory. Believing otherwise is the "gambler’s fallacy".' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
