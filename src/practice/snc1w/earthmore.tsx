import type { Rng } from '../../lib/rng'
import { bank, one, prob, type Fact } from '../common'
import { Frac } from '../../components/ui'
import { nm, numChoices } from '../fmt'
import type { Kind, Problem } from '../types'

/* Grade 9 science (SNC1W): farming and soil (Biology), the Sun's energy and relative sizes (Space). In their own file so
   the old codes from biology.tsx and space.tsx still rebuild the same questions. */

/* =================== Farming and soil health =================== */
const FARMING: Fact[] = [
  { q: 'Why does adding compost make soil healthier?', a: 'it returns nutrients and helps soil hold water', wrong: [['it kills the soil’s bacteria', 'Compost feeds helpful bacteria and fungi.'], ['it makes the soil more salty', 'Compost adds nutrients, not salt.'], ['it blocks sunlight', 'Plants get light through their leaves.']], why: 'matter from dead plants cycles back to living ones' },
  { q: 'A farmer plants clover in the fall instead of leaving the field bare. What does this cover crop do?', a: 'it holds the soil in place and adds nitrogen', wrong: [['it stops rain from falling', 'It protects the soil when rain falls.'], ['it uses up all the nutrients', 'Clover adds nitrogen to the soil.'], ['it makes the field colder so nothing grows', 'It protects the soil over winter.']], why: 'its roots stop erosion, and bacteria on them fix nitrogen' },
  { q: 'What is a benefit of no-till farming?', a: 'less erosion, and more carbon stays in the soil', wrong: [['no seeds are needed', 'Seeds are planted without ploughing first.'], ['the soil becomes hard and lifeless', 'Worms and roots keep it loose.'], ['more fuel is used', 'Fewer trips with a tractor use less fuel.']], why: 'the soil is not ploughed, so it stays together' },
  { q: 'How does precision farming use drones and sensors to be more sustainable?', a: 'fertilizer and water go only where they are needed', wrong: [['they replace sunlight', 'Plants still need sunlight.'], ['every field gets twice the fertilizer', 'The goal is to use less.'], ['they scare away all insects', 'Many insects are helpful pollinators.']], why: 'less fertilizer is washed into lakes and rivers' },
  { q: 'In aquaponics, fish and plants grow together. What do the plants get from the fish?', a: 'nutrients from their waste', wrong: [['oxygen for photosynthesis', 'Photosynthesis uses carbon dioxide.'], ['light', 'Light comes from the Sun or lamps.'], ['seeds', 'The farmer plants the seeds.']], why: 'the plants also clean the water for the fish: matter cycles' },
  { q: 'What is a sign of healthy soil?', a: 'many earthworms and dark, crumbly soil', wrong: [['pale, dusty soil', 'That soil has little organic matter.'], ['water that sits on top for days', 'Healthy soil soaks it up.'], ['no living things in it', 'Healthy soil is full of life.']], why: 'dark soil is rich in organic matter, and worms let in air and water' },
  { q: 'Why can growing the same crop in the same field every year harm the soil?', a: 'it uses up the same nutrients every time', wrong: [['the plants add too much oxygen to the soil', 'Think about what the plants take from the soil.'], ['the soil gets heavier', 'The problem is lost nutrients, and pests that build up.'], ['the Sun shines less on it', 'Sunlight doesn’t change.']], why: 'pests that eat that crop also build up' },
  { q: 'What is a benefit of vertical farming inside a city building?', a: 'it uses less land and water, and food travels less', wrong: [['it needs no energy', 'Its lamps and pumps use a lot of electricity.'], ['it needs no nutrients', 'They are added to the water.'], ['it can grow only trees', 'It is mostly used for leafy vegetables.']], why: 'the cost is the electricity for the lamps' },
  { q: 'Why do farmers plant rows of trees beside their fields?', a: 'to slow the wind so soil isn’t blown away', wrong: [['to shade all the crops', 'Crops need sunlight.'], ['to use up the groundwater', 'That would harm the crops.'], ['to keep out pollinators', 'Trees give pollinators a home.']], why: 'these windbreaks also store carbon and give animals a habitat' },
  { q: 'Which practice keeps fertilizer out of a nearby stream?', a: 'leaving a strip of plants along the bank', wrong: [['spreading fertilizer just before heavy rain', 'The rain would wash it into the stream.'], ['removing the plants along the bank', 'Their roots catch the runoff.'], ['using more fertilizer', 'The extra would wash away.']], why: 'the plants soak up extra nutrients, which prevents algae blooms' },
  { q: 'A farm turns manure and food scraps into biogas. What is the biogas used for?', a: 'heat and electricity', wrong: [['feeding fish', 'Biogas is a fuel.'], ['cooling the soil', 'It is burned to release energy.'], ['adding nitrogen to the air', 'It is mostly methane.']], why: 'energy still stored in waste is put to use' },
]

/* =================== The Sun's energy on Earth =================== */
const SUNPOWER: Fact[] = [
  { q: 'How does the Sun cause wind?', a: 'it heats Earth unevenly, and warm air rises while cool air moves in', wrong: [['its gravity pulls the air', 'The Sun’s gravity keeps Earth in orbit; it doesn’t make wind.'], ['the solar wind blows on the ground', 'The solar wind is charged particles in space.'], ['Earth moves through still air', 'The air moves along with Earth.']], why: 'moving air can turn a wind turbine' },
  { q: 'Which part of the water cycle does the Sun’s energy drive?', a: 'evaporation', wrong: [['rivers flowing downhill', 'Gravity does that.'], ['rain falling', 'Gravity pulls the rain down.'], ['water freezing', 'Freezing gives energy off.']], why: 'without evaporation there would be no rain or rivers' },
  { q: 'Why can hydroelectric energy be traced back to the Sun?', a: 'the Sun evaporates the water that later falls as rain and fills rivers', wrong: [['the turbines are solar powered', 'Falling water turns the turbines.'], ['the Sun’s gravity makes water fall', 'Earth’s gravity does.'], ['sunlight shines on the dam', 'Think about how the water got up high.']], why: 'solar energy → evaporation → rain → moving water → electricity' },
  { q: 'Which renewable energy source does NOT get its energy from the Sun?', a: 'geothermal', wrong: [['wind', 'The Sun heats the air unevenly, which makes wind.'], ['hydroelectric', 'The Sun drives the water cycle.'], ['biomass', 'Plants store the Sun’s energy.']], why: 'geothermal energy is heat from inside Earth' },
  { q: 'What mainly provides the energy for tidal power?', a: 'the Moon’s gravity and Earth’s rotation', wrong: [['the Sun’s light', 'Sunlight drives wind and rain, not tides.'], ['wind on the ocean', 'Wind makes waves, not tides.'], ['heat from volcanoes', 'That is geothermal.']], why: 'the Moon pulls on the oceans as Earth turns' },
  { q: 'How is burning wood using the Sun’s energy?', a: 'the tree stored sunlight as chemical energy by photosynthesis', wrong: [['the wood was warmed by the Sun', 'The stored energy is chemical, not just warmth.'], ['the Sun lights the fire', 'A match can light it, even at night.'], ['wood is made of sunlight', 'Wood is matter; it stores energy.']], why: 'this is biomass energy' },
  { q: 'Fossil fuels hold energy that first came from…', a: 'the Sun', wrong: [['Earth’s core', 'That is geothermal energy.'], ['the Moon', 'The Moon’s gravity causes tides.'], ['nuclear reactions in rocks', 'Coal and oil formed from living things.']], why: 'ancient plants and plankton captured sunlight millions of years ago' },
  { q: 'Why is it warmer at the equator than at the poles?', a: 'sunlight hits the equator more directly', wrong: [['the equator is much closer to the Sun', 'The difference in distance is tiny.'], ['the Sun shines only on the equator', 'It shines on the poles too, at a low angle.'], ['the poles face away from the Sun all year', 'Each pole has about half a year of daylight.']], why: 'at the poles the same light is spread over more ground' },
  { q: 'What drives the large ocean currents that carry warm water around Earth?', a: 'wind and differences in temperature, both caused by the Sun', wrong: [['fish swimming', 'Currents are far too big for that.'], ['earthquakes', 'Earthquakes can cause tsunamis, not steady currents.'], ['the light of the Moon', 'Moonlight carries very little energy.']], why: 'ocean currents spread the Sun’s heat around the planet' },
  { q: 'What would happen to Earth without the Sun’s energy?', a: 'plants could not make food and Earth would freeze', wrong: [['only the nights would be colder', 'There would be no day to warm up again.'], ['Earth would stay the same', 'Almost all of its warmth comes from the Sun.'], ['only plants would be affected', 'Food chains start with plants, so animals would starve too.']], why: 'photosynthesis and Earth’s warmth both depend on the Sun' },
  { q: 'What keeps the planets in orbit around the Sun?', a: 'the Sun’s gravity', wrong: [['the Sun’s light', 'Light carries energy; it doesn’t hold planets.'], ['the solar wind', 'It streams outward, away from the Sun.'], ['the planets’ magnetic fields', 'Some planets have almost none.']], why: 'the Sun has more than 99% of the solar system’s mass' },
  { q: 'A solar farm makes the most electricity…', a: 'around noon on a clear summer day', wrong: [['at midnight', 'There is no sunlight then.'], ['at sunrise in winter', 'The Sun is low, so its light is weak.'], ['on a cloudy evening', 'Clouds and a low Sun block most of the light.']], why: 'the Sun is highest, so its light is the most direct' },
]

/* =================== Relative sizes and distances =================== */
const DIAM: [string, number][] = [['the Moon', 3500], ['Mercury', 4900], ['Mars', 6800], ['Earth', 12700], ['Neptune', 49000], ['Saturn', 116000], ['Jupiter', 140000], ['the Sun', 1390000]]
const AU: [string, number][] = [['Mercury', 0.4], ['Earth', 1], ['Mars', 1.5], ['Jupiter', 5.2], ['Saturn', 9.5], ['Uranus', 19], ['Neptune', 30]]
const SCALE: { list: string; wrong: [string, string][]; why: string }[] = [
  { list: 'Moon, Earth, Jupiter, Sun', wrong: [['Earth, Moon, Jupiter, Sun', 'The Moon is about a quarter as wide as Earth.'], ['Moon, Earth, Sun, Jupiter', 'The Sun is about 10 times as wide as Jupiter.'], ['Jupiter, Earth, Moon, Sun', 'Jupiter is the largest planet.']], why: 'Jupiter is about 11 Earths wide; the Sun is about 109' },
  { list: 'planet, star, galaxy, universe', wrong: [['star, planet, galaxy, universe', 'Stars are much bigger than planets.'], ['planet, galaxy, star, universe', 'A galaxy holds billions of stars.'], ['planet, star, universe, galaxy', 'The universe holds every galaxy.']], why: 'each one contains many of the one before it' },
  { list: 'Earth, solar system, Milky Way, universe', wrong: [['Earth, Milky Way, solar system, universe', 'The solar system is a tiny part of the Milky Way.'], ['solar system, Earth, Milky Way, universe', 'Earth is one small part of the solar system.'], ['Earth, solar system, universe, Milky Way', 'The Milky Way is one of billions of galaxies.']], why: 'each one is inside the next' },
  { list: 'asteroid, Moon, Earth, Sun', wrong: [['Moon, asteroid, Earth, Sun', 'Asteroids are smaller than the Moon.'], ['asteroid, Earth, Moon, Sun', 'Earth is about 4 times as wide as the Moon.'], ['Sun, Earth, Moon, asteroid', 'That goes from largest to smallest.']], why: 'even the largest asteroid is about a quarter as wide as the Moon' },
]
const UNITS: [string, string, string][] = [
  ['from Toronto to Ottawa', 'kilometres (km)', 'it is about 350 km by air'], ['from Earth to the Moon', 'kilometres (km)', 'about 384,000 km; in AU it would be a tiny decimal'], ['from the Sun to Saturn', 'astronomical units (AU)', 'about 9.5 AU'], ['from the Sun to Neptune', 'astronomical units (AU)', 'about 30 AU'],
  ['from the Sun to the next nearest star', 'light-years (ly)', 'about 4.2 ly'], ['across the Milky Way', 'light-years (ly)', 'about 100,000 ly'], ['to the Andromeda galaxy', 'light-years (ly)', 'about 2.5 million ly'],
]
const big = (x: number) => x.toLocaleString('en-CA')
/** a ratio rounded the way we'd say it: whole numbers from 10 up, one decimal below */
const about = (x: number) => (x >= 10 ? Math.round(x) : Math.round(x * 10) / 10)
function spacesize(rng: Rng): Problem {
  const mode = rng.pick(['wide', 'wide', 'far', 'model', 'order', 'unit'] as const)
  const times = (x: number) => `about ${big(x)} times`
  if (mode === 'order') {
    const s = rng.pick(SCALE)
    return prob(<>Which list goes from <strong>smallest to largest</strong>?</>, [one(rng, 'Smallest to largest:', s.list, s.wrong)], [{ math: <>{s.list}</>, note: s.why }])
  }
  if (mode === 'unit') {
    const [what, unit, why] = rng.pick(UNITS)
    return prob(<>Which unit is best for the distance <strong>{what}</strong>?</>, [one(rng, 'The best unit:', unit, ['kilometres (km)', 'astronomical units (AU)', 'light-years (ly)', 'metres (m)'].filter((u) => u !== unit).map((u) => [u, 'Pick the unit that gives an easy number: km near Earth, AU inside the solar system, light-years between stars.']))], [{ math: <>{unit}</>, note: why }])
  }
  if (mode === 'far') {
    const i = rng.int(0, AU.length - 2), j = rng.int(i + 1, AU.length - 1), [a, x] = AU[i], [b, y] = AU[j]
    const r = about(y / x)
    return prob(<>{a} is {nm(x)} AU from the Sun and {b} is {nm(y)} AU. How many times farther from the Sun is {b}?</>, [{ ask: `${b} is farther by:`, choices: numChoices(rng, r, [[about(y * x), 'Divide the distances; don’t multiply.'], [about(y - x), 'That is the difference. “How many times” means divide.'], [about(x / y), 'Put the bigger distance on top.']].filter(([w]) => w !== 0) as [number, string][], times) }],
      [{ math: <><Frac n={`${nm(y)} AU`} d={`${nm(x)} AU`} /> ≈ {big(r)}</>, note: 'divide; the units cancel' }])
  }
  const i = rng.int(0, DIAM.length - 2), j = rng.int(i + 1, DIAM.length - 1), [a, x] = DIAM[i], [b, y] = DIAM[j]
  const r = about(y / x)
  const Cap = (t: string) => t[0].toUpperCase() + t.slice(1)
  if (mode === 'wide') return prob(<>{Cap(a)} is about {big(x)} km wide and {b} is about {big(y)} km wide. How many times wider is {b}?</>, [{ ask: `${Cap(b)} is wider by:`, choices: numChoices(rng, r, [[r * 10, 'Check the zeros: this is 10 times too big.'], [about(r / 10), 'Check the zeros: this is 10 times too small.'], [about((x / y) * 100), 'Put the bigger width on top.']], times) }],
    [{ math: <><Frac n={`${big(y)} km`} d={`${big(x)} km`} /> ≈ {big(r)}</>, note: 'divide the widths; the units cancel' }])
  const cm = rng.pick([1, 2, 5]), len = about(r * cm)
  const L = (v: number) => (v >= 100 ? `${nm(v / 100, 2)} m` : `${nm(v, 1)} cm`)
  return prob(<>{Cap(a)} is about {big(x)} km wide and {b} is about {big(y)} km wide. In a scale model, {a} is a ball {cm} cm wide. How wide is {b}?</>, [
    { ask: `Step 1: how many times wider is ${b}?`, choices: numChoices(rng, r, [[r * 10, 'Check the zeros.'], [about(r / 10), 'Check the zeros.'], [r * 2, 'Divide the bigger width by the smaller one.']], times) },
    { ask: `Width of ${b} in the model:`, choices: numChoices(rng, len, [[len * 10, 'Check the zeros in the division.'], [about(r + cm), 'Multiply the size of the model by the ratio; don’t add.'], [about(len / 10), 'Check the zeros in the division.']], L) },
  ], [{ math: <><Frac n={`${big(y)} km`} d={`${big(x)} km`} /> ≈ {big(r)}</>, note: 'how many times wider' }, { math: <>{cm} cm × {big(r)} ≈ {L(len)}</>, note: 'everything in a scale model is multiplied by the same number' }])
}

export const biologyKinds2: Kind[] = [
  { id: 'farming', label: 'Farming & soil health', group: 'Human impact', make: bank(FARMING) },
]
export const spaceKinds2: Kind[] = [
  { id: 'sunpower', label: 'The Sun’s energy on Earth', group: 'Stars', make: bank(SUNPOWER) },
  { id: 'spacesize', label: 'Relative sizes & best units', group: 'Distances', make: spacesize },
]
