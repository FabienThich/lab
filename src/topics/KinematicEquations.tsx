import { useState } from 'react'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, C, Callout, Derivation, Eq, Frac, H, Hint, Readout, Row, Segmented, Slider, Stage, Step } from '../components/ui'
import { round } from '../lib/math'

/* Colours: the starting velocity v₁ and its rectangle = sky (side-a), the change aΔt and its triangle = amber (side-b),
   the displacement (the whole area) = green (side-c), the final velocity v₂ = pink (hi). */

const V1 = <>v<sub>1</sub></>
const V2 = <>v<sub>2</sub></>
const HALF = <Frac n="1" d="2" />
type View = 'trap' | 'under' | 'over'

const BOX = 26
const X0 = 54, Y0 = 30
const TS = 8, VS = 10 // 8 s across (1 s a box), 0–50 m/s up (5 m/s a box)
const gx = (t: number) => X0 + t * BOX
const gy = (v: number) => Y0 + (VS - v / 5) * BOX

function Scene({ v1, a, dt, view }: { v1: number; a: number; dt: number; view: View }) {
  const v2 = v1 + a * dt
  const up = v2 >= v1
  return (
    <svg viewBox="0 0 330 332">
      {Array.from({ length: TS + 1 }, (_, i) => <line key={`x${i}`} x1={gx(i)} x2={gx(i)} y1={gy(50)} y2={gy(0)} stroke="var(--color-line)" strokeWidth={0.8} />)}
      {Array.from({ length: VS + 1 }, (_, j) => (
        <g key={`y${j}`}>
          <line x1={gx(0)} x2={gx(TS)} y1={gy(j * 5)} y2={gy(j * 5)} stroke="var(--color-line)" strokeWidth={0.8} />
          {j > 0 && j % 2 === 0 && <text x={gx(0) - 5} y={gy(j * 5) + 4} textAnchor="end" fontSize={10} fill="var(--color-muted)">{j * 5}</text>}
        </g>
      ))}
      {[2, 4, 6, 8].map((t) => <text key={t} x={gx(t)} y={gy(0) + 14} textAnchor="middle" fontSize={10} fill="var(--color-muted)">{t}</text>)}
      <line x1={gx(0)} x2={gx(TS)} y1={gy(0)} y2={gy(0)} stroke="var(--color-muted)" strokeWidth={1.4} />
      <line x1={gx(0)} x2={gx(0)} y1={gy(0)} y2={gy(50)} stroke="var(--color-muted)" strokeWidth={1.4} />
      <text x={gx(TS)} y={gy(0) + 28} textAnchor="end" fontSize={11} fill="var(--color-muted)">t (s)</text>
      <text x={gx(0) - 44} y={gy(50) - 12} fontSize={11} fill="var(--color-muted)">v (m/s)</text>

      {view === 'trap' && <path d={`M${gx(0)},${gy(0)} L${gx(0)},${gy(v1)} L${gx(dt)},${gy(v2)} L${gx(dt)},${gy(0)} Z`} fill="var(--color-side-c)" fillOpacity={0.35} stroke="var(--color-side-c)" />}
      {view === 'under' && (
        <>
          <rect x={gx(0)} y={gy(Math.min(v1, v2))} width={dt * BOX} height={gy(0) - gy(Math.min(v1, v2))} fill="var(--color-side-a)" fillOpacity={0.35} stroke="var(--color-side-a)" />
          <path d={`M${gx(0)},${gy(v1)} L${gx(dt)},${gy(v2)} L${gx(up ? dt : 0)},${gy(Math.min(v1, v2))} Z`} fill="var(--color-side-b)" fillOpacity={up ? 0.45 : 0.45} stroke="var(--color-side-b)" />
        </>
      )}
      {view === 'over' && (
        <>
          <rect x={gx(0)} y={gy(Math.max(v1, v2))} width={dt * BOX} height={gy(0) - gy(Math.max(v1, v2))} fill="var(--color-side-c)" fillOpacity={0.18} stroke="var(--color-side-c)" strokeDasharray="4 3" />
          <path d={`M${gx(0)},${gy(v1)} L${gx(dt)},${gy(v2)} L${gx(up ? 0 : dt)},${gy(Math.max(v1, v2))} Z`} fill="var(--color-side-b)" fillOpacity={0.45} stroke="var(--color-side-b)" />
        </>
      )}
      <line x1={gx(0)} y1={gy(v1)} x2={gx(dt)} y2={gy(v2)} stroke="var(--color-ink)" strokeWidth={2.5} />
      <circle cx={gx(0)} cy={gy(v1)} r={5} fill="var(--color-side-a)" />
      <circle cx={gx(dt)} cy={gy(v2)} r={5} fill="var(--color-hi)" />
      <text x={gx(0) + 8} y={gy(v1) - 8} fontSize={12} fontWeight={700} fill="var(--color-side-a)">v₁</text>
      <text x={gx(dt) + 8} y={gy(v2) - 4} fontSize={12} fontWeight={700} fill="var(--color-hi)">v₂</text>
    </svg>
  )
}

export function KinematicEquations() {
  const [v1, setV1] = useState(10)
  const [a, setA] = useState(2.5)
  const [dt, setDt] = useState(4)
  const [view, setView] = useState<View>('under')
  // keep the line above the axis and inside the graph
  const aMin = Math.max(-4, -Math.floor((v1 / dt) * 2) / 2)
  const aMax = Math.min(5, Math.floor(((50 - v1) / dt) * 2) / 2)
  const A_ = Math.min(aMax, Math.max(aMin, a))
  const v2 = v1 + A_ * dt
  const rect = v1 * dt, tri = 0.5 * A_ * dt * dt, d = rect + tri

  return (
    <TopicPage slug="kinematic-equations">
      <Step kind="hook" title="How long must the runway be?">
        <p>
          A plane starts from rest and needs 75 m/s to take off. It speeds up at 2.5 m/s² the whole way. You know three numbers, and you want a fourth that none
          of them mentions. Five equations handle every problem like this, and all five come from one picture: a straight line on a velocity–time graph.
        </p>
      </Step>

      <Step kind="play" title="One line, three ways to find the area">
        <Stage visual={<Scene v1={v1} a={A_} dt={dt} view={view} />}>
          <Slider label={<A>starting velocity v₁</A>} value={v1} min={0} max={30} onChange={setV1} display={`${v1} m/s`} color="var(--color-side-a)" />
          <Slider label={<B>acceleration a</B>} value={A_} min={aMin} max={aMax} step={0.5} onChange={setA} display={`${A_} m/s²`} color="var(--color-side-b)" />
          <Slider label="time Δt" value={dt} min={1} max={8} onChange={setDt} display={`${dt} s`} />
          <Segmented<View> value={view} onChange={setView} options={[{ value: 'under', label: 'rectangle + triangle' }, { value: 'over', label: 'big rectangle − triangle' }, { value: 'trap', label: 'trapezoid' }]} />
          <Readout>
            <Row label={<H>final velocity v₂</H>} value={`${round(v2, 1)} m/s`} />
            <Row label={<A>rectangle v₁Δt</A>} value={`${round(rect, 1)} m`} />
            <Row label={<B>triangle {HALF}aΔt²</B>} value={`${round(tri, 1)} m`} />
            <Row label={<C>displacement Δd (the whole area)</C>} value={`${round(d, 1)} m`} />
          </Readout>
          <Hint>Switch between the three ways of cutting the area. The total never changes: three formulas for the same area.</Hint>
        </Stage>
      </Step>

      <Step kind="reveal" title="All five equations from the picture">
        <Derivation
          lines={[
            { math: <><B>a</B> = <Frac n={<>{V2} − {V1}</>} d="Δt" /></>, note: 'the slope of the v–t line is the acceleration' },
            { math: <>(1) {V2} = {V1} + <B>a</B>Δt</>, note: 'multiply by Δt and add v₁. No Δd in it.' },
            { math: <>(2) <C>Δd</C> = {HALF}({V1} + {V2})Δt</>, note: 'the area is a trapezoid: the average of the two parallel sides times the width. No a in it.' },
            { math: <>(3) <C>Δd</C> = <A>{V1}Δt</A> + <B>{HALF}aΔt²</B></>, note: <>rectangle (height v₁) plus triangle (base Δt, height v₂ − v₁ = aΔt, so {HALF} × Δt × aΔt). No v₂ in it.</> },
            { math: <>(4) <C>Δd</C> = {V2}Δt − <B>{HALF}aΔt²</B></>, note: 'the big rectangle (height v₂) minus the same triangle. No v₁ in it.' },
            { math: <>Δt = <Frac n={<>{V2} − {V1}</>} d="a" /></>, note: 'equation 1 solved for Δt' },
            { math: <><C>Δd</C> = {HALF}({V1} + {V2})<Frac n={<>{V2} − {V1}</>} d="a" /> = <Frac n={<>{V2}² − {V1}²</>} d="2a" /></>, note: 'put it into equation 2: (v₁ + v₂)(v₂ − v₁) is a difference of squares' },
            { math: <>(5) {V2}² = {V1}² + 2<B>a</B><C>Δd</C></>, note: 'multiply by 2a and add v₁². No Δt in it.' },
          ]}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <Callout>Each equation leaves out one of the five: <Eq>Δd, v₁, v₂, a, Δt</Eq></Callout>
          <Callout tone="warn">List what you know (with signs) and what you need. The fifth variable, the one you neither know nor need, tells you which equation to use.</Callout>
        </div>
        <p>
          The runway: v₁ = 0, v₂ = 75 m/s, a = 2.5 m/s², and you don’t know or need Δt. Equation 5 leaves out Δt: 75² = 0 + 2(2.5)Δd, so Δd = 1125 m, about
          1.1 km. These equations only work when the acceleration is constant: the v–t graph has to be a straight line.
        </p>
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            { q: 'A car starts from rest and accelerates at 3.0 m/s² for 4.0 s. Which equation finds the displacement directly?', choices: [<>Δd = v₁Δt + {HALF}aΔt²</>, <>v₂ = v₁ + aΔt</>, <>v₂² = v₁² + 2aΔd</>, <>Δd = {HALF}(v₁ + v₂)Δt</>], answer: 0, explain: 'You know v₁, a and Δt, and you don’t need v₂: equation 3 leaves out v₂.' },
            { q: 'A cyclist slows from 12 m/s to 4.0 m/s in 2.0 s. How far does she travel?', choices: ['16 m', '8.0 m', '32 m', '24 m'], answer: 0, explain: <>Δd = <Frac n="1" d="2" />(12 + 4.0)(2.0) = 16 m. Equation 2 needs no acceleration.</> },
            { q: <>On a v–t graph, which part of the area is {HALF}aΔt²?</>, choices: ['the triangle on top of the v₁ rectangle', 'the rectangle under v₁', 'the whole trapezoid', 'the slope of the line'], answer: 0, explain: 'The triangle has base Δt and height v₂ − v₁ = aΔt.' },
            { q: 'Why does equation 5 have no Δt?', choices: ['Δt was replaced using equation 1', 'time doesn’t matter for motion', 'it only works from rest', 'it is the area of a rectangle'], answer: 0, explain: 'Solving equation 1 for Δt and substituting into equation 2 removes it.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
