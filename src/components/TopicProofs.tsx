import { useEffect, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import { tx } from '../practice/kit'
import { proofsOn } from '../proofs'
import { Pic } from '../proofs/pics'
import { prose } from '../proofs/prose'
import type { Proof, ProofStep } from '../proofs/types'
import { Button, rootify } from './ui'

const show = (s: string) => rootify(tx(s), true)

const say = (s: string) => rootify(tx(prose(s)), true)

function Step({ step: [words, ...math], n }: { step: ProofStep; n?: number }) {
  return (
    <li className="anim-rise flex gap-3">
      {n && <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-accent/15 text-xs font-bold text-accent">{n}</span>}
      <div className="min-w-0 flex-1">
        <p className="leading-relaxed text-ink">{say(words)}</p>
        {math.length > 0 && (
          <div className="math mt-2 space-y-2 border-l-2 border-side-c/50 pl-4 text-xl">
            {math.map((m) => <div key={m} className="overflow-x-auto py-0.5 pr-1">{show(m)}</div>)}
          </div>
        )}
      </div>
    </li>
  )
}

/** The proof one step at a time. The example and the note wait until the proof is finished. */
function Steps({ proof }: { proof: Proof }) {
  const [shown, setShown] = useState(1)
  const all = proof.steps.length, done = shown >= all
  return (
    <div className="min-w-0">
      <ol className="space-y-5">{proof.steps.slice(0, shown).map((s, i) => <Step key={i} step={s} n={i + 1} />)}</ol>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        {done ? <Button variant="secondary" onClick={() => setShown(1)}>Start over</Button> : (
          <>
            <Button variant="secondary" onClick={() => setShown(shown + 1)}>Next step →</Button>
            <Button variant="secondary" onClick={() => setShown(all)}>Show all</Button>
          </>
        )}
        <span className="ml-1 text-sm text-muted">Step {shown} of {all}</span>
      </div>
      {done && (
        <div className="anim-rise mt-6 rounded-xl border border-line bg-panel p-4">
          <h5 className="mb-2 font-semibold">Try it with numbers</h5>
          <ul className="space-y-3">{proof.example.map((s, i) => <Step key={i} step={s} />)}</ul>
        </div>
      )}
      {done && proof.note && <div className="mt-4 px-1"><h5 className="font-semibold">Good to know</h5><p className="mt-1 leading-relaxed text-muted">{say(proof.note)}</p></div>}
    </div>
  )
}

function ProofCard({ proof, startOpen }: { proof: Proof; startOpen: boolean }) {
  const [open, setOpen] = useState(startOpen)
  return (
    <section id={`proof-${proof.id}`} className={`scroll-mt-24 rounded-xl border bg-panel-2 ${open ? 'border-accent/60' : 'border-line'}`}>
      <h4>
        <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full cursor-pointer flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl p-4 text-left hover:bg-accent/5">
          <span className="min-w-0 flex-1 basis-52 font-semibold">{proof.name}</span>
          <span className="math flex max-w-full min-w-0 flex-col gap-1.5 overflow-x-auto pr-1 text-lg text-side-c">
            {proof.formula.map((f) => <span key={f}>{show(f)}</span>)}
          </span>
          <span className="ml-auto text-sm font-semibold text-accent">{open ? 'Close' : 'Prove it'}</span>
        </button>
      </h4>
      {open && (
        <div className="anim-rise border-t border-line p-4 sm:p-5">
          {proof.where && <p className="mb-3 text-muted">{say(proof.where)}</p>}
          <p className="mb-5 max-w-3xl text-lg leading-relaxed"><strong>The idea.</strong> {say(proof.idea)}</p>
          <div className={proof.pic ? 'grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]' : 'max-w-3xl'}>
            {proof.pic && <div className="grid place-items-center rounded-xl border border-line bg-panel p-2 md:sticky md:top-24"><Pic id={proof.pic} /></div>}
            <Steps proof={proof} />
          </div>
        </div>
      )}
    </section>
  )
}

/** The written proofs that go with a topic page, folded into one line. /slope?proof=midpoint opens that one; ?proof=main goes to the page's Reveal. */
export default function TopicProofs({ slug }: { slug: string }) {
  const [params] = useSearchParams()
  const { key } = useLocation() // searching for the same proof again opens it again
  return <Folded key={key} proofs={proofsOn(slug)} id={params.get('proof')} />
}

function Folded({ proofs, id }: { proofs: Proof[]; id: string | null }) {
  const asked = proofs.some((p) => p.id === id)
  const [open, setOpen] = useState(asked)
  useEffect(() => {
    if (!asked && id !== 'main') return
    // after the site's own "start at the top" for a new page
    const t = setTimeout(() => (id === 'main' ? document.querySelector('[data-step="reveal"]') : document.getElementById(`proof-${id}`))?.scrollIntoView({ block: 'start' }), 60)
    return () => clearTimeout(t)
  }, [asked, id])
  if (!proofs.length) return null
  return (
    <section className="mb-6 rounded-2xl border border-line bg-panel">
      <h2>
        <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full cursor-pointer items-center gap-4 rounded-2xl p-5 text-left hover:bg-accent/5 sm:px-6">
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-bold">{proofs.length === 1 ? 'One more proof' : `${proofs.length} more proofs`}</span>
            <span className="block text-sm text-muted">{proofs.map((p) => p.name).join(' · ')}</span>
          </span>
          <span aria-hidden="true" className={`text-xs text-muted transition ${open ? 'rotate-180' : ''}`}>▼</span>
        </button>
      </h2>
      {open && <div className="anim-rise space-y-3 px-3 pb-4 sm:px-6 sm:pb-6">{proofs.map((p) => <ProofCard key={p.id} proof={p} startOpen={p.id === id || proofs.length === 1} />)}</div>}
    </section>
  )
}
