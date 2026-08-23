'use client'

import { useState } from 'react'
import { Share2, Check, Copy } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { PrimaryButton } from '../primary-button'
import { txVisual } from '../transaction-row'
import { useNav } from '../navigation'
import { transactions } from '@/lib/data/transactions'
import { formatHTG, formatTxDate, isCredit, txLabel } from '@/lib/format'
import { cn } from '@/lib/utils'

const methodLabel: Record<string, string> = {
  piyes: 'piYès',
  moncash: 'MonCash',
  bank: 'Bank',
  qr: 'QR kòd',
}

export function ReceiptScreen() {
  const { payload, back } = useNav()
  const [copied, setCopied] = useState(false)
  const tx = transactions.find((t) => t.id === payload.transactionId) ?? transactions[0]
  const { Icon, tone } = txVisual(tx)
  const credit = isCredit(tx.type)

  const copyRef = () => {
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }

  return (
    <div className="flex h-full flex-col bg-muted/40">
      <StatusBar dark />
      <ScreenHeader title="Resi" />

      <div className="no-scrollbar flex-1 overflow-y-auto px-5 pb-6">
        {/* Receipt card */}
        <div className="mt-2 overflow-hidden rounded-3xl bg-card shadow-sm ring-1 ring-border">
          <div className="flex flex-col items-center border-b border-dashed border-border px-6 pb-6 pt-6 text-center">
            <span
              className={cn(
                'flex size-14 items-center justify-center rounded-full',
                tone === 'success' ? 'bg-success/12 text-success' : 'bg-primary/10 text-primary',
              )}
            >
              <Icon className="size-7" strokeWidth={2.2} />
            </span>
            <p className="mt-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {txLabel(tx.type)} · {methodLabel[tx.method]}
            </p>
            <p
              className={cn(
                'mt-1 text-4xl font-extrabold tabular-nums',
                credit ? 'text-success' : 'text-foreground',
              )}
            >
              {formatHTG(credit ? tx.amountHTG : -tx.amountHTG, { withSign: true })}
            </p>
          </div>

          <div className="divide-y divide-border px-6">
            <Row label="Non" value={tx.title} />
            {tx.counterpartyTag ? <Row label="Tag" value={tx.counterpartyTag} /> : null}
            <Row label="Tip" value={txLabel(tx.type)} />
            <Row label="Metòd" value={methodLabel[tx.method]} />
            <Row label="Dat" value={formatTxDate(tx.dateISO)} />
            <Row label="Estati" value={tx.status === 'completed' ? 'Konplete' : tx.status === 'pending' ? 'An atant' : 'Echwe'} />
          </div>

          {/* Reference */}
          <button
            onClick={copyRef}
            className="mx-6 my-5 flex w-[calc(100%-3rem)] items-center justify-between rounded-2xl bg-secondary px-4 py-3 transition active:scale-[0.98]"
          >
            <div className="text-left">
              <p className="text-xs font-medium text-muted-foreground">Referans</p>
              <p className="font-mono text-sm font-semibold">{tx.reference}</p>
            </div>
            <span
              className={cn(
                'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold',
                copied ? 'bg-success/15 text-success' : 'bg-primary/10 text-primary',
              )}
            >
              {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
              {copied ? 'Kopye' : 'Kopye'}
            </span>
          </button>
        </div>

        <div className="mt-6 space-y-3">
          <PrimaryButton onClick={back}>
            <Share2 className="size-5" strokeWidth={2.2} />
            Pataje resi a
          </PrimaryButton>
          <PrimaryButton variant="secondary" onClick={back}>
            Fèmen
          </PrimaryButton>
        </div>
      </div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <span className="text-sm font-medium text-muted-foreground">{label}</span>
      <span className="text-right text-[15px] font-semibold">{value}</span>
    </div>
  )
}
