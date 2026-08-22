'use client'

import { useMemo, useState } from 'react'
import { ArrowUpRight, ArrowDownLeft, Search } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { TransactionRow } from '../transaction-row'
import { useNav } from '../navigation'
import { bankTransactions, linkedAccounts } from '@/lib/data/banks'
import { formatDayGroup, isCredit } from '@/lib/format'
import { avatarBg } from '../tokens'
import { cn } from '@/lib/utils'

type Filter = 'all' | 'in' | 'out'

const filters: { key: Filter; label: string }[] = [
  { key: 'all', label: 'Tout' },
  { key: 'in', label: 'Antre' },
  { key: 'out', label: 'Soti' },
]

export function BankHistoryScreen() {
  const { payload } = useNav()
  const accountId = payload.accountId
  const account = linkedAccounts.find((a) => a.id === accountId) ?? linkedAccounts[0]
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')

  const txs = useMemo(() => bankTransactions(account.id), [account.id])

  const filtered = useMemo(() => {
    return txs.filter((tx) => {
      const credit = isCredit(tx.type)
      if (filter === 'in' && !credit) return false
      if (filter === 'out' && credit) return false
      if (query && !tx.title.toLowerCase().includes(query.toLowerCase())) return false
      return true
    })
  }, [txs, filter, query])

  const totals = useMemo(() => {
    let inc = 0
    let out = 0
    for (const tx of txs) {
      if (tx.status === 'failed') continue
      if (isCredit(tx.type)) inc += tx.amountHTG
      else out += tx.amountHTG
    }
    return { inc, out }
  }, [txs])

  const groups = useMemo(() => {
    const map = new Map<string, typeof filtered>()
    for (const tx of filtered) {
      const key = formatDayGroup(tx.dateISO)
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(tx)
    }
    return Array.from(map.entries())
  }, [filtered])

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader title={account.name} subtitle={account.masked} />

      <div className="no-scrollbar flex-1 overflow-y-auto px-5 pb-8">
        {/* Account summary */}
        <div className="mt-2 flex items-center gap-3 rounded-2xl bg-primary p-4 text-primary-foreground">
          <span
            className={cn(
              'flex size-11 items-center justify-center rounded-xl',
              avatarBg[account.logoColor] ?? avatarBg.primary,
            )}
          >
            {account.shortName}
          </span>
          <div className="flex-1">
            <p className="text-sm text-primary-foreground/80">Solde</p>
            <p className="text-2xl font-extrabold tabular-nums">
              {new Intl.NumberFormat('fr-FR').format(account.balanceHTG ?? 0)} HTG
            </p>
          </div>
        </div>

        {/* In / Out summary */}
        <div className="mt-3 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-success/10 p-4">
            <span className="flex size-8 items-center justify-center rounded-full bg-success/15 text-success">
              <ArrowDownLeft className="size-4" strokeWidth={2.5} />
            </span>
            <p className="mt-2 text-xs font-medium text-muted-foreground">Antre</p>
            <p className="text-lg font-extrabold tabular-nums">
              {new Intl.NumberFormat('fr-FR').format(totals.inc)} HTG
            </p>
          </div>
          <div className="rounded-2xl bg-secondary p-4">
            <span className="flex size-8 items-center justify-center rounded-full bg-primary/12 text-primary">
              <ArrowUpRight className="size-4" strokeWidth={2.5} />
            </span>
            <p className="mt-2 text-xs font-medium text-muted-foreground">Soti</p>
            <p className="text-lg font-extrabold tabular-nums">
              {new Intl.NumberFormat('fr-FR').format(totals.out)} HTG
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="mt-4">
          <span className="flex items-center gap-2.5 rounded-2xl border border-input bg-card px-4 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/12">
            <Search className="size-5 text-muted-foreground" strokeWidth={2} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Chèche yon tranzaksyon"
              className="h-12 w-full bg-transparent text-[15px] font-medium outline-none placeholder:text-muted-foreground/70"
            />
          </span>
        </div>

        {/* Filters */}
        <div className="mt-3 flex gap-2">
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={cn(
                'rounded-full px-4 py-2 text-sm font-semibold transition-all duration-200 active:scale-95',
                filter === f.key
                  ? 'bg-primary text-primary-foreground shadow-sm shadow-primary/25'
                  : 'bg-secondary text-secondary-foreground hover:bg-muted',
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Grouped list */}
        {groups.length === 0 ? (
          <p className="mt-16 text-center text-muted-foreground">Pa gen tranzaksyon pou kont sa a.</p>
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
