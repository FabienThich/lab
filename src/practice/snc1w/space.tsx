/* oxlint-disable react/only-export-components -- question data file: small render helpers live beside the generators */
import type { ReactNode } from 'react'
import type { Rng } from '../../lib/rng'
import { nm, numChoices } from '../fmt'
import { Frac } from '../../components/ui'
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


/* =================== Topics from the SNC1W guide =================== */
const C_LIGHT = 3.0e5
function lighttime(rng: Rng): Problem {
  const mode = rng.pick(['time', 'toAU'] as const)
  const [planet, au] = rng.pick([['Mercury', 0.39], ['Venus', 0.72], ['Mars', 1.52], ['Jupiter', 5.2], ['Saturn', 9.5], ['Uranus', 19.2], ['Neptune', 30.1]] as [string, number][])
  const km = au * AU
  if (mode === 'toAU') {
    const steps: PStep[] = [{ ask: 'Distance in AU:', choices: numChoices(rng, au, [[km * AU, 'Going to a bigger unit makes the number smaller: divide.'], [km / LY, 'Use the AU, 1.5 × 10⁸ km, not the light-year.'], [au * 10, 'Check the powers of ten.']], (x) => (x > 1e4 || x < 1e-3 ? `${sci(x)} AU` : `${nm(x, 2)} AU`)) }]
    return prob(<>{planet} is about {sci(km)} km from the Sun. One AU is 1.5 × 10⁸ km. How far is that in AU?</>, steps, [
      { math: <><Frac n={`${sci(km)} km`} d="1.5 × 10⁸ km" /> = {nm(au, 2)} AU</>, note: 'a bigger unit means a smaller number: divide' },
    ], () => (Math.abs(km / AU - au) < 1e-9 ? null : 'wrong'))
  }
  const sec = km / C_LIGHT, min = sec / 60
  const steps: PStep[] = [
    { ask: 'Step 1: the time in seconds', choices: numChoices(rng, sec, [[km * C_LIGHT, 'Time = distance over speed: divide.'], [C_LIGHT / km, 'Distance on top, speed on the bottom.'], [sec * 10, 'Check the powers of ten.']], (x) => (x >= 1e5 || x < 1 ? `${sci(x)} s` : `${nm(x, 0)} s`)), show: <div className="math text-lg text-muted">t = <Frac n={`${sci(km)} km`} d="3.0 × 10⁵ km/s" /> = {nm(sec, 0)} s</div> },
    { ask: 'Step 2: the time in minutes', choices: numChoices(rng, min, [[sec * 60, 'There are 60 s in a minute: divide.'], [sec / 3600, 'That is hours.'], [sec, 'Convert seconds to minutes.']], (x) => `${nm(x, 1)} min`) },
  ]
  return prob(<>{planet} is {nm(au)} AU from the Sun ({sci(km)} km). Light travels at 3.0 × 10⁵ km/s. How long does sunlight take to reach {planet}?</>, steps, [
    { math: <>t = <Frac n="d" d="v" /> = <Frac n={`${sci(km)} km`} d="3.0 × 10⁵ km/s" /> = {nm(sec, 0)} s</>, note: 'time = distance over speed' },
    { math: <>{nm(sec, 0)} s × <Frac n="1 min" d="60 s" /> = {nm(min, 1)} min</>, note: 'sunlight takes about 8.3 min to reach Earth' },
  ])
}

const ORIGIN: Q[] = [
  { q: 'About how old is the universe?', a: '13.8 billion years', wrong: [['4.6 billion years', 'That is the age of the solar system.'], ['6000 years', 'Evidence shows billions of years.'], ['100 million years', 'Far too young.']], why: 'Big Bang theory' },
  { q: 'Which is evidence for the Big Bang?', a: 'light from distant galaxies is redshifted', wrong: [['the Moon has phases', 'Phases come from the Moon’s orbit.'], ['Earth has seasons', 'Seasons come from Earth’s tilt.'], ['the Sun has sunspots', 'Sunspots are magnetic activity on the Sun.']], why: 'galaxies moving away: the universe is expanding' },
  { q: 'What is the cosmic microwave background (CMB)?', a: 'faint radiation left over from the early universe', wrong: [['light from the Sun', 'It comes from every direction in the sky.'], ['radio signals from Earth', 'It was discovered as cosmic, not human-made.'], ['a type of star', 'It is radiation.']], why: 'found by Penzias and Wilson; evidence for the Big Bang' },
  { q: 'Was the Big Bang an explosion into empty space?', a: 'no: space itself began expanding', wrong: [['yes: matter flew out into empty space', 'There was no space outside to fly into.'], ['yes: like a bomb', 'It was an expansion of space.'], ['no: the universe has always been the same size', 'The universe is expanding.']], why: 'all of space stretched from a hot, dense state' },
  { q: 'According to the nebular hypothesis, how did the solar system form?', a: 'a rotating cloud of gas and dust collapsed; the Sun formed at the centre', wrong: [['the planets broke off the Sun', 'The planets formed from the disk around the young Sun.'], ['the Sun captured passing planets', 'They formed together.'], ['it formed at the same time as the universe', 'The universe is 13.8 billion years old; the solar system is 4.6.']], why: 'about 4.6 billion years ago' },
  { q: 'Why are the inner planets rocky?', a: 'near the young Sun it was too hot for ices and gases to stay', wrong: [['they are older', 'All the planets formed at about the same time.'], ['the outer planets lost their rock', 'The outer planets collected lots of gas and ice.'], ['rock is attracted to the Sun', 'It is about temperature.']], why: 'only rock and metal could condense close to the Sun' },
  { q: 'A galaxy’s light is blueshifted. What does that tell you?', a: 'it is moving toward us', wrong: [['it is moving away', 'That is redshift.'], ['it is very hot', 'Blueshift is about motion, not temperature.'], ['it has blue stars', 'Shift is a change in all its light.']], why: 'Andromeda is blueshifted' },
]

const SKY: Q[] = [
  { q: 'Are the stars in a constellation close to each other?', a: 'no: they only look close from Earth', wrong: [['yes: they all orbit each other', 'They can be hundreds of light-years apart.'], ['yes: they are the same distance from Earth', 'They are at very different distances.'], ['only in summer', 'Distances don’t change with seasons.']], why: 'a constellation is a pattern as seen from Earth' },
  { q: 'Which star stays almost still in the northern sky?', a: 'Polaris (the North Star)', wrong: [['Sirius', 'Sirius is the brightest star, but it rises and sets.'], ['the Sun', 'The Sun moves across the sky.'], ['Betelgeuse', 'Betelgeuse moves across the sky with Orion.']], why: 'it is above Earth’s north pole; find it from the Big Dipper' },
  { q: 'Which is the brightest star in the night sky?', a: 'Sirius', wrong: [['Polaris', 'Polaris is useful for direction but not the brightest.'], ['Proxima Centauri', 'It is the closest star after the Sun, but very dim.'], ['Vega', 'Vega is bright but not the brightest.']], why: 'a common mix-up with Polaris' },
  { q: 'What is the Big Dipper?', a: 'an asterism, part of the constellation Ursa Major', wrong: [['a constellation on its own', 'It is a pattern inside Ursa Major.'], ['a galaxy', 'It is a group of stars in our own galaxy.'], ['a planet', 'It is seven stars.']], why: 'in Anishinaabe star knowledge these stars are part of Ojiig, the Fisher' },
  { q: 'What did many Indigenous peoples use the stars for?', a: 'navigation and knowing when to hunt, harvest and hold ceremonies', wrong: [['only for stories', 'Star knowledge comes from careful long-term observation.'], ['predicting personality', 'That is astrology, not astronomy.'], ['nothing practical', 'It guided travel and seasonal timing.']], why: 'for example, 13-moon calendars' },
  { q: 'Why do circumpolar constellations never set?', a: 'they are close to Polaris and circle it all night', wrong: [['they are closer to Earth', 'They are about the same distances as other stars.'], ['they are brighter', 'Brightness doesn’t keep a star up.'], ['they move with Earth’s orbit', 'It is about where they sit in the sky.']], why: 'Earth’s rotation makes them circle the pole' },
]

const CANADA: Q[] = [
  { q: 'What was Alouette 1 (1962)?', a: 'Canada’s first satellite', wrong: [['the first Canadian astronaut', 'The first Canadian in space was Marc Garneau (1984).'], ['a robotic arm', 'That is the Canadarm.'], ['a space telescope', 'Alouette studied the upper atmosphere.']], why: 'Canada became the third country with a satellite in orbit' },
  { q: 'How do RADARSAT satellites help on Earth?', a: 'they monitor sea ice, floods and crops', wrong: [['they carry astronauts', 'They are uncrewed Earth-observation satellites.'], ['they make GPS work', 'GPS satellites do that.'], ['they explore Mars', 'They orbit Earth.']], why: 'radar sees through clouds and darkness' },
  { q: 'Why do astronauts on the ISS float?', a: 'they and the station are falling around Earth together', wrong: [['there is no gravity in space', 'Gravity at the ISS is about 90% of what it is on the ground.'], ['the station spins', 'Spinning isn’t why.'], ['there is no air', 'Air doesn’t hold you down.']], why: 'free fall (orbit)' },
  { q: 'Which is a spinoff technology from space research?', a: 'memory foam', wrong: [['the wheel', 'The wheel is thousands of years old.'], ['paper', 'Paper is ancient.'], ['the light bulb', 'The light bulb came long before spaceflight.']], why: 'also infrared ear thermometers, scratch-resistant lenses, the neuroArm surgical robot' },
  { q: 'What does Dextre do?', a: 'a Canadian robot that does repairs on the ISS', wrong: [['launches rockets', 'It works on the station.'], ['studies distant galaxies', 'That is a telescope’s job.'], ['carries astronauts to the Moon', 'That is a spacecraft.']], why: 'part of Canada’s robotics contribution with Canadarm2' },
  { q: 'Which is an environmental impact of space exploration?', a: 'space debris that can hit satellites', wrong: [['weather forecasting', 'That is a social benefit.'], ['new jobs', 'That is an economic impact.'], ['inspiring students', 'That is a social impact.']], why: 'label each impact: social, environmental or economic' },
  { q: 'Which Canadian astronaut flew around the Moon on Artemis II?', a: 'Jeremy Hansen', wrong: [['Marc Garneau', 'Garneau was the first Canadian in space (1984).'], ['Roberta Bondar', 'Bondar was the first Canadian woman in space (1992).'], ['Chris Hadfield', 'Hadfield commanded the ISS in 2013.']], why: 'Artemis II, NASA’s crewed lunar flyby' },
]

export const spaceKinds: Kind[] = [
  { id: 'objects', label: 'Objects in space', group: 'Solar system', make: objects },
  { id: 'planets', label: 'The planets', group: 'Solar system', make: planets },
  { id: 'stars', label: 'Stars & the Sun', group: 'Stars', make: bank(STARS) },
  { id: 'motions', label: 'Seasons, phases, eclipses & tides', group: 'Earth, Moon & Sun', make: bank(MOTIONS) },
  { id: 'lightyear', label: 'Light-years & AU', group: 'Distances', make: lightyear },
  { id: 'lighttime', label: 'Light travel time & AU', group: 'Distances', make: lighttime },
  { id: 'sky', label: 'Constellations & star knowledge', group: 'Earth, Moon & Sun', make: bank(SKY) },
  { id: 'origin', label: 'Big Bang & the solar system', group: 'Stars', make: bank(ORIGIN) },
  { id: 'canada', label: 'Canada in space & impacts', group: 'Exploration', make: bank(CANADA) },
  { id: 'explore', label: 'Space exploration', group: 'Exploration', make: bank(EXPLORE) },
]
