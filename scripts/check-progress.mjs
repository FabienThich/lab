// Checks what Mistakes and Next test rely on: every topic page leads to real practice, the mistakes schedule, the test
// sets, search, and that every wrong answer's hint can be shown.
// Run: npm run test:progress
import { createServer } from 'vite'
import { renderToString } from 'react-dom/server'
import React from 'react'

const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' })
let failed = 0
const ok = (good, what) => { if (!good) { failed++; console.log(`  ✗ ${what}`) } }
try {
  const get = (f) => vite.ssrLoadModule(f)
  const { TOPICS } = await get('/src/topics.ts')
  const { COURSES } = await get('/src/courses.ts')
  const { PRACTICE_FOR } = await get('/src/practiceLinks.ts')
  const { UNITS, ALL_KINDS, unitsOf, pickForTest } = await get('/src/practice/planner.ts')
  const { afterAnswer } = await get('/src/lib/progress.ts')
  const { addDays, daysBetween } = await get('/src/lib/day.ts')
  const { find, LESSONS } = await get('/src/lib/search.ts')
  const { makeRng } = await get('/src/lib/rng.ts')
  const { rootify } = await get('/src/components/ui.tsx')

  // lessons and courses
  for (const t of TOPICS) {
    const p = PRACTICE_FOR[t.slug]
    ok(p?.kinds.length, `${t.slug}: no practice link`)
    for (const k of p?.kinds ?? []) ok(UNITS.find((s) => s.slug === p.set)?.kinds.some((x) => x.id === k), `${t.slug}: ${k} is not in ${p.set}`)
  }
  for (const s of Object.keys(PRACTICE_FOR)) ok(TOPICS.some((t) => t.slug === s), `practice link for a lesson that doesn't exist: ${s}`)
  for (const c of COURSES) {
    ok(unitsOf(c.id).length, `${c.id}: no units`)
  }
  for (const s of UNITS) ok(COURSES.some((c) => unitsOf(c.id).includes(s)), `${s.slug}: in no course`)
  ok(new Set(ALL_KINDS.map((k) => k.id)).size === ALL_KINDS.length, 'a question type id is used in two units (results are saved by id)')

  // days, across a month, a leap day and the clock changes
  ok(addDays('2026-12-31', 1) === '2027-01-01' && addDays('2028-02-28', 1) === '2028-02-29', 'addDays')
  ok(addDays('2026-03-07', 2) === '2026-03-09' && daysBetween('2026-10-31', '2026-11-02') === 2, 'days across a clock change')

  // mistakes: 2, 5, 14 days, then learned
  let r = afterAnswer(undefined, true, '2027-01-01')
  ok(!r.due, 'right the first time should not come back')
  r = afterAnswer(r, false, '2027-01-01')
  ok(r.due === '2027-01-03', 'a miss comes back in 2 days')
  ok(afterAnswer(r, true, '2027-01-02').due === '2027-01-03', 'right too early changes nothing')
  r = afterAnswer(r, true, '2027-01-03')
  ok(r.due === '2027-01-08', 'then 5 days')
  ok(afterAnswer(r, false, '2027-01-08').due === '2027-01-10', 'a new miss starts over')
  r = afterAnswer(r, true, '2027-01-08')
  ok(r.due === '2027-01-22', 'then 14 days')
  r = afterAnswer(r, true, '2027-01-22')
  ok(!r.due && r.right === 4 && r.missed === 1, 'then learned')

  // test sets
  const ids = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
  const miss = { right: 0, missed: 1, at: '2027-01-01', due: '2027-01-03', stage: 0 }, right = { right: 1, missed: 0, at: '2027-01-01' }
  for (let i = 0; i < 500; i++) {
    const set = pickForTest(ids, { a: miss, b: miss, c: miss, d: right }, 5)
    ok(set.length === 5 && new Set(set).size === 5, 'a set has no repeats while there are enough types')
    ok(['a', 'b', 'c'].every((k) => set.includes(k)) && !set.includes('d'), 'missed types first, the one already right last')
    ok(pickForTest(['a'], {}, 5).length === 5, 'one type still fills the set')
  }

  // search
  const top = (q) => find(LESSONS, q, 3).map((e) => e.path)
  for (const [q, path] of [['factoring', '/algebra-tiles'], ['SOH CAH TOA', '/trig-ratios'], ['sohcahtoa', '/trig-ratios'], ['pythagoras', '/pythagoras'], ['quadratic', '/completing-square'], ['ohms law', '/ohms-law'], ['Pascal’s', '/pascals-triangle'], ['bell curve', '/normal-curve'], ['derivative', '/first-principles'], ['geometric ser', '/geometric-series'], ['Monty Hall', '/monty-hall'], ['related rates', '/related-rates'], ['ambiguous case', '/sine-cosine-law']])
    ok(top(q).includes(path), `search "${q}" gives ${top(q)}`)
  const { FORMULA_ENTRIES } = await get('/src/proofs/find.ts')
  const formulas = (q) => find(FORMULA_ENTRIES, q, 3).map((e) => e.path)
  for (const [q, path] of [['length of line segment', '/pythagoras?proof=distance'], ['length of a line segment', '/pythagoras?proof=distance'], ['distance between two points', '/pythagoras?proof=distance'], ['distance formula', '/pythagoras?proof=distance'],
    ['midpoint', '/slope?proof=midpoint'], ['how to find the area of a circle', '/circle-area?proof=main'], ['circumference', '/circle-area?proof=main'], ['cosine law', '/sine-cosine-law?proof=main'], ['law of sines', '/sine-cosine-law?proof=main'],
    ['negative reciprocal', '/slope?proof=perpendicular-slopes'], ['volume of a cone', '/area-volume?proof=pyramid-volume'], ['quotient rule', '/power-rule?proof=quotient-rule'], ['double angle', '/compound-angles?proof=double-angles'],
    ['arc length', '/radians?proof=main'], ['remainder theorem', '/factor-theorem?proof=main'], ['dot product', '/vectors?proof=main'], ['z score', '/normal-curve?proof=main'], ['slope', '/slope?proof=slope']])
    ok(formulas(q).includes(path), `formula search "${q}" gives ${formulas(q)}`)
  ok(new Set(FORMULA_ENTRIES.map((e) => e.path + e.title)).size === FORMULA_ENTRIES.length, 'a formula is listed twice in search')
  ok(!top('zzz').length && !top('  ').length && !top('+').length, 'search with nothing to find')

  // "Why was I wrong?" shows hints practice never showed before
  let hints = 0
  for (const k of ALL_KINDS) {
    const bad = new Set()
    for (let seed = 1; seed <= 150; seed++) {
      for (const c of k.make(makeRng(`${k.id}.${seed}`)).steps.flatMap((s) => s.choices)) {
        if (c.correct || !c.hint) continue
        hints++
        try {
          const m = renderToString(React.createElement('div', null, rootify(c.hint, true))).match(/.{0,60}(NaN|undefined|Infinity).{0,30}/)
          if (m) bad.add(m[0])
        } catch (e) { bad.add(e.message) }
      }
    }
    ok(!bad.size, `${k.id}: hint shows ${[...bad].slice(0, 2).join(' | ')}`)
  }
  console.log(`${hints} hints rendered`)
  console.log(failed ? `\n${failed} checks failed` : 'All progress checks passed.')
  process.exitCode = failed ? 1 : 0
} finally {
  await vite.close()
}
