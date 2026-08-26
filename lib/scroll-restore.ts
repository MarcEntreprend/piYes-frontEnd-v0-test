'use client'

import { useLayoutEffect, useRef } from 'react'

// Module-level store — survit aux montages/démontages des écrans.
const positions = new Map<string, number>()

/**
 * Sauvegarde et restaure automatiquement la position de scroll d'un écran.
 *
 * Usage : attachez le ref retourné au div scrollable principal de l'écran.
 *
 * - Sauvegarde : continue (scroll event) + finale (useLayoutEffect cleanup
 *   qui s'exécute AVANT que React détache la ref).
 * - Restauration : useLayoutEffect (sync après commit DOM) + setTimeout
 *   de sûreté pour le contenu qui se rend tard.
 */
export function useScrollRestore(key: string) {
  const ref = useRef<HTMLDivElement>(null)

  // ---- Restauration (useLayoutEffect : DOM commité, pas encore painté) ----
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return

    const saved = positions.get(key)
    if (saved !== undefined && saved > 0) el.scrollTop = saved

    // Filet de sécurité : le contenu peut se rendre après le premier layout.
    const timer = setTimeout(() => {
      const s = positions.get(key)
      if (s !== undefined && s > 0) el.scrollTop = s
    }, 80)

    return () => clearTimeout(timer)
  }, [key])

  // ---- Sauvegarde finale au démontage ----
  // useLayoutEffect cleanup s'exécute AVANT le détachement de la ref,
  // donc el.scrollTop est encore lisible.
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    return () => {
      positions.set(key, el.scrollTop)
    }
  }, [key])

  // ---- Sauvegarde continue pendant le scroll ----
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const onScroll = () => positions.set(key, el.scrollTop)
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [key])

  return ref
}

/** Réinitialise la position d'un écran (ex. après un changement de filtre). */
export function clearScrollPos(key: string) {
  positions.delete(key)
}
