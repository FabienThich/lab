/* oxlint-disable react/only-export-components -- question data file: small render helpers live beside the generators */
import type { ReactNode } from 'react'
import { Frac } from '../../components/ui'
import { gcd } from '../../lib/math'
import type { Rng } from '../../lib/rng'
import { bank, one, prob, showLine, type Fact } from '../common'
import { Big, nm, numChoices, subs, sup } from '../fmt'
import { choose, type Kind, type PStep, type Problem } from '../types'

/* Grade 9 science (SNC1W), Chemistry: matter, atoms, the periodic table, ions and compounds. Practice only (no proof
   pages), test-style like the math sets. Every wrong choice still carries a hint for that mistake. */

/* ---------------- the first 20 elements ---------------- */
type El = { z: number; sym: string; name: string; a: number; group: number; kind: 'metal' | 'non-metal' | 'metalloid' }
const ELEMENTS: El[] = [
  { z: 1, sym: 'H', name: 'hydrogen', a: 1, group: 1, kind: 'non-metal' },
  { z: 2, sym: 'He', name: 'helium', a: 4, group: 18, kind: 'non-metal' },
  { z: 3, sym: 'Li', name: 'lithium', a: 7, group: 1, kind: 'metal' },
  { z: 4, sym: 'Be', name: 'beryllium', a: 9, group: 2, kind: 'metal' },
  { z: 5, sym: 'B', name: 'boron', a: 11, group: 13, kind: 'metalloid' },
  { z: 6, sym: 'C', name: 'carbon', a: 12, group: 14, kind: 'non-metal' },
  { z: 7, sym: 'N', name: 'nitrogen', a: 14, group: 15, kind: 'non-metal' },
  { z: 8, sym: 'O', name: 'oxygen', a: 16, group: 16, kind: 'non-metal' },
  { z: 9, sym: 'F', name: 'fluorine', a: 19, group: 17, kind: 'non-metal' },
  { z: 10, sym: 'Ne', name: 'neon', a: 20, group: 18, kind: 'non-metal' },
  { z: 11, sym: 'Na', name: 'sodium', a: 23, group: 1, kind: 'metal' },
  { z: 12, sym: 'Mg', name: 'magnesium', a: 24, group: 2, kind: 'metal' },
  { z: 13, sym: 'Al', name: 'aluminum', a: 27, group: 13, kind: 'metal' },
  { z: 14, sym: 'Si', name: 'silicon', a: 28, group: 14, kind: 'metalloid' },
  { z: 15, sym: 'P', name: 'phosphorus', a: 31, group: 15, kind: 'non-metal' },
  { z: 16, sym: 'S', name: 'sulfur', a: 32, group: 16, kind: 'non-metal' },
  { z: 17, sym: 'Cl', name: 'chlorine', a: 35, group: 17, kind: 'non-metal' },
  { z: 18, sym: 'Ar', name: 'argon', a: 40, group: 18, kind: 'non-metal' },
  { z: 19, sym: 'K', name: 'potassium', a: 39, group: 1, kind: 'metal' },
  { z: 20, sym: 'Ca', name: 'calcium', a: 40, group: 2, kind: 'metal' },
]
/** electrons per shell for the first 20 elements: 2, then 8, then 8, then the rest */
function shells(e: number): number[] {
  const out: number[] = []
  for (const cap of [2, 8, 8, 8]) {
    if (e <= 0) break
    out.push(Math.min(cap, e))
    e -= cap
  }
  return out
}
const valence = (el: El) => shells(el.z).at(-1)!
const period = (el: El) => shells(el.z).length
/** the ion an element forms: metals lose their valence electrons, non-metals gain enough to fill the shell */
function ionCharge(el: El): number | null {
  if (el.group === 18 || el.kind === 'metalloid' || el.sym === 'H' || el.sym === 'C') return null
  return el.kind === 'metal' ? valence(el) : valence(el) - 8
}
const charge = (q: number) => (q === 0 ? '' : sup(`${Math.abs(q) === 1 ? '' : Math.abs(q)}${q > 0 ? '+' : '-'}`))
const ionName = (el: El) => {
  if (el.kind === 'metal') return el.name
  const root: Record<string, string> = { N: 'nitr', O: 'ox', F: 'fluor', P: 'phosph', S: 'sulf', Cl: 'chlor' }
  return `${root[el.sym]}ide`
}
const arr = (list: number[]) => list.join(', ')

/** standard atomic notation: mass number over atomic number, before the symbol */
const Nuclide = ({ el, q = 0 }: { el: El; q?: number }) => (
  <span className="inline-flex items-center">
    <span className="mr-0.5 inline-flex flex-col text-right text-[0.55em] leading-tight">
      <span>{el.a}</span>
      <span>{el.z}</span>
    </span>
    <span>{el.sym}</span>
    {q !== 0 && <span className="self-start text-[0.6em]">{`${Math.abs(q) === 1 ? '' : Math.abs(q)}${q > 0 ? '+' : '−'}`}</span>}
  </span>
)

/** where a shell's electrons go, in degrees from the top: one at each of top, right, bottom, left, then they pair up (the first shell's two sit opposite) */
const seats = (shell: number, count: number) =>
  (shell === 0 ? [0, 180] : [0, 1, 2, 3].flatMap((d) => (d < count - 4 ? [d * 90 - 10, d * 90 + 10] : count > d ? [d * 90] : []))).slice(0, count)

/**
 * The same diagram on a worksheet: an empty nucleus and empty shells for the student to fill in (`done` fills them in, in the same spot).
 * Drawn in hundredths of an inch at its real size: a nucleus big enough to write in, and never over 1.9 in tall, so it fits the question's writing space.
 */
function BohrPaper({ el, e, done }: { el: El; e: number; done: boolean }) {
  const sh = shells(e)
  const radius = (i: number) => 28 + 16 * (i + 1)
  const half = radius(sh.length - 1) + 3
  return (
    <svg viewBox={`${-half} ${-half} ${2 * half} ${2 * half}`} style={{ width: `${(2 * half) / 100}in` }} className="mx-auto block">
      <circle r={28} fill="none" stroke="var(--color-ink)" strokeWidth={1.2} />
      {done && <text y={-3} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--color-ink)">{el.z} p</text>}
      {done && <text y={13} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--color-ink)">{el.a - el.z} n</text>}
      {sh.map((count, i) => (
        <g key={i}>
          <circle r={radius(i)} fill="none" stroke="var(--color-muted)" strokeWidth={0.8} />
          {done && seats(i, count).map((deg) => {
            const t = ((deg - 90) * Math.PI) / 180
            return <circle key={deg} cx={radius(i) * Math.cos(t)} cy={radius(i) * Math.sin(t)} r={3} fill="var(--color-side-a)" />
          })}
        </g>
      ))}
    </svg>
  )
}

/** a Bohr–Rutherford diagram: protons and neutrons in the nucleus, electrons in rings (paired up from the top) */
function BohrDiagram({ el, e }: { el: El; e: number }) {
  const sh = shells(e)
  const R = 70 + 30 * Math.max(0, sh.length - 1)
  return (
    <svg viewBox={`${-R - 14} ${-R - 14} ${2 * R + 28} ${2 * R + 28}`} className="mx-auto max-w-64">
      <circle r={26} fill="var(--color-hi)" fillOpacity={0.15} stroke="var(--color-hi)" />
      <text y={-3} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--color-ink)">{el.z} p</text>
      <text y={13} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--color-ink)">{el.a - el.z} n</text>
      {sh.map((count, i) => {
        const r = 40 + 30 * i
        return (
          <g key={i}>
            <circle r={r} fill="none" stroke="var(--color-line)" strokeWidth={1.5} />
            {seats(i, count).map((deg, k) => {
              const t = ((deg - 90) * Math.PI) / 180
              return <circle key={k} cx={r * Math.cos(t)} cy={r * Math.sin(t)} r={5} fill="var(--color-side-a)" />
            })}
          </g>
        )
      })}
    </svg>
  )
}

/* =================== Atoms =================== */
function subatomic(rng: Rng): Problem {
  const el = rng.pick(ELEMENTS)
  const q0 = ionCharge(el)
  const q = q0 !== null && rng.chance(0.35) ? q0 : 0
  const p = el.z, n = el.a - el.z, e = el.z - q
  const what = rng.pick(['protons', 'neutrons', 'electrons'] as const)
  const value = what === 'protons' ? p : what === 'neutrons' ? n : e
  const wrong: [number, ReactNode][] =
    what === 'protons'
      ? [[el.a, 'The mass number counts protons and neutrons together. The atomic number is the protons.'], [n, 'That’s the neutrons: mass number − atomic number.'], [e, 'In an ion the electrons change, but the protons never do.']]
      : what === 'neutrons'
        ? [[el.a, 'The mass number is protons + neutrons. Subtract the protons.'], [p, 'That’s the protons (the atomic number).'], [el.a + el.z, 'Subtract the atomic number from the mass number; don’t add.']]
        : [[p, q ? `A charge of ${q > 0 ? '+' : '−'}${Math.abs(q)} means ${q > 0 ? 'fewer' : 'more'} electrons than protons.` : 'Check the charge: a neutral atom has as many electrons as protons.'], [p + q, q > 0 ? 'A positive ion has LOST electrons: subtract.' : 'A negative ion has GAINED electrons: add.'], [el.a, 'The mass number counts protons and neutrons, not electrons.'], [n, 'That’s the neutrons.']]
  const steps: PStep[] = [{ ask: `How many ${what}?`, choices: numChoices(rng, value, wrong, (x) => nm(x), () => Math.max(0, value + rng.pick([-2, -1, 1, 2, 3]))) }]
  const label = q ? <>this {el.name} ion</> : <>this atom of {el.name}-{el.a}</>
  return prob(
    <>Look at {label}:<Big><Nuclide el={el} q={q} /></Big>How many {what} does it have?</>,
    steps,
    [
      { math: <>protons = atomic number = {p}</>, note: 'the bottom number; it decides which element it is' },
      { math: <>neutrons = mass number − atomic number = {el.a} − {p} = {n}</>, note: 'the top number counts protons + neutrons' },
      { math: q ? <>electrons = {p}{q > 0 ? ` − ${q}` : ` + ${-q}`} = {e}</> : <>electrons = protons = {e}</>, note: q ? `a ${q > 0 ? 'positive' : 'negative'} ion has ${q > 0 ? 'lost' : 'gained'} ${Math.abs(q)} electron${Math.abs(q) > 1 ? 's' : ''}` : 'a neutral atom: electrons = protons' },
    ],
    () => (p - e === q && p + n === el.a ? null : 'particle counts don’t add up'),
  )
}

function bohr(rng: Rng): Problem {
  const el = rng.pick(ELEMENTS)
  const q0 = ionCharge(el)
  const q = q0 !== null && rng.chance(0.3) ? q0 : 0
  const e = el.z - q
  const right = arr(shells(e))
  const wrong: [string, ReactNode][] = []
  if (e <= 2) wrong.push(['1, 1', 'Fill the first shell before starting a second.'], [arr(shells(e + 1)), `Count again: there ${e === 1 ? 'is 1 electron' : `are ${e} electrons`}.`], [String(e + 2), 'The first shell holds only 2 electrons.'])
  if (q) wrong.push([arr(shells(el.z)), `The ion has ${q > 0 ? 'lost' : 'gained'} ${Math.abs(q)} electron${Math.abs(q) > 1 ? 's' : ''}: count the electrons first.`])
  if (e > 2) wrong.push([arr([Math.min(8, e), ...(e > 8 ? [e - 8] : [])]), 'The first shell holds only 2 electrons.'])
  if (e > 10) wrong.push([arr([2, Math.min(18, e - 2), ...(e > 20 ? [e - 20] : [])].filter(Boolean)), 'In Grade 9 the shells fill 2, 8, 8: the second and third shells hold 8 each.'])
  const sh = shells(e)
  if (sh.length > 1) {
    const moved = [...sh]
    moved[moved.length - 2]--
    moved[moved.length - 1]++
    wrong.push([arr(moved), 'Fill each shell completely before starting the next one.'])
  }
  if (el.a - el.z !== e) wrong.push([arr(shells(el.a - el.z)), 'Count electrons from the atomic number (protons), not the neutrons.'])
  if (el.a <= 20 && el.a !== e) wrong.push([arr(shells(el.a)), 'The mass number counts protons and neutrons. Electrons match the atomic number.'])
  const steps: PStep[] = [{
    ask: 'Electrons in each shell, from the inside out:',
    choices: choose(rng, { key: right, content: right }, wrong.filter(([w]) => w && w !== right).map(([w, hint]) => ({ key: w, content: w, hint })), () => {
      const f = [...sh]
      const i = rng.int(0, f.length - 1)
      f[i] = Math.max(1, f[i] + rng.pick([-1, 1]))
      const k = arr(f)
      return { key: k, content: k, hint: 'Shells fill 2, 8, 8 from the inside out. The total must equal the number of electrons.' }
    }),
  }]
  return { ...prob(
    <>Draw the Bohr–Rutherford diagram of {q ? <>this {el.name} ion</> : el.name}.<Big><Nuclide el={el} q={q} /></Big>How are its electrons arranged?</>,
    steps,
    [
      { math: q ? <>electrons = {el.z}{q > 0 ? ` − ${q}` : ` + ${-q}`} = {e}</> : <>electrons = protons = {e}</>, note: q ? 'an ion: adjust the protons by the charge' : 'a neutral atom has as many electrons as protons' },
      { math: <>{right}</>, note: 'fill the shells from the inside: 2, then 8, then 8' },
      { math: <>nucleus: {el.z} p, {el.a - el.z} n</>, note: `neutrons = ${el.a} − ${el.z}` },
    ],
    () => (sh.reduce((s, x) => s + x, 0) === e ? null : 'shells don’t add up'),
    (done) => (done ? <BohrDiagram el={el} e={e} /> : <p className="text-center text-sm text-muted">the diagram appears when you finish</p>),
  ), paper: (done) => <BohrPaper el={el} e={e} done={done} /> }
}

/* =================== The periodic table =================== */
const FAMILY: Record<string, string[]> = {
  'alkali metals': ['lithium', 'sodium', 'potassium', 'rubidium', 'cesium'],
  'alkaline earth metals': ['beryllium', 'magnesium', 'calcium', 'strontium', 'barium'],
  halogens: ['fluorine', 'chlorine', 'bromine', 'iodine'],
  'noble gases': ['helium', 'neon', 'argon', 'krypton', 'xenon'],
}
const FAMILY_FACT: Record<string, string> = {
  'alkali metals': 'group 1: one valence electron, very reactive metals (they react with water)',
  'alkaline earth metals': 'group 2: two valence electrons, reactive metals',
  halogens: 'group 17: seven valence electrons, very reactive non-metals',
  'noble gases': 'group 18: a full outer shell, so they almost never react',
}
const KINDS_OF: Record<string, string[]> = {
  metal: ['iron', 'copper', 'sodium', 'magnesium', 'aluminum', 'calcium', 'gold', 'zinc', 'potassium', 'silver'],
  'non-metal': ['oxygen', 'nitrogen', 'sulfur', 'chlorine', 'carbon', 'neon', 'phosphorus', 'fluorine', 'helium', 'iodine'],
  metalloid: ['silicon', 'boron', 'germanium', 'arsenic'],
}
function family(rng: Rng): Problem {
  if (rng.chance(0.55)) {
    const fam = rng.pick(Object.keys(FAMILY))
    const name = rng.pick(FAMILY[fam])
    const steps = [one(rng, 'Which family?', fam, Object.keys(FAMILY).filter((f) => f !== fam).map((f) => [f, `${f[0].toUpperCase() + f.slice(1)}: ${FAMILY_FACT[f]}. Find ${name} on the table and check its column.`]))]
    return prob(<>Which chemical family does <strong>{name}</strong> belong to?</>, steps, [
      { math: <>{name}: {fam}</>, note: FAMILY_FACT[fam] },
      { math: <>a family is a column (group) of the periodic table</>, note: 'elements in the same family have the same number of valence electrons, so they react in similar ways' },
    ])
  }
  const kind = rng.pick(Object.keys(KINDS_OF))
  const name = rng.pick(KINDS_OF[kind])
  const why: Record<string, string> = {
    metal: 'Metals are on the left of the staircase line: shiny, good conductors, malleable.',
    'non-metal': 'Non-metals are on the right of the staircase line (plus hydrogen): dull, poor conductors, brittle when solid.',
    metalloid: 'Metalloids sit along the staircase line and have some properties of both.',
  }
  const steps = [one(rng, 'Which kind of element?', kind, [...Object.keys(KINDS_OF).filter((k) => k !== kind).map((k): [string, ReactNode] => [k, why[k]]), ['a compound', 'An element can’t be broken down; it is on the periodic table. A compound is two or more elements joined.']])]
  return prob(<>Is <strong>{name}</strong> a metal, a non-metal or a metalloid?</>, steps, [
    { math: <>{name}: {kind}</>, note: why[kind] },
  ])
}

function ptable(rng: Rng): Problem {
  const el = rng.pick(ELEMENTS.filter((e) => e.z > 2))
  const p = period(el), v = valence(el)
  if (rng.chance(0.5)) {
    const steps: PStep[] = [{ ask: 'How many electron shells?', choices: numChoices(rng, p, [[el.group, 'The group (column) tells the valence electrons. The period (row) tells the shells.'], [v, 'That’s the valence electrons. Count the rows instead.'], [p + 1, 'Period 1 already has one shell.']], (x) => nm(x), () => rng.pick([1, 2, 3, 4, 5])) }]
    return prob(<>{el.name[0].toUpperCase() + el.name.slice(1)} ({el.sym}) is in period {p}, group {el.group}. How many electron shells does an atom of {el.name} have?</>, steps, [
      { math: <>period {p} → {p} shells</>, note: 'the period (row) number equals the number of occupied shells' },
      { math: <>{arr(shells(el.z))}</>, note: `its ${el.z} electrons fill ${p} shells` },
    ])
  }
  const steps: PStep[] = [{ ask: 'How many valence electrons?', choices: numChoices(rng, v, [[el.group, el.group > 10 ? `For groups 13 to 18, subtract 10 from the group number.` : 'Check the column again.'], [p, 'The period (row) tells the number of shells, not the valence electrons.'], [8 - v, 'That’s how many it would need to GAIN to fill its outer shell.']], (x) => nm(x), () => rng.pick([1, 2, 3, 4, 5, 6, 7, 8])) }]
  return prob(<>{el.name[0].toUpperCase() + el.name.slice(1)} ({el.sym}) is in period {p}, group {el.group}. How many valence electrons does it have?</>, steps, [
    { math: <>group {el.group} → {v} valence electron{v > 1 ? 's' : ''}</>, note: el.group <= 2 ? 'groups 1 and 2: the group number' : 'groups 13 to 18: the group number minus 10' },
    { math: <>{arr(shells(el.z))}</>, note: `the last shell holds ${v}` },
  ])
}

/* =================== Ions and compounds =================== */
const METALS = ELEMENTS.filter((e) => e.kind === 'metal')
const NONMETALS = ELEMENTS.filter((e) => ionCharge(e) !== null && e.kind === 'non-metal')

function ions(rng: Rng): Problem {
  const el = rng.pick([...METALS, ...NONMETALS])
  const q = ionCharge(el)!
  const v = valence(el)
  const fmt = (c: number) => `${el.sym}${charge(c)}`
  const wrong: [string, ReactNode][] = [
    [fmt(-q), q > 0 ? 'Metals LOSE electrons, which leaves them positive.' : 'Non-metals GAIN electrons, which makes them negative.'],
    [q > 0 ? fmt(-(8 - v)) : fmt(v), q > 0 ? `It is far easier to lose ${v} than to gain ${8 - v}.` : `It is far easier to gain ${8 - v} than to lose ${v}.`],
    [fmt(q > 0 ? q + 1 : q - 1), `Count the valence electrons again: ${el.sym} has ${v}.`],
  ]
  if (Math.abs(q) > 1) wrong.push([fmt(q > 0 ? 1 : -1), 'The charge equals the number of electrons lost or gained.'])
  const steps = [one(rng, 'Which ion?', fmt(q), wrong)]
  return prob(<>What ion does <strong>{el.name}</strong> ({el.sym}, group {el.group}) form?</>, steps, [
    { math: <>{el.sym}: {arr(shells(el.z))}, so {v} valence electron{v > 1 ? 's' : ''}</>, note: 'Bohr–Rutherford arrangement' },
    { math: <>{q > 0 ? `loses ${q}` : `gains ${-q}`} → {fmt(q)}</>, note: q > 0 ? 'a metal loses its valence electrons to be left with a full shell' : 'a non-metal gains electrons until its outer shell holds 8' },
    { math: <>name: {ionName(el)} ion</>, note: q > 0 ? 'a metal ion keeps the element’s name' : 'a non-metal ion ends in “-ide”' },
  ])
}

/** the formula of the ionic compound of a metal and a non-metal: criss-cross the charges, then reduce */
function ionicFormula(m: El, n: El) {
  const a = ionCharge(m)!, b = -ionCharge(n)!
  const g = gcd(a, b)
  return { mSub: b / g, nSub: a / g, a, b }
}
const formula = (m: El, x: number, n: El, y: number) => `${m.sym}${x > 1 ? subs(x) : ''}${n.sym}${y > 1 ? subs(y) : ''}`
/** a formula drawn one element at a time (so sodium nitride, NaN, never reads as a broken number) */
const Chem = ({ f }: { f: string }) => <>{f.split(/(?=[A-Z(])/).map((t, i) => <span key={i}>{t}</span>)}</>

function ionic(rng: Rng): Problem {
  const m = rng.pick(METALS), n = rng.pick(NONMETALS)
  const { mSub, nSub, a, b } = ionicFormula(m, n)
  const right = formula(m, mSub, n, nSub)
  const wrong: [string, ReactNode][] = [
    [formula(m, 1, n, 1), `The charges must cancel: ${m.sym}${charge(a)} and ${n.sym}${charge(-b)} don’t balance one-to-one.`],
    [formula(m, nSub, n, mSub), 'Criss-cross: the metal’s charge becomes the non-metal’s subscript, and the non-metal’s becomes the metal’s.'],
    [formula(m, b, n, a), 'Reduce the subscripts to the lowest whole-number ratio.'],
    [formula(n, 1, m, 1), 'The metal is written first.'],
    [formula(m, 1, n, 2), 'Find each ion’s charge from its group first, then balance the charges.'],
    [formula(m, 2, n, 1), 'Find each ion’s charge from its group first, then balance the charges.'],
    [formula(m, 1, n, 3), 'Find each ion’s charge from its group first, then balance the charges.'],
  ]
  const steps: PStep[] = [
    {
      ask: 'Step 1: the two ions',
      choices: choose(rng, { key: 'ok', content: `${m.sym}${charge(a)} and ${n.sym}${charge(-b)}` }, [
        { key: 'flip', content: `${m.sym}${charge(-a)} and ${n.sym}${charge(b)}`, hint: 'Metals form positive ions; non-metals form negative ions.' },
        { key: 'v', content: `${m.sym}${charge(valence(m) === a ? a + 1 : valence(m))} and ${n.sym}${charge(-valence(n))}`, hint: 'A non-metal gains (8 − valence) electrons; a metal loses its valence electrons.' },
        { key: 'one', content: `${m.sym}${charge(1)} and ${n.sym}${charge(-1)}`, hint: 'Find each charge from the group number.' },
      ]),
      show: showLine(`${m.sym}${charge(a)} and ${n.sym}${charge(-b)}`),
    },
    { ask: 'Step 2: the formula', choices: choose(rng, { key: right, content: <Chem f={right} /> }, wrong.filter(([w]) => w !== right).map(([w, hint]) => ({ key: w, content: <Chem f={w} />, hint }))) },
  ]
  return prob(<>Write the chemical formula of the ionic compound formed by <strong>{m.name}</strong> and <strong>{n.name}</strong>.</>, steps, [
    { math: <>{m.sym}{charge(a)} and {n.sym}{charge(-b)}</>, note: `${m.name} is in group ${m.group}; ${n.name} is in group ${n.group}` },
    { math: <>{mSub > 1 ? `${mSub} × (+${a})` : `+${a}`} {nSub > 1 ? `+ ${nSub} × (−${b})` : `− ${b}`} = 0</>, note: 'the positive and negative charges must cancel' },
    { math: <><Chem f={right} />: {ionName(m)} {ionName(n)}</>, note: 'criss-cross the charges, reduce, and write the metal first' },
  ], () => (mSub * a === nSub * b && gcd(mSub, nSub) === 1 ? null : 'charges don’t balance'))
}

function ionname(rng: Rng): Problem {
  const m = rng.pick(METALS), n = rng.pick(NONMETALS)
  const { mSub, nSub } = ionicFormula(m, n)
  const f = formula(m, mSub, n, nSub)
  const right = `${m.name} ${ionName(n)}`
  const prefix = ['', '', 'di', 'tri'][nSub] ?? ''
  const steps = [one(rng, 'The name:', right, [
    [`${m.name} ${n.name}`, `The non-metal changes its ending to “-ide”: ${n.name} → ${ionName(n)}.`],
    [`${ionName(n)} ${m.name}`, 'Name the metal first, then the non-metal.'],
    [`${m.name} ${ionName(n).replace('ide', 'ate')}`, 'An “-ate” ending means oxygen is in the compound too. A compound of just two elements ends in “-ide”.'],
    ...(prefix ? [[`${m.name} ${prefix}${ionName(n)}`, 'Ionic compounds never use prefixes like di- or tri-: the charges already fix the ratio.'] as [string, ReactNode]] : []),
  ])]
  return prob(<>Name the ionic compound<Big><Chem f={f} /></Big></>, steps, [
    { math: <>{m.sym} → {m.name}</>, note: 'the metal keeps its name' },
    { math: <>{n.sym} → {ionName(n)}</>, note: 'the non-metal ends in “-ide”' },
    { math: <><Chem f={f} />: {right}</>, note: 'no prefixes for ionic compounds' },
  ])
}

/* a chemical formula as parts: an element with a count, or a bracketed group with a multiplier */
type Part = [string, number] | [Part[], number]
const FORMULAS: { name: string; parts: Part[] }[] = [
  { name: 'water', parts: [['H', 2], ['O', 1]] },
  { name: 'carbon dioxide', parts: [['C', 1], ['O', 2]] },
  { name: 'glucose', parts: [['C', 6], ['H', 12], ['O', 6]] },
  { name: 'calcium carbonate (chalk)', parts: [['Ca', 1], ['C', 1], ['O', 3]] },
  { name: 'calcium hydroxide', parts: [['Ca', 1], [[['O', 1], ['H', 1]], 2]] },
  { name: 'magnesium nitrate', parts: [['Mg', 1], [[['N', 1], ['O', 3]], 2]] },
  { name: 'aluminum sulfate', parts: [['Al', 2], [[['S', 1], ['O', 4]], 3]] },
  { name: 'ammonia', parts: [['N', 1], ['H', 3]] },
  { name: 'methane', parts: [['C', 1], ['H', 4]] },
  { name: 'sulfuric acid', parts: [['H', 2], ['S', 1], ['O', 4]] },
  { name: 'baking soda (sodium hydrogen carbonate)', parts: [['Na', 1], ['H', 1], ['C', 1], ['O', 3]] },
  { name: 'ammonium phosphate', parts: [[[['N', 1], ['H', 4]], 3], ['P', 1], ['O', 4]] },
  { name: 'rust (iron(III) oxide)', parts: [['Fe', 2], ['O', 3]] },
  { name: 'propane', parts: [['C', 3], ['H', 8]] },
  { name: 'sucrose (table sugar)', parts: [['C', 12], ['H', 22], ['O', 11]] },
  { name: 'calcium phosphate', parts: [['Ca', 3], [[['P', 1], ['O', 4]], 2]] },
]
const write = (parts: Part[]): string => parts.map(([x, n]) => (typeof x === 'string' ? x : `(${write(x)})`) + (n > 1 ? subs(n) : '')).join('')
function tally(parts: Part[], mult = 1, out: Record<string, number> = {}, ignoreBrackets = false) {
  for (const [x, n] of parts) {
    if (typeof x === 'string') out[x] = (out[x] ?? 0) + n * mult
    else tally(x, ignoreBrackets ? mult : mult * n, out, ignoreBrackets)
  }
  return out
}
function formcount(rng: Rng): Problem {
  const f = rng.pick(FORMULAS)
  const t = tally(f.parts), flat = tally(f.parts, 1, {}, true)
  const total = Object.values(t).reduce((a, b) => a + b, 0)
  const hasBracket = f.parts.some(([x]) => typeof x !== 'string')
  const types = Object.keys(t).length
  if (rng.chance(0.5)) {
    const wrong: [number, ReactNode][] = [
      [types, 'That’s how many different elements. Add up every atom.'],
      [f.parts.length, 'Each subscript counts atoms: add up the subscripts, not the symbols.'],
    ]
    if (hasBracket) wrong.push([Object.values(flat).reduce((a, b) => a + b, 0), 'The number after a bracket multiplies everything inside it.'])
    wrong.push([total + 1, 'Count again: an element with no subscript has one atom.'])
    const steps: PStep[] = [{ ask: 'Total number of atoms:', choices: numChoices(rng, total, wrong, (x) => nm(x), () => Math.max(2, total + rng.pick([-3, -2, 2, 3]))) }]
    return prob(<>How many atoms in total are in one particle of {f.name}?<Big>{write(f.parts)}</Big></>, steps, [
      ...Object.entries(t).map(([el, n]) => ({ math: <>{el}: {n}</>, note: '' })),
      { math: <>total = {Object.values(t).join(' + ')} = {total}</>, note: hasBracket ? 'a subscript after a bracket multiplies every atom inside' : 'no subscript means one atom' },
    ], () => (total > 0 ? null : 'empty'))
  }
  const el = rng.pick(Object.keys(t))
  const wrong: [number, ReactNode][] = [[total, 'That’s every atom. Count only this element.']]
  if (flat[el] !== t[el]) wrong.push([flat[el], 'The number after a bracket multiplies everything inside it.'])
  wrong.push([types, 'Count the atoms of this element, not the number of elements.'])
  const steps: PStep[] = [{ ask: <>Atoms of {el}:</>, choices: numChoices(rng, t[el], wrong, (x) => nm(x), () => Math.max(1, t[el] + rng.pick([-2, -1, 1, 2]))) }]
  return prob(<>How many atoms of <strong>{el}</strong> are in one particle of {f.name}?<Big>{write(f.parts)}</Big></>, steps, [
    { math: <>{el}: {t[el]}</>, note: flat[el] !== t[el] ? 'multiply the subscripts inside the bracket by the number after it' : 'read the subscript after the symbol (no subscript means 1)' },
  ])
}

/* =================== Matter =================== */
type Bank = { text: string; answer: string; why: string }[]
const MIXES: Bank = [
  { text: 'a gold ring (pure gold)', answer: 'element', why: 'only one kind of atom: gold' },
  { text: 'oxygen gas', answer: 'element', why: 'only oxygen atoms (in pairs, O₂)' },
  { text: 'aluminum foil', answer: 'element', why: 'only aluminum atoms' },
  { text: 'the helium in a balloon', answer: 'element', why: 'only helium atoms' },
  { text: 'a diamond', answer: 'element', why: 'only carbon atoms' },
  { text: 'copper wire', answer: 'element', why: 'only copper atoms' },
  { text: 'distilled water', answer: 'compound', why: 'one substance, H₂O: hydrogen and oxygen chemically joined' },
  { text: 'table salt (sodium chloride)', answer: 'compound', why: 'one substance, NaCl: two elements chemically joined' },
  { text: 'table sugar', answer: 'compound', why: 'one substance, C₁₂H₂₂O₁₁' },
  { text: 'carbon dioxide', answer: 'compound', why: 'one substance, CO₂' },
  { text: 'baking soda', answer: 'compound', why: 'one substance, NaHCO₃' },
  { text: 'rust (iron oxide)', answer: 'compound', why: 'iron and oxygen chemically joined' },
  { text: 'salt water', answer: 'solution (homogeneous mixture)', why: 'salt dissolved evenly: it looks like one substance but can be separated by evaporation' },
  { text: 'air', answer: 'solution (homogeneous mixture)', why: 'nitrogen, oxygen and other gases evenly mixed' },
  { text: 'vinegar', answer: 'solution (homogeneous mixture)', why: 'acetic acid dissolved evenly in water' },
  { text: 'brass (an alloy of copper and zinc)', answer: 'solution (homogeneous mixture)', why: 'an alloy is a solid solution: the metals are evenly mixed' },
  { text: 'clear apple juice', answer: 'solution (homogeneous mixture)', why: 'sugar and flavours dissolved evenly in water' },
  { text: 'tap water', answer: 'solution (homogeneous mixture)', why: 'water with dissolved minerals and chlorine' },
  { text: 'granite', answer: 'mechanical (heterogeneous) mixture', why: 'you can see the different minerals' },
  { text: 'a chocolate chip cookie', answer: 'mechanical (heterogeneous) mixture', why: 'you can see the different parts' },
  { text: 'a garden salad', answer: 'mechanical (heterogeneous) mixture', why: 'you can see and pick out each part' },
  { text: 'sand and water', answer: 'mechanical (heterogeneous) mixture', why: 'the sand settles out: you can see two parts' },
  { text: 'soil', answer: 'mechanical (heterogeneous) mixture', why: 'bits of rock, sand and plant matter you can see' },
  { text: 'orange juice with pulp', answer: 'mechanical (heterogeneous) mixture', why: 'you can see the pulp' },
  { text: 'concrete', answer: 'mechanical (heterogeneous) mixture', why: 'you can see the gravel and sand' },
]
const MIX_HINT: Record<string, string> = {
  element: 'An element has only one kind of atom and is on the periodic table.',
  compound: 'A compound is one pure substance made of two or more elements chemically joined, with a fixed formula.',
  'solution (homogeneous mixture)': 'A solution is a mixture that looks the same all the way through (one phase).',
  'mechanical (heterogeneous) mixture': 'A mechanical mixture has parts you can see.',
}
function mixtures(rng: Rng): Problem {
  const it = rng.pick(MIXES)
  const steps = [one(rng, 'Classify it:', it.answer, Object.keys(MIX_HINT).filter((k) => k !== it.answer).map((k) => [k, MIX_HINT[k]]))]
  return prob(<>Classify <strong>{it.text}</strong>.</>, steps, [
    { math: <>{it.answer}</>, note: it.why },
    { math: <>pure substance (element or compound) or mixture?</>, note: 'pure substances have one kind of particle; mixtures have two or more' },
  ])
}

const PHYS_CHANGES = ['ice melting into water', 'dissolving sugar in tea', 'boiling water', 'crushing a can', 'tearing paper', 'chopping wood', 'water vapour condensing on a cold window', 'mixing sand and gravel', 'a puddle evaporating', 'melting chocolate', 'shaping clay', 'freezing juice into a popsicle']
const CHEM_CHANGES = ['burning wood', 'a nail rusting', 'baking a cake', 'frying an egg', 'baking soda fizzing in vinegar', 'milk going sour', 'a silver spoon tarnishing', 'fireworks exploding', 'leaves changing colour in the fall', 'digesting food', 'a match lighting', 'bread turning brown in a toaster']
const CLUES = 'clues of a chemical change: a new colour, gas bubbles, heat or light given off, a solid (precipitate) forming, and it is hard to reverse'
function changes(rng: Rng): Problem {
  const wantChem = rng.chance(0.5)
  const right = rng.pick(wantChem ? CHEM_CHANGES : PHYS_CHANGES)
  const others = rng.shuffle(wantChem ? PHYS_CHANGES : CHEM_CHANGES).slice(0, 3)
  const steps = [one(rng, `Which is a ${wantChem ? 'chemical' : 'physical'} change?`, right, others.map((o) => [o, wantChem ? `${o[0].toUpperCase() + o.slice(1)} is a physical change: the substance is still the same substance.` : `${o[0].toUpperCase() + o.slice(1)} is a chemical change: a new substance forms.`]))]
  return prob(<>Which of these is a <strong>{wantChem ? 'chemical' : 'physical'}</strong> change?</>, steps, [
    { math: <>{right}</>, note: wantChem ? 'a new substance forms' : 'the substance changes form or state but is still the same substance' },
    { math: <>chemical change → new substance</>, note: CLUES },
  ])
}

const PHYS_PROPS = ['its colour', 'its melting point', 'its density', 'its hardness', 'how well it conducts electricity', 'its malleability (it can be hammered into sheets)', 'its solubility in water', 'its lustre (shine)', 'its boiling point', 'its state at room temperature']
const CHEM_PROPS = ['it burns in air (combustibility)', 'it reacts with water', 'it reacts with acids', 'it rusts in moist air', 'it tarnishes over time', 'it breaks down when heated', 'it does not react with oxygen']
const QUANT = ['its melting point is 660 °C', 'its density is 2.7 g/cm³', 'it boils at 100 °C', 'its mass is 25 g']
const QUAL = ['it is shiny', 'it is silvery grey', 'it feels smooth', 'it smells sweet', 'it is a solid at room temperature']
function props(rng: Rng): Problem {
  if (rng.chance(0.35)) {
    const wantQuant = rng.chance(0.5)
    const right = rng.pick(wantQuant ? QUANT : QUAL)
    const others = rng.shuffle(wantQuant ? QUAL : QUANT).slice(0, 3)
    const steps = [one(rng, `Which is ${wantQuant ? 'quantitative' : 'qualitative'}?`, right, others.map((o) => [o, wantQuant ? 'This describes a quality with words: qualitative. Quantitative means measured with a number.' : 'This is measured with a number and unit: quantitative.']))]
    return prob(<>Which observation is <strong>{wantQuant ? 'quantitative' : 'qualitative'}</strong>?</>, steps, [
      { math: <>{right}</>, note: wantQuant ? 'a measurement: a number with a unit' : 'a description in words, no measurement' },
    ])
  }
  const wantChem = rng.chance(0.5)
  const right = rng.pick(wantChem ? CHEM_PROPS : PHYS_PROPS)
  const others = rng.shuffle(wantChem ? PHYS_PROPS : CHEM_PROPS).slice(0, 3)
  const steps = [one(rng, `Which is a ${wantChem ? 'chemical' : 'physical'} property?`, right, others.map((o) => [o, wantChem ? 'You can observe this without making a new substance: a physical property.' : 'This describes how it reacts to make a new substance: a chemical property.']))]
  return prob(<>Which of these is a <strong>{wantChem ? 'chemical' : 'physical'}</strong> property of a substance?</>, steps, [
    { math: <>{right}</>, note: wantChem ? 'a chemical property describes how a substance reacts to form new substances' : 'a physical property can be observed or measured without changing the substance' },
  ])
}

const SUBSTANCES: [string, number][] = [['aluminum', 2.7], ['iron', 7.9], ['copper', 8.9], ['gold', 19.3], ['lead', 11.3], ['ice', 0.92], ['oak wood', 0.75], ['glass', 2.5], ['silver', 10.5], ['cork', 0.24]]
function density(rng: Rng): Problem {
  const [, D] = rng.pick(SUBSTANCES)
  const V = rng.pick([2, 4, 5, 8, 10, 12, 15, 20, 25, 40, 50])
  const m = Math.round(D * V * 10) / 10
  const d = m / V
  const mode = rng.pick(['D', 'D', 'm', 'V'] as const)
  const u = 'g/cm³'
  if (mode === 'D') {
    const steps: PStep[] = [{ ask: 'Its density:', choices: numChoices(rng, d, [[V / m, 'Density is mass over volume, not volume over mass.'], [m * V, 'Divide the mass by the volume; don’t multiply.'], [m - V, 'Density is a division: mass over volume.']], (x) => `${nm(x, 2)} ${u}`) }]
    return prob(<>A block has a mass of {nm(m)} g and a volume of {V} cm³. What is its density?</>, steps, [
      { math: <>D = <Frac n="m" d="V" /> = <Frac n={`${nm(m)} g`} d={`${V} cm³`} /> = {nm(d, 2)} {u}</>, note: 'density is the mass in each cubic centimetre' },
      { math: <>{nm(d, 2)} {d < 1 ? '<' : '>'} 1.00, so it {d < 1 ? 'floats' : 'sinks'}</>, note: 'less dense than water floats; more dense sinks' },
    ], () => (Math.abs(d * V - m) < 1e-9 ? null : 'density wrong'))
  }
  if (mode === 'm') {
    const steps: PStep[] = [{ ask: 'Its mass:', choices: numChoices(rng, m, [[D / V, 'Multiply both sides by V: m = D × V.'], [V / D, 'Multiply density by volume: m = D × V.'], [D + V, 'Multiply, don’t add: m = D × V.']], (x) => `${nm(x, 2)} g`) }]
    return prob(<>A sample has a density of {nm(D, 2)} {u} and a volume of {V} cm³. What is its mass?</>, steps, [
      { math: <>D = <Frac n="m" d="V" />, so m = D × V</>, note: 'multiply both sides by V' },
      { math: <>m = {nm(D, 2)} × {V} = {nm(m, 2)} g</>, note: '' },
    ], () => (Math.abs(D * V - m) < 0.051 ? null : 'mass wrong'))
  }
  const vol = m / D
  const steps: PStep[] = [{ ask: 'Its volume:', choices: numChoices(rng, vol, [[D / m, 'Rearrange: the volume is the mass divided by the density.'], [m * D, 'Divide the mass by the density.'], [m - D, 'Divide the mass by the density; don’t subtract.']], (x) => `${nm(x, 2)} cm³`) }]
  return prob(<>A sample has a mass of {nm(m)} g and a density of {nm(D, 2)} {u}. What is its volume?</>, steps, [
    { math: <>D = <Frac n="m" d="V" />, so V = <Frac n="m" d="D" /></>, note: 'multiply both sides by V, then divide by D' },
    { math: <>V = <Frac n={`${nm(m)} g`} d={`${nm(D, 2)} ${u}`} /> = {nm(vol, 2)} cm³</>, note: '' },
  ], () => (Math.abs(vol * D - m) < 1e-9 ? null : 'volume wrong'))
}

const TRUE_PT = ['All matter is made of tiny particles.', 'The particles of matter are always moving.', 'There are empty spaces between particles.', 'Particles attract each other.', 'Particles move faster when they are heated.', 'Each pure substance has its own kind of particle.']
const FALSE_PT: [string, string][] = [
  ['Particles stop moving in a solid.', 'Particles in a solid still vibrate in place.'],
  ['Particles get bigger when they are heated.', 'Heating makes particles move faster and spread apart; each particle stays the same size.'],
  ['There is air between the particles of a substance.', 'The spaces between particles are empty: air is itself made of particles.'],
  ['Particles of a gas are bigger than particles of a solid.', 'The same substance has the same particles in every state; only their spacing and speed change.'],
  ['Particles of a liquid do not attract each other.', 'All particles attract each other; that’s what holds liquids and solids together.'],
  ['Cooling a substance makes its particles move faster.', 'Cooling slows particles down.'],
]
function particle(rng: Rng): Problem {
  const askTrue = rng.chance(0.6)
  if (askTrue) {
    const right = rng.pick(TRUE_PT)
    const steps = [one(rng, 'Which is part of the particle theory?', right, rng.shuffle(FALSE_PT).slice(0, 3).map(([s, h]) => [s, h]))]
    return prob(<>Which statement is part of the <strong>particle theory of matter</strong>?</>, steps, [
      { math: <>{right}</>, note: 'one of the main ideas of the particle theory' },
      { math: <>made of particles · always moving · spaces between · attract each other · faster when heated</>, note: 'the particle theory in brief' },
    ])
  }
  const [right, why] = rng.pick(FALSE_PT)
  const steps = [one(rng, 'Which is NOT part of the particle theory?', right, rng.shuffle(TRUE_PT).slice(0, 3).map((s) => [s, 'This one is part of the particle theory. Look for the statement that breaks it.']))]
  return prob(<>Which statement is <strong>not</strong> part of the particle theory of matter?</>, steps, [
    { math: <>{right}</>, note: why },
  ])
}

const STATES: [string, string][] = [
  ['solid to liquid', 'melting'], ['liquid to solid', 'freezing (solidification)'], ['liquid to gas', 'evaporation (boiling)'],
  ['gas to liquid', 'condensation'], ['solid straight to gas', 'sublimation'], ['gas straight to solid', 'deposition'],
]
const STATE_EG: Record<string, string> = {
  melting: 'an ice cube in your hand', 'freezing (solidification)': 'water turning to ice in a freezer', 'evaporation (boiling)': 'a puddle drying up',
  condensation: 'drops forming on a cold glass', sublimation: 'dry ice turning into fog', deposition: 'frost forming on a window',
}
function states(rng: Rng): Problem {
  const [change, name] = rng.pick(STATES)
  const useExample = rng.chance(0.5)
  const others = STATES.filter(([, n]) => n !== name)
  const steps = [one(rng, 'What is this change called?', name, rng.shuffle(others).slice(0, 3).map(([c, n]) => [n, `${n[0].toUpperCase() + n.slice(1)} is ${c}.`]))]
  return prob(
    useExample ? <>Name the change of state: <strong>{STATE_EG[name]}</strong>.</> : <>A substance changes from <strong>{change}</strong>. What is this change of state called?</>,
    steps,
    [
      { math: <>{change}: {name}</>, note: `for example, ${STATE_EG[name]}` },
      { math: <>heating: particles speed up and spread apart</>, note: 'melting, evaporation and sublimation need energy; freezing, condensation and deposition give it off' },
    ],
  )
}

/* =================== Topics from the SNC1W guide: atomic theory, Lewis diagrams, molecules, uses =================== */

const HISTORY: Fact[] = [
  { q: 'Who discovered the electron, using a cathode ray tube?', a: 'Thomson', wrong: [['Rutherford', 'Rutherford found the nucleus with gold foil.'], ['Dalton', 'Dalton’s atoms were solid, indivisible spheres.'], ['Chadwick', 'Chadwick discovered the neutron.']], why: 'J. J. Thomson, 1897: the plum pudding (raisin bun) model' },
  { q: 'In the gold foil experiment, most alpha particles passed straight through. What did Rutherford conclude?', a: 'the atom is mostly empty space', wrong: [['the atom is a solid ball', 'Then the particles would have bounced off.'], ['electrons are in fixed shells', 'That was Bohr’s idea.'], ['gold has no protons', 'Every atom has protons.']], why: 'each result goes with one conclusion' },
  { q: 'In the gold foil experiment, a few alpha particles bounced back. What did Rutherford conclude?', a: 'there is a small, dense, positive nucleus', wrong: [['the atom is mostly empty space', 'That came from the particles that went straight through.'], ['electrons orbit in shells', 'That was Bohr.'], ['the foil was too thick', 'The bounces showed something tiny and dense.']], why: 'only a direct hit on the tiny positive nucleus bounces back' },
  { q: 'Whose model put electrons in fixed energy levels (shells)?', a: 'Bohr', wrong: [['Dalton', 'Dalton had no electrons in his model.'], ['Thomson', 'Thomson’s electrons were spread through a positive “pudding”.'], ['Democritus', 'Democritus only had the idea of atoms.']], why: 'Bohr, 1913, using evidence from spectral lines' },
  { q: 'Who discovered the neutron?', a: 'Chadwick', wrong: [['Rutherford', 'Rutherford discovered the nucleus and the proton.'], ['Thomson', 'Thomson discovered the electron.'], ['Bohr', 'Bohr described electron shells.']], why: 'James Chadwick, 1932' },
  { q: 'Which model described atoms as solid, indivisible spheres, identical within an element?', a: 'Dalton’s billiard-ball model', wrong: [['Thomson’s plum pudding model', 'Thomson’s atom had electrons inside it.'], ['Rutherford’s nuclear model', 'Rutherford’s atom was mostly empty space.'], ['the Bohr model', 'Bohr’s atom had shells.']], why: 'early 1800s, before any subatomic particles were known' },
  { q: 'Who first proposed the idea of the indivisible “atomos”, with no experiments?', a: 'Democritus', wrong: [['Aristotle', 'Aristotle believed in four elements: earth, air, fire, water.'], ['Dalton', 'Dalton had experimental evidence, about 2200 years later.'], ['Bohr', 'Bohr worked in the 1900s.']], why: 'about 400 BCE: a philosophical idea' },
  { q: 'Why do models of the atom keep changing?', a: 'new experimental evidence doesn’t fit the old model', wrong: [['scientists like to argue', 'Models change because of evidence.'], ['atoms change over time', 'Atoms haven’t changed; our evidence has.'], ['old models were guesses with no evidence', 'Each model fit the evidence of its time.']], why: 'evidence → model → new evidence → better model' },
]

function lewis(rng: Rng): Problem {
  const el = rng.pick(ELEMENTS.filter((e) => e.z <= 20))
  const v = valence(el)
  if (rng.chance(0.5)) {
    const steps: PStep[] = [{ ask: 'Dots around the symbol:', choices: numChoices(rng, v, [[el.z, 'A Lewis diagram shows only the valence electrons, not all of them.'], [el.group, el.group > 2 ? 'For groups 13 to 18, subtract 10 from the group number.' : 'Count the outer shell only.'], [8 - v || 1, 'That is how many it would need to fill the shell.']], (x) => String(x), () => rng.int(1, 8) === v ? v + 1 : rng.int(1, 8)) }]
    return prob(<>How many dots go around the symbol <strong>{el.sym}</strong> in the Lewis (electron dot) diagram of {el.name}?</>, steps, [
      { math: <>{el.name}: {shells(el.z).join(', ')}</>, note: 'fill the shells 2, 8, 8, 2' },
      { math: <>{v} valence electron{v === 1 ? '' : 's'} → {v} dot{v === 1 ? '' : 's'}</>, note: 'a Lewis diagram shows only the outer (valence) shell' },
    ])
  }
  const p = period(el)
  const sh = (n: number) => `${n} shell${n === 1 ? '' : 's'}`
  const opt = (a: number, b: number) => `${sh(a)}, ${b} valence`
  const right = opt(p, v)
  const wrong: [string, string][] = [
    [opt(v, p), 'The period gives the number of shells; the group gives the valence electrons.'],
    [opt(p, el.z), 'Valence electrons are only those in the outer shell.'],
    [opt(p + 1, v), 'The period number is the number of occupied shells.'],
    [opt(p, 8 - v), 'That is how many it would need to fill its outer shell.'],
    [opt(Math.max(1, p - 1), v), 'The period number is the number of occupied shells.'],
  ]
  const steps: PStep[] = [{ ask: 'Shells, and valence electrons:', choices: choose(rng, { key: right, content: right }, wrong.filter(([w]) => w !== right).map(([w, hint]) => ({ key: w, content: w, hint }))) }]
  return prob(<>{el.name[0].toUpperCase() + el.name.slice(1)} is in period {p}, group {el.group}. How many electron shells does it have, and how many valence electrons?</>, steps, [
    { math: <>period {p} → {p} shells</>, note: 'the row number' },
    { math: <>group {el.group} → {v} valence electron{v === 1 ? '' : 's'}</>, note: el.group > 2 ? (el.z === 2 ? 'helium is the exception: only 2' : 'groups 13 to 18: subtract 10') : 'groups 1 and 2: the group number' },
  ])
}

const MOLECULES: Fact[] = [
  { q: 'Which of these is a diatomic element?', a: 'O₂', wrong: [['H₂O', 'Water is a compound: two elements.'], ['He', 'Helium atoms stay single.'], ['CO₂', 'Carbon dioxide is a compound.']], why: 'H₂, N₂, O₂, F₂, Cl₂, Br₂, I₂ (HOFBrINCl)' },
  { q: 'How many atoms are in 2H₂O?', a: '6', wrong: [['3', 'The 2 in front means two molecules: 2 × 3.'], ['4', 'Each H₂O has 3 atoms, and there are 2 molecules.'], ['5', 'Multiply the whole molecule by the coefficient.']], why: 'coefficient 2 × (2 H + 1 O) = 6' },
  { q: 'In 3CO₂, what does the 3 mean?', a: 'there are three molecules', wrong: [['there are three oxygen atoms', 'The subscript ₂ counts oxygen in each molecule.'], ['there are three carbon atoms in each molecule', 'Each molecule has one carbon.'], ['the molecule has three elements', 'CO₂ has two elements.']], why: 'a coefficient in front counts molecules; a subscript counts atoms in one molecule' },
  { q: 'Which is a molecule of an element (not a compound)?', a: 'N₂', wrong: [['NH₃', 'Ammonia has two elements.'], ['NaCl', 'Sodium chloride has two elements.'], ['CH₄', 'Methane has two elements.']], why: 'two atoms of the same element' },
  { q: 'Which compound is ionic?', a: 'NaCl', wrong: [['H₂O', 'Hydrogen and oxygen are both non-metals: molecular.'], ['CO₂', 'Carbon and oxygen are non-metals: molecular.'], ['CH₄', 'Carbon and hydrogen are non-metals: molecular.']], why: 'a metal with a non-metal: ionic; only non-metals: molecular' },
  { q: 'What is the chemical formula of glucose?', a: 'C₆H₁₂O₆', wrong: [['C₁₂H₂₂O₁₁', 'That is sucrose (table sugar).'], ['CH₄', 'That is methane.'], ['H₂O₂', 'That is hydrogen peroxide.']], why: 'made by photosynthesis' },
  { q: 'Which formula is ammonia?', a: 'NH₃', wrong: [['CH₄', 'That is methane.'], ['N₂', 'That is nitrogen gas.'], ['NaHCO₃', 'That is baking soda.']], why: 'one nitrogen, three hydrogens' },
  { q: 'CO and Co are different. What is Co?', a: 'cobalt, an element', wrong: [['carbon monoxide', 'That is CO: two capital letters, two elements.'], ['carbon and oxygen mixed', 'One capital letter means one element.'], ['copper', 'Copper is Cu.']], why: 'a new capital letter starts a new element' },
]

const USES: Fact[] = [
  { q: 'Copper is used for electrical wiring because it is…', a: 'ductile and a good conductor', wrong: [['very light and corrosion resistant', 'That describes aluminum.'], ['unreactive and shiny', 'That describes gold.'], ['a semiconductor', 'That describes silicon.']], why: 'it can be drawn into wires, and current flows easily' },
  { q: 'Aluminum is used for cans and aircraft because it is…', a: 'light and resists corrosion', wrong: [['very dense', 'Aluminum is one of the lightest metals.'], ['a gas at room temperature', 'It is a solid metal.'], ['radioactive', 'Aluminum isn’t radioactive.']], why: 'low density and a protective oxide layer' },
  { q: 'Helium fills party balloons because it is…', a: 'less dense than air and unreactive', wrong: [['flammable', 'Hydrogen is flammable; helium is safe.'], ['a good conductor', 'That isn’t why balloons float.'], ['heavier than air', 'Then the balloon would sink.']], why: 'a noble gas, very low density' },
  { q: 'Tungsten was used in light bulb filaments because it has…', a: 'a very high melting point', wrong: [['a very low density', 'Tungsten is very dense.'], ['no electrons', 'All atoms have electrons.'], ['a bright colour', 'It glows because it gets very hot without melting.']], why: 'it melts at about 3400 °C' },
  { q: 'Chlorine is added to pools because it…', a: 'kills bacteria (disinfects)', wrong: [['makes the water blue', 'Its job is disinfecting.'], ['makes the water warmer', 'It doesn’t heat water.'], ['is a noble gas', 'Chlorine is a halogen: very reactive.']], why: 'its reactivity destroys microorganisms' },
  { q: 'Silicon is used in computer chips because it is…', a: 'a semiconductor', wrong: [['the best conductor', 'Silver and copper conduct better.'], ['an insulator', 'Insulators don’t control current.'], ['a noble gas', 'Silicon is a metalloid.']], why: 'its conductivity can be controlled' },
  { q: 'Which stage of a smartphone’s life cycle causes e-waste?', a: 'disposal', wrong: [['raw material extraction', 'That stage is mining.'], ['manufacturing', 'That stage makes the phone.'], ['use', 'E-waste is what’s left when it is thrown away.']], why: 'extraction → manufacturing → transport → use → disposal or recycling' },
  { q: 'Which shape of HHPS symbol frame means the most serious hazard (danger)?', a: 'octagon', wrong: [['triangle', 'A triangle means caution: the least serious.'], ['diamond', 'A diamond means warning: in between.'], ['circle', 'HHPS frames are triangles, diamonds and octagons.']], why: 'triangle = caution, diamond = warning, octagon = danger' },
]

export const chemistryKinds: Kind[] = [
  { id: 'particle', label: 'Particle theory', group: 'Matter', make: particle },
  { id: 'states', label: 'Changes of state', group: 'Matter', make: states },
  { id: 'mixtures', label: 'Pure substances & mixtures', group: 'Matter', make: mixtures },
  { id: 'changes', label: 'Physical or chemical change?', group: 'Matter', make: changes },
  { id: 'props', label: 'Properties of matter', group: 'Matter', make: props },
  { id: 'density', label: 'Density calculations', group: 'Matter', make: density },
  { id: 'atom', label: 'Protons, neutrons & electrons', group: 'Atoms', make: subatomic },
  { id: 'bohr', label: 'Bohr–Rutherford diagrams', group: 'Atoms', make: bohr },
  { id: 'family', label: 'Families & kinds of elements', group: 'Periodic table', make: family },
  { id: 'ptable', label: 'Period, group, shells & valence', group: 'Periodic table', make: ptable },
  { id: 'ions', label: 'Which ion does it form?', group: 'Compounds', make: ions },
  { id: 'ionic', label: 'Ionic formulas', group: 'Compounds', make: ionic },
  { id: 'ionname', label: 'Naming ionic compounds', group: 'Compounds', make: ionname },
  { id: 'formcount', label: 'Counting atoms in a formula', group: 'Compounds', make: formcount },
  { id: 'atomhist', label: 'History of atomic theory', group: 'Atoms', make: bank(HISTORY) },
  { id: 'lewis', label: 'Lewis diagrams, shells & valence', group: 'Atoms', make: lewis },
  { id: 'molecules', label: 'Molecules & formulas', group: 'Compounds', make: bank(MOLECULES) },
  { id: 'uses', label: 'Uses & impacts of elements', group: 'Compounds', make: bank(USES) },
]

/** for the toolbox */
export { BohrDiagram, ELEMENTS }
