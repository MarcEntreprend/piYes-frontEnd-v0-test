'use client'

import { Check, Clock, X, FileText, RotateCw } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { PrimaryButton } from '../primary-button'
import { txVisual } from '../transaction-row'
import { useNav } from '../navigation'
import { transactions } from '@/lib/data/transactions'
import { contacts } from '@/lib/data/contacts'
import { formatHTG, formatTxDate, isCredit, txLabel } from '@/lib/format'
import { cn } from '@/lib/utils'

const methodLabel: Record<string, string> = {
  piyes: 'piYès',
  moncash: 'MonCash',
  bank: 'Bank',
  qr: 'QR kòd',
}

export function TransactionScreen() {
  const { payload, push } = useNav()
  const tx = transactions.find((t) => t.id === payload.transactionId)

  if (!tx) {
    return (
      <div className="flex h-full flex-col">
        <StatusBar />
        <ScreenHeader title="Detay tranzaksyon" />
        <p className="mt-16 text-center text-muted-foreground">
          Tranzaksyon sa a pa jwenn.
        </p>
      </div>
    )
  }
  const { Icon, tone } = txVisual(tx)
  const credit = isCredit(tx.type)

  const statusMeta =
    tx.status === 'completed'
      ? { label: 'Konplete', Icon: Check, cls: 'bg-success/12 text-success' }
      : tx.status === 'pending'
        ? { label: 'An atant', Icon: Clock, cls: 'bg-accent/12 text-accent' }
        : { label: 'Echwe', Icon: X, cls: 'bg-destructive/12 text-destructive' }

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader title="Detay tranzaksyon" />

      <div className="flex-1 overflow-y-auto no-scrollbar px-5 pb-6">
        {/* Hero */}
        <div className="flex flex-col items-center pt-4 text-center">
          <span
            className={cn(
              'flex size-16 items-center justify-center rounded-full',
              tone === 'success' ? 'bg-success/12 text-success' : 'bg-primary/10 text-primary',
            )}
          >
            <Icon className="size-8" strokeWidth={2.2} />
          </span>
          <p className="mt-4 text-sm font-medium text-muted-foreground">{tx.subtitle}</p>
          <p
            className={cn(
              'mt-1 text-4xl font-extrabold tabular-nums',
              credit ? 'text-success' : 'text-foreground',
            )}
          >
            {formatHTG(credit ? tx.amountHTG : -tx.amountHTG, { withSign: true })}
          </p>
          <span
            className={cn(
              'mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold',
              statusMeta.cls,
            )}
          >
            <statusMeta.Icon className="size-4" strokeWidth={2.6} />
            {statusMeta.label}
          </span>
        </div>

        {/* Details */}
        <div className="mt-8 divide-y divide-border rounded-3xl bg-card px-5 shadow-sm ring-1 ring-border">
          <Row label="Non" value={tx.title} />
          {tx.counterpartyTag ? <Row label="Tag" value={tx.counterpartyTag} /> : null}
          <Row label="Tip" value={txLabel(tx.type)} />
          <Row label="Metòd" value={methodLabel[tx.method]} />
          <Row label="Dat" value={formatTxDate(tx.dateISO)} />
          <Row label="Referans" value={tx.reference} mono />
          {tx.note ? <Row label="Nòt" value={tx.note} /> : null}
        </div>

        <div className="mt-6 space-y-3">
          <PrimaryButton onClick={() => push('receipt', { transactionId: tx.id })}>
            <FileText className="size-5" strokeWidth={2.2} />
            Wè resi a
          </PrimaryButton>
          {(tx.type === 'send' || tx.type === 'payment') && tx.status !== 'pending' ? (
            <PrimaryButton
              variant="secondary"
              onClick={() => {
                // Repete : préremplit un envoi vers le même bénéficiaire.
                const contact = contacts.find(
                  (c) => c.tag === tx.counterpartyTag || c.name === tx.title,
                )
                push('send-amount', {
                  amount: tx.amountHTG,
                  contact: contact ?? {
                    id: `rep_${tx.id}`,
                    name: tx.title,
                    tag: tx.counterpartyTag ?? `@${tx.title.split(' ')[0].toLowerCase()}`,
                    phone: '',
                    initials: tx.title.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase(),
                    avatarColor: 'primary',
                    favorite: false,
                  },
                })
              }}
            >
              <RotateCw className="size-5" strokeWidth={2.2} />
              Repete peman an
            </PrimaryButton>
          ) : null}
        </div>
      </div>
    </div>
  )
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <span className="text-sm font-medium text-muted-foreground">{label}</span>
      <span className={cn('text-right text-[15px] font-semibold', mono && 'font-mono text-sm')}>
        {value}
      </span>
    </div>
  )
}
