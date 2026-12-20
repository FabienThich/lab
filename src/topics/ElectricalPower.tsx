import { useState } from 'react'
import { Quiz } from '../components/Quiz'
import { TopicPage } from '../components/TopicPage'
import { A, B, C, Callout, Derivation, Eq, Frac, Hint, Readout, Row, Segmented, Slider, Stage, Step } from '../components/ui'
import { round } from '../lib/math'

/* Physics colours: current I = sky (side-a), voltage V = amber (side-b), power / energy = green (side-c). */

function Rectangle({ V, I }: { V: number; I: number }) {
  const u = Math.min(300 / I, 260 / V, 34) // px per unit
  const x0 = 120, y0 = 296
  return (
    <svg viewBox="0 0 560 380">
      <rect x={x0} y={y0 - V * u} width={I * u} height={V * u} fill="var(--color-side-c)" fillOpacity={0.2} stroke="var(--color-side-c)" strokeWidth={3} />
      {Array.from({ length: I }, (_, c) =>
        Array.from({ length: V }, (_, r) => (
          <rect key={`${c}-${r}`} x={x0 + c * u + 2} y={y0 - (r + 1) * u + 2} width={u - 4} height={u - 4} rx={3} fill="var(--color-side-c)" fillOpacity={0.55} />
        )),
      )}
      {/* each column is one coulomb of charge passing each second */}
      {Array.from({ length: I }, (_, c) => (
        <circle key={c} cx={x0 + c * u + u / 2} cy={y0 + 18} r={Math.min(9, u / 2.6)} fill="var(--color-side-a)" />
      ))}
      <line x1={x0} y1={y0 + 40} x2={x0 + I * u} y2={y0 + 40} stroke="var(--color-side-a)" strokeWidth={3} />
      <text x={x0 + (I * u) / 2} y={y0 + 60} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--color-side-a)">I = {I} A: {I} coulombs pass each second</text>
      <line x1={x0 - 20} y1={y0} x2={x0 - 20} y2={y0 - V * u} stroke="var(--color-side-b)" strokeWidth={3} />
      <text x={x0 - 28} y={y0 - (V * u) / 2} textAnchor="end" fontSize={14} fontWeight={700} fill="var(--color-side-b)">V = {V} V</text>
      <text x={x0 - 28} y={y0 - (V * u) / 2 + 18} textAnchor="end" fontSize={12} fill="var(--color-side-b)">{V} joules</text>
      <text x={x0 - 28} y={y0 - (V * u) / 2 + 33} textAnchor="end" fontSize={12} fill="var(--color-side-b)">per coulomb</text>
      <text x={x0 + I * u + 14} y={y0 - (V * u) / 2} fontSize={16} fontWeight={800} fill="var(--color-side-c)">{V * I} J</text>
      <text x={x0 + I * u + 14} y={y0 - (V * u) / 2 + 18} fontSize={12} fill="var(--color-side-c)">every second</text>
      <text x={x0 + I * u + 14} y={y0 - (V * u) / 2 + 36} fontSize={14} fontWeight={700} fill="var(--color-side-c)">= {V * I} W</text>
    </svg>
  )
}

type Appliance = { name: string; watts: number; hours: number }
const APPLIANCES: Appliance[] = [
  { name: 'LED bulb', watts: 9, hours: 5 },
  { name: 'old-style bulb', watts: 60, hours: 5 },
  { name: 'phone charger', watts: 5, hours: 3 },
  { name: 'laptop', watts: 60, hours: 6 },
  { name: 'TV', watts: 100, hours: 4 },
  { name: 'game console', watts: 150, hours: 3 },
  { name: 'kettle', watts: 1500, hours: 0.25 },
  { name: 'space heater', watts: 1500, hours: 6 },
]
const kwhMonth = (a: Appliance) => (a.watts / 1000) * a.hours * 30

function CostBars({ list, sel, rate }: { list: Appliance[]; sel: number; rate: number }) {
  const max = Math.max(...list.map(kwhMonth), 1)
  return (
    <svg viewBox="0 0 560 380">
      <text x={20} y={26} fontSize={13} fill="var(--color-muted)">monthly cost (30 days) at {rate}¢ per kWh</text>
      {list.map((a, i) => {
        const y = 44 + i * 41
        const w = (kwhMonth(a) / max) * 300
        const on = i === sel
        return (
          <g key={a.name}>
            <text x={130} y={y + 20} textAnchor="end" fontSize={13} fontWeight={on ? 800 : 500} fill={on ? 'var(--color-ink)' : 'var(--color-muted)'}>{a.name}</text>
            <rect x={140} y={y + 4} width={Math.max(2, w)} height={24} rx={4} fill="var(--color-side-c)" fillOpacity={on ? 1 : 0.45} />
            <text x={146 + Math.max(2, w)} y={y + 21} fontSize={13} fontWeight={on ? 800 : 500} fill={on ? 'var(--color-side-c)' : 'var(--color-muted)'}>
              ${((kwhMonth(a) * rate) / 100).toFixed(2)}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

export function ElectricalPower() {
  const [mode, setMode] = useState<'why' | 'cost'>('why')
  const [V, setV] = useState(6)
  const [I, setI] = useState(4)
  const [list, setList] = useState(APPLIANCES)
  const [sel, setSel] = useState(7)
  const [rate, setRate] = useState(10)
  const a = list[sel]
  const kWhDay = (a.watts / 1000) * a.hours

  return (
    <TopicPage slug="electrical-power">
      <Step kind="hook" title="What are you actually paying for?">
        <p>
          Your family's electricity bill doesn't charge for volts or amps. It charges for <strong>energy</strong>, in kilowatt-hours. A kettle and a phone
          charger both plug into the same outlet, so why does one cost so much more to run? It comes down to <C>power</C>: how many joules of energy per second.
        </p>
      </Step>

      <Step kind="play" title="Power is a rectangle">
        <Stage visual={mode === 'why' ? <Rectangle V={V} I={I} /> : <CostBars list={list} sel={sel} rate={rate} />}>
          <Segmented
            value={mode}
            onChange={setMode}
            options={[
              { value: 'why', label: '1. Why P = VI' },
              { value: 'cost', label: '2. What it costs' },
            ]}
          />
          {mode === 'why' ? (
            <>
              <Slider label={<B>voltage V</B>} value={V} min={1} max={10} onChange={setV} display={`${V} V`} color="var(--color-side-b)" />
              <Slider label={<A>current I</A>} value={I} min={1} max={10} onChange={setI} display={`${I} A`} color="var(--color-side-a)" />
              <Readout>
                <Row label={<C>power P = V × I</C>} value={`${V} × ${I} = ${V * I} W`} />
              </Readout>
              <Hint>Each blue dot is one coulomb of charge passing each second. Each one delivers V joules (the column). Count the green squares.</Hint>
            </>
          ) : (
            <>
              <div className="flex flex-wrap gap-1.5">
                {list.map((x, i) => (
                  <button
                    key={x.name}
                    onClick={() => setSel(i)}
                    className={`cursor-pointer rounded-full border px-3 py-1 text-sm ${i === sel ? 'border-accent bg-accent/15 text-accent' : 'border-line text-muted hover:text-ink'}`}
                  >
                    {x.name}
                  </button>
                ))}
              </div>
              <Slider
                label={`${a.name}: hours per day`}
                value={a.hours}
                min={0}
                max={24}
                step={0.25}
                onChange={(h) => setList(list.map((x, i) => (i === sel ? { ...x, hours: h } : x)))}
                display={`${a.hours} h`}
              />
              <Slider label="electricity price" value={rate} min={5} max={20} onChange={setRate} display={`${rate}¢ per kWh`} />
              <Readout>
                <Row label="power" value={`${a.watts} W = ${a.watts / 1000} kW`} />
                <Row label={<C>energy per day</C>} value={`${a.watts / 1000} × ${a.hours} = ${round(kWhDay, 3)} kWh`} />
                <Row label={<C>energy per month</C>} value={`${round(kWhDay * 30, 2)} kWh`} />
                <Row label="cost per month" value={`$${((kWhDay * 30 * rate) / 100).toFixed(2)}`} />
              </Readout>
            </>
          )}
        </Stage>
      </Step>

      <Step kind="reveal" title="Where the formulas come from">
        <h3 className="font-semibold">Power</h3>
        <Derivation
          lines={[
            { math: <><B>V</B> = <Frac n="joules" d="coulomb" /></>, note: 'voltage is the energy each coulomb of charge carries' },
            { math: <><A>I</A> = <Frac n="coulombs" d="second" /></>, note: 'current is how many coulombs pass each second' },
            { math: <><B>V</B> × <A>I</A> = <Frac n="joules" d="coulomb" /> × <Frac n="coulombs" d="second" /> = <Frac n="joules" d="second" /></>, note: 'the coulombs cancel, like the columns × the height of the rectangle' },
            { math: <><C>P</C> = <B>V</B><A>I</A></>, note: 'one joule per second is one watt (W)' },
          ]}
        />
        <h3 className="pt-3 font-semibold">Energy and cost</h3>
        <Derivation
          lines={[
            { math: <><C>P</C> = <Frac n="energy" d="time" /></>, note: 'power is energy per unit of time' },
            { math: <><C>E</C> = <C>P</C> × t</>, note: 'multiply both sides by time' },
            { math: <>1 kWh = 1000 W × 1 h = 1000 <Frac n="J" d="s" /> × 3600 s = 3 600 000 J</>, note: 'a kilowatt-hour is a big chunk of energy' },
            { math: <>cost = <C>E</C> (in kWh) × price per kWh</>, note: 'what appears on the bill' },
          ]}
        />
        <Callout>
          An LED bulb and an old-style bulb give about the same light, but the LED uses 9 W and the old bulb uses 60 W. The old bulb turns most of its energy
          into heat. <Eq>efficiency = <Frac n="useful energy out" d="energy in" /> × 100%</Eq>
        </Callout>
      </Step>

      <Step kind="check" title="Your turn">
        <Quiz
          questions={[
            { q: 'A toaster draws 10 A from a 120 V outlet. What is its power?', choices: ['12 W', '130 W', '1200 W', '110 W'], answer: 2, explain: 'P = VI = 120 × 10 = 1200 W.' },
            { q: 'A 100 W TV runs for 5 hours. How much energy does it use?', choices: ['0.5 kWh', '5 kWh', '20 kWh', '500 kWh'], answer: 0, explain: 'E = Pt = 0.1 kW × 5 h = 0.5 kWh.', hint: 'Change watts to kilowatts first: 100 W = 0.1 kW.' },
            { q: 'Electricity costs 10¢ per kWh. What does 0.5 kWh cost?', choices: ['0.5¢', '5¢', '50¢', '$5'], answer: 1, explain: '0.5 × 10¢ = 5¢.' },
            { q: 'Why is P = V × I?', choices: [<>joules per coulomb × coulombs per second = joules per second</>, 'Because volts and amps are the same unit', 'It is a definition with no reason'], answer: 0, explain: 'The coulombs cancel, leaving energy per second, which is power.' },
          ]}
        />
      </Step>
    </TopicPage>
  )
}
