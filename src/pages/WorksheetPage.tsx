import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { rootify } from '../components/ui'
import { paintFavicon } from '../lib/favicon'
import { stripStep } from '../practice/fmt'
import { PRACTICE_SETS } from '../practice/sets'
import { sheetCode } from '../practice/sheetCode'
import { askedSteps, fitSheet, needsChoices, planSheet, promptText, workSpace, type SheetItem, type SheetPart } from '../practice/worksheet'
import './worksheet.css'

const newSheet = () => 10000 + Math.floor(Math.random() * 90000)
const MAX_PAGES = 30
const PX = 96 // CSS pixels in an inch
/** part letters: A … Z, then AA, AB … */
const letter = (i: number): string => (i < 26 ? '' : letter(Math.floor(i / 26) - 1)) + String.fromCharCode(65 + (i % 26))

/** A printable worksheet: #/worksheet/<set>?topics=id,id&pages=N&sheet=12345. The same address always gives the same sheet. */
export function WorksheetPage() {
  const { set } = useParams()
  const info = PRACTICE_SETS.find((s) => s.slug === set)
  if (!info) return <p className="p-8">That worksheet doesn’t exist. <Link to="/practice" className="text-accent underline">See all practice</Link></p>
  return <Worksheet key={info.slug} info={info} />
}

function Worksheet({ info }: { info: (typeof PRACTICE_SETS)[number] }) {
  const [params, setParams] = useSearchParams()
  const topicParam = params.get('topics') ?? ''
  const picked = useMemo(() => {
    const ids = topicParam.split(',').filter((id) => info.kinds.some((k) => k.id === id))
    return ids.length ? ids : info.kinds.filter((k) => k.group === info.kinds[0].group).map((k) => k.id)
  }, [info, topicParam])
  // science sheets keep every answer on the last page; math sheets have each one under its question
  const keyAtEnd = /Science|Physics/.test(info.grade)
  const [fallback] = useState(newSheet)
  const sheet = Math.round(Number(params.get('sheet'))) || fallback
  const asked = Math.round(Number(params.get('pages'))) || 0
  const wanted = asked > 0 ? Math.min(MAX_PAGES, asked) : undefined
  const code = sheetCode({ slug: info.slug, topics: picked, pages: wanted ?? 0, sheet })
  const change = (next: { pages?: number; sheet?: number }) => {
    const p = new URLSearchParams(params)
    p.set('sheet', String(next.sheet ?? sheet))
    if (next.pages) p.set('pages', String(next.pages))
    setParams(p, { replace: true })
  }

  const plan = useMemo(() => planSheet(info.kinds, picked, sheet, (wanted ?? 0) * 7), [info, picked, sheet, wanted])
  const all = useMemo(() => [...plan.base, ...plan.traps, ...plan.extra], [plan])

  // measure every question once, off screen, so the pages are filled by real heights
  const probe = useRef<HTMLDivElement>(null)
  const [sizes, setSizes] = useState<{ of: SheetItem[]; map: Map<string, number> } | null>(null)
  useLayoutEffect(() => {
    const map = new Map<string, number>()
    probe.current?.querySelectorAll<HTMLElement>('[data-code]').forEach((el) => {
      const pic = el.querySelector<HTMLElement>('.ws-pic')
      const text = el.querySelector<HTMLElement>('.ws-text')!
      const item = all.find((x) => x.code === el.dataset.code)!
      map.set(item.code, text.offsetHeight / PX + Math.max(workSpace(item), pic ? pic.offsetHeight / PX + 0.1 : 0) + 0.12)
    })
    probe.current?.querySelectorAll<HTMLElement>('[data-why]').forEach((el) => map.set(`why:${el.dataset.why}`, el.offsetHeight / PX))
    probe.current?.querySelectorAll<HTMLElement>('[data-key]').forEach((el) => map.set(`key:${el.dataset.key}`, el.offsetHeight / PX))
    // oxlint-disable-next-line react/set-state-in-effect -- the heights are only known once the questions are drawn
    setSizes({ of: all, map })
  }, [all])
  const fit = useMemo(() => {
    if (!sizes || sizes.of !== all) return null
    return fitSheet(plan, (x, first) => (sizes.map.get(x.code) ?? 2) + (first ? (x.trap ? 0.62 : 0.4) : 0), wanted)
  }, [plan, all, sizes, wanted])

  // no header here, so no ThemePicker to paint the tab icon (index.html has already put the saved theme on <html>)
  useEffect(() => paintFavicon(document.documentElement.dataset.theme ?? 'slate'), [])
  useEffect(() => {
    const before = document.title
    document.title = `${info.title} worksheet ${sheet}` // the file name when it is saved as a PDF
    return () => {
      document.title = before
    }
  }, [info, sheet])

  const items = fit?.pages.flat() ?? []
  // A1, A2, B1 …: letters go to the parts that made it onto the sheet
  const used = [...new Set(items.map((x) => x.part))]
  const label = new Map<string, string>()
  used.forEach((p, i) => items.filter((x) => x.part === p).forEach((x, n) => label.set(x.code, `${letter(i)}${n + 1}`)))
  // "The traps, explained": as many pages as the explanations need
  const whys: SheetItem[][] = []
  let room = 0
  for (const x of items.filter((y) => y.trap)) {
    const h = sizes?.map.get(`why:${x.code}`) ?? 1
    if (h > room) { whys.push([]); room = 8.7 }
    whys[whys.length - 1].push(x)
    room -= h
  }
  const lists = checklistPages(used.map((p, i) => ({ letter: letter(i), part: plan.parts[p], items: items.filter((x) => x.part === p) })), label)
  // the answer key: two columns a page
  const keys: SheetItem[][] = []
  let left = 0
  for (const x of keyAtEnd ? items : []) {
    const h = sizes?.map.get(`key:${x.code}`) ?? 0.5
    if (h > left) { keys.push([]); left = 8.6 }
    keys[keys.length - 1].push(x)
    left -= h
  }
  const keyPages = Array.from({ length: Math.ceil(keys.length / 2) }, (_, i) => keys.slice(2 * i, 2 * i + 2))
  const extras = ['checklist', ...(whys.length ? ['traps explained'] : []), ...(keys.length ? ['answers'] : [])]
  const total = (fit?.pages.length ?? 0) + lists.length + whys.length + keyPages.length
  const count = fit?.pages.length ?? 0
  const noList = plan.parts.filter((p) => !p.hasMethods).length
  const top = { title: info.title, sub: `${info.grade} · ${info.course}` }
  const foot = (n: number) => (
    <div className="ws-foot">
      <span>© {new Date().getFullYear()} Fabien’s Lab · fabienthich.ca/lab</span>
      <code>{code}</code>
      <span>Page {n} of {total}</span>
    </div>
  )
  const pill = 'cursor-pointer rounded-lg border border-line bg-panel px-3 py-2 font-semibold text-ink hover:border-accent hover:text-accent disabled:cursor-default disabled:opacity-40'

  return (
    <div>
      <div className="ws-bar sticky top-0 z-10 border-b border-line bg-page px-4 py-3">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-3">
          <Link to={`/practice/${info.slug}`} className="text-sm text-muted hover:text-ink">← {info.title} practice</Link>
          <span className="flex items-center gap-2 sm:ml-auto">
            <span className="text-sm font-semibold">Question pages:</span>
            <button className={pill} aria-label="One page fewer" disabled={!fit || (wanted ?? count) <= 1} onClick={() => change({ pages: (wanted ?? count) - 1 })}>−</button>
            <PagesInput key={wanted ?? count} value={wanted ?? count} onSet={(pages) => change({ pages })} />
            <button className={pill} aria-label="One page more" disabled={!fit || (wanted ?? count) >= MAX_PAGES} onClick={() => change({ pages: (wanted ?? count) + 1 })}>+</button>
          </span>
          <button className={pill} onClick={() => change({ sheet: newSheet() })}>↻ New questions</button>
          <button className="cursor-pointer rounded-lg bg-accent px-4 py-2 font-semibold text-accent-ink hover:opacity-90" onClick={() => window.print()}>🖨 Print or save as PDF</button>
        </div>
        {fit && (
          <p className="mx-auto mt-2 max-w-4xl text-sm text-muted">
            {items.length} question{items.length === 1 ? '' : 's'}, {total} page{total === 1 ? '' : 's'} in all{' '}
            (with the {extras.join(' and the ')}).{' '}
            {!fit.complete ? (
              <strong className="text-bad">These topics need {fit.min} question pages to cover everything, so some questions are left out.</strong>
            ) : count < (wanted ?? 0) ? (
              'That is every different question these topics have.'
            ) : noList < plan.parts.length ? (
              noList ? `Every listed method is covered. ${noList} of your topics don’t have a method list yet, so they get a mix of questions.` : 'Every method for these topics is covered.'
            ) : (
              'These topics don’t have a method list yet, so you get a mix of questions.'
            )}
          </p>
        )}
      </div>

      <div className="ws">
        <div ref={probe} className="ws-probe" aria-hidden="true">
          {all.map((x) => <Question key={x.code} item={x} label="A10" bare={keyAtEnd} />)}
          {keyAtEnd && all.map((x) => <KeyRow key={x.code} item={x} label="A10" />)}
          {plan.traps.map((x) => <Why key={x.code} item={x} label="A10" />)}
        </div>
        {fit?.pages.map((page, i) => (
          <section key={i} className="ws-sheet">
            <Head first={i === 0} {...top} />
            <div className="ws-main">
              {page.map((x) => {
                const first = items.find((y) => y.part === x.part) === x
                const h = sizes?.map.get(x.code) ?? 2
                return (
                  <div key={x.code} className="ws-slot" style={{ flex: `${h} 0 auto`, minHeight: `${h}in` }}>
                    {first && <h2>Part {letter(used.indexOf(x.part))}: {plan.parts[x.part].label}</h2>}
                    {first && x.trap && <p className="ws-intro">Each question has a trap that costs marks on tests. Look for it before you start.</p>}
                    <Question item={x} label={label.get(x.code)!} bare={keyAtEnd} />
                  </div>
                )
              })}
            </div>
            {foot(i + 1)}
          </section>
        ))}
        {lists.map((groups, i) => (
          <section key={`c${i}`} className="ws-sheet">
            <Head {...top} />
            <div className="ws-main">
              <h2>What this worksheet covers</h2>
              <p className="ws-intro">Tick a line when you can do it without help. If you can’t yet, redo that question. For the full solution, type its code on the {info.title} practice page at fabienthich.ca/lab.</p>
              <div className="ws-check">
                {groups.map((g) => (
                  <div key={g.title} className="ws-group">
                    <h3>{g.title}</h3>
                    {g.rows.map((r) => <div key={r.name} className="ws-row"><i /><b>{r.codes}</b><span>{r.name}</span></div>)}
                  </div>
                ))}
              </div>
            </div>
            {foot(count + i + 1)}
          </section>
        ))}
        {whys.map((page, i) => (
          <section key={`w${i}`} className="ws-sheet">
            <Head {...top} />
            <div className="ws-main">
              <h2>The traps, explained{i > 0 && ' (continued)'}</h2>
              {i === 0 && <p className="ws-intro">Try the test traps first, then check here.</p>}
              {page.map((x) => <Why key={x.code} item={x} label={label.get(x.code)!} />)}
            </div>
            {foot(count + lists.length + i + 1)}
          </section>
        ))}
        {keyPages.map((cols, i) => (
          <section key={`k${i}`} className="ws-sheet">
            <Head {...top} />
            <div className="ws-main">
              <h2>Answers{i > 0 && ' (continued)'}</h2>
              <div className="ws-keys">
                {cols.map((col, j) => <div key={j}>{col.map((x) => <KeyRow key={x.code} item={x} label={label.get(x.code)!} />)}</div>)}
              </div>
            </div>
            {foot(total - keyPages.length + i + 1)}
          </section>
        ))}
      </div>
    </div>
  )
}

/** the number of pages, typed: it applies on Enter or when the student leaves the box */
function PagesInput({ value, onSet }: { value: number; onSet: (n: number) => void }) {
  const [typed, setTyped] = useState(String(value))
  const apply = () => {
    const n = Math.min(MAX_PAGES, Math.max(1, Math.round(Number(typed))))
    if (typed.trim() === '' || !Number.isFinite(n) || n === value) setTyped(String(value))
    else onSet(n)
  }
  return (
    <input
      value={typed}
      onChange={(e) => setTyped(e.target.value.replace(/\D/g, '').slice(0, 3))}
      onFocus={(e) => e.target.select()}
      onBlur={apply}
      onKeyDown={(e) => e.key === 'Enter' && apply()}
      inputMode="numeric"
      aria-label={`Number of question pages, 1 to ${MAX_PAGES}`}
      className="w-14 rounded-lg border border-line bg-panel px-2 py-2 text-center text-lg font-bold text-ink"
    />
  )
}

/** one line of the answer key; a multiple-choice answer shows its letter and its words */
function KeyRow({ item, label }: { item: SheetItem; label: string }) {
  const [step] = askedSteps(item)
  return (
    <div className="ws-key" data-key={item.code}>
      <b>{label}.</b>
      <div><Answer item={item} />{needsChoices(item) && <>. <span className="math">{rootify(step.choices.find((c) => c.correct)!.content, true)}</span></>}</div>
    </div>
  )
}

function Why({ item, label }: { item: SheetItem; label: string }) {
  return (
    <div className="ws-why" data-why={item.code}>
      <b>{label}.</b>
      <div><strong><Answer item={item} /></strong><br />{rootify(item.problem.trap, true)}</div>
    </div>
  )
}

function Head({ first, title, sub }: { first?: boolean; title: string; sub: string }) {
  return first ? (
    <div className="ws-top">
      <div><h1>{title}</h1><p>{sub}</p></div>
      <div className="ws-fill"><span>Name<i style={{ width: '1.7in' }} /></span><span>Date<i style={{ width: '.85in' }} /></span></div>
    </div>
  ) : (
    <div className="ws-cont"><strong>{title}</strong><div className="ws-fill"><span>Name<i style={{ width: '1.7in' }} /></span></div></div>
  )
}

/** does the prompt itself say what to do? If not, the practice page's "Answer:" line is printed too */
const TELLS = /[?]|\b(find|solve|evaluate|write|simplify|factor|expand|describe|draw|name|convert|change|differentiate|state|classify|predict|prove|use|read|rearrange|divide|express)\b/i
/** the same, right after an equation: promptText leaves no space there ("tₙ₋₁ + 2Find its …") */
const TELLS_AFTER_EQ = /(Find|Solve|Write|State|Simplify|Evaluate|Differentiate)/

function Question({ item, label, bare }: { item: SheetItem; label: string; bare: boolean }) {
  const { problem, code } = item
  const asked = askedSteps(item)
  const choices = needsChoices(item) ? asked[0].choices : null
  const all = typeof asked[0].ask === 'string' && /all (the )?solutions/i.test(asked[0].ask) // "Solve …" already says it
  const showAsk = !choices && !all && !problem.proof && asked.length === 1 && !TELLS.test(promptText(problem)) && !TELLS_AFTER_EQ.test(promptText(problem))
  // a picture that is part of the question; hidden sketches ("draw it yourself first") stay off the page
  const pic = problem.visual && !problem.hint ? problem.visual(false) : null
  return (
    <div className="ws-q" data-code={code}>
      <div className="ws-text">
        <div className="ws-line">
          <b>{label}.</b>
          <div className="ws-prompt">
            {rootify(problem.prompt, true)}
            {showAsk && <> {rootify(stripStep(asked[0].ask), true)}</>}
            {asked.length > 1 && (
              <ol>{asked.map((s, i) => <li key={i}>{letter(i).toLowerCase()}) {rootify(stripStep(s.ask), true)}</li>)}</ol>
            )}
            {choices && (
              <div className="ws-choices">{choices.map((c, i) => <div key={c.key}><span>{letter(i)}.</span> <span className="math">{rootify(c.content, true)}</span></div>)}</div>
            )}
          </div>
          <code>{code}</code>
        </div>
        {!bare && <div className="ws-answer">{problem.proof ? 'Check your proof: enter the code online' : <>Answer: <Answer item={item} /></>}</div>}
      </div>
      {pic && <div className="ws-pic">{pic}</div>}
    </div>
  )
}

function Answer({ item }: { item: SheetItem }) {
  const asked = askedSteps(item)
  const right = asked.map((s) => s.choices.find((c) => c.correct)!)
  if (needsChoices(item)) return <>{letter(asked[0].choices.indexOf(right[0]))}</>
  return <>{right.map((c, i) => <span key={i} className="ws-one">{right.length > 1 && `${letter(i).toLowerCase()}) `}<span className="math">{rootify(c.content, true)}</span></span>)}</>
}

type Group = { title: string; rows: { codes: string; name: string }[] }
/** the checklist, split over as many pages as it needs */
function checklistPages(parts: { letter: string; part: SheetPart; items: SheetItem[] }[], label: Map<string, string>): Group[][] {
  const groups: Group[] = parts.map(({ letter: l, part, items }) => {
    const names = [...new Set(items.map((x) => x.method ?? x.kind.label))]
    return { title: `Part ${l}: ${part.label}`, rows: names.map((name) => ({ name, codes: items.filter((x) => (x.method ?? x.kind.label) === name).map((x) => label.get(x.code)).join(', ') })) }
  })
  const pages: Group[][] = []
  let left = 0
  for (const g of groups) {
    const size = 2 + g.rows.reduce((n, r) => n + Math.max(1, Math.ceil((r.codes.length + r.name.length) / 44)), 0)
    if (!pages.length || size > left) {
      pages.push([])
      left = 56 // lines in the two columns
    }
    pages[pages.length - 1].push(g)
    left -= size
  }
  return pages
}
