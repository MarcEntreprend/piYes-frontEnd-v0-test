'use client'

import { useRef, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useScrollRestore } from '@/lib/scroll-restore'

const THRESHOLD = 60
const MAX_PULL = 90
const RESISTANCE = 0.4

/**
 * Conteneur scrollable avec pull-to-refresh (tactile).
 * Enveloppe n'importe quelle page : l'enfant défile, tirer vers le bas
 * depuis le haut déclenche onRefresh (spinner thème pendant l'attente).
 */
export function PullToRefresh({
  onRefresh,
  children,
  className,
  restoreKey,
}: {
  onRefresh?: () => void | Promise<void>
  children: React.ReactNode
  className?: string
  /** Clé de restauration du scroll (useScrollRestore). */
  restoreKey?: string
}) {
  const scrollRef = useScrollRestore(restoreKey ?? '__ptr__')
  const [pull, setPull] = useState(0)
  const [refreshing, setRefreshing] = useState(false)
  const startY = useRef<number | null>(null)
  const scrollerRef = useRef<HTMLDivElement>(null)

  const onTouchStart = (e: React.TouchEvent) => {
    if (!refreshing && (scrollerRef.current?.scrollTop ?? 1) <= 0) {
      startY.current = e.touches[0].clientY
    }
  }

  const onTouchMove = (e: React.TouchEvent) => {
    if (startY.current == null || refreshing) return
    const dy = e.touches[0].clientY - startY.current
    if (dy > 0) setPull(Math.min(dy * RESISTANCE, MAX_PULL))
    else setPull(0)
  }

  const onTouchEnd = async () => {
    const shouldRefresh = pull >= THRESHOLD && !refreshing
    startY.current = null
    if (shouldRefresh) {
      setRefreshing(true)
      setPull(48)
      try {
        await onRefresh?.()
      } finally {
        setTimeout(() => {
          setRefreshing(false)
          setPull(0)
        }, 500)
      }
    } else {
      setPull(0)
    }
  }

  return (
    <div
      ref={(el) => {
        scrollerRef.current = el
        scrollRef.current = el
      }}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      className={cn('relative overflow-y-auto', className)}
    >
      {/* Indicateur de rafraîchissement */}
      <div
        className="flex items-center justify-center overflow-hidden"
        style={{ height: pull }}
      >
        {(pull > 8 || refreshing) && (
          <span
            className={cn(
              'flex items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-muted-foreground shadow-sm',
              pull >= THRESHOLD && !refreshing && 'text-primary',
            )}
          >
            <Loader2
              className={cn('size-3.5', refreshing ? 'animate-spin' : '')}
              style={!refreshing ? { transform: `rotate(${pull * 4}deg)` } : undefined}
            />
            {refreshing ? 'Aktualize…' : pull >= THRESHOLD ? 'Relache pou actualize' : 'Tire pou actualize'}
          </span>
        )}
      </div>
      {children}
    </div>
  )
}
