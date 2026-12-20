import { useState } from 'react'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, Button, C, Callout, Derivation, Eq, H, Hint, Readout, Row, Segmented, Stage, Step } from '../components/ui'

const MAX = 13
const T: number[][] = []
for (let n = 0; n < MAX; n++) {
  T.push([])
  for (let r = 0; r <= n; r++) T[n].push(r === 0 || r === n ? 1 : T[n - 1][r - 1] + T[n - 1][r])
}
const pos = (n: number, r: number) => ({ x: 280 + (r - n / 2) * 40, y: 28 + n * 30 })

type Mode = 'build' | 'paths' | 'odd' | 'diag'

function randomPath(n: number, r: number) {
  const moves = [...Array(r).fill(1), ...Array(n - r).fill(0)]
  for (let i = moves.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[moves[i], moves[j]] = [moves[j], moves[i]]
  }
  const pts = [{ n: 0, r: 0 }]
  let k = 0
  moves.forEach((m, i) => {
    k += m
    pts.push({ n: i + 1, r: k })
  })
  return pts
}

function Triangle({ mode, rows, sel, setSel, path }: { mode: Mode; rows: number; sel: { n: number; r: number }; setSel: (s: { n: number; r: number }) => void; path: { n: number; r: number }[] }) {
  const shown = mode === 'build' ? rows : MAX
  return (
    <svg viewBox="0 0 560 410">
      {mode === 'build' && rows > 1 && (
        // lines from the two parents into each cell of the newest row
        <g stroke="var(--color-hi)" strokeWidth={1.5} opacity={0.7}>
          {T[rows - 1].map((_, r) => {
            const p = pos(rows - 1, r)
            return (
              <g key={r}>
                {r > 0 && <line x1={pos(rows - 2, r - 1).x} y1={pos(rows - 2, r - 1).y} x2={p.x} y2={p.y} />}
                {r < rows - 1 && <line x1={pos(rows - 2, r).x} y1={pos(rows - 2, r).y} x2={p.x} y2={p.y} />}
              </g>
            )
          })}
        </g>
      )}
      {mode === 'paths' && (
        <polyline
          points={path.map((p) => `${pos(p.n, p.r).x},${pos(p.n, p.r).y}`).join(' ')}
          fill="none"
          stroke="var(--color-hi)"
          strokeWidth={4}
          strokeLinejoin="round"
          opacity={0.85}
        />
      )}
      {T.slice(0, shown).map((row, n) =>
        row.map((v, r) => {
          const p = pos(n, r)
          let fill = 'var(--color-panel)'
          let stroke = 'var(--color-line)'
          let text = 'var(--color-ink)'
          if (mode === 'odd' && v % 2 === 1) {
            fill = 'var(--color-side-b)'
            text = 'var(--color-page)'
          }
          if (mode === 'diag') {
            if (r === 1 || r === n - 1) { fill = 'var(--color-side-a)'; text = 'var(--color-page)' }
            if ((r === 2 || r === n - 2) && n >= 2 && r !== 1 && r !== n - 1) { fill = 'var(--color-side-c)'; text = 'var(--color-page)' }
          }
          if (mode === 'build' && n === rows - 1) stroke = 'var(--color-hi)'
          if (mode === 'paths' && n === sel.n && r === sel.r) {
            fill = 'var(--color-hi)'
            text = 'var(--color-page)'
          }
          return (
            <g key={`${n}-${r}`} onClick={() => mode === 'paths' && setSel({ n, r })} className={mode === 'paths' ? 'cursor-pointer' : ''}>
              <circle cx={p.x} cy={p.y} r={15} fill={fill} stroke={stroke} strokeWidth={1.5} />
              <text x={p.x} y={p.y + 4} textAnchor="middle" fontSize={v >= 100 ? 10 : 12} fontWeight={700} fill={text}>{v}</text>
            </g>
          )
        }),
      )}
    </svg>
  )
}

function expansion(n: number) {
  return T[n].map((c, r) => {
    const aPow = n - r
    const bPow = r
    const sup = (k: number) => (k > 1 ? <sup>{k}</sup> : null)
    return (
      <span key={r}>
        {r > 0 && ' + '}
        {c > 1 && <span className="text-hi">{c}</span>}
        {aPow > 0 && <A>a{sup(aPow)}</A>}
        {bPow > 0 && <B>b{sup(bPow)}</B>}
      </span>
    )
  })
}

export function PascalsTriangle() {
  const [mode, setMode] = useState<Mode>('build')
  const [rows, setRows] = useState(4)
  const [sel, setSel] = useState({ n: 4, r: 2 })
  const [path, setPath] = useState(() => randomPath(4, 2))
  const [expRow, setExpRow] = useState(3)
  const select = (s: { n: number; r: number }) => {
    setSel(s)
    setPath(randomPath(s.n, s.r))
  }

  return (
    <TopicPage slug="pascals-triangle">
      <Step kind="hook" title="How many ways down the mountain?">
        <p>
          A ball drops onto a grid of pegs. At each peg it bounces left or right. How many different routes lead to each spot at the bottom? The
          answers make a triangle of numbers that shows up all over math: in probability, algebra, and even fractals.
        </p>
      </Step>

      <Step kind="play" title="Explore the triangle">
        <Stage visual={<Triangle mode={mode} rows={rows} sel={sel} setSel={select} path={path} />}>
          <Segmented
            value={mode}
            onChange={setMode}
            options={[
              { value: 'build', label: 'Build it' },
              { value: 'paths', label: 'Count paths' },
              { value: 'odd', label: 'Odd numbers' },
              { value: 'diag', label: 'Diagonals' },
            ]}
          />
          {mode === 'build' && (
            <>
              <p>Each number is the <H>sum of the two numbers above it</H>. The edges are always 1.</p>
              <div className="flex gap-2">
                <Button onClick={() => setRows(Math.min(MAX, rows + 1))} disabled={rows >= MAX}>Add a row ↓</Button>
                <Button variant="secondary" onClick={() => setRows(1)}>Start over</Button>
              </div>
              <Readout>
                <Row label={`row ${rows - 1} sum`} value={<>{T[rows - 1].reduce((x, y) => x + y, 0)} = 2<sup>{rows - 1}</sup></>} />
              </Readout>
              <Hint>Look at the row sums: why does each one double the last? (Every number gets used twice in the next row.)</Hint>
            </>
          )}
          {mode === 'paths' && (
            <>
              <p>Click any number. The pink line is one route down to it, moving left or right at every step.</p>
              <Button variant="secondary" onClick={() => setPath(randomPath(sel.n, sel.r))}>Show another route</Button>
              <Readout>
                <Row label="steps down" value={sel.n} />
                <Row label="steps to the right" value={sel.r} />
                <Row label={<H>different routes</H>} value={T[sel.n][sel.r]} />
              </Readout>
            </>
          )}
          {mode === 'odd' && (
            <Callout>
              Colour only the <span className="font-semibold text-side-b">odd</span> numbers and a fractal appears: the <strong>Sierpinski triangle</strong>. (Odd + odd = even, odd + even = odd: the rule makes the pattern.)
            </Callout>
          )}
          {mode === 'diag' && (
            <Callout>
              The <A>blue</A> diagonal counts 1, 2, 3, 4… The <C>green</C> diagonal gives the triangular numbers 1, 3, 6, 10, 15… (the number of dots in a triangle).
            </Callout>
          )}
        </Stage>
      </Step>

      <Step kind="reveal" title="Why “add the two above” counts paths">
        <Derivation
          lines={[
            { math: <>To reach a spot, your last step comes from the left parent or the right parent</>, note: 'there is no other way in' },
            { math: <>routes to a spot = routes to left parent + routes to right parent</>, note: 'every route is counted exactly once' },
            { math: <>tₙ,ᵣ = tₙ₋₁,ᵣ₋₁ + tₙ₋₁,ᵣ</>, note: 'the recursive rule of Pascal’s triangle' },
          ]}
        />
        <h3 className="pt-3 font-semibold">The same numbers expand (a + b)ⁿ</h3>
        <p>
          Multiplying out (a + b)(a + b)(a + b)… means choosing <A>a</A> or <B>b</B> from each bracket: just like choosing left or right at each peg. The
          number of ways to choose r <B>b</B>’s is the triangle entry.
        </p>
        <Segmented value={String(expRow)} onChange={(v) => setExpRow(Number(v))} options={[2, 3, 4, 5, 6].map((k) => ({ value: String(k), label: `n = ${k}` }))} />
        <div className="rounded-xl bg-page/70 p-4 text-center">
          <Eq big>
            (<A>a</A> + <B>b</B>)<sup>{expRow}</sup> = {expansion(expRow)}
          </Eq>
        </div>
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            { q: 'What is the row after 1, 4, 6, 4, 1?', choices: ['1, 5, 10, 10, 5, 1', '1, 5, 10, 5, 1', '1, 4, 10, 10, 4, 1'], answer: 0, explain: '1, 1+4, 4+6, 6+4, 4+1, 1.' },
            { q: 'What is the sum of row 8 (starting from row 0)?', choices: ['16', '64', '256', '512'], answer: 2, explain: 'Row n sums to 2ⁿ, and 2⁸ = 256.' },
            { q: <>The coefficient of <Eq>a²b³</Eq> in <Eq>(a + b)⁵</Eq> is…</>, choices: ['5', '10', '15', '20'], answer: 1, explain: 'Row 5 is 1, 5, 10, 10, 5, 1; three b’s is the entry 10.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
