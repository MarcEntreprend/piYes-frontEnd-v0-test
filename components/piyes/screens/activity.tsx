'use client'

import { useMemo, useState } from 'react'
import { Search, ArrowDownLeft, ArrowUpRight, BarChart3 } from 'lucide-react'
import { StatusBar } from '../status-bar'
import { TabBar } from '../tab-bar'
import { TransactionRow } from '../transaction-row'
import { useNav } from '../navigation'
import { transactions } from '@/lib/data/transactions'
import { formatDayGroup, isCredit, formatShortHTG } from '@/lib/format'
import { cn } from '@/lib/utils'

type Filter = 'all' | 'in' | 'out'

const filters: { key: Filter; label: string }[] = [
  { key: 'all', label: 'Tout' },
  { key: 'in', label: 'Antre' },
  { key: 'out', label: 'Soti' },
]

export function ActivityScreen() {
  const { push } = useNav()
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    return transactions.filter((tx) => {
      const credit = isCredit(tx.type)
      if (filter === 'in' && !credit) return false
      if (filter === 'out' && credit) return false
      if (query && !tx.title.toLowerCase().includes(query.toLowerCase())) return false
      return true
    })
  }, [filter, query])

  const totals = useMemo(() => {
    let inc = 0
    let out = 0
    for (const tx of transactions) {
      if (tx.status === 'failed') continue
      if (isCredit(tx.type)) inc += tx.amountHTG
      else out += tx.amountHTG
    }
    return { inc, out }
  }, [])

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

      <div className="px-5 py-2">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-extrabold">Aktivite</h1>
          <button
            type="button"
            onClick={() => push('report')}
            aria-label="Rapò"
            className="flex size-10 items-center justify-center rounded-full bg-secondary text-secondary-foreground transition-all active:scale-90"
          >
            <BarChart3 className="size-5" strokeWidth={2.2} />
          </button>
        </div>
      </div>

      {/* In / Out summary */}
      <div className="grid grid-cols-2 gap-3 px-5">
        <div className="rounded-2xl bg-success/10 p-4">
          <span className="flex size-8 items-center justify-center rounded-full bg-success/15 text-success">
            <ArrowDownLeft className="size-4" strokeWidth={2.5} />
          </span>
          <p className="mt-2 text-xs font-medium text-muted-foreground">Antre (mwa a)</p>
          <p className="text-lg font-extrabold tabular-nums text-foreground">
            {formatShortHTG(totals.inc)}
          </p>
        </div>
        <div className="rounded-2xl bg-secondary p-4">
          <span className="flex size-8 items-center justify-center rounded-full bg-primary/12 text-primary">
            <ArrowUpRight className="size-4" strokeWidth={2.5} />
          </span>
          <p className="mt-2 text-xs font-medium text-muted-foreground">Soti (mwa a)</p>
          <p className="text-lg font-extrabold tabular-nums text-foreground">
            {formatShortHTG(totals.out)}
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="px-5 pt-4">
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
      <div className="flex gap-2 px-5 pt-3">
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
      <div className="mt-2 flex-1 overflow-y-auto no-scrollbar px-5 pb-32">
        {groups.length === 0 ? (
          <p className="mt-16 text-center text-muted-foreground">Pa gen rezilta.</p>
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

      <TabBar active="activity" />
    </div>
  )
}
