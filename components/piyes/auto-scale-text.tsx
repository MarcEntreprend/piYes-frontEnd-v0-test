// components/piyes/auto-scale-text.tsx

'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * AutoScaleText (port v0, version stabilisée) — réduit la taille du texte
 * jusqu'à ce qu'il tienne sur une ligne dans son conteneur parent.
 * Shrink-only : pas d'agrandissement progressif (évite les oscillations),
 * recalcul via ResizeObserver (plus fiable que window.resize seul).
 */
export function AutoScaleText({
  children,
  maxFontSize = 36,
  minFontSize = 12,
  className,
}: {
  children: React.ReactNode
  maxFontSize?: number
  minFontSize?: number
  className?: string
}) {
  const textRef = useRef<HTMLSpanElement>(null)
  const [fontSize, setFontSize] = useState(maxFontSize)

  useEffect(() => {
    const el = textRef.current
    const container = el?.parentElement
    if (!el || !container) return

    const adjust = () => {
      // Reset avant mesure pour obtenir la largeur naturelle du texte.
      el.style.fontSize = `${maxFontSize}px`
      const textWidth = el.scrollWidth
      const containerWidth = container.clientWidth
      if (textWidth <= containerWidth) {
        setFontSize(maxFontSize)
        return
      }
      const ratio = containerWidth / textWidth
      setFontSize(Math.max(minFontSize, Math.floor(maxFontSize * ratio * 100) / 100))
    }

    adjust()
    const ro = new ResizeObserver(adjust)
    ro.observe(container)
    return () => ro.disconnect()
  }, [children, maxFontSize, minFontSize])

  return (
    <span
      ref={textRef}
      className={className}
      style={{ fontSize: `${fontSize}px`, whiteSpace: 'nowrap' }}
    >
      {children}
    </span>
  )
}
