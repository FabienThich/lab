import { lazy, Suspense, type ReactNode } from 'react'
import { Link } from 'react-router'
import { PRACTICE_FOR } from '../practiceLinks'
import { TOPICS, levelInfo, topicsAt } from '../topics'
import { rootify } from './ui'

/** the written proofs are only words and drawings below the page, so they load after it */
const TopicProofs = lazy(() => import('./TopicProofs'))

export function TopicPage({ slug, children }: { slug: string; children: ReactNode }) {
  const topic = TOPICS.find((t) => t.slug === slug)!
  const list = topicsAt(topic.level) // pager stays within the grade
  const i = list.findIndex((t) => t.slug === slug)
  const prev = list[i - 1]
  const next = list[i + 1]
  const practice = PRACTICE_FOR[slug]

  return (
    <article>
      <header className="mt-2 mb-7">
        <span className="mb-3 inline-block rounded-full bg-accent/15 px-3 py-1 text-xs font-bold tracking-wider text-accent uppercase">
          {topic.grade} · {topic.tag}
        </span>
        <h1 className="mb-2 text-3xl font-bold tracking-tight sm:text-4xl">{topic.title}</h1>
        <p className="max-w-2xl text-lg text-muted">{topic.blurb}</p>
      </header>

      {rootify(children)}

      {levelInfo(topic.level).subject === 'math' && <Suspense fallback={null}><TopicProofs slug={slug} /></Suspense>}

      {practice && (
        <Link
          to={`/practice/${practice.set}?pick=${practice.kinds.join(',')}&goal=5&lesson=${slug}`}
          className="group flex flex-wrap items-center gap-x-5 gap-y-3 rounded-2xl border-2 border-accent/60 bg-accent/10 p-5 no-underline hover:border-accent sm:p-6"
        >
          <span className="min-w-0 flex-1 basis-60">
            <span className="block text-lg font-bold text-ink">Now try it yourself</span>
            <span className="block text-muted">5 questions on this topic, with a worked solution for each one.</span>
          </span>
          <span className="rounded-lg bg-accent px-5 py-2.5 font-semibold text-accent-ink group-hover:brightness-110">Practice this →</span>
        </Link>
      )}

      <nav className="mt-10 flex gap-4">
        {prev && (
          <Link to={`/${prev.slug}`} className="rounded-xl border border-line bg-panel px-5 py-3 hover:border-accent">
            <small className="block text-xs text-muted">← Previous</small>
            <span className="font-semibold">{prev.title}</span>
          </Link>
        )}
        <Link
          to={next ? `/${next.slug}` : '/'}
          className="ml-auto rounded-xl border border-line bg-panel px-5 py-3 text-right hover:border-accent"
        >
          <small className="block text-xs text-muted">{next ? 'Next →' : 'Done!'}</small>
          <span className="font-semibold">{next ? next.title : 'Back to all topics'}</span>
        </Link>
      </nav>
    </article>
  )
}
