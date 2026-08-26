// lib/highlight.tsx

'use client'

import { useEffect } from 'react'

/**
 * useHighlight (port v0 HighlightedItem / ?scroll=) — fait défiler jusqu'à
 * l'élément portant `data-highlight-id="<id>"` et applique un ring temporaire.
 * Utilisé par tous les deep-links internes (notifications, recherche, scheduler…).
 */
export function useHighlight(targetId?: string | null, delayMs = 350) {
  useEffect(() => {
    if (!targetId || typeof document === 'undefined') return

    let ringTimer: ReturnType<typeof setTimeout> | undefined
    const t = setTimeout(() => {
      const el = document.querySelector<HTMLElement>(
        `[data-highlight-id="${CSS.escape(targetId)}"]`,
      )
      if (!el) return
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
      el.classList.add('piyes-highlight-ring')
      ringTimer = setTimeout(() => el.classList.remove('piyes-highlight-ring'), 2600)
    }, delayMs)

    return () => {
      clearTimeout(t)
      if (ringTimer) clearTimeout(ringTimer)
    }
  }, [targetId, delayMs])
}
