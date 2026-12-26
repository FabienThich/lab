// Checks every line of thousands of generated identity proofs numerically, at new random angles each run:
//  - every line equals the side it belongs to, and the two sides are equal (so no term ever crosses the equals sign)
//  - every fact quoted in a note (like 1 − sin² = cos²) is true
//  - every wrong choice really is different from the correct line, and at least two are offered
//  - no two choices look the same on screen
//  - every new type names its method on each line, and Mixed methods uses at least two
// Run: npm run test:identities   (add a number to change how many seeds per type, default 4000)
import { createServer } from 'vite'
import { renderToStaticMarkup } from 'react-dom/server'
import React from 'react'

const N = Number(process.argv[2] ?? 4000)
const ANGLES = 6
/** a random angle at least 4° from every multiple of 45°, where a ratio or a denominator can be 0 or undefined */
const angle = () => ((45 * Math.floor(Math.random() * 8) + 4 + Math.random() * 37) * Math.PI) / 180
const near = (a, b) => Math.abs(a - b) <= 1e-8 * (1 + Math.abs(a) + Math.abs(b))
const html = (x) => renderToStaticMarkup(React.createElement('i', null, x))

function test(p, isNew, id) {
  const { L, R, lines } = p.proof
  if (lines.length !== p.steps.length) return 'the checked lines are not the lines on screen'
  const at = Array.from({ length: ANGLES }, angle)
  const equal = (a, b) => at.every((t) => Number.isFinite(a.f(t)) && Number.isFinite(b.f(t)) && near(a.f(t), b.f(t)))
  if (!equal(L, R)) return 'L.S. and R.S. are not equal'
  for (const [i, l] of lines.entries()) {
    const n = `line ${i + 1}`
    if (!equal(l.side === 'L' ? L : R, l.e)) return `${n} does not equal the ${l.side}.S.`
    for (const [a, b] of l.facts) if (!equal(a, b)) return `${n}: the fact in the note is false`
    for (const w of l.wrong) if (at.every((t) => near(l.e.f(t), w.f(t)))) return `${n}: a wrong choice equals the correct line (${w.s})`
    if (isNew && !l.method) return `${n} doesn't name its method`
    const { choices } = p.steps[i]
    const right = choices.filter((c) => c.correct)
    if (right.length !== 1 || right[0].key !== l.e.s) return `${n}: the choice marked correct is not the proof line`
    if (choices.length < 3) return `${n}: fewer than 3 choices`
    if (choices.some((c) => !c.correct && !l.wrong.some((w) => w.s === c.key))) return `${n}: a choice was never checked`
    if (new Set(choices.map((c) => html(c.content))).size !== choices.length) return `${n}: two choices look the same`
  }
  if (id === 'mix' && new Set(lines.map((l) => l.method)).size < 2) return 'only one method'
  if (isNew && !html(p.solution.at(-1).math).includes('∴ L.S. = R.S.')) return 'the solution does not end with ∴ L.S. = R.S.'
  return null
}

const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' })
try {
  const { trigIdentity11 } = await vite.ssrLoadModule('/src/practice/trigIdentities.tsx')
  const { trigProofs11 } = await vite.ssrLoadModule('/src/practice/trigProofs.tsx')
  const { makeRng } = await vite.ssrLoadModule('/src/lib/rng.ts')
  const fresh = new Set(trigProofs11.map((k) => k.id))
  let failures = 0
  for (const kind of [...trigIdentity11.filter((k) => k.test === 'all'), ...trigProofs11]) {
    let bad = 0, lines = 0
    const seen = new Set()
    for (let seed = 1; seed <= N; seed++) {
      const code = `${kind.id}.${seed}`
      let err
      try {
        const p = kind.make(makeRng(code))
        err = p.proof ? test(p, fresh.has(kind.id), kind.id) : 'no proof lines to check'
        lines += p.steps.length
        seen.add(html(p.prompt))
      } catch (e) {
        err = `crashed: ${e.message}`
      }
      if (err) {
        failures++
        if (++bad <= 5) console.log(`  ✗ ${code}: ${err}`)
      }
    }
    console.log(`${bad ? '✗' : '✓'} ${kind.id} (${kind.label}): ${N} proofs, ${lines} lines at ${ANGLES} random angles, ${bad} failed, ${seen.size} different proofs`)
  }
  console.log(failures ? `\n${failures} failing proofs` : '\nEvery line of every proof checks out.')
  process.exitCode = failures ? 1 : 0
} finally {
  await vite.close()
}
