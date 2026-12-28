import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import { LEVELS, SUBJECTS, topicsAt } from '../topics'
import { THUMBS } from './thumbs'

export function Home() {
  return (
    <>
      <section className="py-10 text-center sm:py-14">
        <h1 className="mb-4 text-4xl font-extrabold tracking-tight sm:text-5xl">
          See <em className="text-accent">why</em> it works.
        </h1>
        <p className="mx-auto max-w-xl text-lg text-muted">
          Math and science you can touch. Drag, slide and play with every idea. Each formula appears from a picture you can touch, so you never have
          to memorize it blindly.
        </p>
        <div className="mt-6 flex justify-center gap-4 text-sm">
          <span className="text-side-a">● first quantity</span>
          <span className="text-side-b">● second quantity</span>
          <span className="text-side-c">● result</span>
        </div>
        <Link to="/practice" className="mt-7 inline-block rounded-full border border-accent/60 bg-accent/10 px-5 py-2 text-sm font-semibold text-accent no-underline hover:bg-accent/20">
          Unlimited math practice for Grades 9 to 12 →
        </Link>
      </section>
      {SUBJECTS.map((sub, k) => (
        <div key={sub.id} id={sub.id} data-subject={sub.id} className="mb-6">
          <h2 data-reveal data-fade-anchor={k === 0 ? '' : undefined} className="mb-6 border-b border-line pb-2 text-3xl font-extrabold tracking-tight">{sub.label}</h2>
          {LEVELS.filter((l) => l.subject === sub.id && topicsAt(l.id).length > 0).map((l) => (
            <section key={l.id} id={`level-${l.id}`} className="mb-12">
              <h3 data-reveal className="mb-1 text-xl font-semibold">{l.label}</h3>
              <p className="mb-4 text-sm text-muted">{l.course}</p>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-4">
                {topicsAt(l.id).map((t, i) => (
                  <Link
                    key={t.slug}
                    to={`/${t.slug}`}
                    data-reveal
                    style={{ '--reveal-delay': `${(i % 4) * 0.07}s` } as CSSProperties}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-panel hover:border-accent hover:shadow-xl hover:shadow-black/40 [&.revealed]:hover:-translate-y-1.5"
                  >
                    <div className="grid h-32 place-items-center overflow-hidden bg-panel-2 [&>svg]:h-24 [&>svg]:w-auto [&>svg]:transition-transform [&>svg]:duration-300 group-hover:[&>svg]:scale-110">{THUMBS[t.slug]}</div>
                    <div className="p-4">
                      <span className="text-[0.7rem] font-bold tracking-wider text-accent uppercase">{t.tag}</span>
                      <h3 className="mt-0.5 mb-1 font-semibold">{t.title}</h3>
                      <p className="text-sm text-muted">{t.blurb}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      ))}

      <p className="text-center text-sm text-muted">More Grade 12 math and more science are on the way.</p>
    </>
  )
}
