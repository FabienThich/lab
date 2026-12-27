// Checks printed worksheets for every practice set: each topic alone, all topics together, and random mixes.
//  - every method in a type's `methods` list really comes up, and every tagged question uses a listed method
//  - a worksheet asks every method of its topics, never repeats a question, and gives every topic at least one
//  - every code on it rebuilds the same question, with an answer to print (and choices for "Which of these…" questions)
//  - traps are only added for the topics they go with, and each one is explained
//  - the same sheet number gives the same worksheet
// Run: npm run test:worksheets
import { createServer } from 'vite'
import { renderToStaticMarkup } from 'react-dom/server'
import React from 'react'

const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error' })
let failures = 0, sheets = 0, typos = 0, typosMissed = 0
const fail = (msg) => { if (++failures <= 30) console.log(`  ✗ ${msg}`) }
const html = (x) => renderToStaticMarkup(React.createElement('i', null, x))
try {
  const { PRACTICE_SETS } = await vite.ssrLoadModule('/src/practice/sets.ts')
  const { makeRng } = await vite.ssrLoadModule('/src/lib/rng.ts')
  const { questionText } = await vite.ssrLoadModule('/src/practice/qtext.ts')
  const W = await vite.ssrLoadModule('/src/practice/worksheet.ts')

  const { sheetCode, readSheetCode } = await vite.ssrLoadModule('/src/practice/sheetCode.ts')

  const kinds = new Map(PRACTICE_SETS.flatMap((s) => s.kinds.map((k) => [k.id, k])))
  for (const id of Object.keys({ ...W.NO_WORK, ...W.SAYS_PARTS })) if (!kinds.has(id)) fail(`NO_WORK or SAYS_PARTS names a missing type: ${id}`)
  for (const k of kinds.values()) {
    for (const id of [k.partOf, ...(k.trapFor ?? [])]) if (id && !kinds.has(id)) fail(`${k.id} points to a missing type: ${id}`)
    if (!k.methods) continue
    const seen = new Set()
    for (let i = 1; i <= 2000; i++) {
      const p = k.make(makeRng(`${k.id}.${i}`))
      if (p.method) seen.add(p.method)
      if (k.trapFor && !p.trap) fail(`${k.id}.${i}: the trap isn't explained`)
    }
    for (const m of k.methods) if (!seen.has(m)) fail(`${k.id}: no question uses "${m}"`)
    for (const m of seen) if (!k.methods.includes(m)) fail(`${k.id}: "${m}" is not in its methods list`)
  }

  const check = (set, picked, sheet) => {
    sheets++
    const name = `${set.slug} [${picked.length > 4 ? `${picked.length} topics` : picked}] sheet ${sheet}`
    // the printed code opens the same worksheet, and one wrong character almost never opens another one
    const ref = { slug: set.slug, topics: set.kinds.map((k) => k.id).filter((id) => picked.includes(id)), pages: sheet % 7, sheet, ...(sheet % 7 && sheet % 2 ? { count: 5 + (sheet % 40) } : {}) }
    const code = sheetCode(ref)
    if (JSON.stringify(readSheetCode(` ${code.toLowerCase()} `)) !== JSON.stringify(ref)) fail(`${name}: code ${code} doesn't open it`)
    for (let i = 0; i < code.length; i++) {
      const typo = readSheetCode(code.slice(0, i) + (code[i] === '7' ? '4' : '7') + code.slice(i + 1))
      typos++
      if (typo) typosMissed++
    }
    const plan = W.planSheet(set.kinds, picked, sheet, 25)
    const items = [...plan.base, ...plan.traps, ...plan.extra]
    if (JSON.stringify(items.map((x) => x.code)) !== JSON.stringify([...Object.values(W.planSheet(set.kinds, picked, sheet, 25)).slice(1).flat()].map((x) => x.code))) fail(`${name}: not the same twice`)
    const texts = items.map((x) => questionText(x.problem))
    if (new Set(texts).size !== texts.length) fail(`${name}: a repeated question`)
    for (const id of picked) {
      const k = set.kinds.find((x) => x.id === id)
      const mine = plan.base.filter((x) => x.kind.id === id)
      if (!mine.length) fail(`${name}: nothing from ${id}`)
      for (const m of k.methods ?? []) if (!mine.some((x) => x.problem.method === m)) fail(`${name}: ${id} is missing "${m}"`)
    }
    for (const x of plan.traps) if (!x.kind.trapFor.some((id) => picked.includes(id))) fail(`${name}: ${x.kind.id} doesn't belong`)
    for (const x of items) {
      if (questionText(x.kind.make(makeRng(x.code))) !== questionText(x.problem)) fail(`${name}: ${x.code} rebuilds a different question`)
      const out = html([React.createElement('p', { key: 1 }, x.problem.prompt), ...W.askedSteps(x).map((s, i) => React.createElement('p', { key: i + 9 }, s.ask, s.choices.find((c) => c.correct).content))])
      if (/NaN|undefined|Infinity/.test(out)) fail(`${name}: ${x.code} prints NaN / undefined`)
    }
    // pages: with rough heights, everything fits and nothing is lost
    const cost = (x, first) => W.workSpace(x) + 0.8 + (first ? 0.4 : 0)
    const full = W.fitSheet(plan, cost)
    if (full.pages.flat().length < plan.base.length + plan.traps.length) fail(`${name}: a question was lost`)
    for (const n of [1, full.min + 2]) if (W.fitSheet(plan, cost, n).pages.length > n) fail(`${name}: more than ${n} pages`)
    // a chosen page count: another device measures different heights, but the code's question count opens the same questions
    for (const n of [1, 2, 3]) {
      const paper = W.fitSheet(plan, cost, n).pages.flat().map((x) => x.code)
      const phone = W.fitSheet(plan, (x, first) => cost(x, first) * 1.3, n, { exact: paper.length }).pages.flat().map((x) => x.code)
      if (paper.join() !== phone.join()) fail(`${name}: ${n} pages open different questions on another device`)
    }
  }
  for (const set of PRACTICE_SETS) {
    const ids = set.kinds.map((k) => k.id), rng = makeRng(set.slug)
    if (!set.featured) for (const id of ids) check(set, [id], 10001)
    check(set, ids, 10002)
    for (let i = 0; i < 6; i++) check(set, rng.shuffle(ids).slice(0, rng.int(2, Math.min(8, ids.length))), 20000 + i)
    console.log(`✓ checked ${set.slug}`)
  }
  console.log(`typing mistakes caught: ${typos - typosMissed} of ${typos}`)
  if (typosMissed > typos / 200) fail('too many typing mistakes open another worksheet')
  console.log(failures ? `\n${failures} problems in ${sheets} worksheets` : `\nAll ${sheets} worksheets passed.`)
  process.exitCode = failures ? 1 : 0
} finally {
  await vite.close()
}
