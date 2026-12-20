import { useState } from 'react'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, C, Callout, Derivation, Eq, Frac, H, Readout, Row, Slider, Stage, Step } from '../components/ui'
import { num } from '../lib/math'

/* Colours: angle A and its point P are side-a (sky), angle B and Q side-b (amber), the chord (the length measured twice)
   hi (pink), the result side-c (green). */

const rad = (d: number) => (d * Math.PI) / 180

function Chords({ a, b }: { a: number; b: number }) {
  const cx = 130, cy = 130, R = 100
  const pt = (d: number) => ({ x: cx + R * Math.cos(rad(d)), y: cy - R * Math.sin(rad(d)) })
  const P = pt(a), Q = pt(b), P2 = pt(a - b), Q2 = pt(0)
  const dot = (p: { x: number; y: number }, col: string, label: string, dx = 8) => (
    <g>
      <circle cx={p.x} cy={p.y} r={4.5} fill={col} />
      <text x={p.x + (p.x >= cx ? dx : -dx)} y={p.y + (p.y <= cy ? -6 : 14)} textAnchor={p.x >= cx ? 'start' : 'end'} fontSize={11} fontWeight={700} fill={col}>
        {label}
      </text>
    </g>
  )
  return (
    <svg viewBox="-30 -10 320 280">
      <line x1={10} x2={250} y1={cy} y2={cy} stroke="var(--color-line)" />
      <line x1={cx} x2={cx} y1={10} y2={250} stroke="var(--color-line)" />
      <circle cx={cx} cy={cy} r={R} fill="none" stroke="var(--color-muted)" strokeWidth={1.5} />
      {/* the turned copy: same chord, with Q moved to (1, 0) */}
      <line x1={P2.x} y1={P2.y} x2={Q2.x} y2={Q2.y} stroke="var(--color-hi)" strokeWidth={2} strokeDasharray="5 4" />
      <line x1={cx} y1={cy} x2={P2.x} y2={P2.y} stroke="var(--color-muted)" strokeDasharray="3 3" />
      {/* the original chord */}
      <line x1={cx} y1={cy} x2={P.x} y2={P.y} stroke="var(--color-side-a)" strokeWidth={1.6} />
      <line x1={cx} y1={cy} x2={Q.x} y2={Q.y} stroke="var(--color-side-b)" strokeWidth={1.6} />
      <line x1={P.x} y1={P.y} x2={Q.x} y2={Q.y} stroke="var(--color-hi)" strokeWidth={2.5} />
      {dot(P, 'var(--color-side-a)', 'P (A)')}
      {dot(Q, 'var(--color-side-b)', 'Q (B)')}
      {dot(P2, 'var(--color-muted)', 'A − B')}
      {dot(Q2, 'var(--color-muted)', '(1, 0)')}
    </svg>
  )
}

export function CompoundAngles() {
  const [a, setA] = useState(75)
  const [b, setB] = useState(30)
  const ca = Math.cos(rad(a)), sa = Math.sin(rad(a)), cb = Math.cos(rad(b)), sb = Math.sin(rad(b))
  const chord1 = Math.hypot(ca - cb, sa - sb)
  const chord2 = Math.hypot(Math.cos(rad(a - b)) - 1, Math.sin(rad(a - b)))

  return (
    <TopicPage slug="compound-angles">
      <Step kind="hook" title="Is sin(30° + 60°) = sin 30° + sin 60°?">
        <p>
          It looks right, but sin 90° = 1, while sin 30° + sin 60° = <Eq><Frac n="1" d="2" /> + <Frac n="√3" d="2" /> ≈ 1.37</Eq>. Trig functions don’t split
          over a plus sign. So what <em>is</em> cos(A − B)? One chord on the unit circle, measured two ways, gives the answer.
        </p>
      </Step>

      <Step kind="play" title="Measure the same chord twice">
        <Stage visual={<Chords a={a} b={b} />}>
          <Slider label={<A>angle A</A>} value={a} min={0} max={360} step={15} onChange={setA} display={`${a}°`} color="var(--color-side-a)" />
          <Slider label={<B>angle B</B>} value={b} min={0} max={360} step={15} onChange={setB} display={`${b}°`} color="var(--color-side-b)" />
          <Readout>
            <Row label={<H>chord PQ</H>} value={num(chord1, 4)} />
            <Row label={<H>turned chord, A − B to (1, 0)</H>} value={num(chord2, 4)} />
            <Row label={<C>cos(A − B)</C>} value={num(Math.cos(rad(a - b)), 4)} />
            <Row label={<C>cos A cos B + sin A sin B</C>} value={num(ca * cb + sa * sb, 4)} />
            <Row label="cos A − cos B (the wrong guess)" value={num(ca - cb, 4)} />
          </Readout>
          <p className="text-base text-muted">Turning the circle doesn’t change a length: the two chords always match. Writing that down gives the formula.</p>
        </Stage>
      </Step>

      <Step kind="reveal" title="The proof, one chord at a time">
        <Derivation
          lines={[
            { math: <><A>P</A> = (cos A, sin A), <B>Q</B> = (cos B, sin B)</>, note: 'two points on the unit circle; the angle between them is A − B' },
            { math: <><H>PQ</H>² = (cos A − cos B)² + (sin A − sin B)²</>, note: 'distance formula' },
            { math: <>= (cos² A + sin² A) + (cos² B + sin² B) − 2(cos A cos B + sin A sin B)</>, note: 'expand both squares and regroup' },
            { math: <>= 2 − 2(cos A cos B + sin A sin B)</>, note: 'each bracket is 1: Pythagoras on the unit circle' },
            { math: <><H>PQ</H>² = (cos(A − B) − 1)² + sin²(A − B) = 2 − 2cos(A − B)</>, note: 'turn the circle so Q lands on (1, 0): P lands at angle A − B, and the chord is the same length' },
            { math: <><C>cos(A − B) = cos A cos B + sin A sin B</C></>, note: 'the two expressions for PQ² are equal' },
            { math: <>cos(A + B) = cos A cos B − sin A sin B</>, note: 'replace B with −B: cos(−B) = cos B and sin(−B) = −sin B' },
            { math: <>sin(A + B) = sin A cos B + cos A sin B</>, note: <>use sin θ = cos(<Frac n="π" d="2" /> − θ) on the cosine formula</> },
            { math: <>sin 2A = 2 sin A cos A, cos 2A = cos² A − sin² A</>, note: 'the double angle formulas: put B = A' },
          ]}
        />
        <Callout>
          Exact values follow straight away. <Eq>cos 15° = cos(45° − 30°) = <Frac n="√2" d="2" /> × <Frac n="√3" d="2" /> + <Frac n="√2" d="2" /> × <Frac n="1" d="2" /> = <Frac n="√6 + √2" d="4" /></Eq>.
        </Callout>
      </Step>

      <Step kind="check" title="Check yourself">
        <Quiz
          questions={[
            { q: 'Which is cos(A − B)?', choices: ['cos A − cos B', 'cos A cos B + sin A sin B', 'cos A cos B − sin A sin B', 'sin A cos B − cos A sin B'], answer: 1, explain: 'Subtracting the angles gives a plus sign in the middle.', hint: 'The sign in the middle is the opposite of the one in the brackets.' },
            { q: 'What is sin 75° exactly?', choices: [<Frac key="a" n="√6 + √2" d="4" />, <Frac key="b" n="√6 − √2" d="4" />, <Frac key="c" n="√3 + 1" d="2" />, <Frac key="d" n="√2" d="2" />], answer: 0, explain: <>sin(45° + 30°) = <Frac n="√2" d="2" /> × <Frac n="√3" d="2" /> + <Frac n="√2" d="2" /> × <Frac n="1" d="2" /> = <Frac n="√6 + √2" d="4" />.</>, hint: '75° = 45° + 30°.' },
            { q: 'If sin A = 0.6 and cos A = 0.8, what is sin 2A?', choices: ['1.2', '0.96', '0.28', '0.48'], answer: 1, explain: 'sin 2A = 2 sin A cos A = 2(0.6)(0.8) = 0.96.', hint: 'sin 2A = 2 sin A cos A.' },
            { q: 'Why is the chord in the proof the same length after turning the circle?', choices: ['Turning doesn’t change lengths', 'Because A = B', 'Because the radius is 1', 'It isn’t the same'], answer: 0, explain: 'A rotation moves points but keeps every distance, so the chord is equally long in both positions.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
