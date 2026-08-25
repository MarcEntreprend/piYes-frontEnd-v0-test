'use client'

import { useMemo } from 'react'
import { cn } from '@/lib/utils'

/**
 * Input natif pour montants — remplace le Keypad custom sur les écrans
 * de montant (le Keypad reste exclusivement pour PIN/OTP).
 * Formatage milliers live, inputMode decimal, suffixe HTG.
 */
export function AmountInput({
  value,
  onChange,
  size = 'lg',
  quickAmounts,
  onQuickAmount,
  error,
  hint,
  className,
}: {
  value: string // raw digits (ex. "12500")
  onChange: (raw: string) => void
  size?: 'lg' | 'md'
  quickAmounts?: number[]
  onQuickAmount?: (v: number) => void
  error?: boolean
  hint?: string
  className?: string
}) {
  const isLg = size === 'lg'
  const num = Number(value || '0')
  const formatted = useMemo(
    () => (num > 0 ? new Intl.NumberFormat('fr-FR').format(num) : ''),
    [num],
  )

  return (
    <div className={cn('flex flex-col items-center', className)}>
      {/* Input natif — grand, centré, formaté */}
      <div
        className={cn(
          'flex w-full items-baseline justify-center gap-2',
          error && 'text-destructive',
        )}
      >
        <input
          inputMode="decimal"
          autoComplete="off"
          value={formatted}
          onChange={(e) => {
            const raw = e.target.value.replace(/[^\d.,]/g, '').replace(/\./g, '').replace(',', '.')
            onChange(String(Math.round(Number(raw) || 0)))
          }}
          placeholder="0"
          aria-label="Montan"
          className={cn(
            'w-full min-w-0 bg-transparent text-center font-extrabold tracking-tight tabular-nums outline-none placeholder:text-muted-foreground/30',
            isLg ? 'text-5xl' : 'text-3xl',
            error ? 'text-destructive' : 'text-foreground',
          )}
        />
        <span
          className={cn(
            'shrink-0 font-bold text-muted-foreground',
            isLg ? 'text-2xl' : 'text-lg',
          )}
        >
          HTG
        </span>
      </div>

      {/* Quick amounts */}
      {quickAmounts && quickAmounts.length > 0 ? (
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {quickAmounts.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => onQuickAmount?.(q)}
              className="rounded-full bg-secondary px-4 py-2 text-sm font-semibold transition-colors hover:bg-muted active:scale-95"
            >
              {new Intl.NumberFormat('fr-FR').format(q)}
            </button>
          ))}
        </div>
      ) : null}

      {hint ? (
        <p className={cn('mt-2 text-center text-sm', error ? 'text-destructive font-semibold' : 'text-muted-foreground')}>
          {hint}
        </p>
      ) : null}
    </div>
  )
}
