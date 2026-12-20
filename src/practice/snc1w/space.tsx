/* oxlint-disable react/only-export-components -- question data file: small render helpers live beside the generators */
import type { ReactNode } from 'react'
import type { Rng } from '../../lib/rng'
import { nm, numChoices } from '../fmt'
import { checkChoices, choose, type Kind, type Line, type PStep, type Problem } from '../types'

/* Grade 9 science (SNC1W), Space: the solar system, stars, Earth–Moon–Sun motions, distances, and exploration.
   Practice only, test-style. */

const prob = (prompt: ReactNode, steps: PStep[], solution: Line[], extra?: () => string | null): Problem => ({
  prompt, steps, solution, check: () => checkChoices(steps) ?? extra?.() ?? null,
})
const one = (rng: Rng, ask: ReactNode, right: string, wrong: [string, ReactNode][]): PStep => ({
  ask,
  choices: choose(rng, { key: right, content: right }, wrong.filter(([w]) => w !== right).map(([w, hint]) => ({ key: w, content: w, hint }))),
})
const cap = (t: string) => t[0].toUpperCase() + t.slice(1)
type Q = { q: string; a: string; wrong: [string, string][]; why: string }
const bank = (list: Q[]) => (rng: Rng): Problem => {
  const it = rng.pick(list)
  return prob(<>{it.q}</>, [one(rng, 'Choose one:', it.a, it.wrong)], [{ math: <>{it.a}</>, note: it.why }])
}

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹'
/** scientific notation with 3 significant figures: 9.46 × 10¹² */
function sci(x: number): string {
  const e = Math.floor(Math.log10(Math.abs(x)) + 1e-9)
  let m = x / 10 ** e
  m = Math.round(m * 100) / 100
  const ee = m >= 10 ? e + 1 : e
  if (m >= 10) m /= 10
  const exp = `${ee < 0 ? '⁻' : ''}${String(Math.abs(ee)).split('').map((d) => SUP[Number(d)]).join('')}`
  return `${nm(m, 2)} × 10${exp}`
}

/* =================== What's out there =================== */
const OBJECTS: [string, string][] = [
  ['comet', 'a ball of ice and dust; near the Sun it grows a glowing tail that points away from the Sun'],
  ['asteroid', 'a rocky or metal object orbiting the Sun, most of them between Mars and Jupiter'],
  ['meteoroid', 'a small piece of rock or metal travelling through space'],
  ['meteor', 'the streak of light when a piece of space rock burns up in Earth’s atmosphere (a “shooting star”)'],
  ['meteorite', 'a piece of space rock that survives its fall and lands on Earth'],
  ['dwarf planet', 'orbits the Sun and is round, but has not cleared other objects from its orbit (like Pluto)'],
  ['moon', 'a natural satellite that orbits a planet'],
  ['star', 'a huge ball of hot gas that makes its own light by nuclear fusion'],
  ['galaxy', 'billions of stars, gas and dust held together by gravity, like the Milky Way'],
  ['nebula', 'a giant cloud of gas and dust in space, where new stars form'],
  ['planet', 'orbits the Sun, is round, and has cleared its orbit of other objects'],
]
function objects(rng: Rng): Problem {
  const [name, def] = rng.pick(OBJECTS)
  const close: Record<string, string[]> = { meteoroid: ['meteor', 'meteorite', 'asteroid'], meteor: ['meteoroid', 'meteorite', 'comet'], meteorite: ['meteoroid', 'meteor', 'asteroid'], planet: ['dwarf planet', 'moon', 'star'], 'dwarf planet': ['planet', 'asteroid', 'moon'] }
  const others = close[name] ?? rng.shuffle(OBJECTS.map(([n]) => n).filter((n) => n !== name)).slice(0, 3)
  const why = Object.fromEntries(OBJECTS)
  const steps = [one(rng, 'Which object?', name, others.map((o) => [o, `A ${o} is ${why[o]}.`]))]
  return prob(<>Which object is described?<span className="mt-2 block text-lg">{cap(def)}.</span></>, steps, [
    { math: <>{name}</>, note: def },
    ...(name.startsWith('meteor') ? [{ math: <>meteoroid (in space) → meteor (burning up) → meteorite (on the ground)</>, note: 'the same rock gets a new name at each stage' }] : []),
  ])
}

const PLANETS: [string, 'terrestrial' | 'gas giant' | 'ice giant'][] = [
  ['Mercury', 'terrestrial'], ['Venus', 'terrestrial'], ['Earth', 'terrestrial'], ['Mars', 'terrestrial'],
  ['Jupiter', 'gas giant'], ['Saturn', 'gas giant'], ['Uranus', 'ice giant'], ['Neptune', 'ice giant'],
]
const FACTS: Q[] = [
  { q: 'Which planet is the hottest?', a: 'Venus', wrong: [['Mercury', 'Mercury is closest, but it has almost no atmosphere to trap heat.'], ['Mars', 'Mars is colder than Earth.'], ['Jupiter', 'Jupiter is far from the Sun and very cold at the cloud tops.']], why: 'its thick carbon dioxide atmosphere traps heat (a runaway greenhouse effect)' },
  { q: 'Which is the largest planet?', a: 'Jupiter', wrong: [['Saturn', 'Saturn is second largest.'], ['Neptune', 'Neptune is much smaller than Jupiter.'], ['Earth', 'Earth is the largest terrestrial planet, but tiny next to the giants.']], why: 'more than 11 Earths would fit across it' },
  { q: 'Which planet is famous for its bright system of rings?', a: 'Saturn', wrong: [['Jupiter', 'Jupiter has faint rings; Saturn’s are the bright ones.'], ['Mars', 'Mars has no rings.'], ['Venus', 'Venus has no rings.']], why: 'its rings are made of ice and rock' },
  { q: 'Which planet is called the Red Planet?', a: 'Mars', wrong: [['Venus', 'Venus looks yellow-white, covered in clouds.'], ['Jupiter', 'Jupiter has a Great Red Spot, but it is a gas giant with bands.'], ['Mercury', 'Mercury looks grey.']], why: 'iron oxide (rust) in its soil' },
  { q: 'Which planet spins on its side?', a: 'Uranus', wrong: [['Neptune', 'Neptune spins much like Earth.'], ['Saturn', 'Saturn is tilted about as much as Earth.'], ['Venus', 'Venus spins backwards, but upright.']], why: 'its axis is tilted about 98°' },
]
function planets(rng: Rng): Problem {
  const r = rng.next()
  if (r < 0.35) {
    const k = rng.int(0, 7)
    const [name] = PLANETS[k]
    const steps: PStep[] = [{ ask: 'Its position from the Sun:', choices: numChoices(rng, k + 1, [[8 - k, 'Count from the Sun outward, not from Neptune inward.'], [k, 'Mercury is the first planet.'], [k + 2, 'Count again from Mercury.']], (x) => nm(x), () => rng.int(1, 8)) }]
    return prob(<>Counting outward from the Sun, which planet number is <strong>{name}</strong>?</>, steps, [
      { math: <>{PLANETS.map(([p], i) => `${i + 1} ${p}`).join(', ')}</>, note: 'My Very Educated Mother Just Served Us Nachos' },
    ])
  }
  if (r < 0.7) {
    const [name, type] = rng.pick(PLANETS)
    const why: Record<string, string> = { terrestrial: 'small, rocky, close to the Sun: Mercury, Venus, Earth, Mars', 'gas giant': 'huge, mostly hydrogen and helium: Jupiter and Saturn', 'ice giant': 'large, made of water, ammonia and methane ices: Uranus and Neptune' }
    const steps = [one(rng, 'What kind of planet?', type, [...Object.keys(why).filter((t) => t !== type).map((t): [string, string] => [t, `${cap(t)} planets are ${why[t]}.`]), ['dwarf planet', 'Dwarf planets, like Pluto, haven’t cleared their orbits; all eight planets have.']])]
    return prob(<>What kind of planet is <strong>{name}</strong>?</>, steps, [{ math: <>{name}: {type}</>, note: why[type] }])
  }
  return bank(FACTS)(rng)
}

/* =================== Stars and the Sun =================== */
const STARS: Q[] = [
  { q: 'Where are stars born?', a: 'in a nebula', wrong: [['in a black hole', 'A black hole is the end of a very massive star.'], ['in a supernova', 'A supernova is a massive star’s explosive death (though its gas can later form new stars).'], ['inside a planet', 'Planets are far too small to become stars.']], why: 'gravity pulls the gas and dust of a nebula together until fusion starts' },
  { q: 'What happens in the core of a main-sequence star like the Sun?', a: 'hydrogen fuses into helium', wrong: [['helium splits into hydrogen', 'Fusion joins small nuclei into bigger ones.'], ['it burns oxygen like a fire', 'Stars don’t burn by combustion; it’s nuclear fusion.'], ['iron fuses into gold', 'Main-sequence stars fuse hydrogen.']], why: 'nuclear fusion releases the energy that makes the star shine' },
  { q: 'What will the Sun become after its red giant stage?', a: 'a white dwarf', wrong: [['a black hole', 'Only very massive stars become black holes; the Sun is too small.'], ['a neutron star', 'Neutron stars come from massive stars after a supernova.'], ['a new nebula', 'The Sun’s outer layers drift off as a planetary nebula, but the core left behind is a white dwarf.']], why: 'a Sun-like star: nebula → main sequence → red giant → white dwarf' },
  { q: 'What ends the life of a very massive star?', a: 'a supernova explosion', wrong: [['it slowly cools into a white dwarf', 'That is how Sun-like stars end.'], ['it becomes a planet', 'Stars don’t turn into planets.'], ['it shrinks into a nebula', 'Nebulae are where stars begin.']], why: 'a massive star: main sequence → red supergiant → supernova → neutron star or black hole' },
  { q: 'Which colour of star is the hottest?', a: 'blue', wrong: [['red', 'Red stars are the coolest.'], ['yellow', 'Yellow stars, like the Sun, are in the middle.'], ['orange', 'Orange stars are cooler than yellow ones.']], why: 'from coolest to hottest: red, orange, yellow, white, blue' },
  { q: 'What is the Sun?', a: 'a medium-sized, middle-aged star', wrong: [['the biggest star in the galaxy', 'Many stars are far bigger.'], ['a planet that glows', 'The Sun makes its own light by fusion: it is a star.'], ['a very young star', 'The Sun is about 4.6 billion years old, about halfway through its life.']], why: 'it looks huge only because it is so close' },
  { q: 'What causes the northern lights (aurora borealis)?', a: 'charged particles from the Sun hitting gases in the upper atmosphere', wrong: [['sunlight reflecting off polar ice', 'Ice doesn’t make the moving curtains of colour.'], ['light from the Moon', 'The Moon only reflects sunlight.'], ['clouds catching fire', 'Nothing burns: gas atoms glow when the particles hit them.']], why: 'the solar wind is steered toward the poles by Earth’s magnetic field' },
  { q: 'What are sunspots?', a: 'cooler, darker areas on the Sun’s surface', wrong: [['holes in the Sun', 'They are regions of gas, not holes.'], ['planets passing in front of the Sun', 'Sunspots are on the Sun itself.'], ['the hottest places on the Sun', 'They look dark because they are cooler than the gas around them.']], why: 'strong magnetic fields slow the flow of heat there' },
  { q: 'What is the solar wind?', a: 'a stream of charged particles flowing out from the Sun', wrong: [['wind on the surface of the Sun', 'It flows out through the whole solar system.'], ['light from the Sun', 'Light isn’t made of charged particles.'], ['the Sun’s gravity', 'Gravity is a force, not a stream of particles.']], why: 'it causes auroras and can damage satellites' },
]

/* =================== Earth, Moon and Sun =================== */
const MOTIONS: Q[] = [
  { q: 'What causes day and night?', a: 'Earth rotating on its axis', wrong: [['Earth revolving around the Sun', 'One trip around the Sun takes a year.'], ['the Moon blocking the Sun', 'That is a solar eclipse, and it is rare.'], ['the Sun moving around Earth', 'The Sun only seems to move because Earth spins.']], why: 'one rotation takes about 24 hours' },
  { q: 'What causes the seasons?', a: 'the tilt of Earth’s axis', wrong: [['Earth’s distance from the Sun changing', 'Earth is actually closest to the Sun in January, during Canada’s winter.'], ['the Moon’s phases', 'The phases repeat every month, not every year.'], ['the Sun getting hotter in summer', 'The Sun’s output barely changes.']], why: 'the tilt (23.5°) makes sunlight hit each hemisphere more directly for part of the year, and the days longer' },
  { q: 'How long does it take Earth to revolve once around the Sun?', a: 'about 365 days', wrong: [['24 hours', 'That is one rotation on its axis.'], ['about 29.5 days', 'That is the Moon’s cycle of phases.'], ['about 7 days', 'A week isn’t an astronomical period.']], why: 'one revolution is one year' },
  { q: 'What happens during a solar eclipse?', a: 'the Moon passes between the Sun and Earth', wrong: [['Earth passes between the Sun and the Moon', 'That is a lunar eclipse.'], ['the Sun passes between Earth and the Moon', 'The Sun never moves between them.'], ['clouds cover the Sun', 'That is just weather.']], why: 'the Moon’s shadow falls on part of Earth' },
  { q: 'What happens during a lunar eclipse?', a: 'Earth passes between the Sun and the Moon', wrong: [['the Moon passes between the Sun and Earth', 'That is a solar eclipse.'], ['the Moon moves behind the Sun', 'The Moon orbits Earth, not behind the Sun.'], ['the Moon stops reflecting light', 'Earth’s shadow blocks the sunlight it reflects.']], why: 'Earth’s shadow falls on the Moon, often turning it red' },
  { q: 'Why does the Moon have phases?', a: 'we see different amounts of its sunlit half as it orbits Earth', wrong: [['Earth’s shadow covers part of it', 'Earth’s shadow only causes lunar eclipses.'], ['the Moon makes less light some nights', 'The Moon makes no light; it reflects sunlight.'], ['clouds block part of it', 'Phases happen on clear nights too.']], why: 'half the Moon is always lit by the Sun; how much of that half faces us changes over about 29.5 days' },
  { q: 'Which phase comes right after a new moon?', a: 'waxing crescent', wrong: [['waning crescent', 'Waning comes before a new moon.'], ['full moon', 'The full moon is halfway through the cycle.'], ['third quarter', 'The third quarter comes after the full moon.']], why: 'new → waxing crescent → first quarter → waxing gibbous → full → waning gibbous → third quarter → waning crescent' },
  { q: 'What mainly causes ocean tides?', a: 'the Moon’s gravity pulling on Earth’s oceans', wrong: [['wind blowing across the ocean', 'Wind makes waves, not tides.'], ['Earth’s magnetic field', 'Magnetism doesn’t move water.'], ['rivers flowing into the sea', 'Rivers can’t raise the whole ocean twice a day.']], why: 'there are two high tides a day; the Sun’s gravity helps too' },
]

/* =================== Distances =================== */
const LY = 9.46e12, AU = 1.5e8
const STAR_NAMES = ['Proxima Centauri', 'Sirius', 'Vega', 'Polaris', 'Betelgeuse', 'Rigel', 'Arcturus', 'Altair', 'Deneb', 'Aldebaran']
function lightyear(rng: Rng): Problem {
  const mode = rng.pick(['ly2km', 'ly2km', 'au2km', 'age'] as const)
  if (mode === 'age') {
    const d = rng.pick([4.2, 8.6, 25, 37, 65, 310, 430, 550, 640, 860])
    const star = rng.pick(STAR_NAMES)
    const steps: PStep[] = [{ ask: 'How long ago did the light leave?', choices: choose(rng, { key: 'ok', content: `${nm(d)} years ago` }, [
      { key: 'km', content: `${sci(d * LY)} years ago`, hint: 'That’s the distance in kilometres, not a time.' },
      { key: 'now', content: 'just now', hint: 'Light is fast, but it still takes a year to cross each light-year.' },
      { key: 'half', content: `${nm(d / 2)} years ago`, hint: 'Light crosses one light-year in exactly one year.' },
    ]) }]
    return prob(<>The star {star} is {nm(d)} light-years away. When you see it tonight, how long ago did that light leave the star?</>, steps, [
      { math: <>{nm(d)} light-years → {nm(d)} years</>, note: 'a light-year is the distance light travels in one year, so we see the star as it was then' },
    ])
  }
  if (mode === 'au2km') {
    const au = rng.pick([0.4, 0.7, 1.5, 5.2, 9.5, 19, 30])
    const km = au * AU
    const steps: PStep[] = [{ ask: 'Distance in kilometres:', choices: numChoices(rng, km, [[au / AU, 'Multiply by the size of one AU; don’t divide.'], [au * LY, 'Use the astronomical unit (1.5 × 10⁸ km), not the light-year.'], [km * 10, 'Check the power of ten.']], (x) => `${sci(x)} km`, () => km * rng.pick([0.1, 100, 2])) }]
    return prob(<>A planet orbits {nm(au)} AU from the Sun. One astronomical unit (AU) is 1.5 × 10⁸ km. How far is that in kilometres?</>, steps, [
      { math: <>{nm(au)} × 1.5 × 10⁸ km = {sci(km)} km</>, note: '1 AU is the average distance from Earth to the Sun' },
    ], () => (Math.abs(km / AU - au) < 1e-9 ? null : 'wrong'))
  }
  const d = rng.pick([2.5, 4.2, 8.6, 11, 25, 37, 65, 100, 430])
  const km = d * LY
  const steps: PStep[] = [{ ask: 'Distance in kilometres:', choices: numChoices(rng, km, [[d / LY, 'Multiply by the length of one light-year; don’t divide.'], [d * AU, 'Use the light-year (9.46 × 10¹² km), not the astronomical unit.'], [km * 10, 'Check the power of ten: multiply the numbers, add the exponents.']], (x) => `${sci(x)} km`, () => km * rng.pick([0.1, 100, 2])) }]
  return prob(<>A star is {nm(d)} light-years from Earth. One light-year is 9.46 × 10¹² km. How far away is the star in kilometres?</>, steps, [
    { math: <>{nm(d)} × 9.46 × 10¹² km = {sci(km)} km</>, note: 'a light-year is a distance: how far light travels in one year' },
  ], () => (Math.abs(km / LY - d) < 1e-9 ? null : 'wrong'))
}

/* =================== Exploration =================== */
const EXPLORE: Q[] = [
  { q: 'What is the Canadarm?', a: 'a Canadian-built robotic arm used on the space shuttle and space station', wrong: [['a Canadian rocket', 'Canada doesn’t launch its own crewed rockets; the Canadarm is a robot arm.'], ['a telescope', 'Canada helped build the James Webb Space Telescope, but the Canadarm is a robot arm.'], ['a satellite that maps Canada', 'That is RADARSAT.']], why: 'Canadarm2 builds and repairs the International Space Station' },
  { q: 'Which type of satellite helps a phone find its location?', a: 'a GPS (navigation) satellite', wrong: [['a weather satellite', 'Weather satellites watch clouds and storms.'], ['a space telescope', 'Telescopes look outward, at space.'], ['the International Space Station', 'The ISS is a lab where astronauts live.']], why: 'your phone times signals from several GPS satellites to find where it is' },
  { q: 'What is space junk?', a: 'old satellites and pieces of rockets left in orbit', wrong: [['meteoroids from the asteroid belt', 'Those are natural; space junk is made by people.'], ['garbage astronauts throw out of the station', 'Most of it is broken satellites and rocket parts.'], ['dust from comets', 'Comet dust is natural.']], why: 'it travels very fast and can damage working satellites' },
  { q: 'Which is a benefit of space technology on Earth?', a: 'weather forecasts from satellites', wrong: [['more space junk', 'That is a cost, not a benefit.'], ['the high cost of launches', 'That is a cost.'], ['rocket fuel pollution', 'That is a cost.']], why: 'spinoffs include satellite communication, GPS, weather forecasting and medical imaging' },
  { q: 'Why is it hard for humans to live in space for a long time?', a: 'low gravity weakens bones and muscles', wrong: [['there is too much oxygen', 'Space has no air at all.'], ['it is too warm', 'Space can be extremely cold, or very hot in direct sunlight.'], ['the food is too heavy', 'Things are weightless in orbit.']], why: 'astronauts exercise about 2 hours a day; radiation is another danger' },
  { q: 'What does a space telescope like the James Webb Space Telescope do better than a telescope on the ground?', a: 'it sees without Earth’s atmosphere blurring or blocking the light', wrong: [['it is closer to the stars', 'It is only slightly farther from the stars; distance isn’t the advantage.'], ['it can visit other planets', 'It stays in one place and observes.'], ['it works only at night', 'In space there is no daytime sky glow to wait for.']], why: 'the atmosphere blurs starlight and absorbs infrared' },
]

export const spaceKinds: Kind[] = [
  { id: 'objects', label: 'Objects in space', group: 'Solar system', make: objects },
  { id: 'planets', label: 'The planets', group: 'Solar system', make: planets },
  { id: 'stars', label: 'Stars & the Sun', group: 'Stars', make: bank(STARS) },
  { id: 'motions', label: 'Seasons, phases, eclipses & tides', group: 'Earth, Moon & Sun', make: bank(MOTIONS) },
  { id: 'lightyear', label: 'Light-years & AU', group: 'Distances', make: lightyear },
  { id: 'explore', label: 'Space exploration', group: 'Exploration', make: bank(EXPLORE) },
]
