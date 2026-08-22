'use client'

import { useState } from 'react'
import { ArrowUpRight, ArrowDownLeft, Star, MessageSquare, ChevronRight } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { Avatar } from '../avatar'
import { useNav } from '../navigation'
import { transactions } from '@/lib/data/transactions'
import { formatShortHTG } from '@/lib/format'
import { cn } from '@/lib/utils'

export function ContactDetailScreen() {
  const { payload, push, back } = useNav()
  const contact = payload.contact
  const [favorite, setFavorite] = useState(contact?.favorite ?? false)

  if (!contact) {
    return (
      <div className="flex h-full flex-col">
        <StatusBar />
        <ScreenHeader title="Kontak" />
        <p className="mt-16 text-center text-muted-foreground">Kontak pa jwenn.</p>
      </div>
    )
  }

  const withContact = transactions.filter(
    (tx) => tx.counterpartyTag === contact.tag || tx.title === contact.name,
  )

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader title="Kontak" />

      <div className="no-scrollbar flex-1 overflow-y-auto px-6 pb-8">
        {/* Identity */}
        <div className="flex flex-col items-center pt-4 text-center">
          <Avatar initials={contact.initials} color={contact.avatarColor} src={contact.avatarUrl} size="xl" />
          <h1 className="mt-3 text-xl font-extrabold">{contact.name}</h1>
          <p className="text-sm font-semibold text-primary">{contact.tag}</p>
          <p className="mt-1 text-sm text-muted-foreground">{contact.phone}</p>
        </div>

        {/* Actions */}
        <div className="mt-6 grid grid-cols-3 gap-2">
          <Action
            icon={ArrowUpRight}
            label="Voye"
            onClick={() => push('send-amount', { contact })}
          />
          <Action
            icon={ArrowDownLeft}
            label="Mande"
            onClick={() => push('request-payment', { contact })}
          />
          <Action
            icon={Star}
            label={favorite ? 'Favori' : 'Favori'}
            onClick={() => setFavorite((f) => !f)}
            active={favorite}
          />
        </div>

        {/* Interactions link */}
        <button
          onClick={() => push('transfer-interactions', { contact })}
          className="mt-5 flex w-full items-center gap-3 rounded-2xl bg-card p-4 text-left ring-1 ring-border transition active:scale-[0.98]"
        >
          <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <MessageSquare className="size-5" strokeWidth={2.2} />
          </span>
          <span className="flex-1">
            <span className="block font-bold leading-tight">Entèraksyon yo</span>
            <span className="block text-sm text-muted-foreground">
              {withContact.length} tranzaksyon ansanm
            </span>
          </span>
          <ChevronRight className="size-5 text-muted-foreground" />
        </button>

        {/* Recent interactions */}
        {withContact.length > 0 ? (
          <>
            <h2 className="mb-2 mt-6 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
              Dènye tranzaksyon
            </h2>
            <div className="flex flex-col gap-2.5">
              {withContact.slice(0, 3).map((tx) => {
                const credit = tx.type === 'receive' || tx.type === 'deposit'
                return (
                  <button
                    key={tx.id}
                    onClick={() => push('transaction', { transactionId: tx.id })}
                    className="flex items-center gap-3 rounded-2xl bg-card p-3.5 text-left ring-1 ring-border transition active:scale-[0.98]"
                  >
                    <span
                      className={cn(
                        'flex size-9 items-center justify-center rounded-full',
                        credit ? 'bg-success/12 text-success' : 'bg-secondary text-foreground',
                      )}
                    >
                      {credit ? <ArrowDownLeft className="size-4" /> : <ArrowUpRight className="size-4" />}
                    </span>
                    <span className="flex-1 text-sm font-semibold">{tx.title}</span>
                    <span className={cn('text-sm font-bold tabular-nums', credit && 'text-success')}>
                      {formatShortHTG(tx.amountHTG)}
                    </span>
                  </button>
                )
              })}
            </div>
          </>
        ) : null}

        <button onClick={back} className="mt-8 w-full py-2 text-center text-sm font-semibold text-primary hover:underline">
          Retounen
        </button>
      </div>
    </div>
  )
}

function Action({
  icon: Icon,
  label,
  onClick,
  active,
}: {
  icon: typeof ArrowUpRight
  label: string
  onClick: () => void
  active?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-col items-center gap-2 rounded-2xl py-3 transition-transform active:scale-95"
    >
      <span
        className={cn(
          'flex size-12 items-center justify-center rounded-2xl transition-colors',
          active ? 'bg-accent/15 text-accent' : 'bg-secondary text-primary hover:bg-primary/10',
        )}
      >
        <Icon className="size-5" strokeWidth={2.2} />
      </span>
      <span className="text-xs font-semibold">{label}</span>
    </button>
  )
}
