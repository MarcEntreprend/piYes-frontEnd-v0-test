'use client'

import { Info } from 'lucide-react'
import { formatHTG } from '@/lib/format'
import { calculateFees, type FeeKind } from '@/lib/data/finance'
import { cn } from '@/lib/utils'

/**
 * Résumé frais / net (v0 AccountSummary) — règles depuis /data (config.feeRules).
 */
export function FeeSummary({
  kind,
  amountHTG,
  className,
  hint,
}: {
  kind: FeeKind
  amountHTG: number
  className?: string
  hint?: string
}) {
  const { fee } = calculateFees(kind, amountHTG)
  const net = amountHTG - fee

  return (
    <div className={cn('rounded-2xl bg-secondary px-4 py-3', className)}>
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-muted-foreground">Frè</span>
        <span className="font-bold">{fee === 0 ? 'Zew frè' : formatHTG(fee)}</span>
      </div>
      <div className="mt-1 flex items-center justify-between text-sm">
        <span className="font-medium text-muted-foreground">
          {kind === 'withdraw' ? 'Total pou peye' : 'Destinatè a ap resevwa'}
        </span>
        <span className="font-extrabold tabular-nums text-primary">{formatHTG(net)}</span>
      </div>
      {hint ? (
        <p className="mt-2 flex items-start gap-1.5 text-xs text-muted-foreground">
          <Info className="mt-0.5 size-3 shrink-0" />
          {hint}
        </p>
      ) : null}
    </div>
  )
}
