// Checks printed worksheets for every practice set: each topic alone, all topics together, and random mixes.
//  - every method in a type's `methods` list really comes up, and every tagged question uses a listed method
//  - a worksheet asks every method of its topics, never repeats a question, and gives every topic at least one
//  - every code on it rebuilds the same question, with an answer to print (and choices for "Which of these…" questions)
//  - traps are only added for the topics they go with, and each one is explained
//  - the same sheet number gives the same worksheet
//  - drills (one instruction, two columns) keep every question, and only group questions with the same instruction
// Run: npm run test:worksheets   (part 1 of 4: npm run test:worksheets -- 1/4)
import { createServer } from 'vite'
import { renderToStaticMarkup } from 'react-dom/server'
import React from 'react'

const [part, parts] = (process.argv[2] ?? '1/1').split('/').map(Number)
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
    const ref = { slug: set.slug, topics: set.kinds.map((k) => k.id).filter((id) => picked.includes(id)), pages: sheet % 7, sheet, ...(sheet % 7 && sheet % 2 ? { count: 5 + (sheet % 40), ...(sheet % 4 === 1 && { grid: true }) } : {}) }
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
    const cost = { of: (x) => W.workSpace(x) + 0.8, heading: () => 0.4 }
    const bigger = { of: (x) => cost.of(x) * 1.3, heading: () => 0.5 }
    const itemsOf = (fit) => fit.pages.flat().flatMap((row) => row.items)
    const full = W.fitSheet(plan, cost)
    if (itemsOf(full).length < plan.base.length + plan.traps.length) fail(`${name}: a question was lost`)
    for (const n of [1, full.min + 2]) if ([false, true].some((grid) => W.fitSheet(plan, cost, n, { grid }).pages.length > n)) fail(`${name}: more than ${n} pages`)
    // a chosen page count: another device measures different heights, but the code's question count opens the same questions
    for (const n of [1, 2, 3]) for (const grid of [false, true]) {
      const paper = itemsOf(W.fitSheet(plan, cost, n, { grid })).map((x) => x.code)
      const phone = itemsOf(W.fitSheet(plan, bigger, n, { exact: paper.length, grid })).map((x) => x.code)
      if (paper.join() !== phone.join()) fail(`${name}: ${n} pages open different questions on another device`)
    }
    // drills: every question once, the parts still together, and one instruction for a row
    const rows = W.rowsOf(items, true)
    const placed = rows.flatMap((row) => row.items)
    if (placed.map((x) => x.code).sort().join() !== items.map((x) => x.code).sort().join()) fail(`${name}: the columns lose or repeat a question`)
    if (placed.some((x, i) => i && x.part < placed[i - 1].part)) fail(`${name}: the columns mix up the parts`)
    for (const { items: on, drill, form } of rows) {
      if (!drill ? on.length !== 1 : on.some((x) => W.drillOf(x)?.key !== drill.key || W.drillOf(x).half !== (form === 'half'))) fail(`${name}: ${on.map((x) => x.code)} don't belong under one instruction`)
      if (drill) drilled.add(on[0].kind.id)
      if (drill && !/[:?]$/.test(html(drill.say).replace(/<[^>]*>/g, ''))) fail(`${name}: ${on[0].code}: the instruction ends oddly`)
    }
  }
  // a new worksheet covers everything twice: every method again (unless its questions run out), then its code rebuilds it
  const twice = (set, picked) => {
    const p = W.planSheet(set.kinds, picked, 40001, Infinity, { rounds: 1 })
    const items = [...p.base, ...p.traps, ...p.extra]
    const again = W.planSheet(set.kinds, picked, 40001, items.length)
    if ([...again.base, ...again.traps, ...again.extra].slice(0, items.length).map((x) => x.code).join() !== items.map((x) => x.code).join()) fail(`${set.slug}: the code of a sheet that covers everything twice opens other questions`)
    for (const x of p.base) {
      const want = p.base.filter((y) => y.kind === x.kind && y.method === x.method).length
      const got = p.extra.filter((y) => y.kind === x.kind && y.method === x.method).length
      if (got < want && !/Science/.test(set.grade)) once.add(`${x.kind.id}${x.method ? `: ${x.method}` : ''}`)
    }
  }
  const once = new Set(), drilled = new Set()
  // long worksheets: no repeats, and stopping early once the paper is full (`room`) never changes which questions come first
  const long = (set, picked, pages) => {
    sheets++
    const name = `${set.slug} [${picked.length} topics], ${pages} pages`
    const flat = (p) => [...p.base, ...p.traps, ...p.extra]
    const short = flat(W.planSheet(set.kinds, picked, 30001, pages * 14, { room: (pages + 1) * 9.3 }))
    const all = flat(W.planSheet(set.kinds, picked, 30001, pages * 14))
    if (short.some((x, i) => x.code !== all[i].code)) fail(`${name}: stopping early changes the questions`)
    const texts = short.map((x) => questionText(x.problem))
    if (new Set(texts).size !== texts.length) fail(`${name}: a repeated question`)
  }
  for (const set of PRACTICE_SETS.filter((_, i) => i % parts === part - 1)) {
    twice(set, set.kinds.map((k) => k.id))
    if (!set.featured) long(set, set.kinds.slice(0, 4).map((k) => k.id), 60)
    const ids = set.kinds.map((k) => k.id), rng = makeRng(set.slug)
    if (!set.featured) for (const id of ids) check(set, [id], 10001)
    check(set, ids, 10002)
    for (let i = 0; i < 6; i++) check(set, rng.shuffle(ids).slice(0, rng.int(2, Math.min(8, ids.length))), 20000 + i)
    console.log(`✓ checked ${set.slug}`)
  }
  if (once.size) console.log(`too few different questions to ask twice: ${[...once].join('; ')}`)
  console.log(`under a shared instruction: ${[...drilled].join(' ')}`)
  console.log(`typing mistakes caught: ${typos - typosMissed} of ${typos}`)
  if (typosMissed > typos / 200) fail('too many typing mistakes open another worksheet')
  console.log(failures ? `\n${failures} problems in ${sheets} worksheets` : `\nAll ${sheets} worksheets passed.`)
  process.exitCode = failures ? 1 : 0
} finally {
  await vite.close()
}
