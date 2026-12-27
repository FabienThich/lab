import { use, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { rootify } from '../components/ui'
import { FirstVersion } from '../components/firstVersion'
import { Answer, QuestionText } from '../components/SheetQuestion'
import { paintFavicon } from '../lib/favicon'
import { PRACTICE_SETS } from '../practice/sets'
import { sheetCode, sheetPath } from '../practice/sheetCode'
import { answerAtEnd, askedSteps, drillOf, fitSheet, groupByUnit, letter, needsChoices, oldWorkSpace, planSheet, rowHeight, saysIt, sayHeight, workSpace, type SheetItem, type SheetPart, type SheetRow } from '../practice/worksheet'
import './worksheet.css'

const newSheet = () => 10000 + Math.floor(Math.random() * 90000)
const MANY_SHEETS = 150 // there is no limit, but past this the browser needs a while: check it isn't a typing mistake
const PX = 96 // CSS pixels in an inch
type Form = SheetRow['form']
const sizeKey = (x: SheetItem, form?: string) => (form ? `${x.code}:${form}` : x.code)
/** half or full width, for a question that can stand under a shared instruction */
const formOf = (x: SheetItem): Form => (drillOf(x)?.half ? 'half' : 'wide')
const STRETCH = 1.15 // how much a page may spread its questions out; what is left stays blank at the bottom

/**
 * A printable worksheet: #/worksheet/<set>?topics=id,id&pages=N&sheet=12345. The same address always gives the same sheet.
 * With &view=solutions the same pages come filled in with the full solutions (what a typed worksheet code opens).
 */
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
  // science sheets keep every answer on the last page; math sheets only those with no work to show (answerAtEnd)
  const keyAtEnd = /Science|Physics/.test(info.grade)
  /** listed on the answer page; a trap's answer is already in "The traps, explained" */
  const inKey = (x: SheetItem) => keyAtEnd || (answerAtEnd(x) && !x.trap)
  const [fallback] = useState(newSheet)
  const sheet = Math.round(Number(params.get('sheet'))) || fallback
  const asked = Math.round(Number(params.get('pages'))) || 0
  const wanted = asked > 0 ? asked : undefined
  const exact = (wanted && Math.round(Number(params.get('count')))) || undefined // from a typed code
  const old = !!wanted && !exact && params.get('old') === '1'
  // a new sheet covers everything twice; its code then names its pages and questions, like a sheet with a chosen length
  const twice = !wanted && params.get('once') !== '1'
  // drill questions in two columns under one instruction, except on sheets printed before that
  const grid = !old && params.get('once') !== '1' && params.get('cols') !== '1'
  const solutions = params.get('view') === 'solutions'
  const change = (next: { pages?: number; sheet?: number }) => {
    const p = new URLSearchParams(params)
    p.set('sheet', String(next.sheet ?? sheet))
    if (next.pages) p.set('pages', String(next.pages))
    p.delete('count')
    p.delete('old')
    p.delete('once')
    p.delete('cols')
    setParams(p, { replace: true })
  }

  const plan = useMemo(() => {
    const p = old
      ? planSheet(info.kinds, picked, sheet, (wanted ?? 0) * 7)
      : planSheet(info.kinds, picked, sheet, exact ?? (twice ? Infinity : (wanted ?? 0) * 24), { room: exact || twice ? Infinity : ((wanted ?? 0) + 1) * 9.3, rounds: twice ? 1 : Infinity })
    return old ? p : groupByUnit(p)
  }, [info, picked, sheet, wanted, exact, old, twice])
  const all = useMemo(() => [...plan.base, ...plan.traps, ...plan.extra], [plan])

  // measure every question once, off screen, so the pages are filled by real heights
  const probe = useRef<HTMLDivElement>(null)
  const [sizes, setSizes] = useState<{ of: SheetItem[]; map: Map<string, number>; low: Map<string, number> } | null>(null)
  useLayoutEffect(() => {
    const map = new Map<string, number>()
    const itemOf = new Map(all.map((x) => [x.code, x]))
    const low = new Map<string, number>() // answers that go under the question, and how tall they are
    probe.current?.querySelectorAll<HTMLElement>(':scope > [data-code]').forEach((el) => {
      const pic = el.querySelector<HTMLElement>('.ws-pic')
      const text = el.querySelector<HTMLElement>('.ws-text')!
      const item = itemOf.get(el.dataset.code!)!
      // an answer that hangs below the question's words stands at the right, beside the student's work: it takes no extra space
      let height = text.offsetHeight
      const answer = old ? null : el.querySelector('.ws-prompt > .ws-answer')
      const under = answer ? answerPushes(answer.parentElement!, answer) : 0
      if (under) low.set(sizeKey(item, el.dataset.form), under)
      if (under) height = text.offsetHeight
      else if (answer) {
        const words = document.createRange()
        words.setStartAfter(answer)
        words.setEndAfter(answer.parentElement!.lastChild!)
        height = Math.min(height, words.getBoundingClientRect().bottom - text.getBoundingClientRect().top + 3)
      }
      map.set(sizeKey(item, el.dataset.form), height / PX + Math.max((old ? oldWorkSpace : workSpace)(item), pic ? pic.offsetHeight / PX + 0.1 : 0) + 0.12)
    })
    probe.current?.querySelectorAll<HTMLElement>('[data-why]').forEach((el) => map.set(`why:${el.dataset.why}`, el.offsetHeight / PX))
    probe.current?.querySelectorAll<HTMLElement>('[data-key]').forEach((el) => map.set(`key:${el.dataset.key}`, el.offsetHeight / PX))
    // oxlint-disable-next-line react/set-state-in-effect -- the heights are only known once the questions are drawn
    setSizes({ of: all, map, low })
  }, [all, old])
  const cost = useMemo(() => ({
    of: (x: SheetItem, form?: Form) => sizes?.map.get(sizeKey(x, form)) ?? 2,
    heading: (x: SheetItem) => (x.trap ? 0.62 : 0.4),
  }), [sizes])
  const fit = useMemo(() => {
    if (!sizes || sizes.of !== all) return null
    return fitSheet(plan, cost, wanted, { exact: twice ? all.length : exact, old, grid })
  }, [plan, all, sizes, cost, wanted, exact, old, twice, grid])

  // no header here, so no ThemePicker to paint the tab icon (index.html has already put the saved theme on <html>)
  useEffect(() => paintFavicon(document.documentElement.dataset.theme ?? 'slate'), [])
  useEffect(() => {
    const before = document.title
    document.title = `${info.title} ${solutions ? 'solutions' : 'worksheet'} ${sheet}` // the file name when it is saved as a PDF
    return () => {
      document.title = before
    }
  }, [info, sheet, solutions])
  // braces on purpose: newer browsers return a promise from scrollTo, and an effect must not return one
  useEffect(() => { window.scrollTo(0, 0) }, [])
  // Solutions / Hide solutions: the question at the top of the screen stays where it is (on a phone the two versions differ in height)
  const spot = useRef<{ code: string; top: number } | null>(null)
  const topOf = (el: Element) => el.getBoundingClientRect().top
  const keepSpot = () => {
    const el = [...document.querySelectorAll<HTMLElement>('.ws-sheet [data-code]')].find((q) => q.getBoundingClientRect().bottom > 130)
    spot.current = el && window.scrollY > 0 ? { code: el.dataset.code!, top: topOf(el) } : null
  }
  useLayoutEffect(() => {
    if (!fit) return // the questions are still being measured
    const el = spot.current && document.querySelector(`.ws-sheet [data-code="${spot.current.code}"]`)
    if (el) window.scrollBy({ top: topOf(el) - spot.current!.top, behavior: 'instant' })
    spot.current = null
  }, [solutions, fit])

  const items = fit?.pages.flat().flatMap((row) => row.items) ?? []
  const ref = { slug: info.slug, topics: picked, pages: wanted ?? (twice ? Math.max(1, fit?.pages.length ?? 1) : 0), sheet, ...((wanted || twice) && !old && { count: items.length }), ...(grid && { grid }) }
  const code = sheetCode(ref)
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
  for (const x of items.filter(inKey)) {
    const h = sizes?.map.get(`key:${x.code}`) ?? 0.5
    if (h > left) { keys.push([]); left = keyAtEnd ? 8.6 : 8.2 }
    keys[keys.length - 1].push(x)
    left -= h
  }
  const keyPages = Array.from({ length: Math.ceil(keys.length / 2) }, (_, i) => keys.slice(2 * i, 2 * i + 2))
  const extras = ['checklist', ...(whys.length ? ['traps explained'] : []), ...(keys.length ? ['answers'] : [])]
  const total = (fit?.pages.length ?? 0) + lists.length + whys.length + keyPages.length
  const count = fit?.pages.length ?? 0
  /** a topic with a fixed list of facts has no different questions left for the pages asked for */
  const usedUp = !!fit?.complete && !exact && count < (wanted ?? 0)
  // the box counts sheets of paper printed on both sides
  const shown = Math.ceil((exact || usedUp ? count : (wanted ?? count)) / 2) // a typed code can take fewer pages than were asked for when it was made
  const noList = plan.parts.filter((p) => !p.hasMethods).length
  const firsts = new Set(used.map((p) => items.find((x) => x.part === p)))
  const isFirst = (x: SheetItem) => firsts.has(x)
  /** what stands above a row's questions: the heading of its part, and an instruction they share */
  const above = (page: SheetRow[], n: number) => (isFirst(page[n].items[0]) ? cost.heading(page[n].items[0]) : 0) + (saysIt(page[n], page[n - 1]) ? sayHeight(page[n].drill!) : 0)
  /** a row's share of its page, in inches: what is above it, its text and its writing space (never its solution, so nothing moves) */
  const slot = (page: SheetRow[], n: number) => rowHeight(page[n], cost) + above(page, n)
  /** how far a page spreads its rows; codes from the first version still fill the whole page, as they did on paper */
  const spread = (page: SheetRow[], i: number) => {
    const spare = Math.max(1, (i ? 9.3 : 8.95) / page.reduce((sum, _, n) => sum + slot(page, n), 0))
    return old ? spare : Math.min(STRETCH, spare)
  }
  // filled in: write each solution as large as its question's space on the page allows
  const [fits, setFits] = useState(new Map<string, Fit>())
  useLayoutEffect(() => {
    if (!solutions || !fit) return
    const chosen = new Map<string, Fit>()
    let left = fit.pages.flatMap((page, i) => {
      const spare = spread(page, i)
      return page.flatMap((row, n) => {
        const els = row.items.map((x) => probe.current?.querySelector<HTMLElement>(`[data-solved="${sizeKey(x, row.form)}"]`))
        // lining up the question numbers of a pair pushes one side down when the other has a stacked fraction
        const tops = els.map((el) => (el ? topOf(el.querySelector('.ws-line > b')!) - topOf(el) : 0))
        return row.items.map((x, k) => ({
          code: x.code, half: row.form === 'half', el: els[k],
          room: slot(page, n) * spare - above(page, n) - (Math.max(...tops) - tops[k]) / PX,
        }))
      })
    })
    for (const f of FITS) {
      for (const { el } of left) {
        el?.style.setProperty('--fit', String(f.size))
        el?.style.setProperty('--cols', String(f.cols))
      }
      const small = left.filter(({ el, room, half }) => !(half && f.cols > 1) && (el?.offsetHeight ?? 0) / PX <= room)
      small.forEach(({ code }) => chosen.set(code, f))
      left = left.filter((x) => !small.includes(x))
    }
    left.forEach(({ code }) => chosen.set(code, FITS[FITS.length - 1]))
    // oxlint-disable-next-line react/set-state-in-effect -- the heights are only known once the solutions are drawn
    setFits(chosen)
    // oxlint-disable-next-line react/exhaustive-deps -- slot and heading only depend on fit
  }, [fit, solutions])
  /** a shorter sheet that still asks something from every type */
  const typeOf = (x: SheetItem) => x.order ?? x.part
  const everyType = new Set(items.filter((x) => !x.trap).map(typeOf)).size >= new Set(plan.base.map(typeOf)).size
  const top = { title: info.title, sub: `${info.grade} · ${info.course}` }
  const foot = (n: number) => (
    <div className="ws-foot">
      <span>© {new Date().getFullYear()} Fabien’s Lab{solutions && ' · Solutions'}</span>
      <code>{code}</code>
      <span>Page {n} of {total}</span>
    </div>
  )
  const step = 'w-8 cursor-pointer text-lg hover:bg-accent/10 hover:text-accent disabled:cursor-default disabled:opacity-40'
  const pill = 'cursor-pointer rounded-lg border border-line bg-panel px-3 py-2 font-semibold text-ink hover:border-accent hover:text-accent disabled:cursor-default disabled:opacity-40'

  const drilled = grid ? all.filter((x) => drillOf(x)) : []
  const measure = (
    <div ref={probe} className="ws-probe" aria-hidden="true">
      {all.map((x) => <Question key={x.code} low={sizes?.low.get(x.code)} item={x} label="A10" bare={keyAtEnd} measure={old} />)}
      {drilled.map((x) => <Question key={`d${x.code}`} form={formOf(x)} low={sizes?.low.get(sizeKey(x, formOf(x)))} item={x} label="A10" bare={keyAtEnd} />)}
      {all.filter(inKey).map((x) => <KeyRow key={x.code} item={x} label="A10" />)}
      {plan.traps.map((x) => <Why key={x.code} item={x} label="A10" />)}
      {solutions && fit?.pages.flat().flatMap(({ items: on, form }) => on.map((x) => <Solved key={x.code} form={form} low={sizes?.low.get(sizeKey(x, form))} item={x} label="A10" bare={keyAtEnd} measure={old} />))}
    </div>
  )

  return (
    <FirstVersion value={old}>
      <div className="ws-bar top-0 z-10 sm:sticky border-b border-line bg-page px-4 py-3">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-3">
          <Link to={`/practice/${info.slug}`} className="text-sm text-muted hover:text-ink">← Back to practice</Link>
          {/* one joined box, as tall as the buttons beside it: − 5 + */}
          <span title="Double-sided sheets of questions" className="flex h-10.5 items-stretch overflow-hidden rounded-lg border border-line bg-panel font-semibold text-ink focus-within:border-accent sm:ml-auto">
            <button className={step} aria-label="One sheet fewer" disabled={!fit || shown <= 1} onClick={() => change({ pages: 2 * (shown - 1) })}>−</button>
            <PagesInput key={shown} value={shown} onSet={(sheets) => change({ pages: 2 * sheets })} />
            <button className={step} aria-label="One sheet more" disabled={!fit || usedUp} onClick={() => change({ pages: 2 * (shown + 1) })}>+</button>
          </span>
          {fit && <Link className={`${pill} min-w-36 text-center no-underline`} to={sheetPath(ref, !solutions)} onClick={keepSpot}>{solutions ? 'Hide solutions' : 'Solutions'}</Link>}
          <button className={pill} onClick={() => change({ sheet: newSheet() })}>↻ New questions</button>
          <button className="cursor-pointer rounded-lg bg-accent px-4 py-2 font-semibold text-accent-ink hover:opacity-90" onClick={() => window.print()}>🖨 Print</button>
        </div>
        {fit && (
          <p className="mx-auto mt-2 max-w-4xl text-sm text-muted">
            {items.length} question{items.length === 1 ? '' : 's'}. Prints on {Math.ceil(total / 2)} double-sided sheet{total <= 2 ? '' : 's'}{' '}
            ({total} page{total === 1 ? '' : 's'}, with the {extras.join(' and the ')}).{' '}
            {!fit.complete && everyType ? (
              `One or more questions from every topic. For every method${plan.traps.length ? ' and the test traps' : ''}, choose ${Math.ceil(fit.min / 2)} sheets.`
            ) : !fit.complete ? (
              <strong className="text-bad">These topics need {Math.ceil(fit.min / 2)} sheets of questions to cover everything, so some questions are left out.</strong>
            ) : usedUp ? (
              'That is every different question these topics have, so the worksheet stops here.'
            ) : noList < plan.parts.length ? (
              noList ? `Every listed method is covered. ${noList} of your topics don’t have a method list yet, so they get a mix of questions.` : 'Every method for these topics is covered.'
            ) : (
              'These topics don’t have a method list yet, so you get a mix of questions.'
            )}
          </p>
        )}
      </div>

      <div className={`ws ${solutions ? 'ws-filled' : ''} ${old ? 'ws-old' : ''}`}>
        {measure}
        {fit?.pages.map((page, i) => (
          <section key={i} className="ws-sheet">
            <Head first={i === 0} {...top} />
            <div className="ws-main">
              {page.map((row, n) => {
                const x = row.items[0]
                const first = isFirst(x)
                const h = slot(page, n) * spread(page, i)
                return (
                  <div key={x.code} className="ws-slot" style={{ flex: `0 0 ${h}in`, minHeight: `${h}in` }}>
                    {first && <h2>Part {letter(used.indexOf(x.part))}: {plan.parts[x.part].label}</h2>}
                    {first && x.trap && <p className="ws-intro">Each question has a trap that costs marks on tests. Look for it before you start.</p>}
                    {saysIt(row, page[n - 1]) && <p className="ws-say">{rootify(row.drill!.say, true)}</p>}
                    <div className={row.form === 'half' ? 'ws-pair' : undefined}>
                      {row.items.map((y) => {
                        const same = { form: row.form, low: sizes?.low.get(sizeKey(y, row.form)), item: y, label: label.get(y.code)!, bare: keyAtEnd }
                        return solutions ? <Solved key={y.code} {...same} measure={old} fit={fits.get(y.code)} /> : <Question key={y.code} {...same} />
                      })}
                    </div>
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
              <p className="ws-intro">Tick a line when you can do it without help. If you can’t yet, redo that question. For full solutions, open Practice at fabienthich.ca/lab and type the code from the bottom of this page.</p>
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
              {!keyAtEnd && i === 0 && <p className="ws-intro">For questions with no work to show. The other answers are under their questions{whys.length > 0 && ' or with the traps, explained'}.</p>}
              <div className="ws-keys">
                {cols.map((col, j) => <div key={j}>{col.map((x) => <KeyRow key={x.code} item={x} label={label.get(x.code)!} />)}</div>)}
              </div>
            </div>
            {foot(total - keyPages.length + i + 1)}
          </section>
        ))}
      </div>
    </FirstVersion>
  )
}

/** the number of sheets, typed: it applies on Enter or when the student leaves the box */
function PagesInput({ value, onSet }: { value: number; onSet: (n: number) => void }) {
  const [typed, setTyped] = useState(String(value))
  const apply = () => {
    const n = Math.max(1, Math.round(Number(typed)))
    if (typed.trim() === '' || !Number.isFinite(n) || n === value || (n > MANY_SHEETS && !window.confirm(`Make ${n} double-sided sheets of questions? A worksheet this long can take a minute or more to appear.`))) setTyped(String(value))
    else onSet(n)
  }
  return (
    <input
      value={typed}
      onChange={(e) => setTyped(e.target.value.replace(/\D/g, '').slice(0, 4))}
      onFocus={(e) => e.target.select()}
      onBlur={apply}
      onKeyDown={(e) => e.key === 'Enter' && apply()}
      inputMode="numeric"
      aria-label="Number of double-sided sheets of questions"
      style={{ width: `${Math.max(2, typed.length) * 0.66 + 0.2}em` }}
      className="bg-transparent text-center font-bold text-ink outline-none"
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

/**
 * Does the answer at the right get in the question's way: does the question take more lines beside it than on its own, or
 * does its first equation drop below the answer? Then the answer goes under the question instead (`ws-low`, left on the element so it can be measured that way). Gives the answer's height when it goes under, or 0.
 */
function answerPushes(prompt: HTMLElement, answer: Element) {
  const words = document.createRange()
  words.setStartAfter(answer)
  words.setEndAfter(prompt.lastChild!)
  const tops = () => [words.getClientRects()[0], prompt.querySelector(':scope > .math, :scope > :not(.ws-answer) .math')?.getBoundingClientRect()].map((r) => (r ? r.top : 0))
  prompt.classList.remove('ws-low')
  const under = answer.getBoundingClientRect().bottom - 4
  const beside = tops()
  const end = words.getBoundingClientRect().bottom
  prompt.classList.add('ws-low')
  const alone = tops()
  const pushed = end - words.getBoundingClientRect().bottom > 8 || beside.some((top, i) => top >= under && top - alone[i] > 8)
  prompt.classList.toggle('ws-low', pushed)
  if (!pushed) return 0
  const tall = answer.getBoundingClientRect().height
  prompt.style.setProperty('--answer', `${tall}px`)
  return tall
}

/** `measure`: codes from the first version choose questions by height, so theirs still counts an answer that is now at the end */
function Question({ item, form, label, bare, solved = false, measure = false, low = 0, children }: { item: SheetItem; form?: Form; label: string; bare: boolean; solved?: boolean; measure?: boolean; low?: number; children?: ReactNode }) {
  const { problem, code } = item
  // a picture that is part of the question; hidden sketches ("draw it yourself first") stay off the page
  const old = use(FirstVersion)
  // (expgraph's picture is an empty grid until the question is solved on screen)
  const draw = old ? problem.visual : (problem.paper ?? problem.visual)
  const pic = draw && !problem.hint && (old || item.kind.id !== 'expgraph') ? draw(solved) : null
  // at the right, on the row under the question's first line (where a first equation goes)
  const answer = !bare && (old || !problem.proof) && (measure || !answerAtEnd(item)) && <div className="ws-answer">{problem.proof ? (solved ? '\u00a0' : 'Check your proof: enter the code online') : <>{form !== 'half' && 'Answer: '}<Answer item={item} brief={!old} /></>}</div>
  return (
    <div className={form === 'half' ? 'ws-q ws-half' : 'ws-q'} data-code={code} data-form={form}>
      <div className="ws-text">
        <div className="ws-line">
          <b>{label}.</b>
          <div className={low ? 'ws-prompt ws-low' : 'ws-prompt'} style={low ? ({ '--answer': `${low}px` } as CSSProperties) : undefined}>
            {!old && form !== 'half' && <><code>{code}</code>{answer}</>}
            <QuestionText item={item} solved={solved} drill={!!form} />
            {form === 'half' && <div className="ws-side"><code>{code}</code>{answer}</div>}
          </div>
          {old && <code>{code}</code>}
        </div>
        {old && answer}
      </div>
      {pic && <div className="ws-pic">{pic}</div>}
      {children}
    </div>
  )
}

/** how a solution is written: its size, and in one or two columns */
type Fit = { size: number; cols: number }
/** tried in this order until the solution fits the empty space under its question */
const FITS: Fit[] = [1, 0.92, 0.85, 0.78, 0.72, 0.66, 0.6, 0.54].flatMap((size) => [{ size, cols: 1 }, { size, cols: 2 }])
const fitStyle = ({ size, cols }: Fit) => ({ '--fit': size, '--cols': cols }) as CSSProperties

/** a question exactly as on the blank sheet, with its worked solution written into the empty space under it */
function Solved({ item, form, label, bare, measure, low = 0, fit = FITS[0] }: { item: SheetItem; form?: Form; label: string; bare: boolean; measure: boolean; low?: number; fit?: Fit }) {
  const { problem } = item
  return (
    <div data-solved={sizeKey(item, form)} style={fitStyle(fit)}>
      <Question item={item} form={form} label={label} bare={bare} measure={measure} low={low} solved>
        {/* a sketch the student had to draw */}
        {problem.visual && problem.hint && <div className="ws-pic ws-sketch">{problem.visual(true)}</div>}
        <ol className="ws-work">
          {problem.solution.map((l, i) => (
            <li key={i}>
              <div className="math">{rootify(l.math, true)}</div>
              {l.note && <div className="ws-note">{rootify(l.note, true)}</div>}
            </li>
          ))}
          {bare && !needsChoices(item) && !problem.proof && <li><b>Answer: <Answer item={item} /></b></li>}
        </ol>
      </Question>
    </div>
  )
}

type Group = { title: string; rows: { codes: string; name: string }[] }
/** the checklist, split over as many pages as it needs */
function checklistPages(parts: { letter: string; part: SheetPart; items: SheetItem[] }[], label: Map<string, string>): Group[][] {
  const groups: Group[] = parts.flatMap(({ letter: l, part, items }) => {
    const names = [...new Set(items.map((x) => x.method ?? x.kind.label))]
    const rows = names.map((name) => ({ name, codes: items.filter((x) => (x.method ?? x.kind.label) === name).map((x) => label.get(x.code)).join(', ') }))
    // a unit with many types goes in blocks that fit in a column
    return Array.from({ length: Math.ceil(rows.length / 20) }, (_, i) => ({ title: `Part ${l}: ${part.label}${i ? ' (continued)' : ''}`, rows: rows.slice(20 * i, 20 * i + 20) }))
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
