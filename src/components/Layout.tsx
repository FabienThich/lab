import { ThemePicker } from './ThemePicker'
import { Search } from './Search'
import { Suspense, useEffect, useRef, useState } from 'react'
import { useScrollReveal } from '../lib/useScrollReveal'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { LEVELS, SUBJECTS, TOPICS, levelInfo, topicsAt, type Level, type Subject } from '../topics'

/** One menu per grade. Hover opens its topic list; a click jumps to that grade on the home page. */
function GradeMenu({ level, label, current }: { level: Level; label: string; current: boolean }) {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  return (
    <div className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        onClick={() => {
          // Click: go to this grade's section of the home page. Hover still opens the topic list.
          setOpen(false)
          navigate('/', { state: { level } })
        }}
        aria-expanded={open}
        className={`flex shrink-0 cursor-pointer items-center gap-1 rounded-full px-2.5 py-1.5 text-sm sm:px-3.5 font-semibold whitespace-nowrap transition ${
          current ? 'bg-accent text-accent-ink' : 'text-muted hover:bg-panel hover:text-ink'
        }`}
      >
        {label}
        <span className={`hidden text-[0.65rem] transition sm:inline ${open ? 'rotate-180' : ''}`}>▼</span>
      </button>
      {open && (
        <div className="absolute right-0 z-20 pt-2">
          <div className="max-h-[75vh] w-64 overflow-y-auto rounded-xl border border-line bg-panel p-1.5 shadow-2xl shadow-black/40">
            {topicsAt(level).map((t, i, list) => (
              <div key={t.slug}>
              {t.course && t.course !== list[i - 1]?.course && (
                <div className="px-3 pt-2 pb-1 text-[0.7rem] font-bold tracking-wider text-accent uppercase">{t.course}</div>
              )}
              <NavLink
                to={`/${t.slug}`}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `block rounded-lg px-3 py-2 text-sm transition ${isActive ? 'bg-accent/15 font-semibold text-accent' : 'text-ink hover:bg-page'}`
                }
              >
                {t.title}
                <span className="block text-xs text-muted">{t.tag}</span>
              </NavLink>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

/** browser-tab names for the pages that aren't lessons */
const TAB: Record<string, string> = { mistakes: 'Mistakes', test: 'Next test', practice: 'Practice' }

/** the copyright year, read once when the site loads */
const YEAR = new Date().getFullYear()

export function Layout() {
  const { pathname, state, key } = useLocation()
  const navigate = useNavigate()
  const asked = state as { subject?: Subject; level?: Level } | null
  const askedLevel = asked?.level
  const askedSubject = asked?.subject ?? (askedLevel ? levelInfo(askedLevel).subject : undefined)
  useScrollReveal()
  const lastPath = useRef(pathname)
  const gliding = useRef(0)
  useEffect(() => {
    // Picking a subject or a grade goes to its section on the home page; any other move starts at the top.
    // Already on the home page: glide there. Coming from another page: jump, since the page just changed anyway.
    const glide = lastPath.current === pathname && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    lastPath.current = pathname
    const id = askedLevel ? `level-${askedLevel}` : askedSubject
    const section = id && document.getElementById(id)
    const top = section ? section.getBoundingClientRect().top + window.scrollY - 70 : 0
    // while gliding to a picked section, the switch keeps showing the pick instead of every section passed on the way
    if (id) gliding.current = Date.now() + 900
    window.scrollTo({ top, behavior: glide ? 'smooth' : 'instant' })
  }, [pathname, key, askedSubject, askedLevel])

  // header shadow once the page moves; on the home page, also note which subject's section is under the header, so the
  // Math | Science switch follows the scroll (click Science, scroll back up into Math, and the switch says Math)
  const headerRef = useRef<HTMLElement>(null)
  const [inView, setInView] = useState<Subject | null>(null) // null: fall back to the subject that was picked
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      headerRef.current?.classList.toggle('header-scrolled', y > 4)
      if (pathname !== '/' || Date.now() < gliding.current) return setInView(null)
      const line = (headerRef.current?.getBoundingClientRect().bottom ?? 60) + 40
      // in page order; the title area counts as the first one
      const spots = [...document.querySelectorAll<HTMLElement>('[data-subject]')].map((el) => ({ id: el.dataset.subject as Subject, top: el.getBoundingClientRect().top }))
      setInView((spots.filter((s) => s.top <= line).pop() ?? spots[0])?.id ?? null)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [pathname])
  useEffect(() => {
    const name = TOPICS.find((t) => `/${t.slug}` === pathname)?.title ?? TAB[pathname.split('/')[1]]
    document.title = name ? `${name} | Fabien's Lab` : "Fabien's Lab: See Why the Math Works"
  }, [pathname])
  const currentLevel = TOPICS.find((t) => `/${t.slug}` === pathname)?.level
  const onPractice = ['/practice', '/mistakes', '/test'].some((p) => pathname.startsWith(p))
  const subject: Subject = currentLevel ? levelInfo(currentLevel).subject : (inView ?? askedSubject ?? 'math')

  return (
    <>
      <header ref={headerRef} className="sticky top-0 z-10 border-b border-line bg-page/85 backdrop-blur transition-shadow duration-300">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-2 gap-y-1.5 px-4 py-2 sm:gap-x-3 sm:gap-y-2 sm:px-5 sm:py-3">
          <Link to="/" className="mr-auto text-lg sm:mr-0 font-extrabold tracking-tight text-ink no-underline">
            Fabien's <span className="text-accent">Lab</span>
          </Link>
          <div className="order-last flex rounded-full border border-line p-0.5 sm:order-none" role="tablist" aria-label="Subject">
            {SUBJECTS.map((s) => (
              <button
                key={s.id}
                role="tab"
                aria-selected={!onPractice && s.id === subject}
                onClick={() => navigate('/', { state: { subject: s.id } })}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-bold transition ${
                  !onPractice && s.id === subject ? 'bg-ink text-page' : 'text-muted hover:text-ink'
                }`}
              >
                {s.label}
              </button>
            ))}
            <button
              role="tab"
              aria-selected={onPractice}
              onClick={() => navigate('/practice')}
              className={`cursor-pointer rounded-full px-3 py-1 text-xs font-bold transition ${
                onPractice ? 'bg-ink text-page' : 'text-muted hover:text-ink'
              }`}
            >
              Practice
            </button>
          </div>
          <ThemePicker />
          <Search />
          {/* phones: the grades show on the home page only, so lessons and questions get the space */}
          <nav className={`${pathname === '/' ? 'flex' : 'hidden sm:flex'} order-last -mx-2 w-full gap-1 overflow-x-auto px-2 [scrollbar-width:none] sm:order-none sm:mx-0 sm:ml-auto sm:w-auto sm:flex-wrap sm:overflow-visible sm:px-0`}>
            {!onPractice && LEVELS.filter((l) => l.subject === subject).map((l) => (
              <GradeMenu key={l.id} level={l.id} label={l.label} current={l.id === currentLevel} />
            ))}
          </nav>
        </div>
      </header>
      <main key={pathname} className="anim-page mx-auto max-w-6xl px-4 pt-6 pb-12 sm:px-5">
        <Suspense fallback={<div className="py-24 text-center text-muted">Loading…</div>}>
          <Outlet />
        </Suspense>
      </main>
      <footer className="mx-auto max-w-6xl px-4 pb-8 text-center text-sm text-muted sm:px-5">© {YEAR} Fabien’s Lab. All rights reserved.</footer>
    </>
  )
}
