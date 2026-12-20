import { useMemo, useState } from 'react'
import { Plane } from '../components/Plane'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, Button, C, Callout, Derivation, Eq, Frac, H, Readout, Row, Slider, Stage, Step } from '../components/ui'
import { num } from '../lib/math'

/* Colours: a person's birthday is side-a (sky), a shared birthday hi (pink), the theoretical probability side-c
   (green), the experimental results side-b (amber). */

const DAYS = 365
const COLS = 25

/** chance that at least two of n people share a birthday: 1 − (365 × 364 × … × (365 − n + 1)) ÷ 365ⁿ */
function pShare(n: number) {
  let none = 1
  for (let k = 0; k < n; k++) none *= (DAYS - k) / DAYS
  return 1 - none
}
const room = (n: number) => Array.from({ length: n }, () => Math.floor(Math.random() * DAYS))
const hasMatch = (days: number[]) => new Set(days).size < days.length

function Calendar({ days }: { days: number[] }) {
  const count = new Map<number, number>()
  days.forEach((d) => count.set(d, (count.get(d) ?? 0) + 1))
  const s = 12, rows = Math.ceil(DAYS / COLS)
  return (
    <svg viewBox={`0 0 ${COLS * s + 4} ${rows * s + 4}`} className="w-full">
      {Array.from({ length: DAYS }, (_, d) => {
        const c = count.get(d) ?? 0
        return (
          <rect
            key={d}
            x={2 + (d % COLS) * s}
            y={2 + Math.floor(d / COLS) * s}
            width={s - 2}
            height={s - 2}
            rx={2}
            fill={c >= 2 ? 'var(--color-hi)' : c === 1 ? 'var(--color-side-a)' : 'var(--color-line)'}
            fillOpacity={c ? 1 : 0.5}
          />
        )
      })}
    </svg>
  )
}

/** pShare joined by straight lines between whole numbers of people, so the curve is drawn without steps */
const smooth = (x: number) => {
  const k = Math.floor(x)
  return pShare(k) + (pShare(k + 1) - pShare(k)) * (x - k)
}

function Curve({ n, runs }: { n: number; runs: { n: number; hits: number; total: number }[] }) {
  return (
    <Plane xMin={0} xMax={70} yMin={0} yMax={1} xStep={5} yStep={0.1} xLabelEvery={2} yLabelEvery={5} box={20} yLabel={(v) => String(Math.round(v * 10) / 10)}>
      {({ pt, X, Y, path }) => (
        <>
          <line x1={X(0)} x2={X(70)} y1={Y(0.5)} y2={Y(0.5)} stroke="var(--color-muted)" strokeDasharray="4 4" />
          <path d={path(smooth, 1, 70)} fill="none" stroke="var(--color-side-c)" strokeWidth={2.5} />
          {runs.map((r) => (
            <circle key={r.n} cx={X(r.n)} cy={Y(r.hits / r.total)} r={pt} fill="var(--color-side-b)" />
          ))}
          <line x1={X(n)} x2={X(n)} y1={Y(0)} y2={Y(pShare(n))} stroke="var(--color-hi)" strokeDasharray="3 3" />
          <circle cx={X(n)} cy={Y(pShare(n))} r={pt} fill="var(--color-side-c)" />
        </>
      )}
    </Plane>
  )
}

export function Birthday() {
  const [n, setN] = useState(23)
  const [days, setDays] = useState(() => room(23))
  const [runs, setRuns] = useState<{ n: number; hits: number; total: number }[]>([])
  const match = hasMatch(days)
  const here = useMemo(() => runs.find((r) => r.n === n), [runs, n])

  const record = (hits: number, total: number) =>
    setRuns((rs) => {
      const old = rs.find((r) => r.n === n)
      const rest = rs.filter((r) => r.n !== n)
      return [...rest, { n, hits: hits + (old?.hits ?? 0), total: total + (old?.total ?? 0) }]
    })
  const one = () => {
    const d = room(n)
    setDays(d)
    record(hasMatch(d) ? 1 : 0, 1)
  }
  const many = () => {
    let hits = 0
    for (let i = 0; i < 1000; i++) if (hasMatch(room(n))) hits++
    setDays(room(n))
    record(hits, 1000)
  }
  const pairs = (n * (n - 1)) / 2

  return (
    <TopicPage slug="birthday-paradox">
      <Step kind="hook" title="23 people, a coin flip">
        <p>
          How many people do you need in a room before it’s more likely than not that two share a birthday? Most people guess around 180, half of 365.
          The real answer is 23: about one class. Your own classroom probably has a shared birthday right now.
        </p>
      </Step>

      <Step kind="play" title="Fill a room with birthdays">
        <Stage visual={<div className="space-y-3 p-3"><Calendar days={days} /><Curve n={n} runs={runs} /></div>}>
          <Slider label="people in the room" value={n} min={2} max={70} onChange={(v) => (setN(v), setDays(room(v)))} display={String(n)} />
          <div className="flex flex-wrap gap-2">
            <Button onClick={one}>New room</Button>
            <Button variant="secondary" onClick={many}>Run 1000 rooms</Button>
          </div>
          <Readout>
            <Row label="this room" value={match ? <H>shared birthday!</H> : <A>all different</A>} />
            <Row label={<B>rooms with a match</B>} value={here ? <B>{here.hits} of {here.total} ({num((100 * here.hits) / here.total, 1)}%)</B> : '–'} />
            <Row label={<C>theory</C>} value={<C>{num(100 * pShare(n), 1)}%</C>} />
            <Row label="pairs of people" value={pairs.toLocaleString()} />
          </Readout>
          <p className="text-base text-muted">Each square is a day of the year. Sky: one birthday. Pink: two or more people share it.</p>
        </Stage>
      </Step>

      <Step kind="reveal" title="Count the rooms with no match">
        <Derivation
          lines={[
            { math: <>P(at least one match) = 1 − P(no match)</>, note: '“at least one” has many cases; its complement, “all different”, has only one' },
            { math: <>P(no match) = <Frac n="365" d="365" /> × <Frac n="364" d="365" /> × <Frac n="363" d="365" /> × … × <Frac n={<>365 − n + 1</>} d="365" /></>, note: 'person 1 can have any day; person 2 must avoid 1 day, person 3 must avoid 2 days, …' },
            { math: <>n = 23: P(no match) ≈ 0.493</>, note: 'multiply the 23 fractions together (the green curve does this for every n)' },
            { math: <><C>P(at least one match) ≈ 1 − 0.493 = 0.507</C></>, note: 'just over half' },
            { math: <>pairs = <sub>23</sub>C<sub>2</sub> = <Frac n="23 × 22" d="2" /> = 253</>, note: 'why it is so high: a match can happen between any two people, not just with you' },
          ]}
        />
        <Callout>
          The surprise comes from asking the wrong question. “Does someone share <em>my</em> birthday?” needs about 253 other people for a 50% chance. “Do
          <em> any two</em> people share a birthday?” checks all <Eq>253</Eq> pairs at once.
        </Callout>
      </Step>

      <Step kind="check" title="Check yourself">
        <Quiz
          questions={[
            { q: 'About how many people give a 50% chance that two share a birthday?', choices: ['23', '183', '365', '50'], answer: 0, explain: 'With 23 people there are 253 pairs, enough to push the chance just past 50%.', hint: 'Fewer than you think.' },
            { q: 'Why do we find P(no match) first?', choices: ['It is always bigger', 'It is a single case we can multiply out, while “at least one match” has many cases', 'Because P(match) is 0', 'It is the same thing'], answer: 1, explain: 'The complement “all different” is one chain of fractions; “at least one match” could be one pair, two pairs, three people…' },
            { q: 'How many pairs can you make from 10 people?', choices: ['10', '20', '45', '100'], answer: 2, explain: <><sub>10</sub>C<sub>2</sub> = <Frac n="10 × 9" d="2" /> = 45.</>, hint: 'Choose 2 people out of 10.' },
            { q: <>For 3 people, P(no match) = <Frac n="365" d="365" /> × <Frac n="364" d="365" /> × ?</>, choices: [<Frac key="a" n="363" d="365" />, <Frac key="b" n="364" d="365" />, <Frac key="c" n="1" d="365" />, <Frac key="d" n="362" d="365" />], answer: 0, explain: 'The third person must avoid 2 days already taken, leaving 363.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
