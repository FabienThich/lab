import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { TOPICS, topicsAt } from '../topics'
import { rootify } from './ui'

export function TopicPage({ slug, children }: { slug: string; children: ReactNode }) {
  const topic = TOPICS.find((t) => t.slug === slug)!
  const list = topicsAt(topic.level) // pager stays within the grade
  const i = list.findIndex((t) => t.slug === slug)
  const prev = list[i - 1]
  const next = list[i + 1]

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
