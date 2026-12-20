import { useEffect } from 'react'

/**
 * Fades up every element marked `data-reveal` the first time it scrolls into view.
 * Watches the page for new elements too (route changes, practice questions), so a page only has to add the attribute.
 * `style={{ '--reveal-delay': '0.1s' }}` staggers neighbours.
 */
export function useScrollReveal() {
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') {
      document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('revealed'))
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) {
            e.target.classList.add('revealed')
            io.unobserve(e.target)
          }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
    )
    const scan = () => document.querySelectorAll('[data-reveal]:not(.revealed)').forEach((el) => io.observe(el))
    scan()
    const mo = new MutationObserver(scan)
    mo.observe(document.body, { childList: true, subtree: true })
    return () => {
      io.disconnect()
      mo.disconnect()
    }
  }, [])
}
