import { useEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { PracticeSet } from '../components/Practice'
import { Button, Step } from '../components/ui'
import { PRACTICE_SETS } from '../practice/sets'
import { TOOLBOX } from '../practice/toolbox'
import { PracticeHub } from './PracticeHub'

/** One practice set: the questions first, then the toolbox that proves every formula they use. */
export function PracticePage() {
  const { set } = useParams()
  const info = PRACTICE_SETS.find((s) => s.slug === set)
  if (!info) return <PracticeHub />
  const box = TOOLBOX[info.slug]
  return <PracticeView info={info} box={box} />
}

function PracticeView({ info, box }: { info: (typeof PRACTICE_SETS)[number]; box?: (typeof TOOLBOX)[string] }) {
  // an assignment link from the tutor: ?topics=quad,sub&goal=10 picks the topics and how many questions to finish
  const [params] = useSearchParams()
  const topics = (params.get('topics') ?? '').split(',').filter((id) => info.kinds.some((k) => k.id === id))
  const goal = Math.min(50, Math.max(0, Math.round(Number(params.get('goal')) || 0)))
  const assignment = topics.length ? { topics, goal: goal || 10 } : undefined
  // Full screen: the same practice (so no progress is lost) shown alone over the page, Reveal hidden.
  const [full, setFull] = useState(false)
  const [empty, setEmpty] = useState(false) // no topics ticked: there is no question to show full screen
  const shell = useRef<HTMLDivElement>(null)
  const open = () => {
    setFull(true)
    shell.current?.requestFullscreen?.().catch(() => {}) // a real full screen where the browser allows it (great on a projector)
  }
  const close = () => {
    setFull(false)
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
  }
  useEffect(() => {
    if (!full) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    const onFs = () => !document.fullscreenElement && setFull(false) // Esc out of browser full screen closes the popup too
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    document.addEventListener('fullscreenchange', onFs)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('fullscreenchange', onFs)
    }
  }, [full])
  return (
    <article>
      <header className="mt-2 mb-7">
        <Link to="/practice" className="text-sm text-muted hover:text-ink">← All practice</Link>
        <span className="mt-3 mb-3 block w-fit rounded-full bg-accent/15 px-3 py-1 text-xs font-bold tracking-wider text-accent uppercase">
          {info.grade} · {info.course} · unlimited practice
        </span>
        <h1 className="mb-2 text-3xl font-bold tracking-tight sm:text-4xl">{info.title}</h1>
        <p className="max-w-2xl text-lg text-muted">{info.blurb}</p>
        {info.learn.length > 0 && (
          <p className="mt-2 text-sm text-muted">
            Learn it first:{' '}
            {info.learn.map((l, i) => (
              <span key={l.slug}>
                {i > 0 && ', '}
                <Link to={`/${l.slug}`} className="text-accent underline">{l.title}</Link>
              </span>
            ))}
          </p>
        )}
      </header>
      <Step kind="play" title="Practice">
        <div className="-mt-12 mb-2 flex justify-end">
          <Button variant="secondary" onClick={open} disabled={empty}>
            ⛶ Full screen
          </Button>
        </div>
        <div
          ref={shell}
          role={full ? 'dialog' : undefined}
          aria-modal={full || undefined}
          aria-label={full ? `${info.title} practice` : undefined}
          className={full ? 'anim-page fixed inset-0 z-50 overflow-y-auto bg-page px-4 py-5 sm:px-10 sm:py-8' : ''}
        >
          {full && (
            <div className="mx-auto mb-5 flex max-w-5xl items-center gap-3">
              <span className="font-semibold text-muted">{info.title}</span>
              <span className="ml-auto text-xs text-muted">Esc to close</span>
              <Button variant="secondary" onClick={close}>
                ✕ Close
              </Button>
            </div>
          )}
          <div className={full ? 'mx-auto max-w-5xl text-lg' : ''}>
            <PracticeSet key={`${info.slug}?${params.toString()}`} slug={info.slug} kinds={info.kinds} minimal={full} assignment={assignment} rounds={info.grade.includes('Science')} onEmpty={setEmpty} />
          </div>
        </div>
      </Step>
      {box && (
        <div id="toolbox" className="scroll-mt-20">
          <Step kind="reveal" title={box.title}>
            {box.body}
          </Step>
        </div>
      )}
    </article>
  )
}
