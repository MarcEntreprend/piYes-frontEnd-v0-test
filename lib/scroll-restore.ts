'use client'

import { useEffect, useRef } from 'react'

// Module-level store — survit aux montages/démontages des écrans.
const positions = new Map<string, number>()

/**
 * Sauvegarde et restaure automatiquement la position de scroll d'un écran.
 *
 * Usage : attachez le ref retourné au div scrollable principal de l'écran.
 * ```tsx
 * const scrollRef = useScrollRestore('settings')
 * <div ref={scrollRef} className="flex-1 overflow-y-auto ...">
 * ```
 *
 * La position est sauvegardée en continu (scroll event, passive) et
 * restaurée après le premier rendu (rAF). Fonde à 0 si aucune position
 * sauvegardée (première visite ou navigation forward).
 */
export function useScrollRestore(key: string) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    // Restore après le premier paint (le DOM doit être rendu pour scroller).
    const raf = requestAnimationFrame(() => {
      const saved = positions.get(key)
      if (saved !== undefined && saved > 0) el.scrollTop = saved
    })

    // Sauvegarde continue pendant le scroll.
    const onScroll = () => positions.set(key, el.scrollTop)
    el.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('scroll', onScroll)
      // Sauvegarde finale au démontage.
      positions.set(key, el.scrollTop)
    }
  }, [key])

  return ref
}

/** Réinitialise la position d'un écran (ex. après un changmt de filtre). */
export function clearScrollPos(key: string) {
  positions.delete(key)
}
