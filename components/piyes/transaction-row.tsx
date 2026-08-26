// components/piyes/transaction-row.tsx
'use client'

import {
  ArrowDownLeft,
  ArrowUpRight,
  QrCode,
  Landmark,
  Smartphone,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatHTG, isCredit } from '@/lib/format'
import type { Transaction } from '@/lib/types'
import { useNav } from './navigation'

// === EXPORT txVisual (pour les autres écrans) ===
const methodIcon: Record<string, LucideIcon> = {
  piyes: ArrowUpRight,
  qr: QrCode,
  bank: Landmark,
  moncash: Smartphone,
}

export function txVisual(tx: Transaction) {
  const credit = isCredit(tx.type)
  if (tx.type === 'receive') return { Icon: ArrowDownLeft, tone: 'success' as const, credit }
  if (tx.type === 'send' || tx.type === 'payment')
    return { Icon: methodIcon[tx.method] ?? ArrowUpRight, tone: 'default' as const, credit }
  if (tx.type === 'deposit') return { Icon: ArrowDownLeft, tone: 'success' as const, credit }
  return { Icon: ArrowUpRight, tone: 'default' as const, credit }
}

// === Fonction utilitaire pour parser le subtitle ===
function parseSubtitle(subtitle: string) {
  const parts = subtitle.split('·')
  return {
    time: parts[0]?.trim() || '',
    tag: parts[1]?.trim() || '',
  }
}

// === EXPORT TransactionRow (version carte, pour le nouveau home) ===
export function TransactionRow({ tx }: { tx: Transaction }) {
  const { push } = useNav()
  const credit = isCredit(tx.type)
  const { time, tag } = parseSubtitle(tx.subtitle)

  // On utilise le nom du contact ou le titre comme initiales pour l'avatar
  const initial = tx.title.charAt(0).toUpperCase()
  const avatarColor = credit ? 'bg-success/20 text-success' : 'bg-secondary text-foreground'

  return (
    <button
      type="button"
      onClick={() => push('transaction', { transactionId: tx.id })}
      className="flex w-full items-center gap-4 rounded-2xl bg-card px-4 py-3 shadow-sm ring-1 ring-border transition hover:bg-secondary/50 active:scale-[0.98]"
    >
      {/* Avatar avec initiale */}
      <div className={cn('flex size-12 shrink-0 items-center justify-center rounded-full text-base font-bold', avatarColor)}>
        {initial}
      </div>

      <div className="flex-1 min-w-0 text-left">
        <p className="truncate text-[15px] font-bold leading-tight">{tx.title}</p>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>{time}</span>
          {tag && (
            <>
              <span className="text-xs">·</span>
              <span className="text-xs font-medium">{tag}</span>
            </>
          )}
        </div>
      </div>

      <div className="text-right">
        <span
          className={cn(
            'block text-[15px] font-extrabold tabular-nums',
            credit ? 'text-success' : 'text-foreground',
          )}
        >
          {formatHTG(credit ? tx.amountHTG : -tx.amountHTG, { withSign: true })}
        </span>
      </div>
    </button>
  )
}