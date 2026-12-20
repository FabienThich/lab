import { useState } from 'react'
import { Link } from 'react-router'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, Button, C, Callout, Derivation, Frac, H, Hint, Readout, Row, Slider, Sqrt, Stage, Step } from '../components/ui'

/* Row k is "1234" followed by k fives. Colours: 1234 = side-a, the fives = side-b, the unfinished row = hi. */
const digitsAfter = (n: number) => 4 * n + (n * (n + 1)) / 2

function solve(N: number) {
  let n = 0
  while (digitsAfter(n + 1) <= N) n++
  const r = N - digitsAfter(n) // digits in the unfinished row
  const head = Math.min(r, 4) // how much of 1234 is in it
  const fives = r - head
  const headSum = [0, 1, 3, 6, 10][head]
  const sum = 10 * n + 5 * ((n * (n + 1)) / 2) + headSum + 5 * fives
  // the teacher's way: the longest full row has L = n + 4 digits, the root of L² + L − 20 = 2N
  const L = n + 4
  const root = (-1 + Math.sqrt(81 + 8 * N)) / 2
  return { n, L, root, r, head, fives, headSum, sum }
}

function Staircase({ N }: { N: number }) {
  const { n, r, head, fives } = solve(N)
  const rows = n + (r > 0 ? 1 : 0)
  const widest = 4 + n + (r > 0 ? 1 : 0)
  const small = rows <= 12
  const cw = Math.min(30, 450 / widest) // cell width (leaves room on the right for the "n digits" label)
  const rh = Math.min(30, 330 / Math.max(rows, 1)) // row height
  const H = rows * rh + 52 // room under the rows for the two sum labels
  const x0 = 20, y0 = 20

  return (
    <svg viewBox={`0 0 560 ${Math.max(H, 200)}`}>
      {Array.from({ length: rows }, (_, i) => {
        const k = i + 1
        const last = r > 0 && k === rows
        const nHead = last ? head : 4
        const nFive = last ? fives : k
        const y = y0 + i * rh
        if (small) {
          const cells = [...'1234'.slice(0, nHead)].map((d) => ({ d, five: false })).concat(Array.from({ length: nFive }, () => ({ d: '5', five: true })))
          return (
            <g key={k}>
              {cells.map((c, j) => (
                <g key={j}>
                  <rect x={x0 + j * cw + 1} y={y + 1} width={cw - 2} height={rh - 2} rx={4} fill={c.five ? 'var(--color-side-b)' : 'var(--color-side-a)'} fillOpacity={last ? 0.5 : 0.85} stroke={last ? 'var(--color-hi)' : 'none'} strokeWidth={2} />
                  <text x={x0 + j * cw + cw / 2} y={y + rh / 2 + 5} textAnchor="middle" fontSize={Math.min(16, cw * 0.55)} fontWeight={800} fill="var(--color-page)">{c.d}</text>
                </g>
              ))}
            </g>
          )
        }
        return (
          <g key={k}>
            {nHead > 0 && <rect x={x0} y={y} width={nHead * cw} height={rh - 0.6} fill="var(--color-side-a)" fillOpacity={last ? 0.5 : 0.85} />}
            {nFive > 0 && <rect x={x0 + 4 * cw} y={y} width={nFive * cw} height={rh - 0.6} fill="var(--color-side-b)" fillOpacity={last ? 0.5 : 0.85} />}
            {last && <rect x={x0} y={y} width={(nHead + nFive) * cw} height={rh - 0.6} fill="none" stroke="var(--color-hi)" strokeWidth={2} />}
          </g>
        )
      })}
      {n > 0 && (
        <>
          <text x={Math.max(x0 + 2 * cw, x0 + 36)} y={y0 + rows * rh + 22} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--color-side-a)">1234 × {n}</text>
          <text x={x0 + (4 + n) * cw + 8} y={y0 + (n - 0.5) * rh + 5} fontSize={13} fontWeight={700} fill="var(--color-ink)">{n + 4} digits</text>
          <text x={x0 + (4 + n / 2) * cw + 10} y={y0 + rows * rh + 22} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--color-side-b)">
            {n === 1 ? '5' : n === 2 ? '5 + 10' : `5 + 10 + … + ${5 * n}`}
          </text>
        </>
      )}
    </svg>
  )
}

export function DigitStaircase() {
  const [N, setN] = useState(30)
  const s = solve(N)
  const tri = (s.n * (s.n + 1)) / 2
  const digitSum = [...String(s.sum)].map(Number)

  return (
    <TopicPage slug="digit-staircase">
      <Step kind="hook" title="A contest problem">
        <p>Write the digits 1234 and then one 5. Then 1234 and two 5s. Then 1234 and three 5s, and keep going:</p>
        <div className="math flex flex-wrap justify-center gap-x-6 gap-y-2 text-2xl tracking-wider">
          {['5', '55', '555', '5555'].map((f) => (
            <span key={f} className="flex flex-col items-center">
              <span className="text-sm text-muted">{4 + f.length} digits</span>
              <span><A>1234</A><B>{f}</B></span>
            </span>
          ))}
          <span className="self-end">…</span>
        </div>
        <p>
          Add up the <strong>first 2026 digits</strong> to get a number S. What is the sum of the digits of S? Writing out 2026 digits by hand would take
          forever. Instead, stack each "1234 then 5s" chunk as its own row.
        </p>
      </Step>

      <Step kind="play" title="Stack the rows">
        <Stage visual={<Staircase N={N} />}>
          <Slider label="how many digits" value={N} min={1} max={2026} onChange={setN} />
          <div className="flex flex-wrap gap-2">
            {[10, 30, 100, 2026].map((v) => (
              <Button key={v} variant={v === N ? 'primary' : 'secondary'} onClick={() => setN(v)}>
                {v}
              </Button>
            ))}
          </div>
          <Readout>
            <Row label="longest full row, n (digits)" value={s.n > 0 ? s.L : 0} />
            <Row label="complete rows" value={s.n} />
            <Row label={<H>digits in the unfinished row</H>} value={s.r} />
            <Row label="S = sum of the digits written" value={s.sum} />
            <Row label={<C>answer: sum of the digits of S</C>} value={[...String(s.sum)].reduce((t, d) => t + Number(d), 0)} />
          </Readout>
          <Hint>Start small (10 or 30) and check the sum by hand. Then jump to 2026. The staircase of 5s is a triangle, just like on the arithmetic series page.</Hint>
        </Stage>
      </Step>

      <Step kind="reveal" title={`Solving it for ${N} digits`}>
        <Derivation
          lines={[
            { math: <>row lengths: <A>5</A>, <A>6</A>, <A>7</A>, …, <A>n</A> digits</>, note: 'name each row by how many digits it has: 1234 plus one 5 is 5 digits, and each row is one longer' },
            {
              math: <>digits used = <Frac n={<>(5 + n)(n − 5 + 1)</>} d={2} /> = <Frac n={<>(n + 5)(n − 4)</>} d={2} /></>,
              note: <>an arithmetic series: the number of terms times (first + last), over 2 (<Link to="/arithmetic-series" className="text-accent underline">see why</Link>)</>,
            },
            { math: <><Frac n={<>(n + 5)(n − 4)</>} d={2} /> = {N} → (n + 5)(n − 4) = {2 * N} → n² + n − 20 = {2 * N}</>, note: 'set it equal to the number of digits and expand' },
            {
              math: <>n = <Frac n={<>−1 + <Sqrt>1 + 4({20 + 2 * N})</Sqrt></>} d={2} /> ≈ {s.root.toFixed(2)}</>,
              note: <>quadratic formula on n² + n − {20 + 2 * N} = 0 (keep the positive root)</>,
            },
            {
              math: <>n = {s.L}: <Frac n={<>(5 + {s.L})({s.L} − 4)</>} d={2} /> = {digitsAfter(s.n)} digits, in {s.L} − 5 + 1 = {s.n} rows</>,
              note: <>round down: a row only counts if it is finished (n = {s.L + 1} would need {digitsAfter(s.n + 1)} digits)</>,
            },
            {
              math: <>missing {N} − {digitsAfter(s.n)} = <H>{s.r}</H> digits{s.r > 0 && <>: {'1234'.slice(0, s.head)}{s.fives > 0 && <> and {s.fives} fives</>}</>}</>,
              note: <>the start of the next row: {s.head > 0 ? '1 + 2 + 3 + 4'.slice(0, 4 * s.head - 3) : '0'}{s.fives > 0 && <> + 5({s.fives})</>} = <H>{s.headSum + 5 * s.fives}</H></>,
            },
            { math: <><A>{s.n}(1 + 2 + 3 + 4) = {10 * s.n}</A></>, note: <>every full row starts with 1234, and there are {s.n} of them</> },
            {
              math: <><B>5 + 10 + 15 + … + {5 * s.n}</B>: number of terms = <Frac n={<>{5 * s.n} − 5</>} d={5} /> + 1 = {s.n}</>,
              note: <>the 5s: row 1 adds 5, row 2 adds 5 + 5, row 3 adds 5 + 5 + 5… an arithmetic series with d = 5. Count its terms: (last − first) ÷ d + 1</>,
            },
            {
              math: <><B>S<sub>{s.n}</sub> = <Frac n={<>{s.n}(5 + {5 * s.n})</>} d={2} /> = {5 * tri}</B></>,
              note: 'the first-and-last formula: number of terms × (first + last), over 2',
            },
            { math: <>S = <A>{10 * s.n}</A> + <B>{5 * tri}</B> + <H>{s.headSum + 5 * s.fives}</H> = {s.sum}</>, note: 'add the three parts' },
            {
              math: <>digits of S: {digitSum.join(' + ')} = <C>{digitSum.reduce((a, b) => a + b, 0)}</C></>,
              note: 'the question asks for the sum of the digits of S',
            },
          ]}
        />
        {N === 2026 ? (
          <Callout>For 2026 digits: n ≈ 63.31, so the longest full row has 63 digits. That's 59 rows using 2006 digits. The missing 20 digits are 1234 and sixteen 5s (90). S = 590 + 8850 + 90 = 9530, and the answer is 9 + 5 + 3 + 0 = <strong>17</strong>.</Callout>
        ) : (
          <Callout tone="warn">Press 2026 above to watch every line of the solution update for the real contest question.</Callout>
        )}
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            { q: 'How many digits are in the first 10 rows?', choices: ['55', '85', '95', '100'], answer: 2, explain: <>The rows have 5, 6, …, 14 digits: <Frac n="(5 + 14)(14 − 5 + 1)" d={2} /> = <Frac n="19 × 10" d={2} /> = 95.</> },
            { q: 'What is the 100th digit?', choices: ['1', '3', '4', '5'], answer: 3, explain: '10 full rows use 95 digits. The next 5 digits are 1, 2, 3, 4, 5, so the 100th digit is 5.', hint: 'Use the 95 from the last question.' },
            { q: 'What is the sum of the first 30 digits?', choices: ['90', '100', '105', '110'], answer: 1, explain: <>Rows of 5, 6, 7 and 8 digits use <Frac n="(5 + 8)(8 − 5 + 1)" d={2} /> = 26 digits. Their sum is 4(1 + 2 + 3 + 4) + (5 + 10 + 15 + 20) = 40 + 50 = 90. The next 4 digits are 1234, adding 10: total 100.</> },
            { q: 'The rows have 5, 6, 7, …, n digits. How many rows is that?', choices: ['n − 4', 'n − 5', 'n', 'n + 5'], answer: 0, explain: 'Count both ends: n − 5 + 1 = n − 4. For example 5, 6, 7 is 7 − 4 = 3 rows.', hint: 'Try it with a short list, like 5, 6, 7.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
