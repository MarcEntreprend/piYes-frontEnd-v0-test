'use client'

import { useMemo, useState } from 'react'
import { ArrowUpRight, ArrowDownLeft } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { TransactionRow } from '../transaction-row'
import { useNav } from '../navigation'
import { transactions } from '@/lib/data/transactions'
import { incomingFriendshipRequests } from '@/lib/data/friendship'
import { formatDayGroup, isCredit } from '@/lib/format'
import { Avatar } from '../avatar'
import { cn } from '@/lib/utils'

export function TransferInteractionsScreen() {
  const { payload, push } = useNav()
  const contact = payload.contact

  const withContact = useMemo(
    () =>
      transactions.filter(
        (tx) => tx.counterpartyTag === contact?.tag || tx.title === contact?.name,
      ),
    [contact],
  )

  const pendingRequests = useMemo(
    () => incomingFriendshipRequests.filter((r) => r.from.name === contact?.name),
    [contact],
  )

  const groups = useMemo(() => {
    const map = new Map<string, typeof withContact>()
    for (const tx of withContact) {
      const key = formatDayGroup(tx.dateISO)
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(tx)
    }
    return Array.from(map.entries())
  }, [withContact])

  if (!contact) {
    return (
      <div className="flex h-full flex-col">
        <StatusBar />
        <ScreenHeader title="Entèraksyon" />
        <p className="mt-16 text-center text-muted-foreground">Kontak pa jwenn.</p>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader title={contact.name} subtitle="Entèraksyon yo" />

      <div className="no-scrollbar flex-1 overflow-y-auto px-5 pb-8">
        <div className="flex items-center gap-3 rounded-2xl bg-secondary p-3">
          <Avatar initials={contact.initials} color={contact.avatarColor} src={contact.avatarUrl} size="md" />
          <div className="flex-1">
            <p className="text-[15px] font-bold leading-tight">{contact.name}</p>
            <p className="text-sm text-muted-foreground">{contact.tag}</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => push('send-amount', { contact })}
              className="flex flex-col items-center gap-1 text-xs font-semibold"
            >
              <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <ArrowUpRight className="size-4" strokeWidth={2.2} />
              </span>
              Voye
            </button>
            <button
              onClick={() => push('request-payment', { contact })}
              className="flex flex-col items-center gap-1 text-xs font-semibold"
            >
              <span className="flex size-9 items-center justify-center rounded-full bg-secondary text-foreground">
                <ArrowDownLeft className="size-4" strokeWidth={2.2} />
              </span>
              Mande
            </button>
          </div>
        </div>

        {pendingRequests.length > 0 ? (
          <div className={cn('mt-4 rounded-2xl bg-accent/8 px-4 py-3 ring-1 ring-accent/20')}>
            <p className="text-sm font-bold text-accent">Demann zanmi an atant</p>
            <p className="text-xs text-muted-foreground">
              {pendingRequests[0].from.name} te voye yon demann pou ou.
            </p>
          </div>
        ) : null}

        {groups.length === 0 ? (
          <p className="mt-16 text-center text-muted-foreground">
            Pa gen tranzaksyon ak {contact.name.split(' ')[0]} pou kounye a.
          </p>
        ) : (
          groups.map(([day, items]) => (
            <div key={day} className="mt-4">
              <p className="px-2 pb-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                {day}
              </p>
              <div className="rounded-3xl bg-card p-2 shadow-sm ring-1 ring-border">
                {items.map((tx, i) => (
                  <div key={tx.id}>
                    <TransactionRow tx={tx} />
                    {i < items.length - 1 ? <div className="mx-4 h-px bg-border/70" /> : null}
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
