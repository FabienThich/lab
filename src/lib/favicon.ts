// The tab icon (a bold sine wave in code brackets) redrawn in the current theme's colours.

/** Themes where the green wave would blend into the brackets or the tile: use another colour-code token instead. */
const WAVE: Record<string, string> = { matcha: 'side-a', 'matcha-latte': 'side-a', lofi: 'side-a', peach: 'side-a', cocoa: 'side-b' }

/** Repaint the favicon from the theme tokens now on <html> (call after the theme changes). */
export function paintFavicon(themeId: string) {
  const css = getComputedStyle(document.documentElement)
  const tok = (name: string) => css.getPropertyValue(`--color-${name}`).trim()
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="${tok('page')}"/>` +
    `<path d="M19 13L5 32l14 19M45 13l14 19-14 19" fill="none" stroke="${tok('accent')}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M22 34C25 22 29 22 32 32S39 42 42 30" fill="none" stroke="${tok(WAVE[themeId] ?? 'side-c')}" stroke-width="6.5" stroke-linecap="round"/></svg>`
  let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
  if (!link) {
    link = document.createElement('link')
    link.rel = 'icon'
    document.head.appendChild(link)
  }
  link.type = 'image/svg+xml'
  link.href = `data:image/svg+xml,${encodeURIComponent(svg)}`
}
