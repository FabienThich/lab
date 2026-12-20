// Generates thousands of practice questions and checks every one:
// exactly one correct choice per step, no duplicate choices, at least 3 choices,
// the math checks each generator defines, and that the question renders without crashing.
// Run: npm run test:practice   (add a number to change how many seeds per type, default 2000)
import { createServer } from 'vite'
import { renderToString } from 'react-dom/server'
import React from 'react'

const N = Number(process.argv[2] ?? 2000)
const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' })
try {
  const { ALL_SETS } = await vite.ssrLoadModule('/src/practice/all.ts')
  const { makeRng } = await vite.ssrLoadModule('/src/lib/rng.ts')
  let failures = 0
  for (const [setName, kinds] of Object.entries(ALL_SETS)) {
    for (const kind of kinds) {
      const prompts = new Set()
      let bad = 0
      for (let seed = 1; seed <= N; seed++) {
        const code = `${kind.id}.${seed}`
        let err = null
        try {
          const p = kind.make(makeRng(code))
          err = p.check?.() ?? null
          if (!err && seed <= 300) {
            const html = renderToString(
              React.createElement('div', null, p.prompt, ...p.steps.flatMap((s) => [s.ask, s.show, ...s.choices.map((c) => c.content)]), ...p.solution.map((l) => l.math), p.visual?.(true)),
            )
            prompts.add(renderToString(React.createElement('div', null, p.prompt)) + html.length)
            if (html.includes('NaN') || html.includes('undefined') || html.includes('Infinity')) err = 'rendered NaN / undefined / Infinity'
          }
        } catch (e) {
          err = `crashed: ${e.message}`
        }
        if (err) {
          bad++
          failures++
          if (bad <= 3) console.log(`  ✗ ${setName} ${code}: ${err}`)
        }
      }
      console.log(`${bad ? '✗' : '✓'} ${setName} / ${kind.id} (${kind.label}): ${N} questions, ${bad} failed, ${prompts.size} different in the first 300`)
    }
  }
  console.log(failures ? `\n${failures} failing questions` : '\nAll questions passed.')
  process.exitCode = failures ? 1 : 0
} finally {
  await vite.close()
}
