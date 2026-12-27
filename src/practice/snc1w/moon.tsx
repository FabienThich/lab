/* oxlint-disable react/only-export-components -- question data file: small drawings live beside the generators */
import type { Rng } from '../../lib/rng'
import { one, prob } from '../common'
import type { Kind, Problem } from '../types'

/* Grade 9 science (SNC1W), Space: reading diagrams of the Moon's phases, eclipses and seasons. */

const LIT = 'var(--color-side-b)', INK = 'var(--color-ink)', SOFT = 'var(--color-muted)'
/** in the order they happen; phase k is k × 45° around Earth from the Sun's direction */
const PHASES = ['new moon', 'waxing crescent', 'first quarter', 'waxing gibbous', 'full moon', 'waning gibbous', 'third quarter', 'waning crescent'] as const
const LOOK = ['none of the side we see is lit', 'a thin slice is lit on the right', 'the right half is lit', 'more than half is lit, on the right', 'the whole side we see is lit', 'more than half is lit, on the left', 'the left half is lit', 'a thin slice is lit on the left']
const cos = (d: number) => Math.cos((d * Math.PI) / 180), sin = (d: number) => Math.sin((d * Math.PI) / 180)

/** the Moon as seen from Ontario: waxing phases are lit on the right */
function MoonFace({ k }: { k: number }) {
  const R = 60, side = k <= 4 ? 1 : -1, edge = cos(k * 45) * side
  const ys = Array.from({ length: 41 }, (_, i) => -90 + i * 4.5)
  const limb = ys.map((a) => `${(R * cos(a) * side).toFixed(1)},${(R * sin(a)).toFixed(1)}`)
  const inner = [...ys].reverse().map((a) => `${(R * cos(a) * edge).toFixed(1)},${(R * sin(a)).toFixed(1)}`)
  return (
    <svg viewBox="-75 -75 150 150" className="mx-auto w-full max-w-48" role="img" aria-label="the Moon as seen from Ontario">
      {k !== 0 && <polygon points={[...limb, ...inner].join(' ')} fill={LIT} />}
      <circle r={R} fill="none" stroke={INK} strokeWidth={2} />
    </svg>
  )
}
/** a ball lit from the right */
const Ball = ({ x, y, r, name }: { x: number; y: number; r: number; name?: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M0 ${-r}A${r} ${r} 0 0 1 0 ${r}Z`} fill={LIT} />
    <circle r={r} fill="none" stroke={INK} strokeWidth={2} />
    {name && <text y={r + 17} textAnchor="middle" fontSize={14} fill={INK}>{name}</text>}
  </g>
)
/** looking down on the North Pole, sunlight from the right; the Moon goes around anticlockwise */
function OrbitPic({ k }: { k: number }) {
  return (
    <svg viewBox="-125 -122 300 244" className="mx-auto w-full max-w-sm" role="img" aria-label="the Moon’s orbit around Earth, seen from above">
      <circle r={90} fill="none" stroke={SOFT} strokeDasharray="5 6" />
      <path d="M0 -108A108 108 0 0 0 -61.9 -88.5M-51.9 -88.5H-61.9L-58.5 -97.9" stroke={INK} strokeWidth={2} fill="none" />
      <Ball x={0} y={0} r={24} name="Earth" />
      <Ball x={90 * cos(k * 45)} y={-90 * sin(k * 45)} r={13} />
      <text x={(k === 0 ? 58 : k === 4 ? -58 : 90 * cos(k * 45) * 0.66)} y={-90 * sin(k * 45) * 0.66 + (k % 4 === 0 ? -10 : 5)} textAnchor="middle" fontSize={14} fontWeight={600} fill={INK}>Moon</text>
      {[-70, -35, 0, 35, 70].map((y) => <path key={y} d={`M152 ${y}H122M130 ${y - 5}L122 ${y}L130 ${y + 5}`} stroke={LIT} strokeWidth={2.5} fill="none" />)}
      <text x={137} y={-86} textAnchor="middle" fontSize={14} fill={INK}>sunlight</text>
    </svg>
  )
}
/** Sun on the left; `solar`: the Moon is in the middle, otherwise Earth is */
function EclipsePic({ solar }: { solar: boolean }) {
  const mid = solar ? 9 : 24, far = solar ? 24 : 9, end = solar ? 296 : 340
  return (
    <svg viewBox="0 0 350 140" className="mx-auto w-full max-w-sm" role="img" aria-label="the Sun, Earth and Moon in a line">
      <path d={`M205 ${65 - mid}L${end} ${solar ? 63 : 52}V${solar ? 67 : 78}L205 ${65 + mid}Z`} fill={INK} fillOpacity={0.25} />
      <circle cx={50} cy={65} r={42} fill={LIT} />
      <circle cx={205} cy={65} r={mid} fill="var(--color-panel)" stroke={INK} strokeWidth={2} />
      <circle cx={310} cy={65} r={far} fill="var(--color-panel)" stroke={INK} strokeWidth={2} />
      {[['Sun', 50], [solar ? 'Moon' : 'Earth', 205], [solar ? 'Earth' : 'Moon', 310]].map(([t, x]) => <text key={t} x={x} y={128} textAnchor="middle" fontSize={15} fill={INK}>{t}</text>)}
    </svg>
  )
}
/** Earth on both sides of the Sun; its axis always leans the same way (north end to the right) */
function SeasonPic() {
  const earth = (x: number, name: string) => (
    <g key={name}>
      <g transform={`translate(${x} 70) rotate(23.5)`}>
        <circle r={27} fill="var(--color-panel)" stroke={INK} strokeWidth={2} />
        <path d="M0 -42V42M-27 0H27" stroke={INK} strokeWidth={2} />
        <text y={-47} textAnchor="middle" fontSize={14} fontWeight={600} fill={INK}>N</text>
      </g>
      <text x={x} y={134} textAnchor="middle" fontSize={16} fontWeight={700} fill="var(--color-accent)">{name}</text>
    </g>
  )
  return (
    <svg viewBox="0 0 350 144" className="mx-auto w-full max-w-sm" role="img" aria-label="Earth at two places in its orbit">
      <circle cx={175} cy={70} r={30} fill={LIT} />
      <text x={175} y={120} textAnchor="middle" fontSize={15} fill={INK}>Sun</text>
      <path d="M137 70H94M102 65L94 70L102 75M213 70H256M248 65L256 70L248 75" stroke={LIT} strokeWidth={2.5} fill="none" />
      {earth(50, 'A')}{earth(300, 'B')}
    </svg>
  )
}

/** three wrong phases: the mirror image first, then its neighbours */
const others = (rng: Rng, k: number) => {
  const mirror = (8 - k) % 8
  const list = [...(mirror !== k ? [mirror] : []), ...rng.shuffle([(k + 1) % 8, (k + 7) % 8, (k + 4) % 8].filter((x) => x !== mirror))].slice(0, 3)
  return list.map((x): [string, string] => [PHASES[x], `In a ${PHASES[x]}, ${LOOK[x]}.`])
}
function moonphase(rng: Rng): Problem {
  const mode = rng.pick(['face', 'face', 'orbit', 'orbit', 'next', 'eclipse', 'season'] as const)
  if (mode === 'eclipse') {
    const solar = rng.chance(0.5), right = solar ? 'a solar eclipse' : 'a lunar eclipse'
    return prob(<>Which event does the diagram show? (The sizes and distances are not to scale.)</>, [one(rng, 'It shows:', right, [
      [solar ? 'a lunar eclipse' : 'a solar eclipse', 'Look at what is in the middle, and whose shadow falls on what.'], ['a change of season', 'Seasons come from the tilt of Earth’s axis.'], [solar ? 'a full moon with no eclipse' : 'a new moon with no eclipse', 'The three are in a straight line, and a shadow lands on the last one.'],
    ])], [{ math: <>Sun → {solar ? 'Moon → Earth' : 'Earth → Moon'}</>, note: solar ? 'the Moon’s shadow falls on Earth' : 'Earth’s shadow falls on the Moon' }, { math: <>{right}</>, note: solar ? 'it can happen only at a new moon' : 'it can happen only at a full moon' }], undefined, () => <EclipsePic solar={solar} />)
  }
  if (mode === 'season') {
    const at = rng.pick(['A', 'B'] as const), south = rng.chance(0.35)
    const summer = (at === 'A') !== south, right = summer ? 'summer' : 'winter', place = south ? 'Australia' : 'Ontario'
    return prob(<>The diagram shows Earth at two places in its orbit. What season is it in <strong>{place}</strong> when Earth is at <strong>{at}</strong>?</>, [one(rng, 'The season:', right, [
      [summer ? 'winter' : 'summer', `Which half of Earth leans toward the Sun at ${at}? ${place} is in the ${south ? 'southern' : 'northern'} half.`], ['spring', 'In spring, neither end of the axis leans toward the Sun.'], ['fall', 'In fall, neither end of the axis leans toward the Sun.'],
    ])], [{ math: <>at {at}, the {at === 'A' ? 'northern' : 'southern'} half leans toward the Sun</>, note: 'the axis always points the same way in space' }, { math: <>{place}: {right}</>, note: `${place} is in the ${south ? 'southern' : 'northern'} half, so it gets ${summer ? 'more direct light and longer days' : 'less direct light and shorter days'}` }], undefined, () => <SeasonPic />)
  }
  const k = rng.int(0, 7)
  if (mode === 'next') {
    const n = (k + 2) % 8
    return prob(<>The picture shows the Moon seen from Ontario tonight; the coloured part is lit. What will its phase be about <strong>one week</strong> later?</>, [one(rng, 'One week later:', PHASES[n], [
      [PHASES[(k + 6) % 8], 'That was one week EARLIER.'], [PHASES[k], 'That is tonight’s phase.'], [PHASES[(k + 4) % 8], 'That is about two weeks later.'],
    ])], [{ math: <>tonight: {PHASES[k]}</>, note: LOOK[k] }, { math: <>one week later: {PHASES[n]}</>, note: 'the whole cycle takes about 29.5 days, so one week is about a quarter of it' }], undefined, () => <MoonFace k={k} />)
  }
  if (mode === 'face') return prob(<>The picture shows the Moon seen from Ontario; the coloured part is lit. What phase is it?</>, [one(rng, 'The phase:', PHASES[k], others(rng, k))], [{ math: <>{LOOK[k]}</>, note: k % 4 === 0 ? 'nothing is growing or shrinking at this moment' : `lit on the ${k < 4 ? 'right: waxing (growing)' : 'left: waning (shrinking)'}` }, { math: <>{PHASES[k]}</>, note: k % 2 ? (k === 1 || k === 7 ? 'crescent: less than half lit' : 'gibbous: more than half lit') : 'one of the four main phases' }], undefined, () => <MoonFace k={k} />)
  return prob(<>The diagram looks down on Earth’s North Pole, and the Moon moves anticlockwise. What phase do we see from Earth?</>, [one(rng, 'The phase:', PHASES[k], others(rng, k))], [
    { math: <>{k === 0 ? 'the Moon is between Earth and the Sun' : k === 4 ? 'Earth is between the Moon and the Sun' : k < 4 ? 'the Moon is moving from new to full' : 'the Moon is moving from full to new'}</>, note: k === 0 ? 'the lit half faces away from us' : k === 4 ? 'the lit half faces us' : `so the lit part we see is ${k < 4 ? 'growing (waxing)' : 'shrinking (waning)'}` },
    { math: <>{PHASES[k]}</>, note: LOOK[k] },
  ], undefined, () => <OrbitPic k={k} />)
}

export const moonKinds: Kind[] = [{ id: 'moonphase', label: 'Phases, eclipses & seasons: diagrams', group: 'Earth, Moon & Sun', make: moonphase }]
