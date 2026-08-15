import { useEffect, useState } from 'react'

/**
 * Tracks `prefers-reduced-motion` live (not just at mount) so a user who
 * flips the OS setting while the tab is open gets an immediate effect,
 * matching how the CSS media query in index.css already behaves.
 */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const listener = (event: MediaQueryListEvent) => setReduced(event.matches)
    query.addEventListener('change', listener)
    return () => query.removeEventListener('change', listener)
  }, [])

  return reduced
}
