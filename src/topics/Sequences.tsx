import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, Button, C, Callout, Derivation, Eq, H, Hint, Readout, Row, Segmented, Slider, Step } from '../components/ui'

type Mode = 'arith' | 'geo'
const ROWS = [1, 2, 3, 4, 5, 6]
const LAST = 8 // the scenes run from 0 to LAST
/** how long each scene stays up while playing, long enough to read its caption */
const HOLD = [3500, 4500, 5000, 7000, 6500, 8000, 7000, 6500]
const show = (v: number) => v.toLocaleString('en-CA')

const SKY = 'var(--color-side-a)'
const AMBER = 'var(--color-side-b)'
const GREEN = 'var(--color-side-c)'
const PINK = 'var(--color-hi)'
const INK = 'var(--color-ink)'

/** Something that glides to (x, y) and fades in or out whenever the scene changes. */
function Move({ x, y, on = true, delay = 0, children }: { x: number; y: number; on?: boolean; delay?: number; children: ReactNode }) {
  return (
    <g className="seq-move" style={{ transform: `translate(${x}px, ${y}px)`, opacity: on ? 1 : 0, transitionDelay: `${delay}s` }}>
      {children}
    </g>
  )
}

const rowY = (i: number) => 66 + i * 42
const START = 178 // where the first number sits in every row
const partX = (j: number) => START + 20 + j * 42 // the "+ 3" pieces after it
const GENERAL = 346

function SequenceMovie({ mode, a, k, scene }: { mode: Mode; a: number; k: number; scene: number }) {
  const geo = mode === 'geo'
  const op = geo ? '×' : '+'
  const listed = scene >= 2
  /** "+ (4 − 1) × 3", or "× 2" with the exponent 4 − 1; `unit` is the number or its letter */
  const folded = (n: ReactNode, unit: ReactNode, letters: boolean) =>
    geo ? (
      <text>
        × <tspan fill={AMBER} fontStyle={letters ? 'italic' : undefined}>{unit}</tspan>
        <tspan dy={-9} dx={2} fontSize={16} fill={PINK}>{n} − 1</tspan>
      </text>
    ) : (
      <text>
        + <tspan fill={PINK}>({n} − 1)</tspan>
        {letters ? '' : ' × '}
        <tspan fill={AMBER} fontStyle={letters ? 'italic' : undefined}>{unit}</tspan>
      </text>
    )

  return (
    <svg viewBox="0 0 520 384" className="math block w-full" fontSize={23} fill={INK} role="img" aria-label="Animation: where the formula for the nth term comes from. The caption above describes each step.">
      <Move x={START} y={28} on={scene >= 3 && scene < 7}><text textAnchor="middle" fontSize={15} fill={SKY}>start</text></Move>
      <Move x={462} y={28} on={scene >= 5}><text textAnchor="middle" fontSize={15} fill={PINK}>how many {scene >= 7 ? (geo ? 'r’s' : 'd’s') : `${k}s`}?</text></Move>

      {/* the jumps from each number to the next */}
      {ROWS.slice(1).map((n, i) => (
        <Move key={n} x={50 + i * 76} y={155} on={scene === 1} delay={scene === 1 ? i * 0.3 : 0}>
          <path d="M6 0 Q38 -44 70 0" fill="none" stroke={AMBER} strokeWidth={2.5} strokeLinecap="round" />
          <text x={38} y={-32} textAnchor="middle" fill={AMBER} fontWeight={600}>{op} {k}</text>
        </Move>
      ))}
      <Move x={497} y={186} on={!listed}><text textAnchor="middle">…</text></Move>

      {ROWS.map((n, i) => {
        const y = rowY(i)
        const value = geo ? a * k ** i : a + i * k
        const lump = geo ? k ** i : i * k
        const slow = i * 0.35
        return (
          <g key={n}>
            <Move x={16} y={y} on={listed} delay={scene === 2 ? i * 0.15 : 0}>
              <text>n = <tspan fill={PINK}>{n}</tspan></text>
            </Move>
            {/* the term itself: it starts in the sequence, then drops into the list */}
            <Move x={listed ? 107 : 50 + i * 76} y={listed ? y : 186} delay={scene === 2 ? i * 0.15 : 0}>
              <text textAnchor="middle" fill={GREEN} fontWeight={600}>{value}</text>
            </Move>

            <Move x={149} y={y} on={scene >= 3} delay={scene === 3 ? slow : 0}><text textAnchor="middle">=</text></Move>
            <Move x={START} y={y} on={scene >= 3 && scene < 7} delay={scene === 3 ? slow : 0}>
              <text textAnchor="middle" fill={SKY} fontWeight={600}>{a}</text>
            </Move>
            <Move x={START} y={y} on={scene >= 7}><text textAnchor="middle" fill={SKY} fontStyle="italic">a</text></Move>

            {i > 0 && (
              <Move x={partX(0)} y={y} on={scene === 3} delay={scene === 3 || scene === 4 ? slow : 0}>
                <text>{op} <tspan fill={AMBER} fontWeight={600}>{lump}</tspan></text>
              </Move>
            )}
            {/* the same amount split into pieces, which slide out of it and later fold back together */}
            {Array.from({ length: i }, (_, j) => (
              <Move key={j} x={scene === 4 || scene === 5 ? partX(j) : partX(0)} y={y} on={scene === 4 || scene === 5} delay={scene === 4 ? slow : 0}>
                <text>{op} <tspan fill={AMBER} fontWeight={600}>{k}</tspan></text>
              </Move>
            ))}

            <Move x={462} y={y} on={scene >= 5} delay={scene === 5 ? 0.4 + i * 0.6 : 0}>
              <rect x={-20} y={-23} width={40} height={31} rx={9} fill={PINK} fillOpacity={0.14} />
              <text textAnchor="middle" fill={PINK} fontWeight={600}>{i}</text>
            </Move>

            <Move x={partX(0)} y={y} on={scene === 6} delay={scene === 6 ? 0.4 : 0}>{folded(n, k, false)}</Move>
            <Move x={partX(0)} y={y} on={scene >= 7}>{folded(n, geo ? 'r' : 'd', true)}</Move>
          </g>
        )
      })}

      {/* the pattern, written once for every n */}
      <Move x={0} y={scene === LAST ? GENERAL : GENERAL + 14} on={scene === LAST} delay={scene === LAST ? 0.3 : 0}>
        <rect x={8} y={-34} width={504} height={56} rx={12} fill={GREEN} fillOpacity={0.12} stroke={GREEN} strokeWidth={2} />
        <text x={26} y={2}>any <tspan fill={PINK} fontStyle="italic">n</tspan></text>
        <text x={149} y={2} textAnchor="end" fontStyle="italic" fill={GREEN}>tₙ <tspan fill={INK}>=</tspan></text>
        <text x={START} y={2} textAnchor="middle" fontStyle="italic" fill={SKY}>a</text>
        <g transform={`translate(${partX(0)},2)`}>{folded(<tspan fontStyle="italic">n</tspan>, geo ? 'r' : 'd', true)}</g>
        <text x={462} y={2} textAnchor="middle" fill={PINK}><tspan fontStyle="italic">n</tspan> − 1</text>
      </Move>
    </svg>
  )
}

function captions(mode: Mode, a: number, k: number): ReactNode[] {
  const geo = mode === 'geo'
  const t = (n: number) => (geo ? a * k ** (n - 1) : a + (n - 1) * k)
  const op = geo ? '×' : '+'
  const added = geo ? 'multiplied by' : 'added'
  const pieces = (c: number) => Array.from({ length: c }, () => k).join(` ${op} `)
  const amount = (c: number) => (geo ? k ** c : c * k)
  return [
    <>Here is a sequence. How do you get from one number to the next?</>,
    geo ? <>Each number is <B>{k} times</B> the one before it. We multiply by <B>{k}</B> every time.</> : <>Each number is <B>{k} more</B> than the one before it. We add <B>{k}</B> every time.</>,
    <>Line the numbers up and count them. <H>n</H> is the position: <C>{t(1)}</C> is number <H>1</H>, <C>{t(2)}</C> is number <H>2</H>, and so on.</>,
    <>Every number can start from <A>{a}</A>. After that, write what was {added}: <C>{t(3)}</C> is <A>{a}</A> {op} <B>{amount(2)}</B>, and <C>{t(4)}</C> is <A>{a}</A> {op} <B>{amount(3)}</B>.</>,
    <>Now expand it into <B>{k}</B>s: <B>{amount(2)}</B> is <B>{pieces(2)}</B>, and <B>{amount(3)}</B> is <B>{pieces(3)}</B>.</>,
    <>Count the <B>{k}</B>s in each row, then look at <H>n</H>. The number of <B>{k}</B>s is always <H>1 less than n</H>, because the first number hasn’t been {geo ? 'multiplied' : 'added to'} yet.</>,
    geo
      ? <>Multiplying by the same number again and again is a power. Row 4 has <H>4 − 1</H> of them, so its exponent is <H>4 − 1</H>.</>
      : <>Adding the same number again and again is multiplying. Row 4 has <H>4 − 1</H> of them, so it is <A>{a}</A> + <H>(4 − 1)</H> × <B>{k}</B>.</>,
    <>Swap the numbers for letters, so it works for other sequences too. <A>a</A> is the first number, and <B>{geo ? 'r' : 'd'}</B> is {geo ? 'the common ratio' : 'the common difference'}.</>,
    geo
      ? <>For any <H>n</H>: start at <A>a</A> and multiply by <B>r</B> a total of <H>n − 1</H> times. That is the formula, usually written <Eq>tₙ = <A>a</A><B>r</B><sup><H>n − 1</H></sup></Eq>.</>
      : <>For any <H>n</H>: start at <A>a</A> and add <B>d</B> a total of <H>n − 1</H> times. That is the formula: <Eq>tₙ = <A>a</A> + <H>(n − 1)</H><B>d</B></Eq>.</>,
  ]
}

function Player() {
  const [mode, setMode] = useState<Mode>('arith')
  const [first, setFirst] = useState({ arith: 4, geo: 3 })
  const [change, setChange] = useState({ arith: 3, geo: 2 })
  const [scene, setScene] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [n, setN] = useState(10)
  const geo = mode === 'geo'
  const a = first[mode]
  const k = change[mode]

  useEffect(() => {
    if (!playing) return
    const id = setTimeout(() => {
      setScene(scene + 1)
      if (scene + 1 >= LAST) setPlaying(false)
    }, HOLD[scene])
    return () => clearTimeout(id)
  }, [playing, scene])

  const go = (s: number) => {
    setPlaying(false)
    setScene(s)
  }
  const play = () => {
    if (scene === LAST) setScene(0)
    setPlaying(!playing)
  }

  return (
    <div className="mx-auto max-w-[36rem] space-y-4">
      <Segmented
        options={[{ value: 'arith', label: 'Arithmetic (add)' }, { value: 'geo', label: 'Geometric (multiply)' }]}
        value={mode}
        onChange={(m) => {
          setMode(m)
          setN(m === 'geo' ? Math.min(n, 15) : n)
          go(0)
        }}
      />
      <div aria-live="polite" className="flex min-h-[8.5rem] items-end text-lg sm:min-h-[5.5rem]"><p>{captions(mode, a, k)[scene]}</p></div>
      <div className="overflow-hidden rounded-xl border border-line bg-panel-2">
        <SequenceMovie key={mode} mode={mode} a={a} k={k} scene={scene} />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={play}>{playing ? '⏸ Pause' : scene === LAST ? '↺ Play again' : '▶ Play'}</Button>
        <Button variant="secondary" disabled={scene === 0} onClick={() => go(scene - 1)}>← Back</Button>
        <Button variant="secondary" disabled={scene === LAST} onClick={() => go(scene + 1)}>Next →</Button>
        <span className="ml-auto text-sm text-muted tabular-nums">Step {scene + 1} of {LAST + 1}</span>
      </div>

      <div className="grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
        <Slider label={<A>a: first number</A>} value={a} min={1} max={geo ? 5 : 9} onChange={(v) => setFirst({ ...first, [mode]: v })} color={SKY} />
        <Slider label={<B>{geo ? 'r: multiply by' : 'd: add each time'}</B>} value={k} min={2} max={geo ? 4 : 9} onChange={(v) => setChange({ ...change, [mode]: v })} color={AMBER} />
      </div>
      <Hint>Change the numbers and play it again. The number of {k}s is still 1 less than n.</Hint>

      <h3 className="pt-2 font-semibold">Jump to any term</h3>
      <Slider label={<H>n: which term?</H>} value={n} min={1} max={geo ? 15 : 100} onChange={setN} color={PINK} />
      <Readout>
        <Row label={<>how many {k}s</>} value={<H>{n} − 1 = {n - 1}</H>} />
        <Row
          label={<>term number {n}</>}
          value={
            geo
              ? <><A>{a}</A> × <B>{k}</B><sup><H>{n - 1}</H></sup> = <C>{show(a * k ** (n - 1))}</C></>
              : <><A>{a}</A> + <H>{n - 1}</H> × <B>{k}</B> = <C>{show(a + (n - 1) * k)}</C></>
          }
        />
      </Readout>
    </div>
  )
}

export function Sequences() {
  return (
    <TopicPage slug="sequences">
      <Step kind="hook" title="What is the 100th number?">
        <p className="math text-center text-2xl">4, 7, 10, 13, 16, 19, …</p>
        <p>
          The next number is 22. But what is the <strong>100th</strong> number? You could keep adding 3 until you get there, or you could find a pattern
          that jumps straight to it.
        </p>
      </Step>

      <Step kind="play" title="Watch the formula appear">
        <Player />
      </Step>

      <Step kind="reveal" title="The two formulas, side by side">
        <h3 className="font-semibold">Arithmetic: add d each time</h3>
        <Derivation
          lines={[
            { math: <>t₁ = <A>a</A></>, note: 'the first number: nothing added yet' },
            { math: <>t₂ = <A>a</A> + <B>d</B></>, note: 'one d' },
            { math: <>t₃ = <A>a</A> + <B>d</B> + <B>d</B> = <A>a</A> + <H>2</H><B>d</B></>, note: 'two d’s' },
            { math: <>t₄ = <A>a</A> + <B>d</B> + <B>d</B> + <B>d</B> = <A>a</A> + <H>3</H><B>d</B></>, note: 'three d’s: always 1 less than the position' },
            { math: <>tₙ = <A>a</A> + <H>(n − 1)</H><B>d</B></>, note: 'position n has n − 1 of them' },
          ]}
        />
        <h3 className="pt-3 font-semibold">Geometric: multiply by r each time</h3>
        <Derivation
          lines={[
            { math: <>t₁ = <A>a</A></>, note: 'the first number: not multiplied yet' },
            { math: <>t₂ = <A>a</A> × <B>r</B></>, note: 'one r' },
            { math: <>t₃ = <A>a</A> × <B>r</B> × <B>r</B> = <A>a</A><B>r</B><sup><H>2</H></sup></>, note: 'two r’s' },
            { math: <>t₄ = <A>a</A> × <B>r</B> × <B>r</B> × <B>r</B> = <A>a</A><B>r</B><sup><H>3</H></sup></>, note: 'three r’s: always 1 less than the position' },
            { math: <>tₙ = <A>a</A><B>r</B><sup><H>n − 1</H></sup></>, note: 'position n has n − 1 of them' },
          ]}
        />
        <Callout>
          The 100th number of 4, 7, 10, 13, … has <H>99</H> threes: <Eq>t₁₀₀ = <A>4</A> + <H>(100 − 1)</H>(<B>3</B>) = <C>301</C></Eq>.
        </Callout>
        <p>
          Next: what if you <em>add up</em> all the terms? See <Link to="/arithmetic-series" className="text-accent underline">Arithmetic Series</Link> and{' '}
          <Link to="/geometric-series" className="text-accent underline">Geometric Series</Link>.
        </p>
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            { q: 'Find the 30th term of 5, 9, 13, 17, …', choices: ['125', '121', '120', '149'], answer: 1, explain: 't₃₀ = 5 + (30 − 1)(4) = 5 + 116 = 121.', hint: 'Start at 5. How many 4s have been added by the 30th term?' },
            { q: 'Why is it n − 1 and not n?', choices: ['Because d is 1 less than a', 'Because the sequence starts at 0', 'Because the first term has nothing added to it yet'], answer: 2, explain: 'Term 1 is a by itself, so adding starts at term 2. The count stays 1 behind n.', hint: 'Look at the row for n = 1 in the animation.' },
            { q: 'Which formula gives 2, 6, 18, 54, …?', choices: [<>tₙ = 2(3)<sup>n − 1</sup></>, <>tₙ = 2(3)<sup>n</sup></>, <>tₙ = 3(2)<sup>n − 1</sup></>, <>tₙ = 2 + (n − 1)(4)</>], answer: 0, explain: 'It starts at a = 2 and multiplies by r = 3 each time.', hint: 'Test n = 1. It has to give 2. Then test n = 2 and n = 3.' },
            { q: 'Which term of 4, 7, 10, 13, … is equal to 61?', choices: ['the 19th', 'the 20th', 'the 21st'], answer: 1, explain: '61 = 4 + 57, and 57 is nineteen 3s. The number of 3s is n − 1, so n = 20.', hint: 'Find how many 3s were added to 4. Is that n, or n − 1?' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
