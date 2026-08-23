'use client'

import { cn } from '@/lib/utils'

/**
 * Interrupteur unique de l'app — utilisé partout (notifs, vie prive, sécurité).
 * Course calculée pour le rail w-12 / pastille size-6 : jamais hors champ.
 * Couleurs 100 % thème (primary quand actif).
 */
export function Toggle({
  on,
  onToggle,
  label,
}: {
  on: boolean
  onToggle: () => void
  /** Libellé pour l'accessibilité (ex. nom du réglage). */
  label?: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onToggle}
      className={cn(
        'relative h-7 w-12 shrink-0 rounded-full transition-colors duration-200',
        'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/30',
        on ? 'bg-primary' : 'bg-input',
      )}
    >
      <span
        className={cn(
          'absolute left-0.5 top-0.5 size-6 rounded-full bg-white shadow transition-transform duration-200',
          on ? 'translate-x-5' : 'translate-x-0',
        )}
      />
    </button>
  )
}
