// components/piyes/screens/activity.tsx

'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Search,
  ArrowDownLeft,
  ArrowUpRight,
  BarChart3,
  ChevronDown,
  CheckSquare,
  X,
} from 'lucide-react'
import { StatusBar } from '../status-bar'
import { TabBar } from '../tab-bar'
import { useNav } from '../navigation'
import { txVisual } from '../transaction-row'
import { transactions } from '@/lib/data/transactions'
import { formatDayGroupFine, isCredit, formatShortHTG, formatHTG } from '@/lib/format'
import { appConfig } from '@/lib/data/config'
import { highlightElement } from '@/lib/search-utils'
import { useScrollRestore } from '@/lib/scroll-restore'
import { cn } from '@/lib/utils'
import type { Transaction } from '@/lib/types'

type Filter = 'all' | 'in' | 'out' | 'intl'
type Period = 'all' | '7d' | '30d' | '90d'

const filters: { key: Filter; label: string }[] = [
  { key: 'all', label: 'Tout' },
  { key: 'in', label: 'Antre' },
  { key: 'out', label: 'Soti' },
  { key: 'intl', label: 'Entènasyonal' },
]

const periods: { key: Period; label: string; days: number }[] = [
  { key: 'all', label: 'Tout', days: 0 },
  { key: '7d', label: '7 jou', days: 7 },
  { key: '30d', label: '30 jou', days: 30 },
  { key: '90d', label: '90 jou', days: 90 },
]

const PAGE_SIZE = 15

export function ActivityScreen() {
  const { push, payload } = useNav()
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [loadingMore, setLoadingMore] = useState(false)
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set())
  const [selectMode, setSelectMode] = useState(false)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [periodKey, setPeriodKey] = useState<Period>('all')
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const swipeX = useRef<number | null>(null)
  const activityScrollRef = useScrollRestore('activity')
  const sentinelRef = useRef<HTMLDivElement>(null)

  // ── Auto‑refresh: rafraîchir immédiatement quand la période change
  //    (simule un fetch réseau tous les fois que l'utilisateur change de période)
  useEffect(() => {
    const id = setTimeout(() => {
      // Re‑calculate filtered avec la nouvelle période – pas de cache,
      // les transactions mock sont lues fraîches à chaque render.
      setVisibleCount(PAGE_SIZE)
    }, 300)
    return () => clearTimeout(id)
  }, [periodKey])

  // ── Au montage : simuler un premier fetch « frais » après un court délai
  useEffect(() => {
    const id = setTimeout(() => setVisibleCount(PAGE_SIZE), 200)
    return () => clearTimeout(id)
  }, [])

  // Focus sur l'input quand la recherche s'ouvre
  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
      setTimeout(() => searchInputRef.current?.focus(), 100)
    }
  }, [isSearchOpen])

  // Fermer la recherche avec ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isSearchOpen) {
        setIsSearchOpen(false)
        setQuery('')
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isSearchOpen])

  const filtered = useMemo(() => {
    // Utilise la timeline mock (pas Date.now()) pour la cohérence avec les données.
    const now = +new Date(appConfig.todayISO)
    const period = periods.find((p) => p.key === periodKey)!
    const minDate = period.days > 0 ? now - period.days * 86_400_000 : 0
    return transactions.filter((tx) => {
      const credit = isCredit(tx.type)
      if (filter === 'in' && !credit) return false
      if (filter === 'out' && credit) return false
      if (filter === 'intl' && !tx.intl) return false
      if (minDate > 0 && +new Date(tx.dateISO) < minDate) return false
      const q = query.toLowerCase()
      if (q) {
        const qDigits = q.replace(/\D/g, '')
        const matchesTitle = tx.title.toLowerCase().includes(q)
        const matchesSubtitle = (tx.subtitle ?? '').toLowerCase().includes(q)
        const matchesRef = tx.reference.toLowerCase().includes(q)
        // Le montant ne matche que si la query contient des chiffres.
        const matchesAmount = qDigits.length > 0 && String(tx.amountHTG).includes(qDigits)
        if (!matchesTitle && !matchesSubtitle && !matchesRef && !matchesAmount)
          return false
      }
      return true
    })
  }, [filter, query, periodKey])

  const visible = filtered.slice(0, visibleCount)
  const hasMore = visibleCount < filtered.length

  // Pagination infinie
  useEffect(() => {
    const el = sentinelRef.current
    if (!el) return
    const io = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasMore && !loadingMore) {
        setLoadingMore(true)
        setTimeout(() => {
          setVisibleCount((c) => c + PAGE_SIZE)
          setLoadingMore(false)
        }, 400)
      }
    })
    io.observe(el)
    return () => io.disconnect()
  }, [hasMore, loadingMore])

  useEffect(() => {
    setVisibleCount(PAGE_SIZE)
  }, [filter, query, periodKey])

  // Deep-highlight
  useEffect(() => {
    const targetId = payload.highlightTxId
    if (!targetId) return
    const idx = filtered.findIndex((t) => t.id === targetId)
    if (idx >= 0 && idx >= visibleCount) {
      setVisibleCount(Math.ceil((idx + 1) / PAGE_SIZE) * PAGE_SIZE)
    }
    setTimeout(() => highlightElement(`tx-${targetId}`, 600), 600)
  }, [payload.highlightTxId])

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
    const map = new Map<string, Transaction[]>()
    for (const tx of visible) {
      const key = formatDayGroupFine(tx.dateISO)
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(tx)
    }
    return Array.from(map.entries())
  }, [visible])

  const selectionStats = useMemo(() => {
    const items = transactions.filter((t) => selected.has(t.id))
    if (items.length === 0) return null
    const amounts = items.map((t) => t.amountHTG)
    const sum = amounts.reduce((a, b) => a + b, 0)
    return {
      count: items.length,
      sum,
      avg: sum / items.length,
      min: Math.min(...amounts),
      max: Math.max(...amounts),
    }
  }, [selected])

  const toggleCollapse = useCallback((key: string) => {
    setCollapsed((s) => {
      const next = new Set(s)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }, [])

  const onFilterSwipeEnd = (e: React.TouchEvent) => {
    if (swipeX.current == null) return
    const dx = e.changedTouches[0].clientX - swipeX.current
    const i = filters.findIndex((f) => f.key === filter)
    if (dx < -50 && i < filters.length - 1) setFilter(filters[i + 1].key)
    if (dx > 50 && i > 0) setFilter(filters[i - 1].key)
    swipeX.current = null
  }

  // Fermer la recherche
  const closeSearch = () => {
    setIsSearchOpen(false)
    setQuery('')
  }

  return (
    <div className="flex h-full flex-col">
      <StatusBar />

      {/* ===== HEADER ===== */}
      <div className="px-5 py-2">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-extrabold">Aktivite</h1>
          <div className="flex items-center gap-2">
            {/* Bouton recherche */}
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Chèche"
              className="flex size-10 items-center justify-center rounded-full bg-secondary text-secondary-foreground transition-all active:scale-90 hover:bg-muted"
            >
              <Search className="size-5" strokeWidth={2.2} />
            </button>
            {/* Bouton rapport */}
            <button
              type="button"
              onClick={() => push('report')}
              aria-label="Rapò"
              className="flex size-10 items-center justify-center rounded-full bg-secondary text-secondary-foreground transition-all active:scale-90 hover:bg-muted"
            >
              <BarChart3 className="size-5" strokeWidth={2.2} />
            </button>
          </div>
        </div>
      </div>

      {/* ===== BARRE DE RECHERCHE (affichée quand isSearchOpen = true) ===== */}
      {isSearchOpen && (
        <div className="animate-rise px-5 pb-2">
          <div className="flex items-center gap-2 rounded-2xl border border-input bg-card px-4 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/12">
            <Search className="size-5 text-muted-foreground" strokeWidth={2} />
            <input
              ref={searchInputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Chèche yon tranzaksyon"
              className="h-12 w-full bg-transparent text-[15px] font-medium outline-none placeholder:text-muted-foreground/70"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Efase tèks"
                className="flex size-7 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary active:scale-90"
              >
                <X className="size-4" strokeWidth={2.5} />
              </button>
            )}
            <button
              type="button"
              onClick={closeSearch}
              aria-label="Fèmen rechèch"
              className="flex h-8 shrink-0 items-center justify-center rounded-full px-3 text-sm font-semibold text-muted-foreground hover:bg-secondary active:scale-90"
            >
              Fèmen
            </button>
          </div>
        </div>
      )}

      {/* ===== RESTE DU CONTENU (inchangé) ===== */}

      {/* In / Out summary */}
      {!selectMode && (
        <div className="grid grid-cols-2 gap-3 px-5">
          <div className="rounded-2xl bg-success/10 p-4">
            <span className="flex size-8 items-center justify-center rounded-full bg-success/15 text-success">
              <ArrowDownLeft className="size-4" strokeWidth={2.5} />
            </span>
            <p className="mt-2 text-xs font-medium text-muted-foreground">Antre (tout)</p>
            <p className="text-lg font-extrabold tabular-nums text-foreground">
              {formatShortHTG(totals.inc)}
            </p>
          </div>
          <div className="rounded-2xl bg-secondary p-4">
            <span className="flex size-8 items-center justify-center rounded-full bg-primary/12 text-primary">
              <ArrowUpRight className="size-4" strokeWidth={2.5} />
            </span>
            <p className="mt-2 text-xs font-medium text-muted-foreground">Soti (tout)</p>
            <p className="text-lg font-extrabold tabular-nums text-foreground">
              {formatShortHTG(totals.out)}
            </p>
          </div>
        </div>
      )}

      {/* Filters — swipe horizontal */}
      <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto px-5">
        {periods.map((p) => (
          <button
            key={p.key}
            type="button"
            onClick={() => setPeriodKey(p.key)}
            className={cn(
              'shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all active:scale-95',
              periodKey === p.key
                ? 'bg-primary/10 text-primary ring-1 ring-primary/30'
                : 'bg-secondary text-muted-foreground hover:bg-muted',
            )}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div
        className="flex gap-2 px-5 pt-3"
        onTouchStart={(e) => (swipeX.current = e.touches[0].clientX)}
        onTouchEnd={onFilterSwipeEnd}
      >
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

      {/* Result count */}
      {query.trim() ? (
        <p className="mt-2 px-5 text-xs font-semibold text-muted-foreground">
          {filtered.length} rezilta{filtered.length !== 1 ? ' yo' : ''} pou « {query.trim()} »
        </p>
      ) : null}

      {/* Grouped list */}
      <div
        ref={activityScrollRef}
        className="mt-2 flex-1 overflow-y-auto no-scrollbar px-5 pb-32"
        onTouchStart={(e) => (swipeX.current = e.touches[0].clientX)}
        onTouchEnd={onFilterSwipeEnd}
      >
        {groups.length === 0 ? (
          <p className="mt-16 text-center text-muted-foreground">Pa gen rezilta.</p>
        ) : (
          groups.map(([day, items]) => {
            const isCollapsed = collapsed.has(day)
            return (
              <div key={day} className="mt-4">
                <button
                  type="button"
                  onClick={() => toggleCollapse(day)}
                  className="flex w-full items-center justify-between rounded-lg px-2 pb-1"
                >
                  <span className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                    {day} · {items.length}
                  </span>
                  <ChevronDown
                    className={cn(
                      'size-4 text-muted-foreground transition-transform',
                      isCollapsed && '-rotate-90',
                    )}
                  />
                </button>
                {!isCollapsed ? (
                  <div className="rounded-3xl bg-card p-2 shadow-sm ring-1 ring-border">
                    {items.map((tx, i) => (
                      <div key={tx.id} id={`tx-${tx.id}`}>
                        <SelectableRow
                          tx={tx}
                          selectMode={selectMode}
                          selected={selected.has(tx.id)}
                          onSelectToggle={() =>
                            setSelected((s) => {
                              const next = new Set(s)
                              if (next.has(tx.id)) next.delete(tx.id)
                              else next.add(tx.id)
                              if (next.size === 0) setSelectMode(false)
                              return next
                            })
                          }
                          onEnterSelect={() => {
                            setSelectMode(true)
                            setSelected(new Set([tx.id]))
                          }}
                          onOpen={() => push('transaction', { transactionId: tx.id })}
                        >
                          {i < items.length - 1 ? <div className="mx-4 h-px bg-border/70" /> : null}
                        </SelectableRow>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            )
          })
        )}

        {/* Sentinelle pagination */}
        <div ref={sentinelRef} className="h-1" />
        {loadingMore ? (
          <div className="flex justify-center py-4">
            <span className="size-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        ) : null}
        {!hasMore && filtered.length > PAGE_SIZE ? (
          <p className="py-4 text-center text-xs font-medium text-muted-foreground">
            — Fin istwa ou —
          </p>
        ) : null}
      </div>

      {/* Floating selection stats bar */}
      {selectMode && selectionStats ? (
        <div className="absolute inset-x-4 bottom-24 z-40 animate-rise rounded-3xl bg-neutral-900/95 p-4 text-white shadow-2xl backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-2 text-sm font-extrabold">
              <CheckSquare className="size-4" /> {selectionStats.count} chwazi
            </p>
            <button
              type="button"
              aria-label="Fèmen seleksyon an"
              onClick={() => {
                setSelectMode(false)
                setSelected(new Set())
              }}
              className="flex size-7 items-center justify-center rounded-full bg-white/10 active:scale-90"
            >
              <X className="size-3.5" />
            </button>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
            <Stat label="Total" value={formatHTG(selectionStats.sum)} />
            <Stat label="Mwayèn" value={formatShortHTG(Math.round(selectionStats.avg))} />
            <Stat label="Min" value={formatShortHTG(selectionStats.min)} />
            <Stat label="Max" value={formatShortHTG(selectionStats.max)} />
          </div>
        </div>
      ) : null}
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <p className="flex items-center justify-between gap-2">
      <span className="text-white/60">{label}</span>
      <span className="font-bold tabular-nums">{value}</span>
    </p>
  )
}

function SelectableRow({
  tx,
  selectMode,
  selected,
  onSelectToggle,
  onEnterSelect,
  onOpen,
  children,
}: {
  tx: Transaction
  selectMode: boolean
  selected: boolean
  onSelectToggle: () => void
  onEnterSelect: () => void
  onOpen: () => void
  children?: React.ReactNode
}) {
  const pressTimer = useRef<number | null>(null)
  const longPressed = useRef(false)

  const startPress = () => {
    longPressed.current = false
    pressTimer.current = window.setTimeout(() => {
      longPressed.current = true
      onEnterSelect()
    }, 500)
  }
  const cancelPress = () => {
    if (pressTimer.current) clearTimeout(pressTimer.current)
  }

  const { Icon, tone, credit } = txVisual(tx)

  return (
    <div>
      <button
        type="button"
        onPointerDown={startPress}
        onPointerUp={cancelPress}
        onPointerLeave={cancelPress}
        onContextMenu={(e) => e.preventDefault()}
        onClick={() => (selectMode ? onSelectToggle() : longPressed.current ? undefined : onOpen())}
        className={cn(
          'flex w-full items-center gap-3 rounded-2xl px-2 py-2.5 text-left transition-colors duration-150',
          selected ? 'bg-primary/8' : 'hover:bg-secondary',
        )}
      >
        {selectMode ? (
          <span
            className={cn(
              'flex size-6 shrink-0 items-center justify-center rounded-md border-2 transition-all',
              selected ? 'border-primary bg-primary text-primary-foreground' : 'border-input',
            )}
          >
            {selected ? <CheckSquare className="size-3.5" strokeWidth={3} /> : null}
          </span>
        ) : null}
        <span
          className={cn(
            'flex size-11 shrink-0 items-center justify-center rounded-full',
            tone === 'success' ? 'bg-success/12 text-success' : 'bg-secondary text-foreground',
          )}
        >
          <Icon className="size-5" strokeWidth={2.2} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-bold leading-tight">{tx.title}</span>
          <span className="block truncate text-sm text-muted-foreground">{tx.subtitle}</span>
        </span>
        <span className="text-right">
          <span
            className={cn(
              'block text-[15px] font-extrabold tabular-nums',
              credit ? 'text-success' : 'text-foreground',
            )}
          >
            {formatHTG(credit ? tx.amountHTG : -tx.amountHTG, { withSign: true })}
          </span>
          {tx.status !== 'completed' ? (
            <span
              className={cn(
                'mt-0.5 inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold',
                tx.status === 'pending' ? 'bg-accent/12 text-accent' : 'bg-destructive/12 text-destructive',
              )}
            >
              {tx.status === 'pending' ? 'An atant' : 'Echwe'}
            </span>
          ) : null}
        </span>
      </button>
      {children}
    </div>
  )
}