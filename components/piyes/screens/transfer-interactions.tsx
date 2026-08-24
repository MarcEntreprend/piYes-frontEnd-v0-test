'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Search,
  ArrowDownLeft,
  ArrowUpRight,
  UserX,
  ChevronRight,
} from 'lucide-react'
import { StatusBar } from '../status-bar'
import { ScreenHeader } from '../screen-header'
import { Avatar } from '../avatar'
import { useNav } from '../navigation'
import { transactions } from '@/lib/data/transactions'
import { contacts } from '@/lib/data/contacts'
import { formatShortHTG, formatDayGroup } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Contact } from '@/lib/types'

type Filter = 'all' | 'in' | 'out'

const filters: { key: Filter; label: string }[] = [
  { key: 'all', label: 'Tout' },
  { key: 'in', label: 'Antre' },
  { key: 'out', label: 'Soti' },
]

const PAGE_SIZE = 15

export function TransferInteractionsScreen() {
  const { payload, push, back } = useNav()
  const contact = payload.contact
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [loadingMore, setLoadingMore] = useState(false)
  const swipeX = useRef<number | null>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)

  // Mode « toutes interactions » (sans contact) : recherche par nom/tag.
  const matchedContact: Contact | null = useMemo(() => {
    if (contact) return contact
    const q = query.trim().toLowerCase()
    if (!q) return null
    return (
      contacts.find(
        (c) => c.name.toLowerCase().includes(q) || c.tag.toLowerCase().includes(q),
      ) ?? null
    )
  }, [contact, query])

  const base = useMemo(() => {
    if (!contact && !matchedContact) return transactions
    const c = (contact ?? matchedContact)!
    // Tag stable en priorité (survit au renommage) ; nom en fallback
    // seulement pour les contacts sans tag.
    return transactions.filter(
      (t) => (c.tag && t.counterpartyTag === c.tag) || (!c.tag && t.title === c.name),
    )
  }, [contact, matchedContact])

  const filtered = useMemo(() => {
    return base.filter((t) => {
      const credit = t.type === 'receive' || t.type === 'deposit'
      if (filter === 'in' && !credit) return false
      if (filter === 'out' && credit) return false
      return true
    })
  }, [base, filter])

  const visible = filtered.slice(0, visibleCount)
  const hasMore = visibleCount < filtered.length

  useEffect(() => setVisibleCount(PAGE_SIZE), [filter, query, contact])

  // Pagination infinie.
  useEffect(() => {
    const el = sentinelRef.current
    if (!el) return
    const io = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasMore && !loadingMore) {
        setLoadingMore(true)
        setTimeout(() => {
          setVisibleCount((c) => c + PAGE_SIZE)
          setLoadingMore(false)
        }, 350)
      }
    })
    io.observe(el)
    return () => io.disconnect()
  }, [hasMore, loadingMore])

  const onSwipeEnd = (e: React.TouchEvent) => {
    if (swipeX.current == null) return
    const dx = e.changedTouches[0].clientX - swipeX.current
    const i = filters.findIndex((f) => f.key === filter)
    if (dx < -50 && i < filters.length - 1) setFilter(filters[i + 1].key)
    if (dx > 50 && i > 0) setFilter(filters[i - 1].key)
    swipeX.current = null
  }

  const groups = useMemo(() => {
    const map = new Map<string, typeof visible>()
    for (const t of visible) {
      const k = formatDayGroup(t.dateISO)
      if (!map.has(k)) map.set(k, [])
      map.get(k)!.push(t)
    }
    return Array.from(map.entries())
  }, [visible])

  const headerContact = contact ?? matchedContact

  return (
    <div className="flex h-full flex-col">
      <StatusBar />
      <ScreenHeader
        title={headerContact ? headerContact.name : 'Entèraksyon yo'}
        subtitle={headerContact ? headerContact.tag : 'Tout tranzaksyon ou'}
        onBack={headerContact ? back : back}
      />

      <div className="no-scrollbar flex-1 overflow-y-auto px-6 pb-8">
        {/* Recherche — uniquement en mode global */}
        {!contact ? (
          <span className="flex items-center gap-2.5 rounded-2xl border border-input bg-card px-4 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/12">
            <Search className="size-5 shrink-0 text-muted-foreground" strokeWidth={2} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Chèche yon kontak…"
              className="h-12 w-full bg-transparent text-[15px] font-medium outline-none placeholder:text-muted-foreground/70"
            />
          </span>
        ) : null}

        {/* Contact header card */}
        {headerContact ? (
          <button
            type="button"
            onClick={() => push('contact-detail', { contact: headerContact })}
            className="mt-4 flex w-full items-center gap-3 rounded-2xl bg-card p-4 text-left ring-1 ring-border transition active:scale-[0.98]"
          >
            <Avatar
              initials={headerContact.initials}
              color={headerContact.avatarColor}
              src={headerContact.avatarUrl}
              size="md"
            />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-bold leading-tight">{headerContact.name}</span>
              <span className="block truncate text-sm text-muted-foreground">
                {filtered.length} tranzaksyon ansanm
              </span>
            </span>
            <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
          </button>
        ) : null}

        {/* Filtres + swipe */}
        <div
          className="mt-4 flex gap-2"
          onTouchStart={(e) => (swipeX.current = e.touches[0].clientX)}
          onTouchEnd={onSwipeEnd}
        >
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={cn(
                'rounded-full px-4 py-2 text-sm font-semibold transition-all active:scale-95',
                filter === f.key
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'bg-secondary text-secondary-foreground hover:bg-muted',
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Liste groupée */}
        {groups.length === 0 ? (
          <div className="mt-12 flex flex-col items-center text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-secondary text-muted-foreground">
              <UserX className="size-7" strokeWidth={2} />
            </span>
            <p className="mt-3 max-w-56 text-sm text-muted-foreground">
              {headerContact
                ? 'Pa gen tranzaksyon ak kontak sa a nan filtè sa a.'
                : 'Chèche yon kontak pou wè entèraksyon ou yo.'}
            </p>
          </div>
        ) : (
          groups.map(([day, items]) => (
            <div key={day} className="mt-4">
              <p className="px-2 pb-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                {day} · {items.length}
              </p>
              <div className="rounded-3xl bg-card p-2 shadow-sm ring-1 ring-border">
                {items.map((t) => {
                  const credit = t.type === 'receive' || t.type === 'deposit'
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => push('transaction', { transactionId: t.id })}
                      className="flex w-full items-center gap-3 rounded-2xl px-2 py-2.5 text-left transition-colors hover:bg-secondary"
                    >
                      <span
                        className={cn(
                          'flex size-10 shrink-0 items-center justify-center rounded-full',
                          credit ? 'bg-success/12 text-success' : 'bg-secondary text-foreground',
                        )}
                      >
                        {credit ? (
                          <ArrowDownLeft className="size-5" strokeWidth={2.2} />
                        ) : (
                          <ArrowUpRight className="size-5" strokeWidth={2.2} />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] font-bold leading-tight">
                          {t.title}
                        </span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {t.subtitle}
                        </span>
                      </span>
                      <span
                        className={cn(
                          'shrink-0 text-sm font-extrabold tabular-nums',
                          credit && 'text-success',
                        )}
                      >
                        {credit ? '+' : '−'}
                        {formatShortHTG(t.amountHTG)}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          ))
        )}

        <div ref={sentinelRef} className="h-1" />
        {loadingMore ? (
          <div className="flex justify-center py-4">
            <span className="size-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        ) : null}
        {!hasMore && filtered.length > PAGE_SIZE ? (
          <p className="py-4 text-center text-xs font-medium text-muted-foreground">— Fin —</p>
        ) : null}
      </div>
    </div>
  )
}
