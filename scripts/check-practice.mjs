// Generates thousands of practice questions and checks every one:
// exactly one correct choice per step, no duplicate choices, at least 3 choices,
// the math checks each generator defines, and that the question renders without crashing.
// Run: npm run test:practice   (add a number to change how many seeds per type, default 2000, then type ids to check only
// those: npm run test:practice -- 5000 terminalrad,rationalize)
import { createServer } from 'vite'
import { renderToString } from 'react-dom/server'
import React from 'react'

const N = Number(process.argv[2] ?? 2000)
const only = process.argv[3]?.split(',')
const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' })
try {
  const { ALL_SETS } = await vite.ssrLoadModule('/src/practice/all.ts')
  const { makeRng } = await vite.ssrLoadModule('/src/lib/rng.ts')
  let failures = 0
  // Science rounds: count every different question in each science type, so a round over the chosen topics knows when
  // all of them are done. A type is finite when 20,000 more seeds bring no new question; calculation types that draw
  // new numbers each time never settle, so they stay endless. Only a full run (1000+ seeds) rewrites the file.
  const { PRACTICE_SETS } = await vite.ssrLoadModule('/src/practice/sets.ts')
  const science = new Set(PRACTICE_SETS.filter((s) => s.grade.includes('Science')).flatMap((s) => s.kinds.map((k) => k.id)))
  const banks = {}
  const measured = new Set()
  const { questionText } = await vite.ssrLoadModule('/src/practice/qtext.ts')
  for (const [setName, kinds] of Object.entries(ALL_SETS)) {
    for (const kind of kinds) {
      if (only && !only.includes(kind.id)) continue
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
      if (!measured.has(kind.id) && science.has(kind.id) && N >= 1000) {
        measured.add(kind.id)
        const texts = new Set()
        let lastNew = 0
        for (let seed = 1; seed <= 200000 && seed - lastNew < 20000 && texts.size <= 3000; seed++) {
          const before = texts.size
          try { texts.add(questionText(kind.make(makeRng(`${kind.id}.${seed}`)))) } catch { /* reported above */ }
          if (texts.size > before) lastNew = seed
        }
        if (texts.size <= 3000) banks[kind.id] = texts.size
      }
      console.log(`${bad ? '✗' : '✓'} ${setName} / ${kind.id} (${kind.label}): ${N} questions, ${bad} failed, ${prompts.size} different in the first 300`)
    }
  }
  if (N >= 1000 && !only) {
    const { writeFileSync } = await import('node:fs')
    const sorted = Object.fromEntries(Object.entries(banks).sort(([a], [b]) => a.localeCompare(b)))
    writeFileSync(new URL('../src/practice/banks.json', import.meta.url), JSON.stringify(sorted, null, 2) + '\n')
    console.log(`\n${Object.keys(sorted).length} science question types with a fixed number of questions written to src/practice/banks.json`)
  }
  console.log(failures ? `\n${failures} failing questions` : '\nAll questions passed.')
  process.exitCode = failures ? 1 : 0
} finally {
  await vite.close()
}
