// Helpers recherche globale : normalisation, proximité, surlignage.

/** Minuscule + sans accents/diacritiques — la recherche ignore casse et accents. */
export function normalizeText(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

/** Distance de Levenshtein classique. */
export function levenshtein(a: string, b: string): number {
  if (a === b) return 0
  if (!a.length) return b.length
  if (!b.length) return a.length
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const curr = [i]
    for (let j = 1; j <= b.length; j++) {
      curr[j] = Math.min(
        prev[j] + 1,
        curr[j - 1] + 1,
        prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      )
    }
    prev = curr
  }
  return prev[b.length]
}

/** Score de proximité 0..1 (1 = identique) sur textes normalisés. */
export function similarity(a: string, b: string): number {
  const na = normalizeText(a)
  const nb = normalizeText(b)
  const max = Math.max(na.length, nb.length)
  if (max === 0) return 1
  return 1 - levenshtein(na, nb) / max
}

/**
 * Surligne visuellement un bloc ciblé après navigation :
 * scroll au centre + halo thématique (couleur du thème courant) 2,4 s.
 */
export function highlightElement(id: string, delayMs = 420): void {
  setTimeout(() => {
    const el = document.getElementById(id)
    if (!el) return
    el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    el.classList.add('piyes-flash-target')
    window.setTimeout(() => el.classList.remove('piyes-flash-target'), 2400)
  }, delayMs)
}
